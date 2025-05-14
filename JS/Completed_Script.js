console.log("Working");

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
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuItems = document.querySelectorAll('.menu-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.getAttribute('data-filter');
      menuItems.forEach(item => {
        const type = item.getAttribute('data-type');
        if(filter === 'all' || filter === type) {
          item.style.display = 'block';
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
          item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          setTimeout(() => item.style.display = 'none', 300);
        }
      });
    });
  });

  const CART_KEY = 'mrcoffeeOrderCart';

  function getOrderCart() {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : {};
  }

  function saveOrderCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  // Add to order on menu page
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
      if(cart[name]) {
        cart[name].quantity += qty;
      } else {
        cart[name] = { price, quantity: qty };
      }
      saveOrderCart(cart);
      alert(`${qty} x ${name} added to your order.`);
      qtyInput.value = 0;
    });
  });

  // Rewards popup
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

  // ORDER PAGE LOGIC
  const orderForm = document.getElementById('order-form');
  if(!orderForm) return; 

  const totalPriceField = document.getElementById('total-price');
  const orderSummary = document.getElementById('order-summary');

  const addOnPrices = {
    'Extra Shot': 1.50,
    'Soy Milk': 0.75,
    'Whipped Cream': 1.00,
  };

  let cart = getOrderCart();

function renderOrderSummary() {
  orderSummary.innerHTML = '';
  if (Object.keys(cart).length === 0) {
    orderSummary.innerHTML = '<p>Your cart is empty. Please add items from the menu.</p>';
    totalPriceField.value = '0.00';
    return;
  }

  const list = document.createElement('ul');
  list.className = 'order-list';

  Object.entries(cart).forEach(([name, data]) => {
    const li = document.createElement('li');
    li.innerHTML = `
      ${name} x ${data.quantity} — $${(data.price * data.quantity).toFixed(2)}
      <button class="remove-btn" aria-label="Remove ${name} from order">Remove</button>
    `;

    li.querySelector('.remove-btn').addEventListener('click', () => {
      delete cart[name];
      saveOrderCart(cart);
      renderOrderSummary();
      updateTotalPrice();
    });

    list.appendChild(li);
  });

  orderSummary.appendChild(list);
}

  function getCartBaseTotal() {
    return Object.values(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  function updateTotalPrice() {
    const baseTotal = getCartBaseTotal();
    const addonInputs = orderForm.querySelectorAll('input[type="number"][name^="addons"]');
    let addonsTotal = 0;

    addonInputs.forEach(input => {
      const qty = parseInt(input.value) || 0;
      const label = input.previousElementSibling.textContent;
      if (label.includes("Extra Shot")) addonsTotal += qty * 1.5;
      else if (label.includes("Soy Milk")) addonsTotal += qty * 0.75;
      else if (label.includes("Whipped Cream")) addonsTotal += qty * 1.0;
    });

    const total = baseTotal + addonsTotal;
    totalPriceField.value = total.toFixed(2);
  }

  const noneAddon = document.getElementById('none-addon');
    noneAddon.addEventListener('change', () => {
    const isChecked = noneAddon.checked;
    const addonInputs = orderForm.querySelectorAll('input[type="number"][name^="addons"]');
    addonInputs.forEach(input => {
      input.disabled = isChecked;
      if (isChecked) input.value = 0;
    });
    updateTotalPrice();
  });

  orderForm.querySelectorAll('input[type="number"][name^="addons"]').forEach(input => {
    input.addEventListener('input', updateTotalPrice);
  });


  orderForm.querySelectorAll('input[name="addons"]').forEach(input => {
    input.addEventListener('change', updateTotalPrice);
  });

  renderOrderSummary();
  updateTotalPrice();

  orderForm.addEventListener('submit', e => {
    e.preventDefault();

    const name = orderForm.name.value.trim();
    const email = orderForm.email.value.trim();
    const address = orderForm.address.value.trim();
    const addonInputs = orderForm.querySelectorAll('input[type="number"][name^="addons"]');
    const noneAddon = document.getElementById('none-addon');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if(Object.keys(cart).length === 0) {
      alert("⚠️ Your cart is empty. Please add items from the menu before placing the order.");
      return;
    }
    if(name.length < 2) {
      alert("👋 Please enter your name with at least 2 characters.");
      orderForm.name.focus();
      return;
    }
    if(!emailRegex.test(email)) {
      alert("📧 Please enter a valid email address.");
      orderForm.email.focus();
      return;
    }
    if(address.length < 10) {
      alert("🏠 Please enter your full address (at least 10 characters).");
      orderForm.address.focus();
      return;
    }
    const hasAddonQty = Array.from(addonInputs).some(input => parseInt(input.value) > 0);
    if (!hasAddonQty && !noneAddon.checked) {
      alert("☕ Please select at least one add-on or check 'None'.");
      return;
    }
    const totalPrice = parseFloat(totalPriceField.value);
    if(isNaN(totalPrice) || totalPrice <= 0) {
      alert("💲 Total price must be greater than zero.");
      return;
    }
    alert(`🎉 Thank you, ${name}! Your order totaling $${totalPrice.toFixed(2)} has been placed.`);
    localStorage.removeItem(CART_KEY);
    cart = {};
    renderOrderSummary();
    updateTotalPrice();
    orderForm.reset();
  });
});