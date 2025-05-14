console.log("MR.COFFEE Order Page Loaded");

const CART_KEY = 'mrcoffeeOrderCart';

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem(CART_KEY)) || {};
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
  const orderForm = document.getElementById('order-form');
  if (!orderForm) return;

  const totalPriceField = document.getElementById('total-price');
  const orderSummary = document.getElementById('order-summary');
  const noneAddon = document.getElementById('none-addon');

  function getOrderCart() {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : {};
  }

  function saveOrderCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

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
      li.innerHTML = `${name} x ${data.quantity} — $${(data.price * data.quantity).toFixed(2)}
        <button class="remove-btn" aria-label="Remove ${name} from order">Remove</button>`;
      li.querySelector('.remove-btn').addEventListener('click', () => {
        delete cart[name];
        saveOrderCart(cart);
        renderOrderSummary();
        updateTotalPrice();
        updateCartCount();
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
    input.addEventListener('input', () => {
      if (parseInt(input.value) > 0) {
        noneAddon.checked = false;
        noneAddon.dispatchEvent(new Event('change'));
      }
      updateTotalPrice();
    });
  });

  renderOrderSummary();
  updateTotalPrice();

  orderForm.addEventListener('submit', e => {
    e.preventDefault();

    const name = orderForm.name.value.trim();
    const email = orderForm.email.value.trim();
    const address = orderForm.address.value.trim();
    const addonInputs = orderForm.querySelectorAll('input[type="number"][name^="addons"]');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(Object.keys(cart).length === 0) {
      alert("⚠️ Your cart is empty. Please add items from the menu before placing the order.");
      return;
    }

    if(name.length < 5) {
      alert("👋 Please enter your name with at least 5 characters.");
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
    if(!hasAddonQty && !noneAddon.checked) {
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
    updateCartCount();
    orderForm.reset();
  });
});