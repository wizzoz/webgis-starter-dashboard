# Starter Dashboard Web GIS

Dashboard sederhana berisi peta, tabel dan grafik yang membaca satu berkas GeoJSON dan mengikuti satu filter yang sama. Dipakai sebagai titik awal tahap open source pada mata kuliah Web GIS (P9 sampai P14).

## Isi folder

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Susunan halaman: judul, kontrol, peta, grafik, tabel |
| `style.css` | Tampilan: warna, ukuran, tata letak |
| `app.js` | Perilaku: memuat data, menyaring, menggambar |
| `data/titik-kesehatan-depok.geojson` | Data latihan, 44 rekaman titik |
| `vendor/` | Pustaka Leaflet 1.9.4 dan Chart.js 4, disertakan agar tidak bergantung pada CDN |

## Cara menjalankan

Halaman ini memuat data dengan `fetch`, jadi tidak dapat dibuka dengan klik dua kali pada `index.html`. Pilih salah satu cara berikut.

1. **VS Code.** Pasang ekstensi Live Server, buka folder ini, klik kanan `index.html`, pilih Open with Live Server.
2. **Python.** Buka terminal di folder ini, jalankan `python -m http.server 8000`, lalu buka `http://localhost:8000`.
3. **GitHub Pages.** Unggah isi folder ke sebuah repository, lalu aktifkan Pages dari branch utama.

Peta dasar membutuhkan internet. Titik, tabel dan grafik tetap tampil tanpa internet.

## Angka pembanding

| Keadaan | Hasil yang seharusnya |
| --- | --- |
| Semua kategori | 44 rekaman |
| Kategori Klinik | 14 rekaman |
| Kategori Apotek | 17 rekaman |
| Cari `zzz` | 0 rekaman dan pesan tidak ada yang cocok |
| Tampilkan semua | Kembali ke 44 rekaman |

## Bagian yang paling sering diubah

Semua ada di bagian `PENGATURAN` pada awal `app.js`: nama berkas data, nama kolom pengenal, nama, kategori dan wilayah, pusat peta, zoom awal, serta warna tiap kategori. Judul dan keterangan diubah di `index.html`.

## Sumber dan lisensi

- Data: © OpenStreetMap contributors, melalui Humanitarian OpenStreetMap Team dan HDX. Lisensi ODbL 1.0. Salinan sumber 9 Oktober 2026. Subset titik saja, bukan daftar resmi fasilitas kesehatan.
- Peta dasar: © OpenStreetMap contributors. Ikuti kebijakan pemakaian ubin OpenStreetMap, jangan dipakai untuk unduhan massal.
- Leaflet: lisensi BSD 2-Clause, lihat `vendor/leaflet/LICENSE`.
- Chart.js: lisensi MIT, lihat `vendor/CHARTJS-LICENSE.md`.
- Kode starter: boleh dipakai dan diubah untuk keperluan kuliah. Cantumkan asalnya pada README proyekmu.

## Yang sudah diuji

Pada 3 Desember 2026, di Chromium tanpa tampilan: jumlah baris, jumlah titik dan nilai grafik cocok untuk keadaan awal, filter Klinik, hasil kosong dan reset. Klik baris membuka popup titiknya. Tidak ada galat JavaScript, dan tidak ada geser mendatar pada lebar 390 piksel. Peta dasar dan GitHub Pages belum diuji dari lingkungan uji.
