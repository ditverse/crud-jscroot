# Jscroot CRUD Demo — Tutorial Project

Proyek demo untuk tutorial YouTube **"crootjs: Cara Mudah CRUD dengan JavaScript Vanilla"**.

## Struktur Proyek

```
crud-jscroot/
├── index.html       ← Halaman utama (UI CRUD)
├── style.css        ← Styling dark/glassmorphism
├── app.js           ← Logika CRUD menggunakan crootjs
├── mock-sw.js       ← Service Worker: mock backend (untuk demo)
└── (menggunakan ../lib/ dari parent folder)
    ├── api.js       ← getJSON, postJSON, deleteJSON, putJSON
    └── element.js   ← getValue, setInner, dll.
```

## Cara Menjalankan

Karena menggunakan **ES Modules** dan **Service Worker**, file harus diakses via HTTP server (bukan `file://`).

### Opsi 1: `npx serve` (termudah)
```bash
cd /path/ke/Pemrogamman\ Web\ Service
npx serve .
```
Lalu buka: `http://localhost:3000/tutorial-crud/`

### Opsi 2: VS Code Live Server
Klik kanan `tutorial-crud/index.html` → **"Open with Live Server"**

### Opsi 3: Python HTTP Server
```bash
cd /path/ke/Pemrogamman\ Web\ Service
python3 -m http.server 8080
```
Lalu buka: `http://localhost:8080/tutorial-crud/`

## Fitur

| Fitur | Fungsi crootjs | Status |
|-------|---------------|--------|
| Tampilkan data mahasiswa | `getJSON()` | ✅ |
| Tambah mahasiswa baru | `postJSON()` | ✅ |
| Hapus mahasiswa | `deleteJSON()` | ✅ |
| Notifikasi toast | — | ✅ |
| Mock backend (tanpa server) | Service Worker | ✅ |
| Statistik jumlah & jurusan | — | ✅ |

## Kode Inti (`app.js`)

```javascript
import { getJSON, postJSON, deleteJSON } from '../lib/api.js';
import { getValue } from '../lib/element.js';

const API_URL = '/api/mahasiswa';

// GET — Ambil data
getJSON(API_URL, function(response) {
  if (response.status === 200) renderTabel(response.data);
});

// POST — Kirim data baru
postJSON(API_URL, dataBaru, function(response) {
  if (response.status === 201) muatDataMahasiswa();
});

// DELETE — Hapus data berdasarkan ID
deleteJSON(API_URL, { id }, function(response) {
  if (response.status === 200) muatDataMahasiswa();
});
```

## Mock API

File `mock-sw.js` adalah Service Worker yang men-intercept request ke `/api/mahasiswa`
dan menggunakan penyimpanan in-memory sebagai "database" sementara.

**Data awal (seed):** 5 mahasiswa dummy sudah disiapkan.

> ⚠️ Untuk production: ganti `API_URL` di `app.js` dengan URL backend nyata dan hapus `mock-sw.js`.

## Tips dari Tutorial

1. Selalu gunakan `type="module"` di tag `<script>`
2. Selalu cek `response.status`, jangan asumsikan selalu berhasil
3. Untuk API yang butuh token: tambah parameter `tokenKey` dan `tokenValue`
4. `getValue('idElement')` dari crootjs = `document.getElementById('idElement').value`
