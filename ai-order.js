// public/js/ai-order.js

// ============================================
// STATE
// ============================================
let currentStep = 1;
let uploadedFiles = [];
let selectedBahan = null;
let analysisResult = null;
let priceResult = null;
let orderId = null;

// ============================================
// STEP NAVIGATION
// ============================================

function goToStep(step) {
  // Validasi
  if (step > currentStep) {
    if (!validateStep(currentStep)) return;
  }

  // Update UI
  document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
  document.querySelector(`.step-content[data-step="${step}"]`).classList.add('active');
  
  document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
  document.querySelector(`.step[data-step="${step}"]`).classList.add('active');
  
  // Update progress bar
  const progress = ((step - 1) / 5) * 100;
  document.getElementById('progressFill').style.width = progress + '%';
  
  currentStep = step;

  // Scroll ke atas
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep(step) {
  switch(step) {
    case 1:
      if (uploadedFiles.length === 0) {
        alert('Mohon upload minimal 1 foto pakaian.');
        return false;
      }
      return true;
    case 2:
      const deskripsi = document.getElementById('deskripsi').value.trim();
      if (!deskripsi) {
        alert('Mohon isi deskripsi pakaian.');
        return false;
      }
      return true;
    case 3:
      // Validasi ukuran (opsional, bisa diisi sebagian)
      return true;
    case 4:
      if (!selectedBahan) {
        alert('Mohon pilih bahan.');
        return false;
      }
      return true;
    default:
      return true;
  }
}

// ============================================
// UPLOAD FILES
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');

  // Click to upload
  uploadArea.addEventListener('click', () => fileInput.click());

  // File change
  fileInput.addEventListener('change', handleFileSelect);

  // Drag and drop
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  });
});

function handleFileSelect(e) {
  const files = e.target.files;
  if (files.length > 0) {
    handleFiles(files);
  }
}

function handleFiles(files) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxFiles = 5;
  
  for (let file of files) {
    if (uploadedFiles.length >= maxFiles) {
      alert(`Maksimal ${maxFiles} foto.`);
      break;
    }
    
    if (!allowedTypes.includes(file.type)) {
      alert('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.');
      continue;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file maksimal 5MB.');
      continue;
    }
    
    uploadedFiles.push(file);
  }
  
  updatePreview();
}

function updatePreview() {
  const container = document.getElementById('previewContainer');
  container.innerHTML = '';
  
  uploadedFiles.forEach((file, index) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const item = document.createElement('div');
      item.className = 'preview-item';
      item.innerHTML = `
        <img src="${e.target.result}" alt="Preview ${index + 1}">
        <button class="remove-btn" onclick="removeFile(${index})">×</button>
      `;
      container.appendChild(item);
    };
    reader.readAsDataURL(file);
  });
}

function removeFile(index) {
  uploadedFiles.splice(index, 1);
  updatePreview();
}

// ============================================
// UKURAN - HELP MODAL
// ============================================

function showMeasurementHelp(type) {
  const modal = document.getElementById('measurementModal');
  const title = document.getElementById('measurementTitle');
  const content = document.getElementById('measurementContent');
  const noMeteran = document.getElementById('noMeteranInfo');

  if (type === 'all') {
    title.textContent = 'Cara Mengukur Tanpa Meteran';
    noMeteran.style.display = 'block';
    content.innerHTML = `
      <p><strong>Tips mengukur tanpa meteran:</strong></p>
      <ol>
        <li>Gunakan <strong>tali, benang, atau pita</strong> untuk mengukur bagian tubuh.</li>
        <li>Potong tali sesuai ukuran yang diinginkan.</li>
        <li>Ukur panjang tali menggunakan <strong>penggaris</strong>.</li>
        <li>Catat hasilnya dalam centimeter (cm).</li>
      </ol>
      <h4>Panduan Ukuran:</h4>
      <ul>
        <li><strong>Panjang Bahu:</strong> Dari ujung bahu kiri ke ujung bahu kanan.</li>
        <li><strong>Lingkar Dada:</strong> Ukur melingkar di bagian dada terbesar.</li>
        <li><strong>Lingkar Pinggang:</strong> Ukur melingkar di bagian pinggang terkecil.</li>
        <li><strong>Lingkar Pinggul:</strong> Ukur melingkar di bagian pinggul terbesar.</li>
        <li><strong>Lingkar Lengan Atas:</strong> Ukur melingkar di bagian lengan atas terbesar.</li>
        <li><strong>Panjang Lengan:</strong> Dari bahu hingga pergelangan tangan.</li>
        <li><strong>Panjang Baju:</strong> Dari bahu hingga panjang yang diinginkan.</li>
        <li><strong>Panjang Celana:</strong> Dari pinggang hingga mata kaki.</li>
      </ul>
    `;
  } else {
    noMeteran.style.display = 'none';
    const guides = {
      bahu: 'Dari ujung bahu kiri ke ujung bahu kanan, diukur lurus ke belakang.',
      dada: 'Ukur melingkar di bagian dada terbesar (biasanya tepat di bawah ketiak).',
      pinggang: 'Ukur melingkar di bagian pinggang terkecil (di atas pusar).',
      pinggul: 'Ukur melingkar di bagian pinggul terbesar (sekitar 20cm di bawah pinggang).',
      lenganAtas: 'Ukur melingkar di bagian lengan atas terbesar.',
      panjangLengan: 'Dari bahu (tulang selangka) hingga pergelangan tangan.',
      panjangBaju: 'Dari bahu (tulang leher) hingga panjang yang diinginkan.',
      paha: 'Ukur melingkar di bagian paha terbesar (sekitar 5cm di bawah selangkangan).',
      lutut: 'Ukur melingkar di bagian lutut.',
      bawahCelana: 'Ukur melingkar di bagian bawah celana yang diinginkan.',
      panjangCelana: 'Dari pinggang hingga mata kaki.',
      selangkangan: 'Dari bagian bawah selangkangan hingga mata kaki.'
    };
    
    const guideText = guides[type] || 'Ukur dengan meteran kain, pastikan tidak terlalu longgar atau ketat.';
    title.textContent = `Cara Mengukur ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    content.innerHTML = `
      <p><strong>${guideText}</strong></p>
      <p style="margin-top: 12px;">Tips: Gunakan meteran kain, ukur dengan posisi badan berdiri tegak, jangan terlalu longgar atau ketat.</p>
    `;
  }
  
  modal.classList.add('active');
}

function closeMeasurementModal() {
  document.getElementById('measurementModal').classList.remove('active');
}

// Close modal on overlay click
document.getElementById('measurementModal').addEventListener('click', function(e) {
  if (e.target === this) {
    closeMeasurementModal();
  }
});

// ============================================
// BAHAN SELECTION
// ============================================

function selectBahan(type) {
  selectedBahan = type;
  document.querySelectorAll('.bahan-option').forEach(el => el.classList.remove('selected'));
  document.querySelector(`.bahan-option[onclick="selectBahan('${type}')"]`).classList.add('selected');
}

// ============================================
// ANALYZE WITH AI
// ============================================

async function analyzeWithAI() {
  // Validasi
  if (uploadedFiles.length === 0) {
    alert('Mohon upload minimal 1 foto pakaian.');
    return;
  }
  
  if (!selectedBahan) {
    alert('Mohon pilih bahan.');
    return;
  }

  // Go to loading step
  goToStep(5);
  document.getElementById('loadingText').textContent = 'Menganalisis gambar dengan AI...';
  document.getElementById('loadingBar').style.animation = 'loadProgress 3s ease-in-out forwards';

  // Kumpulkan data order
  const orderData = {
    deskripsi: document.getElementById('deskripsi').value.trim(),
    kategori: document.getElementById('kategori').value,
    jenisKelamin: document.getElementById('jenisKelamin').value,
    jenisPakaian: document.getElementById('jenisPakaian').value,
    jumlah: parseInt(document.getElementById('jumlah').value) || 1,
    ukuran: {
      panjangBahu: document.getElementById('panjangBahu').value || 0,
      lingkarDada: document.getElementById('lingkarDada').value || 0,
      lingkarPinggang: document.getElementById('lingkarPinggang').value || 0,
      lingkarPinggul: document.getElementById('lingkarPinggul').value || 0,
      lingkarLenganAtas: document.getElementById('lingkarLenganAtas').value || 0,
      panjangLengan: document.getElementById('panjangLengan').value || 0,
      panjangBaju: document.getElementById('panjangBaju').value || 0,
      lingkarPinggangBawahan: document.getElementById('lingkarPinggangBawahan').value || 0,
      lingkarPinggulBawahan: document.getElementById('lingkarPinggulBawahan').value || 0,
      lingkarPaha: document.getElementById('lingkarPaha').value || 0,
      lingkarLutut: document.getElementById('lingkarLutut').value || 0,
      lingkarBawahCelana: document.getElementById('lingkarBawahCelana').value || 0,
      panjangCelana: document.getElementById('panjangCelana').value || 0,
      panjangSelangkangan: document.getElementById('panjangSelangkangan').value || 0
    },
    bahan: selectedBahan
  };

  try {
    // Siapkan form data
    const formData = new FormData();
    uploadedFiles.forEach(file => formData.append('images', file));
    formData.append('orderData', JSON.stringify(orderData));

    // Kirim ke backend
    const response = await fetch('/api/analyze', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Gagal menganalisis gambar');
    }

    const result = await response.json();
    
    // Simpan hasil
    analysisResult = result.analysis;
    priceResult = result.pricing;
    orderId = result.orderId;

    // Tampilkan hasil
    displayResults(analysisResult, priceResult, orderData);
    goToStep(6);

  } catch (error) {
    console.error('Error:', error);
    document.getElementById('loadingText').textContent = '❌ Terjadi kesalahan. Silakan coba lagi.';
    setTimeout(() => {
      goToStep(4);
    }, 2000);
  }
}

// ============================================
// DISPLAY RESULTS
// ============================================

function displayResults(analysis, pricing, orderData) {
  // Jenis
  document.getElementById('resultJenis').textContent = analysis.jenis || 'Tidak teridentifikasi';
  
  // Detail
  const detailList = document.getElementById('resultDetail');
  detailList.innerHTML = '';
  if (analysis.detail && analysis.detail.length > 0) {
    analysis.detail.forEach(d => {
      const li = document.createElement('li');
      li.textContent = d;
      detailList.appendChild(li);
    });
  } else {
    detailList.innerHTML = '<li>Tidak ada detail spesifik</li>';
  }
  
  // Kategori
  document.getElementById('resultKategori').textContent = pricing.kategori || '-';
  
  // Ukuran
  const sizeText = orderData.kategori === 'anak' ? 'Anak' : 'Dewasa';
  document.getElementById('resultUkuran').textContent = sizeText;
  
  // Bahan
  const bahanText = orderData.bahan === 'ogta' ? 'Menggunakan Bahan OGTA' : 'Menggunakan Bahan Sendiri';
  document.getElementById('resultBahan').textContent = bahanText;
  
  // Harga
  document.getElementById('resultHarga').textContent = formatRupiah(pricing.harga);
  
  // Waktu
  document.getElementById('resultWaktu').textContent = `${pricing.estimasiHari} hari kerja`;
  
  // Confidence
  document.getElementById('resultConfidence').textContent = `${analysis.confidence || 0}%`;
  
  // Bonus
  const bonusContainer = document.getElementById('bonusContainer');
  if (pricing.bonus && pricing.bonus.length > 0) {
    bonusContainer.style.display = 'block';
    document.getElementById('resultBonus').textContent = pricing.bonus.join(', ');
  } else {
    bonusContainer.style.display = 'none';
  }
}

function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number);
}

// ============================================
// ORDER VIA WHATSAPP
// ============================================

function orderViaWhatsApp() {
  if (!analysisResult || !priceResult) {
    alert('Silakan lakukan analisis terlebih dahulu.');
    return;
  }

  const deskripsi = document.getElementById('deskripsi').value.trim();
  const kategori = document.getElementById('kategori').value;
  const jenisKelamin = document.getElementById('jenisKelamin').value;
  const jenisPakaian = document.getElementById('jenisPakaian').value;
  const jumlah = document.getElementById('jumlah').value;
  const bahan = selectedBahan === 'ogta' ? 'Menggunakan Bahan OGTA' : 'Menggunakan Bahan Sendiri';

  const message = `Halo OGTA Fashion! Saya ingin memesan jahit dengan detail berikut:

📋 *Detail Pesanan:*
- Jenis Pakaian: ${jenisPakaian}
- Kategori: ${kategori === 'anak' ? 'Anak' : 'Dewasa'}
- Jenis Kelamin: ${jenisKelamin}
- Deskripsi: ${deskripsi}
- Jumlah: ${jumlah}
- Bahan: ${bahan}

📏 *Ukuran:*
- Panjang Bahu: ${document.getElementById('panjangBahu').value} cm
- Lingkar Dada: ${document.getElementById('lingkarDada').value} cm
- Lingkar Pinggang: ${document.getElementById('lingkarPinggang').value} cm
- Lingkar Pinggul: ${document.getElementById('lingkarPinggul').value} cm
- Panjang Baju: ${document.getElementById('panjangBaju').value} cm

🤖 *Hasil Analisis AI:*
- Jenis: ${analysisResult.jenis}
- Detail: ${analysisResult.detail.join(', ')}
- Kerumitan: ${analysisResult.kerumitan}
- Confidence: ${analysisResult.confidence}%

💰 *Estimasi Harga: ${formatRupiah(priceResult.harga)}*
⏱️ *Estimasi Waktu: ${priceResult.estimasiHari} hari kerja*

⚠️ *Catatan:* Harga merupakan estimasi dan akan dikonfirmasi kembali oleh admin OGTA Fashion.

Terima kasih! 🙏`;

  const waNumber = '6282320856806';
  const encodedMessage = encodeURIComponent(message);
  const waUrl = `https://wa.me/${waNumber}?text=${encodedMessage}`;

  window.open(waUrl, '_blank');
}

// ============================================
// RESET FORM
// ============================================

function resetForm() {
  if (confirm('Apakah Anda yakin ingin mengulang dari awal?')) {
    // Reset state
    uploadedFiles = [];
    selectedBahan = null;
    analysisResult = null;
    priceResult = null;
    orderId = null;
    
    // Reset UI
    document.getElementById('previewContainer').innerHTML = '';
    document.getElementById('fileInput').value = '';
    document.querySelectorAll('.bahan-option').forEach(el => el.classList.remove('selected'));
    
    // Reset form
    document.querySelectorAll('input, textarea, select').forEach(el => el.value = '');
    document.getElementById('jumlah').value = '1';
    document.getElementById('kategori').value = 'dewasa';
    document.getElementById('jenisKelamin').value = 'wanita';
    
    // Go to step 1
    goToStep(1);
  }
}

// ============================================
// ESC KEY TO CLOSE MODAL
// ============================================

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeMeasurementModal();
  }
});