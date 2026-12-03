/*
  Starter Dashboard Web GIS
  Peta (Leaflet), tabel dan grafik (Chart.js) yang membaca satu sumber data
  dan mengikuti satu filter yang sama.
  Data latihan: kejadian banjir tercatat per kabupaten/kota, Jawa Barat 2024 (BNPB).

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
  berkasData: 'data/titik-banjir-jabar-2024.geojson',   // satu titik untuk tiap wilayah
  berkasBatas: 'data/banjir-jabar-2024.geojson',        // garis batas wilayah, hanya sebagai latar
  kolomPengenal: 'kode_kab',
  kolomNama: 'nama',
  kolomKategori: 'jenis_wilayah',
  kolomNilai: 'kejadian_banjir',       // angka yang dijumlahkan dan menentukan ukuran lingkaran
  kolomNilaiKedua: 'terdampak_banjir', // angka kedua, hanya ditampilkan
  labelNilai: 'Kejadian banjir',
  labelNilaiKedua: 'Jiwa terdampak',
  satuan: 'wilayah',
  pusatPeta: [-6.92, 107.6],   // [lintang, bujur]
  zoomAwal: 8,
  zoomSaatDipilih: 10,
  radiusTerkecil: 4,    // piksel, untuk nilai 1
  radiusTerbesar: 26,   // piksel, untuk nilai terbesar pada data
  // Warna tiap kategori. Kategori yang tidak terdaftar memakai warnaLain.
  warnaKategori: {
    'Kabupaten': '#d95f02',
    'Kota': '#7570b3',
    'Badan air': '#666666'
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
let nilaiTerbesar = 1;   // diisi setelah data dimuat, dipakai untuk ukuran lingkaran
const penandaPerId = new Map();

/* ===== C. FUNGSI DATA ===== */

// Mengembalikan wilayah yang cocok dengan kategori DAN kata cari.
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

// Apakah sebuah nilai kosong? Nol BUKAN kosong.
function kosong(nilai) {
  return nilai === null || nilai === undefined || nilai === '';
}

// Menjumlahkan satu kolom angka. Nilai kosong dilewati, tidak dianggap nol.
// Jika tidak ada satu pun nilai yang terisi, hasilnya null, bukan 0.
function jumlahkan(fitur, kolom) {
  let total = null;
  fitur.forEach(function (f) {
    const nilai = f.properties[kolom];
    if (!kosong(nilai)) total = (total || 0) + Number(nilai);
  });
  return total;
}

// Menjumlahkan kolomNilai per kategori. Hasilnya daftar [kategori, jumlah].
// Kategori yang semua nilainya kosong mendapat null, bukan 0.
function jumlahPerKategori(fitur) {
  const jumlah = {};
  fitur.forEach(function (f) {
    const k = f.properties[PENGATURAN.kolomKategori] || 'Tanpa kategori';
    const nilai = f.properties[PENGATURAN.kolomNilai];
    if (!(k in jumlah)) jumlah[k] = null;
    if (!kosong(nilai)) jumlah[k] = (jumlah[k] || 0) + Number(nilai);
  });
  return Object.entries(jumlah).sort(function (a, b) { return (b[1] || 0) - (a[1] || 0); });
}

function daftarKategori(fitur) {
  return jumlahPerKategori(fitur).map(function (pasangan) { return pasangan[0]; }).sort();
}

// Mengurutkan dari nilai terbesar. Nilai kosong diletakkan paling bawah.
function urutkanMenurutNilai(fitur) {
  return fitur.slice().sort(function (a, b) {
    const x = a.properties[PENGATURAN.kolomNilai];
    const y = b.properties[PENGATURAN.kolomNilai];
    if (kosong(x) && kosong(y)) return 0;
    if (kosong(x)) return 1;
    if (kosong(y)) return -1;
    return y - x;
  });
}

// Jari-jari lingkaran. Luas lingkaran sebanding dengan nilai, jadi jari-jari memakai akar.
function radiusUntuk(nilai) {
  if (kosong(nilai) || Number(nilai) <= 0) return PENGATURAN.radiusTerkecil;
  const perbandingan = Math.sqrt(Number(nilai) / nilaiTerbesar);
  return Math.max(PENGATURAN.radiusTerkecil, PENGATURAN.radiusTerbesar * perbandingan);
}

// Angka untuk ditampilkan. Kosong ditulis apa adanya, bukan 0.
function tulisAngka(nilai) {
  if (kosong(nilai)) return 'tidak ada data';
  return Number(nilai).toLocaleString('id-ID');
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

// Garis batas wilayah sebagai latar. Tidak ikut disaring dan tidak dapat diklik.
// Jika berkasnya tidak ada, dashboard tetap bekerja tanpa garis batas.
function gambarBatas() {
  if (!PENGATURAN.berkasBatas) return;
  fetch(PENGATURAN.berkasBatas)
    .then(function (jawaban) { return jawaban.ok ? jawaban.json() : null; })
    .then(function (geojson) {
      if (!geojson) return;
      L.geoJSON(geojson, {
        interactive: false,
        style: { color: '#555555', weight: 1, fillOpacity: 0 }
      }).addTo(peta).bringToBack();
    })
    .catch(function (galat) { console.warn('Garis batas tidak dimuat:', galat.message); });
}

function gambarPeta(fitur) {
  lapisanTitik.clearLayers();
  penandaPerId.clear();
  fitur.forEach(function (f) {
    const p = f.properties;
    const bujur = f.geometry.coordinates[0];   // GeoJSON menulis bujur lebih dulu
    const lintang = f.geometry.coordinates[1];
    const nilai = p[PENGATURAN.kolomNilai];
    const warna = warnaUntuk(p[PENGATURAN.kolomKategori]);
    // Tiga keadaan yang digambar berbeda: ada nilai, nol, dan kosong.
    let gaya;
    if (kosong(nilai)) {
      gaya = { radius: PENGATURAN.radiusTerkecil, weight: 2, color: '#666666', dashArray: '2 3', fillOpacity: 0 };
    } else if (Number(nilai) === 0) {
      gaya = { radius: PENGATURAN.radiusTerkecil, weight: 2, color: warna, fillColor: '#ffffff', fillOpacity: 1 };
    } else {
      gaya = { radius: radiusUntuk(nilai), weight: 1, color: '#ffffff', fillColor: warna, fillOpacity: 0.75 };
    }
    const penanda = L.circleMarker([lintang, bujur], gaya);
    penanda.bindPopup(
      '<strong>' + amankan(p[PENGATURAN.kolomNama]) + '</strong><br>' +
      'Jenis wilayah: ' + amankan(p[PENGATURAN.kolomKategori]) + '<br>' +
      PENGATURAN.labelNilai + ': ' + tulisAngka(nilai) + '<br>' +
      PENGATURAN.labelNilaiKedua + ': ' + tulisAngka(p[PENGATURAN.kolomNilaiKedua])
    );
    penanda.addTo(lapisanTitik);
    penandaPerId.set(String(p[PENGATURAN.kolomPengenal]), penanda);
  });
}

function gambarTabel(fitur) {
  const badan = document.querySelector('#tabel tbody');
  badan.innerHTML = '';
  urutkanMenurutNilai(fitur).forEach(function (f) {
    const p = f.properties;
    const baris = document.createElement('tr');
    baris.tabIndex = 0;
    baris.dataset.id = p[PENGATURAN.kolomPengenal];
    baris.innerHTML =
      '<td>' + amankan(p[PENGATURAN.kolomNama]) + '</td>' +
      '<td>' + amankan(p[PENGATURAN.kolomKategori]) + '</td>' +
      '<td class="angka">' + tulisAngka(p[PENGATURAN.kolomNilai]) + '</td>' +
      '<td class="angka">' + tulisAngka(p[PENGATURAN.kolomNilaiKedua]) + '</td>';
    badan.appendChild(baris);
  });
  document.getElementById('pesan-kosong').hidden = fitur.length > 0;
}

function gambarGrafik(fitur) {
  const pasangan = jumlahPerKategori(fitur);
  const label = pasangan.map(function (x) { return x[0]; });
  const nilai = pasangan.map(function (x) { return x[1]; });
  const warna = label.map(warnaUntuk);
  if (!grafik) {
    grafik = new Chart(document.getElementById('grafik'), {
      type: 'bar',
      data: { labels: label, datasets: [{ label: PENGATURAN.labelNilai, data: nilai, backgroundColor: warna }] },
      options: {
        indexAxis: 'y', maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        // beginAtZero: sumbu selalu mulai dari nol agar panjang batang dapat dibandingkan.
        scales: { x: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: PENGATURAN.labelNilai } } }
      }
    });
  } else {
    grafik.data.labels = label;
    grafik.data.datasets[0].data = nilai;
    grafik.data.datasets[0].backgroundColor = warna;
    grafik.update();
  }
}

function tulisRingkasan(hasil, semua) {
  document.getElementById('ringkasan-hasil').textContent =
    'Menampilkan ' + hasil.length + ' dari ' + semua.length + ' ' + PENGATURAN.satuan + '. ' +
    PENGATURAN.labelNilai + ' tercatat: ' + tulisAngka(jumlahkan(hasil, PENGATURAN.kolomNilai)) + '.';
}

// Satu pintu untuk memperbarui semua tampilan.
// Peta, tabel, grafik dan ringkasan selalu memakai hasil saringan yang sama.
function perbaruiSemua() {
  const hasil = saringFitur(keadaan.semuaFitur, keadaan.kategori, keadaan.kataCari);
  gambarPeta(hasil);
  gambarTabel(hasil);
  gambarGrafik(hasil);
  tulisRingkasan(hasil, keadaan.semuaFitur);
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
      peta.setView(penanda.getLatLng(), PENGATURAN.zoomSaatDipilih);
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
  gambarBatas();
  pasangPeristiwa();
  fetch(PENGATURAN.berkasData)
    .then(function (jawaban) {
      if (!jawaban.ok) throw new Error('Berkas data tidak dapat dibuka. Kode ' + jawaban.status);
      return jawaban.json();
    })
    .then(function (geojson) {
      keadaan.semuaFitur = geojson.features;
      // Nilai terbesar pada seluruh data. Ukuran lingkaran tidak berubah saat disaring.
      keadaan.semuaFitur.forEach(function (f) {
        const nilai = f.properties[PENGATURAN.kolomNilai];
        if (!kosong(nilai) && Number(nilai) > nilaiTerbesar) nilaiTerbesar = Number(nilai);
      });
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
  module.exports = { saringFitur, jumlahkan, jumlahPerKategori, daftarKategori, urutkanMenurutNilai, kosong, tulisAngka, amankan, PENGATURAN };
}
