document.addEventListener('DOMContentLoaded', () => {
  document
    .querySelector('#burgerMenu')
    .addEventListener('click', () => {
      document.querySelector('#navMenu').classList.toggle('active');
    });
});
