/* ================================================
   BLUE — app.js
   Carrito, productos, animaciones
   ================================================ */

'use strict';

/* ---- Product Data ---- */
const PRODUCTS = [
  { id:1,  name:'Polo Classic',  color:'Blanco',         hex:'#FAFAFA',  stroke:'#d1d5db', category:'neutros',  badge:'Best seller' },
  { id:2,  name:'Polo Onyx',     color:'Negro',          hex:'#0A0A0A',  stroke:'#4b5563', category:'oscuros',  badge:'Top' },
  { id:3,  name:'Polo Navy',     color:'Azul marino',    hex:'#1e3a5f',  stroke:'#3b82f6', category:'oscuros',  badge:null },
  { id:4,  name:'Polo Azure',    color:'Azul eléctrico', hex:'#2563EB',  stroke:'#93c5fd', category:'colores',  badge:'Nuevo' },
  { id:5,  name:'Polo Stone',    color:'Gris piedra',    hex:'#9ca3af',  stroke:'#6b7280', category:'neutros',  badge:null },
  { id:6,  name:'Polo Cream',    color:'Crema',          hex:'#fef3c7',  stroke:'#d97706', category:'neutros',  badge:null },
  { id:7,  name:'Polo Forest',   color:'Verde bosque',   hex:'#14532d',  stroke:'#4ade80', category:'oscuros',  badge:null },
  { id:8,  name:'Polo Sage',     color:'Verde salvia',   hex:'#86efac',  stroke:'#16a34a', category:'colores',  badge:'Nuevo' },
  { id:9,  name:'Polo Burgundy', color:'Borgoña',        hex:'#7f1d1d',  stroke:'#f87171', category:'oscuros',  badge:null },
  { id:10, name:'Polo Blush',    color:'Rosa suave',     hex:'#fce7f3',  stroke:'#ec4899', category:'colores',  badge:null },
  { id:11, name:'Polo Camel',    color:'Camel',          hex:'#d97706',  stroke:'#fef3c7', category:'colores',  badge:null },
  { id:12, name:'Polo Slate',    color:'Pizarra',        hex:'#334155',  stroke:'#94a3b8', category:'oscuros',  badge:null },
];

const PRICE = 25;

/* ---- Cart State ---- */
let cart = [];
let activeFilter = 'all';

/* ---- DOM refs ---- */
const productsGrid   = document.getElementById('productsGrid');
const cartSidebar    = document.getElementById('cartSidebar');
const cartOverlay    = document.getElementById('cartOverlay');
const cartItemsEl    = document.getElementById('cartItems');
const cartEmptyEl    = document.getElementById('cartEmpty');
const cartFooterEl   = document.getElementById('cartFooter');
const cartCountEl    = document.getElementById('cartCount');
const cartTotalEl    = document.getElementById('cartTotal');
const cartBtn        = document.getElementById('cartBtn');
const cartClose      = document.getElementById('cartClose');
const menuBtn        = document.getElementById('menuBtn');
const mobileMenu     = document.getElementById('mobileMenu');
const toastEl        = document.getElementById('toast');
const toastMsg       = document.getElementById('toastMsg');
const navbar         = document.getElementById('navbar');

/* ================================================
   POLO SVG HELPER
   ================================================ */
function poloSVG(strokeColor) {
  return `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
      <path d="M60,30 L30,60 L10,55 L20,110 L45,105 L45,220 L155,220 L155,105 L180,110 L190,55 L170,60 L140,30 Q120,20 100,22 Q80,20 60,30Z"
            fill="${strokeColor}22" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M60,30 Q80,50 100,48 Q120,50 140,30" fill="none" stroke="${strokeColor}" stroke-width="3"/>
      <ellipse cx="100" cy="36" rx="18" ry="10" fill="none" stroke="${strokeColor}" stroke-width="2.5"/>
    </svg>`;
}

/* ================================================
   RENDER PRODUCTS
   ================================================ */
function renderProducts(filter = 'all') {
  const filtered = filter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === filter);

  productsGrid.innerHTML = '';

  filtered.forEach((product, i) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.style.animationDelay = `${i * 0.06}s`;
    card.dataset.id = product.id;

    const isLight = isLightColor(product.hex);
    const badgeHtml = product.badge
      ? `<div class="product-badge">${product.badge}</div>` : '';

    card.innerHTML = `
      <div class="product-visual" style="background:${product.hex};">
        ${badgeHtml}
        <div style="width:60%;height:60%;">${poloSVG(product.stroke)}</div>
        <div class="product-overlay"></div>
      </div>
      <div class="product-info">
        <div class="product-info-top">
          <div>
            <div class="product-name" style="color:${isLight?'#0A0A0A':'#0A0A0A'}">${product.name}</div>
            <div class="product-color-tag">${product.color}</div>
          </div>
          <div class="product-price">S/${PRICE}</div>
        </div>
        <button class="btn-add" data-id="${product.id}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Agregar al carrito
        </button>
      </div>`;

    productsGrid.appendChild(card);
  });

  /* Attach add-to-cart listeners */
  productsGrid.querySelectorAll('.btn-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(Number(btn.dataset.id));
      btn.classList.add('added');
      btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Agregado`;
      setTimeout(() => {
        btn.classList.remove('added');
        btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Agregar al carrito`;
      }, 2000);
    });
  });
}

function isLightColor(hex) {
  const c = hex.replace('#','');
  const r = parseInt(c.substring(0,2),16);
  const g = parseInt(c.substring(2,4),16);
  const b = parseInt(c.substring(4,6),16);
  return (0.299*r + 0.587*g + 0.114*b) > 186;
}

/* ================================================
   FILTERS
   ================================================ */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderProducts(activeFilter);
  });
});

/* ================================================
   CART LOGIC
   ================================================ */
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
  showToast(`${product.name} agregado al carrito`);
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  updateCartUI();
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(productId);
  else updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.qty * PRICE, 0);

  /* Count badge */
  cartCountEl.textContent = totalItems;
  if (totalItems > 0) {
    cartCountEl.classList.add('visible');
  } else {
    cartCountEl.classList.remove('visible');
  }

  /* Cart total */
  cartTotalEl.textContent = `S/${totalPrice}`;

  /* Items list */
  if (cart.length === 0) {
    cartEmptyEl.style.display = 'flex';
    cartFooterEl.style.display = 'none';
    cartItemsEl.innerHTML = '';
    cartItemsEl.appendChild(cartEmptyEl);
    return;
  }

  cartEmptyEl.style.display = 'none';
  cartFooterEl.style.display = 'flex';

  cartItemsEl.innerHTML = '';
  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-color" style="background:${item.hex};">
        <div style="width:28px;height:28px;">${poloSVG(item.stroke)}</div>
      </div>
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <span>${item.color}</span>
      </div>
      <div class="cart-item-right">
        <span class="cart-item-price">S/${item.qty * PRICE}</span>
        <div class="qty-controls">
          <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>`;
    cartItemsEl.appendChild(el);
  });

  cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      changeQty(id, action === 'inc' ? 1 : -1);
    });
  });
}

/* ---- Open / Close cart ---- */
function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

/* ---- Checkout stub ---- */
document.querySelector('.btn-checkout').addEventListener('click', () => {
  if (cart.length === 0) return;
  const total = cart.reduce((s,i) => s + i.qty * PRICE, 0);
  const itemsText = cart.map(i => `${i.qty}x ${i.name} (${i.color})`).join('%0A');
  const msg = `Hola! Quiero comprar:%0A${itemsText}%0ATotal: S/${total}`;
  window.open(`https://wa.me/51999999999?text=${msg}`, '_blank');
});

/* ================================================
   TOAST
   ================================================ */
let toastTimer;
function showToast(message) {
  toastMsg.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

/* ================================================
   NAVBAR SCROLL
   ================================================ */
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
}, { passive: true });

/* ================================================
   MOBILE MENU
   ================================================ */
menuBtn.addEventListener('click', () => {
  menuBtn.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    menuBtn.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

/* ================================================
   SCROLL REVEAL (IntersectionObserver)
   ================================================ */
const revealEls = document.querySelectorAll(
  '.feature-card, .testimonial-card, .why-left, .section-header'
);

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(28px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
  io.observe(el);
});

/* ================================================
   INIT
   ================================================ */
renderProducts('all');
updateCartUI();
