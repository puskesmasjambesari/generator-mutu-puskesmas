// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 1/8 JS: js/mutu-core.js
// Berisi: 13 Tab Tim Mutu (12 Tim + Induk Ketua Mutu), 2 Sumber Masalah,
//         Skema Mandatori & Laporan Rutin Tiap Tim, Evaluasi TW I–IV,
//         Agregator Otomatis 6 INM & Auto-Pull Audit Internal Berbasis SOP,
//         Default Portrait & Kontrol Sambung/Pisah Halaman per Sub-Bab/Tabel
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
    'Kepala Puskesmas', 'Direktur Rumah Sakit', 'Pimpinan', 'Atasan', 'Kepala Klinik', 'Kepala Bidang'
];

var KLASTER_ILP = [
    'Klaster 1: Manajemen',
    'Klaster 2: Ibu, Anak & Remaja',
    'Klaster 3: Usia Dewasa & Lansia',
    'Klaster 4: Penanggulangan Penyakit Menular & Kesling',
    'Lintas Klaster (IGD, Rawat Inap, Farmasi & Lab)'
];

var SUMBER_MASALAH_OPTS = [
    'Laporan Capaian Mutu / INM / IMPEL',
    'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)',
    'Audit Internal & Tindak Lanjut RTM',
    'Keluhan / Pengaduan Pelanggan',
    'PKP / SPM / Lokmin Bulanan',
    'Regulasi / Kebijakan Baru'
];

var FISHBONE_CATS = ['Man', 'Method', 'Material', 'Machine', 'Money', 'Environment'];
var FISHBONE_CODE_PREFIX = { Man: 'MN', Method: 'MT', Material: 'MR', Machine: 'MC', Money: 'MY', Environment: 'EN' };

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

// 6 INM MANDATORI PMK 30/2022 TERPETA KE TIM PEMILIK MASING-MASING
var INM_OWNER_MAP = [
    { code: 'INM1', tabId: 'ppi',      nama: 'Kepatuhan Kebersihan Tangan (5 Momen WHO)', target: 85,    unit: '%', sop: 'SOP Kebersihan Tangan 5 Momen & 6 Langkah WHO' },
    { code: 'INM2', tabId: 'ppi',      nama: 'Kepatuhan Penggunaan APD',                  target: 100,   unit: '%', sop: 'SOP Penggunaan Alat Pelindung Diri (APD) Sesuai Indikasi' },
    { code: 'INM3', tabId: 'kp',       nama: 'Kepatuhan Identifikasi Pasien',             target: 100,   unit: '%', sop: 'SOP Identifikasi Pasien Menggunakan 2 Identitas Aktif' },
    { code: 'INM4', tabId: 'klaster4', nama: 'Keberhasilan Pengobatan Pasien TB SO',      target: 90,    unit: '%', sop: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO' },
    { code: 'INM5', tabId: 'klaster2', nama: 'Pelayanan ANC Ibu Hamil Sesuai Standar',    target: 100,   unit: '%', sop: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6' },
    { code: 'INM6', tabId: 'skm',      nama: 'Kepuasan Pasien / Masyarakat (SKM)',        target: 76.61, unit: '',  sop: 'SOP Pelaksanaan Survei Kepuasan Masyarakat (SKM) 9 Unsur' }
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
    ['U1', 'Persyaratan'], ['U2', 'Sistem, Mekanisme & Prosedur'], ['U3', 'Waktu Penyelesaian'],
    ['U4', 'Biaya / Tarif'], ['U5', 'Produk Spesifikasi Jenis Pelayanan'], ['U6', 'Kompetensi Pelaksana'],
    ['U7', 'Perilaku Pelaksana'], ['U8', 'Penanganan Pengaduan, Saran & Masukan'], ['U9', 'Sarana & Prasarana']
];

// ==========================================================================
// DEFINISI 13 TAB: 12 TIM PELAKSANA + TAB 13 LAPORAN INDUK KETUA TIM MUTU
// - Sumber Masalah: (1) Temuan/Gap Laporan & (2) Mandatori Tiap Tim
// - INM melekat di Tim pemilik (K2, K4, PPI, KP, SKM); kumulatif di Induk
// - IMPP ditetapkan & dikelola di Tab 13 Laporan Induk Ketua Tim Mutu
// ==========================================================================

var MUTU_TABS = [
    { id: 'klaster1', no: 1,  short: 'Klaster 1',   nama: 'Tim Mutu Klaster 1 (Manajemen)',                  reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                 pj: 'PJ Mutu Klaster 1 (Manajemen)',       inmCodes: [],               mandSecs: ['impel_ilp'],                                  rutinSecs: ['rutin_klaster'] },
    { id: 'klaster2', no: 2,  short: 'Klaster 2',   nama: 'Tim Mutu Klaster 2 (Ibu, Anak & Remaja)',         reg: 'Permenkes 19/2024 (ILP) & Permenkes 30/2022 (INM ANC)',   pj: 'PJ Mutu Klaster 2 (Ibu/Anak/Remaja)', inmCodes: ['INM5'],         mandSecs: ['impel_ilp', 'inm_tim'],                       rutinSecs: ['rutin_klaster'] },
    { id: 'klaster3', no: 3,  short: 'Klaster 3',   nama: 'Tim Mutu Klaster 3 (Usia Dewasa & Lansia)',       reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                 pj: 'PJ Mutu Klaster 3 (Dewasa/Lansia)',   inmCodes: [],               mandSecs: ['impel_ilp'],                                  rutinSecs: ['rutin_klaster'] },
    { id: 'klaster4', no: 4,  short: 'Klaster 4',   nama: 'Tim Mutu Klaster 4 (P2M & Kesling)',              reg: 'Permenkes 19/2024 (ILP) & Permenkes 30/2022 (INM TB SO)', pj: 'PJ Mutu Klaster 4 (P2M & Kesling)',   inmCodes: ['INM4'],         mandSecs: ['impel_ilp', 'inm_tim'],                       rutinSecs: ['rutin_klaster'] },
    { id: 'lintas',   no: 5,  short: 'Lintas Kl.',  nama: 'Tim Mutu Lintas Klaster (IGD/Ranap/Farmasi/Lab)', reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                 pj: 'PJ Mutu Lintas Klaster',              inmCodes: [],               mandSecs: ['impel_ilp'],                                  rutinSecs: ['rutin_klaster'] },
    { id: 'ppi',      no: 6,  short: 'Tim PPI',     nama: 'Tim PPI (3 ICRA, INM Hand Hygiene/APD & HAIs)',   reg: 'Permenkes 27/2017 (PPI) & Permenkes 30/2022 (INM)',       pj: 'Koordinator / Tim PPI',               inmCodes: ['INM1', 'INM2'], mandSecs: ['inm_tim', 'icra_prg', 'icra_kon', 'icra_out'], rutinSecs: ['rutin_ppi_hais', 'rutin_ppi_audit', 'rutin_ppi_pajanan', 'rutin_ppi_diklat', 'rutin_ppi_klb'] },
    { id: 'kp',       no: 7,  short: 'Tim KP',      nama: 'Tim Keselamatan Pasien (7 Std, 7 Lkg, 6 SKP & IKP)', reg: 'Permenkes 11/2017 (KP) & Permenkes 30/2022 (INM SKP 1)', pj: 'Koordinator Keselamatan Pasien',    inmCodes: ['INM3'],         mandSecs: ['inm_tim', 'kp_std', 'kp_skp', 'kp_ikp', 'kp_bud'], rutinSecs: ['rutin_kp_skp', 'rutin_kp_edukasi', 'rutin_kp_budaya'] },
    { id: 'mfk',      no: 8,  short: 'Tim MFK',     nama: 'Tim MFK (HVA Kaiser & 7 Indikator Utama MFK)',    reg: 'Standar Akreditasi MFK (KMK 165/2023) & Kaiser HVA',      pj: 'Koordinator MFK Puskesmas',           inmCodes: [],               mandSecs: ['mfk_hva'],                                    rutinSecs: ['rutin_mfk_inspeksi', 'rutin_mfk_7ind'] },
    { id: 'k3',       no: 9,  short: 'Tim K3',      nama: 'Tim K3 (HRA & 11 Indikator K3 Fasyankes)',        reg: 'Permenkes No. 52 Tahun 2018 tentang K3 Fasyankes',        pj: 'Koordinator K3 Puskesmas',            inmCodes: [],               mandSecs: ['k3_hra'],                                     rutinSecs: ['rutin_k3_inspeksi', 'rutin_k3_sehat', 'rutin_k3_insiden', 'rutin_k3_11ind'] },
    { id: 'manrisk',  no: 10, short: 'Tim ManRisk', nama: 'Tim Manajemen Risiko (Profil Risiko & FMEA)',     reg: 'Permenkes No. 25/2019 & ISO 31000',                       pj: 'Koordinator Manajemen Risiko',        inmCodes: [],               mandSecs: ['mr_reg', 'mr_fmea'],                          rutinSecs: ['rutin_mr_reaktif', 'rutin_mr_mitigasi', 'rutin_mr_fmea'] },
    { id: 'skm',      no: 11, short: 'Tim SKM',     nama: 'Tim SKM & Pengaduan (9 Unsur & INM Kepuasan)',    reg: 'PermenPANRB 14/2017 (SKM) & Permenkes 30/2022 (INM)',     pj: 'PJ Survei SKM & Pengaduan',           inmCodes: ['INM6'],         mandSecs: ['inm_tim', 'skm_9', 'keluhan'],                rutinSecs: ['rutin_skm_aduan'] },
    { id: 'audit',    no: 12, short: 'Audit Int.',  nama: 'Tim Audit Internal & Tindak Lanjut RTM',          reg: 'Permenkes 34/2022 & Pedoman Audit Internal FKTP',         pj: 'Ketua Tim Audit Internal',            inmCodes: [],               mandSecs: ['aud_rnc', 'aud_til', 'aud_tem', 'aud_rtm'],   rutinSecs: ['rutin_audit_progres'] },
    { id: 'induk',    no: 13, short: 'Lap. Induk',  nama: 'Laporan Induk Ketua Tim Mutu (IMPP & 6 INM)',     reg: 'Integrasi 12 Tim Mutu, Penetapan IMPP & Kumulatif 6 INM', pj: 'Ketua Tim Mutu Puskesmas',            inmCodes: [],               mandSecs: [], rutinSecs: [], isInduk: true }
];

var MUTU_SUBTABS = [
    { id: 'umum',      label: 'I. Umum & Bab I' },
    { id: 'instrumen', label: 'II. Sumber & USG' },
    { id: 'analisis',  label: 'III. Ind. & 5W2H' },
    { id: 'monev',     label: 'IV. Impl & TW I-IV' },
    { id: 'evaluasi',  label: 'V. Eval, SDCA & Form' }
];

function getTabDef(id) {
    for (var i = 0; i < MUTU_TABS.length; i++) if (MUTU_TABS[i].id === id) return MUTU_TABS[i];
    return MUTU_TABS[0];
}

// ==========================================================================
// SKEMA INSTRUMEN MANDATORI & LAPORAN RUTIN MELEKAT TIAP TIM
// Default orientasi: PORTRAIT (kecuali tabel berkolom sangat lebar)
// ==========================================================================

function _defSchema(title, specStr, calcKey, defaultOrient) {
    var optMap = { '@KL': KLASTER_ILP, '@SKP': SKP_BAKU };
    return {
        title: title,
        calc: calcKey || '',
        orient: defaultOrient || 'portrait',
        fields: specStr.split('|').map(function (seg) {
            var p = seg.split(':');
            var tp = p[2] || 'text';
            var f = { k: p[0], l: p[1], t: tp === 'n' ? 'num' : (tp === 's' ? 'sel' : tp) };
            if (tp === 'n' && p[3]) {
                var bd = p[3].split('-');
                f.min = parseFloat(bd[0]); f.max = parseFloat(bd[1]);
            }
            if (tp === 's') f.opts = optMap[p[3]] || (p[3] ? p[3].split(';') : []);
            return f;
        })
    };
}

var SPEC_SCHEMAS = {
    // --- SUMBER MANDATORI & PROFIL INDIKATOR ---
    inm_tim: _defSchema(
        'Indikator Nasional Mutu (INM) Melekat pada Tim (Data Dasar)',
        'kode:Kode INM|judul:Judul INM (PMK 30/2022)|target:Target Standar|cap:Capaian Thn Lalu|gap:Kesenjangan (Gap)|sop:Judul SOP Terkait|ket:Status & Catatan',
        '', 'portrait'
    ),
    profil_mutu: _defSchema(
        'Profil Indikator Mutu yang Ditetapkan (Berbasis Tema Prioritas)',
        'klaster:Klaster / Unit:s:@KL|judul:Judul Indikator Mutu|dimensi:Dimensi:s:Efektif;Keselamatan;Berorientasi Pasien;Tepat Waktu;Efisien;Adil;Terintegrasi|tujuan:Tujuan|do:Definisi Operasional:ta|num:Numerator|den:Denominator|target:Target|frek:Frekuensi & Sumber|pj:PJ Data',
        '', 'landscape'
    ),
    impp_sel: _defSchema(
        'Penetapan IMPP Hasil Kesepakatan Seluruh Tim (Metode 3H + 1P)',
        'klaster:Tim / Klaster:s:@KL|kandidat:Kandidat Indikator IMPP:ta|hr:High Risk (1-5):n:1-5|hv:High Volume (1-5):n:1-5|hc:High Cost (1-5):n:1-5|pp:Problem Prone (1-5):n:1-5|skor:Skor & Rank:ro|sop:SOP Acuan|sepakat:Disepakati IMPP:chk',
        'impp', 'portrait'
    ),
    impel_ilp: _defSchema(
        'Pemetaan Sub-Klaster ILP & Layanan Prioritas Tim (Sumber Masalah)',
        'sub:Sub-Klaster / Unit Layanan|pjSub:PJ Sub-Klaster|layanan:Paket Layanan ILP|cap:Capaian Thn Lalu|target:Target Standar|sop:SOP Utama Terkait',
        '', 'portrait'
    ),
    icra_prg: _defSchema(
        'ICRA Program PPI (Probabilitas × Dampak × Sistem)',
        'risiko:Potensi Risiko Infeksi:ta|p:Prob (1-5):n:1-5|d:Damp (1-5):n:1-5|s:Sist (1-5):n:1-5|skor:Skor & Level:ro|mit:Rencana Mitigasi & Prioritas:ta',
        'icraP', 'portrait'
    ),
    icra_kon: _defSchema(
        'ICRA Konstruksi / Renovasi (Tipe A–D × Kelompok Risiko)',
        'proyek:Lokasi / Proyek Konstruksi|tipe:Tipe:s:A;B;C;D|grp:Risiko Pasien:s:Rendah;Sedang;Tinggi;Sangat Tinggi|kelas:Kelas Kontrol:ro|mit:Pengendalian Infeksi:ta',
        'icraK', 'portrait'
    ),
    icra_out: _defSchema(
        'ICRA Outbreak / KLB Penyakit Infeksi',
        'risiko:Potensi Outbreak / KLB|p:Prob (1-5):n:1-5|d:Damp (1-5):n:1-5|s:Siap (1-5):n:1-5|skor:Skor & Level:ro|mit:Respon Cepat & Isolasi:ta',
        'icraP', 'portrait'
    ),
    kp_std: _defSchema(
        '7 Standar & 7 Langkah Keselamatan Pasien (Mandatori Tim KP)',
        'jns:Kelompok:s:7 Standar KP;7 Langkah KP|elemen:Uraian Standar / Langkah:ta|st:Status:s:Terlaksana;Sebagian;Belum|bukti:Bukti Objektif|rtl:RTL Penguatan:ta',
        '', 'portrait'
    ),
    kp_skp: _defSchema(
        'Penilaian Baseline 6 Sasaran Keselamatan Pasien (SKP)',
        'skp:Sasaran Keselamatan Pasien:s:@SKP|ind:Indikator Pengukuran|target:Target (%)|cap:Capaian (%)|sop:Judul SOP Terkait|rtl:Analisis & RTL:ta',
        '', 'portrait'
    ),
    kp_ikp: _defSchema(
        'Register Insiden Keselamatan Pasien (Sentinel, KTD, KTC, KNC, KPCS)',
        'tgl:Tanggal|unit:Unit|jns:Jenis:s:Sentinel;KTD;KTC;KNC;KPCS|uraian:Kronologi Insiden:ta|p:Prob (1-5):n:1-5|d:Damp (1-5):n:1-5|grd:Grading & Tindakan:ro|rtl:Investigasi / RCA & RTL:ta',
        'ikp', 'portrait'
    ),
    kp_bud: _defSchema(
        'Survei Budaya Keselamatan Pasien (Evaluasi 1 Tahun Sekali)',
        'dim:Dimensi Budaya KP|pos:Respon Positif (%)|target:Target (%)|rtl:Rencana Penguatan Budaya:ta',
        '', 'portrait'
    ),
    mfk_hva: _defSchema(
        'Analisis HVA Kaiser Permanente (Alam, Teknologi, Manusia, Hazmat)',
        'kat:Dimensi:s:Alam;Teknologi;Manusia;Hazmat|kjd:Kejadian Bahaya|p:P(0-3):n:0-3|hm:Mns:n:0-3|pr:Prp:n:0-3|bs:Lyn:n:0-3|ks:Siap:n:0-3|in:Int:n:0-3|ek:Eks:n:0-3|ris:% Risiko:ro|mit:Mitigasi MFK:ta',
        'hva', 'landscape'
    ),
    k3_hra: _defSchema(
        'Analisis HRA K3 Puskesmas & Hierarki Pengendalian 5-Tingkat',
        'unit:Unit / Lokasi|kat:Bahaya:s:Fisik;Kimia;Biologi;Ergonomi;Psikososial|sbr:Sumber Bahaya|p:P(1-5):n:1-5|s:S(1-5):n:1-5|lvl:Level:ro|hrk:Hierarki:s:Eliminasi;Substitusi;Rekayasa Teknik;Administratif;APD|mit:Pengendalian K3:ta',
        'hra', 'portrait'
    ),
    mr_reg: _defSchema(
        'Register, Grading & Profil Risiko Lintas Klaster ILP',
        'kl:Klaster / Unit:s:@KL|ris:Pernyataan Risiko:ta|ak:Penyebab Utama|p:P(1-5):n:1-5|d:D(1-5):n:1-5|grd:Grading:ro|mit:Mitigasi Risiko:ta|pj:PJ',
        'mr', 'portrait'
    ),
    mr_fmea: _defSchema(
        'Analisis Proaktif FMEA (S × O × D = RPN Awal & Pasca Redesain)',
        'prs:Proses Kritis|mod:Modus Kegagalan|efk:Dampak|s:S1:n:1-10|o:O1:n:1-10|d:D1:n:1-10|rpn:RPN1:ro|red:Redesain:ta|s2:S2:n:1-10|o2:O2:n:1-10|d2:D2:n:1-10|rpn2:RPN2:ro',
        'fmea', 'landscape'
    ),
    skm_9: _defSchema(
        'Hasil Survei Kepuasan Masyarakat — 9 Unsur (PermenPANRB 14/2017)',
        'kd:Kode|uns:Unsur Pelayanan|nrr:NRR(1-4):n:1-4|ter:Tertimbang:ro|ikm:IKM:ro|mutu:Mutu:ro|rtl:Rencana Tindak Lanjut:ta',
        'skm', 'portrait'
    ),
    keluhan: _defSchema(
        'Register Keluhan / Pengaduan Pelanggan',
        'tgl:Tanggal|knl:Kanal|unit:Unit|isi:Uraian Keluhan:ta|grd:Grading SLA:s:Hijau (7 hr);Kuning (3 hr);Merah (1x24 jam)|tl:Tindak Lanjut:ta|st:Status:s:Selesai;Proses',
        '', 'portrait'
    ),
    // --- AUDIT INTERNAL BERBASIS INDIKATOR MUTU & PROSEDUR SOP ---
    aud_rnc: _defSchema(
        'Rencana Audit Internal Berbasis Kinerja Indikator Mutu & SOP',
        'kat:Kategori Audit:s:Wajib (INM);Wajib (IMPP);Wajib (PPI);Prioritas (IMPEL);Prioritas (Risiko/SKP/MFK/K3)|unit:Tim / Klaster|ind:Indikator Mutu Acuan & Capaian Lalu:ta|sop:Judul SOP / Prosedur yang Diaudit:ta|aud:Tim Auditor|jdw:Jadwal|mtd:Metode:s:Observasi SOP;Simulasi Prosedur;Telusur RME/Dokumen;Wawancara',
        '', 'landscape'
    ),
    aud_til: _defSchema(
        'Daftar Tilik Audit Kepatuhan Langkah Kritis Prosedur / SOP',
        'unit:Unit & Indikator|sop:Judul SOP Diaudit|krt:Langkah Kritis Prosedur SOP (Kriteria):ta|mtd:Metode:s:Observasi Langsung;Simulasi;Telusur RME;Wawancara|patuh:Kepatuhan (% / n)|fkt:Fakta Objektif Lapangan:ta|st:Status:s:Sesuai;Tidak Sesuai;Observasi',
        '', 'portrait'
    ),
    aud_tem: _defSchema(
        'Temuan Audit (LKS), Analisis Akar SOP, Rekomendasi & Verifikasi RTL',
        'unit:Unit & SOP|tem:Uraian Ketidaksesuaian Prosedur:ta|kat:Kat:s:Mayor;Minor;Observasi|akr:Akar Penyebab:ta|rek:Rekomendasi / Revisi SOP:ta|rtl:RTL Auditee & Target:ta|pj:PJ Auditee|ver:Verifikasi:s:Closed (Tuntas);Open (Proses)',
        '', 'landscape'
    ),
    aud_rtm: _defSchema(
        'Tindak Lanjut Audit Internal pada Rapat Tinjauan Manajemen (RTM)',
        'ag:Agenda Masukan Audit & Mutu:ta|anl:Analisis Pembahasan RTM:ta|kep:Keputusan & Dukungan Pimpinan:ta|pj:PJ|tgt:Batas Waktu|st:Status:s:Selesai;Proses',
        '', 'portrait'
    ),

    // --- LAPORAN RUTIN MANDATORI MELEKAT PER TIM (REKAP BULANAN -> TRIWULANAN) ---
    rutin_klaster: _defSchema(
        'Laporan Rutin Capaian Mutu Per Sub-Klaster ILP (Rekap TW I–IV)',
        'sub:Sub-Klaster / Indikator|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Kesimpulan & Tindak Lanjut:ta',
        '', 'portrait'
    ),
    rutin_ppi_hais: _defSchema(
        'Laporan Rutin Surveilans HAIs (Phlebitis, IDO, ISK, VAP/Lainnya)',
        'jns:Jenis HAIs|den:Jml Tindakan/Hari Rawat|kasus:Kasus HAIs|rate:Angka Rate (%)|tgt:Standar (<1,5%)|rtl:Tindak Lanjut PPI:ta',
        '', 'portrait'
    ),
    rutin_ppi_audit: _defSchema(
        'Laporan Rutin Monitoring & Audit PPI (Kewaspadaan Standar & Isolasi)',
        'area:Area / Elemen Audit PPI|tw1:TW I (%)|tw2:TW II (%)|tw3:TW III (%)|tw4:TW IV (%)|rtl:Perbaikan Temuan:ta',
        '', 'portrait'
    ),
    rutin_ppi_pajanan: _defSchema(
        'Laporan Rutin Insiden Pajanan PPI (Tertusuk Jarum / Percikan Cairan)',
        'tgl:Periode / Tgl|unit:Unit|jns:Jenis Pajanan|tind:Penanganan & Profilaksis PPP:ta|st:Status:s:Nihil;Tuntas;Pemantauan',
        '', 'portrait'
    ),
    rutin_ppi_diklat: _defSchema(
        'Laporan Rutin Diklat & Edukasi PPI (Pegawai, Pasien & Pengunjung)',
        'keg:Kegiatan Diklat / Edukasi PPI|sas:Sasaran|jml:Peserta|jdw:Waktu|hsl:Hasil Evaluasi:ta',
        '', 'portrait'
    ),
    rutin_ppi_klb: _defSchema(
        'Laporan Rutin Pemantauan & Respon KLB Infeksi',
        'per:Periode|kjd:Potensi / Kejadian KLB|rsp:Langkah Isolasi & PE 1x24 Jam:ta|st:Status:s:Nihil KLB;Terkendali;Pemantauan',
        '', 'portrait'
    ),
    rutin_kp_skp: _defSchema(
        'Laporan Rutin Capaian 6 Sasaran Keselamatan Pasien (TW I–IV)',
        'skp:Sasaran Keselamatan Pasien:s:@SKP|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Catatan Pengendalian',
        '', 'portrait'
    ),
    rutin_kp_edukasi: _defSchema(
        'Laporan Rutin Edukasi Keselamatan Pasien & Keluarga',
        'topik:Materi Edukasi KP|unit:Unit Layanan|sas:Sasaran|jml:Jml Teredukasi|ev:Evaluasi Pemahaman',
        '', 'portrait'
    ),
    rutin_kp_budaya: _defSchema(
        'Laporan Evaluasi Budaya Keselamatan Pasien (1 Tahun Sekali)',
        'dim:Dimensi Budaya KP|resp:Jml Responden|skor:Respon Positif (%)|tgt:Target (%)|rtl:RTL Penguatan Budaya:ta',
        '', 'portrait'
    ),
    rutin_mfk_inspeksi: _defSchema(
        'Laporan Rutin Inspeksi Keselamatan & Keamanan Fasilitas',
        'per:Periode (TW)|area:Area / Gedung Diinspeksi|tem:Temuan Kondisi Fisik/Keamanan:ta|tl:Tindak Lanjut Perbaikan:ta|st:Status:s:Aman/Laik;Proses Perbaikan',
        '', 'portrait'
    ),
    rutin_mfk_7ind: _defSchema(
        'Laporan Rutin 7 Indikator Utama MFK (TW I–IV)',
        'ind:7 Program / Indikator Utama MFK|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Keterangan & RTL',
        '', 'portrait'
    ),
    rutin_k3_inspeksi: _defSchema(
        'Laporan Rutin Inspeksi K3 Berkala Ruang Layanan',
        'per:Periode|unit:Ruang / Unit|tem:Temuan Bahaya K3:ta|tl:Tindakan Korektif:ta|st:Status:s:Memenuhi;Perbaikan',
        '', 'portrait'
    ),
    rutin_k3_sehat: _defSchema(
        'Laporan Rutin Kesehatan, MCU & Kebugaran Karyawan',
        'keg:Program Kesehatan / Kebugaran|sas:Sasaran Pegawai|cap:Capaian|hsl:Hasil Temuan & Tindak Lanjut:ta',
        '', 'portrait'
    ),
    rutin_k3_insiden: _defSchema(
        'Laporan Rutin Insiden Kecelakaan Kerja, PAK & Near Miss',
        'tgl:Periode / Tgl|jns:Kategori:s:Kecelakaan Kerja;PAK;Near Miss;Nihil|unit:Unit|ur:Uraian & Penanganan:ta|st:Status:s:Nihil;Tuntas;Pemantauan',
        '', 'portrait'
    ),
    rutin_k3_11ind: _defSchema(
        'Laporan Rutin 11 Indikator K3 Fasyankes (PMK 52/2018)',
        'ind:Indikator K3 Fasyankes|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Keterangan / RTL',
        '', 'portrait'
    ),
    rutin_mr_reaktif: _defSchema(
        'Laporan Rutin Investigasi Risiko Reaktif',
        'tgl:Tanggal|unit:Unit|kjd:Kejadian / Risiko Reaktif:ta|inv:Hasil Investigasi & Akar:ta|tl:Tindak Lanjut:ta',
        '', 'portrait'
    ),
    rutin_mr_mitigasi: _defSchema(
        'Laporan Rutin Penanganan & Mitigasi Profil Risiko (TW I–IV)',
        'ris:Risiko Prioritas|lvl:Level Awal|mit:Realisasi Mitigasi:ta|res:Level Residual|st:Status:s:Terkendali;Proses',
        '', 'portrait'
    ),
    rutin_mr_fmea: _defSchema(
        'Laporan Rutin Pemantauan Efektivitas Redesain FMEA',
        'prs:Proses Kritis FMEA|rpn1:RPN Awal|tw2:Pantau Sem I|tw4:RPN Akhir|ev:Efektivitas Redesain:ta',
        '', 'portrait'
    ),
    rutin_skm_aduan: _defSchema(
        'Laporan Rutin Rekapitulasi Pengaduan & SLA Respon (TW I–IV)',
        'per:Triwulan|jml:Total Aduan|hj:Hijau|kn:Kuning|mr:Merah|sla:Sesuai SLA (%)|ket:Evaluasi & Perbaikan',
        '', 'portrait'
    ),
    rutin_audit_progres: _defSchema(
        'Laporan Rutin Progres Audit Internal & Penutupan Temuan LKS',
        'sik:Siklus / Periode|unit:Unit Diaudit|may:Mayor|min:Minor|cls:Closed (%)|ket:Tindak Lanjut RTM',
        '', 'portrait'
    )
};

// ==========================================================================
// VARIABEL GLOBAL UI & UTILITAS DASAR
// ==========================================================================

var currentTabId = 'klaster1';
var currentSubtabId = 'umum';
var currentPaperSize = 'a4';
var currentFontFamily = 'arial';
var currentFontSize = 11;
var currentLineSpacing = '1.15';
var currentPreviewZoom = 'fit';
var customLogoDataUrl = '';
var totalRenderedPages = 1;
var lastFocusAnchor = '';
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
    var n = Math.max(1, parseInt(num, 10) || 1), out = '';
    for (var i = 0; i < val.length; i++) while (n >= val[i]) { out += sym[i]; n -= val[i]; }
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
    var p = String(dateStr).split('-');
    if (p.length !== 3) return escapeHtml(dateStr);
    var m = parseInt(p[1], 10) - 1, d = parseInt(p[2], 10);
    return (isNaN(m) || m < 0 || m > 11 || isNaN(d)) ? escapeHtml(dateStr) : (d + ' ' + MONTH_FULL[m] + ' ' + p[0]);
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

function clampNum(v, mn, mx) { var n = parseFloat(v); return isNaN(n) ? mn : Math.max(mn, Math.min(mx, n)); }
function clampScore(v) { return Math.round(clampNum(v, 1, 5)); }
function parseNumericVal(v) { return parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.')) || 0; }
function normalizeBoolSlots(arr, len) { var out = []; for (var i = 0; i < len; i++) out.push(Array.isArray(arr) ? !!arr[i] : false); return out; }

function getActiveDocObj() { return currentTabId === 'induk' ? state.induk : state.tabs[currentTabId]; }
function getSectionOrient(docObj, key, fallback) { return normalizeOrientation((docObj && docObj.orientasi && docObj.orientasi[key]) || fallback || 'portrait'); }
function getSubOrient(docObj, subKey, babKey, fallback) { return normalizeOrientation((docObj && docObj.orientasi && docObj.orientasi[subKey]) || fallback || getSectionOrient(docObj, babKey, 'portrait')); }
function isSectionJoined(docObj, key) { return !!(docObj && docObj.joins && docObj.joins[key]); }

// ==========================================================================
// KALKULATOR TQM, MUTU KHUSUS, TRIWULANAN, INM KUMULATIF & AUDIT INTERNAL
// ==========================================================================

function computeUsgScore(row, method, formula) {
    var u = clampScore(row.u), s = clampScore(row.s), g = clampScore(row.g), f = clampScore(row.f);
    var isF = (method === 'usgf');
    return formula === 'mul' ? (isF ? u * s * g * f : u * s * g) : (isF ? u + s + g + f : u + s + g);
}

function getUsgRankedMeta(usgObj) {
    var rows = (usgObj && usgObj.rows) ? usgObj.rows : [];
    var items = rows.map(function (r, idx) {
        return { idx: idx, score: computeUsgScore(r, usgObj.method, usgObj.formula), u: clampScore(r.u), s: clampScore(r.s) };
    });
    items.sort(function (a, b) { return (b.score - a.score) || (b.u - a.u) || (b.s - a.s); });
    var rankByIdx = {}, scoreByIdx = {};
    items.forEach(function (it, i) { rankByIdx[it.idx] = i + 1; scoreByIdx[it.idx] = it.score; });
    return { rankByIdx: rankByIdx, scoreByIdx: scoreByIdx, topIdx: items.length ? items[0].idx : -1 };
}

function getBranchDeepestWhy(branch) {
    if (!branch) return { level: 0, text: '' };
    var ls = ['w5', 'w4', 'w3', 'w2', 'w1'];
    for (var i = 0; i < ls.length; i++) {
        var tx = String(branch[ls[i]] || '').trim();
        if (tx) return { level: 5 - i, text: tx };
    }
    return { level: 0, text: String(branch.faktor || '').trim() };
}

function getBranchWhyChain(branch) {
    var ch = [];
    if (!branch) return ch;
    for (var w = 1; w <= 5; w++) {
        var v = String(branch['w' + w] || '').trim();
        if (v) ch.push({ level: w, text: v });
    }
    return ch;
}

function getBranchBigBoneSummary(branch, method) {
    if (!branch) return '';
    var cat = (method === 'fishbone') ? (branch.kategori || 'Method') : (branch.faktor || branch.kategori || 'Faktor Utama');
    var w1 = String(branch.w1 || branch.faktor || '').trim();
    return cat + (w1 ? (' — ' + w1) : '');
}

function findBranchByKodeOrId(branches, branchId, kode) {
    var list = branches || [], kUp = String(kode || '').trim().toUpperCase();
    for (var i = 0; i < list.length; i++) {
        if (branchId && list[i].id === branchId) return list[i];
        if (kUp && String(list[i].kode || '').trim().toUpperCase() === kUp) return list[i];
    }
    return null;
}

function assignAutoBranchCode(branches, method, kategori) {
    var prefix = method === 'fishbone' ? (FISHBONE_CODE_PREFIX[kategori] || 'FB') : (method === 'tree' ? 'PM' : 'RC');
    var maxN = 0;
    (branches || []).forEach(function (b) {
        var cd = String(b.kode || '');
        if (cd.indexOf(prefix) === 0) { var n = parseInt(cd.slice(prefix.length), 10); if (!isNaN(n) && n > maxN) maxN = n; }
    });
    return prefix + (maxN + 1);
}

function getFullAkarDisplay(tabObj, kodeAkar, fallbackText) {
    var kd = String(kodeAkar || '').trim(), text = String(fallbackText || '').trim();
    if (!text && tabObj && kd) {
        var vf = ((tabObj.verifikasi && tabObj.verifikasi.rows) || []).find(function (v) { return String(v.kode || '').trim().toUpperCase() === kd.toUpperCase(); });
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
    var voters = ((teamObj && teamObj.members) || []).filter(function (m) { return m.ikutVoting !== false && (m.nama || '').trim(); });
    var n = rows.length;
    var pickCount = n ? (ngtObj.pickMode === 'custom' ? Math.max(1, Math.min(n, parseInt(ngtObj.customCount, 10) || 1)) : Math.max(1, Math.ceil(n / 2))) : 0;
    var scored = rows.map(function (r, idx) {
        var tot = 0, mp = r.scores || {};
        voters.forEach(function (v) { tot += (parseFloat(mp[v.id]) || 0); });
        return { idx: idx, total: tot };
    });
    scored.sort(function (a, b) { return (b.total - a.total) || (a.idx - b.idx); });
    var totalByIdx = {}, rankByIdx = {}, selectedByIdx = {};
    scored.forEach(function (x, i) { totalByIdx[x.idx] = x.total; rankByIdx[x.idx] = i + 1; selectedByIdx[x.idx] = (i < pickCount); });
    return { voters: voters, pickCount: pickCount, totalByIdx: totalByIdx, rankByIdx: rankByIdx, selectedByIdx: selectedByIdx };
}

function getDominanProporsiData(verifRows) {
    var doms = (verifRows || []).filter(function (r) { return !!r.terbuktiDominan; });
    if (!doms.length) return { rawSum: 0, slices: [] };
    var rawSum = doms.reduce(function (a, r) { return a + Math.max(0, parseFloat(r.proporsi) || 0); }, 0);
    var slices = doms.map(function (r, idx) {
        var val = Math.max(0, parseFloat(r.proporsi) || 0);
        var pct = rawSum > 0 ? (val / rawSum) * 100 : (100 / doms.length);
        return { id: r.id, kode: r.kode || ('A' + (idx + 1)), kategori: r.kategori || '-', penyebab: r.penyebabDiduga || '-', rawVal: val, pct: Math.round(pct * 10) / 10 };
    });
    return { rawSum: Math.round(rawSum * 10) / 10, slices: slices };
}

function computeCarlScore(r) { return clampScore(r.c) * clampScore(r.a) * clampScore(r.r) * clampScore(r.l); }
function getCarlRankedMeta(rows) {
    var items = (rows || []).map(function (r, idx) { return { idx: idx, score: computeCarlScore(r), l: clampScore(r.l) }; });
    items.sort(function (a, b) { return (b.score - a.score) || (b.l - a.l); });
    var rankByIdx = {}, scoreByIdx = {};
    items.forEach(function (it, i) { rankByIdx[it.idx] = i + 1; scoreByIdx[it.idx] = it.score; });
    return { rankByIdx: rankByIdx, scoreByIdx: scoreByIdx };
}

function getSolusiCoverageSummary(verifRows, solRows) {
    return (verifRows || []).filter(function (v) { return !!v.terbuktiDominan; }).map(function (d, i) {
        var dc = String(d.kode || '').trim().toUpperCase();
        var mt = (solRows || []).filter(function (s) {
            var sc = String(s.kodeAkar || '').trim().toUpperCase();
            return (d.id && s.verifId && s.verifId === d.id) || (dc && sc && sc === dc);
        });
        var sel = mt.filter(function (s) { return !!s.terpilih; }).length;
        return { verifId: d.id, kode: d.kode || ('#' + (i + 1)), penyebab: d.penyebabDiduga || '', altCount: mt.length, selectedCount: sel, ok: (mt.length >= 2 && sel >= 1) };
    });
}

function riskLevelLabel(sc) { return sc >= 15 ? 'Ekstrem' : (sc >= 10 ? 'Tinggi' : (sc >= 5 ? 'Sedang' : 'Rendah')); }

function getRiskBandClass(txt) {
    var s = String(txt || '').toLowerCase();
    if (/merah|ekstrem|sangat tinggi|kelas iv|mayor|tidak sesuai|\(d\)/.test(s)) return 'band-ext';
    if (/oranye|tinggi|kelas iii|\(c\)/.test(s)) return 'band-high';
    if (/kuning|sedang|kelas ii|minor|open|sebagian|proses/.test(s)) return 'band-med';
    if (/biru/.test(s)) return 'band-blue';
    if (/hijau|rendah|kelas i|closed|selesai|terlaksana|sesuai|nihil|aman|memenuhi|terkendali|\(a\)|\(b\)/.test(s)) return 'band-low';
    return '';
}

function calcImppSelection(rows) {
    var arr = (rows || []).map(function (r, idx) { return { idx: idx, tot: clampScore(r.hr) + clampScore(r.hv) + clampScore(r.hc) + clampScore(r.pp) }; });
    arr.sort(function (a, b) { return b.tot - a.tot; });
    arr.forEach(function (x, i) { rows[x.idx].skor = x.tot + ' (Rank #' + (i + 1) + ')'; });
}

function calcIcraKonstruksi(tipe, grp) {
    var gMap = { Rendah: 0, Sedang: 1, Tinggi: 2, 'Sangat Tinggi': 3 }, tMap = { A: 0, B: 1, C: 2, D: 3 };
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
    var sev = clampNum(r.hm, 0, 3) + clampNum(r.pr, 0, 3) + clampNum(r.bs, 0, 3) + clampNum(r.ks, 0, 3) + clampNum(r.in, 0, 3) + clampNum(r.ek, 0, 3);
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
            r.ter = formatNumberID(ter, 3); r.ikm = formatNumberID(ikm, 2);
            r.mutu = ikm >= 88.31 ? 'A (Sangat Baik)' : (ikm >= 76.61 ? 'B (Baik)' : (ikm >= 65 ? 'C (Kurang Baik)' : 'D (Tidak Baik)'));
            sumTer += ter; cnt++;
        } else { r.ter = ''; r.ikm = ''; r.mutu = ''; }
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
        } else if (sc.calc === 'icraK') { r.kelas = r.proyek ? calcIcraKonstruksi(r.tipe, r.grp) : ''; }
        else if (sc.calc === 'ikp') { r.grd = calcIkpGrading(r); }
        else if (sc.calc === 'hva') { r.ris = calcHvaRow(r); }
        else if (sc.calc === 'hra') {
            if (!r.sbr && !r.unit) { r.lvl = ''; return; }
            var vh = clampScore(r.p) * clampScore(r.s); r.lvl = vh + ' (' + riskLevelLabel(vh) + ')';
        } else if (sc.calc === 'mr') {
            if (!r.ris) { r.grd = ''; return; }
            var vm = clampScore(r.p) * clampScore(r.d); r.grd = vm + ' (' + riskLevelLabel(vm) + ')';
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
    for (var i = start; i < end; i++) { var v = parseFloat(arr[i]); if (!isNaN(v)) { sum += v; cnt++; } }
    return cnt ? Math.round((sum / cnt) * 10) / 10 : null;
}

function calcMonevTriwulan(row) {
    var m = Array.isArray(row && row.months) ? row.months : [];
    return { tw1: avgMonthSlice(m, 0, 3), tw2: avgMonthSlice(m, 3, 6), tw3: avgMonthSlice(m, 6, 9), tw4: avgMonthSlice(m, 9, 12), thn: avgMonthSlice(m, 0, 12) };
}

function fmtOptVal(v) { return v !== null && v !== undefined && v !== '' ? formatNumberID(v) : '-'; }

// AGREGATOR OTOMATIS 6 INM DARI 5 TIM PEMILIK KE LAPORAN INDUK KETUA TIM MUTU
function collectCumulativeInmRows() {
    return INM_OWNER_MAP.map(function (def) {
        var td = state.tabs[def.tabId], tDef = getTabDef(def.tabId);
        var mRows = (td && td.monitoring && td.monitoring.monthlyRows) || [];
        var found = mRows.find(function (r) { return r.inmCode === def.code; }) || mRows[0] || null;
        var tw = found ? calcMonevTriwulan(found) : { tw1: null, tw2: null, tw3: null, tw4: null, thn: null };
        var tgt = found ? (parseFloat(found.target) || def.target) : def.target;
        var met = tw.thn !== null && tw.thn >= tgt;
        return {
            code: def.code, tabId: def.tabId, tim: tDef.short, nama: def.nama, sop: def.sop,
            target: tgt, unit: def.unit, tw1: tw.tw1, tw2: tw.tw2, tw3: tw.tw3, tw4: tw.tw4, thn: tw.thn,
            status: tw.thn === null ? 'Belum Ada Data' : (met ? 'Tercapai' : 'Belum Tercapai')
        };
    });
}

// AUTO-PULL OBJEK AUDIT INTERNAL BERBASIS INDIKATOR MUTU & SOP (WAJIB: INM, IMPP, PPI + PRIORITAS: IMPEL/GAP)
function buildAutoAuditPlanFromTabs() {
    var rows = [], yr = state.cfg.tahun || '2027';

    // 1. WAJIB AUDIT: 6 INM (Ditarik dari masing-masing Tim pemilik)
    collectCumulativeInmRows().forEach(function (inm) {
        var td = state.tabs[inm.tabId];
        var baseRow = ((td && td.specs && td.specs.inm_tim) || []).find(function (x) { return x.kode === inm.code; });
        var capLalu = baseRow ? baseRow.cap : (inm.tw1 !== null ? (formatNumberID(inm.tw1) + inm.unit) : '-');
        rows.push({
            id: nextUid('ar'), kat: 'Wajib (INM)', unit: inm.tim,
            ind: inm.nama + ' (Capaian Lalu: ' + capLalu + ' vs Target >= ' + formatNumberID(inm.target) + inm.unit + ')',
            sop: (baseRow && baseRow.sop) || inm.sop,
            aud: 'Tim Auditor Internal', jdw: 'Mei & Nov ' + yr, mtd: 'Observasi SOP'
        });
    });

    // 2. WAJIB AUDIT: IMPP (Ditarik dari kesepakatan semua tim di Laporan Induk)
    var imppWin = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || (state.induk.imppSel || [])[0];
    if (imppWin) {
        rows.push({
            id: nextUid('ar'), kat: 'Wajib (IMPP)', unit: imppWin.klaster || 'Lintas Klaster',
            ind: 'IMPP: ' + imppWin.kandidat + ' (Skor 3H+1P: ' + (imppWin.skor || '-') + ')',
            sop: imppWin.sop || ('SOP ' + imppWin.kandidat),
            aud: 'Ketua Tim Audit & Auditor', jdw: 'Mei & Nov ' + yr, mtd: 'Telusur RME/Dokumen'
        });
    }

    // 3. WAJIB AUDIT: PPI (Bundles HAIs / ICRA tertinggi di luar INM)
    var ppiTab = state.tabs.ppi;
    var icraTop = (ppiTab && ppiTab.specs && ppiTab.specs.icra_prg && ppiTab.specs.icra_prg[0]);
    rows.push({
        id: nextUid('ar'), kat: 'Wajib (PPI)', unit: 'Tim PPI',
        ind: 'Kepatuhan Bundles HAIs & Mitigasi ICRA: ' + (icraTop ? icraTop.risiko + ' [' + icraTop.skor + ']' : 'Kewaspadaan Standar & Isolasi'),
        sop: 'SOP Bundles Pencegahan HAIs (Phlebitis/IDO/ISK) & Kewaspadaan Airborne',
        aud: 'Auditor PPI & Mutu', jdw: 'Mei & Nov ' + yr, mtd: 'Observasi SOP'
    });

    // 4. PRIORITAS AUDIT: Indikator IMPEL Klaster 1–5 & Tim Risiko/MFK/K3 yang belum mencapai target periode sebelumnya
    ['klaster1', 'klaster2', 'klaster3', 'klaster4', 'lintas', 'kp', 'mfk', 'k3', 'manrisk'].forEach(function (tid) {
        var td = state.tabs[tid], tDef = getTabDef(tid);
        if (!td || !td.initialGoal) return;
        var base = parseFloat(td.initialGoal.baselineNum) || 0, tgt = parseFloat(td.initialGoal.targetNum) || 0;
        if (base < tgt || tid.indexOf('klaster') === 0 || tid === 'lintas') {
            var isImpel = tid.indexOf('klaster') === 0 || tid === 'lintas';
            rows.push({
                id: nextUid('ar'),
                kat: isImpel ? 'Prioritas (IMPEL)' : 'Prioritas (Risiko/SKP/MFK/K3)',
                unit: tDef.short,
                ind: (td.initialGoal.labelIndikator || td.perumusan.temaPerbaikan) + ' (Baseline: ' + formatNumberID(base) + (td.initialGoal.unit || '') + ' vs Target: ' + formatNumberID(tgt) + (td.initialGoal.unit || '') + ')',
                sop: 'SOP ' + (td.perumusan.temaPerbaikan || td.initialGoal.labelIndikator || tDef.nama),
                aud: 'Tim Auditor Lintas Klaster', jdw: 'Mei & Nov ' + yr, mtd: isImpel ? 'Observasi SOP' : 'Simulasi Prosedur'
            });
        }
    });

    return rows;
}

// DERIVASI RELASIONAL BERANTAI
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
            kegiatan: im.what || '', tepatWaktu: true, tepatSasaran: true, tepatTempat: true, tepatMetode: true,
            hambatan: 'Tidak ada hambatan berarti'
        };
    });
}

function buildDerivedEvaluasiIntermediate(plan5w2h, implRows) {
    var byPlan = {}, byCode = {};
    (implRows || []).forEach(function (im) { if (im.planId) byPlan[im.planId] = im; if (im.kodeAkar) byCode[String(im.kodeAkar).toUpperCase()] = im; });
    return (plan5w2h || []).map(function (p) {
        var m = byPlan[p.id] || byCode[String(p.kodeAkar || '').toUpperCase()];
        var seb = parseFloat(p.interSebelum) || 0, tgt = parseFloat(p.interTarget) || 100;
        var ses = m ? (parseFloat(m.capaianAngka) || tgt) : tgt;
        return { id: nextUid('evi'), planId: p.id, kodeAkar: p.kodeAkar || '', akarRef: p.akarRef || '', namaAkar: p.intermediateTarget || p.akarRef || p.what || '', sebelum: seb, target: tgt, sesudah: ses, satuan: p.interSatuan || '%', tercapai: ses >= tgt, keterangan: m ? (m.capaianUraian || 'Tercapai') : 'Dievaluasi sesuai capaian' };
    });
}

function buildDerivedSdcaRows(implRows, evalObj) {
    var interMap = {};
    ((evalObj && evalObj.intermediate) || []).forEach(function (ev) { if (ev.kodeAkar) interMap[String(ev.kodeAkar).toUpperCase()] = ev; });
    var elig = (implRows || []).filter(function (im) { var ev = interMap[String(im.kodeAkar || '').toUpperCase()]; return !ev || ev.tercapai !== false; });
    if (!elig.length) elig = implRows || [];
    return elig.map(function (im) {
        var cw = String(im.what || 'Kegiatan Perbaikan').trim();
        return { id: nextUid('sdca'), implId: im.id, kodeAkar: im.kodeAkar || '', akarRef: im.akarRef || '', rencanaBerhasil: cw, jenisDokumen: 'SK & SOP Baru', namaDokumen: 'SK dan SOP ' + cw, ringkasanStandar: im.how || 'Pelaksanaan baku berkala.', pj: im.who || 'PJ Terkait', jadwalMonevSdca: 'Bulanan (Lokmin)', status: 'Ditetapkan' };
    });
}

// ==========================================================================
// RINGKASAN EKSEKUTIF OTOMATIS PER TAB (13 TAB)
// ==========================================================================

function computeMonevStats(tabObj) {
    var rs = (tabObj && tabObj.monitoring && tabObj.monitoring.monthlyRows) || [];
    var sum = 0, cnt = 0, met = 0, twS = [0, 0, 0, 0], twC = [0, 0, 0, 0];
    rs.forEach(function (r) {
        var x = calcMonevTriwulan(r);
        ['tw1', 'tw2', 'tw3', 'tw4'].forEach(function (k, i) { if (x[k] !== null) { twS[i] += x[k]; twC[i]++; } });
        if (x.thn !== null) { sum += x.thn; cnt++; if (x.thn >= (parseFloat(r.target) || 0)) met++; }
    });
    return {
        total: rs.length, measured: cnt, met: met,
        avg: cnt ? formatNumberID(sum / cnt, 1) : '-',
        tw: twS.map(function (s, i) { return twC[i] ? formatNumberID(s / twC[i], 1) : '-'; })
    };
}

function buildAutoExecSummaryData(tabId) {
    var t = getTabDef(tabId), c = state.cfg;
    if (tabId === 'induk') {
        var mods = MUTU_TABS.filter(function (x) { return !x.isInduk; });
        var filled = mods.filter(function (x) { return isTabFilled(x.id); }).length;
        var inms = collectCumulativeInmRows();
        var inmOk = inms.filter(function (x) { return x.status === 'Tercapai'; }).length;
        var imppWin = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || (state.induk.imppSel || [])[0];
        var sdcaTot = mods.reduce(function (a, x) { return a + ((state.tabs[x.id].standarBaru.rows || []).length); }, 0);
        var auT = (state.tabs.audit && state.tabs.audit.specs.aud_tem) || [];
        var auCl = auT.filter(function (x) { return /closed/i.test(x.ver || ''); }).length;
        var rowsI = [
            ['Konsolidasi 12 Tim Mutu', filled + '/12 Tim Mutu Terisi (5 Klaster ILP, PPI, KP, MFK, K3, ManRisk, SKM & Audit Internal)'],
            ['Kumulatif 6 INM Nasional', inmOk + '/6 INM mencapai target PMK 30/2022 (ditarik otomatis dari K2, K4, PPI, KP & SKM)'],
            ['IMPP Kesepakatan Semua Tim', imppWin ? (imppWin.kandidat + ' [' + imppWin.skor + ']') : 'Belum ditetapkan'],
            ['Risiko, Keselamatan & SKM', (state.tabs.manrisk.specs.mr_reg || []).length + ' Profil Risiko | ' + (state.tabs.mfk.specs.mfk_hva || []).length + ' HVA | ' + (state.tabs.k3.specs.k3_hra || []).length + ' HRA | ' + (state.tabs.kp.specs.kp_ikp || []).length + ' IKP'],
            ['Audit Internal & Standar SDCA', 'Temuan Audit Closed: ' + auCl + '/' + auT.length + ' | Total ' + sdcaTot + ' Dokumen SK/SOP Standar Baru (SDCA)']
        ];
        return {
            rows: rowsI,
            autoText: 'Laporan Induk Mutu ' + c.puskesmas + ' Tahun ' + c.tahun + ' menyatukan ' + rowsI[0][1] + '. Sebanyak ' + rowsI[1][1] + ', dengan IMPP terpilih "' + (imppWin ? imppWin.kandidat : '-') + '", serta ' + rowsI[4][1] + '.'
        };
    }

    var d = state.tabs[tabId], mv = computeMonevStats(d), uMeta = getUsgRankedMeta(d.usg);
    var topProb = uMeta.topIdx >= 0 ? d.usg.rows[uMeta.topIdx].masalah : (d.perumusan.rumusanMasalah || '-');
    var tema = d.perumusan.temaPerbaikan || '-';
    var eg = (d.evaluasi && d.evaluasi.initialGoal) || {};
    var evStr = (eg.sebelum || eg.sesudah) ? (formatNumberID(eg.sebelum) + (eg.satuan || '') + ' → ' + formatNumberID(eg.sesudah) + (eg.satuan || '') + ' (Target ' + formatNumberID(eg.target) + (eg.satuan || '') + ')') : '-';
    var trStr = 'TW I: ' + mv.tw[0] + ' | TW II: ' + mv.tw[1] + ' | TW III: ' + mv.tw[2] + ' | TW IV: ' + mv.tw[3] + ' (Thn: ' + mv.avg + ')';
    var inmStr = (d.specs.inm_tim || []).map(function (x) { return x.judul + ' (' + x.cap + ')'; }).join('; ');
    var rows = [
        ['Ruang Lingkup & Mandatori', t.nama + (inmStr ? ' | INM Melekat: ' + inmStr : '')],
        ['Prioritas #1 & Tema Perbaikan', topProb + ' | Tema: ' + tema],
        ['Indikator Mutu Ditetapkan', (d.profilIndikator && d.profilIndikator[0] ? d.profilIndikator[0].judul + ' (Target: ' + d.profilIndikator[0].target + ')' : d.initialGoal.labelIndikator || '-')],
        ['Tren Capaian TW I–IV', trStr + ' | Laporan Rutin Mandatori: ' + (t.rutinSecs || []).length + ' jenis'],
        ['Evaluasi & Standar SDCA', evStr + ' | ' + (d.plan5w2h || []).length + ' Plan 5W+2H & ' + (d.standarBaru.rows || []).length + ' SK/SOP SDCA']
    ];
    return {
        rows: rows,
        autoText: 'Ringkasan ' + t.nama + ' ' + c.puskesmas + ' Tahun ' + c.tahun + ': masalah prioritas #1 diintervensi melalui tema "' + tema + '" dengan tren capaian ' + trStr + ' (Evaluasi: ' + evStr + ') serta pembakuan ' + (d.standarBaru.rows || []).length + ' SK/SOP Standar Baru (SDCA).'
    };
}

// ==========================================================================
// PEMBENTUK STATE DEFAULT v3.0 (ORIENTASI DEFAULT PORTRAIT + EVALUASI TW I–IV)
// ==========================================================================

function createDefaultPqcdsmeItems() {
    return PQCDSME_DEFS.map(function (def) { return { kode: def.kode, relevansi: 'Terkait Langsung', kondisiSaatIni: '', targetKontribusi: '' }; });
}

function createDefaultTimelineRows(pjName) {
    return [
        ['Bab I', 'Pendahuluan & Pengumpulan Data Dasar'],
        ['Bab II', 'Sumber Masalah, Mandatori Tim & Prioritas USGF'],
        ['Bab III', 'Tema, Profil Indikator Mutu, PQCDSME, 5 Whys & Verifikasi'],
        ['Bab IV', 'Solusi CARL, Rencana 5W+2H & Initial Goal'],
        ['Bab V', 'Implementasi Perbaikan & Mitigasi (Do)'],
        ['Bab VI', 'Monitoring Bulanan, Laporan Rutin & Evaluasi TW I–IV (Check)'],
        ['Bab VII', 'Evaluasi Tahunan (Pareto & Analisis Dampak)'],
        ['Bab VIII', 'Penetapan Standar Baru (SDCA) & Prototype']
    ].map(function (b) {
        return { bab: b[0], tahapan: b[1], pj: pjName || '', planSlots: new Array(12).fill(false), actualSlots: new Array(12).fill(false), status: 'Tepat Waktu', catatan: '', catatanRealisasi: '' };
    });
}

function createDefaultTriwulanEval() {
    return ['Triwulan I (Jan–Mar)', 'Triwulan II (Apr–Jun)', 'Triwulan III (Jul–Sep)', 'Triwulan IV (Okt–Des)'].map(function (lbl, i) {
        return {
            tw: 'TW ' + ROMAN_NUMERALS[i], periode: lbl,
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: '', hambatan: '', caraMengatasi: ''
        };
    });
}

function createEmptyTabState(tDef) {
    var specs = {}, rutin = {};
    (tDef.mandSecs || []).forEach(function (k) { specs[k] = []; });
    (tDef.rutinSecs || []).forEach(function (k) { rutin[k] = []; });
    return {
        id: tDef.id,
        judul: 'PROGRAM, ANALISIS MUTU & MONITORING EVALUASI ' + tDef.nama.toUpperCase(),
        subjudul: tDef.reg,
        pj: tDef.pj || '',
        penyusun: tDef.pj || '',
        tanggal: getTodayISO(),
        executionMode: 'individu',
        team: { namaTim: '', members: [] },
        ringkasanNarasi: '',
        opts: { showCover: true, showKop: true, showPengesahan: true, showDaftarIsi: true, showRingkasan: true, showTtdAkhir: true, showTtdDinkes: false, showFooter: true },
        approvals: { tema: true, akar: true, planning: true, evaluasi: true, sdca: true },
        // DEFAULT PORTRAIT UNTUK MAYORITAS BAB & TABEL; LANDSCAPE HANYA YANG BERKOLOM LEBAR
        orientasi: {
            bab1: 'portrait', bab2: 'portrait', bab3: 'portrait', bab4: 'portrait',
            bab5: 'portrait', bab6: 'portrait', bab7: 'portrait', bab8: 'portrait', bab9: 'portrait',
            tqm_tl_plan: 'landscape', tqm_akar: 'landscape', tqm_5w2h: 'landscape',
            profil_mutu: 'landscape', monev_monthly: 'landscape', prototype: 'landscape',
            timeline: 'landscape', meetings: 'landscape', sec_mfk_hva: 'landscape',
            sec_mr_fmea: 'landscape', sec_aud_rnc: 'landscape', sec_aud_tem: 'landscape'
        },
        // KONTROL SAMBUNG / PISAH HALAMAN PER SUB-BAB & TABEL (false = terpisah halaman secara default)
        joins: {},
        pendahuluan: { latarBelakang: '', tujuan: '', manfaat: '', dasarHukum: '' },
        specs: specs,
        rutin: rutin,
        profilIndikator: [], // Lahir di Bab III dari Tema Prioritas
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
            triwulanEval: createDefaultTriwulanEval(),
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
        judul: 'LAPORAN INDUK PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS',
        subjudul: 'Konsolidasi 12 Tim Mutu, Penetapan IMPP Kesepakatan Semua Tim & Rekap Kumulatif 6 INM',
        tanggal: getTodayISO(),
        penyusun: 'Ketua Tim Mutu & Seluruh Tim Mutu UPTD Puskesmas Jambesari',
        ringkasanNarasi: '',
        opts: { showCover: true, showKop: true, showPengesahan: true, showDaftarIsi: true, showRingkasan: true, showTtdAkhir: true, showTtdDinkes: false, showFooter: true },
        orientasi: { i1: 'portrait', i2: 'landscape', i3: 'portrait', i4: 'portrait', i5: 'portrait', i6: 'portrait', i_impp_prof: 'landscape', i_sdca: 'landscape' },
        joins: {},
        imppSel: [],
        imppProfil: [],
        imppMonthly: [],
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
            pemda: 'PEMERINTAH KABUPATEN BONDOWOSO', dinas: 'DINAS KESEHATAN',
            puskesmas: 'UPTD PUSKESMAS JAMBESARI',
            alamat1: 'Jl. Raya Jambesari, Kec. Jambesari Darussholah, Kabupaten Bondowoso 68263',
            alamat2: 'Email: puskesmasjambesari@gmail.com | Laman: puskesmasjambesari.github.io',
            kota: 'Bondowoso', tahun: '2027', tahunData: '2026',
            pimpinanJabatan: 'Kepala Puskesmas', kaPuskesmas: 'drg. Noeri Rustianti', nipKa: '19761018 200604 2 015',
            pjJabatan: 'Ketua Tim Mutu Puskesmas', pjNama: 'Anwar Hidayat, Amd.Kep', pjNip: '19811230 200312 1 002',
            kaDinkes: '', nipKaDinkes: ''
        },
        tabs: tabs,
        induk: createEmptyIndukState()
    };
}

function isTabFilled(tabId) {
    var d = state && state.tabs && state.tabs[tabId];
    if (!d) return false;
    return !!(d.pendahuluan && (d.pendahuluan.latarBelakang || '').trim()) ||
        (d.plan5w2h || []).some(function (p) { return (p.what || '').trim() !== ''; }) ||
        Object.keys(d.specs || {}).some(function (k) { return (d.specs[k] || []).length > 0; });
}

function _clearObjTextOnly(obj, preserve) {
    if (!obj || typeof obj !== 'object') return;
    preserve = preserve || {};
    Object.keys(obj).forEach(function (k) {
        if (preserve[k]) return;
        var v = obj[k];
        if (Array.isArray(v)) obj[k] = v.map(function (x) { return typeof x === 'boolean' ? false : (typeof x === 'number' ? 0 : ''); });
        else if (typeof v === 'boolean') obj[k] = false;
        else if (typeof v === 'number') obj[k] = 0;
        else if (typeof v === 'string') obj[k] = '';
    });
}

function clearTabTextPreserveStructure(tabId) {
    if (tabId === 'induk') {
        var ind = state.induk;
        ind.ringkasanNarasi = ''; ind.analisisIlp = ''; ind.evaluasiTahunan = ''; ind.rekomendasiRtl = ''; ind.penutup = '';
        (ind.imppSel || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
        (ind.imppProfil || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
        (ind.imppMonthly || []).forEach(function (r) { r.nama = ''; r.target = 0; r.months = new Array(12).fill(''); });
        return;
    }
    var d = state.tabs[tabId]; if (!d) return;
    d.ringkasanNarasi = ''; d.pendahuluan = { latarBelakang: '', tujuan: '', manfaat: '', dasarHukum: '' };
    Object.keys(d.specs || {}).forEach(function (k) { (d.specs[k] || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kd: 1, kode: 1 }); }); });
    Object.keys(d.rutin || {}).forEach(function (k) { (d.rutin[k] || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); }); });
    (d.profilIndikator || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
    ['potensial', 'identifikasi', 'solusi', 'plan5w2h'].forEach(function (p) { (d[p] || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kodeAkar: 1 }); }); });
    (d.usg.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
    d.perumusan = { usgTopId: '', rumusanMasalah: '', temaPerbaikan: '', judulPerbaikan: '' };
    d.pqcdsme.ringkasan = ''; (d.pqcdsme.items || []).forEach(function (it) { it.kondisiSaatIni = ''; it.targetKontribusi = ''; });
    d.timeline.ringkasanRealisasi = ''; (d.timeline.rows || []).forEach(function (r) { r.planSlots = r.planSlots.map(function () { return false; }); r.actualSlots = r.actualSlots.map(function () { return false; }); r.catatan = ''; r.catatanRealisasi = ''; });
    d.akar.head = ''; d.akar.treeDampak = ''; (d.akar.branches || []).forEach(function (b) { _clearObjTextOnly(b, { id: 1, kode: 1, kategori: 1 }); });
    d.verifikasi.kesimpulan = ''; (d.verifikasi.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, branchId: 1, kode: 1, kategori: 1 }); });
    d.initialGoal = { labelIndikator: '', baselineNum: 0, targetNum: 100, unit: '%', smart: { s: '', m: '', a: '', r: '', t: '' }, smartNarasi: '' };
    d.implementasi.ringkasan = ''; (d.implementasi.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kodeAkar: 1 }); });
    (d.monitoring.monthlyRows || []).forEach(function (r) { r.nama = ''; r.target = 0; r.months = new Array(12).fill(''); });
    (d.monitoring.checklist || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kodeAkar: 1 }); });
    (d.monitoring.triwulanEval || []).forEach(function (r) { r.kesimpulan = ''; r.hambatan = ''; r.caraMengatasi = ''; });
    d.monitoring.kesimpulan = ''; d.monitoring.rtl = '';
    (d.evaluasi.intermediate || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kodeAkar: 1 }); });
    d.evaluasi.initialGoal = { uraian: '', sebelum: 0, target: 100, sesudah: 0, satuan: '%', tercapai: true };
    d.evaluasi.kesimpulan = ''; d.evaluasi.dampakPositif = ''; d.evaluasi.peluangPengembangan = ''; d.evaluasi.dampakNegatif = ''; d.evaluasi.upayaMitigasi = '';
    d.standarBaru.pernyataan = ''; (d.standarBaru.rows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kodeAkar: 1 }); });
    d.prototype.judul = ''; d.prototype.inputKondisi = []; d.prototype.outputMutu = []; d.prototype.outcomeDampak = []; d.prototype.narasi = '';
    d.penutup = '';
}

function clearAllTextPreserveStructure() { MUTU_TABS.forEach(function (t) { clearTabTextPreserveStructure(t.id); }); }

var state = createInitialState();
