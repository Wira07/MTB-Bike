# Product Requirements Document (PRD)
## Integrasi 5 Foto Perjalanan & Penjelasan Telemetri Ala Strava pada Fase Scroll 3D

| Atribut Dokumen | Detail |
| :--- | :--- |
| **Versi** | 1.0 |
| **Status** | Siap Diimplementasikan |
| **Proyek Target** | `c:\laragon\www\3D3D3D` (*Pacific MTB — Anatomi Hardtail 3D*) |
| **Lokasi Aset Foto** | `c:\laragon\www\3D3D3D\assets\moments\` (5 file `.jpg`) |
| **Tujuan** | Mengintegrasikan 5 foto perjalanan nyata dan overlay penjelasan/telemetri ala Strava langsung ke dalam fase scroll **02 / Perjalanan** agar menyatu dengan koreografi kamera zoom-in/zoom-out 3D yang sudah ada, tanpa merusak estetika, performa, maupun fitur eksisting. |

---

## 1. Konsep & Strategi Integrasi ("Menyatu Tanpa Merusak 3D")

### 1.1 Memanfaatkan Koreografi Scroll 3D yang Sudah Ada
Proyek `Pacific MTB` sudah memiliki fase **02 / Perjalanan** yang dikendalikan oleh `Pacific.chapter(p)` dan `Pacific.ridePlan(t, reduced)` di [js/route.js](file:///c:/laragon/www/3D3D3D/js/route.js) serta dirender di [js/motion.js](file:///c:/laragon/www/3D3D3D/js/motion.js):
- Rentang waktu animasi: `t ∈ [0.13, 0.27]` (`phase ∈ [0, 1]`), yang mencakup **59,5%** dari total tinggi scroll `#journey` (sekitar `535vh` dari `900vh`).
- Di sepanjang `phase` tersebut, kamera 3D sudah bergerak secara sinematik:
  - Masuk mode outdoor & pengendara duduk (`soloScale`)
  - Mendekat ke rangka (*zoom-in*, `plan.detail`)
  - Melebar (*zoom-out*) saat 4 pesepeda pendamping masuk (`plan.pack`)
  - Selebrasi angkat tangan bersama rombongan (`plan.cheer`)
  - Kembali fokus ke MTB utama menuju anatomi (`plan.finale`)

**Prinsip Utama:** Jangan membuat section foto statis baru yang memutus pengalaman 3D. Sisipkan 5 foto dan penjelasan ala Strava **sebagai lapisan cerita yang ikut hidup di dalam fase scroll `phase ∈ [0, 1]`**, mengikuti irama *zoom-in* dan *zoom-out* yang sudah ada.

### 1.2 Arsitektur Visual Terpilih: *Hybrid Spatial Layer*
Alih-alih menempelkan foto sebagai `PlaneGeometry`/billboard di dalam Three.js (yang bisa terdistorsi perspektif, terkena *fog*/cahaya ACESFilmic sehingga warna foto berubah, berat di tekstur GPU, dan mematahkan fallback CPU `js/software.js`), gunakan pendekatan **3 lapis terkoordinasi di atas `#stage`**:

1. **Spatial Glass Photo Card (`#rideMoments`)**: Kartu foto berlapis kaca gelap transparan (*glassmorphism*) yang melayang di **zona aman tepi layar** (kiri/kanan bergantian) dengan efek kedalaman parallax halus (`perspective(900px) rotateY(...)`), bingkai tipis, dan tag nomor segmen `01/05`–`05/05`.
2. **3D-Anchored Strava Callout (`#rideCallout`)**: Label penjelasan mikro yang **benar-benar menempel ke titik koordinat 3D** pada sepeda/rombongan (diprojeksi menggunakan `studio.camera` dan `camera.userData.overscan` persis seperti logika bayangan ban di `ground()` pada `js/motion.js`), dihubungkan garis tipis SVG ke node titik berkedip.
3. **Upgraded `#rideCaption` Strava Telemetry Bar**: Bar bawah yang sudah ada di [index.html](file:///c:/laragon/www/3D3D3D/index.html) diperkaya dengan **live counter telemetri** (jarak KM, elevasi, kecepatan, gradien/kru) yang bergerak mengikuti `phase`, plus **5 titik waypoint interaktif** di sepanjang kurva SVG `#profileShape`.

### 1.3 Safe Zones & Penyelarasan Warna
- **Safe Zone Desktop (`> 760px`)**:
  - Area tengah layar (**~50–60% lebar viewport**) **wajib steril** untuk model 3D sepeda, pengendara, dan formasi peloton.
  - Kartu foto ditempatkan bergantian di sisi kiri (`left: 4vw`) dan kanan (`right: 4vw`) dengan lebar terbatas (`clamp(230px, 19.5vw, 310px)`), di bawah area header (`top: clamp(78px, 13vh, 128px)`) dan di atas `#rideCaption`.
- **Safe Zone Mobile (`<= 760px`)**:
  - Kartu foto berubah menjadi **compact glass chip/banner horizontal** tipis tepat di bawah navbar (thumbnail foto kecil + judul 1 baris + stat Strava 1 baris), agar pengendara dan rombongan 3D di tengah layar tetap terlihat utuh.
- **Harmoni Warna (Selaras `css/trail.css` & `css/route.css`)**:
  - Glass surface: `rgba(17, 25, 27, 0.56)` dengan `backdrop-filter: blur(14px)` dan border `1px solid rgba(255, 255, 255, 0.22)`.
  - Aksen utama tetap mengikuti tema Pacific MTB: `--gold: #f2b34b` / `#ffbf57`.
  - Aksen telemetri ala Strava (`#fc5200`) digunakan **sangat terukur** hanya untuk indikator titik live/label `SEG` & angka highlight kecil agar tidak bentrok dengan nuansa emas-pegunungan.
  - Tipografi angka statistik: `Consolas, monospace` dengan `font-variant-numeric: tabular-nums` agar lebar angka tidak bergetar saat berubah selama scroll.

---

## 2. Pemetaan 5 Foto ke Koreografi 3D (`Pacific.ridePlan`)

Kelima foto telah disimpan di folder proyek `c:\laragon\www\3D3D3D\assets\moments\`:

| # | File Aset | Resolusi & Rasio | `object-position` | Rentang `phase` Aktif | Sinkronisasi Kamera 3D | Posisi Kartu (Desktop) | Anchor 3D Callout (Lokal Bike `mm`) | Judul & Narasi Singkat | Telemetri Ala Strava |
| :-: | :--- | :---: | :---: | :---: | :--- | :---: | :--- | :--- | :--- |
| **01** | `assets/moments/01-persiapan.jpg` | `720×1280` (9:16) | `50% 62%` | `0.02 – 0.20` | `soloScale` (outdoor mulai, rider duduk) | Kiri | Setang / Kokpit `[-390, 410, 0]` | **Cek Setang & Kesiapan** — Sebelum mengayuh, pastikan posisi tuas rem dan kemudi selaras. | `0.0 KM` · `12 KM/J` · `280 M` · `GRADE 1%` |
| **02** | `assets/moments/02-fokus-rangka.jpg` | `720×1280` (9:16) | `50% 62%` | `0.21 – 0.40` | `closeScale` (**Zoom-In** `plan.detail`) | Kanan | Rangka / Top Tube `[60, 120, 0]` | **Geometri Hardtail Pacific** — Fokus pada kekakuan rangka untuk tanjakan dan respons cepat. | `2.4 KM` · `24 KM/J` · `395 M` · `GRADE +5%` |
| **03** | `assets/moments/03-titik-kumpul.jpg` | `720×1280` (9:16) | `50% 60%` | `0.41 – 0.57` | Transisi **Zoom-Out** (`plan.pack` masuk) | Kiri | Area Belakang Peloton `[-220, 260, -240]` | **Titik Kumpul FEB UNIKU** — Dari gowes sendiri, rombongan mulai merapat membentuk formasi. | `5.1 KM` · `29 KM/J` · `462 M` · `CREW 5` |
| **04** | `assets/moments/04-rombongan.jpg` | `960×1280` (3:4) | `50% 68%` | `0.58 – 0.77` | `bunchScale` + **Cheer** (`plan.cheer`) | Kanan | Tengah Rombongan `[180, 380, -320]` | **Formasi Penuh Komunitas** — Berbagi ritme, saling jaga jarak, dan menikmati jalur bareng. | `8.6 KM` · `31 KM/J` · `540 M` · `CREW 15` |
| **05** | `assets/moments/05-selebrasi.jpg` | `960×1280` (3:4) | `50% 66%` | `0.78 – 0.94` | `finale` (kembali fokus ke MTB utama) | Kiri | Sadel / Frame Utama `[110, 240, 0]` | **Selebrasi di Puncak** — Rute tuntas bersama. Lanjut gulir untuk bedah anatomi 20 komponen. | `12.4 KM` · `26 KM/J` · `615 M` · `PR +3` |

> **Catatan `object-position`:** Pada ketiga foto vertikal `720×1280` (`01`–`03`), subjek pesepeda dan sepeda berada di paruh bawah frame; menggunakan `50% 62%` (dan `50% 68%` untuk foto grup `04`–`05`) mencegah sepeda terpotong di dalam bingkai kartu rasio `4:5` atau `3:4`.

### Diagram Sinkronisasi Scroll & Transisi

```mermaid
flowchart LR
    Scroll["Scroll Window #journey"] --> Chapter["Pacific.chapter(p)"]
    Chapter --> Phase["ridePlan(t) phase 0.0 - 1.0"]

    Phase --> M1["01 Persiapan (0.02-0.20) · Solo"]
    M1 --> M2["02 Fokus Rangka (0.21-0.40) · Zoom-In"]
    M2 --> M3["03 Titik Kumpul (0.41-0.57) · Pack Masuk"]
    M3 --> M4["04 Rombongan (0.58-0.77) · Pack + Cheer"]
    M4 --> M5["05 Selebrasi (0.78-0.94) · Finale"]

    Phase --> Bar["#rideCaption Strava Telemetry + 5 Waypoints"]
    Phase --> Callout["#rideCallout Anchor 3D Terproyeksi"]
    M5 -->|"t >= 0.27"| Anatomy["03 / Anatomi 20 Komponen 3D"]
```

---

## 3. Spesifikasi Kebutuhan Fungsional (`FR-01` s.d. `FR-07`)

### FR-01: Spatial Ride Moment Card (`#rideMoments`)
- Menampilkan **maksimal 1 kartu foto aktif** pada satu waktu dengan kurva *fade-in*, *hold*, dan *fade-out* mulus menggunakan helper `Pacific.ease()` dari rentang `phase` tiap momen.
- Efek kedalaman saat masuk/keluar: kombinasi `translate3d`, `scale(0.96 → 1 → 0.98)`, dan rotasi perspektif halus (`perspective(900px) rotateY(±6deg)` yang menghadap sedikit ke tengah panggung 3D).
- Isi kartu:
  - Foto `<img>` dengan `aspect-ratio: 4/5` (desktop), `object-fit: cover`, dan `object-position` sesuai tabel Bagian 2.
  - Badge sudut kecil `01 / 05` + label segmen singkat (`SEG`).
  - Judul singkat (maks 4 kata), deskripsi 1–2 baris, dan 2 chip statistik ringkas (mis. `2.4 KM` · `+5%`).
  - Petunjuk klik halus (`Lihat foto penuh`) untuk membuka lightbox.
- Saat `opacity < 0.55`, kartu wajib diberi `inert` dan `pointer-events: none` agar tidak menghalangi interaksi drag/klik pada kanvas 3D.
- Pemuatan gambar memakai `loading="eager"` khusus `01-persiapan.jpg` atau preloading ringan saat pengguna mendekati `t >= 0.05` (via `requestIdleCallback` / `Image()`), sehingga foto tidak berkedip putih saat muncul di tengah scroll.

### FR-02: 3D-Anchored Strava Callout (`#rideCallout`)
- Komponen penjelasan tipis di dalam ruang 3D yang **menunjuk langsung ke bagian sepeda/rombongan** selama fase scroll aktif (hanya aktif di desktop `> 760px` dan non-`reduced-motion`).
- Menggunakan titik proyeksi 3D (`bike.matrixWorld` × `studio.camera`) dengan memperhitungkan `camera.userData.overscan` (mengikuti rumus persis di `ground()` pada [js/motion.js](file:///c:/laragon/www/3D3D3D/js/motion.js#L101-L107)).
- Tampilan callout:
  - Node titik bercahaya halus (`6px`) dengan cincin luar `#fc5200` / `--gold`.
  - Garis leader tipis `1px` SVG menuju badge kaca satu baris berisi nama segmen + metrik kunci (mis. `Rangka · Grade +5%` atau `Peloton · 15 Rider`).
- Callout otomatis *clamped* ke dalam safe area layar agar tidak keluar viewport atau bertumpuk dengan kartu foto maupun `#rideCaption`.

### FR-03: Upgrade `#rideCaption` menjadi Strava Telemetry Bar
- Mempertahankan struktur dasar `#rideCaption` dan SVG `#profileShape` yang sudah ada di [index.html](file:///c:/laragon/www/3D3D3D/index.html#L140-L171).
- Menambahkan blok **Live Telemetry** di tengah bar (desktop):
  - **JARAK** (`0.0` → `12.4 km`)
  - **ELEVASI** (`280` → `615 m`)
  - **KECEPATAN** (`12` → `31` → `26 km/j`, diinterpolasi halus)
  - **GRADE / CREW** (`+5%` saat zoom tanjakan, `15 RIDER` saat formasi peloton)
- Menambahkan **5 tombol waypoint interaktif** (`<button>` kecil atau node `<circle>` yang bisa diklik/difokus keyboard) di sepanjang garis `#profileShape`, masing-masing memetakan titik tengah `phase` momen `01`–`05`:
  - Hover menampilkan tooltip judul momen.
  - Klik memanggil `scrollToProgress(targetT)` sehingga pengguna bisa langsung melompat ke momen foto + posisi kamera 3D tersebut.
  - Waypoint aktif berubah warna menjadi `--gold` / `#fc5200` dengan ukuran sedikit membesar.

### FR-04: Lightbox Detail Foto (`<dialog id="momentDialog">`)
- Saat pengguna mengklik kartu foto `#rideMoments` yang sedang aktif, modal native `<dialog id="momentDialog">` terbuka menampilkan:
  - Foto asli resolusi penuh (`object-fit: contain`, tidak terpotong).
  - Judul lengkap, cerita lengkap, dan 4 metrik telemetri ala Strava (Jarak, Kecepatan, Elevasi, Grade/Kru).
  - Tombol **Prev / Next** untuk menjelajahi kelima foto berurutan (plus dukungan `ArrowLeft`, `ArrowRight`, dan `Escape`).
  - Tombol tutup dan klik *backdrop* luar area dialog.
- Membuka/menutup modal tidak boleh menggeser posisi scroll `#journey` maupun mereset status `drive`/kamera 3D.

### FR-05: Responsivitas Mobile (`<= 760px`) & Layar Pendek (`<= 472px`)
- Pada layar `<= 760px`:
  - `#rideMoments` berubah menjadi **top compact glass strip** (`left: 3.5vw; right: 3.5vw; top: 10px`) dengan thumbnail persegi `56×56px`, judul + chip stat 1 baris, dan tombol kecil ikon expand.
  - `#rideCallout` disembunyikan (`display: none`) agar layar tidak penuh label.
  - Bar `#rideCaption` tetap ringkas seperti desain awal, dengan tambahan 1 angka `KM` live di samping label `02 / Perjalanan`.
- Pada layar landscape pendek (`height <= 472px`):
  - Kartu desktop diperkecil (`width: 195px`, thumbnail rasio `4:3`, deskripsi disembunyikan hanya judul + stat).

### FR-06: Reverse Scroll, CPU Fallback, Fullscreen & Reduced Motion
- **Pure Function of `phase`**: Seluruh posisi, opacity, rotasi kartu, angka telemetri, dan status waypoint dihitung secara deterministik dari `phase` (`0..1`), sehingga **scroll bolak-balik (atas ↔ bawah)** selalu mulus tanpa state nyangkut.
- **CPU Fallback (`js/software.js`)**: Kartu foto dan telemetry bar tetap bekerja penuh meskipun WebGL gagal dan halaman memakai renderer perangkat lunak. Untuk `#rideCallout`, proyeksi memakai matriks kamera yang sama sehingga tetap akurat.
- **Fullscreen (`document.fullscreenElement === stage`)**: `#rideMoments` dan `#rideCallout` disembunyikan saat pengguna masuk mode fullscreen kanvas `#stage`.
- **`prefers-reduced-motion: reduce`**: Efek rotasi 3D kartu (`rotateY`) dan animasi denyut titik callout dinonaktifkan; hanya memakai crossfade/pergantian bersih.

### FR-07: Guardrails Anti-Regresi (Yang Tidak Boleh Rusak)
Implementasi wajib menjaga seluruh mekanisme eksisting tetap utuh:
1. Kontinuitas posisi dan kecepatan `Pacific.chapter(p)` di [js/route.js](file:///c:/laragon/www/3D3D3D/js/route.js).
2. Pencahayaan studio, HDRI, dan bayangan pada [js/studio.js](file:///c:/laragon/www/3D3D3D/js/studio.js).
3. Putaran roda/pedal/rantai bebas selip (*no tyre slip*) dan animasi pemisahan 20 komponen di [js/motion.js](file:///c:/laragon/www/3D3D3D/js/motion.js).
4. Navbar transparan `header.on-trail`, tombol **Kayuh**, **Katalog 20 Komponen** (`#components`), **Galeri 5 Detail** (`#gallery`), serta modal `#partSheet` dan `#meshDialog`.
5. Zero perubahan pada tekstur/geometri avatar dan sepeda di `js/model/*`.

---

## 4. Arsitektur Implementasi Modular & Skema Data

### 4.1 Daftar File Baru & Sentuhan Minimal File Eksisting
| File | Aksi | Tanggung Jawab |
| :--- | :---: | :--- |
| `assets/moments/01..05-*.jpg` | **Sudah Tersimpan** | 5 foto perjalanan resolusi asli (`720×1280` & `960×1280`). |
| `js/moments.js` | **Baru** | Menyimpan data `Pacific.moments`, membuat DOM kartu `#rideMoments`, callout `#rideCallout`, waypoint `#profileShape`, modal `#momentDialog`, serta fungsi `update(t, plan, reduced, project3D)` dan preload gambar. |
| `css/moments.css` | **Baru** | Gaya glassmorphism kartu foto, 3D parallax, callout SVG, telemetry bar `#rideCaption`, lightbox `#momentDialog`, dan breakpoint mobile/short-height. |
| `index.html` | Sentuhan Kecil | Menambah `<link rel="stylesheet" href="css/moments.css">`, wadah `#rideMoments`, `#rideCallout`, slot stat di `#rideCaption`, `<dialog id="momentDialog">`, dan `<script defer src="js/moments.js">`. |
| `js/motion.js` | Sentuhan Kecil | Mengekspos helper `projectPoint(localXYZ)` (ekstraksi dari logika `project()` di `ground()`) agar `js/moments.js` dapat memproyeksikan anchor 3D secara presisi. |
| `js/main.js` | Sentuhan Kecil | Inisialisasi `Pacific.createMoments(...)` dan memanggil `moments.update(...)` di dalam `updateText(progress)` / `draw()`. |
| `css/route.css` | Opsional | Jika laju pergantian 5 foto terasa terlalu cepat saat scroll dengan wheel, naikkan `#journey { height: 900vh; }` menjadi `1050vh`–`1120vh` agar tiap foto punya ruang baca ~`100–120vh` tanpa mengubah rumus `Pacific.chapter`. |

### 4.2 Skema Data `Pacific.moments` (`js/moments.js`)
```javascript
Pacific.moments = [
  {
    id: "persiapan",
    src: "assets/moments/01-persiapan.jpg",
    pos: "50% 62%",
    side: "left",
    range: [0.02, 0.20],
    anchor: [-390, 410, 0],
    callout: "Cek Kokpit · Siap Start",
    tag: "01 / START",
    title: "Cek Setang & Kesiapan",
    desc: "Sebelum mulai mengayuh, pastikan posisi tuas rem dan kemudi selaras dengan jalur.",
    stats: { km: 0.0, speed: 12, elev: 280, badge: "GRADE 1%" }
  },
  {
    id: "fokus-rangka",
    src: "assets/moments/02-fokus-rangka.jpg",
    pos: "50% 62%",
    side: "right",
    range: [0.21, 0.40],
    anchor: [60, 120, 0],
    callout: "Rangka Hardtail · Grade +5%",
    tag: "02 / CLIMB",
    title: "Geometri Hardtail Pacific",
    desc: "Rangka kokoh menjaga efisiensi tenaga saat rute mulai menanjak meninggalkan titik awal.",
    stats: { km: 2.4, speed: 24, elev: 395, badge: "GRADE +5%" }
  },
  {
    id: "titik-kumpul",
    src: "assets/moments/03-titik-kumpul.jpg",
    pos: "50% 60%",
    side: "left",
    range: [0.41, 0.57],
    anchor: [-220, 260, -240],
    callout: "Titik Kumpul · 5 Rider",
    tag: "03 / MEETUP",
    title: "Titik Kumpul FEB UNIKU",
    desc: "Satu per satu pesepeda komunitas bergabung di depan gapura Fakultas Ekonomi dan Bisnis.",
    stats: { km: 5.1, speed: 29, elev: 462, badge: "CREW 5" }
  },
  {
    id: "rombongan",
    src: "assets/moments/04-rombongan.jpg",
    pos: "50% 68%",
    side: "right",
    range: [0.58, 0.77],
    anchor: [180, 380, -320],
    callout: "Peloton Penuh · 15 Rider",
    tag: "04 / PELOTON",
    title: "Formasi Penuh Komunitas",
    desc: "Menjaga ritme kayuhan bersama dan berbagi tenaga di jalur terbuka menuju puncak.",
    stats: { km: 8.6, speed: 31, elev: 540, badge: "CREW 15" }
  },
  {
    id: "selebrasi",
    src: "assets/moments/05-selebrasi.jpg",
    pos: "50% 66%",
    side: "left",
    range: [0.78, 0.94],
    anchor: [110, 240, 0],
    callout: "Finis Rute · Lanjut Anatomi",
    tag: "05 / SUMMIT",
    title: "Selebrasi Bersama",
    desc: "Rute 12,4 km tuntas. Terus gulir untuk memisahkan dan memeriksa 20 komponen MTB.",
    stats: { km: 12.4, speed: 26, elev: 615, badge: "PR +3" }
  }
];
```

---

## 5. Template Prompt Siap Pakai (Copy-Paste)

### Prompt A — Khusus Proyek `c:\laragon\www\3D3D3D`
> Salin prompt ini saat siap meminta agent mengeksekusi implementasi:

```text
Tolong implementasikan fitur integrasi 5 foto perjalanan dan telemetri ala Strava
pada proyek c:\laragon\www\3D3D3D mengacu penuh pada PRD-RIDE-STORY.md.

Detail tugas:
1. Gunakan 5 foto yang sudah ada di assets/moments/ (01-persiapan.jpg sampai 05-selebrasi.jpg)
   dengan focal point object-position agar sepeda dan rider tidak terpotong.
2. Buat file terpisah css/moments.css dan js/moments.js sesuai skema Pacific.moments.
3. Sisipkan ke dalam fase scroll 02 / Perjalanan (phase 0..1 di Pacific.ridePlan)
   tanpa merusak animasi zoom-in/zoom-out 3D, lighting studio, peloton, dan anatomi 20 komponen.
4. Tambahkan:
   - Spatial glass photo card kiri/kanan bergantian (area tengah 3D harus tetap bersih).
   - 3D-anchored callout (#rideCallout) yang menempel ke koordinat bike menggunakan proyeksi
     studio.camera & camera.userData.overscan (desktop > 760px).
   - Upgrade #rideCaption menjadi Strava telemetry bar (KM, Elevasi, Kecepatan, Grade/Crew)
     + 5 waypoint klik-lompat pada SVG #profileShape.
   - Lightbox <dialog id="momentDialog"> untuk melihat foto penuh + Prev/Next + keyboard Esc/Arrow.
   - Mode compact top strip untuk mobile (<= 760px) dan dukungan prefers-reduced-motion.
5. Jangan ubah geometri/tekstur di js/model/*, dan jika laju scroll terasa terlalu cepat,
   sesuaikan #journey di css/route.css menjadi ~1050vh tanpa mengubah rumus Pacific.chapter.
6. Setelah selesai, verifikasi di desktop, mobile, reverse scroll, dan pastikan tidak ada error console.
```

### Prompt B — Template Generik untuk Website 3D Lainnya
```text
Tambahkan storytelling berbasis [JUMLAH] foto nyata dan overlay telemetri ala Strava
ke dalam fase scroll kamera 3D yang sudah ada ([NAMA_FASE_SCROLL]).

Aturan visual & teknis:
- Jangan menaruh foto sebagai billboard/mesh di dalam scene 3D agar warna foto tidak berubah
  oleh lighting/tone-mapping dan fallback non-WebGL tetap berjalan.
- Gunakan layer HTML glassmorphism di tepi kiri/kanan bergantian dengan area tengah 50-60%
  viewport tetap bersih untuk objek 3D utama.
- Sinkronkan opacity, parallax ringan (rotateY), dan angka statistik sebagai fungsi murni
  dari progres scroll (phase 0..1) sehingga mulus saat scroll maju maupun mundur.
- Tambahkan 1 callout ber-anchor koordinat 3D (diproyeksikan dari kamera aktif) per momen
  untuk memberi konteks langsung pada bagian 3D yang sedang di-zoom.
- Sediakan lightbox modal resolusi penuh saat kartu diklik, waypoint klik-lompat di bar progres,
  layout compact banner di mobile, serta kepatuhan prefers-reduced-motion.
```

---

## 6. Acceptance Criteria & QA Checklist
- [ ] Ke-5 foto di `assets/moments/` tampil tajam tanpa memotong sepeda/pesepeda di dalam bingkai kartu.
- [ ] Di desktop (`> 760px`), tidak ada satu pun momen di mana kartu foto atau callout menutupi bagian tengah sepeda utama atau rombongan peloton.
- [ ] Saat *zoom-in* rangka (`phase 0.21–0.40`), foto `02-fokus-rangka.jpg` dan callout rangka muncul sinkron; saat *zoom-out* peloton (`phase 0.41–0.77`), foto `03-titik-kumpul.jpg` dan `04-rombongan.jpg` muncul berurutan.
- [ ] Scroll mundur (dari Anatomi ke Beranda) mengembalikan setiap foto, callout, dan angka telemetri secara presisi tanpa *glitch* atau elemen tertinggal.
- [ ] Mengklik salah satu dari 5 waypoint di bar `#rideCaption` mengantar halaman tepat ke momen foto dan sudut kamera 3D yang sesuai.
- [ ] Mengklik kartu foto membuka `#momentDialog` resolusi penuh; `ArrowLeft`/`ArrowRight` berpindah foto dan `Esc` menutup dialog tanpa mengubah posisi scroll.
- [ ] Di layar mobile (`<= 760px`), kartu foto tampil sebagai strip ringkas di bagian atas, callout tersembunyi, dan model 3D tetap leluasa dilihat/digeser.
- [ ] Seluruh fitur lama (`Kayuh`, pilihan warna, `03 / Anatomi`, `Komponen`, `Galeri`, `Panduan`, `Dark/Light mode`) tetap berjalan normal tanpa regresi maupun error di console.
