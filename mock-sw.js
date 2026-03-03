/**
 * mock-sw.js — Service Worker: Mock API untuk Demo Tutorial
 *
 * File ini MENGGANTIKAN backend nyata untuk keperluan demo / tutorial.
 * Semua request ke /api/mahasiswa ditangani di sini menggunakan
 * localStorage browser sebagai "database" sementara.
 *
 * Di aplikasi production, hapus file ini dan arahkan API_URL di app.js
 * ke backend nyata (Express, Django, Go, dll.)
 *
 * Endpoint yang diimplementasi:
 *   GET    /api/mahasiswa           → Ambil semua mahasiswa
 *   POST   /api/mahasiswa           → Tambah mahasiswa baru
 *   DELETE /api/mahasiswa           → Hapus mahasiswa berdasarkan { id }
 */

const CACHE_NAME = 'crootjs-demo-v1';
const STORAGE_KEY = 'crootjs_mahasiswa';

// ─── Data awal (seed) ─────────────────────────────────────────────────────────
const DATA_AWAL = [
    { id: 'mhs-001', nama: 'Andi Pratama', nim: '2210101001', jurusan: 'Teknik Informatika' },
    { id: 'mhs-002', nama: 'Budi Santoso', nim: '2210101002', jurusan: 'Sistem Informasi' },
    { id: 'mhs-003', nama: 'Citra Dewi', nim: '2210102001', jurusan: 'Teknik Elektro' },
    { id: 'mhs-004', nama: 'Dian Rahayu', nim: '2210103001', jurusan: 'Manajemen' },
    { id: 'mhs-005', nama: 'Eko Firmansyah', nim: '2210101003', jurusan: 'Teknik Informatika' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function ambilData() {
    const raw = self.__storage ? self.__storage[STORAGE_KEY] : null;
    return raw ? JSON.parse(raw) : null;
}

function simpanData(data) {
    if (!self.__storage) self.__storage = {};
    self.__storage[STORAGE_KEY] = JSON.stringify(data);
}

function buatID() {
    return 'mhs-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function responseJSON(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' }
    });
}

// ─── Inisialisasi data ────────────────────────────────────────────────────────
self.addEventListener('install', () => {
    simpanData(DATA_AWAL);
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// ─── Intercept fetch requests ─────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Hanya tangani request ke /api/mahasiswa
    if (!url.pathname.startsWith('/api/mahasiswa')) return;

    event.respondWith(handleAPI(request));
});

// ─── Router API ───────────────────────────────────────────────────────────────
async function handleAPI(request) {
    const method = request.method.toUpperCase();

    // Inisialisasi storage jika kosong
    if (!ambilData()) simpanData(DATA_AWAL);

    try {
        if (method === 'GET') return await handleGET();
        if (method === 'POST') return await handlePOST(request);
        if (method === 'DELETE') return await handleDELETE(request);

        return responseJSON({ message: 'Method tidak didukung' }, 405);
    } catch (err) {
        return responseJSON({ message: 'Internal Error: ' + err.message }, 500);
    }
}

// ─── GET /api/mahasiswa → 200 ─────────────────────────────────────────────────
async function handleGET() {
    // Simulasi network delay: 400ms
    await delay(400);

    const data = ambilData() || DATA_AWAL;
    return responseJSON(data, 200);
}

// ─── POST /api/mahasiswa → 201 | 409 ─────────────────────────────────────────
async function handlePOST(request) {
    await delay(500);

    const body = await request.json();
    const { nama, nim, jurusan } = body;

    if (!nama || !nim || !jurusan) {
        return responseJSON({ message: 'Field nama, nim, dan jurusan wajib diisi.' }, 400);
    }

    const data = ambilData() || [];

    // Cek duplikat NIM
    if (data.some(m => m.nim === nim)) {
        return responseJSON({ message: `NIM ${nim} sudah terdaftar.` }, 409);
    }

    const mahasiswaBaru = { id: buatID(), nama: nama.trim(), nim: nim.trim(), jurusan };
    data.push(mahasiswaBaru);
    simpanData(data);

    return responseJSON({ message: 'Mahasiswa berhasil ditambahkan.', data: mahasiswaBaru }, 201);
}

// ─── DELETE /api/mahasiswa → 200 | 404 ───────────────────────────────────────
async function handleDELETE(request) {
    await delay(400);

    const body = await request.json();
    const { id } = body;

    if (!id) {
        return responseJSON({ message: 'Field id wajib diisi.' }, 400);
    }

    let data = ambilData() || [];
    const indexnya = data.findIndex(m => m.id === id);

    if (indexnya === -1) {
        return responseJSON({ message: `Mahasiswa dengan ID ${id} tidak ditemukan.` }, 404);
    }

    const dihapus = data.splice(indexnya, 1)[0];
    simpanData(data);

    return responseJSON({ message: 'Data berhasil dihapus.', data: dihapus }, 200);
}

// ─── Helper: delay (ms) ──────────────────────────────────────────────────────
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
