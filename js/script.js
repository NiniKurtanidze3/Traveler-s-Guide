const state = {
    allCountries: []
};


// DOM ELEMENTS
const elements = {
    countryListSection: document.getElementById('countryListSection'),
    countryDetailSection: document.getElementById('countryDetailSection'),
    countriesGrid: document.getElementById('countriesGrid'),
    searchInput: document.getElementById('searchInput'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    noResults: document.getElementById('noResults'),
    backButton: document.getElementById('backButton')
};


// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    fetchCountries();
});


// EVENT LISTENERS
function setupEventListeners() {
    elements.searchInput.addEventListener('input', handleSearch);
    elements.backButton.addEventListener('click', showCountryList);
}


// FETCH COUNTRIES
async function fetchCountries() {
    try {
        const response = await fetch('./countries.json');
        const data = await response.json();
        state.allCountries = data.sort((a, b) => a.name.common.localeCompare(b.name.common));
        renderCountries(state.allCountries);
        elements.loadingSpinner.style.display = 'none';
    } catch (error) {
        console.log('Error loading countries:', error);
        elements.loadingSpinner.style.display = 'none';
        elements.countriesGrid.innerHTML = `
        <div class="error-message">
            <p>Failed to load countries.</p>
        </div>
        `;
    }
}


// RENDER COUNTRIES
function renderCountries(countries) {
    document.getElementById('showMoreBtnContainer')?.remove();
    elements.countriesGrid.innerHTML = '';

    if (!countries.length) {
        elements.noResults.style.display = 'block';
        return;
    }

    elements.noResults.style.display = 'none';

    const MAX_VISIBLE = 10;
    let visibleCount = 0;

    const countryCards = countries.map(country => {
        const card = document.createElement('div'); 
        card.className = 'country-item';
        card.style.display = 'none';
        card.addEventListener('click', () => showCountryDetail(country));

        let currencyText = 'N/A';
        if (country.currencies && Object.keys(country.currencies).length > 0) {
            const [code, details] = Object.entries(country.currencies)[0];
            currencyText = `${code} (${details.symbol || ''})`;
        }

        card.innerHTML = `
            <img src="${country.flags.svg}" alt="${country.name.common} flag" class="country-flag">
            <div class="country-item-info">
                <h2>${country.name.common}</h2>
                <p><span class="label">Capital:</span> ${country.capital?.[0] || 'N/A'}</p>
                <p><span class="label">Population:</span> ${country.population.toLocaleString()}</p>
                <p><span class="label">Currency:</span> ${currencyText}</p>
            </div>
        `;
        elements.countriesGrid.appendChild(card);
        return card;
    });

    function showNextBatch() {
        const remaining = countryCards.slice(visibleCount, visibleCount + MAX_VISIBLE);
        remaining.forEach(c => (c.style.display = 'flex'));
        visibleCount += remaining.length;

        if (visibleCount >= countryCards.length) {
            const btn = document.getElementById('showMoreBtnContainer');
            if (btn) btn.remove();
        }
    }

    showNextBatch();

    if (countryCards.length > visibleCount) {
        const showMoreContainer = document.createElement('div');
        showMoreContainer.id = 'showMoreBtnContainer';
        showMoreContainer.style.display = 'flex';
        showMoreContainer.style.justifyContent = 'center';
        showMoreContainer.style.marginTop = '24px';

        const showMoreBtn = document.createElement('button');
        showMoreBtn.textContent = 'Show More';
        showMoreBtn.addEventListener('click', showNextBatch);

        showMoreContainer.appendChild(showMoreBtn);
        elements.countriesGrid.parentElement.appendChild(showMoreContainer);
    }
}

// Search Function
function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const filtered = query
        ? state.allCountries.filter(c => {
              const name = c.name.common.toLowerCase();
              const capital = c.capital?.[0]?.toLowerCase() || '';
              return name.includes(query) || capital.includes(query);
          })
        : state.allCountries;
    renderCountries(filtered);
}


// NAVIGATION
function showCountryList() {
    elements.countryListSection.style.display = 'block';
    elements.countryDetailSection.style.display = 'none';
}

function showCountryDetail(country) {
    elements.countryListSection.style.display = 'none';
    elements.countryDetailSection.style.display = 'block';

    document.getElementById('countryName').textContent = country.name.common;

    const cur = country.currencies ? Object.entries(country.currencies)[0] : null;
    document.getElementById('currency').textContent = cur ? `${cur[0]} (${cur[1].symbol || '—'})` : 'N/A';

    fetchWikipediaData(country.name.common);
    setupCurrencyConverter(country);
}


// WIKIPEDIA INTEGRATION
async function fetchWikipediaData(countryName) {
    const wikiLoading = document.getElementById('wikiLoading');
    const wikiContent = document.getElementById('wikiContent');
    const wikiError = document.getElementById('wikiError');

    wikiLoading.style.display = 'block';
    wikiContent.style.display = 'none';
    wikiError.style.display = 'none';

    try {
        const response = await fetch(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(countryName)}`
        );

        const data = await response.json();
        if (!response.ok || !data.extract) {
            throw new Error('Invalid Wikipedia response');
        }

        wikiLoading.style.display = 'none';
        wikiContent.style.display = 'block';
        renderWikipediaContent(data, countryName);

    } catch (error) {
        console.error('Error fetching Wikipedia data:', error);
        wikiLoading.style.display = 'none';
        wikiError.style.display = 'block';
    }
}


function renderWikipediaContent(data, countryName) {
    const wikiContent = document.getElementById('wikiContent');
    let html = '';
    if (data.thumbnail) html += `<img src="${data.thumbnail.source}" alt="${data.title}">`;
    html += `<p>${data.extract}</p>`;
    html += `<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(countryName)}" target="_blank" rel="noopener noreferrer">
                Read more on Wikipedia →</a>`;
    wikiContent.innerHTML = html;
}


// CURRENCY CONVERTER
async function setupCurrencyConverter(country) {
    const container = document.getElementById('converterContent');
    container.innerHTML = '';

    if (!country.currencies) {
        container.textContent = 'Currency data not available.';
        return;
    }

    const baseCurrency = Object.keys(country.currencies)[0];
    const API_KEY = 'adf1509cc3f19c0e79668543'; // 

    try {
        const response = await fetch(
            `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`
        );

        if (!response.ok) throw new Error('Failed to fetch exchange rates');

        const data = await response.json();
        if (data.result !== 'success' || !data.conversion_rates) {
            throw new Error('Invalid exchange rate data');
        }

        const rates = data.conversion_rates;
        const currencyCodes = Object.keys(rates);

        container.innerHTML = `
            <h2>Currency Exchange</h2>

            <div class="converter-row">
                <input type="number" id="amountInput" value="1" min="0" />
                <select id="fromCurrency"></select>
            </div>

            <div class="converter-row">
                <select id="toCurrency"></select>
            </div>

            <div id="conversionResult"></div>
        `;

        const amountInput = document.getElementById('amountInput');
        const fromSelect = document.getElementById('fromCurrency');
        const toSelect = document.getElementById('toCurrency');
        const resultDiv = document.getElementById('conversionResult');

        currencyCodes.forEach(code => {
            fromSelect.add(new Option(code, code));
            toSelect.add(new Option(code, code));
        });

        fromSelect.value = baseCurrency;
        toSelect.value = 'USD';

        function convert() {
            const amount = Number(amountInput.value);
            if (isNaN(amount) || amount <= 0) {
                resultDiv.textContent = '';
                return;
            }

            const fromRate = rates[fromSelect.value];
            const toRate = rates[toSelect.value];

            if (!fromRate || !toRate) {
                resultDiv.textContent = 'Conversion unavailable.';
                return;
            }

            const usdAmount = amount / fromRate;
            const result = usdAmount * toRate;

            resultDiv.textContent =
                `${amount} ${fromSelect.value} = ${result.toFixed(2)} ${toSelect.value}`;
        }

        amountInput.addEventListener('input', convert);
        fromSelect.addEventListener('change', convert);
        toSelect.addEventListener('change', convert);

        convert(); 

    } catch (error) {
        console.error('Currency converter error:', error);
        container.textContent = 'Currency service unavailable.';
    }
}



