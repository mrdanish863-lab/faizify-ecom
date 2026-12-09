const STORAGE_KEY = 'faizify-store-v2';
const defaults = { settings: { storeName: 'My Faizify Store', description: 'Thoughtful finds, made for everyday life.', currency: 'USD' }, products: [], orders: [] };
const currencyLocales = { USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', INR: 'en-IN', PKR: 'en-PK' };
let state = loadState();
let editingProductId = null;
let cart = [];
let toastTimer;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!parsed || typeof parsed !== 'object') return structuredClone(defaults);
    return { settings: { ...defaults.settings, ...(parsed.settings || {}) }, products: Array.isArray(parsed.products) ? parsed.products : [], orders: Array.isArray(parsed.orders) ? parsed.orders : [] };
  } catch { return JSON.parse(JSON.stringify(defaults)); }
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { showToast('Could not save. Your browser storage may be full or disabled.'); return false; }
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
function money(amount) {
  try { return new Intl.NumberFormat(currencyLocales[state.settings.currency] || 'en-US', { style: 'currency', currency: state.settings.currency }).format(Number(amount) || 0); }
  catch { return `${state.settings.currency} ${(Number(amount) || 0).toFixed(2)}`; }
}
function showToast(message) {
  const node = $('#toast'); node.textContent = message; node.classList.add('show'); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 3000);
}
function productRow(product, expanded = false) {
  return `<tr><td><div class="product-cell"><span class="product-thumb" style="background:${escapeHtml(product.color || '#e9efe9')}">${escapeHtml(product.emoji || '✦')}</span><span><span class="product-title">${escapeHtml(product.name)}</span><span class="product-category">${escapeHtml(product.category || 'Other')}</span></span></div></td><td class="${Number(product.inventory) === 0 ? 'stock-out' : Number(product.inventory) < 10 ? 'stock-low' : ''}">${Number(product.inventory) === 0 ? 'Out of stock' : `${Number(product.inventory)} in stock`}</td><td class="price-cell">${money(product.price)}</td>${expanded ? `<td>${new Date(product.updatedAt || product.createdAt).toLocaleDateString()}</td>` : ''}<td><button class="row-menu" data-edit="${escapeHtml(product.id)}" aria-label="Edit ${escapeHtml(product.name)}">Edit</button><button class="row-menu delete-action" data-delete="${escapeHtml(product.id)}" aria-label="Delete ${escapeHtml(product.name)}">×</button></td></tr>`;
}
function render() {
  $('#sidebarStoreName').textContent = state.settings.storeName;
  $('#storeAvatar').textContent = state.settings.storeName.trim().charAt(0).toUpperCase() || 'F';
  $('#productCount').textContent = state.products.length;
  $('#orderCount').textContent = state.orders.length;
  $('#statProducts').textContent = state.products.length;
  $('#statOrders').textContent = state.orders.length;
  const sales = state.orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  $('#statSales').textContent = money(sales);
  $('#overviewProductRows').innerHTML = state.products.slice(0, 5).map(product => productRow(product)).join('');
  $('#allProductRows').innerHTML = state.products.map(product => productRow(product, true)).join('');
  $('#overviewEmpty').hidden = state.products.length > 0;
  $('#productsEmpty').hidden = state.products.length > 0;
  $('#orderRows').innerHTML = state.orders.slice().reverse().map(order => `<tr><td class="price-cell">${escapeHtml(order.id)}</td><td>${escapeHtml(order.customer)}<span class="product-category">${escapeHtml(order.email)}</span></td><td>${order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)</td><td><span class="status-pill">Demo order</span></td><td class="price-cell">${money(order.total)}</td></tr>`).join('');
  $('#ordersEmpty').hidden = state.orders.length > 0;
  renderStore();
}
function renderStore() {
  $('#storefrontName').textContent = state.settings.storeName;
  $('#storeHeroName').textContent = state.settings.storeName;
  $('#storeHeroDescription').textContent = state.settings.description || 'Welcome to our store.';
  $('#storeProducts').innerHTML = state.products.map(product => `<article class="store-product"><div class="store-product-art" style="background:${escapeHtml(product.color || '#e9efe9')}"><span>${escapeHtml(product.emoji || '✦')}</span></div><div class="store-product-info"><div class="product-category">${escapeHtml(product.category || 'Other')}</div><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.description || '')}</p><div class="store-product-buy"><strong>${money(product.price)}</strong><button class="button button-dark" data-add-cart="${escapeHtml(product.id)}" ${Number(product.inventory) <= 0 ? 'disabled' : ''}>${Number(product.inventory) <= 0 ? 'Sold out' : 'Add to cart'}</button></div></div></article>`).join('');
  $('#storeEmpty').hidden = state.products.length > 0;
  $('#cartCount').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}
function openProduct(product = null) {
  editingProductId = product?.id || null;
  const form = $('#productForm'); form.reset();
  $('#productDialogTitle').textContent = product ? 'Edit product' : 'Add a product';
  if (product) for (const [key, value] of Object.entries(product)) if (form.elements[key]) form.elements[key].value = value;
  $('#productDialog').showModal();
}
function navigate(page) {
  const names = { overview: 'Overview', products: 'Products', orders: 'Orders', settings: 'Store settings' };
  $$('.page-section').forEach(section => section.classList.toggle('active', section.id === `page-${page}`));
  $$('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === page));
  $('#breadcrumbTitle').textContent = names[page] || 'Overview';
  $('#sidebar').classList.remove('open');
  location.hash = page;
}
function openStore() {
  $('#adminApp').hidden = true; $('#storefront').hidden = false; window.scrollTo(0, 0); renderStore();
}
function backToAdmin() { $('#storefront').hidden = true; $('#adminApp').hidden = false; window.scrollTo(0, 0); }
function renderCart() {
  const lines = cart.map(item => {
    const product = state.products.find(entry => entry.id === item.id);
    if (!product) return '';
    return `<div class="cart-line"><div><strong>${escapeHtml(product.name)}</strong><small>${money(product.price)} each</small></div><div class="cart-controls"><button data-cart-change="${escapeHtml(item.id)}" data-delta="-1" aria-label="Remove one">−</button><span>${item.quantity}</span><button data-cart-change="${escapeHtml(item.id)}" data-delta="1" aria-label="Add one">+</button><button class="cart-remove" data-cart-remove="${escapeHtml(item.id)}">Remove</button></div><strong>${money(product.price * item.quantity)}</strong></div>`;
  }).join('');
  const total = cart.reduce((sum, item) => sum + (state.products.find(p => p.id === item.id)?.price || 0) * item.quantity, 0);
  $('#cartContents').innerHTML = lines ? `<div class="cart-lines">${lines}</div><div class="cart-total"><span>Demo total</span><strong>${money(total)}</strong></div>` : '<div class="empty-state">Your cart is empty. Add a product to get started.</div>';
  $('#checkoutForm').hidden = !cart.length;
}

$$('[data-action="add-product"]').forEach(button => button.addEventListener('click', () => openProduct()));
$$('[data-page]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); navigate(link.dataset.page); }));
$$('[data-page-link]').forEach(link => link.addEventListener('click', () => navigate(link.dataset.pageLink)));
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#previewStore').addEventListener('click', openStore);
$('#sidebarPreview').addEventListener('click', openStore);
$('#backToAdmin').addEventListener('click', backToAdmin);
$$('[data-close]').forEach(button => button.addEventListener('click', () => $(`#${button.dataset.close}`).close()));
$('#productForm').addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.currentTarget).entries());
  const product = { id: editingProductId || crypto.randomUUID(), name: values.name.trim(), price: Number(values.price), inventory: Number(values.inventory), category: values.category, description: values.description.trim(), emoji: editingProductId ? (state.products.find(item => item.id === editingProductId)?.emoji || '✦') : '✦', color: editingProductId ? (state.products.find(item => item.id === editingProductId)?.color || '#e8efe8') : '#e8efe8', createdAt: editingProductId ? state.products.find(item => item.id === editingProductId).createdAt : new Date().toISOString(), updatedAt: new Date().toISOString() };
  if (editingProductId) state.products = state.products.map(item => item.id === editingProductId ? product : item); else state.products.unshift(product);
  saveState(); render(); $('#productDialog').close(); showToast(editingProductId ? 'Product updated.' : 'Product added.');
});
document.addEventListener('click', event => {
  const edit = event.target.closest('[data-edit]'); if (edit) { const product = state.products.find(item => item.id === edit.dataset.edit); if (product) openProduct(product); }
  const remove = event.target.closest('[data-delete]'); if (remove) { state.products = state.products.filter(item => item.id !== remove.dataset.delete); cart = cart.filter(item => item.id !== remove.dataset.delete); saveState(); render(); showToast('Product removed.'); }
  const add = event.target.closest('[data-add-cart]'); if (add) { const product = state.products.find(item => item.id === add.dataset.addCart); const existing = cart.find(item => item.id === product.id); if (!product || (existing?.quantity || 0) >= Number(product.inventory)) return showToast('No more stock available.'); if (existing) existing.quantity++; else cart.push({ id: product.id, quantity: 1 }); renderStore(); showToast('Added to your cart.'); }
  const change = event.target.closest('[data-cart-change]'); if (change) { const item = cart.find(entry => entry.id === change.dataset.cartChange); const product = state.products.find(entry => entry.id === change.dataset.cartChange); item.quantity = Math.max(0, Math.min(Number(product.inventory), item.quantity + Number(change.dataset.delta))); cart = cart.filter(entry => entry.quantity); renderCart(); renderStore(); }
  const removeCart = event.target.closest('[data-cart-remove]'); if (removeCart) { cart = cart.filter(item => item.id !== removeCart.dataset.cartRemove); renderCart(); renderStore(); }
});
$('#openCart').addEventListener('click', () => { renderCart(); $('#cartDialog').showModal(); });
$('#checkoutForm').addEventListener('submit', event => {
  event.preventDefault();
  for (const item of cart) { const product = state.products.find(entry => entry.id === item.id); if (!product || product.inventory < item.quantity) return showToast('Stock changed. Please review your cart.'); }
  const values = Object.fromEntries(new FormData(event.currentTarget).entries());
  const items = cart.map(item => { const product = state.products.find(entry => entry.id === item.id); product.inventory -= item.quantity; return { id: product.id, name: product.name, price: product.price, quantity: item.quantity }; });
  state.orders.push({ id: `FZ-${Date.now().toString().slice(-7)}`, customer: values.customer.trim(), email: values.email.trim(), items, total: items.reduce((sum, item) => sum + item.price * item.quantity, 0), createdAt: new Date().toISOString() });
  cart = []; saveState(); render(); $('#cartDialog').close(); event.currentTarget.reset(); backToAdmin(); navigate('orders'); showToast('Demo order placed. No payment was collected.');
});
$('#settingsForm').addEventListener('submit', event => {
  event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget).entries());
  state.settings = { storeName: values.storeName.trim(), description: values.description.trim(), currency: values.currency }; saveState(); render(); showToast('Store settings saved in this browser.');
});
function initSettingsForm() { const form = $('#settingsForm'); for (const [key, value] of Object.entries(state.settings)) if (form.elements[key]) form.elements[key].value = value; }
const initialPage = ['overview', 'products', 'orders', 'settings'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
initSettingsForm(); render(); navigate(initialPage);
