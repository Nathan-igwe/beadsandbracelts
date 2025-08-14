/* ========= Config ========= */
const STORAGE_KEYS = {
  CART: 'bb_cart',
  THEME: 'bb_theme'
};

const CURRENCY = 'NGN';
const VAT_RATE = 0.075; // 7.5%
const SHIPPING_FEE = 2500;
const FREE_SHIPPING_THRESHOLD = 70000;

/* ========= Product Catalog ========= */
const PRODUCTS = [
  {
    id: 'b1',
    name: 'Gold Twist Bracelet',
    price: 45000,
    image: 'images/gold.jpg',
    desc: 'Hand-polished 18k gold-plated twist with secure clasp.'
  },
  {
    id: 'b2',
    name: 'Pearl Beaded Necklace',
    price: 15000,
    image: 'images/pearl.jpg',
    desc: 'Freshwater pearls on a delicate orbit chain.'
  },
  {
    id: 'b3',
    name: 'Minimal Cuff',
    price: 28000,
    image: 'images/minimal.jpg',
    desc: 'Sleek stainless-steel cuff for everyday wear.'
  },
  {
    id: 'b4',
    name: 'Dual Tone Link',
    price: 39000,
    image: 'images/dual.jpg',
    desc: 'Silver-gold alternating links for a bold look.'
},
  {
    id: 'b5',
    name: 'Crystal Charm',
    price: 26000,
    image: 'images/crystal.jpg',
    desc: 'Faceted crystal charms on fine chain.'
  },
  {
    id: 'b6',
    name: 'Leather Wrap',
    price: 22000,
    image: 'images/leather.jpg',
    desc: 'Soft leather wrap with adjustable fit.'
  }
];

/* ========= Utilities ========= */
const fmt = (n) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 }).format(n);

const getCart = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART)) || []; } catch { return []; }
};
const saveCart = (cart) => localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));

const addToCart = (id, qty = 1) => {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  const cart = getCart();
  const line = cart.find(item => item.id === id);
  if (line) line.qty += qty;
  else cart.push({ id, name: product.name, price: product.price, image: product.image, qty });
  saveCart(cart);
  updateCartCount();
  toast(`${product.name} added to cart`);
};

const removeFromCart = (id) => {
  let cart = getCart().filter(item => item.id !== id);
  saveCart(cart);
updateCartCount();
};

const updateQty = (id, qty) => {
  let cart = getCart();
  const line = cart.find(i => i.id === id);
  if (!line) return;
  line.qty = Math.max(1, qty | 0);
  saveCart(cart);
  updateCartCount();
};

const totals = () => {
  const cart = getCart();
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal === 0 ? 0 : (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);
  const vat = Math.round(subtotal * VAT_RATE);
  const total = subtotal + vat + shipping;
  return { subtotal, vat, shipping, total };
};

const updateCartCount = () => {
  const count = getCart().reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => (el.textContent = count));
};

/* ========= Theme ========= */
const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    btn.innerHTML = theme === 'dark' ? '🌙' : '☀️';
  });
};
const initTheme = () => {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
};

/* ========= Rendering ========= */
const renderProducts = (mode = 'all') => {
  const grid = document.querySelector('#product-grid');
  if (!grid) return;
  const data = mode === 'featured' ? PRODUCTS.slice(0, 4) : PRODUCTS;
  grid.innerHTML = data.map(p => `
    <article class="card">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <div class="body">
        <div class="stack">
          <strong>${p.name}</strong>
          <span class="muted">${p.desc}</span>
        </div>
        <div class="stack">
          <span class="price">${fmt(p.price)}</span>
          <button class="btn btn-primary add-to-cart" data-id="${p.id}">
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  `).join('');
};

const renderCart = () => {
  const tableBody = document.querySelector('#cart-items');
  const summaryBox = document.querySelector('#cart-summary');
  if (!tableBody || !summaryBox) return;
  const cart = getCart();
  if (cart.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" class="center"><div class="stack"><p>Your cart is empty.</p><a href="collections.html" class="btn btn-primary">Browse Collections</a></div></td></tr>`;
  } else {
    tableBody.innerHTML = cart.map(i => `
      <tr data-id="${i.id}">
        <td style="width:70px"><img src="${i.image}" alt="${i.name}" style="width:60px;height:60px;object-fit:cover;border-radius:8px;"></td>
        <td>${i.name}</td>
        <td>${fmt(i.price)}</td>
        <td>
          <div class="quantity">
<input type="number" min="1" value="${i.qty}" class="qty-input">
          </div>
        </td>
        <td>
          <button class="btn btn-danger remove-item">Remove</button>
        </td>
      </tr>
    `).join('');
  }
  const t = totals();
  summaryBox.innerHTML = `
    <div class="row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
    <div class="row"><span>VAT (7.5%)</span><span>${fmt(t.vat)}</span></div>
    <div class="row"><span>Shipping</span><span>${t.shipping ? fmt(t.shipping) : 'Free'}</span></div>
    <hr class="line">
    <div class="row total"><span>Total</span><span>${fmt(t.total)}</span></div>
    <a href="checkout.html" class="btn btn-primary" style="width:100%;margin-top:10px">Checkout</a>
  `;
};

const renderCheckout = () => {
  const list = document.querySelector('#checkout-list');
  const totalsBox = document.querySelector('#checkout-totals');
  if (!list || !totalsBox) return;
  const cart = getCart();
  if (cart.length === 0) {
    list.innerHTML = `<div class="notice">Your cart is empty. <a href="collections.html">Add items</a> before checking out.</div>`;
    } else {
    list.innerHTML = cart.map(i => `
      <div class="row" style="display:flex;justify-content:space-between;margin:6px 0">
        <span>${i.name} × ${i.qty}</span>
        <span>${fmt(i.price * i.qty)}</span>
      </div>
    `).join('');
  }
  const t = totals();
  totalsBox.innerHTML = `
    <div class="row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
    <div class="row"><span>VAT (7.5%)</span><span>${fmt(t.vat)}</span></div>
    <div class="row"><span>Shipping</span><span>${t.shipping ? fmt(t.shipping) : 'Free'}</span></div>
    <hr class="line">
    <div class="row total"><span>Total</span><span>${fmt(t.total)}</span></div>
  `;
};

/* ========= Toast ========= */
let toastTimeout;
const toast = (msg) => {
  let el = document.querySelector('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    Object.assign(el.style, {
      position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
      background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)',
      padding: '10px 14px', borderRadius: '12px', boxShadow: 'var(--shadow)', zIndex: 9999
    });
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { el.style.opacity = '0'; }, 1800);
};

/* ========= Events ========= */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  updateCartCount();

  // Theme toggles
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'light' ? 'dark' : 'light');
    });
  });

  // Product grids
  const grid = document.querySelector('#product-grid');
  if (grid) {
    const mode = grid.getAttribute('data-list') || 'all';
    renderProducts(mode);
  }

  // Add to Cart buttons (event delegation)
  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (btn) {
      const id = btn.getAttribute('data-id');
      addToCart(id, 1);
    }
  });

  // Cart interactions
  const cartTable = document.querySelector('#cart-items');
  if (cartTable) {
    renderCart();
    cartTable.addEventListener('click', (e) => {
      const row = e.target.closest('tr[data-id]');
      if (!row) return;
      const id = row.getAttribute('data-id');
      if (e.target.closest('.remove-item')) {
        removeFromCart(id);
        renderCart();
      }
});
    cartTable.addEventListener('change', (e) => {
      if (e.target.classList.contains('qty-input')) {
        const row = e.target.closest('tr[data-id]');
        const id = row.getAttribute('data-id');
        updateQty(id, parseInt(e.target.value, 10) || 1);
        renderCart();
      }
    });
  }

  // Checkout render + submission
  const checkoutList = document.querySelector('#checkout-list');
  if (checkoutList) renderCheckout();

  const checkoutForm = document.querySelector('#checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = new FormData(checkoutForm);
      const required = ['fullName', 'email', 'address', 'city', 'state', 'phone'];
      for (const key of required) {
        if (!String(form.get(key) || '').trim()) {
          toast('Please complete all required fields.');
          return;
        }
      }
      if (getCart().length === 0) {
        toast('Your cart is empty.');
        return;
      }
      const orderId = 'BB-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      localStorage.removeItem(STORAGE_KEYS.CART);
      updateCartCount();
      checkoutForm.classList.add('hide');
      const success = document.querySelector('#order-success');
      success.classList.remove('hide');
      success.querySelector('[data-order-id]').textContent = orderId;
    });
}

  // Contact form
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = new FormData(contactForm);
      if (!String(form.get('name') || '').trim() || !String(form.get('email') || '').trim()) {
        toast('Please provide your name and email.');
        return;
      }
      contactForm.reset();
      toast('Thanks! We’ll get back to you shortly.');
    });
  }
});
