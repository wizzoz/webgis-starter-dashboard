# Starter Dashboard Web GIS

Dashboard sederhana berisi peta, tabel dan grafik yang membaca satu berkas GeoJSON dan mengikuti satu filter yang sama. Dipakai sebagai titik awal tahap open source pada mata kuliah Web GIS (P9 sampai P14).

## Isi folder

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Susunan halaman: judul, kontrol, peta, grafik, tabel |
| `style.css` | Tampilan: warna, ukuran, tata letak |
| `app.js` | Perilaku: memuat data, menyaring, menggambar |
| `data/titik-banjir-jabar-2024.geojson` | Data latihan utama: 28 titik, satu untuk tiap wilayah, diletakkan di dalam wilayahnya |
| `data/banjir-jabar-2024.geojson` | 28 poligon wilayah dengan atribut yang sama. Dipakai pada P4 untuk ArcGIS Online, dan di sini sebagai garis batas latar |
| `data/titik-kesehatan-depok.geojson` | Data kedua, 44 titik. Dipakai untuk percobaan mengganti data |
| `vendor/` | Pustaka Leaflet 1.9.4 dan Chart.js 4, disertakan agar tidak bergantung pada CDN |

## Cara menjalankan

Halaman ini memuat data dengan `fetch`, jadi tidak dapat dibuka dengan klik dua kali pada `index.html`. Pilih salah satu cara berikut.

1. **VS Code.** Pasang ekstensi Live Server, buka folder ini, klik kanan `index.html`, pilih Open with Live Server.
2. **Python.** Buka terminal di folder ini, jalankan `python -m http.server 8000`, lalu buka `http://localhost:8000`.
3. **GitHub Pages.** Unggah isi folder ke sebuah repository, lalu aktifkan Pages dari branch utama.

Peta dasar membutuhkan internet. Titik, tabel dan grafik tetap tampil tanpa internet.

## Angka pembanding

Angka ini sama dengan dashboard ArcGIS Online pada P7.

| Keadaan | Hasil yang seharusnya |
| --- | --- |
| Semua | 28 wilayah, 143 kejadian banjir tercatat |
| Jenis wilayah Kabupaten | 18 wilayah, 118 kejadian |
| Jenis wilayah Kota | 9 wilayah, 25 kejadian |
| Jenis wilayah Badan air | 1 wilayah, tertulis tidak ada data |
| Cari `bandung` | 3 wilayah, 20 kejadian |
| Cari `zzz` | 0 wilayah dan pesan tidak ada yang cocok |
| Tampilkan semua | Kembali ke 28 wilayah, 143 kejadian |

Tabel diurutkan dari kejadian terbanyak. Baris pertama Kabupaten Karawang (19), baris terakhir Waduk Cirata (tidak ada data), dan di atasnya Kota Banjar (0).

## Nol dan kosong

Kota Banjar tercatat 0 kejadian. Waduk Cirata tidak memiliki angka sama sekali. Keduanya digambar dan ditulis berbeda: nol sebagai lingkaran kecil berisi putih dan angka 0, kosong sebagai lingkaran putus-putus dan tulisan tidak ada data. Saat menjumlahkan, nilai kosong dilewati dan tidak dianggap nol.

## Bagian yang paling sering diubah

Semua ada di bagian `PENGATURAN` pada awal `app.js`: nama berkas data, nama kolom pengenal, nama, kategori dan dua kolom angka, label angka, pusat peta, zoom awal, ukuran lingkaran, serta warna tiap kategori. Judul, keterangan dan judul kolom tabel diubah di `index.html`.

Starter hanya menggambar data titik. Untuk data area, sediakan satu titik di dalam tiap area seperti pada berkas latihan.

## Sumber dan lisensi

- Data banjir: Badan Nasional Penanggulangan Bencana, kompilasi data kejadian dan dampak bencana tahun 2024, lisensi ODbL. Angka adalah rangkuman per kabupaten/kota, bukan lokasi kejadian. Batas wilayah dari geoBoundaries. Titik dihitung dari poligon dan diletakkan di dalam wilayahnya.
- Data kedua (titik kesehatan Depok): © OpenStreetMap contributors, melalui Humanitarian OpenStreetMap Team dan HDX. Lisensi ODbL 1.0. Salinan sumber 9 Oktober 2026. Bukan daftar resmi fasilitas kesehatan.
- Peta dasar: © OpenStreetMap contributors. Ikuti kebijakan pemakaian ubin OpenStreetMap, jangan dipakai untuk unduhan massal.
- Leaflet: lisensi BSD 2-Clause, lihat `vendor/leaflet/LICENSE`.
- Chart.js: lisensi MIT, lihat `vendor/CHARTJS-LICENSE.md`.
- Kode starter: boleh dipakai dan diubah untuk keperluan kuliah. Cantumkan asalnya pada README proyekmu.

## Yang sudah diuji

Pada 3 Desember 2026, di Chromium tanpa tampilan: jumlah baris, jumlah lingkaran, ringkasan dan nilai grafik cocok dengan tabel angka pembanding untuk keadaan awal, tiap jenis wilayah, pencarian, hasil kosong dan reset. Klik baris membuka popup wilayahnya. Tidak ada galat JavaScript, dan tidak ada geser mendatar pada lebar 390 piksel.
