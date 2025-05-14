console.log("MR.COFFEE Rewards Page Loaded");

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('mrcoffeeOrderCart')) || {};
  let itemCount = Object.values(cart).reduce((acc, item) => acc + item.quantity, 0);

  let cartIcon = document.querySelector('.cart-icon-count');
  if (!cartIcon) {
    cartIcon = document.createElement('span');
    cartIcon.className = 'cart-icon-count';
    document.querySelector('nav ul').appendChild(cartIcon);
  }
  cartIcon.textContent = itemCount > 0 ? itemCount : '';
}

updateCartCount();

document.addEventListener('DOMContentLoaded', () => {
  const popup = document.getElementById('popup');
  const closePopup = document.getElementById('close-popup');
  const downloadPopupBtns = document.querySelectorAll('.download-popup-btn');

  if(popup && closePopup && downloadPopupBtns.length > 0) {
    downloadPopupBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        popup.classList.add('show');
        document.body.style.overflow = 'hidden';
        popup.setAttribute('aria-hidden', 'false');
      });
    });

    closePopup.addEventListener('click', () => {
      popup.classList.remove('show');
      document.body.style.overflow = '';
      popup.setAttribute('aria-hidden', 'true');
    });

    popup.addEventListener('click', e => {
      if(e.target === popup){
        popup.classList.remove('show');
        document.body.style.overflow = '';
        popup.setAttribute('aria-hidden', 'true');
      }
    });
  }
});
