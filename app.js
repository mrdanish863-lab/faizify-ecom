const starterProducts = [
  { name: 'Everyday Canvas Tote', category: 'Accessories', price: 28, inventory: 24, emoji: '👜', color: '#f5e8d8' },
  { name: 'The Sunday Mug', category: 'Home & living', price: 18, inventory: 8, emoji: '☕', color: '#e8e2d9' },
  { name: 'Soft Knit Beanie', category: 'Apparel', price: 34, inventory: 16, emoji: '🧶', color: '#e8e4f0' },
  { name: 'Botanical Desk Set', category: 'Home & living', price: 42, inventory: 0, emoji: '🌿', color: '#e3ede3' }
];

let products;
try {
  const saved = JSON.parse(localStorage.getItem('faizify-products') || 'null');
  products = Array.isArray(saved) ? saved : starterProducts;
} catch { products = starterProducts; }

const rows = document.getElementById('productRows');
const dialog = document.getElementById('productDialog');
const form = document.getElementById('productForm');
const toast = document.getElementById('toast');
let toastTimer;

function renderProducts() {
  rows.innerHTML = products.slice(0, 5).map((product, index) => {
    const stockClass = product.inventory === 0 ? 'stock-out' : product.inventory < 10 ? 'stock-low' : '';
    const stockText = product.inventory === 0 ? 'Out of stock' : `${product.inventory} in stock`;
    return `<tr>
      <td><div class="product-cell"><span class="product-thumb" style="background:${escapeHtml(product.color || '#e9efe9')}">${escapeHtml(product.emoji || '✦')}</span><span><span class="product-title">${escapeHtml(product.name)}</span><span class="product-category">${escapeHtml(product.category || 'Other')}</span></span></div></td>
      <td><span class="status-pill">Active</span></td>
      <td class="${stockClass}">${stockText}</td>
      <td class="price-cell">$${Number(product.price).toFixed(2)}</td>
      <td><button class="row-menu" data-remove="${index}" aria-label="Remove ${escapeHtml(product.name)}">···</button></td>
    </tr>`;
  }).join('');
  document.getElementById('productCount').textContent = products.length;
  rows.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
    const removed = products.splice(Number(button.dataset.remove), 1)[0];
    persistProducts();
    showToast(`${removed.name} removed from your products`);
  }));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function persistProducts() {
  localStorage.setItem('faizify-products', JSON.stringify(products));
  renderProducts();
}

function openProductDialog() {
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else showToast('Product form is not supported in this browser.');
}

document.getElementById('addProductTop').addEventListener('click', openProductDialog);
document.getElementById('addProductBottom').addEventListener('click', openProductDialog);
document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
document.getElementById('cancelDialog').addEventListener('click', () => dialog.close());
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  products.unshift({
    name,
    price: Number(data.get('price')),
    inventory: Number(data.get('inventory')),
    category: data.get('category'),
    emoji: '✦',
    color: '#e8efe8'
  });
  persistProducts();
  form.reset();
  dialog.close();
  showToast(`${name} added to your store`);
});

document.getElementById('viewStore').addEventListener('click', () => showToast('Your public storefront is coming soon.'));
document.getElementById('viewProducts').addEventListener('click', () => showToast(`${products.length} products in your catalog`));
document.getElementById('manageConnections').addEventListener('click', event => {
  event.preventDefault();
  showToast('Manual integrations are coming soon. Connect services with your own accounts—no automatic API connection yet.');
});
document.querySelectorAll('.nav-link[href^="#"]').forEach(link => link.addEventListener('click', () => {
  document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
  link.classList.add('active');
  document.getElementById('sidebar').classList.remove('open');
}));
document.getElementById('menuToggle').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));

document.querySelectorAll('.check-item:not(.completed)').forEach(item => item.addEventListener('click', event => {
  event.preventDefault();
  showToast(`${item.querySelector('strong').textContent} setup is coming soon.`);
}));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

renderProducts();
