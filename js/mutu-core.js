// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v2.0 by Anwar Hidayat
// FILE 1/7 JS: js/mutu-core.js
// Berisi: Konstanta, 15 Tab Mutu, Skema Instrumen Khusus, Utilitas,
//         Kalkulator TQM & Mutu Khusus, Derivasi Relasional PDCA–SDCA,
//         Ringkasan Eksekutif Otomatis, & Manajemen State
// ==========================================================================

var AI_INTERNAL_CONFIG = {
    url: 'https://puskesmas-mutu-ai.sip-puskesmas-jambesari.workers.dev',
    token: 'Jambesari2027!'
};

var PAPER_SIZES = {
    a4: { w: '210mm', h: '297mm', label: 'A4' },
    f4: { w: '215mm', h: '330mm', label: 'F4' }
};

var FONT_FAMILIES = {
    arial:   { css: 'Arial, Helvetica, sans-serif', label: 'Arial' },
    calibri: { css: 'Calibri, "Segoe UI", "Helvetica Neue", Arial, sans-serif', label: 'Calibri' },
    times:   { css: '"Times New Roman", Times, serif', label: 'Times' }
};

var LINE_SPACINGS = {
    '1':    { css: '1.15', label: '1' },
    '1.15': { css: '1.32', label: '1,15' },
    '1.5':  { css: '1.55', label: '1,5' }
};

var ROMAN_NUMERALS = [
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
    'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'
];

var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var MONTH_FULL = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

var PIMPINAN_JABATAN_PRESETS = [
    'Kepala Puskesmas',
    'Direktur Rumah Sakit',
    'Pimpinan',
    'Atasan',
    'Kepala Klinik',
    'Kepala Bidang'
];

var KLASTER_ILP = [
    'Klaster 1: Manajemen',
    'Klaster 2: Ibu, Anak & Remaja',
    'Klaster 3: Usia Dewasa & Lansia',
    'Klaster 4: Penanggulangan Penyakit Menular & Kesling',
    'Lintas Klaster (IGD, Rawat Inap, Farmasi & Lab)'
];

var SUMBER_MASALAH_OPTS = [
    'Capaian INM / IMPP / IMPEL',
    'Audit Internal & RTM',
    'Survei Kepuasan Masyarakat (SKM)',
    'Keluhan / Pengaduan Pelanggan',
    'Insiden Keselamatan Pasien (IKP)',
    'Analisis ICRA / HVA / HRA',
    'Manajemen Risiko & FMEA',
    'PKP / SPM / Lokmin',
    'Regulasi / Kebijakan Baru'
];

var FISHBONE_CATS = ['Man', 'Method', 'Material', 'Machine', 'Money', 'Environment'];
var FISHBONE_CODE_PREFIX = {
    Man: 'MN', Method: 'MT', Material: 'MR', Machine: 'MC', Money: 'MY', Environment: 'EN'
};

var PQCDSME_DEFS = [
    { kode: 'P', nama: 'Productivity (Produktivitas)' },
    { kode: 'Q', nama: 'Quality (Kualitas / Mutu)' },
    { kode: 'C', nama: 'Cost (Biaya / Efisiensi)' },
    { kode: 'D', nama: 'Delivery (Ketepatan Layanan)' },
    { kode: 'S', nama: 'Safety (Keselamatan)' },
    { kode: 'M', nama: 'Morale (Moral / Semangat Kerja)' },
    { kode: 'E', nama: 'Environment (Lingkungan)' }
];

var PQCDSME_RELEVANSI_OPTS = ['Fokus Utama', 'Terkait Langsung', 'Dampak Tidak Langsung'];
var TIMELINE_STATUS_OPTS = ['Tepat Waktu', 'Lebih Cepat', 'Bergeser / Mundur', 'Dalam Proses'];
var SDCA_DOC_TYPES = ['SK & SOP Baru', 'SOP Baru', 'Perubahan / Revisi SOP', 'SK Kebijakan & Panduan'];
var SDCA_STATUS_OPTS = ['Ditetapkan', 'Disosialisasikan & Diterapkan', 'Dalam Proses Finalisasi'];
var VERIF_KESIMPULAN_OPTS = {
    lapangan: ['Terbukti di Lapangan', 'Tidak Terbukti'],
    korelasi: ['Ada Korelasi', 'Tidak Ada Korelasi']
};

var INM_BAKU = [
    ['Kepatuhan Kebersihan Tangan (5 Momen WHO)', '>= 85%'],
    ['Kepatuhan Penggunaan APD', '100%'],
    ['Kepatuhan Identifikasi Pasien', '100%'],
    ['Keberhasilan Pengobatan Pasien TB SO', '>= 90%'],
    ['Pelayanan ANC Ibu Hamil Sesuai Standar', '100%'],
    ['Kepuasan Pasien / Masyarakat (SKM)', '>= 76,61']
];

var SKP_BAKU = [
    'SKP 1: Ketepatan Identifikasi Pasien',
    'SKP 2: Peningkatan Komunikasi Efektif',
    'SKP 3: Keamanan Obat Kewaspadaan Tinggi (LASA/HAM)',
    'SKP 4: Tepat Lokasi, Tepat Prosedur, Tepat Pasien',
    'SKP 5: Pengurangan Risiko Infeksi (Kebersihan Tangan)',
    'SKP 6: Pengurangan Risiko Pasien Jatuh'
];

var SKM_BAKU = [
    ['U1', 'Persyaratan'],
    ['U2', 'Sistem, Mekanisme & Prosedur'],
    ['U3', 'Waktu Penyelesaian'],
    ['U4', 'Biaya / Tarif'],
    ['U5', 'Produk Spesifikasi Jenis Pelayanan'],
    ['U6', 'Kompetensi Pelaksana'],
    ['U7', 'Perilaku Pelaksana'],
    ['U8', 'Penanganan Pengaduan, Saran & Masukan'],
    ['U9', 'Sarana & Prasarana']
];

// ==========================================================================
// DEFINISI 15 TAB PROGRAM & SUB-PROGRAM MUTU + 5 SUB-TAB PER MODUL
// ==========================================================================

var MUTU_TABS = [
    { id: 'inm',      no: 1,  short: 'INM',         nama: 'Indikator Nasional Mutu (INM)',                    reg: 'Permenkes No. 30 Tahun 2022 tentang INM',                      pj: 'Ketua Tim Mutu / PIC INM',            secs: ['profil_mutu'] },
    { id: 'impp',     no: 2,  short: 'IMPP',        nama: 'Indikator Mutu Prioritas Puskesmas (IMPP)',        reg: 'Permenkes 34/2022 & Kepmenkes 165/2023',                       pj: 'Ketua Tim Mutu Puskesmas',            secs: ['impp_sel', 'profil_mutu'] },
    { id: 'impel_k1', no: 3,  short: 'IMPEL K1',    nama: 'IMPEL Klaster 1 (Manajemen)',                      reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                      pj: 'PJ Mutu Klaster 1 (Manajemen)',       secs: ['impel_ilp', 'profil_mutu'] },
    { id: 'impel_k2', no: 4,  short: 'IMPEL K2',    nama: 'IMPEL Klaster 2 (Ibu, Anak & Remaja)',             reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                      pj: 'PJ Mutu Klaster 2 (Ibu/Anak/Remaja)', secs: ['impel_ilp', 'profil_mutu'] },
    { id: 'impel_k3', no: 5,  short: 'IMPEL K3',    nama: 'IMPEL Klaster 3 (Usia Dewasa & Lansia)',           reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                      pj: 'PJ Mutu Klaster 3 (Dewasa/Lansia)',   secs: ['impel_ilp', 'profil_mutu'] },
    { id: 'impel_k4', no: 6,  short: 'IMPEL K4',    nama: 'IMPEL Klaster 4 (P2M & Kesling)',                  reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                      pj: 'PJ Mutu Klaster 4 (P2M & Kesling)',   secs: ['impel_ilp', 'profil_mutu'] },
    { id: 'impel_lk', no: 7,  short: 'IMPEL LK',    nama: 'IMPEL Lintas Klaster (IGD/Ranap/Farmasi/Lab)',     reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                      pj: 'PJ Mutu Lintas Klaster',              secs: ['impel_ilp', 'profil_mutu'] },
    { id: 'ppi',      no: 8,  short: 'Mutu PPI',    nama: 'Mutu PPI & Analisis ICRA',                         reg: 'Permenkes No. 27/2017 & Juknis PPI FKTP',                      pj: 'Koordinator / Tim PPI',               secs: ['ppi_ind', 'icra_prg', 'icra_kon', 'icra_out', 'profil_mutu'] },
    { id: 'kp',       no: 9,  short: 'Kes. Pasien', nama: 'Keselamatan Pasien (7 Std, 7 Lkg, 6 SKP & IKP)',   reg: 'Permenkes No. 11 Tahun 2017 tentang Keselamatan Pasien',       pj: 'Koordinator Keselamatan Pasien',      secs: ['kp_std', 'kp_skp', 'kp_bud', 'kp_ikp', 'profil_mutu'] },
    { id: 'mfk',      no: 10, short: 'MFK & HVA',   nama: 'Mutu MFK & Analisis HVA (Kaiser Permanente)',      reg: 'Standar Akreditasi MFK & Kaiser Permanente HVA',               pj: 'Koordinator MFK Puskesmas',           secs: ['mfk_hva', 'profil_mutu'] },
    { id: 'k3',       no: 11, short: 'K3 & HRA',    nama: 'Mutu K3 & Analisis HRA',                           reg: 'Permenkes No. 52 Tahun 2018 tentang K3 Fasyankes',             pj: 'Koordinator K3 Puskesmas',            secs: ['k3_hra', 'profil_mutu'] },
    { id: 'manrisk',  no: 12, short: 'ManRisk/FMEA',nama: 'Manajemen Risiko & Analisis FMEA',                 reg: 'Permenkes No. 25/2019 & ISO 31000',                            pj: 'Koordinator Manajemen Risiko',        secs: ['mr_reg', 'mr_fmea'] },
    { id: 'skm',      no: 13, short: 'Keluhan/SKM', nama: 'Manajemen Keluhan & SKM (9 Unsur)',                reg: 'PermenPANRB No. 14 Tahun 2017 tentang SKM',                    pj: 'PJ Pengaduan & Survei SKM',           secs: ['keluhan', 'skm_9'] },
    { id: 'audit',    no: 14, short: 'Audit Int.',  nama: 'Tim Audit Internal & Tindak Lanjut RTM',           reg: 'Permenkes 34/2022 & Pedoman Audit Internal FKTP',              pj: 'Ketua Tim Audit Internal',            secs: ['aud_rnc', 'aud_til', 'aud_tem', 'aud_rtm'] },
    { id: 'induk',    no: 15, short: 'Lap. Induk',  nama: 'Laporan Mutu Keseluruhan Puskesmas (Induk)',       reg: 'Integrasi 14 Program Mutu, ILP, ManRisk & Audit Internal',     pj: 'Ketua Tim Mutu Puskesmas',            secs: [], isInduk: true }
];

var MUTU_SUBTABS = [
    { id: 'umum',      label: 'I. Umum & Bab I' },
    { id: 'instrumen', label: 'II. Instr. & USG' },
    { id: 'analisis',  label: 'III. Akar & 5W2H' },
    { id: 'monev',     label: 'IV. Impl & Monev' },
    { id: 'evaluasi',  label: 'V. Eval & SDCA' }
];

function getTabDef(id) {
    for (var i = 0; i < MUTU_TABS.length; i++) {
        if (MUTU_TABS[i].id === id) return MUTU_TABS[i];
    }
    return MUTU_TABS[0];
}

// ==========================================================================
// SKEMA INSTRUMEN KHUSUS MUTU (DEKLARATIF & AUTO-HITUNG)
// ==========================================================================

function _defSchema(title, specStr, calcKey, defaultOrient) {
    var optMap = { '@KL': KLASTER_ILP, '@SKP': SKP_BAKU };
    return {
        title: title,
        calc: calcKey || '',
        orient: defaultOrient || 'landscape',
        fields: specStr.split('|').map(function (seg) {
            var p = seg.split(':');
            var tp = p[2] || 'text';
            var f = { k: p[0], l: p[1], t: tp === 'n' ? 'num' : (tp === 's' ? 'sel' : tp) };
            if (tp === 'n' && p[3]) {
                var bd = p[3].split('-');
                f.min = parseFloat(bd[0]);
                f.max = parseFloat(bd[1]);
            }
            if (tp === 's') f.opts = optMap[p[3]] || (p[3] ? p[3].split(';') : []);
            return f;
        })
    };
}

var SPEC_SCHEMAS = {
    profil_mutu: _defSchema(
        'Profil Indikator Mutu (Standar Kemenkes)',
        'klaster:Klaster / Unit:s:@KL|judul:Judul Indikator|dimensi:Dimensi Mutu:s:Efektif;Keselamatan;Berorientasi Pasien;Tepat Waktu;Efisien;Adil;Terintegrasi|tujuan:Tujuan Indikator|do:Definisi Operasional:ta|num:Numerator (Pembilang)|den:Denominator (Penyebut)|target:Target Standar|frek:Frekuensi & Sumber Data|pj:PJ Pengumpul Data'
    ),
    impp_sel: _defSchema(
        'Langkah Penetapan IMPP (Metode 3H + 1P)',
        'klaster:Klaster / Unit:s:@KL|kandidat:Kandidat Indikator IMPP:ta|hr:High Risk (1-5):n:1-5|hv:High Volume (1-5):n:1-5|hc:High Cost (1-5):n:1-5|pp:Problem Prone (1-5):n:1-5|skor:Skor & Peringkat:ro|sepakat:Disepakati sebagai IMPP:chk',
        'impp'
    ),
    impel_ilp: _defSchema(
        'Pemetaan Tim Mutu Klaster & Sub-Klaster ILP (IMPEL)',
        'klaster:Klaster ILP:s:@KL|pjKl:PJ Mutu Klaster|sub:Sub-Klaster / Unit / Program|pjSub:PJ Sub-Klaster|ind:Indikator Mutu IMPEL:ta|target:Target Standar'
    ),
    ppi_ind: _defSchema(
        'Indikator Mutu PPI (Kewaspadaan Standar, Isolasi, Bundles HAIs & Audit)',
        'kat:Kelompok PPI:s:Kewaspadaan Standar;Kewaspadaan Isolasi;Surveilans & Bundles HAIs;Audit PPI|elemen:Elemen / Indikator PPI:ta|target:Target (%)|cap:Capaian (%)|rtl:Analisis & Tindak Lanjut:ta'
    ),
    icra_prg: _defSchema(
        'Analisis ICRA Program PPI (Probabilitas × Dampak × Sistem)',
        'risiko:Potensi Risiko Infeksi:ta|p:Probabilitas (1-5):n:1-5|d:Dampak (1-5):n:1-5|s:Sistem Ada (1-5):n:1-5|skor:Skor & Level:ro|mit:Rencana Mitigasi & Prioritas:ta',
        'icraP'
    ),
    icra_kon: _defSchema(
        'Analisis ICRA Konstruksi / Renovasi (Tipe A–D × Risiko Pasien)',
        'proyek:Lokasi / Proyek Konstruksi|tipe:Tipe Aktivitas:s:A;B;C;D|grp:Kelompok Risiko Pasien:s:Rendah;Sedang;Tinggi;Sangat Tinggi|kelas:Kelas Pengendalian:ro|mit:Langkah Pengendalian Infeksi:ta',
        'icraK'
    ),
    icra_out: _defSchema(
        'Analisis ICRA Outbreak / KLB Infeksi',
        'risiko:Potensi Outbreak / Penyakit Menular|p:Probabilitas (1-5):n:1-5|d:Dampak (1-5):n:1-5|s:Kesiapan (1-5):n:1-5|skor:Skor & Level:ro|mit:Rencana Respon Cepat & Isolasi:ta',
        'icraP'
    ),
    kp_std: _defSchema(
        '7 Standar & 7 Langkah Keselamatan Pasien',
        'jns:Kelompok:s:7 Standar KP;7 Langkah KP|elemen:Uraian Standar / Langkah:ta|st:Status:s:Terlaksana;Sebagian;Belum|bukti:Bukti Implementasi|rtl:Rencana Tindak Lanjut:ta'
    ),
    kp_skp: _defSchema(
        '6 Sasaran Keselamatan Pasien (SKP)',
        'skp:Sasaran Keselamatan Pasien:s:@SKP|ind:Indikator Pengukuran|target:Target (%)|cap:Capaian (%)|rtl:Analisis & RTL:ta'
    ),
    kp_bud: _defSchema(
        'Survei Budaya Keselamatan Pasien',
        'dim:Dimensi Budaya KP|pos:Respon Positif (%)|target:Target (%)|rtl:Rencana Penguatan Budaya:ta'
    ),
    kp_ikp: _defSchema(
        'Register Insiden Keselamatan Pasien (Sentinel, KTD, KTC, KNC, KPCS)',
        'tgl:Tanggal|unit:Klaster / Unit|jns:Jenis IKP:s:Sentinel;KTD;KTC;KNC;KPCS|uraian:Kronologi Insiden:ta|p:Probabilitas (1-5):n:1-5|d:Dampak (1-5):n:1-5|grd:Grading Risiko & Tindakan:ro|rtl:Investigasi / RCA & RTL:ta',
        'ikp'
    ),
    mfk_hva: _defSchema(
        'Analisis HVA MFK (Kaiser Permanente: Alam, Teknologi, Manusia, Hazmat)',
        'kat:Dimensi Bahaya:s:Alam;Teknologi;Manusia;Hazmat|kjd:Kejadian / Potensi Bahaya|p:Prob (0-3):n:0-3|hm:Manusia (0-3):n:0-3|pr:Properti (0-3):n:0-3|bs:Layanan (0-3):n:0-3|ks:Kesiapan (0-3):n:0-3|in:Internal (0-3):n:0-3|ek:Eksternal (0-3):n:0-3|ris:% Risiko & Level:ro|mit:Rencana Mitigasi MFK:ta',
        'hva'
    ),
    k3_hra: _defSchema(
        'Analisis HRA K3 Puskesmas & Hierarki Pengendalian 5-Tingkat',
        'unit:Unit / Lokasi|kat:Kategori Bahaya:s:Fisik;Kimia;Biologi;Ergonomi;Psikososial|sbr:Sumber Bahaya|p:Peluang (1-5):n:1-5|s:Keparahan (1-5):n:1-5|lvl:Skor & Level Risiko:ro|hrk:Hierarki Pengendalian:s:Eliminasi;Substitusi;Rekayasa Teknik;Administratif;APD|mit:Rencana Mitigasi K3:ta',
        'hra'
    ),
    mr_reg: _defSchema(
        'Daftar Risiko, Proses Grading & Profil Risiko Lintas Klaster ILP',
        'kl:Klaster / Unit:s:@KL|ris:Pernyataan Risiko:ta|ak:Penyebab Utama|p:Probabilitas (1-5):n:1-5|d:Dampak (1-5):n:1-5|grd:Skor & Pita Grading:ro|mit:Rencana Mitigasi & Pengendalian:ta|pj:Penanggung Jawab',
        'mr'
    ),
    mr_fmea: _defSchema(
        'Analisis Proaktif FMEA (Severity × Occurrence × Detection = RPN)',
        'prs:Proses Berisiko Tinggi|mod:Modus Kegagalan|efk:Dampak Kegagalan|s:S Awal (1-10):n:1-10|o:O Awal (1-10):n:1-10|d:D Awal (1-10):n:1-10|rpn:RPN Awal:ro|red:Redesain / Aksi Perbaikan:ta|s2:S Baru (1-10):n:1-10|o2:O Baru (1-10):n:1-10|d2:D Baru (1-10):n:1-10|rpn2:RPN Baru:ro',
        'fmea'
    ),
    keluhan: _defSchema(
        'Register Manajemen Keluhan / Pengaduan Pelanggan',
        'tgl:Tanggal|knl:Kanal Aduan|unit:Klaster / Unit|isi:Uraian Keluhan:ta|grd:Grading & SLA:s:Hijau (7 hr);Kuning (3 hr);Merah (1x24 jam)|tl:Tindak Lanjut & Respon:ta|st:Status:s:Selesai;Proses'
    ),
    skm_9: _defSchema(
        'Survei Kepuasan Masyarakat — 9 Unsur (PermenPANRB 14/2017)',
        'kd:Kode|uns:Unsur Pelayanan|nrr:NRR (1-4):n:1-4|ter:NRR Tertimbang:ro|ikm:Nilai IKM (0-100):ro|mutu:Mutu Layanan:ro|rtl:Rencana Tindak Lanjut:ta',
        'skm'
    ),
    aud_rnc: _defSchema(
        'Rencana & Jadwal Audit Internal Berbasis 5 Klaster ILP',
        'unit:Klaster / Unit Audit:s:@KL|lingkup:Ruang Lingkup & Kriteria Audit:ta|aud:Tim Auditor Internal|jdw:Jadwal Pelaksanaan|mtd:Metode Audit:s:Observasi;Wawancara;Telusur Dokumen;Simulasi'
    ),
    aud_til: _defSchema(
        'Instrumen Daftar Tilik Audit Internal',
        'unit:Klaster / Unit|krt:Kriteria / Standar SOP:ta|fkt:Fakta & Bukti Objektif Lapangan:ta|st:Kesesuaian:s:Sesuai;Tidak Sesuai;Observasi|cat:Catatan Auditor'
    ),
    aud_tem: _defSchema(
        'Temuan Audit, Rekomendasi Perbaikan & Verifikasi RTL',
        'unit:Klaster / Unit|tem:Uraian Temuan Ketidaksesuaian:ta|kat:Kategori:s:Mayor;Minor;Observasi|akr:Akar Penyebab:ta|rek:Rekomendasi Perbaikan:ta|rtl:RTL Auditee & Target Waktu:ta|pj:PJ Auditee|ver:Status Verifikasi:s:Closed (Tuntas);Open (Proses)'
    ),
    aud_rtm: _defSchema(
        'Tindak Lanjut Audit Internal pada Rapat Tinjauan Manajemen (RTM)',
        'ag:Agenda / Masukan Audit & Mutu:ta|anl:Analisis Pembahasan RTM:ta|kep:Keputusan & Rekomendasi Pimpinan:ta|pj:PJ|tgt:Batas Waktu|st:Status:s:Selesai;Proses'
    )
};

// ==========================================================================
// VARIABEL GLOBAL UI & UTILITAS UMUM
// ==========================================================================

var currentTabId = 'inm';
var currentSubtabId = 'umum';
var currentPaperSize = 'a4';
var currentFontFamily = 'arial';
var currentFontSize = 11;
var currentLineSpacing = '1.15';
var currentPreviewZoom = 'fit';
var customLogoDataUrl = '';
var totalRenderedPages = 1;
var lastFocusAnchor = '';
var sharedAiRefFiles = [];
var _uidSeq = 1;

function nextUid(prefix) { return (prefix || 'id') + '_' + (_uidSeq++); }
function $(id) { return document.getElementById(id); }

function getTodayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function getRoman(idx) { return ROMAN_NUMERALS[idx] || String(idx + 1); }

function toSmallRoman(num) {
    var val = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    var sym = ['m', 'cm', 'd', 'cd', 'c', 'xc', 'l', 'xl', 'x', 'ix', 'v', 'iv', 'i'];
    var n = Math.max(1, parseInt(num, 10) || 1);
    var out = '';
    for (var i = 0; i < val.length; i++) {
        while (n >= val[i]) { out += sym[i]; n -= val[i]; }
    }
    return out;
}

function normalizeOrientation(val) {
    return String(val || '').trim().toLowerCase() === 'landscape' ? 'landscape' : 'portrait';
}

function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function escapeHtmlWithBr(str) { return escapeHtml(str).replace(/\r?\n/g, '<br>'); }

function formatTanggalIndo(dateStr) {
    if (!dateStr) return '-';
    var parts = String(dateStr).split('-');
    if (parts.length !== 3) return escapeHtml(dateStr);
    var mIdx = parseInt(parts[1], 10) - 1;
    var dNum = parseInt(parts[2], 10);
    if (isNaN(mIdx) || mIdx < 0 || mIdx > 11 || isNaN(dNum)) return escapeHtml(dateStr);
    return dNum + ' ' + MONTH_FULL[mIdx] + ' ' + parts[0];
}

function formatRupiah(num) {
    var n = Math.round(Number(num) || 0);
    return (n < 0 ? '-' : '') + 'Rp ' + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatNumberID(num, dec) {
    var n = Number(num);
    if (isNaN(n)) return '0';
    if (dec !== undefined) return n.toFixed(dec).replace('.', ',');
    if (Math.floor(n) === n) return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return n.toFixed(1).replace('.', ',');
}

function clampNum(v, mn, mx) {
    var n = parseFloat(v);
    if (isNaN(n)) return mn;
    return Math.max(mn, Math.min(mx, n));
}

function clampScore(v) { return Math.round(clampNum(v, 1, 5)); }

function parseNumericVal(v) {
    return parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.')) || 0;
}

function normalizeBoolSlots(arr, len) {
    var out = [];
    for (var i = 0; i < len; i++) out.push(Array.isArray(arr) ? !!arr[i] : false);
    return out;
}

function encodeBoolMask(arr) {
    if (!Array.isArray(arr)) return '';
    return arr.map(function (b) { return b ? '1' : '0'; }).join('');
}

function decodeBoolMask(mask, targetLen) {
    var s = String(mask || '');
    var n = targetLen || s.length || 12;
    var out = [];
    for (var i = 0; i < n; i++) out.push(s.charAt(i) === '1');
    return out;
}

function getActiveDocObj() {
    return currentTabId === 'induk' ? state.induk : state.tabs[currentTabId];
}

function getSectionOrient(docObj, key, fallback) {
    return normalizeOrientation((docObj && docObj.orientasi && docObj.orientasi[key]) || fallback || 'portrait');
}

function getSubOrient(docObj, subKey, babKey, fallback) {
    return normalizeOrientation((docObj && docObj.orientasi && docObj.orientasi[subKey]) || getSectionOrient(docObj, babKey, fallback));
}

// ==========================================================================
// KALKULATOR TQM (USG/USGF, 5 WHYS, AKAR LENGKAP, NGT TIM, PIE 100%, CARL)
// ==========================================================================

function computeUsgScore(row, method, formula) {
    var u = clampScore(row.u), s = clampScore(row.s), g = clampScore(row.g), f = clampScore(row.f);
    var isUsgf = (method === 'usgf');
    if (formula === 'mul') return isUsgf ? (u * s * g * f) : (u * s * g);
    return isUsgf ? (u + s + g + f) : (u + s + g);
}

function getUsgRankedMeta(usgObj) {
    var rows = (usgObj && usgObj.rows) ? usgObj.rows : [];
    var items = rows.map(function (r, idx) {
        return { idx: idx, score: computeUsgScore(r, usgObj.method, usgObj.formula), u: clampScore(r.u), s: clampScore(r.s) };
    });
    items.sort(function (a, b) { return (b.score - a.score) || (b.u - a.u) || (b.s - a.s); });
    var rankByIdx = {}, scoreByIdx = {};
    items.forEach(function (it, i) { rankByIdx[it.idx] = i + 1; scoreByIdx[it.idx] = it.score; });
    return { rankByIdx: rankByIdx, scoreByIdx: scoreByIdx, topIdx: items.length > 0 ? items[0].idx : -1 };
}

function getBranchDeepestWhy(branch) {
    if (!branch) return { level: 0, text: '' };
    var levels = ['w5', 'w4', 'w3', 'w2', 'w1'];
    for (var i = 0; i < levels.length; i++) {
        var txt = String(branch[levels[i]] || '').trim();
        if (txt) return { level: 5 - i, text: txt };
    }
    return { level: 0, text: String(branch.faktor || '').trim() };
}

function getBranchWhyChain(branch) {
    var chain = [];
    if (!branch) return chain;
    for (var w = 1; w <= 5; w++) {
        var v = String(branch['w' + w] || '').trim();
        if (v) chain.push({ level: w, text: v });
    }
    return chain;
}

function getBranchBigBoneSummary(branch, method) {
    if (!branch) return '';
    var cat = (method === 'fishbone') ? (branch.kategori || 'Method') : (branch.faktor || branch.kategori || 'Faktor Utama');
    var w1 = String(branch.w1 || branch.faktor || '').trim();
    return cat + (w1 ? (' — ' + w1) : '');
}

function findBranchByKodeOrId(branches, branchId, kode) {
    var list = branches || [];
    var kUp = String(kode || '').trim().toUpperCase();
    for (var i = 0; i < list.length; i++) {
        if (branchId && list[i].id === branchId) return list[i];
        if (kUp && String(list[i].kode || '').trim().toUpperCase() === kUp) return list[i];
    }
    return null;
}

function assignAutoBranchCode(branches, method, kategori) {
    var prefix = method === 'fishbone' ? (FISHBONE_CODE_PREFIX[kategori] || 'FB') : (method === 'tree' ? 'PM' : 'RC');
    var maxNum = 0;
    (branches || []).forEach(function (b) {
        var cd = String(b.kode || '');
        if (cd.indexOf(prefix) === 0) {
            var n = parseInt(cd.slice(prefix.length), 10);
            if (!isNaN(n) && n > maxNum) maxNum = n;
        }
    });
    return prefix + (maxNum + 1);
}

// Menampilkan teks lengkap Akar Penyebab Dominan + (Kode), bukan singkatan kode saja
function getFullAkarDisplay(tabObj, kodeAkar, fallbackText) {
    var kd = String(kodeAkar || '').trim();
    var text = String(fallbackText || '').trim();
    if (!text && tabObj && kd) {
        var vRows = (tabObj.verifikasi && tabObj.verifikasi.rows) || [];
        var vf = vRows.find(function (v) { return String(v.kode || '').trim().toUpperCase() === kd.toUpperCase(); });
        if (vf && (vf.penyebabDiduga || '').trim()) text = vf.penyebabDiduga.trim();
        if (!text) {
            var br = findBranchByKodeOrId(tabObj.akar && tabObj.akar.branches, '', kd);
            if (br) text = getBranchDeepestWhy(br).text;
        }
    }
    if (text && kd) return text + ' (' + kd + ')';
    return text || kd || '-';
}

function computeNgtRanking(ngtObj, teamObj) {
    var rows = (ngtObj && Array.isArray(ngtObj.rows)) ? ngtObj.rows : [];
    var members = (teamObj && Array.isArray(teamObj.members)) ? teamObj.members : [];
    var voters = members.filter(function (m) { return m.ikutVoting !== false && (m.nama || '').trim(); });
    var n = rows.length;
    var pickCount = n > 0
        ? (ngtObj.pickMode === 'custom' ? Math.max(1, Math.min(n, parseInt(ngtObj.customCount, 10) || 1)) : Math.max(1, Math.ceil(n / 2)))
        : 0;

    var scored = rows.map(function (r, idx) {
        var tot = 0, map = r.scores || {};
        voters.forEach(function (v) { tot += (parseFloat(map[v.id]) || 0); });
        return { idx: idx, total: tot };
    });
    scored.sort(function (a, b) { return (b.total - a.total) || (a.idx - b.idx); });

    var totalByIdx = {}, rankByIdx = {}, selectedByIdx = {};
    scored.forEach(function (x, i) {
        totalByIdx[x.idx] = x.total;
        rankByIdx[x.idx] = i + 1;
        selectedByIdx[x.idx] = (i < pickCount);
    });
    return { voters: voters, pickCount: pickCount, totalByIdx: totalByIdx, rankByIdx: rankByIdx, selectedByIdx: selectedByIdx };
}

function getDominanProporsiData(verifRows) {
    var doms = (verifRows || []).filter(function (r) { return !!r.terbuktiDominan; });
    if (doms.length === 0) return { rawSum: 0, slices: [] };
    var rawSum = doms.reduce(function (a, r) { return a + Math.max(0, parseFloat(r.proporsi) || 0); }, 0);
    var slices = doms.map(function (r, idx) {
        var val = Math.max(0, parseFloat(r.proporsi) || 0);
        var pct = rawSum > 0 ? (val / rawSum) * 100 : (100 / doms.length);
        return {
            id: r.id, kode: r.kode || ('A' + (idx + 1)), kategori: r.kategori || '-',
            penyebab: r.penyebabDiduga || '-', rawVal: val, pct: Math.round(pct * 10) / 10
        };
    });
    return { rawSum: Math.round(rawSum * 10) / 10, slices: slices };
}

function computeCarlScore(row) {
    return clampScore(row.c) * clampScore(row.a) * clampScore(row.r) * clampScore(row.l);
}

function getCarlRankedMeta(solusiRows) {
    var items = (solusiRows || []).map(function (r, idx) { return { idx: idx, score: computeCarlScore(r), l: clampScore(r.l) }; });
    items.sort(function (a, b) { return (b.score - a.score) || (b.l - a.l); });
    var rankByIdx = {}, scoreByIdx = {};
    items.forEach(function (it, i) { rankByIdx[it.idx] = i + 1; scoreByIdx[it.idx] = it.score; });
    return { rankByIdx: rankByIdx, scoreByIdx: scoreByIdx };
}

function getSolusiCoverageSummary(verifRows, solusiRows) {
    var doms = (verifRows || []).filter(function (v) { return !!v.terbuktiDominan; });
    var sols = solusiRows || [];
    return doms.map(function (d, i) {
        var dCode = String(d.kode || '').trim().toUpperCase();
        var matched = sols.filter(function (s) {
            var sCode = String(s.kodeAkar || '').trim().toUpperCase();
            return (d.id && s.verifId && s.verifId === d.id) || (dCode && sCode && sCode === dCode);
        });
        var selCnt = matched.filter(function (s) { return !!s.terpilih; }).length;
        return {
            verifId: d.id, kode: d.kode || ('#' + (i + 1)), penyebab: d.penyebabDiduga || '',
            altCount: matched.length, selectedCount: selCnt, ok: (matched.length >= 2 && selCnt >= 1)
        };
    });
}

// ==========================================================================
// KALKULATOR KHUSUS MUTU (3H+1P, ICRA, IKP, HVA, HRA, MANRISK, FMEA, SKM, MONEV)
// ==========================================================================

function riskLevelLabel(sc) {
    if (sc >= 15) return 'Ekstrem';
    if (sc >= 10) return 'Tinggi';
    if (sc >= 5) return 'Sedang';
    return 'Rendah';
}

function getRiskBandClass(txt) {
    var s = String(txt || '').toLowerCase();
    if (/merah|ekstrem|sangat tinggi|kelas iv|mayor|\(d\)/.test(s)) return 'band-ext';
    if (/oranye|tinggi|kelas iii|\(c\)/.test(s)) return 'band-high';
    if (/kuning|sedang|kelas ii|minor|open|sebagian/.test(s)) return 'band-med';
    if (/biru/.test(s)) return 'band-blue';
    if (/hijau|rendah|kelas i|closed|selesai|terlaksana|sesuai|\(a\)|\(b\)/.test(s)) return 'band-low';
    return '';
}

function calcImppSelection(rows) {
    var arr = (rows || []).map(function (r, idx) {
        var tot = clampScore(r.hr) + clampScore(r.hv) + clampScore(r.hc) + clampScore(r.pp);
        return { idx: idx, tot: tot };
    });
    arr.sort(function (a, b) { return b.tot - a.tot; });
    arr.forEach(function (x, i) { rows[x.idx].skor = x.tot + ' (Rank #' + (i + 1) + ')'; });
}

function calcIcraKonstruksi(tipe, grp) {
    var gMap = { Rendah: 0, Sedang: 1, Tinggi: 2, 'Sangat Tinggi': 3 };
    var tMap = { A: 0, B: 1, C: 2, D: 3 };
    var mat = [['I', 'II', 'II', 'III'], ['I', 'II', 'III', 'IV'], ['I', 'II', 'III', 'IV'], ['II', 'III', 'III/IV', 'IV']];
    var gi = gMap[grp], ti = tMap[tipe];
    return (gi !== undefined && ti !== undefined) ? ('Kelas ' + mat[gi][ti]) : '-';
}

function calcIkpGrading(r) {
    if (!r.jns && !r.uraian) return '';
    if (r.jns === 'Sentinel') return 'Merah (RCA Wajib <=45 hr)';
    var sc = clampScore(r.p) * clampScore(r.d);
    if (sc >= 15 || clampScore(r.d) >= 5) return 'Merah (Skor ' + sc + ' — RCA)';
    if (sc >= 8) return 'Kuning (Skor ' + sc + ' — RCA)';
    if (sc >= 4) return 'Hijau (Skor ' + sc + ' — Inv. Sederhana)';
    return 'Biru (Skor ' + sc + ' — Inv. Sederhana)';
}

function calcHvaRow(r) {
    if (!r.kjd && !parseFloat(r.p)) return '';
    var p = clampNum(r.p, 0, 3);
    var sev = clampNum(r.hm, 0, 3) + clampNum(r.pr, 0, 3) + clampNum(r.bs, 0, 3) +
              clampNum(r.ks, 0, 3) + clampNum(r.in, 0, 3) + clampNum(r.ek, 0, 3);
    var pct = Math.round(((p / 3) * (sev / 18) * 100) * 10) / 10;
    var lv = pct >= 60 ? 'Sangat Tinggi' : (pct >= 40 ? 'Tinggi' : (pct >= 20 ? 'Sedang' : 'Rendah'));
    return formatNumberID(pct, 1) + '% (' + lv + ')';
}

function calcSkmSummary(rows) {
    var sumTer = 0, cnt = 0;
    (rows || []).forEach(function (r) {
        var n = parseFloat(r.nrr);
        if (!isNaN(n) && n > 0) {
            var ter = n * (1 / 9), ikm = n * 25;
            var mt = ikm >= 88.31 ? 'A (Sangat Baik)' : (ikm >= 76.61 ? 'B (Baik)' : (ikm >= 65 ? 'C (Kurang Baik)' : 'D (Tidak Baik)'));
            r.ter = formatNumberID(ter, 3);
            r.ikm = formatNumberID(ikm, 2);
            r.mutu = mt;
            sumTer += ter; cnt++;
        } else {
            r.ter = ''; r.ikm = ''; r.mutu = '';
        }
    });
    var totIkm = cnt ? sumTer * 25 : 0;
    var kat = !cnt ? '-' : (totIkm >= 88.31 ? 'A (Sangat Baik)' : (totIkm >= 76.61 ? 'B (Baik)' : (totIkm >= 65 ? 'C (Kurang Baik)' : 'D (Tidak Baik)')));
    return { cnt: cnt, sumTer: sumTer, ikm: totIkm, kat: kat };
}

function applySpecSchemaCalc(secKey, rows) {
    var sc = SPEC_SCHEMAS[secKey];
    if (!sc || !sc.calc || !Array.isArray(rows)) return;
    if (sc.calc === 'impp') return calcImppSelection(rows);
    if (sc.calc === 'skm') return calcSkmSummary(rows);
    rows.forEach(function (r) {
        if (sc.calc === 'icraP') {
            if (!r.risiko && !parseFloat(r.p)) { r.skor = ''; return; }
            var v = clampScore(r.p) * clampScore(r.d) * clampScore(r.s);
            r.skor = v + ' (' + (v >= 60 ? 'Sangat Tinggi' : (v >= 30 ? 'Tinggi' : (v >= 12 ? 'Sedang' : 'Rendah'))) + ')';
        } else if (sc.calc === 'icraK') {
            r.kelas = r.proyek ? calcIcraKonstruksi(r.tipe, r.grp) : '';
        } else if (sc.calc === 'ikp') {
            r.grd = calcIkpGrading(r);
        } else if (sc.calc === 'hva') {
            r.ris = calcHvaRow(r);
        } else if (sc.calc === 'hra') {
            if (!r.sbr && !r.unit) { r.lvl = ''; return; }
            var vh = clampScore(r.p) * clampScore(r.s);
            r.lvl = vh + ' (' + riskLevelLabel(vh) + ')';
        } else if (sc.calc === 'mr') {
            if (!r.ris) { r.grd = ''; return; }
            var vm = clampScore(r.p) * clampScore(r.d);
            r.grd = vm + ' (' + riskLevelLabel(vm) + ')';
        } else if (sc.calc === 'fmea') {
            if (!r.prs && !r.mod) { r.rpn = ''; r.rpn2 = ''; return; }
            r.rpn = String(clampNum(r.s, 1, 10) * clampNum(r.o, 1, 10) * clampNum(r.d, 1, 10));
            var s2 = parseFloat(r.s2), o2 = parseFloat(r.o2), d2 = parseFloat(r.d2);
            r.rpn2 = (!isNaN(s2) && !isNaN(o2) && !isNaN(d2) && s2 > 0) ? String(Math.round(s2 * o2 * d2)) : '';
        }
    });
}

function avgMonthSlice(arr, start, end) {
    var sum = 0, cnt = 0;
    for (var i = start; i < end; i++) {
        var v = parseFloat(arr[i]);
        if (!isNaN(v)) { sum += v; cnt++; }
    }
    return cnt ? Math.round((sum / cnt) * 10) / 10 : null;
}

function calcMonevTriwulan(row) {
    var m = Array.isArray(row && row.months) ? row.months : [];
    return {
        tw1: avgMonthSlice(m, 0, 3),
        tw2: avgMonthSlice(m, 3, 6),
        tw3: avgMonthSlice(m, 6, 9),
        tw4: avgMonthSlice(m, 9, 12),
        thn: avgMonthSlice(m, 0, 12)
    };
}

function fmtOptVal(v) { return v !== null && v !== undefined && v !== '' ? formatNumberID(v) : '-'; }

// ==========================================================================
// DERIVASI RELASIONAL BERANTAI: 5W+2H -> IMPLEMENTASI -> MONEV -> EVAL -> SDCA
// ==========================================================================

function buildDerivedImplementasiRows(plan5w2h, tabObj) {
    return (plan5w2h || []).map(function (p) {
        return {
            id: nextUid('imp'), planId: p.id, kodeAkar: p.kodeAkar || '',
            akarRef: p.akarRef || getFullAkarDisplay(tabObj, p.kodeAkar),
            what: p.what || '', why: p.why || '', when: p.when || '', where: p.where || '',
            who: p.who || '', how: p.how || '', frekuensi: 'Sesuai Jadwal',
            realisasiBiaya: parseFloat(p.estimasiBiaya) || 0, sumberDana: p.sumberDana || 'BLUD / Swadaya',
            hasilPelaksanaan: 'Telah dilaksanakan sesuai rencana 5W+2H dan terdokumentasi (UDNF).',
            capaianAngka: parseFloat(p.interTarget) || 100, capaianSatuan: p.interSatuan || '%',
            capaianUraian: p.intermediateTarget || 'Tercapai sesuai Intermediate Target'
        };
    });
}

function buildDerivedMonitoringChecklist(implRows) {
    return (implRows || []).map(function (im) {
        return {
            id: nextUid('chk'), implId: im.id, kodeAkar: im.kodeAkar || '', akarRef: im.akarRef || '',
            kegiatan: im.what || '',
            tepatWaktu: true, ketWaktu: 'Sesuai jadwal',
            tepatSasaran: true, ketSasaran: '100% sasaran terjangkau',
            tepatTempat: true, ketTempat: 'Sesuai lokasi ditetapkan',
            tepatMetode: true, ketMetode: 'Sesuai langkah SOP/5W+2H',
            hambatan: 'Tidak ada hambatan berarti'
        };
    });
}

function buildDerivedEvaluasiIntermediate(plan5w2h, implRows) {
    var byPlan = {}, byCode = {};
    (implRows || []).forEach(function (im) {
        if (im.planId) byPlan[im.planId] = im;
        if (im.kodeAkar) byCode[String(im.kodeAkar).toUpperCase()] = im;
    });
    return (plan5w2h || []).map(function (p) {
        var m = byPlan[p.id] || byCode[String(p.kodeAkar || '').toUpperCase()];
        var seb = parseFloat(p.interSebelum) || 0, tgt = parseFloat(p.interTarget) || 100;
        var ses = m ? (parseFloat(m.capaianAngka) || tgt) : tgt;
        return {
            id: nextUid('evi'), planId: p.id, kodeAkar: p.kodeAkar || '', akarRef: p.akarRef || '',
            namaAkar: p.intermediateTarget || p.akarRef || p.what || '',
            sebelum: seb, target: tgt, sesudah: ses, satuan: p.interSatuan || '%',
            tercapai: ses >= tgt, keterangan: m ? (m.capaianUraian || 'Tercapai') : 'Dievaluasi sesuai capaian lapangan'
        };
    });
}

function buildDerivedSdcaRows(implRows, evalObj) {
    var interMap = {};
    ((evalObj && evalObj.intermediate) || []).forEach(function (ev) {
        if (ev.kodeAkar) interMap[String(ev.kodeAkar).toUpperCase()] = ev;
    });
    var eligible = (implRows || []).filter(function (im) {
        var ev = interMap[String(im.kodeAkar || '').toUpperCase()];
        return !ev || ev.tercapai !== false;
    });
    if (!eligible.length) eligible = implRows || [];
    return eligible.map(function (im) {
        var cw = String(im.what || 'Kegiatan Perbaikan').trim();
        return {
            id: nextUid('sdca'), implId: im.id, kodeAkar: im.kodeAkar || '', akarRef: im.akarRef || '',
            rencanaBerhasil: cw, jenisDokumen: 'SK & SOP Baru', namaDokumen: 'SK dan SOP ' + cw,
            ringkasanStandar: im.how || 'Pelaksanaan baku berkala sesuai hasil perbaikan efektif.',
            pj: im.who || 'Ketua Tim Mutu / PJ Terkait', jadwalMonevSdca: 'Bulanan (Lokmin)', status: 'Ditetapkan'
        };
    });
}

// ==========================================================================
// RINGKASAN EKSEKUTIF OTOMATIS PER TAB (BERBEDA KONTEKS DI TIAP MODUL)
// ==========================================================================

function _findTopBy(arr, fn) {
    var best = null, bv = -1;
    (arr || []).forEach(function (x) { var v = fn(x); if (v > bv) { bv = v; best = x; } });
    return best;
}

function computeMonevStats(tabObj) {
    var rs = (tabObj && tabObj.monitoring && tabObj.monitoring.monthlyRows) || [];
    var sum = 0, cnt = 0, met = 0, lo = null, hi = null, twS = [0, 0, 0, 0], twC = [0, 0, 0, 0];
    rs.forEach(function (r) {
        var x = calcMonevTriwulan(r);
        ['tw1', 'tw2', 'tw3', 'tw4'].forEach(function (k, i) { if (x[k] !== null) { twS[i] += x[k]; twC[i]++; } });
        if (x.thn !== null) {
            sum += x.thn; cnt++;
            if (x.thn >= (parseFloat(r.target) || 0)) met++;
            if (!lo || x.thn < lo.v) lo = { n: r.nama, v: x.thn };
            if (!hi || x.thn > hi.v) hi = { n: r.nama, v: x.thn };
        }
    });
    return {
        total: rs.length, measured: cnt, met: met,
        avg: cnt ? formatNumberID(sum / cnt, 1) : '-',
        lo: lo, hi: hi,
        tw: twS.map(function (s, i) { return twC[i] ? formatNumberID(s / twC[i], 1) : '-'; })
    };
}

function buildAutoExecSummaryData(tabId) {
    var t = getTabDef(tabId), c = state.cfg;
    if (tabId === 'induk') {
        var mods = MUTU_TABS.filter(function (x) { return !x.isInduk; });
        var filled = mods.filter(function (x) { return isTabFilled(x.id); }).length;
        var mvSum = 0, mvCnt = 0, p5Tot = 0, sdcaTot = 0;
        mods.forEach(function (x) {
            var td = state.tabs[x.id];
            p5Tot += (td.plan5w2h || []).length;
            sdcaTot += ((td.standarBaru && td.standarBaru.rows) || []).length;
            ((td.monitoring && td.monitoring.monthlyRows) || []).forEach(function (r) {
                var tw = calcMonevTriwulan(r);
                if (tw.thn !== null) { mvSum += tw.thn; mvCnt++; }
            });
        });
        var skmS = calcSkmSummary((state.tabs.skm && state.tabs.skm.specs.skm_9) || []);
        var auT = (state.tabs.audit && state.tabs.audit.specs.aud_tem) || [];
        var auCl = auT.filter(function (x) { return /closed/i.test(x.ver || ''); }).length;
        var rowsI = [
            ['Kelengkapan 14 Modul Mutu', filled + ' / 14 Modul Terisi (INM, IMPP, IMPEL 5 Klaster ILP, PPI, KP, MFK, K3, ManRisk, SKM & Audit)'],
            ['Rata-rata Capaian Indikator', (mvCnt ? formatNumberID(mvSum / mvCnt, 1) + '%' : '-') + ' dari ' + mvCnt + ' indikator terukur lintas klaster ILP'],
            ['Risiko, HVA, HRA, ICRA & IKP', (state.tabs.manrisk.specs.mr_reg || []).length + ' Profil Risiko | ' + (state.tabs.manrisk.specs.mr_fmea || []).length + ' FMEA | ' + (state.tabs.mfk.specs.mfk_hva || []).length + ' HVA | ' + (state.tabs.k3.specs.k3_hra || []).length + ' HRA | ' + (state.tabs.kp.specs.kp_ikp || []).length + ' IKP'],
            ['Kepuasan Masyarakat (SKM)', 'Nilai IKM: ' + formatNumberID(skmS.ikm, 2) + ' — Kategori Mutu ' + skmS.kat + ' (' + (state.tabs.skm.specs.keluhan || []).length + ' Keluhan ditangani)'],
            ['Audit Internal & Standar SDCA', 'Temuan Audit Closed: ' + auCl + '/' + auT.length + ' | Total ' + p5Tot + ' Rencana 5W+2H & ' + sdcaTot + ' SK/SOP Standar Baru (SDCA)']
        ];
        return {
            rows: rowsI,
            autoText: 'Laporan Mutu Keseluruhan ' + c.puskesmas + ' Tahun ' + c.tahun + ' mengonsolidasikan ' + rowsI[0][1] + '. ' + rowsI[1][1] + ', dengan ' + rowsI[3][1] + ', serta ' + rowsI[4][1] + '.'
        };
    }

    var d = state.tabs[tabId], mv = computeMonevStats(d), uMeta = getUsgRankedMeta(d.usg);
    var topProb = uMeta.topIdx >= 0 ? d.usg.rows[uMeta.topIdx].masalah : (d.perumusan.rumusanMasalah || '-');
    var tema = d.perumusan.temaPerbaikan || '-';
    var eg = (d.evaluasi && d.evaluasi.initialGoal) || {};
    var evalStr = (eg.sebelum || eg.sesudah)
        ? (formatNumberID(eg.sebelum) + (eg.satuan || '') + ' → ' + formatNumberID(eg.sesudah) + (eg.satuan || '') + ' (Target ' + formatNumberID(eg.target) + (eg.satuan || '') + ')')
        : '-';
    var trStr = 'TW I: ' + mv.tw[0] + ' | TW II: ' + mv.tw[1] + ' | TW III: ' + mv.tw[2] + ' | TW IV: ' + mv.tw[3] + ' (Tahunan: ' + mv.avg + ')';
    var sdcaCnt = (d.standarBaru && d.standarBaru.rows) ? d.standarBaru.rows.length : 0;
    var p5Cnt = (d.plan5w2h || []).length;
    var rows = [];

    if (tabId === 'inm') {
        rows = [
            ['Cakupan 6 INM Mandatori', mv.total + ' Indikator (' + mv.met + '/' + mv.measured + ' mencapai target tahunan PMK 30/2022)'],
            ['Tren Capaian TW I–IV', trStr],
            ['Tertinggi & Terendah', (mv.hi ? mv.hi.n + ' (' + formatNumberID(mv.hi.v) + '%)' : '-') + ' / ' + (mv.lo ? mv.lo.n + ' (' + formatNumberID(mv.lo.v) + '%)' : '-')],
            ['Prioritas #1 & Tema TQM', topProb + ' | Tema: ' + tema],
            ['Evaluasi & Standar SDCA', evalStr + ' | ' + p5Cnt + ' Rencana 5W+2H & ' + sdcaCnt + ' SK/SOP Standar Baru']
        ];
    } else if (tabId === 'impp') {
        var sel = d.specs.impp_sel || [];
        var win = sel.find(function (x) { return x.sepakat; }) || _findTopBy(sel, function (x) { return parseNumericVal(x.skor); });
        rows = [
            ['Seleksi 3H + 1P IMPP', sel.length + ' kandidat dinilai | Terpilih: ' + (win ? win.kandidat + ' [' + win.skor + ']' : '-')],
            ['Tren Capaian IMPP TW I–IV', trStr],
            ['Prioritas #1 & Tema TQM', topProb + ' | Tema: ' + tema],
            ['Evaluasi & Standar SDCA', evalStr + ' | ' + p5Cnt + ' Rencana 5W+2H & ' + sdcaCnt + ' SK/SOP Standar Baru']
        ];
    } else if (tabId.indexOf('impel_') === 0) {
        var ilp = d.specs.impel_ilp || [];
        var subs = ilp.map(function (x) { return x.sub; }).filter(Boolean).join(', ') || '-';
        rows = [
            ['Klaster ILP & PJ Mutu', t.nama + ' | PJ: ' + (d.pj || t.pj)],
            ['Sub-Klaster / Program', ilp.length + ' Sub-Klaster: ' + subs],
            ['Tren Capaian IMPEL TW I–IV', trStr],
            ['Prioritas & Tema Perbaikan', topProb + ' | Tema: ' + tema],
            ['Evaluasi & Standar SDCA', evalStr + ' | ' + p5Cnt + ' Plan 5W+2H & ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    } else if (tabId === 'ppi') {
        var ip = d.specs.icra_prg || [], ik = d.specs.icra_kon || [], io = d.specs.icra_out || [];
        var tp = _findTopBy(ip, function (x) { return parseNumericVal(x.skor); });
        rows = [
            ['Indikator Mutu PPI FKTP', (d.specs.ppi_ind || []).length + ' elemen (Kewaspadaan Standar, Isolasi, Bundles HAIs & Audit PPI)'],
            ['Rekap Analisis ICRA', 'Program: ' + ip.length + (tp ? ' (Tertinggi: ' + tp.risiko + ' [' + tp.skor + '])' : '') + ' | Konstruksi: ' + ik.length + ' | Outbreak: ' + io.length],
            ['Tren Capaian PPI TW I–IV', trStr],
            ['Tema Perbaikan & SDCA', tema + ' | Evaluasi: ' + evalStr + ' | ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    } else if (tabId === 'kp') {
        var st = d.specs.kp_std || [], skp = d.specs.kp_skp || [], bd = d.specs.kp_bud || [], ikp = d.specs.kp_ikp || [];
        var okS = st.filter(function (x) { return x.st === 'Terlaksana'; }).length;
        var aSkp = skp.length ? formatNumberID(skp.reduce(function (a, x) { return a + parseNumericVal(x.cap); }, 0) / skp.length, 1) + '%' : '-';
        var aBud = bd.length ? formatNumberID(bd.reduce(function (a, x) { return a + parseNumericVal(x.pos); }, 0) / bd.length, 1) + '%' : '-';
        rows = [
            ['7 Standar, 7 Langkah & 6 SKP', okS + '/' + st.length + ' kelompok terlaksana | Rata-rata 6 SKP: ' + aSkp],
            ['Budaya KP & Register IKP', 'Respon Positif Budaya KP: ' + aBud + ' | Total IKP: ' + ikp.length + ' kasus (' + (ikp.map(function (x) { return x.jns; }).join(', ') || 'Nihil') + ')'],
            ['Tren Capaian KP TW I–IV', trStr],
            ['Tema Perbaikan & SDCA', tema + ' | Evaluasi: ' + evalStr + ' | ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    } else if (tabId === 'mfk') {
        var hv = d.specs.mfk_hva || [], th = _findTopBy(hv, function (x) { return parseNumericVal(x.ris); });
        rows = [
            ['Analisis HVA (Kaiser)', hv.length + ' potensi bahaya lintas 4 dimensi (Alam, Teknologi, Manusia, Hazmat)'],
            ['Ancaman Risiko Tertinggi', th ? (th.kjd + ' [' + th.kat + '] — ' + th.ris) : '-'],
            ['Tren Kesiapan MFK TW I–IV', trStr],
            ['Mitigasi & Standar SDCA', tema + ' | Evaluasi: ' + evalStr + ' | ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    } else if (tabId === 'k3') {
        var hr = d.specs.k3_hra || [], tk = _findTopBy(hr, function (x) { return parseNumericVal(x.lvl); });
        var hiK = hr.filter(function (x) { return /tinggi|ekstrem/i.test(x.lvl || ''); }).length;
        rows = [
            ['Analisis HRA K3 Puskesmas', hr.length + ' identifikasi bahaya (5 kategori) | Risiko Tinggi/Ekstrem: ' + hiK + ' item'],
            ['Bahaya Prioritas Utama', tk ? (tk.sbr + ' (' + tk.unit + ') — ' + tk.lvl + ' [' + tk.hrk + ']') : '-'],
            ['Tren Kepatuhan K3 TW I–IV', trStr],
            ['Pengendalian & Standar SDCA', tema + ' | Evaluasi: ' + evalStr + ' | ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    } else if (tabId === 'manrisk') {
        var mr = d.specs.mr_reg || [], fm = d.specs.mr_fmea || [];
        var hiM = mr.filter(function (x) { return /tinggi|ekstrem/i.test(x.grd || ''); }).length;
        var tf = _findTopBy(fm, function (x) { return parseNumericVal(x.rpn); });
        rows = [
            ['Profil Risiko Lintas ILP', mr.length + ' risiko teridentifikasi | Derajat Tinggi/Ekstrem: ' + hiM + ' risiko'],
            ['Analisis FMEA (RPN)', fm.length + ' proses kritis | RPN Tertinggi: ' + (tf ? tf.prs + ' (' + tf.rpn + ' → ' + (tf.rpn2 || '-') + ')' : '-')],
            ['Realisasi Mitigasi TW I–IV', trStr],
            ['Fokus Perbaikan & SDCA', tema + ' | Evaluasi: ' + evalStr + ' | ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    } else if (tabId === 'skm') {
        var kl = d.specs.keluhan || [], sl = kl.filter(function (x) { return x.st === 'Selesai'; }).length;
        var sm = calcSkmSummary(d.specs.skm_9 || []);
        var loU = null;
        (d.specs.skm_9 || []).forEach(function (x) { var v = parseNumericVal(x.ikm); if (v > 0 && (!loU || v < loU.v)) loU = { n: x.kd + ' ' + x.uns, v: v }; });
        rows = [
            ['Manajemen Keluhan Pelanggan', kl.length + ' pengaduan tercatat | Terselesaikan: ' + sl + '/' + kl.length],
            ['Survei SKM (9 Unsur)', 'Nilai IKM: ' + formatNumberID(sm.ikm, 2) + ' — Mutu ' + sm.kat + (loU ? ' | Unsur Terendah: ' + loU.n + ' (' + formatNumberID(loU.v, 1) + ')' : '')],
            ['Tren IKM TW I–IV', trStr],
            ['Perbaikan & Standar SDCA', tema + ' | Evaluasi: ' + evalStr + ' | ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    } else {
        var rn = d.specs.aud_rnc || [], tl = d.specs.aud_til || [], tm = d.specs.aud_tem || [], rt = d.specs.aud_rtm || [];
        var cl = tm.filter(function (x) { return /closed/i.test(x.ver || ''); }).length;
        var my = tm.filter(function (x) { return x.kat === 'Mayor'; }).length;
        rows = [
            ['Rencana & Daftar Tilik Audit', rn.length + ' klaster/unit diaudit | ' + tl.length + ' kriteria daftar tilik diperiksa'],
            ['Temuan Audit & Tindak Lanjut', tm.length + ' temuan (' + my + ' Mayor) | Closed: ' + cl + '/' + tm.length + ' | Agenda RTM: ' + rt.length],
            ['Ketepatan RTL TW I–IV', trStr],
            ['Perbaikan & Standar SDCA', tema + ' | Evaluasi: ' + evalStr + ' | ' + sdcaCnt + ' SK/SOP SDCA']
        ];
    }

    var autoText = 'Ringkasan otomatis ' + t.nama + ' ' + c.puskesmas + ' Tahun ' + c.tahun + ': ' + rows[0][1] +
        '. Fokus perbaikan prioritas adalah ' + tema + ' dengan tren capaian tahunan ' + mv.avg +
        ' (Evaluasi: ' + evalStr + ') serta pembakuan ' + sdcaCnt + ' dokumen SK/SOP Standar Baru (SDCA).';
    return { rows: rows, autoText: autoText };
}

// ==========================================================================
// PEMBENTUK STATE DEFAULT, CEK TERISI, & HAPUS TULISAN TANPA MERUSAK STRUKTUR
// ==========================================================================

function createDefaultPqcdsmeItems() {
    return PQCDSME_DEFS.map(function (def) {
        return { kode: def.kode, relevansi: 'Terkait Langsung', kondisiSaatIni: '', targetKontribusi: '' };
    });
}

function createDefaultTimelineRows(pjName) {
    var babs = [
        ['Bab I', 'Pendahuluan & Pengumpulan Data Dasar'],
        ['Bab II', 'Instrumen Khusus, Identifikasi & Prioritas Masalah'],
        ['Bab III', 'Tema, PQCDSME, Akar 5 Whys & Verifikasi Dominan'],
        ['Bab IV', 'Solusi CARL, Rencana 5W+2H & Initial Goal'],
        ['Bab V', 'Implementasi Perbaikan (Do)'],
        ['Bab VI', 'Monitoring Bulanan & Triwulanan (Check)'],
        ['Bab VII', 'Evaluasi Tahunan (Pareto & Analisis Dampak)'],
        ['Bab VIII', 'Penetapan Standar Baru (SDCA) & Prototype']
    ];
    return babs.map(function (b) {
        return {
            bab: b[0], tahapan: b[1], pj: pjName || '',
            planSlots: new Array(12).fill(false), actualSlots: new Array(12).fill(false),
            status: 'Tepat Waktu', catatan: '', catatanRealisasi: ''
        };
    });
}

function createEmptyTabState(tDef) {
    var specs = {};
    (tDef.secs || []).forEach(function (k) { specs[k] = []; });
    return {
        id: tDef.id,
        judul: 'PROGRAM PENYUSUNAN & MONITORING EVALUASI ' + tDef.nama.toUpperCase(),
        subjudul: tDef.reg,
        pj: tDef.pj || '',
        penyusun: tDef.pj || '',
        tanggal: getTodayISO(),
        executionMode: 'individu',
        team: { namaTim: '', members: [] },
        ringkasanNarasi: '',
        opts: {
            showCover: true, showKop: true, showPengesahan: true, showDaftarIsi: true,
            showRingkasan: true, showTtdAkhir: true, showTtdDinkes: false, showFooter: true
        },
        approvals: { tema: true, akar: true, planning: true, evaluasi: true, sdca: true },
        orientasi: {
            bab1: 'portrait', bab2: 'landscape', bab3: 'landscape', bab4: 'landscape',
            bab5: 'landscape', bab6: 'landscape', bab7: 'landscape', bab8: 'landscape',
            bab9: 'portrait', prototype: 'landscape', timeline: 'landscape', meetings: 'landscape'
        },
        pendahuluan: { latarBelakang: '', tujuan: '', manfaat: '', dasarHukum: '' },
        specs: specs,
        potensial: [],
        identifikasi: [],
        usg: { method: 'usgf', formula: 'sum', rows: [] },
        perumusan: { usgTopId: '', rumusanMasalah: '', temaPerbaikan: '', judulPerbaikan: '' },
        pqcdsme: { show: true, ringkasan: '', items: createDefaultPqcdsmeItems() },
        timeline: { showPlan: true, showRealisasi: true, periodLabels: MONTH_SHORT.slice(), ringkasanRealisasi: '', rows: createDefaultTimelineRows(tDef.pj) },
        akar: { method: 'fishbone', head: '', treeDampak: '', branches: [] },
        ngt: { enabled: false, pickMode: 'half_n', customCount: 3, rows: [], catatan: '' },
        verifikasi: { needTest: true, method: 'lapangan', rows: [], kesimpulan: '' },
        solusi: [],
        plan5w2h: [],
        initialGoal: { labelIndikator: '', baselineNum: 0, targetNum: 100, unit: '%', smart: { s: '', m: '', a: '', r: '', t: '' }, smartNarasi: '' },
        implementasi: { ringkasan: '', rows: [] },
        monitoring: {
            monthlyRows: [], checklist: [],
            showChart: true, chartType: 'control', chartTitle: '', chartUnit: '%',
            kesimpulan: '', rtl: ''
        },
        evaluasi: {
            intermediate: [],
            initialGoal: { uraian: '', sebelum: 0, target: 100, sesudah: 0, satuan: '%', tercapai: true },
            statusBerhasil: true, hambatanKategori: [], hambatanDetail: '', rencanaPerbaikanUlang: '',
            kesimpulan: '', dampakPositif: '', peluangPengembangan: '', dampakNegatif: '', upayaMitigasi: ''
        },
        standarBaru: { pernyataan: '', rows: [] },
        prototype: { show: true, judul: '', inputKondisi: [], langkahInovasi: [], outputMutu: [], outcomeDampak: [], narasi: '' },
        teamMeetings: { show: true, catatan: '', rows: [] },
        penutup: '',
        lampirans: []
    };
}

function createEmptyIndukState() {
    return {
        judul: 'LAPORAN PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS',
        subjudul: 'Kompilasi Terpadu 14 Modul: INM, IMPP, IMPEL 5 Klaster ILP, PPI/ICRA, KP, MFK/HVA, K3/HRA, ManRisk/FMEA, SKM & Audit Internal',
        tanggal: getTodayISO(),
        penyusun: 'Tim Mutu & Tim Audit Internal UPTD Puskesmas Jambesari',
        ringkasanNarasi: '',
        opts: {
            showCover: true, showKop: true, showPengesahan: true, showDaftarIsi: true,
            showRingkasan: true, showTtdAkhir: true, showTtdDinkes: false, showFooter: true
        },
        orientasi: { i1: 'landscape', i2: 'landscape', i3: 'portrait', i4: 'landscape', i5: 'portrait' },
        analisisIlp: '',
        evaluasiTahunan: '',
        rekomendasiRtl: '',
        penutup: '',
        lampirans: []
    };
}

function createInitialState() {
    var tabs = {};
    MUTU_TABS.forEach(function (t) { if (!t.isInduk) tabs[t.id] = createEmptyTabState(t); });
    return {
        cfg: {
            pemda: 'PEMERINTAH KABUPATEN BONDOWOSO',
            dinas: 'DINAS KESEHATAN',
            puskesmas: 'UPTD PUSKESMAS JAMBESARI',
            alamat1: 'Jl. Raya Jambesari, Kec. Jambesari Darussholah, Kabupaten Bondowoso 68263',
            alamat2: 'Email: puskesmasjambesari@gmail.com | Laman: puskesmasjambesari.github.io',
            kota: 'Bondowoso',
            tahun: '2027',
            tahunData: '2026',
            pimpinanJabatan: 'Kepala Puskesmas',
            kaPuskesmas: 'drg. Noeri Rustianti',
            nipKa: '19761018 200604 2 015',
            pjJabatan: 'Ketua Tim Mutu Puskesmas',
            pjNama: 'Anwar Hidayat, Amd.Kep',
            pjNip: '19811230 200312 1 002',
            kaDinkes: '',
            nipKaDinkes: ''
        },
        tabs: tabs,
        induk: createEmptyIndukState()
    };
}

function isTabFilled(tabId) {
    var d = state && state.tabs && state.tabs[tabId];
    if (!d) return false;
    var hasSpec = Object.keys(d.specs || {}).some(function (k) {
        return (d.specs[k] || []).some(function (r) {
            return Object.keys(r).some(function (fk) {
                return fk !== 'id' && typeof r[fk] === 'string' && r[fk].trim() !== '';
            });
        });
    });
    return hasSpec || !!(d.pendahuluan && (d.pendahuluan.latarBelakang || '').trim()) ||
        (d.plan5w2h || []).some(function (p) { return (p.what || '').trim() !== ''; });
}

// Hapus seluruh tulisan saja — kerangka baris tabel & template grafik/diagram tetap dipertahankan
function _clearObjTextOnly(obj, preserveKeys) {
    if (!obj || typeof obj !== 'object') return;
    preserveKeys = preserveKeys || {};
    Object.keys(obj).forEach(function (k) {
        if (preserveKeys[k]) return;
        var v = obj[k];
        if (Array.isArray(v)) {
            obj[k] = v.map(function (x) { return typeof x === 'boolean' ? false : (typeof x === 'number' ? 0 : ''); });
        } else if (typeof v === 'boolean') {
            obj[k] = false;
        } else if (typeof v === 'number') {
            obj[k] = 0;
        } else if (typeof v === 'string') {
            obj[k] = '';
        }
    });
}

function clearTabTextPreserveStructure(tabId) {
    if (tabId === 'induk') {
        var ind = state.induk;
        ind.ringkasanNarasi = ''; ind.analisisIlp = ''; ind.evaluasiTahunan = '';
        ind.rekomendasiRtl = ''; ind.penutup = '';
        (ind.lampirans || []).forEach(function (lp) {
            lp.intro = ''; lp.outro = '';
            (lp.tables || []).forEach(function (tb) { tb.rows = (tb.rows || []).map(function (r) { return r.map(function () { return ''; }); }); });
        });
        return;
    }
    var d = state.tabs[tabId];
    if (!d) return;
    d.ringkasanNarasi = '';
    d.pendahuluan = { latarBelakang: '', tujuan: '', manfaat: '', dasarHukum: '' };
    Object.keys(d.specs || {}).forEach(function (k) {
        (d.specs[k] || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kd: 1 }); });
    });
    (d.potensial || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
    (d.identifikasi || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
    (d.usg.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
    d.perumusan = { usgTopId: '', rumusanMasalah: '', temaPerbaikan: '', judulPerbaikan: '' };
    d.pqcdsme.ringkasan = '';
    (d.pqcdsme.items || []).forEach(function (it) { it.kondisiSaatIni = ''; it.targetKontribusi = ''; });
    d.timeline.ringkasanRealisasi = '';
    (d.timeline.rows || []).forEach(function (r) {
        r.planSlots = r.planSlots.map(function () { return false; });
        r.actualSlots = r.actualSlots.map(function () { return false; });
        r.catatan = ''; r.catatanRealisasi = '';
    });
    d.akar.head = ''; d.akar.treeDampak = '';
    (d.akar.branches || []).forEach(function (b) { _clearObjTextOnly(b, { id: 1, kode: 1, kategori: 1 }); });
    d.ngt.catatan = '';
    (d.ngt.rows || []).forEach(function (r) { r.penyebab = ''; r.scores = {}; });
    d.verifikasi.kesimpulan = '';
    (d.verifikasi.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, branchId: 1, kode: 1, kategori: 1 }); });
    (d.solusi || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, verifId: 1, kodeAkar: 1 }); });
    (d.plan5w2h || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, solusiId: 1, kodeAkar: 1 }); });
    d.initialGoal = { labelIndikator: '', baselineNum: 0, targetNum: 0, unit: '%', smart: { s: '', m: '', a: '', r: '', t: '' }, smartNarasi: '' };
    d.implementasi.ringkasan = '';
    (d.implementasi.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, planId: 1, kodeAkar: 1 }); });
    (d.monitoring.monthlyRows || []).forEach(function (r) { r.nama = ''; r.target = 0; r.months = new Array(12).fill(''); });
    (d.monitoring.checklist || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, implId: 1, kodeAkar: 1 }); });
    d.monitoring.kesimpulan = ''; d.monitoring.rtl = '';
    (d.evaluasi.intermediate || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, planId: 1, kodeAkar: 1 }); });
    d.evaluasi.initialGoal = { uraian: '', sebelum: 0, target: 0, sesudah: 0, satuan: '%', tercapai: true };
    d.evaluasi.hambatanKategori = []; d.evaluasi.hambatanDetail = ''; d.evaluasi.rencanaPerbaikanUlang = '';
    d.evaluasi.kesimpulan = ''; d.evaluasi.dampakPositif = ''; d.evaluasi.peluangPengembangan = '';
    d.evaluasi.dampakNegatif = ''; d.evaluasi.upayaMitigasi = '';
    d.standarBaru.pernyataan = '';
    (d.standarBaru.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, implId: 1, kodeAkar: 1 }); });
    d.prototype.judul = ''; d.prototype.inputKondisi = []; d.prototype.outputMutu = []; d.prototype.outcomeDampak = []; d.prototype.narasi = '';
    (d.prototype.langkahInovasi || []).forEach(function (st) { st.judul = ''; st.uraian = ''; });
    d.teamMeetings.catatan = '';
    (d.teamMeetings.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, pertemuanKe: 1 }); });
    d.penutup = '';
    (d.lampirans || []).forEach(function (lp) {
        lp.intro = ''; lp.outro = '';
        (lp.tables || []).forEach(function (tb) { tb.rows = (tb.rows || []).map(function (r) { return r.map(function () { return ''; }); }); });
    });
}

function clearAllTextPreserveStructure() {
    MUTU_TABS.forEach(function (t) { clearTabTextPreserveStructure(t.id); });
}

var state = createInitialState();
