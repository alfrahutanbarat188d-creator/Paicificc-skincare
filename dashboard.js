// public/js/dashboard.js

// ============================================
// STATE
// ============================================
let isLoggedIn = false;
let pricingData = null;
let historyData = [];

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  // Cek login status
  checkLoginStatus();
  
  // Setup navigation
  setupNavigation();
});

// ============================================
// LOGIN
// ============================================

async function checkLoginStatus() {
  try {
    const response = await fetch('/api/admin/stats');
    if (response.ok) {
      isLoggedIn = true;
      document.getElementById('loginOverlay').classList.add('hidden');
      loadDashboardData();
    } else {
      showLogin();
    }
  } catch (error) {
    showLogin();
  }
}

function showLogin() {
  document.getElementById('loginOverlay').classList.remove('hidden');
}

async function loginAdmin(e) {
  e.preventDefault();
  
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const errorEl = document.getElementById('loginError');
  
  try {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    if (response.ok) {
      isLoggedIn = true;
      document.getElementById('loginOverlay').classList.add('hidden');
      loadDashboardData();
      errorEl.style.display = 'none';
    } else {
      const data = await response.json();
      errorEl.textContent = data.error || 'Login gagal';
      errorEl.style.display = 'block';
    }
  } catch (error) {
    errorEl.textContent = 'Terjadi kesalahan, silakan coba lagi';
    errorEl.style.display = 'block';
  }
}

async function logoutAdmin() {
  try {
    await fetch('/api/admin/logout', { method: 'POST' });
    isLoggedIn = false;
    location.reload();
  } catch (error) {
    alert('Gagal logout');
  }
}

// ============================================
// NAVIGATION
// ============================================

function setupNavigation() {
  const links = document.querySelectorAll('.sidebar-nav a');
  links.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const target = this.getAttribute('href');
      if (target === '#') return;
      
      // Update active state
      links.forEach(l => l.classList.remove('active'));
      this.classList.add('active');
      
      // Show section
      const sectionId = target.substring(1);
      document.querySelectorAll('.dashboard-section').forEach(s => s.style.display = 'none');
      document.getElementById(sectionId).style.display = 'block';
      
      // Load data for section
      if (sectionId === 'pricing') loadPricingData();
      if (sectionId === 'history') loadHistoryData();
    });
  });
}

// ============================================
// LOAD DATA
// ============================================

async function loadDashboardData() {
  try {
    const [stats, pricing, history] = await Promise.all([
      fetch('/api/admin/stats').then(r => r.json()),
      fetch('/api/pricing').then(r => r.json()),
      fetch('/api/history').then(r => r.json())
    ]);
    
    // Update stats
    updateStats(stats);
    
    // Store data
    pricingData = pricing;
    historyData = history;
    
    // Load default view
    loadPricingData();
  } catch (error) {
    console.error('Error loading dashboard data:', error);
  }
}

// ============================================
// STATISTICS
// ============================================

function updateStats(stats) {
  document.getElementById('totalEstimations').textContent = stats.total || 0;
  document.getElementById('totalRevenue').textContent = formatRupiah(stats.totalRevenue || 0);
  document.getElementById('avgPrice').textContent = formatRupiah(stats.avgPrice || 0);
  
  // Popular category
  let popular = '-';
  let maxCount = 0;
  for (const [cat, data] of Object.entries(stats.categories || {})) {
    if (data.count > maxCount) {
      maxCount = data.count;
      popular = cat;
    }
  }
  document.getElementById('popularCategory').textContent = popular;
  
  // Category stats
  const categoryStats = document.getElementById('categoryStats');
  categoryStats.innerHTML = '';
  for (const [cat, data] of Object.entries(stats.categories || {})) {
    const el = document.createElement('div');
    el.className = 'category-stat';
    el.innerHTML = `
      <span class="name">${cat}</span>
      <span class="count">${data.count} order (${formatRupiah(data.total)})</span>
    `;
    categoryStats.appendChild(el);
  }
}

// ============================================
// PRICING
// ============================================

function loadPricingData() {
  const grid = document.getElementById('pricingGrid');
  grid.innerHTML = '';
  
  if (!pricingData) return;
  
  pricingData.categories.forEach((cat, index) => {
    const card = document.createElement('div');
    card.className = 'pricing-card';
    card.innerHTML = `
      <h3>${cat.name}</h3>
      <div class="pricing-field">
        <label>Set Min</label>
        <input type="number" id="setMin_${index}" value="${cat.setMin || 0}">
      </div>
      <div class="pricing-field">
        <label>Set Max</label>
        <input type="number" id="setMax_${index}" value="${cat.setMax || 0}">
      </div>
      <div class="pricing-field">
        <label>Atasan Min</label>
        <input type="number" id="atasanMin_${index}" value="${cat.atasanMin || 0}">
      </div>
      <div class="pricing-field">
        <label>Atasan Max</label>
        <input type="number" id="atasanMax_${index}" value="${cat.atasanMax || 0}">
      </div>
      <div class="pricing-field">
        <label>Bawahan Min</label>
        <input type="number" id="bawahanMin_${index}" value="${cat.bawahanMin || 0}">
      </div>
      <div class="pricing-field">
        <label>Bawahan Max</label>
        <input type="number" id="bawahanMax_${index}" value="${cat.bawahanMax || 0}">
      </div>
      <div class="pricing-field">
        <label>Jas Min</label>
        <input type="number" id="jasMin_${index}" value="${cat.jasMin || 0}">
      </div>
      <div class="pricing-field">
        <label>Jas Max</label>
        <input type="number" id="jasMax_${index}" value="${cat.jasMax || 0}">
      </div>
    `;
    grid.appendChild(card);
  });
}

async function savePricing() {
  if (!pricingData) return;
  
  // Collect data from inputs
  pricingData.categories.forEach((cat, index) => {
    cat.setMin = parseInt(document.getElementById(`setMin_${index}`).value) || 0;
    cat.setMax = parseInt(document.getElementById(`setMax_${index}`).value) || 0;
    cat.atasanMin = parseInt(document.getElementById(`atasanMin_${index}`).value) || 0;
    cat.atasanMax = parseInt(document.getElementById(`atasanMax_${index}`).value) || 0;
    cat.bawahanMin = parseInt(document.getElementById(`bawahanMin_${index}`).value) || 0;
    cat.bawahanMax = parseInt(document.getElementById(`bawahanMax_${index}`).value) || 0;
    cat.jasMin = parseInt(document.getElementById(`jasMin_${index}`).value) || 0;
    cat.jasMax = parseInt(document.getElementById(`jasMax_${index}`).value) || 0;
  });
  
  try {
    const response = await fetch('/api/admin/pricing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pricingData)
    });
    
    if (response.ok) {
      alert('✅ Data harga berhasil disimpan!');
    } else {
      alert('❌ Gagal menyimpan data harga');
    }
  } catch (error) {
    alert('❌ Terjadi kesalahan: ' + error.message);
  }
}

// ============================================
// HISTORY
// ============================================

function loadHistoryData() {
  const tbody = document.getElementById('historyBody');
  tbody.innerHTML = '';
  
  if (!historyData || historyData.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#6b6560;">Belum ada data estimasi</td></tr>';
    return;
  }
  
  historyData.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>#${item.id}</td>
      <td>${formatDate(item.tanggal)}</td>
      <td>${item.aiAnalysis.jenis}</td>
      <td>${item.pricing.kategori}</td>
      <td>${formatRupiah(item.pricing.harga)}</td>
      <td>${item.aiAnalysis.confidence}%</td>
      <td>
        <button class="btn btn-outline" onclick="viewDetail(${item.id})">Detail</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function viewDetail(id) {
  const item = historyData.find(h => h.id === id);
  if (!item) return;
  
  const detail = `
    📋 Detail Estimasi #${item.id}
    
    📅 Tanggal: ${formatDate(item.tanggal)}
    
    🤖 Analisis AI:
    - Jenis: ${item.aiAnalysis.jenis}
    - Detail: ${item.aiAnalysis.detail.join(', ')}
    - Kerumitan: ${item.aiAnalysis.kerumitan}
    - Confidence: ${item.aiAnalysis.confidence}%
    
    💰 Harga: ${formatRupiah(item.pricing.harga)}
    ⏱️ Estimasi Waktu: ${item.pricing.estimasiHari} hari
    📦 Kategori: ${item.pricing.kategori}
    
    📝 Order Data:
    - Kategori: ${item.orderData.kategori}
    - Jenis Kelamin: ${item.orderData.jenisKelamin}
    - Jumlah: ${item.orderData.jumlah}
    - Bahan: ${item.orderData.bahan}
  `;
  
  alert(detail);
}

async function exportCSV() {
  try {
    const response = await fetch('/api/admin/export');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'estimations.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    alert('Gagal export CSV');
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}