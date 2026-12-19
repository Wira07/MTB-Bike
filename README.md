# Pacific MTB

Buka `index.html` langsung di browser atau lewat Laragon. Semua aset disimpan lokal. Untuk memindahkan halaman, salin `index.html` bersama folder `css`, `js`, dan `assets` tanpa mengubah susunannya.

## Interaksi

- Pilih satu dari empat gambar di bawah sepeda untuk beralih antara perspektif, samping, depan, dan belakang.
- Pilih warna di **Beranda** atau saat membuka rangka dan fork di **Perluas 3D**. Browser menyimpan pilihan terakhir jika penyimpanan lokal aktif. Warna awalnya Grafit emas.
- Buka **Galeri** untuk melihat lima gambar detail. Setiap gambar terhubung ke tampilan 3D komponen terkait.
- Buka **Panduan** lewat ikon buku. Pada layar kecil, ketuk ikon tiga garis untuk melihat semua tujuan navigasi.
- Pilih **Kayuh** untuk menggerakkan roda, crank, pedal, dan rantai. Pilih **Jeda** untuk berhenti.
- Geser sepeda di **Beranda** untuk mengatur sudutnya. Pilih **Perjalanan** untuk menuju lapangan FEB UNIKU. Saat digulir, pengendara memeriksa setang, naik ke sadel, lalu mengayuh melewati gapura.
- Pilih salah satu dari lima titik grafik elevasi untuk melompat ke segmen rute. Jarak, elevasi, kecepatan, dan kemiringan adalah simulasi yang mengikuti posisi gulir. Halaman berfungsi tanpa koneksi ke Strava.
- Kamera mendekati rangka di jalan pegunungan dan melebar ketika delapan pesepeda bergabung. Setelah selebrasi, kamera kembali ke MTB utama dan masuk ke **Anatomi**. Gulir ke atas untuk menelusuri perjalanan secara terbalik.
- Di **Komponen**, cari nama atau nomor komponen, pilih kategori, lalu gunakan tampilan grid atau daftar. Tombol **−** dan **+** mengatur jumlah kolom sesuai lebar layar. Browser menyimpan pilihan tata letak dan jumlah kolom jika penyimpanan lokal aktif. Buka kartu untuk melihat model 3D, gambar, fungsi dan posisinya pada sepeda.
- Ketuk bagian sepeda untuk membuka model 3D. Pilih label di bawah komponen untuk membaca fungsi dan melihat gambar.
- Pilih **Putar 360°** di tampilan komponen untuk melihat semua sisi. Geser komponen untuk menghentikan putaran dan mengatur sudutnya sendiri.
- Saat model mendapat fokus, gunakan tombol panah untuk memutar, tombol + atau − untuk zoom, dan Esc untuk menutup dialog.

## Lokasi perubahan

| File | Isi |
| --- | --- |
| `index.html` | Struktur halaman, teks utama, dan urutan pemuatan skrip |
| `css/style.css` | Tata letak utama dan anatomi |
| `css/catalog.css` | Grid, tampilan daftar, filter dan panel detail |
| `js/catalog.js` | Pencarian, filter, preferensi jumlah kolom serta navigasi hasil |
| `css/trail.css` | Tema, navigasi, panorama, kontrol beranda, galeri dan panduan |
| `css/route.css` | Tampilan Perjalanan, latar panorama dan jalan cadangan |
| `css/moments.css` | Tampilan telemetri, penunjuk 3D dan navigasi grafik elevasi |
| `js/moments.js` | Segmen rute, interpolasi telemetri, titik navigasi dan koordinat penunjuk |
| `js/model/campus.js` | Lapangan, arsitektur FEB UNIKU, gapura, vegetasi dan sepeda parkir prosedural |
| `js/route.js` | Tahap perjalanan, permukaan aspal 3D, marka, rumput dan patok |
| `js/verge.js` | Pagar kayu, reflektor, kerikil dan bunga tepi jalan |
| `js/model/kit.js` | Tekstur jersey dan permukaan pakaian yang mengikuti gerakan siku dan lutut |
| `js/model/peloton.js` | Delapan pesepeda pendamping, pose menunggu di kampus, formasi dan gestur selebrasi |
| `js/model/rider.js` | Wajah dan perlengkapan pesepeda, posisi tubuh, gerak siku dan lutut |
| `js/tour.js` | Menu responsif, pilihan kamera, galeri dan panduan |
| `js/finish.js` | Pemilih warna, penyimpanan pilihan dan lokasi gambar sesuai warna |
| `js/parts.js` | Nama dan keterangan 20 komponen |
| `js/model/graphics.js` | Huruf vektor Pacific, emblem dan tekstur cat di kedua sisi rangka |
| `js/model/geometry.js` | Material, bentuk dasar, dan penggabungan komponen |
| `js/model/frame.js` | Rangka, dudukan dan fork suspensi |
| `js/model/cockpit.js` | Setang, grip, tuas, stem dan kabel |
| `js/model/saddle.js` | Bantalan, jahitan, rel sadel, tiang dan reflektor |
| `js/model/wheels.js` | Ban, pelek, jari-jari, dan hub |
| `js/model/drive.js` | Rantai, gear, pedal, dan rem |
| `js/model/accessories.js` | Botol, dudukan, dan standar |
| `js/studio.js` | Kamera, cahaya studio, bayangan, dan pemilihan objek |
| `js/motion.js` | Posisi model, putaran roda, tahapan scroll, dan susunan komponen |
| `js/main.js` | Kontrol, navigasi, tema, dan pembaruan animasi |
| `js/software.js` | Perender cadangan untuk perangkat tanpa WebGL |
| `js/vendor/three.js` | Three.js lokal dari file awal dengan ekspor ACESFilmicToneMapping |
| `assets/` | Ikon situs dan 20 gambar studio WebP 1280 × 960 yang dipakai dalam daftar komponen dan tab Gambar |
| `assets/gallery/` | Lima gambar detail dan empat gambar untuk memilih sudut kamera |
| `assets/paint/` | Gambar rangka, fork, sudut kamera dan galeri untuk empat warna tambahan |
| `assets/highlands.webp` | Panorama pegunungan saat bersepeda |
| `assets/portrait.js` | Tekstur wajah avatar dalam format WebP yang bisa dibaca WebGL secara lokal |
| `assets/panorama.webp` | Ilustrasi pegunungan di belakang model |
| `preview/` | Cuplikan perjalanan, rombongan dan komponen pada layar lebar dan ponsel |

Saat mengubah geometri atau grafis model, perbarui juga gambar statis di `assets/` dengan nama yang sama seperti `key` di `js/parts.js`. Jika perubahan terlihat pada galeri atau sudut kamera, perbarui juga gambar di `assets/gallery/` dan `assets/paint/`.

`index-sepeda-v12.html` mengarahkan pengunjung ke halaman utama. Salinan asli sebelum perubahan tersimpan di `backup/index-sepeda-v12.zip`.

Geometri, tulisan pada ban dan rasio gigi adalah pilihan desain untuk visualisasi MTB hardtail ini. Browser dengan WebGL memberi hasil pencahayaan paling lengkap. Tanpa WebGL, browser memakai perender perangkat lunak dan jalan sederhana. Jika pengaturan sistem mengurangi animasi, kamera melewati sorotan dekat dan peralihan ke jalan berlangsung tanpa gerak roda atau lambaian. Tombol **Kayuh** tetap tersedia di beranda.

Avatar dibuat berdasarkan dua foto referensi. Bentuk tubuh dan wajah merupakan interpretasi 3D. Tekstur wajah dan panorama adalah gambar sintetis. Lima foto di `assets/moments/` menjadi acuan visual untuk adegan kampus dan rombongan. Halaman tidak memuat berkas tersebut.
