document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    if (!header) return;

    header.style.position = 'fixed';
    header.style.top = '0';
    header.style.left = '0';
    header.style.width = '100%';
    header.style.zIndex = '1000';
    header.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    header.style.transition = 'box-shadow 0.3s';

    const headerHeight = header.offsetHeight;
    document.body.style.paddingTop = `${headerHeight}px`;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 0) {
            header.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
        } else {
            header.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        }
    });
});
