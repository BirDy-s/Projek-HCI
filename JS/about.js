console.log("MR.COFFEE About Page Loaded");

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

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
});