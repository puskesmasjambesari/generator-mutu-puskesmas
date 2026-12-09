// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.1 by Anwar Hidayat
// FILE 1/8 JS: js/mutu-core.js
// Pembaruan v4.1:
// - Cover s.d. Bab I & Penutup default Portrait; Bab II–IV & Lampiran Landscape
// - Label "Tahunan" (tanpa "(TW IV)") & hapus "(PDSA Ringkas)"
// - Pemisahan Profil/Target (Bab II) vs Capaian/Kegiatan (Bab III) pada KP & SKM
// - Kategori Indikator (INM / IMPP / IMPEL / TEKNIS) untuk warna fill & label jelas
// - Generator RTM Otomatis per Triwulan (RTM Awal Tahun + RTM TW II–IV) dari 12 Tab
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

var REPORT_PERIODS = {
    tw1:     { key: 'tw1',     short: 'TW I',    docTag: 'TRIWULAN I',               label: 'Triwulan I (Januari – Maret)',              months: [0, 1, 2],                         twCount: 1, twKey: 'tw1' },
    tw2:     { key: 'tw2',     short: 'TW II',   docTag: 'TRIWULAN II (SEMESTER I)', label: 'Triwulan II / Semester I (Januari – Juni)', months: [0, 1, 2, 3, 4, 5],                twCount: 2, twKey: 'tw2' },
    tw3:     { key: 'tw3',     short: 'TW III',  docTag: 'TRIWULAN III',             label: 'Triwulan III (Januari – September)',        months: [0, 1, 2, 3, 4, 5, 6, 7, 8],       twCount: 3, twKey: 'tw3' },
    tahunan: { key: 'tahunan', short: 'Tahunan', docTag: 'TAHUNAN',                  label: 'Tahunan (Januari – Desember)',              months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], twCount: 4, twKey: 'tw4' }
};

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

var MUTU_TABS = [
    { id: 'klaster1', no: 1,  short: 'Klaster 1',   nama: 'Tim Mutu Klaster 1 (Manajemen — IMPEL)',          reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                 pj: 'PJ Mutu Klaster 1 (Manajemen)',       inmCodes: [],               mandSecs: ['impel_ilp'],                                                     rutinSecs: ['rutin_klaster'], guide: 'Isi Profil IMPEL Klaster 1 (Bab II), input capaian bulanan & rekap TW (Bab III), lalu lengkapi Evaluasi, Hambatan & RTL (Bab IV).' },
    { id: 'klaster2', no: 2,  short: 'Klaster 2',   nama: 'Tim Mutu Klaster 2 (Ibu, Anak & Remaja — IMPEL & INM 5)', reg: 'Permenkes 19/2024 (ILP) & Permenkes 30/2022 (INM ANC)', pj: 'PJ Mutu Klaster 2 (Ibu/Anak/Remaja)', inmCodes: ['INM5'],      mandSecs: ['impel_ilp', 'inm_tim'],                                          rutinSecs: ['rutin_klaster'], guide: 'Kelola IMPEL Klaster 2 + INM 5 (ANC Standar). Data bulanan INM 5 otomatis naik ke Laporan Induk & RTM.' },
    { id: 'klaster3', no: 3,  short: 'Klaster 3',   nama: 'Tim Mutu Klaster 3 (Usia Dewasa & Lansia — IMPEL)', reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',               pj: 'PJ Mutu Klaster 3 (Dewasa/Lansia)',   inmCodes: [],               mandSecs: ['impel_ilp'],                                                     rutinSecs: ['rutin_klaster'], guide: 'Kelola IMPEL PTM, Lansia & Keswa Klaster 3, input bulanan, lalu catat hasil monev, hambatan & RTL tiap triwulan.' },
    { id: 'klaster4', no: 4,  short: 'Klaster 4',   nama: 'Tim Mutu Klaster 4 (P2M & Kesling — IMPEL & INM 4)', reg: 'Permenkes 19/2024 (ILP) & Permenkes 30/2022 (INM TB SO)', pj: 'PJ Mutu Klaster 4 (P2M & Kesling)', inmCodes: ['INM4'],      mandSecs: ['impel_ilp', 'inm_tim'],                                          rutinSecs: ['rutin_klaster'], guide: 'Kelola IMPEL Klaster 4 + INM 4 (TB SO). Capaian bulanan TB SO otomatis masuk rekap 6 INM di Laporan Induk & RTM.' },
    { id: 'lintas',   no: 5,  short: 'Lintas Kl.',  nama: 'Tim Mutu Lintas Klaster (IMPEL & IMPP RME)',      reg: 'Permenkes No. 19 Tahun 2024 tentang ILP',                 pj: 'PJ Mutu Lintas Klaster',              inmCodes: [],               mandSecs: ['impel_ilp'],                                                     rutinSecs: ['rutin_klaster'], guide: 'Pantau IMPEL IGD, Rawat Inap, Farmasi, Lab & IMPP Kelengkapan RME, lalu lengkapi evaluasi & RTL triwulanan.' },
    { id: 'ppi',      no: 6,  short: 'Tim PPI',     nama: 'Tim PPI (3 ICRA, INM 1–2 & Laporan Rutin PPI)',   reg: 'Permenkes 27/2017 (PPI) & Permenkes 30/2022 (INM)',       pj: 'Koordinator / Tim PPI',               inmCodes: ['INM1', 'INM2'], mandSecs: ['inm_tim', 'icra_prg', 'icra_kon', 'icra_out'],                   rutinSecs: ['rutin_ppi_hais', 'rutin_ppi_audit', 'rutin_ppi_pajanan', 'rutin_ppi_diklat', 'rutin_ppi_klb'], guide: 'Bab II: Profil INM 1–2 & 3 ICRA. Bab III: Capaian Bulanan/TW & 5 Laporan Rutin (HAIs, Audit, Pajanan, Diklat, KLB).' },
    { id: 'kp',       no: 7,  short: 'Tim KP',      nama: 'Tim Keselamatan Pasien (7 Std, 7 Lkg, 6 SKP, IKP & Budaya)', reg: 'Permenkes 11/2017 (KP) & Permenkes 30/2022 (INM 3)', pj: 'Koordinator Keselamatan Pasien',   inmCodes: ['INM3'],      mandSecs: ['inm_tim', 'kp_std_prof', 'kp_skp_prof', 'kp_ikp_prof', 'kp_bud_prof'], rutinSecs: ['rutin_kp_std', 'rutin_kp_skp', 'rutin_kp_ikp', 'rutin_kp_edukasi', 'rutin_kp_budaya'], guide: 'Bab II berisi Profil & Target (7 Std/Lkg, 6 SKP, IKP/IKD & Budaya KP); Bab III berisi Capaian & Kegiatan aktual tim.' },
    { id: 'mfk',      no: 8,  short: 'Tim MFK',     nama: 'Tim MFK (HVA Kaiser & 7 Indikator Utama MFK)',    reg: 'Standar Akreditasi MFK (KMK 165/2023) & Kaiser HVA',      pj: 'Koordinator MFK Puskesmas',           inmCodes: [],               mandSecs: ['mfk_hva'],                                                       rutinSecs: ['rutin_mfk_inspeksi', 'rutin_mfk_7ind'], guide: 'Bab II: Profil & HVA Kaiser (4 Dimensi). Bab III: Capaian Bulanan/TW, Inspeksi Fasilitas & 7 Indikator Utama MFK.' },
    { id: 'k3',       no: 9,  short: 'Tim K3',      nama: 'Tim K3 (HRA & 11 Indikator K3 Fasyankes)',        reg: 'Permenkes No. 52 Tahun 2018 tentang K3 Fasyankes',        pj: 'Koordinator K3 Puskesmas',            inmCodes: [],               mandSecs: ['k3_hra'],                                                        rutinSecs: ['rutin_k3_inspeksi', 'rutin_k3_sehat', 'rutin_k3_insiden', 'rutin_k3_11ind'], guide: 'Bab II: Profil & HRA (5 Bahaya). Bab III: Inspeksi K3, MCU/Kebugaran, Insiden KAK/PAK/Near Miss & 11 Indikator K3.' },
    { id: 'manrisk',  no: 10, short: 'Tim ManRisk', nama: 'Tim Manajemen Risiko (Profil Risiko & FMEA)',     reg: 'Permenkes No. 25/2019 & ISO 31000',                       pj: 'Koordinator Manajemen Risiko',        inmCodes: [],               mandSecs: ['mr_reg', 'mr_fmea'],                                             rutinSecs: ['rutin_mr_reaktif', 'rutin_mr_mitigasi', 'rutin_mr_fmea'], guide: 'Bab II: Register–Profil Risiko & FMEA. Bab III: Investigasi Risiko Reaktif, Progres Mitigasi & Pemantauan FMEA.' },
    { id: 'skm',      no: 11, short: 'Tim SKM',     nama: 'Tim SKM & Pengaduan (9 Unsur & INM 6)',           reg: 'PermenPANRB 14/2017 (SKM) & Permenkes 30/2022 (INM 6)',   pj: 'PJ Survei SKM & Pengaduan',           inmCodes: ['INM6'],         mandSecs: ['inm_tim', 'skm_prof', 'keluhan_prof'],                           rutinSecs: ['rutin_skm_9', 'rutin_keluhan', 'rutin_skm_aduan'], guide: 'Bab II berisi Profil & Target (INM 6, 9 Unsur SKM & SLA Keluhan); Bab III berisi Hasil Survei SKM 9 Unsur & Register Keluhan.' },
    { id: 'audit',    no: 12, short: 'Audit Int.',  nama: 'Tim Audit Internal & Tindak Lanjut RTM',          reg: 'Permenkes 34/2022 & Pedoman Audit Internal FKTP',         pj: 'Ketua Tim Audit Internal',            inmCodes: [],               mandSecs: ['aud_rnc', 'aud_til', 'aud_tem', 'aud_rtm'],                      rutinSecs: ['rutin_audit_progres'], guide: 'Klik "Tarik Indikator" untuk objek audit SOP (Wajib INM, IMPP, PPI + Prioritas IMPEL) -> Daftar Tilik -> Temuan LKS & RTM.' },
    { id: 'induk',    no: 13, short: 'Lap. Induk',  nama: 'Laporan Induk Ketua Tim Mutu (IMPP, 6 INM & RTM)', reg: 'Konsolidasi 12 Tim Mutu, Penetapan IMPP, 6 INM & Hasil RTM', pj: 'Ketua Tim Mutu Puskesmas',        inmCodes: [],               mandSecs: [], rutinSecs: [], isInduk: true, guide: 'Gabungkan CSV 12 Tim (Smart-Merge), tarik otomatis Lampiran Hasil RTM per Triwulan, lalu cetak Laporan Induk TW I–Tahunan.' }
];

var MUTU_STEPS = [
    { id: 'step1', label: '1. Profil & Mandatori' },
    { id: 'step2', label: '2. Bulanan & Rutin' },
    { id: 'step3', label: '3. Evaluasi, RTL & Lamp.' }
];

function getTabDef(id) {
    for (var i = 0; i < MUTU_TABS.length; i++) if (MUTU_TABS[i].id === id) return MUTU_TABS[i];
    return MUTU_TABS[0];
}

function getPeriodMeta(pKey) { return REPORT_PERIODS[pKey || currentPeriod] || REPORT_PERIODS.tahunan; }

// ==========================================================================
// SKEMA INSTRUMEN AKREDITASI v4.1 (DEFAULT LANDSCAPE; PEMISAHAN PROFIL VS CAPAIAN)
// ==========================================================================

function _defSchema(title, specStr, calcKey, defaultOrient) {
    var optMap = { '@KL': KLASTER_ILP, '@SKP': SKP_BAKU };
    return {
        title: title, calc: calcKey || '', orient: defaultOrient || 'landscape',
        fields: specStr.split('|').map(function (seg) {
            var p = seg.split(':'), tp = p[2] || 'text';
            var f = { k: p[0], l: p[1], t: tp === 'n' ? 'num' : (tp === 's' ? 'sel' : tp) };
            if (tp === 'n' && p[3]) { var bd = p[3].split('-'); f.min = parseFloat(bd[0]); f.max = parseFloat(bd[1]); }
            if (tp === 's') f.opts = optMap[p[3]] || (p[3] ? p[3].split(';') : []);
            return f;
        })
    };
}

var SPEC_SCHEMAS = {
    // --- PROFIL INDIKATOR & MANDATORI AWAL TAHUN (BAB II) ---
    inm_tim: _defSchema('Profil & Target [INM] Melekat pada Tim (PMK 30/2022)', 'kode:Kode INM|judul:Judul Indikator [INM]|target:Target Nasional|cap:Baseline Thn Lalu|sop:Judul SOP Acuan|ket:Keterangan', '', 'landscape'),
    profil_mutu: _defSchema('Profil Indikator Mutu Tim (INM / IMPP / IMPEL / Teknis)', 'kat:Kategori:s:INM;IMPP;IMPEL;TEKNIS|klaster:Unit / Klaster:s:@KL|judul:Judul Indikator Mutu|dimensi:Dimensi:s:Efektif;Keselamatan;Berorientasi Pasien;Tepat Waktu;Efisien;Adil;Terintegrasi|tujuan:Tujuan|do:Definisi Operasional:ta|num:Numerator|den:Denominator|target:Target|frek:Frekuensi|pj:PJ', '', 'landscape'),
    impp_sel: _defSchema('Penetapan [IMPP] Kesepakatan Semua Tim (Metode 3H + 1P)', 'klaster:Tim / Klaster:s:@KL|kandidat:Kandidat Indikator [IMPP]:ta|hr:High Risk (1-5):n:1-5|hv:High Volume (1-5):n:1-5|hc:High Cost (1-5):n:1-5|pp:Problem Prone (1-5):n:1-5|skor:Skor & Rank:ro|sop:SOP Acuan|sepakat:Disepakati IMPP:chk', 'impp', 'landscape'),
    impel_ilp: _defSchema('Pemetaan Sub-Klaster ILP & Layanan Prioritas [IMPEL]', 'sub:Sub-Klaster / Unit [IMPEL]|pjSub:PJ Sub-Klaster|layanan:Paket Layanan ILP|cap:Baseline Thn Lalu|target:Target Standar|sop:SOP Utama Terkait', '', 'landscape'),

    // PPI Bab II
    icra_prg: _defSchema('Analisis ICRA Program PPI (Probabilitas × Dampak × Sistem)', 'risiko:Potensi Risiko Infeksi:ta|p:Prob (1-5):n:1-5|d:Damp (1-5):n:1-5|s:Sist (1-5):n:1-5|skor:Skor & Level:ro|mit:Rencana Mitigasi:ta', 'icraP', 'landscape'),
    icra_kon: _defSchema('Analisis ICRA Konstruksi / Renovasi', 'proyek:Lokasi / Proyek|tipe:Tipe:s:A;B;C;D|grp:Risiko Pasien:s:Rendah;Sedang;Tinggi;Sangat Tinggi|kelas:Kelas Kontrol:ro|mit:Pengendalian Infeksi:ta', 'icraK', 'landscape'),
    icra_out: _defSchema('Analisis ICRA Outbreak / KLB Infeksi', 'risiko:Potensi Outbreak / KLB|p:Prob (1-5):n:1-5|d:Damp (1-5):n:1-5|s:Siap (1-5):n:1-5|skor:Skor & Level:ro|mit:Respon Cepat & Isolasi:ta', 'icraP', 'landscape'),

    // KP Bab II (KHUSUS PROFIL & TARGET)
    kp_std_prof: _defSchema('Profil & Target 7 Standar dan 7 Langkah Keselamatan Pasien', 'jns:Kelompok:s:7 Standar KP;7 Langkah KP|elemen:Uraian Standar / Langkah KP:ta|target:Target Pemenuhan|bukti:Bukti Wajib Akreditasi|pj:PJ', '', 'landscape'),
    kp_skp_prof: _defSchema('Profil & Target 6 Sasaran Keselamatan Pasien (SKP)', 'skp:Sasaran Keselamatan Pasien:s:@SKP|ind:Indikator Pengukuran|target:Target Standar|frek:Frekuensi Ukur|sop:Judul SOP Acuan', '', 'landscape'),
    kp_ikp_prof: _defSchema('Profil & Target Pelaporan Insiden Keselamatan Pasien (IKP / IKD)', 'jns:Jenis IKP/IKD:s:Sentinel;KTD;KTC;KNC;KPCS|def:Definisi Operasional:ta|sla:Target Batas Lapor|inv:Target Investigasi & Pita Grading|target:Target Kejadian', '', 'landscape'),
    kp_bud_prof: _defSchema('Profil & Target Survei Budaya Keselamatan Pasien (Tahunan)', 'dim:Dimensi Budaya KP|do:Fokus Pengukuran Dimensi:ta|target:Target Respon Positif (%)|frek:Jadwal Survei|sas:Sasaran Responden', '', 'landscape'),

    // MFK, K3, ManRisk Bab II
    mfk_hva: _defSchema('Analisis HVA Kaiser Permanente (Alam, Teknologi, Manusia, Hazmat)', 'kat:Dimensi:s:Alam;Teknologi;Manusia;Hazmat|kjd:Kejadian Bahaya|p:P(0-3):n:0-3|hm:Mns:n:0-3|pr:Prp:n:0-3|bs:Lyn:n:0-3|ks:Siap:n:0-3|in:Int:n:0-3|ek:Eks:n:0-3|ris:% Risiko:ro|mit:Mitigasi MFK:ta', 'hva', 'landscape'),
    k3_hra: _defSchema('Analisis HRA K3 Puskesmas & Hierarki Pengendalian 5-Tingkat', 'unit:Unit / Lokasi|kat:Bahaya:s:Fisik;Kimia;Biologi;Ergonomi;Psikososial|sbr:Sumber Bahaya|p:P(1-5):n:1-5|s:S(1-5):n:1-5|lvl:Level:ro|hrk:Hierarki:s:Eliminasi;Substitusi;Rekayasa Teknik;Administratif;APD|mit:Pengendalian K3:ta', 'hra', 'landscape'),
    mr_reg: _defSchema('Register, Grading & Profil Risiko Lintas Klaster ILP', 'kl:Klaster / Unit:s:@KL|ris:Pernyataan Risiko:ta|ak:Penyebab Utama|p:P(1-5):n:1-5|d:D(1-5):n:1-5|grd:Grading:ro|mit:Mitigasi Risiko:ta|pj:PJ', 'mr', 'landscape'),
    mr_fmea: _defSchema('Analisis Proaktif FMEA (S × O × D = RPN Awal & Pasca Redesain)', 'prs:Proses Kritis|mod:Modus Kegagalan|efk:Dampak|s:S1:n:1-10|o:O1:n:1-10|d:D1:n:1-10|rpn:RPN1:ro|red:Redesain:ta|s2:S2:n:1-10|o2:O2:n:1-10|d2:D2:n:1-10|rpn2:RPN2:ro', 'fmea', 'landscape'),

    // SKM Bab II (KHUSUS PROFIL & TARGET)
    skm_prof: _defSchema('Profil & Target 9 Unsur Survei Kepuasan Masyarakat (SKM)', 'kd:Kode|uns:Unsur Pelayanan (PermenPANRB 14/2017)|do:Fokus Penilaian Unsur:ta|target:Target IKM (>= 76,61)|frek:Frekuensi & Metode', '', 'landscape'),
    keluhan_prof: _defSchema('Profil Kanal Pengaduan & Target SLA Manajemen Keluhan', 'knl:Kanal Pengaduan|grd:Kategori Grading Warna:s:Hijau (Ringan);Kuning (Sedang);Merah (Kritis)|sla:Target SLA Respon & Tuntas|pj:PJ Pengelola|sop:SOP Acuan', '', 'landscape'),

    // Audit Internal Bab II
    aud_rnc: _defSchema('Rencana Audit Internal Berbasis Kinerja Indikator (INM, IMPP, IMPEL) & SOP', 'kat:Kategori Audit:s:Wajib (INM);Wajib (IMPP);Wajib (PPI);Prioritas (IMPEL);Prioritas (Risiko/SKP/MFK/K3)|unit:Tim / Klaster|ind:Indikator Acuan & Capaian Lalu:ta|sop:Judul SOP / Prosedur Diaudit:ta|aud:Auditor|jdw:Jadwal|mtd:Metode:s:Observasi SOP;Simulasi Prosedur;Telusur RME/Dokumen;Wawancara', '', 'landscape'),
    aud_til: _defSchema('Daftar Tilik Audit Kepatuhan Langkah Kritis Prosedur / SOP', 'unit:Unit & Indikator|sop:Judul SOP Diaudit|krt:Langkah Kritis SOP (Kriteria):ta|mtd:Metode:s:Observasi Langsung;Simulasi;Telusur RME;Wawancara|patuh:Kepatuhan (% / n)|fkt:Fakta Objektif Lapangan:ta|st:Status:s:Sesuai;Tidak Sesuai;Observasi', '', 'landscape'),
    aud_tem: _defSchema('Temuan Audit (LKS), Analisis Akar SOP, Rekomendasi & Verifikasi RTL', 'unit:Unit & SOP|tem:Ketidaksesuaian Prosedur:ta|kat:Kat:s:Mayor;Minor;Observasi|akr:Penyebab:ta|rek:Rekomendasi / Revisi SOP:ta|rtl:RTL Auditee & Target:ta|pj:PJ|ver:Verifikasi:s:Closed (Tuntas);Open (Proses)', '', 'landscape'),
    aud_rtm: _defSchema('Tindak Lanjut Audit Internal pada Rapat Tinjauan Manajemen (RTM)', 'ag:Agenda Masukan Audit & Mutu:ta|anl:Analisis Pembahasan RTM:ta|kep:Keputusan & Dukungan Pimpinan:ta|pj:PJ|tgt:Batas Waktu|st:Status:s:Selesai;Proses', '', 'landscape'),

    // --- CAPAIAN & LAPORAN RUTIN MANDATORI MELEKAT PER TIM (BAB III) ---
    rutin_klaster: _defSchema('Laporan Rutin Capaian Mutu Per Sub-Klaster ILP [IMPEL]', 'sub:Sub-Klaster / Indikator [IMPEL]|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Kesimpulan & RTL:ta', '', 'landscape'),
    rutin_ppi_hais: _defSchema('Laporan Rutin Surveilans HAIs (Phlebitis, IDO, ISK)', 'jns:Jenis HAIs|den:Jml Tindakan/Hari Rawat|kasus:Kasus|rate:Rate (%)|tgt:Standar|rtl:Tindak Lanjut PPI:ta', '', 'landscape'),
    rutin_ppi_audit: _defSchema('Laporan Rutin Monitoring & Audit PPI', 'area:Area / Elemen Audit PPI|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|rtl:Perbaikan Temuan:ta', '', 'landscape'),
    rutin_ppi_pajanan: _defSchema('Laporan Rutin Insiden Pajanan PPI (NSI / Percikan)', 'tgl:Periode / Tgl|unit:Unit|jns:Jenis Pajanan|tind:Penanganan & PPP:ta|st:Status:s:Nihil;Tuntas;Pemantauan', '', 'landscape'),
    rutin_ppi_diklat: _defSchema('Laporan Rutin Diklat & Edukasi PPI', 'keg:Kegiatan Diklat / Edukasi|sas:Sasaran|jml:Peserta|jdw:Waktu|hsl:Evaluasi:ta', '', 'landscape'),
    rutin_ppi_klb: _defSchema('Laporan Rutin Pemantauan & Respon KLB Infeksi', 'per:Periode|kjd:Potensi / Kejadian KLB|rsp:Langkah Isolasi & PE:ta|st:Status:s:Nihil KLB;Terkendali;Pemantauan', '', 'landscape'),

    // KP Bab III (CAPAIAN & KEGIATAN AKTUAL)
    rutin_kp_std: _defSchema('Laporan Capaian Implementasi 7 Standar & 7 Langkah KP', 'jns:Kelompok:s:7 Standar KP;7 Langkah KP|elemen:Uraian Standar / Langkah:ta|st:Status:s:Terlaksana;Sebagian;Belum|bukti:Bukti Implementasi Aktual|rtl:Tindak Lanjut:ta', '', 'landscape'),
    rutin_kp_skp: _defSchema('Laporan Capaian 6 Sasaran Keselamatan Pasien (SKP)', 'skp:Sasaran Keselamatan Pasien:s:@SKP|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Analisis & RTL', '', 'landscape'),
    rutin_kp_ikp: _defSchema('Laporan Kejadian / Register Insiden Keselamatan Pasien (IKP / IKD)', 'tgl:Tanggal|unit:Unit|jns:Jenis:s:Sentinel;KTD;KTC;KNC;KPCS|uraian:Kronologi Insiden:ta|p:Prob(1-5):n:1-5|d:Damp(1-5):n:1-5|grd:Grading & Tindakan:ro|rtl:Investigasi / RCA & RTL:ta', 'ikp', 'landscape'),
    rutin_kp_edukasi: _defSchema('Laporan Kegiatan Edukasi Keselamatan Pasien & Keluarga', 'topik:Materi Edukasi KP|unit:Unit|sas:Sasaran|jml:Peserta|ev:Evaluasi Pemahaman', '', 'landscape'),
    rutin_kp_budaya: _defSchema('Hasil Survei & Evaluasi Budaya Keselamatan Pasien (Tahunan)', 'dim:Dimensi Budaya KP|resp:Responden|skor:Respon Positif (%)|tgt:Target|rtl:RTL Penguatan Budaya:ta', '', 'landscape'),

    // MFK, K3, ManRisk Bab III
    rutin_mfk_inspeksi: _defSchema('Laporan Rutin Inspeksi Keselamatan & Keamanan Fasilitas', 'per:Periode|area:Area Diinspeksi|tem:Temuan Kondisi:ta|tl:Tindak Lanjut:ta|st:Status:s:Aman/Laik;Proses Perbaikan', '', 'landscape'),
    rutin_mfk_7ind: _defSchema('Laporan Rutin 7 Indikator Utama MFK', 'ind:7 Program / Indikator Utama MFK|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Keterangan & RTL', '', 'landscape'),
    rutin_k3_inspeksi: _defSchema('Laporan Rutin Inspeksi K3 Berkala Ruang Layanan', 'per:Periode|unit:Ruang / Unit|tem:Temuan Bahaya K3:ta|tl:Tindakan Korektif:ta|st:Status:s:Memenuhi;Perbaikan', '', 'landscape'),
    rutin_k3_sehat: _defSchema('Laporan Rutin Kesehatan, MCU & Kebugaran Karyawan', 'keg:Program Kesehatan / Kebugaran|sas:Sasaran|cap:Capaian|hsl:Hasil & RTL:ta', '', 'landscape'),
    rutin_k3_insiden: _defSchema('Laporan Rutin Insiden Kecelakaan Kerja, PAK & Near Miss', 'tgl:Periode|jns:Kategori:s:Kecelakaan Kerja;PAK;Near Miss;Nihil|unit:Unit|ur:Uraian & Penanganan:ta|st:Status:s:Nihil;Tuntas;Pemantauan', '', 'landscape'),
    rutin_k3_11ind: _defSchema('Laporan Rutin 11 Indikator K3 Fasyankes (PMK 52/2018)', 'ind:Indikator K3 Fasyankes|tgt:Target|tw1:TW I|tw2:TW II|tw3:TW III|tw4:TW IV|ket:Keterangan / RTL', '', 'landscape'),
    rutin_mr_reaktif: _defSchema('Laporan Rutin Investigasi Risiko Reaktif', 'tgl:Tanggal|unit:Unit|kjd:Kejadian Reaktif:ta|inv:Hasil Investigasi:ta|tl:Tindak Lanjut:ta', '', 'landscape'),
    rutin_mr_mitigasi: _defSchema('Laporan Rutin Penanganan & Mitigasi Profil Risiko', 'ris:Risiko Prioritas|lvl:Level Awal|mit:Realisasi Mitigasi:ta|res:Residual|st:Status:s:Terkendali;Proses', '', 'landscape'),
    rutin_mr_fmea: _defSchema('Laporan Rutin Pemantauan Efektivitas FMEA', 'prs:Proses Kritis FMEA|rpn1:RPN Awal|tw2:Pantau Sem I|tw4:RPN Akhir|ev:Efektivitas:ta', '', 'landscape'),

    // SKM Bab III (CAPAIAN & KEGIATAN AKTUAL)
    rutin_skm_9: _defSchema('Hasil Survei Kepuasan Masyarakat — 9 Unsur [INM 6]', 'kd:Kode|uns:Unsur Pelayanan|nrr:NRR(1-4):n:1-4|ter:Tertimbang:ro|ikm:IKM:ro|mutu:Mutu:ro|rtl:Rencana Tindak Lanjut:ta', 'skm', 'landscape'),
    rutin_keluhan: _defSchema('Register Pengaduan / Keluhan Pelanggan Aktual & Tindak Lanjut', 'tgl:Tanggal|knl:Kanal|unit:Unit|isi:Uraian Keluhan:ta|grd:Grading SLA:s:Hijau (7 hr);Kuning (3 hr);Merah (1x24 jam)|tl:Tindak Lanjut:ta|st:Status:s:Selesai;Proses', '', 'landscape'),
    rutin_skm_aduan: _defSchema('Rekapitulasi Pengaduan & Kepatuhan SLA per Triwulan', 'per:Triwulan|jml:Total|hj:Hijau|kn:Kuning|mr:Merah|sla:SLA (%)|ket:Evaluasi', '', 'landscape'),

    // Audit Internal Bab III
    rutin_audit_progres: _defSchema('Laporan Progres Audit Internal & Penutupan LKS', 'sik:Siklus / Periode|unit:Unit Diaudit|may:Mayor|min:Minor|cls:Closed (%)|ket:Tindak Lanjut RTM', '', 'landscape')
};

// ==========================================================================
// VARIABEL GLOBAL & UTILITAS
// ==========================================================================

var currentTabId = 'klaster1';
var currentStepId = 'step1';
var currentPeriod = 'tahunan';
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

function normalizeOrientation(val) { return String(val || '').trim().toLowerCase() === 'landscape' ? 'landscape' : 'portrait'; }
function escapeHtml(str) { return String(str === undefined || str === null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function escapeHtmlWithBr(str) { return escapeHtml(str).replace(/\r?\n/g, '<br>'); }

function formatTanggalIndo(dateStr) {
    if (!dateStr) return '-';
    var p = String(dateStr).split('-');
    if (p.length !== 3) return escapeHtml(dateStr);
    var m = parseInt(p[1], 10) - 1, d = parseInt(p[2], 10);
    return (isNaN(m) || m < 0 || m > 11 || isNaN(d)) ? escapeHtml(dateStr) : (d + ' ' + MONTH_FULL[m] + ' ' + p[0]);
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

function getActiveDocObj() { return currentTabId === 'induk' ? state.induk : state.tabs[currentTabId]; }
function getSectionOrient(docObj, key, fallback) { return normalizeOrientation((docObj && docObj.orientasi && docObj.orientasi[key]) || fallback || 'landscape'); }
function getSubOrient(docObj, subKey, babKey, fallback) { return normalizeOrientation((docObj && docObj.orientasi && docObj.orientasi[subKey]) || getSectionOrient(docObj, babKey, fallback || 'landscape')); }

function inferIndicatorCategory(row, tabId) {
    if (row && row.kat) return String(row.kat).toUpperCase();
    if (row && row.cat) return String(row.cat).toUpperCase();
    var nm = String((row && (row.judul || row.nama)) || '').toUpperCase();
    if ((row && row.inmCode) || /\bINM\b/.test(nm)) return 'INM';
    if (/\bIMPP\b/.test(nm)) return 'IMPP';
    if (/\bIMPEL\b/.test(nm) || (tabId && (tabId.indexOf('klaster') === 0 || tabId === 'lintas'))) return 'IMPEL';
    return 'TEKNIS';
}

function categoryRowClass(cat) {
    var c = String(cat || '').toUpperCase();
    if (c === 'INM') return 'row-inm';
    if (c === 'IMPP') return 'row-impp';
    if (c === 'IMPEL') return 'row-impel';
    return '';
}

function categoryBadgeHtml(cat) {
    var c = String(cat || 'TEKNIS').toUpperCase();
    var cls = c === 'INM' ? 'is-inm' : (c === 'IMPP' ? 'is-impp' : (c === 'IMPEL' ? 'is-impel' : 'is-teknis'));
    return '<span class="cat-badge ' + cls + '">' + escapeHtml(c) + '</span>';
}

// ==========================================================================
// KALKULATOR AKREDITASI, INM KUMULATIF, AUDIT SOP & RTM OTOMATIS 12 TAB
// ==========================================================================

function riskLevelLabel(sc) { return sc >= 15 ? 'Ekstrem' : (sc >= 10 ? 'Tinggi' : (sc >= 5 ? 'Sedang' : 'Rendah')); }

function getRiskBandClass(txt) {
    var s = String(txt || '').toLowerCase();
    if (/merah|ekstrem|sangat tinggi|kelas iv|mayor|tidak sesuai|belum tercapai|\(d\)/.test(s)) return 'band-ext';
    if (/oranye|tinggi|kelas iii|\(c\)/.test(s)) return 'band-high';
    if (/kuning|sedang|kelas ii|minor|open|sebagian|proses/.test(s)) return 'band-med';
    if (/biru/.test(s)) return 'band-blue';
    if (/hijau|rendah|kelas i|closed|selesai|terlaksana|sesuai|tercapai|nihil|aman|memenuhi|terkendali|\(a\)|\(b\)/.test(s)) return 'band-low';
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

function calcMonevTriwulan(row, periodKey) {
    var m = Array.isArray(row && row.months) ? row.months : [];
    var pm = getPeriodMeta(periodKey || currentPeriod);
    var res = { tw1: avgMonthSlice(m, 0, 3), tw2: avgMonthSlice(m, 3, 6), tw3: avgMonthSlice(m, 6, 9), tw4: avgMonthSlice(m, 9, 12), thn: avgMonthSlice(m, 0, 12), cum: avgMonthSlice(m, 0, pm.months.length) };
    res.activeVal = res[pm.twKey];
    return res;
}

function fmtOptVal(v) { return v !== null && v !== undefined && v !== '' ? formatNumberID(v) : '-'; }

function collectCumulativeInmRows(periodKey) {
    var pm = getPeriodMeta(periodKey || currentPeriod);
    return INM_OWNER_MAP.map(function (def) {
        var td = state.tabs[def.tabId], tDef = getTabDef(def.tabId);
        var mRows = (td && td.monthlyRows) || [];
        var found = mRows.find(function (r) { return r.inmCode === def.code; }) || mRows[0] || null;
        var tw = found ? calcMonevTriwulan(found, pm.key) : { tw1: null, tw2: null, tw3: null, tw4: null, thn: null, cum: null, activeVal: null };
        var evalVal = tw.activeVal;
        var met = evalVal !== null && evalVal >= def.target;
        return {
            code: def.code, tabId: def.tabId, tim: tDef.short, nama: def.nama, sop: def.sop,
            target: def.target, unit: def.unit, tw1: tw.tw1, tw2: tw.tw2, tw3: tw.tw3, tw4: tw.tw4,
            cum: tw.cum, thn: tw.thn, activeVal: evalVal,
            status: evalVal === null ? 'Belum Ada Data' : (met ? 'Tercapai' : 'Belum Tercapai')
        };
    });
}

function buildAutoAuditPlanFromTabs() {
    var rows = [], yr = state.cfg.tahun || '2027';
    collectCumulativeInmRows('tw1').forEach(function (inm) {
        var td = state.tabs[inm.tabId];
        var baseRow = ((td && td.specs && td.specs.inm_tim) || []).find(function (x) { return x.kode === inm.code; });
        rows.push({
            id: nextUid('ar'), kat: 'Wajib (INM)', unit: inm.tim,
            ind: '[INM] ' + inm.nama + ' (Baseline: ' + (baseRow ? baseRow.cap : fmtOptVal(inm.tw1)) + ' vs Target >= ' + formatNumberID(inm.target) + inm.unit + ')',
            sop: (baseRow && baseRow.sop) || inm.sop, aud: 'Tim Auditor Internal', jdw: 'Mei & Nov ' + yr, mtd: 'Observasi SOP'
        });
    });

    var imppWin = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || (state.induk.imppSel || [])[0];
    if (imppWin) {
        rows.push({
            id: nextUid('ar'), kat: 'Wajib (IMPP)', unit: imppWin.klaster || 'Lintas Klaster',
            ind: '[IMPP] ' + imppWin.kandidat + ' [' + (imppWin.skor || '-') + ']',
            sop: imppWin.sop || ('SOP ' + imppWin.kandidat), aud: 'Ketua Tim Audit & Auditor', jdw: 'Mei & Nov ' + yr, mtd: 'Telusur RME/Dokumen'
        });
    }

    var icraTop = state.tabs.ppi && state.tabs.ppi.specs && state.tabs.ppi.specs.icra_prg && state.tabs.ppi.specs.icra_prg[0];
    rows.push({
        id: nextUid('ar'), kat: 'Wajib (PPI)', unit: 'Tim PPI',
        ind: '[PPI] Bundles HAIs & ICRA: ' + (icraTop ? icraTop.risiko + ' [' + icraTop.skor + ']' : 'Kewaspadaan Standar'),
        sop: 'SOP Bundles HAIs (Phlebitis/IDO/ISK) & Kewaspadaan Airborne', aud: 'Auditor PPI & Mutu', jdw: 'Mei & Nov ' + yr, mtd: 'Observasi SOP'
    });

    ['klaster1', 'klaster2', 'klaster3', 'klaster4', 'lintas', 'kp', 'mfk', 'k3', 'manrisk'].forEach(function (tid) {
        var td = state.tabs[tid], tDef = getTabDef(tid), r0 = td && td.monthlyRows && td.monthlyRows[0];
        if (!r0) return;
        var tw = calcMonevTriwulan(r0, 'tw1'), isImpel = (tid.indexOf('klaster') === 0 || tid === 'lintas');
        rows.push({
            id: nextUid('ar'), kat: isImpel ? 'Prioritas (IMPEL)' : 'Prioritas (Risiko/SKP/MFK/K3)', unit: tDef.short,
            ind: (isImpel ? '[IMPEL] ' : '') + r0.nama + ' (TW I: ' + fmtOptVal(tw.tw1) + (r0.unit || '') + ' vs Tgt: ' + formatNumberID(r0.target) + (r0.unit || '') + ')',
            sop: 'SOP ' + r0.nama, aud: 'Tim Auditor Lintas Klaster', jdw: 'Mei & Nov ' + yr, mtd: isImpel ? 'Observasi SOP' : 'Simulasi Prosedur'
        });
    });
    return rows;
}

// ==========================================================================
// GENERATOR OTOMATIS HASIL RTM LENGKAP PER TRIWULAN (DITARIK DARI 12 TAB)
// - RTM I (Awal Tahun / TW I): Penetapan IMPP, IMPEL, 6 INM & Masalah Utama Tim Teknis
// - RTM TW II, TW III, Tahunan: Pembahasan Capaian 12 Tim + Hasil Audit -> RTL / RTL Audit
// ==========================================================================

function buildAutoRtmRecordsFromTabs() {
    var yr = (state && state.cfg && state.cfg.tahun) || '2027';
    var pusk = (state && state.cfg && state.cfg.puskesmas) || 'UPTD PUSKESMAS JAMBESARI';
    var imppWin = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || (state.induk.imppSel || [])[0];
    var imppName = imppWin ? imppWin.kandidat : 'Indikator Mutu Prioritas Puskesmas';

    // RTM I: AWAL TAHUN / TRIWULAN I (PENETAPAN IMPP, IMPEL, 6 INM & PROGRAM MANDATORI TIM TEKNIS)
    var rtm1Items = [
        { tim: 'Ketua Tim Mutu (IMPP)', agenda: 'Penetapan [IMPP] Kesepakatan Semua Tim: ' + imppName, hasil: 'Disepakati sebagai IMPP Tahun ' + yr + ' (Metode 3H+1P: ' + (imppWin ? imppWin.skor : '-') + ')', rtl: 'Susun Profil IMPP, laksanakan pengukuran bulanan di Lintas Klaster & masukkan objek wajib Audit Internal', pj: 'Ketua Tim Mutu & PJ Lintas Klaster', auditNext: 'Ya (Wajib Audit Siklus I)' },
        { tim: '6 INM Nasional (PMK 30/2022)', agenda: 'Penetapan Target & Pemilik 6 INM (K2 ANC, K4 TB SO, PPI HH/APD, KP SKP 1, SKM)', hasil: 'Seluruh 6 INM dipetakan ke tim pemiliknya dengan target nasional resmi PMK 30/2022', rtl: 'Input bulanan rutin oleh masing-masing tim & unggah portal INM Kemenkes', pj: '5 Tim Pemilik INM', auditNext: 'Ya (Wajib Audit Siklus I)' }
    ];
    ['klaster1', 'klaster2', 'klaster3', 'klaster4', 'lintas'].forEach(function (tid) {
        var td = state.tabs[tid], tDef = getTabDef(tid);
        var inds = (td.monthlyRows || []).map(function (r) { return r.nama + ' (Tgt ' + fmtOptVal(r.target) + (r.unit || '') + ')'; }).join('; ');
        rtm1Items.push({ tim: tDef.short + ' [IMPEL]', agenda: 'Penetapan Indikator [IMPEL] ' + tDef.short, hasil: inds || 'Indikator IMPEL klaster ditetapkan', rtl: 'Laksanakan pengukuran bulanan, evaluasi TW I–IV & tindak lanjut hambatan di Lokmin', pj: td.pj, auditNext: 'Ya (Prioritas IMPEL)' });
    });
    [
        ['ppi', '3 ICRA (Program/Konstruksi/Outbreak), INM 1–2 & 5 Laporan Rutin PPI'],
        ['kp', '7 Standar, 7 Langkah, 6 SKP (INM 3), Pelaporan IKP/IKD & Survei Budaya KP'],
        ['mfk', 'Mitigasi HVA Kaiser (4 Dimensi), Inspeksi Fasilitas & 7 Indikator Utama MFK'],
        ['k3', 'Pengendalian HRA (5 Bahaya), MCU/Kebugaran & 11 Indikator K3 Fasyankes'],
        ['manrisk', 'Mitigasi Profil Risiko Lintas Klaster ILP & Redesain FMEA Proses Kritis'],
        ['skm', 'Survei SKM 9 Unsur (INM 6) & Kepatuhan SLA Pengaduan Grading Warna'],
        ['audit', 'Jadwal Audit Internal Berbasis SOP (Wajib INM, IMPP, PPI + Prioritas IMPEL)']
    ].forEach(function (pair) {
        var td = state.tabs[pair[0]], tDef = getTabDef(pair[0]);
        var ev1 = td.triwulanEval && td.triwulanEval[0];
        rtm1Items.push({ tim: tDef.short, agenda: 'Penetapan Masalah Utama & Mandatori ' + tDef.short, hasil: pair[1], rtl: (ev1 && ev1.caraMengatasi) || 'Laksanakan program mandatori & laporkan capaian tiap triwulan', pj: td.pj, auditNext: pair[0] === 'ppi' ? 'Ya (Wajib PPI)' : 'Sesuai Risiko/Gap' });
    });

    function buildPeriodicRtm(pKey, nomor, title, tglLabel, focusText) {
        var pm = getPeriodMeta(pKey), inms = collectCumulativeInmRows(pKey);
        var inmOk = inms.filter(function (x) { return x.status === 'Tercapai'; }).length;
        var imppR0 = (state.induk.imppMonthly || [])[0], imppTw = imppR0 ? calcMonevTriwulan(imppR0, pKey) : null;
        var items = [
            { tim: 'Kumulatif 6 INM', agenda: 'Evaluasi Capaian 6 INM (' + pm.short + ')', hasil: inmOk + '/6 INM mencapai target PMK 30/2022 (' + inms.map(function (x) { return x.code + ':' + fmtOptVal(x.activeVal) + x.unit; }).join(', ') + ')', rtl: inmOk < 6 ? 'Fokus percepatan pada INM belum tercapai & supervisi SOP langsung di unit' : 'Pertahankan capaian 6/6 INM & jaga konsistensi kepatuhan SOP', pj: 'Ketua Tim Mutu & 5 Tim Pemilik', auditNext: inmOk < 6 ? 'Audit Ulang INM Gap' : 'Verifikasi Rutin' },
            { tim: 'IMPP Puskesmas', agenda: 'Evaluasi Capaian [IMPP]: ' + imppName, hasil: 'Capaian ' + pm.short + ': ' + (imppTw ? fmtOptVal(imppTw.activeVal) + '%' : '-') + ' (Target >= ' + (imppR0 ? imppR0.target : 95) + '%)', rtl: 'Pertahankan validasi wajib isi RME & audit 30 sampel mingguan', pj: 'Ketua Tim Mutu & PJ Lintas Klaster', auditNext: 'Ya (Audit IMPP)' }
        ];
        MUTU_TABS.filter(function (x) { return !x.isInduk; }).forEach(function (tDef) {
            var td = state.tabs[tDef.id], st = computePeriodStats(td.monthlyRows, pKey);
            var ev = (td.triwulanEval && td.triwulanEval[pm.twCount - 1]) || {};
            items.push({
                tim: tDef.short,
                agenda: 'Capaian Mutu, Laporan Rutin & Hambatan ' + tDef.short + ' (' + pm.short + ')',
                hasil: 'Rata-rata ' + pm.short + ': ' + st.avg + ' (' + st.met + '/' + st.measured + ' tercapai). ' + (ev.hambatan ? ('Hambatan: ' + ev.hambatan.slice(0, 95)) : 'Tanpa hambatan kritis.'),
                rtl: ev.caraMengatasi || 'Pertahankan monitoring rutin & kepatuhan SOP',
                pj: td.pj,
                auditNext: (st.met < st.measured || tDef.id === 'audit') ? 'Ya (Audit / Verifikasi LKS)' : 'Pantau Berkala'
            });
        });
        var auTem = (state.tabs.audit && state.tabs.audit.specs.aud_tem) || [];
        var cl = auTem.filter(function (x) { return /closed/i.test(x.ver || ''); }).length;
        items.push({ tim: 'Hasil Audit Internal', agenda: 'Pembahasan Temuan LKS Audit SOP & Penetapan Audit Siklus Berikutnya', hasil: auTem.length + ' temuan audit SOP (Closed: ' + cl + '/' + auTem.length + ')', rtl: 'Wajibkan penutupan seluruh LKS <= 30 hari & jadikan RTL prioritas sebagai objek audit siklus berikutnya', pj: 'Ketua Tim Audit Internal & Auditee', auditNext: 'Verifikasi LKS & Siklus Berikutnya' });

        return { periodKey: pKey, nomor: nomor, judul: title, tanggal: tglLabel, tempat: 'Aula ' + pusk, pimpinanRapat: (state.cfg && state.cfg.kaPuskesmas) || 'Kepala Puskesmas', fokus: focusText, items: items };
    }

    return [
        { periodKey: 'tw1', nomor: 'RTM I (Awal Tahun / TW I)', judul: 'RAPAT TINJAUAN MANAJEMEN I — PENETAPAN IMPP, IMPEL, 6 INM & PROGRAM MANDATORI TIM MUTU TAHUN ' + yr, tanggal: 'Januari / Maret ' + yr, tempat: 'Aula ' + pusk, pimpinanRapat: (state.cfg && state.cfg.kaPuskesmas) || 'Kepala Puskesmas', fokus: 'Penetapan IMPP kesepakatan semua tim, IMPEL 5 Klaster ILP, 6 INM, serta masalah utama & program mandatori tim teknis mutu yang dilaksanakan dan dimonev sepanjang Tahun ' + yr + '.', items: rtm1Items },
        buildPeriodicRtm('tw2', 'RTM II (Triwulan II / Semester I)', 'RAPAT TINJAUAN MANAJEMEN II — EVALUASI CAPAIAN TW II, HASIL AUDIT SIKLUS I & PENETAPAN RTL', 'Juni ' + yr, 'Evaluasi capaian mutu TW I–II dari 12 Tim Mutu, pembahasan hasil Audit Internal Siklus I, dan penetapan RTL korektif serta objek audit lanjutan.'),
        buildPeriodicRtm('tw3', 'RTM III (Triwulan III)', 'RAPAT TINJAUAN MANAJEMEN III — EVALUASI CAPAIAN TW III, VERIFIKASI LKS & PERCEPATAN TARGET', 'September ' + yr, 'Evaluasi progres capaian mutu TW III lintas 12 tim, verifikasi penutupan LKS Audit Internal, serta penetapan RTL percepatan target akhir tahun.'),
        buildPeriodicRtm('tahunan', 'RTM IV (Evaluasi Tahunan)', 'RAPAT TINJAUAN MANAJEMEN IV — EVALUASI KINERJA MUTU TAHUNAN, AUDIT SIKLUS II & RENCANA TAHUN BERIKUTNYA', 'Desember ' + yr, 'Evaluasi menyeluruh capaian 6 INM, IMPP, IMPEL, program teknis mutu, hasil Audit Internal Siklus II, revisi SOP, serta masukan RUK–RPK tahun berikutnya.')
    ];
}

// ==========================================================================
// RINGKASAN EKSEKUTIF OTOMATIS SESUAI PERIODE AKTIF
// ==========================================================================

function computePeriodStats(monthlyRows, periodKey) {
    var pm = getPeriodMeta(periodKey || currentPeriod), rs = monthlyRows || [];
    var sum = 0, cnt = 0, met = 0;
    rs.forEach(function (r) {
        var tw = calcMonevTriwulan(r, pm.key);
        if (tw.activeVal !== null) { sum += tw.activeVal; cnt++; if (tw.activeVal >= (parseFloat(r.target) || 0)) met++; }
    });
    return { total: rs.length, measured: cnt, met: met, avg: cnt ? formatNumberID(sum / cnt, 1) : '-' };
}

function buildAutoExecSummaryData(tabId, periodKey) {
    var pm = getPeriodMeta(periodKey || currentPeriod), t = getTabDef(tabId), c = state.cfg;

    if (tabId === 'induk') {
        var mods = MUTU_TABS.filter(function (x) { return !x.isInduk; });
        var filled = mods.filter(function (x) { return isTabFilled(x.id); }).length;
        var inms = collectCumulativeInmRows(pm.key), inmOk = inms.filter(function (x) { return x.status === 'Tercapai'; }).length;
        var imppWin = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || (state.induk.imppSel || [])[0];
        var imppR0 = (state.induk.imppMonthly || [])[0], imppTw = imppR0 ? calcMonevTriwulan(imppR0, pm.key) : null;
        var auT = (state.tabs.audit && state.tabs.audit.specs.aud_tem) || [], auCl = auT.filter(function (x) { return /closed/i.test(x.ver || ''); }).length;
        var rtlTot = mods.reduce(function (a, x) { return a + ((state.tabs[x.id].pdsaRows || []).length); }, 0);

        var rowsI = [
            ['Periode & Kelengkapan Tim', pm.label + ' ' + c.tahun + ' | ' + filled + '/12 Tim Mutu Terisi'],
            ['Kumulatif 6 [INM] Nasional', inmOk + '/6 INM mencapai target PMK 30/2022 pada ' + pm.short + ' (ditarik dari K2, K4, PPI, KP & SKM)'],
            ['[IMPP] Kesepakatan Semua Tim', (imppWin ? imppWin.kandidat : '-') + (imppTw ? (' | Capaian ' + pm.short + ': ' + fmtOptVal(imppTw.activeVal) + '% (Tgt >= ' + imppR0.target + '%)') : '')],
            ['Program Teknis & Keselamatan', (state.tabs.manrisk.specs.mr_reg || []).length + ' Profil Risiko | ' + (state.tabs.manrisk.specs.mr_fmea || []).length + ' FMEA | ' + (state.tabs.mfk.specs.mfk_hva || []).length + ' HVA | ' + (state.tabs.k3.specs.k3_hra || []).length + ' HRA | ' + ((state.tabs.kp.rutin && state.tabs.kp.rutin.rutin_kp_ikp) || []).length + ' IKP'],
            ['Audit SOP, RTL & Hasil RTM', 'Temuan Audit Closed: ' + auCl + '/' + auT.length + ' | ' + rtlTot + ' Aksi RTL Lintas Tim | ' + pm.twCount + ' Periode RTM terdokumentasi']
        ];
        return {
            rows: rowsI,
            autoText: 'Laporan Induk Mutu ' + pm.docTag + ' ' + c.puskesmas + ' Tahun ' + c.tahun + ' mengonsolidasikan ' + filled + '/12 Tim Mutu. Pada ' + pm.short + ', sebanyak ' + inmOk + '/6 INM memenuhi standar nasional PMK 30/2022, IMPP terpilih mencapai ' + (imppTw ? fmtOptVal(imppTw.activeVal) + '%' : '-') + ', serta ' + auCl + '/' + auT.length + ' temuan Audit Internal berstatus Closed.'
        };
    }

    var d = state.tabs[tabId], st = computePeriodStats(d.monthlyRows, pm.key);
    var twEv = (d.triwulanEval && d.triwulanEval[pm.twCount - 1]) || {};
    var ketOk = [twEv.tepatWaktu, twEv.tepatMetode, twEv.tepatSasaran, twEv.tepatTempat].filter(Boolean).length;
    var rows = [
        ['Periode & Tim Pelaksana', pm.label + ' ' + c.tahun + ' | ' + t.nama],
        ['Capaian Indikator (' + pm.short + ')', st.met + '/' + st.measured + ' indikator mencapai target (Rata-rata ' + pm.short + ': ' + st.avg + ')'],
        ['Profil/Mandatori & Laporan Rutin', (t.mandSecs || []).length + ' Tabel Profil/Mandatori (Bab II) | ' + (t.rutinSecs || []).length + ' Laporan Rutin Aktual (Bab III)'],
        ['Ketepatan & Tindak Lanjut ' + pm.short, ketOk + '/4 aspek ketepatan terpenuhi | ' + (d.pdsaRows || []).length + ' Aksi Perbaikan & RTL tercatat'],
        ['Fokus Pengendalian', (twEv.caraMengatasi || d.rekomendasiSop || 'Pertahankan pemantauan rutin dan audit kepatuhan SOP.').slice(0, 140)]
    ];
    return {
        rows: rows,
        autoText: 'Laporan ' + pm.docTag + ' ' + t.nama + ' ' + c.puskesmas + ' Tahun ' + c.tahun + ' mencatat ' + st.met + '/' + st.measured + ' indikator mencapai target pada ' + pm.short + ' (rata-rata ' + st.avg + ') dengan ' + ketOk + '/4 aspek ketepatan pelaksanaan terpenuhi. ' + (twEv.kesimpulan || '')
    };
}

// ==========================================================================
// PEMBENTUK STATE DEFAULT v4.1 (COVER–BAB I & PENUTUP PORTRAIT; LAINNYA LANDSCAPE)
// ==========================================================================

function createDefaultTriwulanEval(yr) {
    yr = yr || '2027';
    return ['Triwulan I (Jan–Mar ' + yr + ')', 'Triwulan II (Apr–Jun ' + yr + ')', 'Triwulan III (Jul–Sep ' + yr + ')', 'Triwulan IV (Okt–Des ' + yr + ')'].map(function (lbl, i) {
        return { tw: 'TW ' + ROMAN_NUMERALS[i], periode: lbl, tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true, kesimpulan: '', hambatan: '', caraMengatasi: '' };
    });
}

function createEmptyTabState(tDef) {
    var specs = {}, rutin = {};
    (tDef.mandSecs || []).forEach(function (k) { specs[k] = []; });
    (tDef.rutinSecs || []).forEach(function (k) { rutin[k] = []; });
    return {
        id: tDef.id,
        judul: 'LAPORAN PROGRAM MUTU ' + tDef.nama.toUpperCase(),
        subjudul: tDef.reg,
        pj: tDef.pj || '',
        penyusun: tDef.pj || '',
        tanggal: getTodayISO(),
        ringkasanNarasi: '',
        opts: { showCover: true, showKop: true, showPengesahan: true, showDaftarIsi: true, showRingkasan: true, showTtdAkhir: true, showTtdDinkes: false, showFooter: true },
        // DEFAULT v4.1: Cover s.d. Bab I & Bab V Penutup = PORTRAIT; Bab II, III, IV & Lampiran = LANDSCAPE
        orientasi: { bab1: 'portrait', bab2: 'landscape', bab3: 'landscape', bab4: 'landscape', bab5: 'portrait' },
        joins: {},
        pendahuluan: { latarBelakang: '', tujuan: '', dasarHukum: '' },
        profilIndikator: [],
        specs: specs,
        monthlyRows: [],
        rutin: rutin,
        showChart: true,
        chartType: 'control',
        triwulanEval: createDefaultTriwulanEval('2027'),
        pdsaRows: [],
        rekomendasiSop: '',
        penutup: '',
        lampirans: []
    };
}

function createEmptyIndukState() {
    return {
        judul: 'LAPORAN INDUK PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS',
        subjudul: 'Konsolidasi 12 Tim Mutu, Penetapan & Monitoring IMPP, Rekap Kumulatif 6 INM & Hasil RTM',
        tanggal: getTodayISO(),
        penyusun: 'Ketua Tim Mutu & Seluruh Tim Mutu UPTD Puskesmas Jambesari',
        ringkasanNarasi: '',
        opts: { showCover: true, showKop: true, showPengesahan: true, showDaftarIsi: true, showRingkasan: true, showTtdAkhir: true, showTtdDinkes: false, showFooter: true },
        // DEFAULT v4.1: Cover s.d. Ringkasan & Bab V Penutup = PORTRAIT; Bab I–IV & Lampiran = LANDSCAPE
        orientasi: { i1: 'landscape', i2: 'landscape', i3: 'landscape', i4: 'landscape', i5: 'portrait', rtm_lamp: 'landscape' },
        joins: {},
        imppSel: [],
        imppProfil: [],
        imppMonthly: [],
        rtmRecords: [],
        showRtmLampiran: true,
        analisisIlp: '',
        evaluasiPeriode: '',
        rekomendasiRtm: '',
        penutup: '',
        lampirans: []
    };
}

function createInitialState() {
    var tabs = {};
    MUTU_TABS.forEach(function (t) { if (!t.isInduk) tabs[t.id] = createEmptyTabState(t); });
    return {
        cfg: {
            pemda: 'PEMERINTAH KABUPATEN BONDOWOSO', dinas: 'DINAS KESEHATAN', puskesmas: 'UPTD PUSKESMAS JAMBESARI',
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
        (d.monthlyRows || []).some(function (r) { return (r.nama || '').trim() !== ''; }) ||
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
        ind.ringkasanNarasi = ''; ind.analisisIlp = ''; ind.evaluasiPeriode = ''; ind.rekomendasiRtm = ''; ind.penutup = '';
        (ind.imppSel || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
        (ind.imppProfil || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
        (ind.imppMonthly || []).forEach(function (r) { r.nama = ''; r.target = 0; r.months = new Array(12).fill(''); });
        (ind.rtmRecords || []).forEach(function (rt) { rt.fokus = ''; (rt.items || []).forEach(function (it) { _clearObjTextOnly(it, {}); }); });
        return;
    }
    var d = state.tabs[tabId]; if (!d) return;
    d.ringkasanNarasi = ''; d.pendahuluan = { latarBelakang: '', tujuan: '', dasarHukum: '' };
    (d.profilIndikator || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kat: 1 }); });
    Object.keys(d.specs || {}).forEach(function (k) { (d.specs[k] || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kd: 1, kode: 1 }); }); });
    Object.keys(d.rutin || {}).forEach(function (k) { (d.rutin[k] || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1, kd: 1 }); }); });
    (d.monthlyRows || []).forEach(function (r) { r.nama = ''; r.target = 0; r.months = new Array(12).fill(''); });
    (d.triwulanEval || []).forEach(function (r) { r.kesimpulan = ''; r.hambatan = ''; r.caraMengatasi = ''; });
    (d.pdsaRows || []).forEach(function (r) { _clearObjTextOnly(r, { id: 1 }); });
    d.rekomendasiSop = ''; d.penutup = '';
}

function clearAllTextPreserveStructure() { MUTU_TABS.forEach(function (t) { clearTabTextPreserveStructure(t.id); }); }

var state = createInitialState();
