// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.0 by Anwar Hidayat
// FILE 3/8 JS: js/mutu-presets.js
// Fokus: Preset Murni Akreditasi 13 Tab (Tanpa TQM Berat), Sinkronisasi
//        6 INM (PMK 30/2022) TW I–Tahunan, Laporan Rutin Mandatori,
//        Evaluasi Ketepatan & Hambatan TW I–IV, PDSA Ringkas & Audit SOP
// ==========================================================================

function _populateTeamAccredPreset(tabId, cfg) {
    var d = state.tabs[tabId], t = getTabDef(tabId);
    if (!d || !t) return;

    var yr = state.cfg.tahun || '2027', yrData = state.cfg.tahunData || '2026';
    var pusk = state.cfg.puskesmas || 'UPTD PUSKESMAS JAMBESARI';
    var u = cfg.unit !== undefined ? cfg.unit : '%';

    d.pj = cfg.pj || t.pj;
    d.penyusun = cfg.pj || t.pj;
    d.tanggal = getTodayISO();

    // 1. BAB I: PENDAHULUAN RINGKAS & FOKUS AKREDITASI
    d.pendahuluan = {
        latarBelakang: 'Penyelenggaraan ' + t.nama + ' di ' + pusk + ' dilaksanakan untuk memenuhi standar akreditasi FKTP sesuai ' + t.reg + '. Laporan ini merangkum pelaksanaan instrumen mandatori tim, capaian bulanan indikator mutu, laporan kegiatan rutin melekat, serta analisis dan rencana tindak lanjut (PDSA) secara berkesinambungan dari Triwulan I hingga Akhir Tahun ' + yr + '.',
        tujuan: '1. Memantau capaian indikator mutu dan pelaksanaan tugas mandatori ' + t.nama + ' secara berkala (bulanan, triwulanan, dan tahunan).\n2. Mengidentifikasi kesenjangan capaian maupun hambatan lapangan secara dini agar segera ditindaklanjuti melalui siklus PDSA.\n3. Menyediakan dokumen bukti akuntabel sebagai bahan konsolidasi Laporan Induk Ketua Tim Mutu dan Rapat Tinjauan Manajemen (RTM).',
        dasarHukum: '1. Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan.\n2. Peraturan Menteri Kesehatan Nomor 19 Tahun 2024 tentang Penyelenggaraan Puskesmas (ILP).\n3. Peraturan Menteri Kesehatan Nomor 34 Tahun 2022 tentang Akreditasi Puskesmas & Kepmenkes Nomor 165 Tahun 2023.\n4. ' + t.reg + '.'
    };

    // 2. PROFIL INDIKATOR MUTU TIM
    d.profilIndikator = cfg.profilList || [
        {
            id: nextUid('pm'), klaster: cfg.klaster, judul: cfg.indikator, dimensi: cfg.dimensi || 'Keselamatan',
            tujuan: 'Menjamin mutu dan kepatuhan standar pelayanan pada lingkup ' + t.nama,
            do: cfg.doText || ('Persentase pelaksanaan ' + cfg.indikator + ' yang memenuhi ketentuan SOP dan standar akreditasi.'),
            num: cfg.numText || 'Jumlah layanan/unit memenuhi standar',
            den: cfg.denText || 'Total sasaran/observasi pada periode berjalan',
            target: cfg.targetLabel || (cfg.target >= 100 ? '100%' : ('>= ' + formatNumberID(cfg.target) + u)),
            frek: 'Bulanan / Register & Audit Tim', pj: d.pj
        }
    ];

    // 3. CAPAIAN BULANAN (JAN–DES) & LAPORAN RUTIN MANDATORI
    d.monthlyRows = cfg.monthlyRows || [];
    d.rutin = buildMandatoryRoutineReports(tabId, yr);
    d.showChart = true;
    d.chartType = 'control';

    // 4. EVALUASI KETEPATAN, HAMBATAN & CARA MENGATASI PER TRIWULAN (TW I – TW IV)
    var r0 = d.monthlyRows[0];
    var tw = r0 ? calcMonevTriwulan(r0, 'tahunan') : { tw1: cfg.base, tw2: cfg.target, tw3: cfg.target, tw4: cfg.target };
    var tgtStr = formatNumberID(cfg.target) + u;

    d.triwulanEval = [
        {
            tw: 'TW I', periode: 'Triwulan I (Jan–Mar ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: false, tepatTempat: true,
            kesimpulan: 'Capaian rata-rata TW I pada ' + cfg.indikator + ' sebesar ' + fmtOptVal(tw.tw1) + u + ' (target ' + tgtStr + '). Implementasi awal berjalan baik, namun kepatuhan pada petugas dinas shift belum merata.',
            hambatan: 'Sebagian petugas shift/baru belum tersosialisasi seragam terkait format instrumen pengukuran dan jadwal setor laporan bulanan.',
            caraMengatasi: 'Melaksanakan pendampingan singkat 10 menit per shift, menyeragamkan formulir pengukuran, dan mempublikasikan hasil capaian di Lokmin April.'
        },
        {
            tw: 'TW II', periode: 'Triwulan II (Apr–Jun ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: 'Capaian rata-rata TW II meningkat menjadi ' + fmtOptVal(tw.tw2) + u + ' (target ' + tgtStr + '). Hambatan adaptasi TW I teratasi melalui pendampingan shift dan supervisi rutin PJ.',
            hambatan: 'Pada jam puncak kunjungan Senin pagi masih ditemukan keterlambatan pencatatan dan kebutuhan pengisian ulang sarana bantu di beberapa ruang.',
            caraMengatasi: 'Menetapkan petugas cadangan (back-up) saat jam sibuk, cek kesiapan sarana saat operan shift, serta mengusulkan buffer stock lewat BLUD.'
        },
        {
            tw: 'TW III', periode: 'Triwulan III (Jul–Sep ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: 'Capaian rata-rata TW III mencapai ' + fmtOptVal(tw.tw3) + u + ' (memenuhi target ' + tgtStr + ') dengan seluruh 4 aspek ketepatan pelaksanaan (waktu, metode, sasaran, tempat) terpenuhi.',
            hambatan: 'Hambatan operasional minimal; perlu menjaga konsistensi pelaksanaan saat rotasi staf dan hari libur nasional.',
            caraMengatasi: 'Menerapkan supervisi silang antar unit/sub-klaster serta menetapkan jadwal piket kendali mutu pada hari libur.'
        },
        {
            tw: 'TW IV', periode: 'Triwulan IV (Okt–Des ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: 'Capaian rata-rata TW IV stabil optimal sebesar ' + fmtOptVal(tw.tw4) + u + ' (memenuhi target ' + tgtStr + '). Seluruh hambatan sepanjang tahun berhasil dikendalikan dan dilaporkan pada RTM.',
            hambatan: 'Tidak ditemukan hambatan kritis; fokus diarahkan pada pemeliharaan konsistensi SOP dan pemenuhan dukungan sarana tahun berikutnya.',
            caraMengatasi: 'Mengusulkan pemeliharaan sarana/kalibrasi dalam RUK–RPK tahun ' + (parseInt(yr, 10) + 1) + ' dan mempertahankan monitoring bulanan.'
        }
    ];

    // 5. ANALISIS & RENCANA TINDAK LANJUT RINGKAS (PDSA AKREDITASI)
    d.pdsaRows = (cfg.pdsaList || []).map(function (p) {
        return {
            id: nextUid('pd'), periode: p.periode || 'TW I–II',
            indikator: p.indikator, capaianVsTarget: p.gap,
            penyebab: p.penyebab, rtl: p.rtl, pj: p.pj || d.pj,
            evaluasi: p.evaluasi, status: p.status || 'Tercapai'
        };
    });

    // 6. REKOMENDASI REVISI SOP / RENCANA MUTU (REALISTIS, TIDAK DIPAKSA BANYAK)
    d.rekomendasiSop = cfg.rekomendasiSop || ('1. Mempertahankan kepatuhan ' + (cfg.sopUtama || ('SOP ' + t.short)) + ' melalui supervisi bulanan dan pembahasan di Lokakarya Mini.\n2. Menjadwalkan orientasi ulang SOP bagi pegawai baru/rotasi serta memantau tindak lanjut pada Rapat Tinjauan Manajemen (RTM).');
    d.penutup = 'Demikian laporan pelaksanaan program mutu ' + t.nama + ' ' + pusk + ' Tahun ' + yr + ' ini disusun sebagai bentuk pertanggungjawaban kinerja tim kepada Kepala Puskesmas, bahan konsolidasi Laporan Induk Ketua Tim Mutu, serta kelengkapan telusur akreditasi.';
    d.lampirans = buildTeamInstrumentLampirans(tabId, yr);
}

// ==========================================================================
// 1. PRESET TAB 1–5: TIM MUTU 5 KLASTER ILP (INM 5 di K2, INM 4 di K4)
// ==========================================================================

function _loadPreset5Klaster() {
    // TAB 1: KLASTER 1 (MANAJEMEN)
    state.tabs.klaster1.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Ketatausahaan & Kepegawaian', pjSub: 'Kasubbag TU', layanan: 'Ketepatan laporan rutin klaster <= tanggal 5', cap: '82%', target: '100%', sop: 'SOP Penyampaian & Validasi Laporan Rutin Bulanan' },
        { id: nextUid('il'), sub: 'Manajemen Keuangan BLUD', pjSub: 'Bendahara BLUD', layanan: 'Kesesuaian realisasi SPJ dengan RPK bulanan', cap: '91%', target: '>= 95%', sop: 'SOP Verifikasi SPJ & Pengendalian RPK BLUD' },
        { id: nextUid('il'), sub: 'Manajemen Mutu & SIK', pjSub: 'PJ SIK & Mutu', layanan: 'Pemutakhiran dashboard capaian ILP bulanan', cap: '88%', target: '100%', sop: 'SOP Pengelolaan Data SIK & Dashboard Mutu ILP' }
    ];
    _populateTeamAccredPreset('klaster1', {
        klaster: KLASTER_ILP[0], pj: 'Anwar Hidayat, Amd.Kep (PJ Mutu Klaster 1)',
        indikator: 'Ketepatan Penyampaian Laporan Rutin Klaster <= Tgl 5', base: 82, target: 100, unit: '%', dimensi: 'Tepat Waktu',
        sopUtama: 'SOP Penyampaian & Validasi Laporan Rutin Bulanan',
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Ketepatan Penyampaian Laporan Rutin <= Tgl 5', target: 100, unit: '%', months: [85, 90, 92, 95, 96, 98, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Kesesuaian Realisasi SPJ & RPK BLUD Bulanan', target: 95, unit: '%', months: [91, 93, 94, 95, 96, 97, 97, 98, 98, 99, 99, 100] }
        ],
        pdsaList: [
            { periode: 'TW I', indikator: 'Ketepatan Laporan Rutin <= Tgl 5', gap: 'TW I: 89% (Tgt 100%)', penyebab: 'Belum ada pengingat H-3 dan PJ cadangan saat tugas luar', rtl: 'Terapkan kalender kendali H-3 di grup WA & tetapkan PJ cadangan tiap sub-klaster', evaluasi: 'TW III–IV tercapai stabil 100% tepat waktu sebelum Lokmin', status: 'Tercapai' },
            { periode: 'TW II', indikator: 'Pemutakhiran Dashboard ILP', gap: 'TW I: 90% (Tgt 100%)', penyebab: 'Format rekap manual antar sub-klaster belum seragam', rtl: 'Gunakan 1 template rekap digital terstandar berbasis CSV/Excel', evaluasi: 'Waktu kompilasi turun dari 3 hari menjadi 1 hari; 100% mutakhir', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Revisi minor SOP Pelaporan Bulanan Klaster 1 dengan menambahkan ketentuan pengingat H-3 dan penunjukan petugas cadangan (back-up).\n2. Integrasikan rekap bulanan sub-klaster ke dalam folder arsip digital bersama.'
    });

    // TAB 2: KLASTER 2 (IBU, ANAK & REMAJA — PEMILIK INM 5: ANC STANDAR)
    state.tabs.klaster2.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Pelayanan Ibu Hamil, Bersalin & Nifas', pjSub: 'Bidan Koordinator', layanan: 'ANC Terpadu 10T, USG Trimester 1 & 3, Deteksi RESTI', cap: '88%', target: '100%', sop: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6' },
        { id: nextUid('il'), sub: 'Pelayanan Balita, Gizi & Imunisasi', pjSub: 'PJ Gizi & Imunisasi', layanan: 'Imunisasi Dasar Lengkap (IDL) & Tata Laksana Gizi', cap: '89%', target: '>= 95%', sop: 'SOP Pelayanan Imunisasi & Pemantauan Pertumbuhan Balita' },
        { id: nextUid('il'), sub: 'Kesehatan Remaja & UKS', pjSub: 'PJ UKS', layanan: 'Skrining Anemia & TTD Remaja Putri', cap: '84%', target: '>= 90%', sop: 'SOP Skrining Anemia & Pemberian TTD Remaja Putri' }
    ];
    state.tabs.klaster2.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM5', judul: 'Pelayanan ANC Ibu Hamil Sesuai Standar', target: '100%', cap: '88,0%', sop: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6', ket: 'INM Melekat Klaster 2 (PMK 30/2022)' }
    ];
    _populateTeamAccredPreset('klaster2', {
        klaster: KLASTER_ILP[1], pj: 'Bidan Koordinator (PJ Mutu Klaster 2)',
        indikator: 'Pelayanan ANC Ibu Hamil Sesuai Standar 10T & K6 (INM 5)', base: 92, target: 100, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[1], judul: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', dimensi: 'Efektif', tujuan: 'Mendeteksi dini risiko kehamilan dan menurunkan AKI/AKB', do: 'Ibu hamil mendapat pelayanan ANC terpadu 10T dan K6 lengkap sesuai standar PMK 30/2022', num: 'Jumlah ibu hamil mendapat ANC sesuai standar', den: 'Total sasaran ibu hamil pada periode berjalan', target: '100%', frek: 'Bulanan / Kohort KIA', pj: 'Bidan Koordinator' },
            { id: nextUid('pm'), klaster: KLASTER_ILP[1], judul: 'Cakupan Imunisasi Dasar Lengkap (IDL) Balita (IMPEL K2)', dimensi: 'Efektif', tujuan: 'Mencegah PD3I pada bayi dan balita wilayah kerja', do: 'Bayi usia 0–11 bulan mendapat imunisasi dasar lengkap sesuai jadwal nasional', num: 'Jumlah bayi mendapat IDL', den: 'Total sasaran bayi wilayah kerja', target: '>= 95%', frek: 'Bulanan / ASIK & Kohort', pj: 'PJ Imunisasi' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM5', nama: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', target: 100, unit: '%', months: [92, 94, 96, 98, 99, 100, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Cakupan Imunisasi Dasar Lengkap (IDL) Klaster 2', target: 95, unit: '%', months: [89, 90, 91, 92, 93, 95, 95, 96, 96, 97, 97, 98] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'INM 5: Pelayanan ANC Sesuai Standar', gap: 'TW I: 94% (Tgt 100%)', penyebab: 'Ibu hamil yang periksa di PMB swasta belum seluruhnya tersinkron di kohort desa & jadwal lab/USG terpisah', rtl: 'Terapkan layanan satu pintu ANC Terpadu (KIA–Lab–USG), stiker jadwal K1–K6 di buku KIA & sinkronisasi kohort jejaring PMB', evaluasi: 'TW III & TW IV mencapai 100% sesuai target nasional PMK 30/2022', status: 'Tercapai' },
            { periode: 'TW II', indikator: 'Cakupan Imunisasi Dasar Lengkap (IDL)', gap: 'TW I: 90% (Tgt >= 95%)', penyebab: 'Bayi mangkir jadwal posyandu saat sakit ringan tidak segera dikejar', rtl: 'Sweeping imunisasi kejar oleh bidan desa & pengingat WA kader H-2 posyandu', evaluasi: 'Capaian meningkat menjadi 97,3% di TW IV (melampaui target 95%)', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan alur layanan satu pintu ANC Terpadu 10T/USG dan audit kohort KIA bulanan.\n2. Perkuat koordinasi pencatatan balik dengan jejaring PMB dan kader Posyandu ILP.'
    });

    // TAB 3: KLASTER 3 (USIA DEWASA & LANSIA)
    state.tabs.klaster3.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Skrining & Tata Laksana PTM', pjSub: 'PJ PTM', layanan: 'Kontrol rutin pasien hipertensi & DM terkendali', cap: '74%', target: '>= 85%', sop: 'SOP Tata Laksana & Pemantauan Hipertensi/DM Terkendali' },
        { id: nextUid('il'), sub: 'Pelayanan Kesehatan Lansia', pjSub: 'PJ Lansia', layanan: 'Skrining kesehatan lansia >= 60 tahun (SKILAS)', cap: '82%', target: '>= 90%', sop: 'SOP Skrining Kesehatan Lansia Terpadu (SKILAS)' },
        { id: nextUid('il'), sub: 'Kesehatan Jiwa & Indera', pjSub: 'PJ Keswa', layanan: 'Pelayanan ODGJ berat sesuai standar', cap: '95%', target: '100%', sop: 'SOP Pelayanan Kesehatan Jiwa & Pemantauan Obat ODGJ' }
    ];
    _populateTeamAccredPreset('klaster3', {
        klaster: KLASTER_ILP[2], pj: 'PJ Mutu Klaster 3 (Usia Dewasa & Lansia)',
        indikator: 'Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', base: 74, target: 85, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Tata Laksana & Pemantauan Hipertensi/DM Terkendali',
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', target: 85, unit: '%', months: [74, 76, 79, 81, 83, 85, 86, 87, 88, 89, 90, 91] },
            { id: nextUid('mv'), nama: 'Cakupan Skrining Kesehatan Lansia >= 60 Tahun', target: 90, unit: '%', months: [82, 84, 86, 87, 88, 90, 91, 92, 92, 93, 94, 95] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Kontrol Rutin Hipertensi & DM', gap: 'TW I: 76,3% (Tgt >= 85%)', penyebab: 'Pasien berhenti kontrol saat merasa tanpa keluhan & belum ada pelacakan mangkir bulanan', rtl: 'Cetak kartu kendali PTM berwarna, aktifkan pengingat WA keluarga & edukasi Prolanis bulanan', evaluasi: 'TW III (87%) & TW IV (90%) melampaui target 85%', status: 'Tercapai' },
            { periode: 'TW II', indikator: 'Skrining Lansia >= 60 Tahun', gap: 'TW I: 84% (Tgt >= 90%)', penyebab: 'Lansia risiko tinggi sulit mobilisasi datang sendiri ke Puskesmas', rtl: 'Integrasi skrining SKILAS di Posyandu ILP & kunjungan rumah oleh perawat desa', evaluasi: 'TW IV mencapai 94% (melampaui target 90%)', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan penarikan daftar pasien PTM mangkir dari RME setiap pekan ke-4 dan pemberdayaan PMO keluarga.\n2. Usulkan buffer stock strip GDS/kolesterol untuk Posyandu ILP pada RUK tahun berikutnya.'
    });

    // TAB 4: KLASTER 4 (P2M & KESLING — PEMILIK INM 4: TB SO)
    state.tabs.klaster4.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Penanggulangan TB & Penyakit Menular', pjSub: 'PJ P2 TB', layanan: 'Pengobatan TB SO, Investigasi Kontak & TPT', cap: '86%', target: '>= 90%', sop: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO' },
        { id: nextUid('il'), sub: 'Surveilans Epidemiologi & SKDR', pjSub: 'PJ Surveilans', layanan: 'Ketepatan & kelengkapan SKDR mingguan', cap: '96%', target: '100%', sop: 'SOP Pelaporan SKDR Mingguan & Penyelidikan Epidemiologi' },
        { id: nextUid('il'), sub: 'Kesehatan Lingkungan', pjSub: 'PJ Kesling', layanan: 'Inspeksi Kesling TTU, TPM & kualitas air minum', cap: '84%', target: '>= 85%', sop: 'SOP Inspeksi Kesehatan Lingkungan TTU/TPM' }
    ];
    state.tabs.klaster4.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM4', judul: 'Keberhasilan Pengobatan Pasien TB SO', target: '>= 90%', cap: '86,0%', sop: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO', ket: 'INM Melekat Klaster 4 (PMK 30/2022)' }
    ];
    _populateTeamAccredPreset('klaster4', {
        klaster: KLASTER_ILP[3], pj: 'PJ Mutu Klaster 4 (P2M & Kesling)',
        indikator: 'Keberhasilan Pengobatan Pasien TB SO (INM 4)', base: 87, target: 90, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[3], judul: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', dimensi: 'Efektif', tujuan: 'Memutus penularan TB dan mencegah resistensi OAT (TB RO)', do: 'Persentase pasien TB Sensitif Obat yang dinyatakan sembuh atau pengobatan lengkap sesuai SITB', num: 'Jumlah pasien TB SO sembuh + lengkap', den: 'Total kohort pasien TB SO diobati', target: '>= 90%', frek: 'Bulanan / SITB', pj: 'PJ P2 TB' },
            { id: nextUid('pm'), klaster: KLASTER_ILP[3], judul: 'Cakupan Investigasi Kontak Serumah Pasien TB (IMPEL K4)', dimensi: 'Efektif', tujuan: 'Menemukan kasus TB & pemberian TPT sedini mungkin', do: 'Persentase kontak serumah pasien TB terkonfirmasi yang dilakukan skrining gejala/TCM', num: 'Jumlah kontak serumah diinvestigasi', den: 'Total kontak serumah tercatat', target: '>= 90%', frek: 'Bulanan / SITB', pj: 'PJ P2 TB' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM4', nama: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', target: 90, unit: '%', months: [87, 88, 89, 90, 90, 91, 92, 92, 93, 94, 94, 95] },
            { id: nextUid('mv'), nama: 'Cakupan Investigasi Kontak Serumah TB (Klaster 4)', target: 90, unit: '%', months: [78, 81, 84, 86, 88, 90, 91, 92, 93, 94, 94, 95] }
        ],
        pdsaList: [
            { periode: 'TW I', indikator: 'INM 4: Keberhasilan Pengobatan TB SO', gap: 'TW I: 88% (Tgt >= 90%)', penyebab: 'Pasien fase lanjutan berisiko mangkir ambil OAT bila PMO keluarga kurang aktif', rtl: 'Audit kohort SITB bulanan, kontrak komitmen PMO keluarga & pelacakan mangkir OAT H+1 bersama bidan desa', evaluasi: 'TW II (90,3%), TW III (92,3%) & TW IV (94,3%) konsisten di atas target nasional 90%', status: 'Tercapai' },
            { periode: 'TW II', indikator: 'Investigasi Kontak Serumah TB', gap: 'TW I: 81% (Tgt >= 90%)', penyebab: 'Keterbatasan pot dahak di Pustu & keterlibatan kader TB desa belum merata', rtl: 'Distribusi buffer pot dahak ke Pustu & aktivasi kader TB pendampingan kontak', evaluasi: 'TW IV mencapai 94,3% (melampaui target 90%)', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan SOP Pelacakan Mangkir OAT H+1 dan pengingat WA H-2 jadwal kontrol dahak/obat.\n2. Lanjutkan validasi data SITB setiap akhir bulan sebelum pelaporan Lokmin.'
    });

    // TAB 5: LINTAS KLASTER (IGD, RAWAT INAP, FARMASI, LAB & RME)
    state.tabs.lintas.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'IGD & Kegawatdaruratan', pjSub: 'PJ IGD', layanan: 'Triase & Response Time <= 5 menit', cap: '92%', target: '100%', sop: 'SOP Triase & Response Time Kegawatdaruratan IGD' },
        { id: nextUid('il'), sub: 'Rawat Inap & Persalinan', pjSub: 'PJ Rawat Inap', layanan: 'Asesmen awal medis & keperawatan <= 24 jam', cap: '94%', target: '100%', sop: 'SOP Asesmen Awal Pasien Rawat Inap <= 24 Jam' },
        { id: nextUid('il'), sub: 'Farmasi, Lab & Rekam Medis', pjSub: 'PJ Farmasi/Lab/RM', layanan: 'Kelengkapan RME <= 24 jam (Selaras IMPP) & Waktu Tunggu Obat <= 15 mnt', cap: '81%', target: '>= 95%', sop: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam' }
    ];
    _populateTeamAccredPreset('lintas', {
        klaster: KLASTER_ILP[4], pj: 'PJ Mutu Lintas Klaster (IGD/Ranap/Farmasi/Lab)',
        indikator: 'Kelengkapan Pengisian RME <= 24 Jam (Selaras IMPP)', base: 81, target: 95, unit: '%', dimensi: 'Terintegrasi',
        sopUtama: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam',
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kelengkapan Pengisian RME <= 24 Jam (Selaras IMPP)', target: 95, unit: '%', months: [81, 84, 88, 91, 93, 95, 95.5, 96, 96.5, 97, 97.5, 98] },
            { id: nextUid('mv'), nama: 'Response Time Pelayanan IGD <= 5 Menit', target: 100, unit: '%', months: [94, 96, 98, 99, 100, 100, 100, 100, 100, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Kelengkapan RME <= 24 Jam (IMPP)', gap: 'TW I: 84,3% (Tgt >= 95%)', penyebab: 'Kolom edukasi & kode ICD-10 sering terlewat saat antrean padat karena belum mandatory', rtl: 'Aktifkan validasi wajib isi (mandatory field) di RME, cetak daftar cepat 50 kode ICD-10 & audit 30 sampel RME/minggu', evaluasi: 'TW III (96%) & TW IV (97,5%) melampaui target 95%', status: 'Tercapai' },
            { periode: 'TW I', indikator: 'Response Time IGD <= 5 Menit', gap: 'TW I: 96% (Tgt 100%)', penyebab: 'Kunjungan simultan 2–3 pasien pada shift sore', rtl: 'Aktifkan sistem panggil tim perawat cadangan & penataan ulang troli emergensi', evaluasi: 'Sejak Mei hingga Desember stabil 100% <= 5 menit', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan fitur mandatory field pada RME dan review mingguan 30 sampel berkas oleh PJ Rekam Medis.\n2. Pertahankan pemisahan jalur racikan dan non-racikan di Farmasi pada jam puncak.'
    });
}

// ==========================================================================
// 2. PRESET TAB 6 (TIM PPI: INM 1 & 2, 3 ICRA, 5 LAPORAN RUTIN)
//    & TAB 7 (TIM KP: INM 3, 7 STD, 7 LKG, 6 SKP, IKP, BUDAYA KP)
// ==========================================================================

function _loadPresetPpiKp() {
    var d6 = state.tabs.ppi;
    d6.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM1', judul: 'Kepatuhan Kebersihan Tangan (5 Momen WHO)', target: '>= 85%', cap: '76,4%', sop: 'SOP Kebersihan Tangan 5 Momen & 6 Langkah WHO', ket: 'INM Melekat Tim PPI (PMK 30/2022)' },
        { id: nextUid('inm'), kode: 'INM2', judul: 'Kepatuhan Penggunaan APD', target: '100%', cap: '94,0%', sop: 'SOP Penggunaan APD Sesuai Indikasi', ket: 'INM Melekat Tim PPI (PMK 30/2022)' }
    ];
    d6.specs.icra_prg = [
        { id: nextUid('ip'), risiko: 'Penularan TB/ISPA di ruang tunggu & poli umum saat antrean padat', p: 4, d: 4, s: 3, skor: '', mit: 'Skrining batuk pintu masuk, masker gratis, exhaust fan & jalur cepat Poli TB' },
        { id: nextUid('ip'), risiko: 'Tertusuk jarum/benda tajam (NSI) pada tindakan IGD, Gigi & Lab', p: 3, d: 4, s: 2, skor: '', mit: 'Larangan recapping, safety box <= 3/4 penuh & alur PPP' },
        { id: nextUid('ip'), risiko: 'Kontaminasi silang instrumen ruang gigi & bedah minor', p: 3, d: 4, s: 2, skor: '', mit: 'Sentralisasi sterilisasi autoclave terkalibrasi & cek indikator kimia' },
        { id: nextUid('ip'), risiko: 'Phlebitis pada pemasangan infus Rawat Inap/IGD', p: 3, d: 3, s: 2, skor: '', mit: 'Kepatuhan 100% bundles infus & stiker tanggal pasang <= 72 jam' }
    ];
    d6.specs.icra_kon = [
        { id: nextUid('ik'), proyek: 'Renovasi Plafon & Dinding Ruang KIA/Imunisasi', tipe: 'C', grp: 'Sedang', kelas: '', mit: 'Partisi kedap debu, vakum HEPA, relokasi layanan sementara & pembersihan basah' },
        { id: nextUid('ik'), proyek: 'Perbaikan Lantai & Saluran Air Ruang IGD/Tindakan', tipe: 'C', grp: 'Tinggi', kelas: '', mit: 'Isolasi penuh area kerja, kontrol lalu lintas pekerja & disinfeksi terminal' }
    ];
    d6.specs.icra_out = [
        { id: nextUid('io'), risiko: 'Potensi Outbreak / KLB Diare Akut Pasca Musim Hujan', p: 4, d: 4, s: 2, skor: '', mit: 'Kewaspadaan kontak, stok oralit/cairan, klorin 0,5% & PE 1x24 jam' },
        { id: nextUid('io'), risiko: 'Potensi Outbreak / KLB Campak & Penyakit Menular Airborne', p: 3, d: 4, s: 3, skor: '', mit: 'Ruang isolasi sementara, APD N95, pelacakan kontak & koordinasi Dinkes' }
    ];
    ['icra_prg', 'icra_kon', 'icra_out'].forEach(function (k) { applySpecSchemaCalc(k, d6.specs[k]); });

    _populateTeamAccredPreset('ppi', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator / Tim PPI',
        indikator: 'Kepatuhan Kebersihan Tangan 5 Momen WHO (INM 1) & APD (INM 2)', base: 80, target: 85, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Kebersihan Tangan 5 Momen WHO & SOP Penggunaan APD',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'INM 1: Kepatuhan Kebersihan Tangan (5 Momen WHO)', dimensi: 'Keselamatan', tujuan: 'Mencegah transmisi infeksi HAIs di fasilitas kesehatan', do: 'Kepatuhan petugas melaksanakan 5 Momen WHO pada minimal 200 peluang observasi/bulan', num: 'Jumlah peluang patuh handrub/handwash', den: 'Total peluang observasi (>= 200/bln)', target: '>= 85%', frek: 'Bulanan / Audit PPI', pj: 'Koordinator PPI' },
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', dimensi: 'Keselamatan', tujuan: 'Melindungi petugas & pasien dari paparan bahan infeksius', do: 'Kepatuhan petugas mengenakan APD lengkap sesuai indikasi klinis dan transmisi', num: 'Jumlah petugas patuh APD', den: 'Total petugas diamati', target: '100%', frek: 'Bulanan / Audit PPI', pj: 'Koordinator PPI' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM1', nama: 'INM 1: Kepatuhan Kebersihan Tangan (5 Momen WHO)', target: 85, unit: '%', months: [80, 82, 84, 85, 86, 87, 88, 89, 90, 91, 92, 92] },
            { id: nextUid('mv'), inmCode: 'INM2', nama: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', target: 100, unit: '%', months: [96, 98, 99, 100, 100, 100, 100, 100, 100, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I', indikator: 'INM 1: Kebersihan Tangan (5 Momen)', gap: 'TW I: 82,0% (Tgt >= 85%)', penyebab: 'Dispenser handrub di 5 ruang > 1,5m dari meja periksa & skor audit belum dipublikasikan ke ruangan', rtl: 'Tata ulang 14 bracket handrub pada titik point of care (<= 1m), pasang poster 5 Momen kontras tinggi & publikasi papan skor bulanan', evaluasi: 'TW II (86%), TW III (89%) & TW IV (91,7%) konsisten melampaui target 85%', status: 'Tercapai' },
            { periode: 'TW I', indikator: 'INM 2: Kepatuhan Penggunaan APD', gap: 'TW I: 97,7% (Tgt 100%)', penyebab: 'Stok sarung tangan ukuran kecil sempat kosong di ruang tindakan sore', rtl: 'Tetapkan buffer stock APD di tiap poli & cek stok saat operan shift', evaluasi: 'TW II–IV stabil 100% sesuai target PMK 30/2022', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan publikasi Papan Skor Kebersihan Tangan per ruangan setiap Lokmin Bulanan.\n2. Lanjutkan jadwal servis bulanan exhaust fan Poli TB dan surveilans aktif bundles HAIs.'
    });

    // TAB 7: TIM KESELAMATAN PASIEN (PEMILIK INM 3: IDENTIFIKASI PASIEN)
    var d7 = state.tabs.kp;
    d7.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM3', judul: 'Kepatuhan Identifikasi Pasien (SKP 1)', target: '100%', cap: '92,0%', sop: 'SOP Identifikasi Pasien Menggunakan 2 Identitas Aktif', ket: 'INM Melekat Tim KP (PMK 30/2022)' }
    ];
    d7.specs.kp_std = [
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 1–2: Hak Pasien & Mendidik Pasien dan Keluarga', st: 'Terlaksana', bukti: 'Informed consent & catatan edukasi RME', rtl: 'Audit kelengkapan edukasi triwulanan' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 3–4: Kesinambungan Layanan & Peningkatan Kinerja', st: 'Terlaksana', bukti: 'Form transfer SBAR & rekap 6 SKP', rtl: 'Verifikasi hand-over SBAR tiap operan shift' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 5–7: Peran Kepemimpinan, Diklat Staf & Komunikasi KP', st: 'Terlaksana', bukti: 'SK Tim KP, sosialisasi Lokmin & just culture', rtl: 'Refresing IKP & SBAR bagi pegawai baru' },
        { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 1–3: Budaya KP, Kepemimpinan & Integrasi ManRisk', st: 'Terlaksana', bukti: 'Survei Budaya KP & Profil Risiko', rtl: 'Perkuat dimensi respon non-punitive' },
        { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 4–7: Pelaporan IKP 2x24 Jam, Belajar & Cegah Cedera', st: 'Terlaksana', bukti: 'SOP IKP, investigasi sederhana & RCA', rtl: 'Pembelajaran IKP anonim bulanan di Lokmin' }
    ];
    d7.specs.kp_skp = [
        { id: nextUid('sk'), skp: SKP_BAKU[0], ind: 'Kepatuhan 2 identitas aktif (Nama & Tgl Lahir)', target: '100', cap: '95', sop: 'SOP Identifikasi Pasien 2 Identitas Aktif', rtl: 'Audit mingguan & stiker pengingat meja' },
        { id: nextUid('sk'), skp: SKP_BAKU[1], ind: 'Kepatuhan SBAR & TBaK nilai kritis', target: '100', cap: '92', sop: 'SOP Komunikasi Efektif SBAR & TBaK', rtl: 'Stempel TBaK & simulasi SBAR IGD/Ranap' },
        { id: nextUid('sk'), skp: SKP_BAKU[2], ind: 'Pelabelan 100% obat LASA & High Alert', target: '100', cap: '96', sop: 'SOP Pengelolaan Obat LASA & High Alert', rtl: 'Rak terpisah, Tall Man Lettering & double check' },
        { id: nextUid('sk'), skp: SKP_BAKU[3], ind: 'Checklist time-out bedah minor / cabut gigi', target: '100', cap: '98', sop: 'SOP Keselamatan Bedah Minor & Gigi', rtl: 'Verifikasi time-out sebelum tindakan' },
        { id: nextUid('sk'), skp: SKP_BAKU[4], ind: 'Kepatuhan kebersihan tangan 5 Momen WHO', target: '85', cap: '82', sop: 'SOP Kebersihan Tangan 5 Momen WHO', rtl: 'Sinergi audit bersama Tim PPI' },
        { id: nextUid('sk'), skp: SKP_BAKU[5], ind: 'Asesmen risiko jatuh (Get Up & Go)', target: '100', cap: '90', sop: 'SOP Pencegahan & Asesmen Risiko Jatuh', rtl: 'Pita kuning, handrail & karpet anti-slip' }
    ];
    d7.specs.kp_ikp = [
        { id: nextUid('ik'), tgl: '2027-02-14', unit: 'Farmasi', jns: 'KNC', uraian: 'Hampir tertukar obat LASA saat antrean padat, terdeteksi pada double check', p: 3, d: 2, grd: '', rtl: 'Investigasi sederhana, pisahkan rak LASA & pasang label Tall Man Lettering' },
        { id: nextUid('ik'), tgl: '2027-05-18', unit: 'Poli Lansia', jns: 'KPCS', uraian: 'Lantai koridor licin saat hujan berpotensi pasien lansia jatuh', p: 4, d: 2, grd: '', rtl: 'Pasang karpet anti-slip & rambu peringatan lantai basah' },
        { id: nextUid('ik'), tgl: '2027-07-09', unit: 'Rawat Inap', jns: 'KTD', uraian: 'Pasien lansia terpeleset ringan di kamar mandi tanpa cedera berat', p: 2, d: 4, grd: '', rtl: 'RCA <= 45 hari, pasang handrail kamar mandi & skrining jatuh wajib di loket' }
    ];
    applySpecSchemaCalc('kp_ikp', d7.specs.kp_ikp);
    d7.specs.kp_bud = [
        { id: nextUid('kb'), dim: 'Kerja Sama dalam Unit Layanan', pos: '88', target: '80', rtl: 'Pertahankan kolaborasi lintas klaster ILP' },
        { id: nextUid('kb'), dim: 'Umpan Balik & Komunikasi Mengenai Insiden', pos: '84', target: '80', rtl: 'Pertahankan sesi pembelajaran IKP anonim di Lokmin' },
        { id: nextUid('kb'), dim: 'Respon Tidak Menyalahkan (Non-Punitive)', pos: '81', target: '80', rtl: 'Meningkat dari 68% menjadi 81% pasca deklarasi just culture' },
        { id: nextUid('kb'), dim: 'Dukungan Manajemen untuk Keselamatan Pasien', pos: '87', target: '80', rtl: 'Pertahankan dukungan anggaran sarana pencegahan jatuh & LASA' }
    ];

    _populateTeamAccredPreset('kp', {
        klaster: KLASTER_ILP[4], pj: 'Koordinator Keselamatan Pasien',
        indikator: 'Kepatuhan Identifikasi Pasien (INM 3 / SKP 1) & 6 SKP', base: 95, target: 100, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Identifikasi Pasien 2 Identitas Aktif & SOP Pencegahan Jatuh',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[4], judul: 'INM 3: Kepatuhan Identifikasi Pasien (SKP 1)', dimensi: 'Keselamatan', tujuan: 'Mencegah kesalahan identitas pada tindakan, obat & sampel', do: 'Verifikasi aktif minimal 2 identitas (Nama & Tanggal Lahir) sebelum prosedur klinis/obat/lab', num: 'Jumlah prosedur teridentifikasi benar', den: 'Total prosedur diamati', target: '100%', frek: 'Bulanan / Audit SKP', pj: 'Koordinator KP' },
            { id: nextUid('pm'), klaster: KLASTER_ILP[4], judul: 'Kepatuhan Asesmen Risiko Jatuh — SKP 6', dimensi: 'Keselamatan', tujuan: 'Mencegah insiden pasien jatuh di area layanan', do: 'Skrining Get Up & Go dan penandaan pita kuning pada seluruh pasien lansia/berisiko', num: 'Pasien berisiko yang diskrining', den: 'Total pasien berisiko', target: '100%', frek: 'Bulanan / Audit SKP', pj: 'Koordinator KP' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM3', nama: 'INM 3: Kepatuhan Identifikasi Pasien (SKP 1)', target: 100, unit: '%', months: [95, 97, 98, 99, 100, 100, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6)', target: 100, unit: '%', months: [90, 92, 94, 96, 98, 99, 100, 100, 100, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'INM 3: Identifikasi Pasien (SKP 1)', gap: 'TW I: 96,7% (Tgt 100%)', penyebab: 'Pada jam sibuk petugas hanya menyebut nama tanpa menanyakan tanggal lahir', rtl: 'Pasang stiker pengingat 2 identitas di meja Farmasi/IGD/Lab & audit kepatuhan mingguan', evaluasi: 'TW III & TW IV mencapai 100% sesuai target PMK 30/2022', status: 'Tercapai' },
            { periode: 'TW II–III', indikator: 'SKP 6 (Risiko Jatuh) & Budaya Non-Punitive', gap: 'TW I: 92% & 1 KTD terpeleset', penyebab: 'Belum tersedia handrail kamar mandi & pita kuning skrining di pendaftaran', rtl: 'Pemasangan handrail, karpet anti-slip, pita kuning skrining & deklarasi just culture', evaluasi: 'TW III–IV 100% patuh SKP 6, 0 KTD jatuh berulang & skor budaya naik ke 81%', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan stiker pengingat 2 identitas aktif dan wajib cantumkan tanggal lahir pada etiket obat/tabung sampel.\n2. Laksanakan Survei Budaya Keselamatan Pasien secara rutin 1 kali setahun setiap Triwulan IV.'
    });
}

// ==========================================================================
// 3. PRESET TAB 8 (MFK), TAB 9 (K3), TAB 10 (MANRISK) & TAB 11 (SKM + INM 6)
// ==========================================================================

function _loadPresetMfkK3MrSkm() {
    // TAB 8: TIM MFK (HVA KAISER & 7 INDIKATOR UTAMA MFK)
    var d8 = state.tabs.mfk;
    d8.specs.mfk_hva = [
        ['Alam', 'Gempa Bumi', 2, 2, 2, 2, 2, 2, 2, 'Simulasi evakuasi, titik kumpul & perkuatan rak alkes/obat'],
        ['Alam', 'Banjir / Genangan Hujan', 2, 1, 2, 2, 2, 1, 2, 'Peninggian panel listrik, pompa air & pengamanan arsip'],
        ['Teknologi', 'Padam Listrik PLN Berkepanjangan', 3, 2, 1, 3, 2, 2, 2, 'Uji genset mingguan, UPS RME/Cold Chain & cadangan BBM 48 jam'],
        ['Teknologi', 'Kebakaran Gedung / Korsleting', 2, 3, 3, 3, 2, 2, 2, 'Inspeksi APAR bulanan, cek panel listrik & latihan Kode Merah'],
        ['Manusia', 'KLL / Bencana Massal', 2, 3, 1, 2, 2, 2, 2, 'Aktivasi Disaster Plan, triase halaman & koordinasi PSC 119'],
        ['Hazmat', 'Tumpahan Limbah B3 / Reagen', 2, 2, 1, 2, 2, 1, 2, 'Spill kit lengkap di Lab/IGD/TPS B3 & SOP penanganan tumpahan']
    ].map(function (x) { return { id: nextUid('hv'), kat: x[0], kjd: x[1], p: x[2], hm: x[3], pr: x[4], bs: x[5], ks: x[6], in: x[7], ek: x[8], ris: '', mit: x[9] }; });
    applySpecSchemaCalc('mfk_hva', d8.specs.mfk_hva);

    _populateTeamAccredPreset('mfk', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator MFK Puskesmas',
        indikator: 'Kepatuhan Inspeksi 7 Program MFK, APAR & Kalibrasi Alkes', base: 86, target: 100, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Inspeksi Fasilitas, APAR, Utilitas & Kalibrasi Alkes',
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kepatuhan Inspeksi 7 Program Utama MFK & Utilitas', target: 100, unit: '%', months: [86, 90, 92, 94, 96, 98, 98, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Persentase Alkes Wajib Uji Terkalibrasi Laik Pakai', target: 100, unit: '%', months: [82, 85, 88, 90, 94, 96, 98, 100, 100, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Inspeksi APAR, Utilitas & Spill Kit B3', gap: 'TW I: 89,3% (Tgt 100%)', penyebab: '2 APAR mendekati masa servis & isi spill kit TPS B3 kurang lengkap', rtl: 'Pasang kartu kendali bulanan di 12 APAR, servis isi ulang & lengkapi 4 paket spill kit B3 via BLUD', evaluasi: 'TW III–IV 100% APAR, genset, IPAL & spill kit dalam kondisi laik pakai', status: 'Tercapai' },
            { periode: 'TW II', indikator: 'Kalibrasi Alkes & Simulasi Kode Merah', gap: 'TW I: 85% (Tgt 100%)', penyebab: 'Jadwal kalibrasi BPFK dan latihan Kode Merah belum diikuti seluruh 55 pegawai', rtl: 'Realisasi kalibrasi BPFK via BLUD, update ASPAK & gelar simulasi Kode Merah bagi seluruh pegawai', evaluasi: 'TW III–IV 100% alkes wajib uji terkalibrasi & 55 pegawai terlatih APAR/evakuasi', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan jadwal inspeksi wajib 7 program MFK pada pekan pertama setiap bulan dengan kartu kendali fisik.\n2. Jadwalkan anggaran kalibrasi BPFK dan servis APAR rutin di RUK BLUD tahun berikutnya.'
    });

    // TAB 9: TIM K3 (HRA, INSPEKSI, MCU/KEBUGARAN, KAK/PAK/NEAR MISS & 11 INDIKATOR K3)
    var d9 = state.tabs.k3;
    d9.specs.k3_hra = [
        ['Ruang Genset & Poli Gigi', 'Fisik', 'Kebisingan mesin & pencahayaan < 300 lux', 3, 3, '', 'Rekayasa Teknik', 'Peredam genset, ear plug & lampu LED >= 300 lux'],
        ['Lab & Sterilisasi', 'Kimia', 'Paparan uap klorin/reagen B3', 3, 4, '', 'Substitusi', 'Ventilasi exhaust, map MSDS & sarung tangan nitril'],
        ['IGD, Poli TB & Lab', 'Biologi', 'Tertusuk jarum (NSI) & droplet TB', 4, 4, '', 'Administratif', 'Larangan recapping, safety box <= 3/4, APD N95 & vaksin Hep-B'],
        ['Loket, RME & Poli', 'Ergonomi', 'Duduk statis > 4 jam & angkat pasien manual', 4, 3, '', 'Administratif', 'Peregangan 10.00/14.00, kursi ergonomis & teknik angkat aman'],
        ['IGD & Rawat Inap', 'Psikososial', 'Beban shift malam & komplain pasien', 3, 3, '', 'Administratif', 'Rotasi shift proporsional, konseling & MCU berkala']
    ].map(function (x) { return { id: nextUid('hr'), unit: x[0], kat: x[1], sbr: x[2], p: x[3], s: x[4], lvl: '', hrk: x[6], mit: x[7] }; });
    applySpecSchemaCalc('k3_hra', d9.specs.k3_hra);

    _populateTeamAccredPreset('k3', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator K3 Puskesmas',
        indikator: 'Kepatuhan Pengendalian HRA & 11 Indikator K3 Fasyankes', base: 84, target: 95, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Inspeksi K3, Pengelolaan MSDS B3 & Alur Pajanan NSI',
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Rata-rata Kepatuhan 11 Indikator K3 Fasyankes', target: 95, unit: '%', months: [84, 86, 88, 90, 92, 94, 95, 96, 97, 98, 98, 99] },
            { id: nextUid('mv'), nama: 'Cakupan Pemeriksaan Kesehatan & Kebugaran Karyawan', target: 90, unit: '%', months: [35, 50, 62, 72, 80, 85, 90, 92, 94, 95, 96, 96.4] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Kelengkapan MSDS B3 & Pencahayaan K3', gap: 'TW I: 75% (Tgt 100%)', penyebab: '3 reagen baru belum ada lembar MSDS cetak & lampu ruang arsip redup', rtl: 'Susun map MSDS/LDKB mutakhir di Lab/Farmasi/TPS B3 & ganti lampu LED >= 300 lux', evaluasi: 'TW III–IV 100% bahan B3 dilengkapi MSDS & pencahayaan memenuhi standar', status: 'Tercapai' },
            { periode: 'TW II', indikator: 'MCU & Kebugaran Jasmani Pegawai', gap: 'TW I: 49% (Tgt >= 90%)', penyebab: 'Jadwal pelayanan padat membuat pegawai menunda pemeriksaan kesehatan', rtl: 'Jadwalkan MCU internal bergilir per klaster, tes Rockport & peregangan 10.00/14.00', evaluasi: 'TW IV mencapai 96,4% pegawai terperiksa MCU & 0 kasus KAK/PAK/NSI', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan inspeksi K3 berkala memakai checklist 5 bahaya HRA setiap triwulan.\n2. Lanjutkan jadwal MCU internal tahunan dan vaksinasi Hepatitis B bagi pegawai baru risiko tinggi.'
    });

    // TAB 10: TIM MANAJEMEN RISIKO (PROFIL RISIKO, FMEA, RISIKO REAKTIF)
    var d10 = state.tabs.manrisk;
    d10.specs.mr_reg = [
        [KLASTER_ILP[4], 'Kesalahan pemberian obat LASA pada jam sibuk Farmasi', 'Rak mirip berdekatan & belum konsisten double check', 3, 4, 'Pisahkan rak LASA, Tall Man Lettering & wajib double check', 'PJ Farmasi'],
        [KLASTER_ILP[4], 'Keterlambatan penanganan pasien gawat darurat IGD', 'Triase belum terpilah saat kunjungan simultan', 2, 5, 'Triase cepat <= 5 menit & sistem panggil tim cadangan', 'PJ IGD'],
        [KLASTER_ILP[1], 'Kerusakan potensi vaksin akibat suhu cold chain keluar 2–8°C', 'Fluktuasi listrik & cek suhu hari libur terlewat', 2, 4, 'Alarm suhu digital, piket hari libur & UPS backup', 'PJ Imunisasi'],
        [KLASTER_ILP[0], 'Gangguan jaringan RME menghambat antrean pendaftaran', 'Koneksi internet tunggal tanpa backup', 4, 3, 'Modem backup 4G/5G & SOP peralihan form manual darurat', 'PJ SIK'],
        [KLASTER_ILP[3], 'Penularan TB di ruang tunggu pasien umum & lansia', 'Alur pasien batuk belum terpisah sejak pintu masuk', 3, 4, 'Skrining batuk loket, masker gratis & jalur cepat Poli TB', 'PJ Klaster 4']
    ].map(function (x) { return { id: nextUid('mr'), kl: x[0], ris: x[1], ak: x[2], p: x[3], d: x[4], grd: '', mit: x[5], pj: x[6] }; });
    d10.specs.mr_fmea = [
        ['Penyerahan Obat Farmasi', 'Obat LASA tertukar saat antrean padat', 'Salah minum obat / KTD', 7, 6, 6, 'Pisahkan rak LASA, stiker warna & verifikasi 5 Benar', 5, 2, 2],
        ['Identifikasi Pasien IGD', 'Pasien nama sama tidak dicek tgl lahir', 'Salah tindakan / obat', 8, 4, 5, 'Wajib 2 identitas aktif & gelang identitas IGD/Ranap', 6, 2, 2],
        ['Penyimpanan Cold Chain Vaksin', 'Suhu kulkas vaksin < 2°C atau > 8°C', 'Vaksin rusak / KIPI', 8, 3, 6, 'Alarm suhu digital, checklist 2x/hari & UPS backup', 6, 1, 2],
        ['Pelayanan Sampel Lab', 'Label tabung spesimen tertukar', 'Salah diagnosis terapi', 7, 4, 5, 'Pelabelan barcode depan pasien & double check hasil', 5, 2, 2]
    ].map(function (x) { return { id: nextUid('fm'), prs: x[0], mod: x[1], efk: x[2], s: x[3], o: x[4], d: x[5], rpn: '', red: x[6], s2: x[7], o2: x[8], d2: x[9], rpn2: '' }; });
    applySpecSchemaCalc('mr_reg', d10.specs.mr_reg);
    applySpecSchemaCalc('mr_fmea', d10.specs.mr_fmea);

    _populateTeamAccredPreset('manrisk', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator Manajemen Risiko',
        indikator: 'Realisasi Mitigasi Profil Risiko & Pemantauan Penurunan RPN FMEA', base: 80, target: 95, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Manajemen Risiko Terintegrasi & Analisis Proaktif FMEA',
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Realisasi Mitigasi Profil Risiko Tinggi/Ekstrem', target: 95, unit: '%', months: [78, 82, 85, 88, 90, 92, 94, 95, 96, 98, 98, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Risiko Gangguan Jaringan RME & Cold Chain', gap: '2 Kejadian risiko reaktif (ISP & fluktuasi listrik)', penyebab: 'Jaringan internet tunggal tanpa backup & kulkas vaksin belum memakai UPS khusus', rtl: 'Pasang modem backup 4G RME, UPS cold chain, alarm suhu digital & uji SOP manual darurat', evaluasi: 'Skor risiko residual turun ke level Rendah (3–4); 0 kerusakan vaksin sepanjang tahun', status: 'Tercapai' },
            { periode: 'TW II–III', indikator: 'Pemantauan Redesain FMEA (4 Proses Kritis)', gap: 'RPN Awal 140–252', penyebab: 'Titik rawan pada LASA, identifikasi IGD, cold chain & pelabelan lab', rtl: 'Implementasi penuh redesain FMEA & audit ulang skor S×O×D setiap semester', evaluasi: 'RPN Akhir turun 85%–92% (rentang 12–24) di seluruh 4 proses kritis', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Review Profil Risiko lintas 5 Klaster ILP secara rutin tiap triwulan pada forum Lokmin.\n2. Tetapkan 1–2 topik FMEA proaktif baru untuk siklus tahun berikutnya berdasarkan insiden/temuan audit.'
    });

    // TAB 11: TIM SKM & PENGADUAN (PEMILIK INM 6: KEPUASAN MASYARAKAT >= 76,61)
    var d11 = state.tabs.skm;
    d11.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM6', judul: 'Kepuasan Pasien / Masyarakat (SKM)', target: '>= 76,61', cap: '81,20', sop: 'SOP Pelaksanaan Survei Kepuasan Masyarakat (SKM) 9 Unsur', ket: 'INM Melekat Tim SKM (PMK 30/2022)' }
    ];
    var nrrs = [3.52, 3.44, 3.34, 3.72, 3.50, 3.58, 3.62, 3.48, 3.42];
    var rtls = ['Pertahankan papan informasi syarat layanan di pintu masuk', 'Pertahankan alur loket terintegrasi 5 Klaster ILP', 'Pertahankan pemisahan jalur obat racikan & monitor waktu tunggu', 'Pertahankan transparansi tarif Perda & gratis JKN', 'Jaga kesesuaian paket pelayanan tiap klaster', 'Lanjutkan pelatihan klinis & penyegaran SOP pegawai', 'Pertahankan budaya 5S (Senyum, Sapa, Salam, Sopan, Santun)', 'Pertahankan 14 standing QR Code SKM & respon SLA WA aduan', 'Pertahankan kursi prioritas lansia/ibu hamil & kebersihan ruang tunggu'];
    d11.specs.skm_9 = SKM_BAKU.map(function (u, i) { return { id: nextUid('sk'), kd: u[0], uns: u[1], nrr: nrrs[i], ter: '', ikm: '', mutu: '', rtl: rtls[i] }; });
    applySpecSchemaCalc('skm_9', d11.specs.skm_9);
    d11.specs.keluhan = [
        { id: nextUid('kl'), tgl: '2027-02-12', knl: 'Kotak Saran', unit: 'Loket & Poli', isi: 'Antrean pendaftaran Senin pagi cukup lama pukul 08.30–10.00 WIB', grd: 'Hijau (7 hr)', tl: 'Tambahan 1 petugas loket jam puncak & antrean prioritas lansia', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2027-05-19', knl: 'WhatsApp Resmi', unit: 'Farmasi', isi: 'Waktu tunggu obat racikan anak mencapai 35 menit', grd: 'Kuning (3 hr)', tl: 'Pemisahan jalur racikan vs non-racikan & papan estimasi waktu', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2027-08-04', knl: 'Tatap Muka / CS', unit: 'IGD', isi: 'Keluarga pasien mengharapkan penjelasan alur rujukan lebih rinci', grd: 'Merah (1x24 jam)', tl: 'Klarifikasi langsung < 24 jam & penguatan komunikasi SBAR keluarga', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2027-10-21', knl: 'SP4N-LAPOR', unit: 'Sarpras', isi: 'Kursi tunggu prioritas lansia terbatas saat kunjungan ramai', grd: 'Hijau (7 hr)', tl: 'Penambahan 2 deret kursi prioritas lansia/ibu hamil via BLUD', st: 'Selesai' }
    ];

    _populateTeamAccredPreset('skm', {
        klaster: KLASTER_ILP[0], pj: 'PJ Survei SKM & Pengaduan',
        indikator: 'Nilai Indeks Kepuasan Masyarakat — SKM 9 Unsur (INM 6)', base: 81.2, target: 76.61, unit: '', dimensi: 'Berorientasi Pasien',
        targetLabel: '>= 76,61 (Standar PMK 30/2022)',
        sopUtama: 'SOP Survei SKM 9 Unsur & SOP Penanganan Pengaduan Pelanggan',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'INM 6: Kepuasan Pasien / Masyarakat (SKM 9 Unsur)', dimensi: 'Berorientasi Pasien', tujuan: 'Mengukur kepuasan masyarakat terhadap 9 unsur layanan Puskesmas', do: 'Nilai IKM hasil survei 9 unsur sesuai PermenPANRB 14/2017 skala 0–100', num: 'Total nilai NRR tertimbang × 25', den: 'Skala 100', target: '>= 76,61', frek: 'Bulanan & Semesteran / SKM', pj: 'PJ SKM & Pengaduan' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM6', nama: 'INM 6: Nilai Indeks Kepuasan Masyarakat (SKM 9 Unsur)', target: 76.61, unit: '', months: [81.2, 81.8, 82.4, 83.0, 83.8, 84.5, 85.2, 86.0, 86.8, 87.4, 88.0, 88.4] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Unsur Waktu Penyelesaian (U3) & Antrean', gap: 'U3 terendah (80,5) & aduan antrean Senin pagi', penyebab: 'Penumpukan pendaftaran pagi & jalur obat racikan tercampur', rtl: 'Aktifkan loket prioritas lansia/ibu hamil, tambahan petugas jam puncak & pisahkan jalur obat racikan', evaluasi: 'Nilai IKM naik konsisten dari 81,8 (TW I) menjadi 87,9 (TW IV — Mutu B/mendekati A)', status: 'Tercapai' },
            { periode: 'TW II–III', indikator: 'Pencatatan Keluhan & Akses Survei QR SKM', gap: 'QR SKM baru terpasang di loket depan', penyebab: 'Belum ada standing QR di 14 poli & keluhan lisan belum seluruhnya dicatat', rtl: 'Pasang 14 standing acrylic QR SKM & sosialisasi SLA grading warna (Hijau/Kuning/Merah)', evaluasi: '100% pengaduan tertangani sesuai SLA & partisipasi responden meningkat 2x lipat', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan publikasi hasil SKM dan tindak lanjut pengaduan di papan informasi serta website Puskesmas.\n2. Lanjutkan penataan ruang tunggu prioritas lansia/ibu hamil.'
    });
}

// ==========================================================================
// 4. PRESET TAB 13 (INDUK: IMPP + KUMULATIF 6 INM) & TAB 12 (AUDIT SOP)
// ==========================================================================

function _loadPresetIndukAndAudit() {
    var yr = state.cfg.tahun || '2027';
    var ind = state.induk;
    ind.judul = 'LAPORAN INDUK PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS TAHUN ' + yr;
    ind.subjudul = 'Konsolidasi 12 Tim Mutu, Penetapan & Monitoring IMPP serta Rekap Kumulatif 6 INM Nasional';
    ind.penyusun = 'Ketua Tim Mutu & Seluruh Tim Mutu ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari');
    ind.ringkasanNarasi = '';

    ind.imppSel = [
        { id: nextUid('ip'), klaster: KLASTER_ILP[4], kandidat: 'Kelengkapan Pengisian Rekam Medis Elektronik (RME) <= 24 Jam', hr: 5, hv: 5, hc: 4, pp: 5, skor: '', sop: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam', sepakat: true },
        { id: nextUid('ip'), klaster: KLASTER_ILP[4], kandidat: 'Waktu Tunggu Pelayanan Obat Non-Racikan <= 15 Menit', hr: 4, hv: 5, hc: 3, pp: 4, skor: '', sop: 'SOP Pelayanan Resep Obat Non-Racikan Farmasi', sepakat: false },
        { id: nextUid('ip'), klaster: KLASTER_ILP[1], kandidat: 'Deteksi Dini Ibu Hamil Risiko Tinggi (RESTI) pada K1', hr: 5, hv: 4, hc: 4, pp: 4, skor: '', sop: 'SOP Skrining & Deteksi Dini Ibu Hamil RESTI', sepakat: false },
        { id: nextUid('ip'), klaster: KLASTER_ILP[2], kandidat: 'Kepatuhan Kontrol Rutin Pasien Hipertensi Terkendali', hr: 4, hv: 4, hc: 4, pp: 4, skor: '', sop: 'SOP Tata Laksana & Pemantauan Hipertensi Terkendali', sepakat: false }
    ];
    applySpecSchemaCalc('impp_sel', ind.imppSel);
    ind.imppProfil = [
        {
            id: nextUid('pm'), klaster: KLASTER_ILP[4], judul: 'Kelengkapan Pengisian Rekam Medis Elektronik (RME) <= 24 Jam (IMPP)', dimensi: 'Terintegrasi',
            tujuan: 'Menjamin kesinambungan informasi klinis, akurasi klaim JKN & perlindungan hukum lintas klaster',
            do: 'RME memuat identitas, SOAP, kode diagnosis ICD-10, terapi, edukasi & TTE lengkap <= 24 jam',
            num: 'Jumlah RME terisi lengkap <= 24 jam', den: 'Total RME disampel per bulan', target: '>= 95%', frek: 'Bulanan / Audit RME', pj: 'Ketua Tim Mutu & PJ Lintas Klaster'
        }
    ];
    ind.imppMonthly = [
        { id: nextUid('mv'), nama: 'IMPP: Kelengkapan Pengisian RME <= 24 Jam', target: 95, unit: '%', months: [81, 84, 88, 91, 93, 95, 95.5, 96, 96.5, 97, 97.5, 98] }
    ];

    ind.analisisIlp = 'Konsolidasi kinerja 12 Tim Mutu (5 Tim Mutu Klaster ILP, PPI, KP, MFK, K3, ManRisk, SKM, dan Audit Internal) berjalan selaras antar periode Triwulan I hingga Akhir Tahun. Setiap indikator INM dikelola langsung oleh tim pemiliknya (Klaster 2 untuk ANC, Klaster 4 untuk TB SO, Tim PPI untuk Kebersihan Tangan & APD, Tim KP untuk Identifikasi Pasien, serta Tim SKM untuk Kepuasan Masyarakat) dan terakumulasi otomatis pada Laporan Induk Ketua Tim Mutu.';
    ind.evaluasiPeriode = 'Pemantauan berjenjang per triwulan memungkinkan hambatan lapangan pada awal tahun (seperti kepatuhan dinas shift, kelengkapan RME, dan sinkronisasi jejaring PMB) segera dikoreksi melalui PDSA ringkas. Progres capaian 6 INM meningkat bertahap dari 1/6 INM tercapai pada TW I, 4/6 INM pada TW II, hingga mencapai 6/6 INM memenuhi standar nasional PMK 30/2022 pada TW III dan TW IV, diikuti pencapaian IMPP Kelengkapan RME <= 24 Jam sebesar 97,5%.';
    ind.rekomendasiRtm = '1. Pertahankan publikasi terbuka Papan Skor Mutu bulanan untuk 6 INM, IMPP, dan capaian 5 Klaster ILP.\n2. Lanjutkan jadwal Audit Internal berbasis kepatuhan SOP terhadap indikator wajib (INM, IMPP, PPI) serta indikator prioritas klaster.\n3. Prioritaskan dukungan anggaran BLUD/BOK tahun berikutnya untuk kalibrasi alkes MFK, pemeliharaan sarana K3, buffer stock APD/handrub, dan pemeliharaan infrastruktur RME.';
    ind.penutup = 'Demikian Laporan Induk Program Mutu, Keselamatan Pasien & Audit Internal ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari') + ' Tahun ' + yr + ' ini disusun sebagai bahan pertanggungjawaban resmi pada Rapat Tinjauan Manajemen (RTM), pelaporan Dinas Kesehatan, serta bukti pemenuhan standar akreditasi.';
    ind.lampirans = buildTeamInstrumentLampirans('induk', yr);

    // TAB 12: TIM AUDIT INTERNAL & RTM (BERBASIS INDIKATOR MUTU & KEPATUHAN SOP)
    var d12 = state.tabs.audit;
    d12.specs.aud_rnc = buildAutoAuditPlanFromTabs().slice(0, 10);
    d12.specs.aud_til = [
        { id: nextUid('at'), unit: 'Tim KP / IGD & Farmasi (INM 3)', sop: 'SOP Identifikasi Pasien 2 Identitas Aktif', krt: 'Petugas menanyakan Nama Lengkap & Tanggal Lahir aktif sebelum obat/tindakan', mtd: 'Observasi Langsung', patuh: '18/20 (90%)', fkt: '2 kasus jam sibuk IGD hanya menyebut nama tanpa konfirmasi tgl lahir', st: 'Tidak Sesuai' },
        { id: nextUid('at'), unit: 'Lintas Klaster (IMPP)', sop: 'SOP Pengisian Kelengkapan RME <= 24 Jam', krt: 'Kolom SOAP, ICD-10, edukasi & TTE terisi lengkap <= 24 jam', mtd: 'Telusur RME', patuh: '24/30 (80%)', fkt: '6 berkas kunjungan Senin pagi belum melengkapi catatan edukasi', st: 'Tidak Sesuai' },
        { id: nextUid('at'), unit: 'Tim PPI / 14 Ruang (INM 1)', sop: 'SOP Kebersihan Tangan 5 Momen WHO', krt: 'Petugas melakukan handrub/handwash pada Momen 1 & Momen 5', mtd: 'Observasi Langsung', patuh: '176/200 (88%)', fkt: 'Kepatuhan melampaui target >= 85% & seluruh dispenser <= 1 meter', st: 'Sesuai' },
        { id: nextUid('at'), unit: 'Klaster 2 / KIA (INM 5)', sop: 'SOP Pelayanan ANC Terpadu 10T & K6', krt: 'Ibu hamil K1 mendapat pemeriksaan dokter/USG & lab terpadu 10T', mtd: 'Telusur RME', patuh: '19/20 (95%)', fkt: '1 ibu hamil pindahan belum melengkapi pemeriksaan Hb ulang TM 3', st: 'Observasi' },
        { id: nextUid('at'), unit: 'Klaster 4 / Poli TB (INM 4)', sop: 'SOP Tata Laksana Pengobatan TB SO', krt: 'Pemantauan PMO & jadwal dahak ulang tercatat lengkap di SITB', mtd: 'Telusur RME', patuh: '10/10 (100%)', fkt: 'Seluruh kohort aktif memiliki PMO & jadwal dahak terkendali', st: 'Sesuai' }
    ];
    d12.specs.aud_tem = [
        { id: nextUid('am'), unit: 'IGD / Tim KP (SOP Identifikasi Pasien)', tem: 'Verifikasi 2 identitas aktif baru 90% saat jam sibuk (2/20 tidak cek tgl lahir)', kat: 'Mayor', akr: 'Petugas terburu-buru & belum ada stiker pengingat di meja tindakan', rek: 'Pasang stiker pengingat 2 identitas & supervisi mingguan SKP 1', rtl: 'Pemasangan stiker & audit ulang 20 sampel (Target <= 14 hari)', pj: 'Koordinator KP & PJ IGD', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Lintas Klaster (SOP Kelengkapan RME)', tem: 'Kelengkapan RME <= 24 jam baru 80% (6/30 berkas kurang kolom edukasi)', kat: 'Mayor', akr: 'Kolom edukasi RME belum bersifat wajib isi (mandatory)', rek: 'Aktifkan validasi wajib isi RME & review 10 berkas harian', rtl: 'Koordinasi SIK aktifkan mandatory field & audit ulang (<= 30 hari)', pj: 'PJ Lintas Klaster & SIK', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Klaster 2 (SOP ANC Terpadu 10T)', tem: '1 dari 20 ibu hamil pindahan belum melengkapi pemeriksaan Hb ulang TM 3', kat: 'Minor', akr: 'Sinkronisasi kohort ibu hamil pindahan dari PMB belum tercatat cepat', rek: 'Terapkan ceklis 10T wajib di meja KIA & pelacakan bidan desa', rtl: 'Kunjungan pelacakan & pemeriksaan Hb tuntas (<= 7 hari)', pj: 'Bidan Koordinator', ver: 'Closed (Tuntas)' }
    ];
    d12.specs.aud_rtm = [
        { id: nextUid('rm'), ag: 'Pembahasan Hasil Audit SOP Wajib (INM, IMPP, PPI) Semester I', anl: 'Ditemukan 2 temuan mayor (SKP 1 & RME <= 24 jam) dan 1 minor ANC', kep: 'Wajibkan penutupan LKS <= 30 hari, pasang stiker SKP 1 & aktifkan mandatory field RME', pj: 'Ketua Tim Mutu & PJ Unit', tgt: 'Juni ' + yr, st: 'Selesai' },
        { id: nextUid('rm'), ag: 'Evaluasi Penutupan LKS, Capaian 6 INM, IMPP & Perencanaan Tahun Berikutnya', anl: '100% temuan audit Closed; seluruh 6 INM & IMPP melampaui target', kep: 'Disetujui dukungan BLUD kalibrasi MFK, sarana K3 & keberlanjutan audit SOP', pj: 'Kepala Puskesmas & Bendahara', tgt: 'Desember ' + yr, st: 'Selesai' }
    ];

    _populateTeamAccredPreset('audit', {
        klaster: KLASTER_ILP[0], pj: 'Ketua Tim Audit Internal',
        indikator: 'Ketepatan Penyelesaian Tindak Lanjut Temuan Audit SOP <= 30 Hari', base: 82, target: 90, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Audit Internal Berbasis Prosedur & Tindak Lanjut RTM',
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Ketepatan Penyelesaian LKS Audit Internal <= 30 Hari', target: 90, unit: '%', months: [82, 85, 88, 90, 92, 94, 95, 96, 98, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Audit Kepatuhan SOP Wajib & Penutupan LKS', gap: 'TW I: 85% tepat waktu (Tgt >= 90%)', penyebab: 'Auditee belum melampirkan bukti objektif lengkap & belum ada pengingat H-7', rtl: 'Terapkan daftar tilik langkah kritis SOP, pendampingan format LKS & pengingat H-7', evaluasi: 'TW III–IV 100% temuan Closed tepat waktu <= 30 hari & dilaporkan di RTM', status: 'Tercapai' }
        ],
        rekomendasiSop: '1. Pertahankan penarikan objek audit otomatis dari kinerja indikator wajib (INM, IMPP, PPI) dan prioritas klaster.\n2. Laksanakan audit 2 siklus per tahun (Mei & November) sebagai bahan utama RTM Semester I & II.'
    });
}

function loadFullMutuPresets() {
    _loadPreset5Klaster();
    _loadPresetPpiKp();
    _loadPresetMfkK3MrSkm();
    _loadPresetIndukAndAudit();
}

loadFullMutuPresets();
