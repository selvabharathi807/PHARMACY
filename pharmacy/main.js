// ── PRODUCT DATA ──
const products = [
  { id:1, name:'Crocin Advance 500mg', cat:'pain', icon:'💊', price:42, mrp:52, qty:1, rx:false, badge:'Bestseller' },
  { id:2, name:'Metformin 500mg', cat:'chronic', icon:'🔵', price:38, mrp:48, qty:1, rx:true, badge:'' },
  { id:3, name:'Vitamin D3 1000 IU', cat:'vitamins', icon:'☀️', price:185, mrp:220, qty:1, rx:false, badge:'Hot Deal' },
  { id:4, name:'Azithromycin 500mg', cat:'cold', icon:'💊', price:95, mrp:115, qty:1, rx:true, badge:'' },
  { id:5, name:'Betnovate-N Cream', cat:'skin', icon:'🧴', price:66, mrp:78, qty:1, rx:false, badge:'' },
  { id:6, name:'Digene Tablets', cat:'digestion', icon:'🍃', price:55, mrp:65, qty:1, rx:false, badge:'Bestseller' },
  { id:7, name:'Omega-3 Fish Oil', cat:'vitamins', icon:'🐟', price:320, mrp:399, qty:1, rx:false, badge:'' },
  { id:8, name:'Telma 40mg (BP)', cat:'chronic', icon:'❤️', price:128, mrp:156, qty:1, rx:true, badge:'' },
  { id:9, name:'Ibugesic Plus Syrup', cat:'pain', icon:'🍷', price:48, mrp:58, qty:1, rx:false, badge:'' },
  { id:10, name:'Cetirizine 10mg', cat:'cold', icon:'🌿', price:22, mrp:28, qty:1, rx:false, badge:'' },
  { id:11, name:'Niacinamide Serum 10%', cat:'skin', icon:'✨', price:249, mrp:299, qty:1, rx:false, badge:'New' },
  { id:12, name:'Pantoprazole 40mg', cat:'digestion', icon:'💊', price:72, mrp:88, qty:1, rx:true, badge:'' },
];

let quantities = {};
let cart = {};
let currentPayment = 'upi';
let currentStep = 1;
let activeCategory = 'all';
let searchQuery = '';

products.forEach(p => { quantities[p.id] = 1; });

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const noResults = document.getElementById('noResults');
  const filtered = products.filter(p => {
    const matchCat = activeCategory === 'all' || p.cat === activeCategory;
    const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    noResults.classList.remove('hidden');
    return;
  }
  noResults.classList.add('hidden');

  grid.innerHTML = filtered.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.05}s">
      ${p.badge ? `<div class="product-badge">${p.badge}</div>` : ''}
      <div class="product-img">${p.icon}</div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <div class="product-category">${catLabel(p.cat)}</div>
        ${p.rx ? '<div class="rx-tag">📋 Rx Required</div>' : ''}
      </div>
      <div class="product-price">
        ₹${p.price}
        ${p.mrp > p.price ? `<span class="original">₹${p.mrp}</span>` : ''}
      </div>
      <div class="qty-row">
        <div class="qty-ctrl">
          <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
          <span class="qty-display" id="qty-${p.id}">${quantities[p.id]}</span>
          <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
        </div>
        <button class="add-to-cart ${cart[p.id] ? 'added' : ''}" id="atc-${p.id}" onclick="addToCart(${p.id})">
          ${cart[p.id] ? '✓ Added' : '+ Add'}
        </button>
      </div>
    </div>
  `).join('');
}

function catLabel(cat) {
  const map = { chronic:'Chronic Care', vitamins:'Vitamins & Supplements', pain:'Pain Relief', cold:'Cold & Flu', skin:'Skin Care', digestion:'Digestion' };
  return map[cat] || cat;
}

function changeQty(id, delta) {
  quantities[id] = Math.max(1, (quantities[id] || 1) + delta);
  const el = document.getElementById(`qty-${id}`);
  if (el) el.textContent = quantities[id];
  if (cart[id]) {
    cart[id].qty = quantities[id];
    updateCartUI();
  }
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  cart[id] = { ...p, qty: quantities[id] };
  const btn = document.getElementById(`atc-${id}`);
  if (btn) { btn.classList.add('added'); btn.textContent = '✓ Added'; }
  updateCartUI();
  showToast(`${p.icon} ${p.name} added to cart!`);
}

function updateCartUI() {
  const items = Object.values(cart);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + (i.price * i.qty), 0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = `₹${total}`;
  document.getElementById('payNowAmount').textContent = `₹${total}`;

  const cartEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const footerEl = document.getElementById('cartFooter');

  if (items.length === 0) {
    emptyEl.style.display = 'block';
    footerEl.style.display = 'none';
    cartEl.innerHTML = '';
    cartEl.appendChild(emptyEl);
    return;
  }

  emptyEl.style.display = 'none';
  footerEl.style.display = 'block';

  cartEl.innerHTML = items.map(item => `
    <div class="cart-item">
      <div class="cart-item-icon">${item.icon}</div>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>Qty: ${item.qty} × ₹${item.price}</p>
      </div>
      <div class="cart-item-price">₹${item.price * item.qty}</div>
      <button class="remove-item" onclick="removeFromCart(${item.id})">✕</button>
    </div>
  `).join('');
}

function removeFromCart(id) {
  delete cart[id];
  const btn = document.getElementById(`atc-${id}`);
  if (btn) { btn.classList.remove('added'); btn.textContent = '+ Add'; }
  updateCartUI();
}

function openCart() {
  document.getElementById('cartOverlay').classList.add('open');
  document.getElementById('cartPanel').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cartOverlay').classList.remove('open');
  document.getElementById('cartPanel').classList.remove('open');
  document.body.style.overflow = '';
}

function openCheckout() {
  if (Object.keys(cart).length === 0) { showToast('⚠️ Your cart is empty!'); return; }
  closeCart();
  document.getElementById('checkoutModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  goStep(1);
  renderOrderSummary();
}
function closeCheckout() {
  document.getElementById('checkoutModal').classList.remove('open');
  document.body.style.overflow = '';
}
function closeCheckoutSuccess() {
  document.getElementById('successScreen').classList.remove('show');
  document.getElementById('successScreen').style.display = 'none';
  document.getElementById('checkoutBody').style.display = 'block';
  closeCheckout();
  cart = {};
  updateCartUI();
  renderProducts();
  showToast('🎉 Thank you! Shopping again?');
}

function goStep(n) {
  [1,2,3].forEach(i => {
    document.getElementById(`step${i}`).classList.toggle('active', i===n);
    document.getElementById(`tab${i}`).classList.toggle('active', i===n);
  });
  if (n === 3) renderOrderSummary();
  currentStep = n;
}

function selectPayment(method) {
  currentPayment = method;
  ['upi','card','cod'].forEach(m => {
    document.getElementById(`pm-${m}`).classList.toggle('active', m===method);
  });
  document.getElementById('upiSection').classList.toggle('active', method==='upi');
  document.getElementById('cardSection').classList.toggle('active', method==='card');
  document.getElementById('codSection').classList.toggle('active', method==='cod');
}

function renderOrderSummary() {
  const items = Object.values(cart);
  const subtotal = items.reduce((s, i) => s + (i.price * i.qty), 0);
  const delivery = subtotal >= 500 ? 0 : 40;
  const total = subtotal + delivery;
  const addr = document.getElementById('custAddress')?.value || '—';
  document.getElementById('reviewAddress').textContent = addr || '—';
  document.getElementById('payNowAmount').textContent = `₹${total}`;
  document.getElementById('orderSummaryBlock').innerHTML = `
    <h4>📋 Order Summary</h4>
    ${items.map(i => `<div class="summary-row"><span>${i.icon} ${i.name} ×${i.qty}</span><span>₹${i.price * i.qty}</span></div>`).join('')}
    <div class="summary-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
    <div class="summary-row"><span>Delivery</span><span>${delivery === 0 ? '<span style="color:var(--green)">FREE</span>' : `₹${delivery}`}</span></div>
    <div class="summary-row total"><span>Total</span><span>₹${total}</span></div>
  `;
}

function processPayment() {
  const name = document.getElementById('custName').value;
  const phone = document.getElementById('custPhone').value;
  const address = document.getElementById('custAddress').value;
  if (!name || !phone || !address) {
    showToast('⚠️ Please fill in all required details!');
    goStep(1); return;
  }

  // Fake order ID
  const orderId = 'SMP' + (10000 + Math.floor(Math.random() * 90000));
  document.getElementById('successOrderId').textContent = orderId;

  document.getElementById('checkoutBody').style.display = 'none';
  const ss = document.getElementById('successScreen');
  ss.style.display = 'flex'; ss.classList.add('show');
}

function filterCategory(btn, cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderProducts();
}

function filterProducts(val) {
  searchQuery = val;
  renderProducts();
}

function rxUploaded(input) {
  if (input.files && input.files[0]) {
    document.getElementById('rxFileName').textContent = input.files[0].name;
    document.getElementById('rxUploaded').style.display = 'flex';
    showToast('📋 Prescription uploaded!');
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function formatCard(input) {
  let v = input.value.replace(/\D/g,'').substring(0,16);
  input.value = v.replace(/(\d{4})(?=\d)/g,'$1 ');
}
function formatExpiry(input) {
  let v = input.value.replace(/\D/g,'').substring(0,4);
  if (v.length >= 3) v = v.substring(0,2) + ' / ' + v.substring(2);
  input.value = v;
}

// Init
renderProducts();
updateCartUI();
