// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.2 by Anwar Hidayat
// FILE 3/8 JS: js/mutu-presets.js
// Fokus: Preset Lengkap 13 Tab yang 100% Berkesinambungan End-to-End:
//        Bab II (Profil/Mandatori) -> Bab III (Bulanan/Rutin) ->
//        Bab IV (TW I -> TW II -> TW III -> Tahunan & RTL) -> Lampiran ->
//        Audit Internal (Otomatis Tarik 12 Tab) -> Laporan Induk & RTM
// ==========================================================================

function _populateTeamAccredPreset(tabId, cfg) {
    var d = state.tabs[tabId], t = getTabDef(tabId);
    if (!d || !t) return;

    var yr = state.cfg.tahun || '2027';
    var pusk = state.cfg.puskesmas || 'UPTD PUSKESMAS JAMBESARI';
    var u = cfg.unit !== undefined ? cfg.unit : '%';
    var defKat = cfg.kat || ((tabId.indexOf('klaster') === 0 || tabId === 'lintas') ? 'IMPEL' : 'TEKNIS');

    d.pj = cfg.pj || t.pj;
    d.penyusun = cfg.pj || t.pj;
    d.tanggal = getTodayISO();
    d.ringkasanNarasi = '';
    d.ringkasanByPeriod = { tw1: '', tw2: '', tw3: '', tahunan: '' };

    d.pendahuluan = {
        latarBelakang: 'Penyelenggaraan ' + t.nama + ' di ' + pusk + ' dilaksanakan untuk memenuhi standar akreditasi FKTP sesuai ' + t.reg + '. Laporan ini merangkum profil dan target indikator mutu, asesmen mandatori tim, capaian bulanan dan triwulanan, laporan kegiatan rutin melekat, serta analisis hambatan dan rencana tindak lanjut (RTL) secara berkesinambungan dari Triwulan I hingga Akhir Tahun ' + yr + '.',
        tujuan: '1. Memantau capaian indikator mutu dan pelaksanaan kegiatan mandatori ' + t.nama + ' secara berkala (bulanan, triwulanan, dan tahunan).\n2. Mengidentifikasi kesenjangan capaian maupun hambatan lapangan secara dini agar segera ditindaklanjuti secara terukur antar triwulan.\n3. Menyediakan dokumen bukti akuntabel sebagai bahan konsolidasi Laporan Induk Ketua Tim Mutu, Audit Internal, dan Rapat Tinjauan Manajemen (RTM).',
        dasarHukum: '1. Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan.\n2. Peraturan Menteri Kesehatan Nomor 19 Tahun 2024 tentang Penyelenggaraan Puskesmas (ILP).\n3. Peraturan Menteri Kesehatan Nomor 34 Tahun 2022 tentang Akreditasi Puskesmas & Kepmenkes Nomor 165 Tahun 2023.\n4. ' + t.reg + '.'
    };

    d.profilIndikator = cfg.profilList || [
        {
            id: nextUid('pm'), kat: defKat, klaster: cfg.klaster, judul: cfg.indikator, dimensi: cfg.dimensi || 'Keselamatan',
            tujuan: 'Menjamin mutu dan kepatuhan standar pelayanan pada lingkup ' + t.nama,
            do: cfg.doText || ('Persentase pelaksanaan ' + cfg.indikator + ' yang memenuhi ketentuan SOP dan standar akreditasi.'),
            num: cfg.numText || 'Jumlah layanan/unit memenuhi standar',
            den: cfg.denText || 'Total sasaran/observasi pada periode berjalan',
            target: cfg.targetLabel || (cfg.target >= 100 ? '100%' : ('>= ' + formatNumberID(cfg.target) + u)),
            frek: 'Bulanan / Register & Audit Tim', pj: d.pj
        }
    ];

    d.monthlyRows = (cfg.monthlyRows || []).map(function (r) {
        if (!r.cat) r.cat = inferIndicatorCategory(r, tabId);
        return r;
    });
    d.rutin = buildMandatoryRoutineReports(tabId, yr);
    d.showChart = true;
    d.chartType = 'control';

    d.triwulanEval = [
        {
            tw: 'TW I', periode: 'Triwulan I (Jan–Mar ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: false, tepatTempat: true,
            kesimpulan: '',
            hambatan: cfg.hambatanTw1 || 'Sebagian petugas shift/baru belum tersosialisasi seragam terkait instrumen pengukuran dan jadwal setor laporan bulanan.',
            caraMengatasi: cfg.rtlTw1 || 'Pendampingan singkat 10 menit per shift, penyeragaman formulir pengukuran, dan publikasi capaian di Lokmin April.'
        },
        {
            tw: 'TW II', periode: 'Triwulan II (Apr–Jun ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: '',
            hambatan: cfg.hambatanTw2 || 'Pada jam puncak kunjungan Senin pagi masih ditemukan keterlambatan pencatatan dan kebutuhan pengisian ulang sarana bantu.',
            caraMengatasi: cfg.rtlTw2 || 'Penunjukan petugas cadangan (back-up) saat jam sibuk, cek sarana saat operan shift, dan pemenuhan buffer stock via BLUD.'
        },
        {
            tw: 'TW III', periode: 'Triwulan III (Jul–Sep ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: '',
            hambatan: cfg.hambatanTw3 || 'Hambatan operasional minimal; perlu menjaga konsistensi kepatuhan SOP saat rotasi staf dan hari libur nasional.',
            caraMengatasi: cfg.rtlTw3 || 'Supervisi silang antar unit/sub-klaster serta penjadwalan piket kendali mutu hari libur.'
        },
        {
            tw: 'TW IV', periode: 'Triwulan IV (Okt–Des ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: '',
            hambatan: cfg.hambatanTw4 || 'Tidak ditemukan hambatan kritis di akhir tahun; fokus diarahkan pada pemeliharaan konsistensi SOP tahun berikutnya.',
            caraMengatasi: cfg.rtlTw4 || 'Mengunci perbaikan efektif pada SOP rutin dan mengusulkan dukungan sarana/kalibrasi dalam RUK–RPK tahun ' + (parseInt(yr, 10) + 1) + '.'
        }
    ];

    d.pdsaRows = (cfg.pdsaList || []).map(function (p) {
        return {
            id: nextUid('pd'), periode: p.periode || 'TW I–IV',
            indikator: p.indikator, capaianVsTarget: p.gap || '',
            penyebab: p.penyebab, rtl: p.rtl, pj: p.pj || d.pj,
            evaluasi: p.evaluasi || '', status: p.status || 'Tercapai'
        };
    });

    d.rekomendasiSop = cfg.rekomendasiSop || ('1. Mempertahankan kepatuhan ' + (cfg.sopUtama || ('SOP ' + t.short)) + ' melalui supervisi bulanan dan pembahasan di Lokakarya Mini.\n2. Menjadwalkan orientasi ulang SOP bagi pegawai baru/rotasi serta memantau tindak lanjut pada Rapat Tinjauan Manajemen (RTM).');
    d.penutup = 'Demikian laporan pelaksanaan program mutu ' + t.nama + ' ' + pusk + ' Tahun ' + yr + ' ini disusun sebagai bentuk pertanggungjawaban kinerja tim kepada Kepala Puskesmas, bahan konsolidasi Laporan Induk Ketua Tim Mutu, serta kelengkapan telusur akreditasi.';
    d.lampirans = buildTeamInstrumentLampirans(tabId, yr);

    // Pastikan seluruh lapisan Bab II -> Bab III -> Bab IV -> Lampiran sinkron sejak awal
    pullPreviousQuartersIntoPeriod(tabId, 'tahunan');
}

// ==========================================================================
// 1. PRESET TAB 1–5: TIM MUTU 5 KLASTER ILP (IMPEL + INM 5, INM 4, IMPP)
// ==========================================================================

function _loadPreset5Klaster() {
    // TAB 1: KLASTER 1 (MANAJEMEN — IMPEL)
    state.tabs.klaster1.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Ketatausahaan & Kepegawaian', pjSub: 'Kasubbag TU', layanan: 'Ketepatan laporan rutin klaster <= tanggal 5', cap: '82%', target: '100%', sop: 'SOP Penyampaian & Validasi Laporan Rutin Bulanan' },
        { id: nextUid('il'), sub: 'Manajemen Keuangan BLUD', pjSub: 'Bendahara BLUD', layanan: 'Kesesuaian realisasi SPJ dengan RPK bulanan', cap: '91%', target: '>= 95%', sop: 'SOP Verifikasi SPJ & Pengendalian RPK BLUD' },
        { id: nextUid('il'), sub: 'Manajemen Mutu & SIK', pjSub: 'PJ SIK & Mutu', layanan: 'Pemutakhiran dashboard capaian ILP bulanan', cap: '88%', target: '100%', sop: 'SOP Pengelolaan Data SIK & Dashboard Mutu ILP' }
    ];
    _populateTeamAccredPreset('klaster1', {
        klaster: KLASTER_ILP[0], kat: 'IMPEL', pj: 'Anwar Hidayat, Amd.Kep (PJ Mutu Klaster 1)',
        indikator: '[IMPEL] Ketepatan Penyampaian Laporan Rutin Klaster <= Tgl 5', base: 82, target: 100, unit: '%', dimensi: 'Tepat Waktu',
        sopUtama: 'SOP Penyampaian & Validasi Laporan Rutin Bulanan',
        profilList: [
            { id: nextUid('pm'), kat: 'IMPEL', klaster: KLASTER_ILP[0], judul: 'Ketepatan Penyampaian Laporan Rutin <= Tgl 5', dimensi: 'Tepat Waktu', tujuan: 'Menjamin ketersediaan data kinerja tepat waktu sebelum Lokmin', do: 'Persentase sub-klaster yang menyetor laporan bulanan lengkap maksimal tanggal 5', num: 'Jumlah sub-klaster setor <= tgl 5', den: 'Total sub-klaster Klaster 1', target: '100%', frek: 'Bulanan / Register TU', pj: 'Kasubbag TU' },
            { id: nextUid('pm'), kat: 'IMPEL', klaster: KLASTER_ILP[0], judul: 'Kesesuaian Realisasi SPJ & RPK BLUD Bulanan', dimensi: 'Efisien', tujuan: 'Menjamin akuntabilitas belanja operasional BLUD', do: 'Persentase transaksi SPJ bulanan yang sesuai pagu dan rincian RPK', num: 'Jumlah SPJ sesuai RPK', den: 'Total SPJ bulanan', target: '>= 95%', frek: 'Bulanan / Keuangan BLUD', pj: 'Bendahara BLUD' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'IMPEL', nama: '[IMPEL] Ketepatan Penyampaian Laporan Rutin <= Tgl 5', target: 100, unit: '%', months: [85, 90, 92, 95, 96, 98, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), cat: 'IMPEL', nama: '[IMPEL] Kesesuaian Realisasi SPJ & RPK BLUD Bulanan', target: 95, unit: '%', months: [91, 93, 94, 95, 96, 97, 97, 98, 98, 99, 99, 100] }
        ],
        hambatanTw1: 'Belum ada pengingat otomatis H-3 dan penunjukan PJ cadangan saat PJ utama tugas luar.',
        rtlTw1: 'Terapkan kalender kendali H-3 di grup WA & tetapkan PJ cadangan tiap sub-klaster.',
        pdsaList: [
            { indikator: '[IMPEL] Ketepatan Penyampaian Laporan Rutin <= Tgl 5', penyebab: 'Belum ada pengingat H-3 dan PJ cadangan saat tugas luar', rtl: 'Terapkan kalender kendali H-3 di grup WA & tetapkan PJ cadangan tiap sub-klaster' },
            { indikator: '[IMPEL] Kesesuaian Realisasi SPJ & RPK BLUD Bulanan', penyebab: 'Format rekap manual SPJ antar sub-klaster belum seragam', rtl: 'Gunakan 1 template rekap digital terstandar & verifikasi pra-tutup buku' }
        ],
        rekomendasiSop: '1. Revisi minor SOP Pelaporan Bulanan Klaster 1 dengan menambahkan ketentuan pengingat H-3 dan penunjukan petugas cadangan (back-up).\n2. Integrasikan rekap bulanan sub-klaster ke dalam folder arsip digital bersama.'
    });

    // TAB 2: KLASTER 2 (IBU, ANAK & REMAJA — IMPEL & INM 5)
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
        indikator: '[INM 5] Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', base: 92, target: 100, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6',
        profilList: [
            { id: nextUid('pm'), kat: 'INM', klaster: KLASTER_ILP[1], judul: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', dimensi: 'Efektif', tujuan: 'Mendeteksi dini risiko kehamilan dan menurunkan AKI/AKB', do: 'Ibu hamil mendapat pelayanan ANC terpadu 10T dan K6 lengkap sesuai standar PMK 30/2022', num: 'Jumlah ibu hamil mendapat ANC sesuai standar', den: 'Total sasaran ibu hamil pada periode berjalan', target: '100%', frek: 'Bulanan / Kohort KIA', pj: 'Bidan Koordinator' },
            { id: nextUid('pm'), kat: 'IMPEL', klaster: KLASTER_ILP[1], judul: 'Cakupan Imunisasi Dasar Lengkap (IDL) Klaster 2', dimensi: 'Efektif', tujuan: 'Mencegah PD3I pada bayi dan balita wilayah kerja', do: 'Bayi usia 0–11 bulan mendapat imunisasi dasar lengkap sesuai jadwal nasional', num: 'Jumlah bayi mendapat IDL', den: 'Total sasaran bayi wilayah kerja', target: '>= 95%', frek: 'Bulanan / ASIK & Kohort', pj: 'PJ Imunisasi' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'INM', inmCode: 'INM5', nama: '[INM 5] Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', target: 100, unit: '%', months: [92, 94, 96, 98, 99, 100, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), cat: 'IMPEL', nama: '[IMPEL] Cakupan Imunisasi Dasar Lengkap (IDL) Klaster 2', target: 95, unit: '%', months: [89, 90, 91, 92, 93, 95, 95, 96, 96, 97, 97, 98] }
        ],
        hambatanTw1: 'Ibu hamil yang periksa di PMB swasta belum seluruhnya tersinkron di kohort desa & jadwal lab/USG terpisah.',
        rtlTw1: 'Terapkan layanan satu pintu ANC Terpadu (KIA–Lab–USG), stiker jadwal K1–K6 di buku KIA & sinkronisasi kohort jejaring PMB.',
        pdsaList: [
            { indikator: '[INM 5] Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', penyebab: 'Ibu hamil yang periksa di PMB swasta belum tersinkron di kohort desa & jadwal lab/USG terpisah', rtl: 'Terapkan layanan satu pintu ANC Terpadu (KIA–Lab–USG), stiker K1–K6 & sinkronisasi jejaring PMB' },
            { indikator: '[IMPEL] Cakupan Imunisasi Dasar Lengkap (IDL) Klaster 2', penyebab: 'Bayi mangkir jadwal Posyandu saat sakit ringan belum segera dikejar', rtl: 'Sweeping imunisasi kejar oleh bidan desa & pengingat WA kader H-2 Posyandu' }
        ],
        rekomendasiSop: '1. Pertahankan alur layanan satu pintu ANC Terpadu 10T/USG dan audit kohort KIA bulanan.\n2. Perkuat koordinasi pencatatan balik dengan jejaring PMB dan kader Posyandu ILP.'
    });

    // TAB 3: KLASTER 3 (USIA DEWASA & LANSIA — IMPEL)
    state.tabs.klaster3.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Skrining & Tata Laksana PTM', pjSub: 'PJ PTM', layanan: 'Kontrol rutin pasien hipertensi & DM terkendali', cap: '74%', target: '>= 85%', sop: 'SOP Tata Laksana & Pemantauan Hipertensi/DM Terkendali' },
        { id: nextUid('il'), sub: 'Pelayanan Kesehatan Lansia', pjSub: 'PJ Lansia', layanan: 'Skrining kesehatan lansia >= 60 tahun (SKILAS)', cap: '82%', target: '>= 90%', sop: 'SOP Skrining Kesehatan Lansia Terpadu (SKILAS)' },
        { id: nextUid('il'), sub: 'Kesehatan Jiwa & Indera', pjSub: 'PJ Keswa', layanan: 'Pelayanan ODGJ berat sesuai standar', cap: '95%', target: '100%', sop: 'SOP Pelayanan Kesehatan Jiwa & Pemantauan Obat ODGJ' }
    ];
    _populateTeamAccredPreset('klaster3', {
        klaster: KLASTER_ILP[2], kat: 'IMPEL', pj: 'PJ Mutu Klaster 3 (Usia Dewasa & Lansia)',
        indikator: '[IMPEL] Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', base: 74, target: 85, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Tata Laksana & Pemantauan Hipertensi/DM Terkendali',
        profilList: [
            { id: nextUid('pm'), kat: 'IMPEL', klaster: KLASTER_ILP[2], judul: 'Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', dimensi: 'Efektif', tujuan: 'Mencegah komplikasi kardiovaskular & metabolik pada pasien PTM', do: 'Persentase pasien HT/DM terdaftar yang kontrol rutin bulanan & tekanan darah/GDS terkendali', num: 'Jumlah pasien HT/DM kontrol & terkendali', den: 'Total pasien HT/DM terdaftar', target: '>= 85%', frek: 'Bulanan / RME & ASIK', pj: 'PJ PTM' },
            { id: nextUid('pm'), kat: 'IMPEL', klaster: KLASTER_ILP[2], judul: 'Cakupan Skrining Kesehatan Lansia >= 60 Tahun', dimensi: 'Efektif', tujuan: 'Deteksi dini penurunan kapasitas intrinsik lansia', do: 'Persentase sasaran lansia >= 60 tahun yang mendapat skrining SKILAS lengkap', num: 'Jumlah lansia diskrining SKILAS', den: 'Total sasaran lansia wilayah kerja', target: '>= 90%', frek: 'Bulanan / Posyandu Lansia', pj: 'PJ Lansia' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'IMPEL', nama: '[IMPEL] Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', target: 85, unit: '%', months: [74, 76, 79, 81, 83, 85, 86, 87, 88, 89, 90, 91] },
            { id: nextUid('mv'), cat: 'IMPEL', nama: '[IMPEL] Cakupan Skrining Kesehatan Lansia >= 60 Tahun', target: 90, unit: '%', months: [82, 84, 86, 87, 88, 90, 91, 92, 92, 93, 94, 95] }
        ],
        hambatanTw1: 'Pasien HT/DM berhenti kontrol saat merasa tanpa keluhan dan pelacakan mangkir bulanan belum terjadwal.',
        rtlTw1: 'Cetak kartu kendali PTM berwarna, aktifkan pengingat WA keluarga & edukasi Prolanis bulanan.',
        pdsaList: [
            { indikator: '[IMPEL] Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', penyebab: 'Pasien berhenti kontrol saat tanpa keluhan & belum ada pelacakan mangkir bulanan', rtl: 'Kartu kendali PTM berwarna, pengingat WA keluarga & edukasi Prolanis bulanan' },
            { indikator: '[IMPEL] Cakupan Skrining Kesehatan Lansia >= 60 Tahun', penyebab: 'Lansia risiko tinggi sulit mobilisasi datang sendiri ke Puskesmas', rtl: 'Integrasi skrining SKILAS di Posyandu ILP & kunjungan rumah perawat desa' }
        ],
        rekomendasiSop: '1. Pertahankan penarikan daftar pasien PTM mangkir dari RME setiap pekan ke-4 dan pemberdayaan PMO keluarga.\n2. Usulkan buffer stock strip GDS/kolesterol untuk Posyandu ILP pada RUK tahun berikutnya.'
    });

    // TAB 4: KLASTER 4 (P2M & KESLING — IMPEL & INM 4)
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
        indikator: '[INM 4] Keberhasilan Pengobatan Pasien TB SO', base: 87, target: 90, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO',
        profilList: [
            { id: nextUid('pm'), kat: 'INM', klaster: KLASTER_ILP[3], judul: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', dimensi: 'Efektif', tujuan: 'Memutus penularan TB dan mencegah resistensi OAT (TB RO)', do: 'Persentase pasien TB Sensitif Obat yang dinyatakan sembuh atau pengobatan lengkap sesuai SITB', num: 'Jumlah pasien TB SO sembuh + lengkap', den: 'Total kohort pasien TB SO diobati', target: '>= 90%', frek: 'Bulanan / SITB', pj: 'PJ P2 TB' },
            { id: nextUid('pm'), kat: 'IMPEL', klaster: KLASTER_ILP[3], judul: 'Cakupan Investigasi Kontak Serumah TB (Klaster 4)', dimensi: 'Efektif', tujuan: 'Menemukan kasus TB & pemberian TPT sedini mungkin', do: 'Persentase kontak serumah pasien TB terkonfirmasi yang dilakukan skrining gejala/TCM', num: 'Jumlah kontak serumah diinvestigasi', den: 'Total kontak serumah tercatat', target: '>= 90%', frek: 'Bulanan / SITB', pj: 'PJ P2 TB' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'INM', inmCode: 'INM4', nama: '[INM 4] Keberhasilan Pengobatan Pasien TB SO', target: 90, unit: '%', months: [87, 88, 89, 90, 90, 91, 92, 92, 93, 94, 94, 95] },
            { id: nextUid('mv'), cat: 'IMPEL', nama: '[IMPEL] Cakupan Investigasi Kontak Serumah TB (Klaster 4)', target: 90, unit: '%', months: [78, 81, 84, 86, 88, 90, 91, 92, 93, 94, 94, 95] }
        ],
        hambatanTw1: 'Pasien fase lanjutan berisiko mangkir ambil OAT dan keterbatasan pot dahak di Pustu.',
        rtlTw1: 'Audit kohort SITB bulanan, kontrak komitmen PMO keluarga, pelacakan mangkir H+1 & distribusi buffer pot dahak Pustu.',
        pdsaList: [
            { indikator: '[INM 4] Keberhasilan Pengobatan Pasien TB SO', penyebab: 'Pasien fase lanjutan berisiko mangkir ambil OAT bila PMO keluarga kurang aktif', rtl: 'Audit kohort SITB bulanan, kontrak komitmen PMO & pelacakan mangkir OAT H+1 bersama bidan desa' },
            { indikator: '[IMPEL] Cakupan Investigasi Kontak Serumah TB (Klaster 4)', penyebab: 'Keterbatasan pot dahak di Pustu & peran kader TB desa belum merata', rtl: 'Distribusi buffer pot dahak ke Pustu & aktivasi kader TB pendampingan kontak' }
        ],
        rekomendasiSop: '1. Pertahankan SOP Pelacakan Mangkir OAT H+1 dan pengingat WA H-2 jadwal kontrol dahak/obat.\n2. Lanjutkan validasi data SITB setiap akhir bulan sebelum pelaporan Lokmin.'
    });

    // TAB 5: LINTAS KLASTER (IMPP RME + IMPEL IGD/FARMASI/LAB)
    state.tabs.lintas.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Rekam Medis & Lintas Poli [IMPP]', pjSub: 'PJ Rekam Medis & SIK', layanan: 'Kelengkapan pengisian RME <= 24 jam (IMPP Puskesmas)', cap: '81%', target: '>= 95%', sop: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam' },
        { id: nextUid('il'), sub: 'IGD & Kegawatdaruratan [IMPEL]', pjSub: 'PJ IGD', layanan: 'Triase & Response Time <= 5 menit', cap: '92%', target: '100%', sop: 'SOP Triase & Response Time Kegawatdaruratan IGD' },
        { id: nextUid('il'), sub: 'Farmasi & Laboratorium [IMPEL]', pjSub: 'PJ Farmasi & Lab', layanan: 'Waktu tunggu obat <= 15 mnt & Lab <= 60 mnt', cap: '86%', target: '>= 90%', sop: 'SOP Pelayanan Resep Non-Racikan & Pemeriksaan Lab' }
    ];
    _populateTeamAccredPreset('lintas', {
        klaster: KLASTER_ILP[4], pj: 'PJ Mutu Lintas Klaster (IGD/Ranap/Farmasi/Lab)',
        indikator: '[IMPP] Kelengkapan Pengisian RME <= 24 Jam', base: 81, target: 95, unit: '%', dimensi: 'Terintegrasi',
        sopUtama: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam',
        profilList: [
            { id: nextUid('pm'), kat: 'IMPP', klaster: KLASTER_ILP[4], judul: 'IMPP: Kelengkapan Pengisian RME <= 24 Jam', dimensi: 'Terintegrasi', tujuan: 'Menjamin kesinambungan informasi klinis, klaim JKN & perlindungan hukum', do: 'RME terisi lengkap identitas, SOAP, ICD-10, terapi, edukasi & TTE <= 24 jam', num: 'Jumlah sampel RME lengkap <= 24 jam', den: 'Total sampel RME (min 30/minggu)', target: '>= 95%', frek: 'Mingguan & Bulanan / Audit RME', pj: 'PJ Rekam Medis & Lintas Klaster' },
            { id: nextUid('pm'), kat: 'IMPEL', klaster: KLASTER_ILP[4], judul: 'Response Time Pelayanan IGD <= 5 Menit', dimensi: 'Tepat Waktu', tujuan: 'Menjamin stabilisasi cepat pasien gawat darurat', do: 'Persentase pasien IGD yang ditangani tenaga medis/perawat <= 5 menit sejak tiba', num: 'Jumlah pasien IGD dilayani <= 5 mnt', den: 'Total pasien IGD', target: '100%', frek: 'Bulanan / Register IGD', pj: 'PJ IGD' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'IMPP', nama: '[IMPP] Kelengkapan Pengisian RME <= 24 Jam', target: 95, unit: '%', months: [81, 84, 88, 91, 93, 95, 95.5, 96, 96.5, 97, 97.5, 98] },
            { id: nextUid('mv'), cat: 'IMPEL', nama: '[IMPEL] Response Time Pelayanan IGD <= 5 Menit', target: 100, unit: '%', months: [94, 96, 98, 99, 100, 100, 100, 100, 100, 100, 100, 100] }
        ],
        hambatanTw1: 'Kolom edukasi & ICD-10 RME sering terlewat saat antrean padat karena belum mandatory field.',
        rtlTw1: 'Aktifkan validasi wajib isi (mandatory field) di RME, cetak daftar 50 kode ICD-10 & audit 30 sampel RME/minggu.',
        pdsaList: [
            { indikator: '[IMPP] Kelengkapan Pengisian RME <= 24 Jam', penyebab: 'Kolom edukasi & kode ICD-10 sering terlewat saat antrean padat karena belum mandatory', rtl: 'Aktifkan validasi wajib isi (mandatory field) di RME, cetak daftar cepat 50 kode ICD-10 & audit 30 sampel/minggu' },
            { indikator: '[IMPEL] Response Time Pelayanan IGD <= 5 Menit', penyebab: 'Kunjungan simultan 2–3 pasien pada shift sore', rtl: 'Aktifkan sistem panggil tim perawat cadangan & penataan ulang troli emergensi' }
        ],
        rekomendasiSop: '1. Pertahankan fitur mandatory field pada RME dan review mingguan 30 sampel berkas oleh PJ Rekam Medis.\n2. Pertahankan pemisahan jalur racikan dan non-racikan di Farmasi pada jam puncak.'
    });
}

// ==========================================================================
// 2. PRESET TAB 6 (PPI) & TAB 7 (KP: PROFIL BAB II VS CAPAIAN BAB III)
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
        indikator: '[INM 1] Kepatuhan Kebersihan Tangan (5 Momen WHO) & [INM 2] APD', base: 80, target: 85, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Kebersihan Tangan 5 Momen WHO & SOP Penggunaan APD',
        profilList: [
            { id: nextUid('pm'), kat: 'INM', klaster: KLASTER_ILP[0], judul: 'INM 1: Kepatuhan Kebersihan Tangan (5 Momen WHO)', dimensi: 'Keselamatan', tujuan: 'Mencegah transmisi infeksi HAIs di fasilitas kesehatan', do: 'Kepatuhan petugas melaksanakan 5 Momen WHO pada minimal 200 peluang observasi/bulan', num: 'Jumlah peluang patuh handrub/handwash', den: 'Total peluang observasi (>= 200/bln)', target: '>= 85%', frek: 'Bulanan / Audit PPI', pj: 'Koordinator PPI' },
            { id: nextUid('pm'), kat: 'INM', klaster: KLASTER_ILP[0], judul: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', dimensi: 'Keselamatan', tujuan: 'Melindungi petugas & pasien dari paparan bahan infeksius', do: 'Kepatuhan petugas mengenakan APD lengkap sesuai indikasi klinis dan transmisi', num: 'Jumlah petugas patuh APD', den: 'Total petugas diamati', target: '100%', frek: 'Bulanan / Audit PPI', pj: 'Koordinator PPI' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Kepatuhan Mitigasi ICRA Program & Bundles HAIs', dimensi: 'Keselamatan', tujuan: 'Menekan angka kejadian HAIs < 1,5% & menuntaskan mitigasi ICRA', do: 'Persentase tindakan invasif & program mitigasi ICRA yang memenuhi standar PPI', num: 'Elemen bundles & ICRA terpenuhi', den: 'Total elemen diaudit', target: '100%', frek: 'Bulanan / Surveilans PPI', pj: 'Koordinator PPI' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'INM', inmCode: 'INM1', nama: '[INM 1] Kepatuhan Kebersihan Tangan (5 Momen WHO)', target: 85, unit: '%', months: [80, 82, 84, 85, 86, 87, 88, 89, 90, 91, 92, 92] },
            { id: nextUid('mv'), cat: 'INM', inmCode: 'INM2', nama: '[INM 2] Kepatuhan Penggunaan APD Sesuai Indikasi', target: 100, unit: '%', months: [96, 98, 99, 100, 100, 100, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Kepatuhan Mitigasi ICRA Program & Bundles HAIs', target: 100, unit: '%', months: [88, 90, 92, 94, 96, 97, 98, 98, 99, 100, 100, 100] }
        ],
        hambatanTw1: 'Dispenser handrub di 5 ruang > 1,5m dari meja periksa, stok sarung tangan kecil sempat menipis & skor audit belum dipublikasikan.',
        rtlTw1: 'Tata ulang 14 bracket handrub point of care (<= 1m), pasang poster 5 Momen, buffer APD & publikasi papan skor bulanan.',
        pdsaList: [
            { indikator: '[INM 1] Kepatuhan Kebersihan Tangan (5 Momen WHO)', penyebab: 'Dispenser handrub > 1,5m dari meja periksa & skor audit belum dipublikasikan ke ruangan', rtl: 'Penataan 14 bracket handrub <= 1m, pemasangan poster 5 Momen & papan skor bulanan' },
            { indikator: '[INM 2] Kepatuhan Penggunaan APD Sesuai Indikasi', penyebab: 'Stok sarung tangan ukuran kecil sempat menipis di ruang tindakan shift sore', rtl: 'Penetapan buffer stock APD di tiap poli & pengecekan stok saat operan shift' }
        ],
        rekomendasiSop: '1. Pertahankan publikasi Papan Skor Kebersihan Tangan per ruangan setiap Lokmin Bulanan.\n2. Lanjutkan jadwal servis bulanan exhaust fan Poli TB dan surveilans aktif bundles HAIs.'
    });

    // TAB 7: TIM KP (BAB II = PROFIL & TARGET; BAB III = CAPAIAN & KEGIATAN AKTUAL)
    var d7 = state.tabs.kp;
    d7.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM3', judul: 'Kepatuhan Identifikasi Pasien (SKP 1)', target: '100%', cap: '92,0%', sop: 'SOP Identifikasi Pasien Menggunakan 2 Identitas Aktif', ket: 'INM Melekat Tim KP (PMK 30/2022)' }
    ];
    d7.specs.kp_std_prof = [
        { id: nextUid('ksp'), jns: '7 Standar KP', elemen: 'Standar 1–2: Hak Pasien & Mendidik Pasien dan Keluarga', target: '100% Terlaksana', bukti: 'Informed consent & catatan edukasi RME', pj: 'PJ Unit Layanan' },
        { id: nextUid('ksp'), jns: '7 Standar KP', elemen: 'Standar 3–4: Kesinambungan Layanan & Penggunaan Metode Peningkatan Kinerja', target: '100% Terlaksana', bukti: 'Form transfer SBAR & laporan 6 SKP bulanan', pj: 'Koordinator KP' },
        { id: nextUid('ksp'), jns: '7 Standar KP', elemen: 'Standar 5–7: Peran Kepemimpinan, Mendidik Staf & Komunikasi KP', target: '100% Terlaksana', bukti: 'SK Tim KP, diklat staf & notulensi Lokmin', pj: 'Kepala Puskesmas & KP' },
        { id: nextUid('ksp'), jns: '7 Langkah KP', elemen: 'Langkah 1–3: Membangun Kesadaran Budaya KP, Kepemimpinan & Integrasi ManRisk', target: '100% Terlaksana', bukti: 'Survei Budaya KP tahunan & Profil Risiko', pj: 'Tim KP & ManRisk' },
        { id: nextUid('ksp'), jns: '7 Langkah KP', elemen: 'Langkah 4–7: Pelaporan IKP 2×24 Jam, Komunikasi, Belajar & Cegah Cedera', target: '100% Terlaksana', bukti: 'SOP IKP, investigasi sederhana, RCA & RTL', pj: 'Koordinator KP' }
    ];
    d7.specs.kp_skp_prof = [
        { id: nextUid('skp'), skp: SKP_BAKU[0], ind: '[INM 3] Kepatuhan verifikasi 2 identitas aktif (Nama & Tgl Lahir)', target: '100%', frek: 'Bulanan (Observasi)', sop: 'SOP Identifikasi Pasien 2 Identitas Aktif' },
        { id: nextUid('skp'), skp: SKP_BAKU[1], ind: 'Kepatuhan komunikasi SBAR & stempel TBaK nilai kritis', target: '100%', frek: 'Bulanan (Audit RME)', sop: 'SOP Komunikasi Efektif SBAR & TBaK' },
        { id: nextUid('skp'), skp: SKP_BAKU[2], ind: 'Kepatuhan pemisahan, pelabelan & double check obat LASA/HAM', target: '100%', frek: 'Bulanan (Audit Farmasi)', sop: 'SOP Pengelolaan Obat LASA & High Alert' },
        { id: nextUid('skp'), skp: SKP_BAKU[3], ind: 'Kepatuhan checklist time-out bedah minor & pencabutan gigi', target: '100%', frek: 'Bulanan (Audit Tindakan)', sop: 'SOP Keselamatan Bedah Minor & Gigi' },
        { id: nextUid('skp'), skp: SKP_BAKU[4], ind: 'Kepatuhan kebersihan tangan 5 Momen WHO (sinergi Tim PPI)', target: '>= 85%', frek: 'Bulanan (200 Peluang)', sop: 'SOP Kebersihan Tangan 5 Momen WHO' },
        { id: nextUid('skp'), skp: SKP_BAKU[5], ind: 'Kepatuhan skrining Get Up & Go & penandaan risiko jatuh', target: '100%', frek: 'Bulanan (Observasi)', sop: 'SOP Pencegahan & Asesmen Risiko Jatuh' }
    ];
    d7.specs.kp_ikp_prof = [
        { id: nextUid('ikp'), jns: 'Sentinel', def: 'Kejadian tidak diharapkan yang mengakibatkan kematian atau cedera permanen', sla: '<= 2×24 Jam (Wajib Lapor)', inv: 'Pita Merah — Wajib RCA <= 45 Hari', target: '0 Kasus (Zero Sentinel)' },
        { id: nextUid('ikp'), jns: 'KTD', def: 'Insiden yang sudah terpapar ke pasien dan mengakibatkan cedera', sla: '<= 2×24 Jam', inv: 'Kuning/Merah (RCA <= 45 hr) | Hijau (Inv. <= 14 hr)', target: '0 Kasus / 100% Ditindaklanjuti' },
        { id: nextUid('ikp'), jns: 'KTC', def: 'Insiden sudah terpapar ke pasien tetapi tidak menimbulkan cedera', sla: '<= 2×24 Jam', inv: 'Biru/Hijau — Investigasi Sederhana <= 14 Hari', target: '100% Dilaporkan & Diinvestigasi' },
        { id: nextUid('ikp'), jns: 'KNC', def: 'Insiden belum sampai terpapar ke pasien (terdeteksi sebelum terjadi)', sla: '<= 2×24 Jam', inv: 'Biru/Hijau — Investigasi Sederhana <= 14 Hari', target: '100% Dilaporkan (Just Culture)' },
        { id: nextUid('ikp'), jns: 'KPCS', def: 'Kondisi potensial cedera signifikan yang dapat memicu insiden', sla: '<= 2×24 Jam', inv: 'Biru/Hijau — Mitigasi Cepat Unit', target: '100% Dimintigasi < 7 Hari' }
    ];
    d7.specs.kp_bud_prof = [
        { id: nextUid('kbp'), dim: 'Kerja Sama dalam Unit Layanan', do: 'Soliditas, saling bantu & komunikasi antartenaga saat melayani pasien', target: '>= 80%', frek: '1 Kali / Tahun (TW IV)', sas: 'Seluruh 55 Pegawai' },
        { id: nextUid('kbp'), dim: 'Umpan Balik & Komunikasi Mengenai Insiden', do: 'Keterbukaan pembahasan pembelajaran IKP tanpa menyalahkan', target: '>= 80%', frek: '1 Kali / Tahun (TW IV)', sas: 'Seluruh 55 Pegawai' },
        { id: nextUid('kbp'), dim: 'Respon Tidak Menyalahkan (Non-Punitive)', do: 'Rasa aman staf dalam melaporkan KNC/KPCS sebagai bahan belajar sistem', target: '>= 80%', frek: '1 Kali / Tahun (TW IV)', sas: 'Seluruh 55 Pegawai' },
        { id: nextUid('kbp'), dim: 'Dukungan Manajemen untuk Keselamatan Pasien', do: 'Komitmen pimpinan, kebijakan & pemenuhan sarana keselamatan pasien', target: '>= 80%', frek: '1 Kali / Tahun (TW IV)', sas: 'Seluruh 55 Pegawai' }
    ];

    _populateTeamAccredPreset('kp', {
        klaster: KLASTER_ILP[4], pj: 'Koordinator Keselamatan Pasien',
        indikator: '[INM 3] Kepatuhan Identifikasi Pasien (SKP 1) & 6 SKP', base: 95, target: 100, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Identifikasi Pasien 2 Identitas Aktif & SOP Pencegahan Jatuh',
        profilList: [
            { id: nextUid('pm'), kat: 'INM', klaster: KLASTER_ILP[4], judul: 'INM 3: Kepatuhan Identifikasi Pasien (SKP 1)', dimensi: 'Keselamatan', tujuan: 'Mencegah kesalahan identitas pada tindakan, obat & sampel', do: 'Verifikasi aktif minimal 2 identitas (Nama & Tanggal Lahir) sebelum prosedur klinis/obat/lab', num: 'Jumlah prosedur teridentifikasi benar', den: 'Total prosedur diamati', target: '100%', frek: 'Bulanan / Audit SKP', pj: 'Koordinator KP' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[4], judul: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6)', dimensi: 'Keselamatan', tujuan: 'Mencegah insiden pasien jatuh di area layanan', do: 'Skrining Get Up & Go dan penandaan pita kuning pada seluruh pasien lansia/berisiko', num: 'Pasien berisiko yang diskrining', den: 'Total pasien berisiko', target: '100%', frek: 'Bulanan / Audit SKP', pj: 'Koordinator KP' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'INM', inmCode: 'INM3', nama: '[INM 3] Kepatuhan Identifikasi Pasien (SKP 1)', target: 100, unit: '%', months: [95, 97, 98, 99, 100, 100, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6)', target: 100, unit: '%', months: [90, 92, 94, 96, 98, 99, 100, 100, 100, 100, 100, 100] }
        ],
        hambatanTw1: 'Saat jam sibuk petugas hanya menyebut nama tanpa menanyakan tanggal lahir & pita kuning risiko jatuh belum terpasang merata.',
        rtlTw1: 'Pasang stiker pengingat 2 identitas di Farmasi/IGD/Lab, sediakan pita kuning skrining di loket & audit mingguan.',
        pdsaList: [
            { indikator: '[INM 3] Kepatuhan Identifikasi Pasien (SKP 1)', penyebab: 'Saat jam sibuk petugas hanya menyebut nama tanpa konfirmasi tanggal lahir', rtl: 'Pasang stiker pengingat 2 identitas di Farmasi/IGD/Lab & audit kepatuhan mingguan' },
            { indikator: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6)', penyebab: 'Handrail kamar mandi & pita kuning skrining di pendaftaran belum lengkap', rtl: 'Pemasangan handrail, karpet anti-slip, pita kuning skrining & deklarasi just culture' }
        ],
        rekomendasiSop: '1. Pertahankan stiker pengingat 2 identitas aktif dan wajib cantumkan tanggal lahir pada etiket obat/tabung sampel.\n2. Laksanakan Survei Budaya Keselamatan Pasien secara rutin 1 kali setahun setiap Triwulan IV.'
    });
}

// ==========================================================================
// 3. PRESET TAB 8 (MFK), TAB 9 (K3), TAB 10 (MANRISK) & TAB 11 (SKM)
// ==========================================================================

function _loadPresetMfkK3MrSkm() {
    // TAB 8: TIM MFK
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
        klaster: KLASTER_ILP[0], kat: 'TEKNIS', pj: 'Koordinator MFK Puskesmas',
        indikator: 'Kepatuhan Inspeksi 7 Program Utama MFK & Mitigasi HVA', base: 86, target: 100, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Inspeksi Fasilitas, APAR, Utilitas & Kalibrasi Alkes',
        profilList: [
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Kepatuhan Inspeksi 7 Program Utama MFK & Utilitas', dimensi: 'Keselamatan', tujuan: 'Menjamin keamanan fisik, utilitas, B3 & proteksi kebakaran', do: 'Persentase 7 program utama MFK yang diinspeksi & laik pakai tiap bulan', num: 'Elemen MFK laik pakai', den: 'Total elemen 7 program MFK', target: '100%', frek: 'Bulanan / Kartu Kendali', pj: 'Koordinator MFK' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Persentase Alkes Wajib Uji Terkalibrasi Laik Pakai', dimensi: 'Keselamatan', tujuan: 'Menjamin akurasi dan keamanan peralatan medis (ASPAK)', do: 'Persentase alkes wajib uji yang memiliki sertifikat kalibrasi aktif', num: 'Alkes terkalibrasi aktif', den: 'Total alkes wajib uji', target: '100%', frek: 'Bulanan / ASPAK', pj: 'Koordinator MFK' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Realisasi Mitigasi HVA Kaiser & Kesiapan Utilitas/APAR', dimensi: 'Keselamatan', tujuan: 'Menurunkan risiko ancaman bahaya tertinggi HVA (Padam Listrik & Kebakaran)', do: 'Persentase rencana mitigasi 6 bahaya HVA yang terealisasi', num: 'Item mitigasi HVA terlaksana', den: 'Total item mitigasi HVA', target: '100%', frek: 'Bulanan / Logbook MFK', pj: 'Koordinator MFK' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Kepatuhan Inspeksi 7 Program Utama MFK & Utilitas', target: 100, unit: '%', months: [86, 90, 92, 94, 96, 98, 98, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Persentase Alkes Wajib Uji Terkalibrasi Laik Pakai', target: 100, unit: '%', months: [82, 85, 88, 90, 94, 96, 98, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Realisasi Mitigasi HVA Kaiser & Kesiapan Utilitas/APAR', target: 100, unit: '%', months: [84, 88, 90, 92, 95, 97, 98, 99, 100, 100, 100, 100] }
        ],
        hambatanTw1: '2 unit APAR mendekati masa servis, isi spill kit TPS B3 belum lengkap & kalibrasi alkes BPFK masih terjadwal.',
        rtlTw1: 'Pasang kartu kendali bulanan 12 APAR, servis isi ulang, lengkapi 4 paket spill kit B3 & ajukan kalibrasi BPFK via BLUD.',
        pdsaList: [
            { indikator: 'Kepatuhan Inspeksi 7 Program Utama MFK & Utilitas', penyebab: '2 APAR mendekati masa servis & isi spill kit TPS B3 kurang lengkap', rtl: 'Pasang kartu kendali bulanan 12 APAR, servis isi ulang & lengkapi 4 paket spill kit B3 via BLUD' },
            { indikator: 'Persentase Alkes Wajib Uji Terkalibrasi Laik Pakai', penyebab: 'Jadwal kalibrasi BPFK & update ASPAK belum merata di awal tahun', rtl: 'Realisasi kalibrasi BPFK via BLUD, update ASPAK & pasang stiker laik pakai hijau' }
        ],
        rekomendasiSop: '1. Pertahankan jadwal inspeksi wajib 7 program MFK pada pekan pertama setiap bulan dengan kartu kendali fisik.\n2. Jadwalkan anggaran kalibrasi BPFK dan servis APAR rutin di RUK BLUD tahun berikutnya.'
    });

    // TAB 9: TIM K3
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
        klaster: KLASTER_ILP[0], kat: 'TEKNIS', pj: 'Koordinator K3 Puskesmas',
        indikator: 'Kepatuhan Pengendalian HRA & 11 Indikator K3 Fasyankes', base: 84, target: 95, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Inspeksi K3, Pengelolaan MSDS B3 & Alur Pajanan NSI',
        profilList: [
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Rata-rata Kepatuhan 11 Indikator K3 Fasyankes', dimensi: 'Keselamatan', tujuan: 'Menjamin penerapan penuh K3 Fasyankes sesuai PMK 52/2018', do: 'Rata-rata capaian 11 indikator K3 pada inspeksi seluruh ruang layanan', num: 'Total capaian 11 indikator K3', den: '11 Indikator K3', target: '>= 95%', frek: 'Bulanan / Inspeksi K3', pj: 'Koordinator K3' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Cakupan Pemeriksaan Kesehatan & Kebugaran Karyawan', dimensi: 'Keselamatan', tujuan: 'Deteksi dini faktor risiko PTM/PAK & kebugaran 55 pegawai', do: 'Persentase pegawai mengikuti MCU internal & tes kebugaran Rockport', num: 'Pegawai diperiksa MCU/Rockport', den: 'Total 55 pegawai', target: '>= 90%', frek: 'Bulanan (Bergilir)', pj: 'Koordinator K3' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Realisasi Pengendalian Bahaya HRA (5 Kategori K3)', dimensi: 'Keselamatan', tujuan: 'Mengendalikan seluruh bahaya Fisik, Kimia, Biologi, Ergonomi & Psikososial', do: 'Persentase rencana pengendalian HRA yang terlaksana sesuai hierarki', num: 'Item pengendalian HRA terlaksana', den: 'Total item HRA', target: '100%', frek: 'Bulanan / Audit K3', pj: 'Koordinator K3' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Rata-rata Kepatuhan 11 Indikator K3 Fasyankes', target: 95, unit: '%', months: [84, 86, 88, 90, 92, 94, 95, 96, 97, 98, 98, 99] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Cakupan Pemeriksaan Kesehatan & Kebugaran Karyawan', target: 90, unit: '%', months: [35, 50, 62, 72, 80, 85, 90, 92, 94, 95, 96, 96.4] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Realisasi Pengendalian Bahaya HRA (5 Kategori K3)', target: 100, unit: '%', months: [84, 86, 88, 91, 93, 95, 96, 97, 98, 99, 100, 100] }
        ],
        hambatanTw1: '3 reagen baru belum dilengkapi lembar MSDS tercetak, pencahayaan ruang arsip < 300 lux & jadwal MCU baru menjangkau 49% pegawai.',
        rtlTw1: 'Susun map MSDS mutakhir, ganti lampu LED >= 300 lux & jadwalkan MCU internal bergilir per klaster.',
        pdsaList: [
            { indikator: 'Rata-rata Kepatuhan 11 Indikator K3 Fasyankes', penyebab: '3 reagen baru belum ada lembar MSDS cetak & lampu ruang arsip redup', rtl: 'Susun map MSDS/LDKB mutakhir di Lab/Farmasi/TPS B3 & ganti lampu LED >= 300 lux' },
            { indikator: 'Cakupan Pemeriksaan Kesehatan & Kebugaran Karyawan', penyebab: 'Jadwal pelayanan padat membuat pegawai menunda MCU & Rockport', rtl: 'Jadwalkan MCU internal bergilir per klaster, tes Rockport & peregangan 10.00/14.00' }
        ],
        rekomendasiSop: '1. Pertahankan inspeksi K3 berkala memakai checklist 5 bahaya HRA setiap triwulan.\n2. Lanjutkan jadwal MCU internal tahunan dan vaksinasi Hepatitis B bagi pegawai baru risiko tinggi.'
    });

    // TAB 10: TIM MANAJEMEN RISIKO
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
        klaster: KLASTER_ILP[0], kat: 'TEKNIS', pj: 'Koordinator Manajemen Risiko',
        indikator: 'Realisasi Mitigasi Profil Risiko & Pemantauan RPN FMEA', base: 80, target: 95, unit: '%', dimensi: 'Keselamatan',
        sopUtama: 'SOP Manajemen Risiko Terintegrasi & Analisis Proaktif FMEA',
        profilList: [
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Realisasi Mitigasi Profil Risiko Tinggi/Ekstrem', dimensi: 'Keselamatan', tujuan: 'Menurunkan derajat risiko lintas 5 Klaster ILP ke level Rendah', do: 'Persentase rencana mitigasi pada Profil Risiko yang terealisasi tepat waktu', num: 'Mitigasi terlaksana', den: 'Total risiko prioritas', target: '>= 95%', frek: 'Bulanan / Register Risiko', pj: 'Koordinator ManRisk' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Realisasi Redesain FMEA & Penurunan Skor RPN Kritis', dimensi: 'Keselamatan', tujuan: 'Mencegah kegagalan pada 4 proses kritis (Farmasi, IGD, Cold Chain, Lab)', do: 'Persentase implementasi redesain FMEA & verifikasi penurunan RPN', num: 'Redesain FMEA terlaksana', den: 'Total proses FMEA', target: '>= 95%', frek: 'Bulanan & Semesteran', pj: 'Koordinator ManRisk' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Realisasi Mitigasi Profil Risiko Tinggi/Ekstrem', target: 95, unit: '%', months: [78, 82, 85, 88, 90, 92, 94, 95, 96, 98, 98, 100] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Realisasi Redesain FMEA & Penurunan Skor RPN Kritis', target: 95, unit: '%', months: [76, 80, 84, 88, 90, 92, 94, 95, 96, 98, 98, 100] }
        ],
        hambatanTw1: 'Koneksi internet RME masih tunggal tanpa backup modem 4G & kulkas vaksin belum memakai UPS khusus.',
        rtlTw1: 'Pasang modem backup 4G RME, UPS cold chain, alarm suhu digital & uji coba SOP form manual darurat.',
        pdsaList: [
            { indikator: 'Realisasi Mitigasi Profil Risiko Tinggi/Ekstrem', penyebab: 'Jaringan internet tunggal tanpa backup & kulkas vaksin belum memakai UPS khusus', rtl: 'Pasang modem backup 4G RME, UPS cold chain, alarm suhu digital & uji SOP darurat' },
            { indikator: 'Realisasi Redesain FMEA & Penurunan Skor RPN Kritis', penyebab: 'Titik rawan pada LASA, identifikasi IGD, cold chain & pelabelan lab (RPN 140–252)', rtl: 'Implementasi penuh redesain FMEA & audit ulang skor S×O×D setiap semester' }
        ],
        rekomendasiSop: '1. Review Profil Risiko lintas 5 Klaster ILP secara rutin tiap triwulan pada forum Lokmin.\n2. Tetapkan 1–2 topik FMEA proaktif baru untuk siklus tahun berikutnya berdasarkan insiden/temuan audit.'
    });

    // TAB 11: TIM SKM & PENGADUAN (BAB II = PROFIL & TARGET; BAB III = HASIL SURVEI 9 UNSUR & REGISTER KELUHAN)
    var d11 = state.tabs.skm;
    d11.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM6', judul: 'Kepuasan Pasien / Masyarakat (SKM)', target: '>= 76,61', cap: '81,20', sop: 'SOP Pelaksanaan Survei Kepuasan Masyarakat (SKM) 9 Unsur', ket: 'INM Melekat Tim SKM (PMK 30/2022)' }
    ];
    d11.specs.skm_prof = SKM_BAKU.map(function (u) {
        return { id: nextUid('skp'), kd: u[0], uns: u[1], do: 'Penilaian persepsi pengguna layanan terhadap aspek ' + u[1].toLowerCase() + ' sesuai PermenPANRB 14/2017', target: '>= 76,61 (Mutu B/A)', frek: 'Harian (QR Code) & Rekap Triwulanan' };
    });
    d11.specs.keluhan_prof = [
        { id: nextUid('klp'), knl: 'Kotak Saran & Media Sosial', grd: 'Hijau (Ringan)', sla: 'Respon & Tuntas <= 7 Hari Kerja', pj: 'PJ Pengaduan & Unit Terkait', sop: 'SOP Penanganan Pengaduan Pelanggan' },
        { id: nextUid('klp'), knl: 'WhatsApp Resmi & SP4N-LAPOR', grd: 'Kuning (Sedang)', sla: 'Respon & Tuntas <= 3 Hari Kerja', pj: 'PJ Pengaduan & Ketua Mutu', sop: 'SOP Penanganan Pengaduan Pelanggan' },
        { id: nextUid('klp'), knl: 'Tatap Muka / CS / IGD (Kritis)', grd: 'Merah (Kritis)', sla: 'Klarifikasi & Respon <= 1×24 Jam', pj: 'Kepala Puskesmas & PJ Pengaduan', sop: 'SOP Penanganan Pengaduan Pelanggan' }
    ];

    _populateTeamAccredPreset('skm', {
        klaster: KLASTER_ILP[0], pj: 'PJ Survei SKM & Pengaduan',
        indikator: '[INM 6] Nilai Indeks Kepuasan Masyarakat — SKM 9 Unsur', base: 81.2, target: 76.61, unit: '', dimensi: 'Berorientasi Pasien',
        targetLabel: '>= 76,61 (Standar PMK 30/2022)',
        sopUtama: 'SOP Survei SKM 9 Unsur & SOP Penanganan Pengaduan Pelanggan',
        profilList: [
            { id: nextUid('pm'), kat: 'INM', klaster: KLASTER_ILP[0], judul: 'INM 6: Nilai Indeks Kepuasan Masyarakat (SKM 9 Unsur)', dimensi: 'Berorientasi Pasien', tujuan: 'Mengukur kepuasan masyarakat terhadap 9 unsur layanan Puskesmas', do: 'Nilai IKM hasil survei 9 unsur sesuai PermenPANRB 14/2017 skala 0–100', num: 'Total nilai NRR tertimbang × 25', den: 'Skala 100', target: '>= 76,61', frek: 'Bulanan & Semesteran / SKM', pj: 'PJ SKM & Pengaduan' },
            { id: nextUid('pm'), kat: 'TEKNIS', klaster: KLASTER_ILP[0], judul: 'Ketepatan Penyelesaian Pengaduan Pelanggan Sesuai SLA', dimensi: 'Berorientasi Pasien', tujuan: 'Menjamin respon cepat pengaduan sesuai grading warna Hijau/Kuning/Merah', do: 'Persentase pengaduan terselesaikan dalam batas SLA', num: 'Aduan selesai sesuai SLA', den: 'Total aduan masuk', target: '100%', frek: 'Bulanan / Register Aduan', pj: 'PJ SKM & Pengaduan' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), cat: 'INM', inmCode: 'INM6', nama: '[INM 6] Nilai Indeks Kepuasan Masyarakat (SKM 9 Unsur)', target: 76.61, unit: '', months: [81.2, 81.8, 82.4, 83.0, 83.8, 84.5, 85.2, 86.0, 86.8, 87.4, 88.0, 88.4] },
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Ketepatan Penyelesaian Pengaduan Pelanggan Sesuai SLA', target: 100, unit: '%', months: [94, 96, 98, 100, 100, 100, 100, 100, 100, 100, 100, 100] }
        ],
        hambatanTw1: 'Unsur Waktu Penyelesaian (U3) terendah karena antrean Senin pagi & standing QR Code SKM baru terpasang di loket.',
        rtlTw1: 'Aktifkan loket prioritas lansia/ibu hamil, pisahkan jalur obat racikan & pasang 14 standing QR Code SKM di seluruh ruang.',
        pdsaList: [
            { indikator: '[INM 6] Nilai Indeks Kepuasan Masyarakat (SKM 9 Unsur)', penyebab: 'Penumpukan pendaftaran pagi & jalur obat racikan tercampur', rtl: 'Aktifkan loket prioritas lansia/ibu hamil, tambahan petugas jam puncak & pisahkan jalur obat racikan' },
            { indikator: 'Ketepatan Penyelesaian Pengaduan Pelanggan Sesuai SLA', penyebab: 'Keluhan lisan di poli belum seluruhnya masuk register & QR aduan belum tersebar', rtl: 'Pasang 14 standing acrylic QR SKM/Aduan & sosialisasi SLA grading warna' }
        ],
        rekomendasiSop: '1. Pertahankan publikasi hasil SKM dan tindak lanjut pengaduan di papan informasi serta website Puskesmas.\n2. Lanjutkan penataan ruang tunggu prioritas lansia/ibu hamil.'
    });
}

// ==========================================================================
// 4. PRESET TAB 13 (INDUK) & TAB 12 (AUDIT SOP) — OTOMATIS TARIK DARI 12 TAB
// ==========================================================================

function _loadPresetIndukAndAudit() {
    var yr = state.cfg.tahun || '2027';
    var ind = state.induk;
    ind.judul = 'LAPORAN INDUK PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS TAHUN ' + yr;
    ind.subjudul = 'Konsolidasi 12 Tim Mutu, Penetapan & Monitoring IMPP, Rekap Kumulatif 6 INM & Hasil RTM';
    ind.penyusun = 'Ketua Tim Mutu & Seluruh Tim Mutu ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari');
    ind.ringkasanNarasi = '';
    ind.ringkasanByPeriod = { tw1: '', tw2: '', tw3: '', tahunan: '' };

    ind.imppSel = [
        { id: nextUid('ip'), klaster: KLASTER_ILP[4], kandidat: 'Kelengkapan Pengisian Rekam Medis Elektronik (RME) <= 24 Jam', hr: 5, hv: 5, hc: 4, pp: 5, skor: '', sop: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam', sepakat: true },
        { id: nextUid('ip'), klaster: KLASTER_ILP[4], kandidat: 'Waktu Tunggu Pelayanan Obat Non-Racikan <= 15 Menit', hr: 4, hv: 5, hc: 3, pp: 4, skor: '', sop: 'SOP Pelayanan Resep Obat Non-Racikan Farmasi', sepakat: false },
        { id: nextUid('ip'), klaster: KLASTER_ILP[1], kandidat: 'Deteksi Dini Ibu Hamil Risiko Tinggi (RESTI) pada K1', hr: 5, hv: 4, hc: 4, pp: 4, skor: '', sop: 'SOP Skrining & Deteksi Dini Ibu Hamil RESTI', sepakat: false },
        { id: nextUid('ip'), klaster: KLASTER_ILP[2], kandidat: 'Kepatuhan Kontrol Rutin Pasien Hipertensi Terkendali', hr: 4, hv: 4, hc: 4, pp: 4, skor: '', sop: 'SOP Tata Laksana & Pemantauan Hipertensi Terkendali', sepakat: false }
    ];
    applySpecSchemaCalc('impp_sel', ind.imppSel);
    ind.imppProfil = [
        {
            id: nextUid('pm'), kat: 'IMPP', klaster: KLASTER_ILP[4], judul: 'IMPP: Kelengkapan Pengisian Rekam Medis Elektronik (RME) <= 24 Jam', dimensi: 'Terintegrasi',
            tujuan: 'Menjamin kesinambungan informasi klinis, akurasi klaim JKN & perlindungan hukum lintas klaster',
            do: 'RME memuat identitas, SOAP, kode diagnosis ICD-10, terapi, edukasi & TTE lengkap <= 24 jam',
            num: 'Jumlah RME terisi lengkap <= 24 jam', den: 'Total RME disampel per bulan', target: '>= 95%', frek: 'Bulanan / Audit RME', pj: 'Ketua Tim Mutu & PJ Lintas Klaster'
        }
    ];
    ind.imppMonthly = [
        { id: nextUid('mv'), cat: 'IMPP', nama: '[IMPP] Kelengkapan Pengisian RME <= 24 Jam', target: 95, unit: '%', months: [81, 84, 88, 91, 93, 95, 95.5, 96, 96.5, 97, 97.5, 98] }
    ];
    ind.penutup = 'Demikian Laporan Induk Program Mutu, Keselamatan Pasien & Audit Internal ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari') + ' Tahun ' + yr + ' ini disusun sebagai bahan pertanggungjawaban resmi pada Rapat Tinjauan Manajemen (RTM), pelaporan Dinas Kesehatan, serta bukti pemenuhan standar akreditasi.';
    ind.lampirans = buildTeamInstrumentLampirans('induk', yr);

    // TAB 12: TIM AUDIT INTERNAL — LANGSUNG MENARIK OTOMATIS DARI SEMUA TAB LAINNYA
    var d12 = state.tabs.audit;
    d12.specs.aud_rnc = buildAutoAuditPlanFromTabs('tahunan');
    d12.specs.aud_til = [
        { id: nextUid('at'), unit: 'Tim KP / IGD & Farmasi [INM 3]', sop: 'SOP Identifikasi Pasien 2 Identitas Aktif', krt: 'Petugas menanyakan Nama Lengkap & Tanggal Lahir aktif sebelum obat/tindakan', mtd: 'Observasi Langsung', patuh: '18/20 (90%)', fkt: '2 kasus jam sibuk IGD hanya menyebut nama tanpa konfirmasi tgl lahir', st: 'Tidak Sesuai' },
        { id: nextUid('at'), unit: 'Lintas Klaster [IMPP]', sop: 'SOP Pengisian Kelengkapan RME <= 24 Jam', krt: 'Kolom SOAP, ICD-10, edukasi & TTE terisi lengkap <= 24 jam', mtd: 'Telusur RME', patuh: '24/30 (80%)', fkt: '6 berkas kunjungan Senin pagi belum melengkapi catatan edukasi', st: 'Tidak Sesuai' },
        { id: nextUid('at'), unit: 'Tim PPI / 14 Ruang [INM 1]', sop: 'SOP Kebersihan Tangan 5 Momen WHO', krt: 'Petugas melakukan handrub/handwash pada Momen 1 & Momen 5', mtd: 'Observasi Langsung', patuh: '176/200 (88%)', fkt: 'Kepatuhan melampaui target >= 85% & seluruh dispenser <= 1 meter', st: 'Sesuai' },
        { id: nextUid('at'), unit: 'Klaster 2 / KIA [INM 5]', sop: 'SOP Pelayanan ANC Terpadu 10T & K6', krt: 'Ibu hamil K1 mendapat pemeriksaan dokter/USG & lab terpadu 10T', mtd: 'Telusur RME', patuh: '19/20 (95%)', fkt: '1 ibu hamil pindahan belum melengkapi pemeriksaan Hb ulang TM 3', st: 'Observasi' },
        { id: nextUid('at'), unit: 'Klaster 3 / PTM [IMPEL K3]', sop: 'SOP Tata Laksana Hipertensi & DM Terkendali', krt: 'Pasien HT/DM mendapat edukasi diet, kartu kendali & pelacakan mangkir bulanan', mtd: 'Telusur RME', patuh: '17/20 (85%)', fkt: '3 pasien mangkir kontrol bulan lalu belum tercatat tindak lanjut WA keluarga', st: 'Tidak Sesuai' },
        { id: nextUid('at'), unit: 'Klaster 4 / Poli TB [INM 4]', sop: 'SOP Tata Laksana Pengobatan TB SO', krt: 'Pemantauan PMO & jadwal dahak ulang tercatat lengkap di SITB', mtd: 'Telusur RME', patuh: '10/10 (100%)', fkt: 'Seluruh kohort aktif memiliki PMO & jadwal dahak terkendali', st: 'Sesuai' }
    ];
    d12.specs.aud_tem = [
        { id: nextUid('am'), unit: 'IGD / Tim KP [INM 3 — SOP Identifikasi]', tem: 'Verifikasi 2 identitas aktif baru 90% saat jam sibuk (2/20 tidak cek tgl lahir)', kat: 'Mayor', akr: 'Petugas terburu-buru & belum ada stiker pengingat di meja tindakan', rek: 'Pasang stiker pengingat 2 identitas & supervisi mingguan SKP 1', rtl: 'Pemasangan stiker & audit ulang 20 sampel (Target <= 14 hari)', pj: 'Koordinator KP & PJ IGD', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Lintas Klaster [IMPP — SOP Kelengkapan RME]', tem: 'Kelengkapan RME <= 24 jam baru 80% (6/30 berkas kurang kolom edukasi)', kat: 'Mayor', akr: 'Kolom edukasi RME belum bersifat wajib isi (mandatory)', rek: 'Aktifkan validasi wajib isi RME & review 10 berkas harian', rtl: 'Koordinasi SIK aktifkan mandatory field & audit ulang (<= 30 hari)', pj: 'PJ Lintas Klaster & SIK', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Klaster 3 [IMPEL — SOP Tata Laksana PTM]', tem: 'Pelacakan pasien HT/DM mangkir baru 85% (3/20 belum dihubungi)', kat: 'Minor', akr: 'Penarikan daftar pasien mangkir RME belum terjadwal pekan ke-4', rek: 'Jadwalkan penarikan daftar mangkir RME mingguan & pengingat WA keluarga', rtl: 'Aktivasi daftar kendali mangkir & verifikasi ulang (<= 14 hari)', pj: 'PJ Klaster 3 (PTM)', ver: 'Closed (Tuntas)' }
    ];
    d12.specs.aud_rtm = [
        { id: nextUid('rm'), ag: 'Pembahasan Hasil Audit SOP (INM, IMPP, PPI & IMPEL) Semester I', anl: 'Ditemukan 2 temuan mayor (SKP 1 & RME <= 24 jam) dan 1 minor IMPEL PTM', kep: 'Wajibkan penutupan LKS <= 30 hari, pasang stiker SKP 1 & aktifkan mandatory field RME', pj: 'Ketua Tim Mutu & PJ Unit', tgt: 'Juni ' + yr, st: 'Selesai' },
        { id: nextUid('rm'), ag: 'Evaluasi Penutupan LKS, Capaian 6 INM, IMPP, IMPEL & Rencana Tahun Berikutnya', anl: '100% temuan audit Closed; seluruh 6 INM & IMPP melampaui target', kep: 'Disetujui dukungan BLUD kalibrasi MFK, sarana K3 & keberlanjutan audit SOP', pj: 'Kepala Puskesmas & Bendahara', tgt: 'Desember ' + yr, st: 'Selesai' }
    ];

    _populateTeamAccredPreset('audit', {
        klaster: KLASTER_ILP[0], kat: 'TEKNIS', pj: 'Ketua Tim Audit Internal',
        indikator: 'Ketepatan Penyelesaian LKS Audit Internal <= 30 Hari', base: 82, target: 90, unit: '%', dimensi: 'Efektif',
        sopUtama: 'SOP Audit Internal Berbasis Prosedur & Tindak Lanjut RTM',
        monthlyRows: [
            { id: nextUid('mv'), cat: 'TEKNIS', nama: 'Ketepatan Penyelesaian LKS Audit Internal <= 30 Hari', target: 90, unit: '%', months: [82, 85, 88, 90, 92, 94, 95, 96, 98, 100, 100, 100] }
        ],
        hambatanTw1: 'Auditee belum melampirkan bukti objektif penutupan LKS secara lengkap & belum ada pengingat H-7.',
        rtlTw1: 'Terapkan daftar tilik langkah kritis SOP, pendampingan format bukti LKS & pengingat H-7.',
        pdsaList: [
            { indikator: 'Ketepatan Penyelesaian LKS Audit Internal <= 30 Hari', penyebab: 'Auditee belum melampirkan bukti objektif lengkap & belum ada pengingat H-7', rtl: 'Terapkan daftar tilik langkah kritis SOP, pendampingan format LKS & pengingat H-7' }
        ],
        rekomendasiSop: '1. Pertahankan penarikan objek audit otomatis dari kinerja indikator wajib (INM, IMPP, PPI) dan prioritas IMPEL klaster.\n2. Laksanakan audit 2 siklus per tahun (Mei & November) sebagai bahan utama RTM.'
    });

    // SINKRONISASI FINAL LAPORAN INDUK (6 INM, IMPP, RTM I–IV & NARASI PER PERIODE TW I–TAHUNAN)
    ind.showRtmLampiran = true;
    syncIndukFrom12Tabs('tahunan');
}

function loadFullMutuPresets() {
    _loadPreset5Klaster();
    _loadPresetPpiKp();
    _loadPresetMfkK3MrSkm();
    _loadPresetIndukAndAudit();
}

loadFullMutuPresets();
