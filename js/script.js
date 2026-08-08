/* ============================================================
   ShopVerse - E-commerce Front End
   Cart, search, sort, filter, checkout & payment logic
   Product data is loaded from js/products.js (120 items)
   ============================================================ */

const FREE_SHIPPING_THRESHOLD = 99;
const SHIPPING_FEE = 9.99;

// ---------- State ----------
let cart = loadCart();
let activeCategory = "All";

// ---------- DOM refs ----------
const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartToggle = document.getElementById("cartToggle");
const cartClose = document.getElementById("cartClose");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const cartTitleCount = document.getElementById("cartTitleCount");
const subtotalEl = document.getElementById("subtotal");
const shippingFeeEl = document.getElementById("shippingFee");
const totalPriceEl = document.getElementById("totalPrice");
const checkoutBtn = document.getElementById("checkoutBtn");
const sortSelect = document.getElementById("sortSelect");
const searchToggle = document.getElementById("searchToggle");
const searchBar = document.getElementById("searchBar");
const searchInput = document.getElementById("searchInput");
const searchClear = document.getElementById("searchClear");
const toast = document.getElementById("toast");
const checkoutModal = document.getElementById("checkoutModal");
const successModal = document.getElementById("successModal");
const checkoutForm = document.getElementById("checkoutForm");

// ---------- LocalStorage helpers ----------
function saveCart() {
  localStorage.setItem("shopverse_cart", JSON.stringify(cart));
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("shopverse_cart")) || [];
  } catch (e) {
    return [];
  }
}

// ---------- Currency ----------
function money(n) {
  return "$" + n.toFixed(2);
}

// ---------- Toast ----------
let toastTimer = null;
function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = "toast show " + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = "toast"; }, 2600);
}

// ---------- Render Product Grid ----------
function renderProducts() {
  let list = [...PRODUCTS];

  if (activeCategory !== "All") {
    list = list.filter(p => p.cat === activeCategory);
  }

  const q = searchInput.value.trim().toLowerCase();
  if (q) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q)
    );
  }

  const sortVal = sortSelect.value;
  if (sortVal === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sortVal === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sortVal === "rating") list.sort((a, b) => b.rating - a.rating);

  if (!list.length) {
    productGrid.innerHTML = '<p class="section-title" style="text-align:center;color:#64748b;grid-column:1/-1;">No products found.</p>';
    return;
  }

  productGrid.innerHTML = list.map(p => `
    <article class="product-card">
      <div class="product-img">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
        <img src="${p.img}" alt="${p.name}" loading="lazy">
      </div>
      <div class="product-info">
        <span class="product-cat">${p.cat}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">★ ${p.rating} <span>(${p.reviews} reviews)</span></div>
        <div class="product-bottom">
          <div class="price">${money(p.price)}${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ""}</div>
          <button class="add-btn" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");
}

// ---------- Cart Operations ----------
function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  updateCartUI();
  animateCartCount();
  showToast(`${product.name} added to cart`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  saveCart();
  updateCartUI();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

function cartTotalQty() {
  return cart.reduce((sum, i) => sum + i.qty, 0);
}

function cartTotals() {
  const subtotal = cart.reduce((sum, i) => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}

// ---------- Render Cart ----------
function renderCartItems() {
  cartItems.innerHTML = cart.map(item => {
    const p = PRODUCTS.find(x => x.id === item.id);
    if (!p) return "";
    return `
      <div class="cart-item">
        <img class="cart-item-img" src="${p.img}" alt="${p.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">${money(p.price * item.qty)}</div>
          <div class="qty-control">
            <button data-action="minus" data-id="${p.id}" aria-label="Decrease">−</button>
            <span>${item.qty}</span>
            <button data-action="plus" data-id="${p.id}" aria-label="Increase">+</button>
          </div>
        </div>
        <button class="remove-item" data-action="remove" data-id="${p.id}">Remove</button>
      </div>
    `;
  }).join("");
}

function updateCartUI() {
  const qty = cartTotalQty();
  cartCount.textContent = qty;
  cartTitleCount.textContent = `(${qty})`;
  const { subtotal, shipping, total } = cartTotals();
  subtotalEl.textContent = money(subtotal);
  shippingFeeEl.textContent = shipping === 0 ? "FREE" : money(shipping);
  totalPriceEl.textContent = money(total);
  renderCartItems();

  const hasItems = cart.length > 0;
  cartEmpty.classList.toggle("hidden", hasItems);
  cartFooter.classList.toggle("hidden", !hasItems);
}

function animateCartCount() {
  cartCount.style.transform = "translate(30%, -20%) scale(1.4)";
  setTimeout(() => { cartCount.style.transform = "translate(30%, -20%) scale(1)"; }, 200);
}

// ---------- Drawer / Modal open-close ----------
function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
}

function openModal(modal) {
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  if (!checkoutModal.classList.contains("show") && !successModal.classList.contains("show")) {
    document.body.style.overflow = "";
  }
}

// ---------- Checkout ----------
function openCheckout() {
  if (!cart.length) return;
  closeCart();
  openModal(checkoutModal);
  updateSummary();
  resetValidation();
}

function updateSummary() {
  const qty = cartTotalQty();
  const { subtotal, shipping, total } = cartTotals();
  document.getElementById("summaryItems").textContent = qty;
  document.getElementById("summarySubtotal").textContent = money(subtotal);
  document.getElementById("summaryShipping").textContent = shipping === 0 ? "FREE" : money(shipping);
  document.getElementById("summaryTotal").textContent = money(total);
}

function resetValidation() {
  checkoutForm.reset();
  document.querySelectorAll("#checkoutForm .error").forEach(e => e.textContent = "");
  document.querySelectorAll("#checkoutForm input").forEach(i => i.classList.remove("invalid"));
  document.querySelectorAll('input[name="payMethod"]')[0].checked = true;
  togglePaymentFields("card");
}

function togglePaymentFields(method) {
  document.getElementById("cardFields").classList.toggle("hidden", method !== "card");
  document.getElementById("upiFields").classList.toggle("hidden", method !== "upi");
  document.getElementById("codNote").classList.toggle("hidden", method !== "cod");
}

// ---------- Validation helpers ----------
function setError(id, msg) {
  const el = document.getElementById(id);
  if (msg) {
    el.textContent = msg;
    el.previousElementSibling.classList.add("invalid");
    return false;
  }
  el.textContent = "";
  el.previousElementSibling.classList.remove("invalid");
  return true;
}

function validName(v) { return /^[a-zA-Z ]{3,}$/.test(v); }
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
function validPhone(v) { return /^[+()\-\s\d]{8,15}$/.test(v); }
function validCard(v) { return /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/.test(v.replace(/\s/g, "")); }
function validExpiry(v) { return /^(0[1-9]|1[0-2])\/\d{2}$/.test(v); }
function validCvv(v) { return /^\d{3,4}$/.test(v); }
function validUpi(v) { return /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v); }

// ---------- Place Order ----------
function placeOrder(e) {
  e.preventDefault();

  let ok = true;
  ok = setError("errName", validName(document.getElementById("fullName").value.trim()) ? "" : "Please enter a valid name") && ok;
  ok = setError("errPhone", validPhone(document.getElementById("phone").value.trim()) ? "" : "Please enter a valid phone number") && ok;
  ok = setError("errEmail", validEmail(document.getElementById("email").value.trim()) ? "" : "Please enter a valid email") && ok;
  ok = setError("errAddress", document.getElementById("address").value.trim().length >= 10 ? "" : "Please enter a full address") && ok;

  const method = document.querySelector('input[name="payMethod"]:checked').value;
  if (method === "card") {
    ok = setError("errCard", validCard(document.getElementById("cardNumber").value) ? "" : "Enter a valid 16-digit card number") && ok;
    ok = setError("errCardName", validName(document.getElementById("cardName").value.trim()) ? "" : "Enter the name on card") && ok;
    ok = setError("errExpiry", validExpiry(document.getElementById("expiry").value.trim()) ? "" : "Use MM/YY format") && ok;
    ok = setError("errCvv", validCvv(document.getElementById("cvv").value.trim()) ? "" : "Enter a valid CVV") && ok;
  } else if (method === "upi") {
    ok = setError("errUpi", validUpi(document.getElementById("upiId").value.trim()) ? "" : "Enter a valid UPI ID (e.g. name@upi)") && ok;
  }

  if (!ok) {
    showToast("Please fix the highlighted fields", "error");
    return;
  }

  const { total } = cartTotals();
  const orderId = "SV" + Date.now().toString().slice(-8);
  document.getElementById("orderId").textContent = "#" + orderId;

  const order = {
    id: orderId,
    items: cart.map(i => {
      const p = PRODUCTS.find(x => x.id === i.id);
      return { name: p.name, qty: i.qty, price: p.price };
    }),
    total: +total.toFixed(2),
    payment: method.toUpperCase(),
    customer: {
      name: document.getElementById("fullName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      email: document.getElementById("email").value.trim(),
      address: document.getElementById("address").value.trim()
    },
    date: new Date().toLocaleString()
  };

  localStorage.setItem("shopverse_last_order", JSON.stringify(order));

  cart = [];
  saveCart();
  updateCartUI();

  closeModal(checkoutModal);
  openModal(successModal);
  showToast("Order placed successfully!");
}

// ---------- Event Listeners ----------
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-btn");
  if (btn) addToCart(Number(btn.dataset.id));
});

cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  if (action === "plus") changeQty(id, 1);
  else if (action === "minus") changeQty(id, -1);
  else if (action === "remove") removeItem(id);
});

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
overlay.addEventListener("click", () => {
  closeCart();
  closeModal(checkoutModal);
});
document.getElementById("continueShopping").addEventListener("click", closeCart);

checkoutBtn.addEventListener("click", openCheckout);
document.getElementById("modalClose").addEventListener("click", () => closeModal(checkoutModal));
checkoutForm.addEventListener("submit", placeOrder);
document.getElementById("doneBtn").addEventListener("click", () => {
  closeModal(successModal);
  location.reload();
});

// payment method switching
document.querySelectorAll('input[name="payMethod"]').forEach(r => {
  r.addEventListener("change", (e) => togglePaymentFields(e.target.value));
});

// sort & search
sortSelect.addEventListener("change", renderProducts);
searchToggle.addEventListener("click", () => {
  searchBar.classList.toggle("open");
  if (searchBar.classList.contains("open")) searchInput.focus();
});
searchClear.addEventListener("click", () => {
  searchInput.value = "";
  renderProducts();
});
searchInput.addEventListener("input", renderProducts);

// category filter
document.querySelectorAll(".category-card").forEach(card => {
  card.addEventListener("click", () => {
    const cat = card.dataset.cat;
    activeCategory = activeCategory === cat ? "All" : cat;
    document.querySelectorAll(".category-card").forEach(c => c.classList.remove("active"));
    if (activeCategory !== "All") card.classList.add("active");
    renderProducts();
  });
});

// ESC key closes things
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeCart();
    closeModal(checkoutModal);
    closeModal(successModal);
  }
});

// card number / expiry auto-formatting
document.getElementById("cardNumber").addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "").slice(0, 16);
  e.target.value = v.replace(/(\d{4})(?=\d)/g, "$1 ");
});
document.getElementById("expiry").addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "").slice(0, 4);
  if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
  e.target.value = v;
});
document.getElementById("cvv").addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4);
});

// ---------- Init ----------
renderProducts();
updateCartUI();
