/**
 * app.js — Aplikasi CRUD Mahasiswa dengan crootjs
 *
 * Tutorial: crootjs — Cara Mudah CRUD dengan JavaScript Vanilla
 * Menggunakan: getJSON(), postJSON(), deleteJSON() dari lib/api.js
 *              getValue() dari lib/element.js
 *
 * Struktur folder:
 *   tutorial-crud/
 *   ├── index.html
 *   ├── style.css
 *   ├── app.js          ← file ini
 *   └── (menggunakan ../lib/ dari parent folder)
 *       ├── api.js      ← getJSON, postJSON, deleteJSON, putJSON
 *       └── element.js  ← getValue, setInner, dll.
 */

// ════════════════════════════════════════════════════════════════════════════
// MOCK API — Fetch Interceptor (untuk demo tanpa backend nyata)
// Hapus seluruh block ini jika sudah ada backend nyata
// ════════════════════════════════════════════════════════════════════════════
(function setupMockAPI() {
    const STORAGE_KEY = 'crootjs_mahasiswa';
    const API_PATH = '/api/mahasiswa';

    // ── Data awal (seed) ──────────────────────────────────────────────────────
    const DATA_AWAL = [
        { id: 'mhs-001', nama: 'Andi Pratama', nim: '2210101001', jurusan: 'Teknik Informatika' },
        { id: 'mhs-002', nama: 'Budi Santoso', nim: '2210101002', jurusan: 'Sistem Informasi' },
        { id: 'mhs-003', nama: 'Citra Dewi', nim: '2210102001', jurusan: 'Teknik Elektro' },
        { id: 'mhs-004', nama: 'Dian Rahayu', nim: '2210103001', jurusan: 'Manajemen' },
        { id: 'mhs-005', nama: 'Eko Firmansyah', nim: '2210101003', jurusan: 'Teknik Informatika' },
    ];

    // ── LocalStorage helpers ──────────────────────────────────────────────────
    function ambilData() {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    }
    function simpanData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    function buatID() {
        return 'mhs-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }
    function mockResponse(body, status = 200) {
        return new Response(JSON.stringify(body), {
            status,
            headers: { 'Content-Type': 'application/json' }
        });
    }
    function delay(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    // ── Inisialisasi seed data ────────────────────────────────────────────────
    if (!ambilData()) simpanData(DATA_AWAL);

    // ── Handlers ─────────────────────────────────────────────────────────────
    async function handleGET() {
        await delay(450);
        return mockResponse(ambilData() || DATA_AWAL, 200);
    }

    async function handlePOST(request) {
        await delay(500);
        const body = await request.json();
        const { nama, nim, jurusan } = body;
        if (!nama || !nim || !jurusan)
            return mockResponse({ message: 'Field nama, nim, jurusan wajib diisi.' }, 400);

        const data = ambilData() || [];
        if (data.some(m => m.nim === nim))
            return mockResponse({ message: `NIM ${nim} sudah terdaftar.` }, 409);

        const baru = { id: buatID(), nama: nama.trim(), nim: nim.trim(), jurusan };
        data.push(baru);
        simpanData(data);
        return mockResponse({ message: 'Berhasil ditambahkan.', data: baru }, 201);
    }

    async function handleDELETE(request) {
        await delay(400);
        const body = await request.json();
        const { id } = body;
        if (!id) return mockResponse({ message: 'Field id wajib.' }, 400);

        let data = ambilData() || [];
        const idx = data.findIndex(m => m.id === id);
        if (idx === -1) return mockResponse({ message: 'Data tidak ditemukan.' }, 404);

        const dihapus = data.splice(idx, 1)[0];
        simpanData(data);
        return mockResponse({ message: 'Data berhasil dihapus.', data: dihapus }, 200);
    }

    // ── Monkey-patch fetch ────────────────────────────────────────────────────
    const originalFetch = window.fetch.bind(window);
    window.fetch = async function (input, init) {
        const url = typeof input === 'string' ? input : input.url;
        const urlObj = new URL(url, window.location.origin);

        if (urlObj.pathname === API_PATH) {
            const method = (init?.method || 'GET').toUpperCase();
            const req = new Request(url, init);
            try {
                if (method === 'GET') return await handleGET();
                if (method === 'POST') return await handlePOST(req);
                if (method === 'DELETE') return await handleDELETE(req);
                return mockResponse({ message: 'Method tidak didukung.' }, 405);
            } catch (err) {
                return mockResponse({ message: 'Mock error: ' + err.message }, 500);
            }
        }
        return originalFetch(input, init);
    };

    console.log('[crootjs Demo] Mock API aktif. Data tersimpan di localStorage.');
})();
// ════════════════════════════════════════════════════════════════════════════
// END MOCK API
// ════════════════════════════════════════════════════════════════════════════



// ─── Import dari crootjs ─────────────────────────────────────────────────────
import { getJSON, postJSON, deleteJSON } from 'https://cdn.jsdelivr.net/gh/jscroot/lib@0.2.8/api.js';
import { getValue } from 'https://cdn.jsdelivr.net/gh/jscroot/lib@0.2.8/element.js';

// ─── Konfigurasi API ─────────────────────────────────────────────────────────
// Ganti dengan URL API nyata Anda di production, misal:
//   const API_URL = 'https://api.example.com/mahasiswa';
const API_URL = '/api/mahasiswa';


// ─── Utilitas: Toast Notification ────────────────────────────────────────────
/**
 * Tampilkan notifikasi toast di pojok kanan bawah.
 * @param {string} pesan - Pesan yang ditampilkan
 * @param {'success'|'error'|'info'} tipe - Jenis toast
 */
function tampilkanToast(pesan, tipe = 'info', durasi = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = pesan;
    toast.className = `toast ${tipe} show`;

    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove('show');
    }, durasi);
}

// ─── Utilitas: Update Statistik ──────────────────────────────────────────────
function updateStatistik(daftarMahasiswa) {
    document.getElementById('statTotal').textContent = daftarMahasiswa.length;
    const jurusanUnik = new Set(daftarMahasiswa.map(m => m.jurusan));
    document.getElementById('statJurusan').textContent = jurusanUnik.size;
}

// ─── Tampilkan / Sembunyikan State ───────────────────────────────────────────
function setUIState(state) {
    document.getElementById('loadingState').style.display = state === 'loading' ? 'flex' : 'none';
    document.getElementById('emptyState').style.display = state === 'empty' ? 'block' : 'none';
    document.getElementById('tableWrapper').style.display = state === 'hasData' ? 'block' : 'none';
}


// ─────────────────────────────────────────────────────────────────────────────
// FUNGSI 1: muatDataMahasiswa() — Menggunakan getJSON()
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Ambil daftar mahasiswa dari server menggunakan getJSON().
 * Callback menerima objek { status, data } dari crootjs.
 *
 * Untuk API yang butuh autentikasi, tambahkan dua parameter opsional:
 *   getJSON(API_URL, callback, 'Authorization', 'Bearer ' + token);
 */
function muatDataMahasiswa() {
    setUIState('loading');

    getJSON(API_URL, function (response) {
        if (response.status === 200) {
            const daftar = response.data;
            updateStatistik(daftar);

            if (daftar.length === 0) {
                setUIState('empty');
            } else {
                setUIState('hasData');
                renderTabel(daftar);
            }
        } else {
            setUIState('empty');
            tampilkanToast('Gagal memuat data! Status: ' + response.status, 'error');
        }
    });
}


// ─────────────────────────────────────────────────────────────────────────────
// FUNGSI 2: renderTabel() — Render data ke HTML
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Render daftar mahasiswa ke dalam elemen <tbody id="tabelMahasiswa">.
 * Setiap baris memiliki tombol Hapus yang memanggil hapusMahasiswa().
 *
 * @param {Array} daftarMahasiswa - Array objek mahasiswa dari server
 */
function renderTabel(daftarMahasiswa) {
    const tbody = document.getElementById('tabelMahasiswa');
    tbody.innerHTML = '';

    daftarMahasiswa.forEach((mhs, index) => {
        const tr = document.createElement('tr');
        tr.classList.add('row-enter');
        tr.dataset.id = mhs.id;

        tr.innerHTML = `
      <td>${index + 1}</td>
      <td class="td-nama">${escapeHTML(mhs.nama)}</td>
      <td class="td-nim">${escapeHTML(mhs.nim)}</td>
      <td class="td-jurusan">
        <span class="jurusan-badge">${escapeHTML(mhs.jurusan)}</span>
      </td>
      <td>
        <button
          class="btn-hapus"
          data-id="${mhs.id}"
          id="btnHapus-${mhs.id}"
          aria-label="Hapus ${escapeHTML(mhs.nama)}"
        ><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg> Hapus</button>
      </td>
    `;

        tbody.appendChild(tr);
    });

    // Pasang event listener ke semua tombol hapus
    tbody.querySelectorAll('.btn-hapus').forEach(btn => {
        btn.addEventListener('click', function () {
            hapusMahasiswa(this.dataset.id, this.closest('tr'));
        });
    });
}


// ─────────────────────────────────────────────────────────────────────────────
// FUNGSI 3: Form Submit — Menggunakan postJSON()
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Tangkap event submit dari form, ambil nilai input menggunakan getValue()
 * dari crootjs, lalu kirim ke server menggunakan postJSON().
 *
 * postJSON(url, data, callback, tokenKey?, tokenValue?)
 *
 * Response sukses: { status: 201, data: { id, nama, nim, jurusan } }
 */
document.getElementById('formTambah').addEventListener('submit', function (e) {
    e.preventDefault();

    // Ambil nilai input menggunakan getValue() dari crootjs/element.js
    // Setara dengan: document.getElementById('inputNama').value
    const nama = getValue('inputNama').trim();
    const nim = getValue('inputNIM').trim();
    const jurusan = getValue('inputJurusan');

    // Validasi sederhana di sisi client
    if (!nama || !nim || !jurusan) {
        tampilkanToast('Lengkapi semua field terlebih dahulu!', 'error');
        return;
    }
    if (nim.length < 5) {
        tampilkanToast('NIM minimal 5 karakter!', 'error');
        return;
    }

    // Buat objek data yang akan dikirim sebagai body JSON
    const dataBaru = { nama, nim, jurusan };

    // Disable tombol sementara (hindari double-submit)
    const btnTambah = document.getElementById('btnTambah');
    btnTambah.disabled = true;
    btnTambah.textContent = 'Mengirim...';

    // ── postJSON() ─────────────────────────────────────────────────────────────
    postJSON(API_URL, dataBaru, function (response) {
        btnTambah.disabled = false;
        btnTambah.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Tambah Mahasiswa';

        if (response.status === 201) {
            tampilkanToast(`${dataBaru.nama} berhasil ditambahkan!`, 'success');
            document.getElementById('formTambah').reset();
            muatDataMahasiswa(); // Refresh tabel
        } else if (response.status === 409) {
            tampilkanToast('NIM sudah terdaftar! Gunakan NIM yang berbeda.', 'error');
        } else {
            const pesan = response.data?.message || 'Gagal menambahkan data.';
            tampilkanToast(pesan, 'error');
        }
    });
    // ──────────────────────────────────────────────────────────────────────────
});


// ─────────────────────────────────────────────────────────────────────────────
// FUNGSI 4: hapusMahasiswa() — Menggunakan deleteJSON()
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Hapus data mahasiswa berdasarkan ID menggunakan deleteJSON().
 * Mengirim { id } sebagai body request DELETE ke server.
 *
 * deleteJSON(url, data, callback, tokenKey?, tokenValue?)
 *
 * @param {string} id    - ID mahasiswa yang ingin dihapus
 * @param {HTMLElement} baris - Elemen <tr> dari mahasiswa tersebut (untuk animasi)
 */
function hapusMahasiswa(id, baris) {
    if (!confirm('Yakin ingin menghapus data mahasiswa ini?')) return;

    // Data identifikasi yang dikirim di body request DELETE
    const dataHapus = { id: id };

    // ── deleteJSON() ───────────────────────────────────────────────────────────
    deleteJSON(API_URL, dataHapus, function (response) {
        if (response.status === 200) {
            // Animasikan baris keluar sebelum refresh tabel
            if (baris) {
                baris.classList.add('row-exit');
                baris.addEventListener('animationend', () => {
                    muatDataMahasiswa();
                }, { once: true });
            } else {
                muatDataMahasiswa();
            }
            tampilkanToast('Data berhasil dihapus.', 'success');
        } else if (response.status === 404) {
            tampilkanToast('Data tidak ditemukan!', 'error');
        } else {
            const pesan = response.data?.message || 'Gagal menghapus data.';
            tampilkanToast(pesan, 'error');
        }
    });
    // ──────────────────────────────────────────────────────────────────────────
}


// ─── Tombol Refresh ──────────────────────────────────────────────────────────
document.getElementById('btnRefresh').addEventListener('click', function () {
    this.style.transform = 'rotate(360deg)';
    setTimeout(() => (this.style.transform = ''), 600);
    muatDataMahasiswa();
});


// ─── Escape HTML (mencegah XSS) ──────────────────────────────────────────────
function escapeHTML(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str)));
    return div.innerHTML;
}


// ─── Inisialisasi: muat data saat halaman pertama dibuka ─────────────────────
muatDataMahasiswa();


// ─── Theme Toggle (Light / Dark Mode) ────────────────────────────────────────
(function initTheme() {
    const html = document.documentElement;
    const btnToggle = document.getElementById('btnThemeToggle');
    const STORAGE_KEY = 'crootjs_theme';

    // Muat preferensi dari localStorage, default dark
    const savedTheme = localStorage.getItem(STORAGE_KEY) || 'light';
    html.setAttribute('data-theme', savedTheme);

    btnToggle.addEventListener('click', function () {
        const current = html.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem(STORAGE_KEY, next);
    });
})();
