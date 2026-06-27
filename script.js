// ── CONFIG ─────────────────────────────────────────────────────────────────────
const API_URL    = 'https://dummyjson.com/products?limit=100&skip=0';
const PER_PAGE   = 20;

// ── STATE ──────────────────────────────────────────────────────────────────────
let allProducts      = [];
let filteredProducts = [];
let currentPage      = 1;
let currentSort      = 'default';
let currentCategory  = 'all';
let currentRating    = 0;
let currentDiscount  = 0;
let currentMaxPrice  = 2000;
let dashboardCount        = 0;

// ── DOM ────────────────────────────────────────────────────────────────────────
const productGrid    = document.getElementById('productGrid');
const loadingState   = document.getElementById('loadingState');
const errorState     = document.getElementById('errorState');
const emptyState     = document.getElementById('emptyState');
const searchInput    = document.getElementById('searchInput');
const searchCategory = document.getElementById('searchCategory');
const refreshBtn     = document.getElementById('refreshBtn');
const retryBtn       = document.getElementById('retryBtn');
const categoryList   = document.getElementById('categoryList');
const priceRange     = document.getElementById('priceRange');
const priceVal       = document.getElementById('priceVal');
const resultCount    = document.getElementById('resultCount');
const pageInfo       = document.getElementById('pageInfo');
const pagination     = document.getElementById('pagination');
const dashboardNum        = document.getElementById('dashboardNum');

// Stats
const totalProductsEl   = document.getElementById('totalProducts');
const totalCategoriesEl = document.getElementById('totalCategories');
const avgPriceEl        = document.getElementById('avgPrice');
const avgRatingEl       = document.getElementById('avgRating');
const avgDiscountEl     = document.getElementById('avgDiscount');

// ── STATES ─────────────────────────────────────────────────────────────────────
function showLoading() {
  loadingState.classList.remove('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.add('hidden');
  productGrid.classList.add('hidden');
  pagination.classList.add('hidden');
}

function showError() {
  loadingState.classList.add('hidden');
  errorState.classList.remove('hidden');
  emptyState.classList.add('hidden');
  productGrid.classList.add('hidden');
  pagination.classList.add('hidden');
}

function showEmpty() {
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.remove('hidden');
  productGrid.classList.add('hidden');
  pagination.classList.add('hidden');
}

function showGrid() {
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.add('hidden');
  productGrid.classList.remove('hidden');
}

// ── FETCH ──────────────────────────────────────────────────────────────────────
async function fetchProducts() {
  showLoading();
  currentPage = 1;

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    allProducts = data.products;
    buildSidebar(allProducts);
    buildSearchCategories(allProducts);
    updateStats(allProducts);
    applyFilters();

  } catch (err) {
    console.error(err);
    showError();
  }
}

// ── BUILD SIDEBAR CATEGORIES ───────────────────────────────────────────────────
function buildSidebar(products) {
  const catMap = {};
  products.forEach(p => {
    catMap[p.category] = (catMap[p.category] || 0) + 1;
  });

  categoryList.innerHTML = '';

  // "All" option
  const allItem = document.createElement('div');
  allItem.className = 'cat-item active';
  allItem.dataset.cat = 'all';
  allItem.innerHTML = `All <span class="cat-count">${products.length}</span>`;
  allItem.addEventListener('click', () => setCat('all', allItem));
  categoryList.appendChild(allItem);

  Object.entries(catMap).sort().forEach(([cat, count]) => {
    const item = document.createElement('div');
    item.className = 'cat-item';
    item.dataset.cat = cat;
    item.innerHTML = `${capitalize(cat)} <span class="cat-count">${count}</span>`;
    item.addEventListener('click', () => setCat(cat, item));
    categoryList.appendChild(item);
  });
}

function setCat(cat, el) {
  currentCategory = cat;
  currentPage = 1;
  document.querySelectorAll('.cat-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
  applyFilters();
}

// ── BUILD SEARCH DROPDOWN CATEGORIES ──────────────────────────────────────────
function buildSearchCategories(products) {
  const cats = [...new Set(products.map(p => p.category))].sort();
  searchCategory.innerHTML = '<option value="all">All</option>';
  cats.forEach(cat => {
    const o = document.createElement('option');
    o.value = cat;
    o.textContent = capitalize(cat);
    searchCategory.appendChild(o);
  });
}

// ── STATS ──────────────────────────────────────────────────────────────────────
function updateStats(products) {
  if (!products.length) {
    [totalProductsEl, totalCategoriesEl, avgPriceEl, avgRatingEl, avgDiscountEl]
      .forEach(el => el.textContent = '—');
    return;
  }
  const cats    = new Set(products.map(p => p.category));
  const avgP    = products.reduce((s, p) => s + p.price, 0) / products.length;
  const avgR    = products.reduce((s, p) => s + p.rating, 0) / products.length;
  const avgD    = products.reduce((s, p) => s + p.discountPercentage, 0) / products.length;

  totalProductsEl.textContent   = products.length;
  totalCategoriesEl.textContent = cats.size;
  avgPriceEl.textContent        = `$${avgP.toFixed(0)}`;
  avgRatingEl.textContent       = `${avgR.toFixed(1)} ★`;
  avgDiscountEl.textContent     = `${avgD.toFixed(0)}%`;
}

// ── FILTERS ────────────────────────────────────────────────────────────────────
function applyFilters() {
  const query = searchInput.value.toLowerCase().trim();
  const searchCat = searchCategory.value;

  let result = allProducts.filter(p => {
    const matchQuery    = !query ||
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.brand?.toLowerCase().includes(query);
    const matchSideCat  = currentCategory === 'all' || p.category === currentCategory;
    const matchSearchCat= searchCat === 'all' || p.category === searchCat;
    const matchRating   = p.rating >= currentRating;
    const matchDiscount = p.discountPercentage >= currentDiscount;
    const matchPrice    = p.price <= currentMaxPrice;

    return matchQuery && matchSideCat && matchSearchCat &&
           matchRating && matchDiscount && matchPrice;
  });

  // Sort
  if (currentSort === 'price-asc')  result.sort((a,b) => a.price - b.price);
  if (currentSort === 'price-desc') result.sort((a,b) => b.price - a.price);
  if (currentSort === 'rating')     result.sort((a,b) => b.rating - a.rating);
  if (currentSort === 'discount')   result.sort((a,b) => b.discountPercentage - a.discountPercentage);

  filteredProducts = result;
  updateStats(result);
  renderPage();
}

// ── RENDER PAGE ────────────────────────────────────────────────────────────────
function renderPage() {
  if (!filteredProducts.length) { showEmpty(); return; }

  const total = filteredProducts.length;
  const totalPages = Math.ceil(total / PER_PAGE);
  if (currentPage > totalPages) currentPage = 1;

  const start = (currentPage - 1) * PER_PAGE;
  const end   = Math.min(start + PER_PAGE, total);
  const pageProducts = filteredProducts.slice(start, end);

  resultCount.textContent =
    `Showing ${start + 1}–${end} of ${total} results`;
  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

  productGrid.innerHTML = '';
  pageProducts.forEach(p => productGrid.appendChild(createCard(p)));

  showGrid();
  renderPagination(totalPages);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── CREATE CARD ────────────────────────────────────────────────────────────────
function createCard(p) {
  const card = document.createElement('div');
  card.className = 'card';

  const discountPct = Math.round(p.discountPercentage);
  const wasPrice    = (p.price / (1 - p.discountPercentage / 100)).toFixed(2);
  const stars       = renderStars(p.rating);
  const isBest      = p.rating >= 4.5;

  card.innerHTML = `
    ${discountPct > 0 ? `<div class="card-badge ${isBest ? 'best' : ''}">
      ${isBest ? '🏆 Best' : `-${discountPct}%`}
    </div>` : ''}
    <div class="card-img-wrap">
      <img src="${p.thumbnail}" alt="${p.title}" loading="lazy"
           onerror="this.src='https://via.placeholder.com/150?text=No+Image'"/>
    </div>
    <div class="card-body">
      <span class="card-cat">${p.category}</span>
      <p class="card-title">${p.title}</p>
      <div class="card-rating">
        <span class="stars">${stars}</span>
        <span class="rating-num">${p.rating.toFixed(1)}</span>
        <span class="rating-count">(${p.stock})</span>
      </div>
      <div class="card-price-row">
        <span class="price-now">$${p.price.toFixed(2)}</span>
        ${discountPct > 0
          ? `<span class="price-was">$${wasPrice}</span>
             <span class="price-off">${discountPct}% off</span>`
          : ''}
      </div>
      <button class="card-btn" onclick="addToDashboard(this, '${p.id}')">
        Add to Dashboard
      </button>
    </div>
  `;

  return card;
}

// ── STARS ──────────────────────────────────────────────────────────────────────
function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ── CART ───────────────────────────────────────────────────────────────────────
function addToDashboard(btn, id) {
  dashboardCount++;
  dashboardNum.textContent = dashboardCount;
  btn.textContent = '✓ Added';
  btn.classList.add('added');
  setTimeout(() => {
    btn.textContent = 'Add to Dashboard';
    btn.classList.remove('added');
  }, 1500);
}

// ── PAGINATION ─────────────────────────────────────────────────────────────────
function renderPagination(totalPages) {
  pagination.innerHTML = '';
  if (totalPages <= 1) { pagination.classList.add('hidden'); return; }

  pagination.classList.remove('hidden');

  const makeBtn = (label, page, active = false) => {
    const btn = document.createElement('button');
    btn.className = 'page-btn' + (active ? ' active' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => { currentPage = page; renderPage(); });
    return btn;
  };

  if (currentPage > 1) pagination.appendChild(makeBtn('← Prev', currentPage - 1));

  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 || i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pagination.appendChild(makeBtn(i, i, i === currentPage));
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      const dots = document.createElement('span');
      dots.textContent = '...';
      dots.style.padding = '0 6px';
      pagination.appendChild(dots);
    }
  }

  if (currentPage < totalPages) pagination.appendChild(makeBtn('Next →', currentPage + 1));
}

// ── HELPERS ────────────────────────────────────────────────────────────────────
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

function clearFilters() {
  searchInput.value       = '';
  searchCategory.value    = 'all';
  currentCategory         = 'all';
  currentRating           = 0;
  currentDiscount         = 0;
  currentMaxPrice         = 2000;
  currentSort             = 'default';
  currentPage             = 1;
  priceRange.value        = 2000;
  priceVal.textContent    = '2000';
  document.querySelector('input[name="rating"][value="0"]').checked   = true;
  document.querySelector('input[name="discount"][value="0"]').checked = true;
  document.querySelectorAll('.cat-item').forEach(i => {
    i.classList.toggle('active', i.dataset.cat === 'all');
  });
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.sort === 'default');
  });
  applyFilters();
}

// ── EVENTS ─────────────────────────────────────────────────────────────────────
searchInput.addEventListener('input', () => { currentPage = 1; applyFilters(); });
searchCategory.addEventListener('change', () => { currentPage = 1; applyFilters(); });

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentSort = btn.dataset.sort;
    currentPage = 1;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilters();
  });
});

document.querySelectorAll('input[name="rating"]').forEach(r => {
  r.addEventListener('change', () => {
    currentRating = parseFloat(r.value);
    currentPage = 1;
    applyFilters();
  });
});

document.querySelectorAll('input[name="discount"]').forEach(d => {
  d.addEventListener('change', () => {
    currentDiscount = parseFloat(d.value);
    currentPage = 1;
    applyFilters();
  });
});

priceRange.addEventListener('input', () => {
  currentMaxPrice = parseInt(priceRange.value);
  priceVal.textContent = currentMaxPrice;
  currentPage = 1;
  applyFilters();
});

refreshBtn.addEventListener('click', fetchProducts);
retryBtn.addEventListener('click', fetchProducts);

// ── INIT ───────────────────────────────────────────────────────────────────────
fetchProducts();
