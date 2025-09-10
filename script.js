import { products } from "./data.js";

// Load cart from LocalStorage or initialize empty
let cart = JSON.parse(localStorage.getItem("cart")) || {};

const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartCount = document.getElementById("cart-count");
const searchInput = document.getElementById("search"); 
const checkoutBtn = document.getElementById("checkoutBtn");
const modalCartItems = document.getElementById("modal-cart-items");
const checkoutModalEl = document.getElementById("checkoutModal");
const checkoutModal = new bootstrap.Modal(checkoutModalEl);
const checkoutForm = document.getElementById("checkoutForm");
const modalTotal = document.getElementById("modalTotal");

// Render products dynamically
const renderProducts = (list = products) => {
  productList.innerHTML = list
    .map(p => {
      const qty = cart[p.id] || 0;
      return `
      <div class="col-md-4 mb-4">
        <div class="card h-100">
          <img src="${p.img}" class="card-img-top" alt="${p.name}">
          <div class="card-body">
            <h5 class="card-title">${p.name}</h5>
            <p class="card-text text-muted">$${p.price}</p>
            <div class="product-controls ${qty > 0 ? "active" : ""}" id="controls-${p.id}">
              <button class="btn btn-sm btn-plus" data-id="${p.id}">
                <i class="bi bi-plus-lg"></i>
              </button>
              <span class="mx-2" id="qty-${p.id}">${qty}</span>
              <button class="btn btn-sm btn-minus" data-id="${p.id}">
                <i class="bi bi-dash-lg"></i>
              </button>
              <button class="btn btn-sm btn-delete" data-id="${p.id}">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>`;
    })
    .join("");
};

// Render cart sidebar
const renderCart = () => {
  cartItems.innerHTML = "";
  let { total, count } = Object.keys(cart).reduce(
    (acc, id) => {
      const p = products.find(pr => pr.id.toString() === id);
      if (!p) return acc;
      const qty = cart[id];
      acc.count += qty;
      acc.total += qty * p.price;

      cartItems.innerHTML += `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <div>
          <strong>${p.name}</strong>
          <div class="btn-group btn-group-sm ms-2" role="group">
            <button class="btn btn-minus" data-id="${p.id}"><i class="bi bi-dash-lg"></i></button>
            <span class="px-2" id="cart-qty-${p.id}">${qty}</span>
            <button class="btn btn-plus" data-id="${p.id}"><i class="bi bi-plus-lg"></i></button>
            <button class="btn btn-outline btn-delete ms-2" data-id="${p.id}"><i class="bi bi-trash"></i></button>
          </div>
        </div>
        <span>$${qty * p.price}</span>
      </li>`;
      return acc;
    },
    { total: 0, count: 0 }
  );

  cartTotal.textContent = `$${total}`;
  cartCount.textContent = count;
};

// Update UI
const updateUI = (list = products) => {
  renderProducts(list);   // اینجا list اختیاری است (برای search)
  renderCart();
  localStorage.setItem("cart", JSON.stringify(cart));
};

// Show success message
const showMessage = msg => {
  const div = document.createElement("div");
  div.className = "success-msg";
  div.textContent = msg;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 2000);
};

// Handle button clicks
document.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  if (!id) return;

  if (btn.classList.contains("btn-plus")) { 
    cart[id] = (cart[id] || 0) + 1; 
    showMessage("Product added to cart ✅"); 
  }
  if (btn.classList.contains("btn-minus")) { 
    if (cart[id] > 1) cart[id]--; 
    else delete cart[id]; 
  }
  if (btn.classList.contains("btn-delete")) delete cart[id];

  updateUI();
});

// Search filter
searchInput?.addEventListener("input", e => {
  const query = e.target.value.toLowerCase();
  const filtered = products.filter(p => p.name.toLowerCase().includes(query));
  updateUI(filtered);
});

// Render modal cart dynamically with map()
const renderModalCart = () => {
  modalCartItems.innerHTML = Object.keys(cart)
    .map(id => {
      const p = products.find(pr => pr.id.toString() === id);
      if (!p) return "";
      return `<li class="list-group-item d-flex justify-content-between">
        <span>${p.name} ${cart[id]}</span>
        <strong>$${p.price * cart[id]}</strong>
      </li>`;
    })
    .join("");
};

// Checkout button click
checkoutBtn.addEventListener("click", () => {
  if (Object.keys(cart).length === 0) {
    showMessage("Cart is empty ⚠️");
    return;
  }
  renderModalCart();
  const totalAmount = Object.keys(cart).reduce((sum, id) => {
    const p = products.find(pr => pr.id.toString() === id);
    return p ? sum + p.price * cart[id] : sum;
  }, 0);
  modalTotal.textContent = totalAmount;
  checkoutModal.show();
});

// ✅ Checkout form submit with simplified validation
checkoutForm.addEventListener("submit", e => {
  e.preventDefault();
  let isValid = true;

  const fields = [
    { id: "name", type: "text" },
    { id: "card", type: "card" },
    { id: "expiry", type: "expiry" }
  ];

  fields.forEach(f => {
    const input = document.getElementById(f.id);

    switch (f.type) {
      case "text":
        if (!input.value.trim()) {
          alert("Full name is required.");
          isValid = false;
        }
        break;

      case "card":
        let digits = input.value.replace(/\D/g, ""); // فقط اعداد برای بررسی
        if (!digits) {
          alert("Card number is required.");
          isValid = false;
        } else if (digits.length !== 16) {
          alert("Card number must be 16 digits.");
          isValid = false;
        }
        break;

      case "expiry":
        if (!input.value.trim()) {
          alert("Expiry date is required.");
          isValid = false;
        } else {
          const today = new Date();
          const [year, month] = input.value.split("-").map(Number);
          const expiryDate = new Date(year, month - 1);
          const currentMonth = new Date(today.getFullYear(), today.getMonth());

          if (expiryDate < currentMonth) {
            alert("Expiry date cannot be in the past.");
            isValid = false;
          }
        }
        break;
    }
  });

  if (isValid) {
    checkoutModal.hide();
    showMessage("Your order has been successfully placed ✅");
    cart = {};
    updateUI();
    checkoutForm.reset();
  }
});

// Initialize
updateUI();
