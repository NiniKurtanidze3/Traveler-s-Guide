document.addEventListener('DOMContentLoaded', () => {
  const toggleButton = document.getElementById('mode-toggle');
  const iconSpan = document.getElementById('icon');
  if (!toggleButton || !iconSpan) return;

  const savedTheme = localStorage.getItem('theme') || 'dark';

  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    iconSpan.textContent = '🌞';
  } else {
    document.body.classList.remove('light-mode'); 
    iconSpan.textContent = '🌙';
  }

  toggleButton.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-mode');
    if (isLight) {
      localStorage.setItem('theme', 'light');
      iconSpan.textContent = '🌞';
    } else {
      localStorage.setItem('theme', 'dark');
      iconSpan.textContent = '🌙';
    }
  });
});
