document.addEventListener('DOMContentLoaded', () => {

  const CART_KEY = 'mrcoffeeOrderCart';
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuItems = document.querySelectorAll('.menu-item');
  const searchInput = document.getElementById('menu-search');


  function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem(CART_KEY)) || {};
    const itemCount = Object.values(cart).reduce((acc, item) => acc + item.quantity, 0);

    let cartIcon = document.querySelector('.cart-icon-count');
    if (!cartIcon) {
      cartIcon = document.createElement('span');
      cartIcon.className = 'cart-icon-count';
      document.querySelector('nav ul').appendChild(cartIcon);
    }
    cartIcon.textContent = itemCount > 0 ? itemCount : '';
  }
  updateCartCount();

  let activeFilter = 'all';
  let searchTerm = '';

  function filterMenu() {
    const search = searchTerm.trim().toLowerCase();
    menuItems.forEach(item => {
      const type = item.getAttribute('data-type');
      const name = item.querySelector('h3').textContent.toLowerCase();

      const matchesFilter = activeFilter === 'all' || activeFilter === type;
      const matchesSearch = name.includes(search);

      if (matchesFilter && matchesSearch) {
        item.style.display = 'block';
        item.style.opacity = '1';
        item.style.transform = 'scale(1)';
        item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      } else {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.95)';
        setTimeout(() => { item.style.display = 'none'; }, 300);
      }
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      activeFilter = btn.getAttribute('data-filter');
      filterMenu();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      filterMenu();
    });
  }

  filterMenu();


  function getOrderCart() {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : {};
  }

  function saveOrderCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  menuItems.forEach(item => {
    const addBtn = item.querySelector('.add-order-btn');
    const qtyInput = item.querySelector('.qty-input');
    const name = item.querySelector('h3').innerText;
    const price = parseFloat(item.getAttribute('data-price')) || 0;

    qtyInput.value = 0; 

    addBtn.addEventListener('click', () => {
      const qty = parseInt(qtyInput.value);
      if (isNaN(qty) || qty <= 0) {
        alert('Please enter a quantity greater than 0');
        qtyInput.focus();
        return;
      }
      const cart = getOrderCart();
      if (cart[name]) {
        cart[name].quantity += qty;
      } else {
        cart[name] = { price, quantity: qty };
      }
      saveOrderCart(cart);
      updateCartCount();
      alert(`${qty} x ${name} added to your order.`);
      qtyInput.value = 0;
    });
  });
});