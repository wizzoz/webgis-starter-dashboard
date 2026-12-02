/*
  Starter Dashboard Web GIS
  Peta (Leaflet), tabel dan grafik (Chart.js) yang membaca satu sumber data
  dan mengikuti satu filter yang sama.

  Cara membaca berkas ini:
  A. PENGATURAN   : bagian yang paling sering kamu ubah.
  B. KEADAAN      : data dan pilihan pengguna saat ini.
  C. FUNGSI DATA  : menyaring dan menghitung. Tidak menyentuh tampilan.
  D. TAMPILAN     : menggambar peta, tabel, grafik dan ringkasan.
  E. PERISTIWA    : apa yang terjadi saat pengguna memilih, mengetik, menekan.
  F. MULAI        : memuat data lalu menggambar untuk pertama kali.
*/

/* ===== A. PENGATURAN ===== */
const PENGATURAN = {
  berkasData: 'data/titik-kesehatan-depok.geojson',
  kolomPengenal: 'record_id',
  kolomNama: 'nama_tampil',
  kolomKategori: 'kategori_latihan',
  kolomWilayah: 'kecamatan_sumber',
  pusatPeta: [-6.395, 106.81],   // [lintang, bujur]
  zoomAwal: 12,
  // Warna tiap kategori. Kategori yang tidak terdaftar memakai warnaLain.
  warnaKategori: {
    'Apotek': '#1b9e77',
    'Klinik': '#d95f02',
    'Rumah sakit': '#7570b3',
    'Layanan gigi': '#e7298a',
    'Praktik dokter': '#66a61e',
    'Layanan lain tercatat': '#a6761d',
    'Belum terinci': '#666666'
  },
  warnaLain: '#444444'
};

/* ===== B. KEADAAN ===== */
const keadaan = {
  semuaFitur: [],     // seluruh rekaman dari berkas data
  kategori: 'Semua',  // pilihan kategori saat ini
  kataCari: ''        // teks pencarian saat ini
};
let peta, lapisanTitik, grafik;
const penandaPerId = new Map();

/* ===== C. FUNGSI DATA ===== */

// Mengembalikan rekaman yang cocok dengan kategori DAN kata cari.
function saringFitur(fitur, kategori, kataCari) {
  const kata = kataCari.trim().toLowerCase();
  return fitur.filter(function (f) {
    const p = f.properties;
    const cocokKategori = kategori === 'Semua' || p[PENGATURAN.kolomKategori] === kategori;
    const nama = String(p[PENGATURAN.kolomNama] || '').toLowerCase();
    const cocokKata = kata === '' || nama.includes(kata);
    return cocokKategori && cocokKata;
  });
}

// Menghitung jumlah rekaman per kategori. Hasilnya daftar [kategori, jumlah].
function hitungPerKategori(fitur) {
  const hitungan = {};
  fitur.forEach(function (f) {
    const k = f.properties[PENGATURAN.kolomKategori] || 'Tanpa kategori';
    hitungan[k] = (hitungan[k] || 0) + 1;
  });
  return Object.entries(hitungan).sort(function (a, b) { return b[1] - a[1]; });
}

function daftarKategori(fitur) {
  return hitungPerKategori(fitur).map(function (pasangan) { return pasangan[0]; }).sort();
}

function warnaUntuk(kategori) {
  return PENGATURAN.warnaKategori[kategori] || PENGATURAN.warnaLain;
}

// Mengubah teks agar aman ditampilkan sebagai HTML.
function amankan(teks) {
  return String(teks == null ? '' : teks)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ===== D. TAMPILAN ===== */

function siapkanPeta() {
  peta = L.map('peta').setView(PENGATURAN.pusatPeta, PENGATURAN.zoomAwal);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(peta);
  lapisanTitik = L.layerGroup().addTo(peta);
}

function gambarPeta(fitur) {
  lapisanTitik.clearLayers();
  penandaPerId.clear();
  fitur.forEach(function (f) {
    const p = f.properties;
    const bujur = f.geometry.coordinates[0];   // GeoJSON menulis bujur lebih dulu
    const lintang = f.geometry.coordinates[1];
    const penanda = L.circleMarker([lintang, bujur], {
      radius: 7, weight: 1, color: '#ffffff',
      fillColor: warnaUntuk(p[PENGATURAN.kolomKategori]), fillOpacity: 0.9
    });
    penanda.bindPopup(
      '<strong>' + amankan(p[PENGATURAN.kolomNama]) + '</strong><br>' +
      'Kategori: ' + amankan(p[PENGATURAN.kolomKategori]) + '<br>' +
      'Kecamatan: ' + amankan(p[PENGATURAN.kolomWilayah]) + '<br>' +
      'Kode: ' + amankan(p[PENGATURAN.kolomPengenal])
    );
    penanda.addTo(lapisanTitik);
    penandaPerId.set(p[PENGATURAN.kolomPengenal], penanda);
  });
}

function gambarTabel(fitur) {
  const badan = document.querySelector('#tabel tbody');
  badan.innerHTML = '';
  fitur.forEach(function (f) {
    const p = f.properties;
    const baris = document.createElement('tr');
    baris.tabIndex = 0;
    baris.dataset.id = p[PENGATURAN.kolomPengenal];
    baris.innerHTML =
      '<td>' + amankan(p[PENGATURAN.kolomNama]) + '</td>' +
      '<td>' + amankan(p[PENGATURAN.kolomKategori]) + '</td>' +
      '<td>' + amankan(p[PENGATURAN.kolomWilayah]) + '</td>' +
      '<td>' + amankan(p[PENGATURAN.kolomPengenal]) + '</td>';
    badan.appendChild(baris);
  });
  document.getElementById('pesan-kosong').hidden = fitur.length > 0;
}

function gambarGrafik(fitur) {
  const pasangan = hitungPerKategori(fitur);
  const label = pasangan.map(function (x) { return x[0]; });
  const nilai = pasangan.map(function (x) { return x[1]; });
  const warna = label.map(warnaUntuk);
  if (!grafik) {
    grafik = new Chart(document.getElementById('grafik'), {
      type: 'bar',
      data: { labels: label, datasets: [{ label: 'Jumlah rekaman', data: nilai, backgroundColor: warna }] },
      options: {
        indexAxis: 'y', maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: 'Jumlah rekaman' } } }
      }
    });
  } else {
    grafik.data.labels = label;
    grafik.data.datasets[0].data = nilai;
    grafik.data.datasets[0].backgroundColor = warna;
    grafik.update();
  }
}

function tulisRingkasan(jumlahTampil, jumlahSemua) {
  document.getElementById('ringkasan-hasil').textContent =
    'Menampilkan ' + jumlahTampil + ' dari ' + jumlahSemua + ' rekaman.';
}

// Satu pintu untuk memperbarui semua tampilan.
// Peta, tabel, grafik dan ringkasan selalu memakai hasil saringan yang sama.
function perbaruiSemua() {
  const hasil = saringFitur(keadaan.semuaFitur, keadaan.kategori, keadaan.kataCari);
  gambarPeta(hasil);
  gambarTabel(hasil);
  gambarGrafik(hasil);
  tulisRingkasan(hasil.length, keadaan.semuaFitur.length);
}

function isiPilihanKategori() {
  const pilih = document.getElementById('pilih-kategori');
  pilih.innerHTML = '';
  ['Semua'].concat(daftarKategori(keadaan.semuaFitur)).forEach(function (k) {
    const opsi = document.createElement('option');
    opsi.value = k;
    opsi.textContent = k;
    pilih.appendChild(opsi);
  });
}

/* ===== E. PERISTIWA ===== */

function pasangPeristiwa() {
  document.getElementById('pilih-kategori').addEventListener('change', function (e) {
    keadaan.kategori = e.target.value;
    perbaruiSemua();
  });
  document.getElementById('cari-nama').addEventListener('input', function (e) {
    keadaan.kataCari = e.target.value;
    perbaruiSemua();
  });
  document.getElementById('tombol-reset').addEventListener('click', function () {
    keadaan.kategori = 'Semua';
    keadaan.kataCari = '';
    document.getElementById('pilih-kategori').value = 'Semua';
    document.getElementById('cari-nama').value = '';
    perbaruiSemua();
    peta.setView(PENGATURAN.pusatPeta, PENGATURAN.zoomAwal);
  });
  // Klik atau tekan Enter pada baris tabel: peta menuju titiknya.
  const badan = document.querySelector('#tabel tbody');
  function pilihBaris(baris) {
    if (!baris) return;
    badan.querySelectorAll('tr.terpilih').forEach(function (b) { b.classList.remove('terpilih'); });
    baris.classList.add('terpilih');
    const penanda = penandaPerId.get(baris.dataset.id);
    if (penanda) {
      peta.setView(penanda.getLatLng(), 16);
      penanda.openPopup();
    }
  }
  badan.addEventListener('click', function (e) { pilihBaris(e.target.closest('tr')); });
  badan.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') pilihBaris(e.target.closest('tr'));
  });
}

/* ===== F. MULAI ===== */

function mulai() {
  siapkanPeta();
  pasangPeristiwa();
  fetch(PENGATURAN.berkasData)
    .then(function (jawaban) {
      if (!jawaban.ok) throw new Error('Berkas data tidak dapat dibuka. Kode ' + jawaban.status);
      return jawaban.json();
    })
    .then(function (geojson) {
      keadaan.semuaFitur = geojson.features;
      isiPilihanKategori();
      perbaruiSemua();
    })
    .catch(function (galat) {
      document.getElementById('ringkasan-hasil').textContent =
        'Data belum dapat dimuat. Jalankan halaman ini lewat server lokal atau GitHub Pages, bukan dengan klik dua kali. Rincian: ' + galat.message;
      console.error(galat);
    });
}

// Di browser, mulai setelah halaman siap. Di Node (untuk uji), ekspor fungsi data.
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', mulai);
}
if (typeof module !== 'undefined') {
  module.exports = { saringFitur, hitungPerKategori, daftarKategori, amankan, PENGATURAN };
}
