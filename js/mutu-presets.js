// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.0 by Anwar Hidayat
// FILE 3/8 JS: js/mutu-presets.js
// Fokus: Preset Lengkap 13 Tab Akreditasi (12 Tim + Induk Ketua Tim Mutu)
//        Progres Capaian Bulanan TW I–IV Sinkron Standar PMK 30/2022,
//        Mandatori Tim, Laporan Rutin Melekat, PDSA Ringkas & Instrumen
// ==========================================================================

function _populateAccreditationTeamPreset(tabId, cfg) {
    var d = state.tabs[tabId], t = getTabDef(tabId);
    if (!d || !t) return;

    var yr = state.cfg.tahun || '2027', yrData = state.cfg.tahunData || '2026';
    var pusk = state.cfg.puskesmas || 'UPTD PUSKESMAS JAMBESARI';

    d.pj = cfg.pj || t.pj;
    d.penyusun = cfg.pj || t.pj;
    d.tanggal = getTodayISO();

    // BAB I: PENDAHULUAN RINGKAS & FOKUS AKREDITASI
    d.pendahuluan = {
        latarBelakang: 'Pelaksanaan ' + t.nama + ' merupakan kewajiban tata kelola mutu layanan primer di ' + pusk + ' mengacu pada ' + t.reg + '. Laporan ini mendokumentasikan penetapan indikator mutu, pelaksanaan asesmen mandatori tim, pemantauan capaian bulanan dan laporan rutin melekat, serta analisis dan rencana tindak lanjut (PDSA) secara berkesinambungan mulai Triwulan I hingga Akhir Tahun ' + yr + '.',
        tujuan: '1. Memantau pemenuhan indikator mutu dan instrumen mandatori ' + t.short + ' secara berkala (bulanan, triwulanan, dan tahunan).\n2. Mengidentifikasi kesenjangan capaian atau temuan lapangan pada setiap triwulan serta melaksanakan tindak lanjut korektif (PDSA) hingga target standar tercapai.\n3. Menyediakan bukti telusur akreditasi yang terintegrasi dengan Laporan Induk Ketua Tim Mutu dan Rapat Tinjauan Manajemen (RTM).',
        dasarHukum: '1. Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan.\n2. Permenkes Nomor 19 Tahun 2024 tentang Penyelenggaraan Puskesmas (Integrasi Layanan Primer / ILP).\n3. Permenkes Nomor 34 Tahun 2022 tentang Akreditasi Puskesmas & Kepmenkes Nomor 165 Tahun 2023.\n4. ' + t.reg + '.'
    };

    // PROFIL INDIKATOR MUTU TIM
    d.profilIndikator = cfg.profilList || [];

    // DATA BULANAN & LAPORAN RUTIN MANDATORI MELEKAT TIM
    d.monthlyRows = cfg.monthlyRows || [];
    d.rutin = buildMandatoryRoutineReports(tabId, yr);
    d.showChart = true;
    d.chartType = 'control';

    // EVALUASI KETEPATAN & PENGENDALIAN HAMBATAN PER TRIWULAN (TW I – IV)
    d.triwulanEval = [
        {
            tw: 'TW I', periode: 'Triwulan I (Jan–Mar ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: false, tepatTempat: true,
            kesimpulan: cfg.tw1Simp || 'Pengukuran awal TW I berjalan tertib; masih ditemukan kesenjangan pada indikator prioritas akibat adaptasi jadwal shift dan pencatatan awal.',
            hambatan: cfg.tw1Hamb || 'Sebagian petugas shift/unit baru belum seragam menerapkan checklist harian dan pelaporan sebelum tenggat bulanan.',
            caraMengatasi: cfg.tw1Atasi || 'Melakukan pendampingan singkat 10 menit per shift, membagikan formulir baku, dan menyampaikan umpan balik capaian pada Lokmin April.'
        },
        {
            tw: 'TW II', periode: 'Triwulan II (Apr–Jun ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: cfg.tw2Simp || 'Capaian TW II meningkat signifikan setelah pendampingan shift; seluruh 4 aspek ketepatan pelaksanaan terpenuhi.',
            hambatan: cfg.tw2Hamb || 'Kepadatan kunjungan pasien pada hari Senin pagi sempat memperlambat pengisian instrumen observasi.',
            caraMengatasi: cfg.tw2Atasi || 'Menunjuk petugas cadangan (back-up) saat jam sibuk dan memantau kelengkapan berkas setiap akhir pekan.'
        },
        {
            tw: 'TW III', periode: 'Triwulan III (Jul–Sep ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: cfg.tw3Simp || 'Capaian TW III melampaui target standar dengan tren stabil dan konsisten di seluruh unit terkait.',
            hambatan: cfg.tw3Hamb || 'Perlu menjaga konsistensi kepatuhan saat rotasi petugas atau hari libur.',
            caraMengatasi: cfg.tw3Atasi || 'Menerapkan supervisi silang antar sub-unit dan jadwal piket kendali mutu hari libur.'
        },
        {
            tw: 'TW IV', periode: 'Triwulan IV (Okt–Des ' + yr + ')',
            tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
            kesimpulan: cfg.tw4Simp || 'Capaian akhir tahun (TW IV) stabil memenuhi seluruh standar akreditasi dan siap menjadi bahan evaluasi RTM.',
            hambatan: cfg.tw4Hamb || 'Tidak ada hambatan kritis; fokus diarahkan pada pemeliharaan konsistensi SOP untuk tahun ' + (parseInt(yr, 10) + 1) + '.',
            caraMengatasi: cfg.tw4Atasi || 'Mengusulkan pembaruan SOP operasional dan kebutuhan sarana pendukung ke dalam RPK/RTM tahun berikutnya.'
        }
    ];

    // ANALISIS & TINDAK LANJUT PDSA RINGKAS (LANGSUNG FOKUS PADA INDIKATOR/TEMUAN BELUM TERCAPAI)
    d.pdsaRows = (cfg.pdsaList || []).map(function (p) {
        return {
            id: nextUid('pdsa'),
            periode: p.periode || 'TW I–II ' + yr,
            indikatorTemuan: p.indikator,
            capaianTarget: p.capaianTarget,
            penyebabUtama: p.penyebab,
            rencanaRtl: p.rtl,
            pj: p.pj || d.pj,
            evaluasiHasil: p.evaluasi,
            status: p.status || 'Tercapai / Selesai'
        };
    });

    // REKOMENDASI MUTU & REVISI SOP AKHIR TAHUN (REALISTIS & TERUKUR)
    d.rekomendasiSop = cfg.rekomendasiSop || (
        '1. Mempertahankan pemantauan indikator dan laporan rutin bulanan ' + t.short + ' beserta umpan balik terbuka di Lokmin Bulanan.\n' +
        '2. Melakukan revisi/penyesuaian SOP teknis terkait pengendalian hambatan operasional yang terbukti efektif pada Tahun ' + yr + '.'
    );

    d.penutup = 'Demikian Laporan Pelaksanaan Program Mutu ' + t.nama + ' ' + pusk + ' Tahun ' + yr + ' ini disusun sebagai bukti pemenuhan standar akreditasi dan bahan konsolidasi Laporan Induk Ketua Tim Mutu.';
    d.lampirans = buildTeamInstrumentLampirans(tabId, yr);
}

// ==========================================================================
// 1. PRESET TAB 1–5: TIM MUTU 5 KLASTER ILP (INM 5 di K2, INM 4 di K4)
// ==========================================================================

function _loadPreset5Klaster() {
    // TAB 1: KLASTER 1 (MANAJEMEN)
    state.tabs.klaster1.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Ketatausahaan & Kepegawaian', pjSub: 'Kasubbag TU', layanan: 'Ketepatan penyampaian laporan rutin klaster <= tgl 5', cap: '82%', target: '100%', sop: 'SOP Penyampaian & Validasi Laporan Rutin Bulanan' },
        { id: nextUid('il'), sub: 'Manajemen Keuangan BLUD', pjSub: 'Bendahara BLUD', layanan: 'Kesesuaian realisasi SPJ dengan RPK bulanan', cap: '91%', target: '>= 95%', sop: 'SOP Verifikasi SPJ & Pengendalian RPK BLUD' },
        { id: nextUid('il'), sub: 'Manajemen Mutu & SIK', pjSub: 'PJ SIK & Mutu', layanan: 'Pemutakhiran dashboard capaian ILP bulanan', cap: '86%', target: '100%', sop: 'SOP Pengelolaan Data SIK & Dashboard Mutu ILP' }
    ];
    _populateAccreditationTeamPreset('klaster1', {
        pj: 'Anwar Hidayat, Amd.Kep (PJ Mutu Klaster 1)',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Ketepatan Penyampaian Laporan Rutin Klaster <= Tgl 5', dimensi: 'Tepat Waktu', tujuan: 'Menjamin ketepatan bahan Lokmin Bulanan', do: 'Persentase sub-klaster yang menyetor laporan bulanan lengkap maksimal tanggal 5 bulan berikutnya', num: 'Sub-klaster lapor <= tgl 5', den: 'Seluruh sub-klaster ILP', target: '100%', frek: 'Bulanan', pj: 'PJ Mutu Klaster 1' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Ketepatan Penyampaian Laporan Rutin <= Tgl 5', target: 100, unit: '%', months: [82, 86, 90, 93, 95, 97, 98, 99, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Kesesuaian Realisasi SPJ & RPK BLUD', target: 95, unit: '%', months: [91, 92, 94, 95, 96, 96, 97, 97, 98, 98, 99, 99] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Ketepatan Penyampaian Laporan Rutin <= Tgl 5', capaianTarget: 'TW I: 86,0% (Target 100%)', penyebab: 'Belum ada pengingat H-3 & petugas cadangan saat PJ utama dinas luar', rtl: 'Aktivasi pengingat H-3 grup mutu & penunjukan PJ cadangan pelaporan tiap sub-klaster', evaluasi: 'Meningkat menjadi 95,0% pada TW II dan mencapai 100% stabil di TW III–IV' }
        ],
        rekomendasiSop: '1. Pembaruan SOP Penyampaian & Validasi Laporan Rutin Bulanan dengan mekanisme pengingat H-3 dan PJ cadangan.\n2. Pertahankan pemutakhiran dashboard capaian ILP sebelum Lokmin Bulanan.'
    });

    // TAB 2: KLASTER 2 (IBU, ANAK & REMAJA — INM 5 ANC)
    state.tabs.klaster2.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Pelayanan Ibu Hamil, Bersalin & Nifas', pjSub: 'Bidan Koordinator', layanan: 'ANC Terpadu 10T, USG & K6 sesuai standar', cap: '88%', target: '100%', sop: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6' },
        { id: nextUid('il'), sub: 'Pelayanan Balita, Gizi & Imunisasi', pjSub: 'PJ Gizi & Imunisasi', layanan: 'Cakupan Imunisasi Dasar Lengkap (IDL)', cap: '89%', target: '>= 95%', sop: 'SOP Pelayanan Imunisasi & Pemantauan Pertumbuhan Balita' },
        { id: nextUid('il'), sub: 'Kesehatan Remaja & UKS', pjSub: 'PJ UKS', layanan: 'Skrining anemia & konsumsi TTD remaja putri', cap: '84%', target: '>= 90%', sop: 'SOP Skrining Anemia & Pemberian TTD Remaja Putri' }
    ];
    state.tabs.klaster2.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM5', judul: 'Pelayanan ANC Ibu Hamil Sesuai Standar', target: '100%', cap: '88,0%', sop: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6', ket: 'INM Melekat Klaster 2 (PMK 30/2022)' }
    ];
    _populateAccreditationTeamPreset('klaster2', {
        pj: 'Bidan Koordinator (PJ Mutu Klaster 2)',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[1], judul: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', dimensi: 'Efektif', tujuan: 'Deteksi dini risiko kehamilan & pencegahan AKI/AKB', do: 'Persentase ibu hamil yang mendapatkan pelayanan ANC lengkap 10T & kunjungan K6 sesuai standar', num: 'Ibu hamil ANC sesuai standar', den: 'Total sasaran ibu hamil', target: '100%', frek: 'Bulanan / Kohort KIA', pj: 'Bidan Koordinator' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM5', nama: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar (10T/K6)', target: 100, unit: '%', months: [88, 90, 92, 94, 96, 97, 98, 99, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Cakupan Imunisasi Dasar Lengkap (IDL) Klaster 2', target: 95, unit: '%', months: [89, 91, 92, 94, 95, 95, 96, 96, 97, 97, 98, 98] }
        ],
        pdsaList: [
            { periode: 'TW I–III', indikator: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar', capaianTarget: 'TW I: 90,0% (Target 100%)', penyebab: 'Alur ANC terpadu lintas poli (Lab/USG/Gizi) belum satu pintu & ibu hamil periksa di PMB belum tersinkron', rtl: 'Aktivasi jadwal layanan satu pintu ANC Terpadu, stiker jadwal K1–K6 di buku KIA & sinkronisasi bulanan dengan bidan desa/PMB', evaluasi: 'Meningkat ke 95,7% (TW II), 99,0% (TW III), dan mencapai 100% penuh pada TW IV' }
        ],
        rekomendasiSop: '1. Revisi SOP Pelayanan ANC Terpadu 10T & K6 dengan penambahan alur satu pintu KIA–Lab–USG dan pelacakan WA Kelas Ibu Hamil.\n2. Pertahankan sinkronisasi kohort bulanan bersama jejaring PMB.'
    });

    // TAB 3: KLASTER 3 (USIA DEWASA & LANSIA)
    state.tabs.klaster3.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Skrining & Tata Laksana PTM', pjSub: 'PJ PTM', layanan: 'Kepatuhan kontrol rutin hipertensi & DM terkendali', cap: '72%', target: '>= 85%', sop: 'SOP Tata Laksana & Pemantauan Hipertensi/DM Terkendali' },
        { id: nextUid('il'), sub: 'Pelayanan Kesehatan Lansia', pjSub: 'PJ Lansia', layanan: 'Skrining kesehatan lansia >= 60 tahun (SKILAS)', cap: '82%', target: '>= 90%', sop: 'SOP Skrining Kesehatan Lansia Terpadu (SKILAS)' },
        { id: nextUid('il'), sub: 'Kesehatan Jiwa & Indera', pjSub: 'PJ Keswa', layanan: 'Pelayanan ODGJ berat sesuai standar', cap: '94%', target: '100%', sop: 'SOP Pelayanan Kesehatan Jiwa & Pemantauan Obat ODGJ' }
    ];
    _populateAccreditationTeamPreset('klaster3', {
        pj: 'PJ Mutu Klaster 3 (Usia Dewasa & Lansia)',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[2], judul: 'Kepatuhan Kontrol Rutin Pasien Hipertensi & DM Terkendali', dimensi: 'Efektif', tujuan: 'Mencegah komplikasi PTM kronis', do: 'Persentase pasien hipertensi & DM terdaftar yang kontrol teratur setiap bulan sesuai standar', num: 'Pasien PTM kontrol teratur', den: 'Total pasien PTM terdaftar', target: '>= 85%', frek: 'Bulanan / Register PTM', pj: 'PJ PTM Klaster 3' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', target: 85, unit: '%', months: [72, 75, 78, 80, 82, 84, 85, 86, 87, 88, 89, 90] },
            { id: nextUid('mv'), nama: 'Cakupan Skrining Kesehatan Lansia >= 60 Tahun', target: 90, unit: '%', months: [82, 84, 85, 87, 88, 89, 90, 91, 92, 93, 93, 94] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', capaianTarget: 'TW I: 75,0% (Target >= 85%)', penyebab: 'Pasien berhenti kontrol saat tanpa keluhan & belum ada pengingat obat habis', rtl: 'Penerapan kartu kendali PTM berwarna, pengingat WA keluarga & optimalisasi edukasi Prolanis bulanan', evaluasi: 'Meningkat menjadi 82,0% (TW II) dan melampaui target pada TW III (86,0%) hingga TW IV (89,0%)' }
        ],
        rekomendasiSop: '1. Pembaruan SOP Pemantauan Hipertensi/DM Terkendali dengan kewajiban kartu kendali PTM & pelacakan pasien mangkir via kader Posyandu ILP.'
    });

    // TAB 4: KLASTER 4 (P2M & KESLING — INM 4 TB SO)
    state.tabs.klaster4.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Penanggulangan TB & Penyakit Menular', pjSub: 'PJ P2 TB', layanan: 'Keberhasilan pengobatan TB SO & investigasi kontak', cap: '86%', target: '>= 90%', sop: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO' },
        { id: nextUid('il'), sub: 'Surveilans Epidemiologi & KLB', pjSub: 'PJ Surveilans', layanan: 'Ketepatan laporan SKDR mingguan & PE < 24 jam', cap: '95%', target: '100%', sop: 'SOP Pelaporan SKDR Mingguan & Penyelidikan Epidemiologi' },
        { id: nextUid('il'), sub: 'Kesehatan Lingkungan', pjSub: 'PJ Kesling', layanan: 'Inspeksi Kesling TTU, TPM & air minum', cap: '82%', target: '>= 85%', sop: 'SOP Inspeksi Kesehatan Lingkungan TTU/TPM' }
    ];
    state.tabs.klaster4.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM4', judul: 'Keberhasilan Pengobatan Pasien TB SO', target: '>= 90%', cap: '86,0%', sop: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO', ket: 'INM Melekat Klaster 4 (PMK 30/2022)' }
    ];
    _populateAccreditationTeamPreset('klaster4', {
        pj: 'PJ Mutu Klaster 4 (P2M & Kesling)',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[3], judul: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', dimensi: 'Efektif', tujuan: 'Memutus penularan TB & mencegah TB RO', do: 'Persentase pasien TB sensitif obat yang sembuh atau menyelesaikan pengobatan lengkap sesuai kohort SITB', num: 'Pasien TB SO sembuh/lengkap', den: 'Total kohort TB SO', target: '>= 90%', frek: 'Bulanan / SITB', pj: 'PJ P2 TB Klaster 4' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM4', nama: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', target: 90, unit: '%', months: [86, 87, 88, 89, 90, 91, 92, 93, 93, 94, 94, 95] },
            { id: nextUid('mv'), nama: 'Cakupan Investigasi Kontak Serumah TB (Klaster 4)', target: 90, unit: '%', months: [76, 80, 83, 85, 87, 89, 90, 91, 92, 93, 94, 95] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', capaianTarget: 'TW I: 87,0% (Target >= 90%)', penyebab: 'Pasien fase lanjutan cenderung lalai kontrol & pelacakan mangkir belum H+1', rtl: 'Audit kohort SITB bulanan, pelacakan mangkir OAT H+1 bersama bidan desa & penguatan kontrak PMO keluarga', evaluasi: 'Mencapai 90,0% pada TW II dan terus meningkat hingga 94,3% pada TW IV' }
        ],
        rekomendasiSop: '1. Revisi SOP Pemantauan Pengobatan TB SO dengan mekanisme pelacakan mangkir H+1 dan pengingat WA H-2 jadwal ambil OAT.'
    });

    // TAB 5: LINTAS KLASTER
    state.tabs.lintas.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'IGD & Kegawatdaruratan', pjSub: 'PJ IGD', layanan: 'Response time kegawatdaruratan <= 5 menit', cap: '91%', target: '100%', sop: 'SOP Triase & Response Time Kegawatdaruratan IGD' },
        { id: nextUid('il'), sub: 'Rawat Inap & Persalinan', pjSub: 'PJ Rawat Inap', layanan: 'Asesmen awal medis & keperawatan <= 24 jam', cap: '93%', target: '100%', sop: 'SOP Asesmen Awal Pasien Rawat Inap <= 24 Jam' },
        { id: nextUid('il'), sub: 'Farmasi, Lab & Rekam Medis', pjSub: 'PJ Farmasi/Lab/RM', layanan: 'Kelengkapan RME <= 24 jam & waktu tunggu obat <= 15 mnt', cap: '78%', target: '>= 95%', sop: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam' }
    ];
    _populateAccreditationTeamPreset('lintas', {
        pj: 'PJ Mutu Lintas Klaster (IGD/Ranap/Farmasi/Lab)',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[4], judul: 'Kelengkapan Pengisian Rekam Medis Elektronik (RME) <= 24 Jam', dimensi: 'Terintegrasi', tujuan: 'Menjamin kesinambungan asuhan & mutu klaim/hukum', do: 'Persentase RME yang terisi lengkap SOAP, kode ICD-10, terapi, edukasi & TTE maksimal 24 jam', num: 'RME lengkap <= 24 jam', den: 'Total sampel RME bulanan', target: '>= 95%', frek: 'Bulanan / Audit RME', pj: 'PJ Lintas Klaster & SIK' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kelengkapan Pengisian RME <= 24 Jam (Selaras IMPP)', target: 95, unit: '%', months: [78, 81, 84, 87, 90, 92, 94, 95, 96, 96.5, 97, 97.5] },
            { id: nextUid('mv'), nama: 'Response Time Pelayanan IGD <= 5 Menit', target: 100, unit: '%', months: [91, 94, 95, 97, 98, 99, 100, 100, 100, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–III', indikator: 'Kelengkapan Pengisian RME <= 24 Jam', capaianTarget: 'TW I: 81,0% (Target >= 95%)', penyebab: 'Kolom edukasi & ICD-10 belum divalidasi wajib isi pada sistem RME saat jam ramai', rtl: 'Aktivasi validasi wajib isi (mandatory field) RME, daftar cepat 50 kode ICD-10 & review harian 30 sampel', evaluasi: 'Meningkat ke 89,7% (TW II) dan mencapai 95,0% (TW III) hingga 97,0% (TW IV)' }
        ],
        rekomendasiSop: '1. Revisi SOP Pengisian Kelengkapan RME <= 24 Jam dengan ketentuan mandatory field dan audit harian 30 sampel sebelum tutup layanan.'
    });
}

// ==========================================================================
// 2. PRESET TAB 6 (PPI: INM 1 & 2 + 3 ICRA) & TAB 7 (KP: INM 3 + 7 STD/6 SKP/IKP)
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
        { id: nextUid('ip'), risiko: 'Phlebitis pada pemasangan infus Rawat Inap/IGD', p: 3, d: 3, s: 2, skor: '', mit: 'Kepatuhan 100% bundles infus & stiker tanggal pasang <= 72 jam' }
    ];
    d6.specs.icra_kon = [
        { id: nextUid('ik'), proyek: 'Renovasi Plafon & Dinding Ruang KIA/Imunisasi', tipe: 'C', grp: 'Sedang', kelas: '', mit: 'Partisi kedap debu, vakum HEPA, alih layanan sementara & pembersihan basah' },
        { id: nextUid('ik'), proyek: 'Perbaikan Lantai & Saluran Air Ruang IGD/Tindakan', tipe: 'C', grp: 'Tinggi', kelas: '', mit: 'Isolasi penuh area kerja, kontrol lalu lintas pekerja & disinfeksi terminal' }
    ];
    d6.specs.icra_out = [
        { id: nextUid('io'), risiko: 'Potensi Outbreak / KLB Diare Akut Pasca Musim Hujan', p: 4, d: 4, s: 2, skor: '', mit: 'Kewaspadaan kontak, stok oralit/cairan, klorin 0,5% & PE 1x24 jam' }
    ];
    ['icra_prg', 'icra_kon', 'icra_out'].forEach(function (k) { applySpecSchemaCalc(k, d6.specs[k]); });

    _populateAccreditationTeamPreset('ppi', {
        pj: 'Koordinator / Tim PPI',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'INM 1: Kepatuhan Kebersihan Tangan (5 Momen WHO)', dimensi: 'Keselamatan', tujuan: 'Mencegah transmisi infeksi HAIs', do: 'Kepatuhan petugas melakukan kebersihan tangan 5 Momen WHO pada minimal 200 peluang observasi/bulan', num: 'Peluang patuh handrub/handwash', den: '200 peluang/bulan', target: '>= 85%', frek: 'Bulanan / Audit PPI', pj: 'Koordinator PPI' },
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', dimensi: 'Keselamatan', tujuan: 'Melindungi petugas & pasien dari pajanan', do: 'Persentase petugas memakai APD lengkap sesuai indikasi tindakan klinis', num: 'Petugas patuh APD', den: 'Total peluang observasi', target: '100%', frek: 'Bulanan / Audit PPI', pj: 'Koordinator PPI' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM1', nama: 'INM 1: Kepatuhan Kebersihan Tangan (5 Momen WHO)', target: 85, unit: '%', months: [78, 80, 82, 85, 86, 87, 88, 89, 90, 91, 92, 93] },
            { id: nextUid('mv'), inmCode: 'INM2', nama: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', target: 100, unit: '%', months: [94, 95, 96, 98, 99, 100, 100, 100, 100, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–II', indikator: 'INM 1: Kepatuhan Kebersihan Tangan (5 Momen WHO)', capaianTarget: 'TW I: 80,0% (Target >= 85%)', penyebab: 'Belum ada umpan balik skor bulanan ke unit, poster 5 Momen pudar & beberapa handrub > 1 m dari meja periksa', rtl: 'Publikasi papan skor PPI bulanan per ruang, pemasangan 28 poster 5 Momen kontras & penataan bracket handrub <= 1 m', evaluasi: 'Meningkat menjadi 86,0% pada TW II (melampaui target >= 85%) dan stabil 92,0% di TW IV' },
            { periode: 'TW I–III', indikator: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', capaianTarget: 'TW I: 95,0% (Target 100%)', penyebab: 'Ketersediaan ukuran APD di ruang tindakan shift sore belum dicek saat operan', rtl: 'Penambahan ceklis stok APD saat operan shift & simulasi praktik APD di Lokmin', evaluasi: 'Mencapai 100% stabil sejak bulan Juni hingga akhir tahun (TW III–IV: 100%)' }
        ],
        rekomendasiSop: '1. Revisi SOP Kebersihan Tangan 5 Momen WHO dengan kewajiban penempatan dispenser handrub pada titik point of care (<= 1 meter) dan publikasi papan skor bulanan.\n2. Pertahankan surveilans aktif HAIs dan kesiapsiagaan paket isolasi KLB.'
    });

    // TAB 7: TIM KESELAMATAN PASIEN (INM 3 IDENTIFIKASI PASIEN)
    var d7 = state.tabs.kp;
    d7.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM3', judul: 'Kepatuhan Identifikasi Pasien (SKP 1)', target: '100%', cap: '92,0%', sop: 'SOP Identifikasi Pasien Menggunakan 2 Identitas Aktif', ket: 'INM Melekat Tim KP (PMK 30/2022)' }
    ];
    d7.specs.kp_std = [
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 1–2: Hak Pasien & Edukasi Pasien/Keluarga', st: 'Terlaksana', bukti: 'Informed consent & lembar edukasi RME', rtl: 'Audit kelengkapan edukasi triwulanan' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 3–4: Kesinambungan Layanan & Peningkatan Kinerja', st: 'Terlaksana', bukti: 'Form transfer SBAR & laporan 6 SKP', rtl: 'Verifikasi hand-over SBAR tiap shift' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 5–7: Peran Kepemimpinan, Diklat Staf & Komunikasi KP', st: 'Terlaksana', bukti: 'SK Tim KP, sosialisasi just culture & Lokmin', rtl: 'Pertahankan pembelajaran IKP anonim bulanan' },
        { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 1–7: Budaya KP, Kepemimpinan, ManRisk, Pelaporan IKP & RCA', st: 'Terlaksana', bukti: 'SOP IKP 2x24 jam, register IKP & Survei Budaya KP', rtl: 'Evaluasi Survei Budaya KP tahunan' }
    ];
    d7.specs.kp_skp = [
        { id: nextUid('sk'), skp: SKP_BAKU[0], ind: 'Kepatuhan 2 identitas aktif (Nama & Tgl Lahir)', target: '100', cap: '92', sop: 'SOP Identifikasi Pasien 2 Identitas Aktif', rtl: 'Audit mingguan & stiker pengingat meja' },
        { id: nextUid('sk'), skp: SKP_BAKU[1], ind: 'Kepatuhan SBAR & TBaK nilai kritis', target: '100', cap: '91', sop: 'SOP Komunikasi Efektif SBAR & TBaK', rtl: 'Stempel TBaK & simulasi SBAR IGD/Ranap' },
        { id: nextUid('sk'), skp: SKP_BAKU[2], ind: 'Pelabelan 100% obat LASA & High Alert', target: '100', cap: '96', sop: 'SOP Pengelolaan Obat LASA & High Alert', rtl: 'Rak terpisah, Tall Man Lettering & double check' },
        { id: nextUid('sk'), skp: SKP_BAKU[3], ind: 'Checklist time-out bedah minor / cabut gigi', target: '100', cap: '98', sop: 'SOP Keselamatan Bedah Minor & Gigi', rtl: 'Verifikasi time-out sebelum tindakan' },
        { id: nextUid('sk'), skp: SKP_BAKU[4], ind: 'Kepatuhan kebersihan tangan 5 Momen WHO', target: '85', cap: '78', sop: 'SOP Kebersihan Tangan 5 Momen WHO', rtl: 'Sinergi GERTAK-5M bersama Tim PPI' },
        { id: nextUid('sk'), skp: SKP_BAKU[5], ind: 'Asesmen risiko jatuh (Get Up & Go)', target: '100', cap: '89', sop: 'SOP Pencegahan & Asesmen Risiko Pasien Jatuh', rtl: 'Pita kuning, handrail & karpet anti-slip' }
    ];
    d7.specs.kp_ikp = [
        { id: nextUid('ik'), tgl: '2026-03-14', unit: 'Farmasi', jns: 'KNC', uraian: 'Hampir tertukar obat nama mirip (LASA), terdeteksi saat double check', p: 3, d: 2, grd: '', rtl: 'Investigasi sederhana, pisahkan rak & label Tall Man Lettering' },
        { id: nextUid('ik'), tgl: '2026-06-22', unit: 'Poli Lansia', jns: 'KPCS', uraian: 'Lantai koridor licin saat hujan berpotensi pasien lansia jatuh', p: 4, d: 2, grd: '', rtl: 'Pasang karpet anti-slip & rambu lantai basah' },
        { id: nextUid('ik'), tgl: '2026-10-05', unit: 'Rawat Inap', jns: 'KTD', uraian: 'Pasien lansia terpeleset ringan di kamar mandi tanpa cedera berat', p: 2, d: 4, grd: '', rtl: 'RCA <= 45 hari, pasang handrail kamar mandi & asesmen ulang jatuh' }
    ];
    applySpecSchemaCalc('kp_ikp', d7.specs.kp_ikp);
    d7.specs.kp_bud = [
        { id: nextUid('kb'), dim: 'Kerja Sama dalam Unit Layanan', pos: '88', target: '80', rtl: 'Pertahankan kolaborasi lintas klaster' },
        { id: nextUid('kb'), dim: 'Umpan Balik & Komunikasi Insiden', pos: '84', target: '80', rtl: 'Bahas pembelajaran IKP anonim di Lokmin' },
        { id: nextUid('kb'), dim: 'Respon Tidak Menyalahkan (Non-Punitive)', pos: '81', target: '80', rtl: 'Naik dari 68% berkat deklarasi just culture' },
        { id: nextUid('kb'), dim: 'Dukungan Manajemen untuk KP', pos: '87', target: '80', rtl: 'Prioritaskan sarana pencegahan jatuh & LASA' }
    ];
    _populateAccreditationTeamPreset('kp', {
        pj: 'Koordinator Keselamatan Pasien',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[4], judul: 'INM 3: Kepatuhan Identifikasi Pasien (SKP 1)', dimensi: 'Keselamatan', tujuan: 'Mencegah salah pasien pada obat, sampel & tindakan', do: 'Verifikasi minimal 2 identitas aktif (Nama Lengkap & Tanggal Lahir) sebelum layanan klinis', num: 'Prosedur teridentifikasi benar', den: 'Total prosedur diamati', target: '100%', frek: 'Bulanan / Audit SKP 1', pj: 'Koordinator KP' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM3', nama: 'INM 3: Kepatuhan Identifikasi Pasien (SKP 1)', target: 100, unit: '%', months: [92, 94, 96, 97, 98, 99, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6)', target: 100, unit: '%', months: [88, 90, 91, 93, 95, 96, 97, 98, 98, 99, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–III', indikator: 'INM 3: Kepatuhan Identifikasi Pasien (SKP 1)', capaianTarget: 'TW I: 94,0% (Target 100%)', penyebab: 'Saat jam sibuk petugas kadang hanya menyebut nama tanpa konfirmasi tanggal lahir', rtl: 'Pemasangan stiker pengingat 2 identitas di meja tindakan/farmasi/lab & audit mingguan SKP 1', evaluasi: 'Meningkat menjadi 98,0% (TW II) dan mencapai 100% stabil di TW III–IV' },
            { periode: 'TW I–II', indikator: 'Asesmen Risiko Jatuh (SKP 6) & Budaya KP Non-Punitive', capaianTarget: 'TW I SKP 6: 89,7% (Target 100%)', penyebab: 'Skrining Get Up & Go belum dilakukan sejak pintu pendaftaran & staf ragu melapor KNC', rtl: 'Skrining wajib Get Up & Go + pita kuning di loket, pemasangan handrail/anti-slip & deklarasi just culture', evaluasi: 'SKP 6 mencapai 99,7% pada TW IV dan skor Budaya KP non-punitive naik menjadi 81%' }
        ],
        rekomendasiSop: '1. Revisi SOP Identifikasi Pasien 2 Identitas Aktif dan SOP Pencegahan Pasien Jatuh (wajib skrining Get Up & Go + pita kuning di pendaftaran).\n2. Melaksanakan Survei Budaya Keselamatan Pasien secara rutin 1 kali setahun.'
    });
}

// ==========================================================================
// 3. PRESET TAB 8 (MFK), TAB 9 (K3), TAB 10 (MANRISK), TAB 11 (SKM: INM 6)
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
    _populateAccreditationTeamPreset('mfk', {
        pj: 'Koordinator MFK Puskesmas',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Kepatuhan Inspeksi 7 Program MFK, APAR & Kalibrasi Alkes', dimensi: 'Keselamatan', tujuan: 'Menjamin keamanan fisik fasilitas & keandalan alkes', do: 'Persentase unit APAR, genset, IPAL, TPS B3 & alkes wajib uji yang terinspeksi/terkalibrasi laik pakai', num: 'Unit laik & terkalibrasi', den: 'Total unit wajib uji', target: '100%', frek: 'Bulanan / Register MFK', pj: 'Koordinator MFK' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Kepatuhan Inspeksi 7 Program MFK & Kalibrasi Alkes', target: 100, unit: '%', months: [84, 86, 88, 91, 93, 95, 96, 97, 98, 99, 100, 100] }],
        pdsaList: [
            { periode: 'TW I–III', indikator: 'Kepatuhan Inspeksi MFK, Spill Kit B3 & Kalibrasi Alkes', capaianTarget: 'TW I: 86,0% (Target 100%)', penyebab: 'Kartu kendali APAR/genset belum terpasang merata, isi spill kit kurang lengkap & jadwal kalibrasi BPFK belum terpetakan', rtl: 'Pemasangan kartu kendali bulanan 7 program MFK, pemenuhan 4 paket spill kit B3, latihan Kode Merah 55 pegawai & kalibrasi alkes via BLUD', evaluasi: 'Meningkat ke 93,0% (TW II), 97,0% (TW III), dan mencapai 100% laik pakai di TW IV' }
        ],
        rekomendasiSop: '1. Revisi SOP Inspeksi Keselamatan Fasilitas & Pemeliharaan Alkes dengan kartu kendali wajib pekan pertama setiap bulan.'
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
    _populateAccreditationTeamPreset('k3', {
        pj: 'Koordinator K3 Puskesmas',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Kepatuhan Pengendalian Risiko HRA & 11 Indikator K3 Fasyankes', dimensi: 'Keselamatan', tujuan: 'Melindungi keselamatan & kesehatan kerja 55 pegawai', do: 'Persentase pemenuhan 11 indikator K3 Fasyankes dan pengendalian 5 kategori bahaya HRA tanpa insiden NSI/KAK/PAK', num: 'Indikator K3 terpenuhi', den: '11 Indikator K3 Fasyankes', target: '100%', frek: 'Bulanan / Register K3', pj: 'Koordinator K3' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Kepatuhan Pengendalian HRA & 11 Indikator K3 Fasyankes', target: 100, unit: '%', months: [82, 85, 87, 90, 92, 94, 95, 96, 97, 98, 99, 100] }],
        pdsaList: [
            { periode: 'TW I–III', indikator: 'Kelengkapan MSDS B3, Ergonomi & MCU/Kebugaran Pegawai', capaianTarget: 'TW I: 84,7% (Target 100%)', penyebab: 'Lembar MSDS reagen baru belum tercetak, belum ada peregangan rutin & MCU pegawai belum terjadwal kolektif', rtl: 'Penyusunan map MSDS mutakhir di Lab/Farmasi/TPS B3, peregangan pukul 10.00/14.00, lampu LED >= 300 lux & MCU/Rockport berkala', evaluasi: 'Meningkat ke 92,0% (TW II) dan mencapai 100% pemenuhan 11 indikator K3 di TW IV dengan 0 insiden NSI/KAK/PAK' }
        ],
        rekomendasiSop: '1. Revisi SOP Pengelolaan B3/MSDS dan Pemeriksaan Kesehatan Berkala Karyawan agar terintegrasi dengan jadwal tahunan Lab Internal.'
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
    _populateAccreditationTeamPreset('manrisk', {
        pj: 'Koordinator Manajemen Risiko',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Realisasi Mitigasi Profil Risiko Tinggi/Ekstrem & Penurunan RPN FMEA', dimensi: 'Keselamatan', tujuan: 'Mengendalikan risiko proaktif & reaktif lintas klaster ILP', do: 'Persentase rencana mitigasi risiko derajat Tinggi/Ekstrem dan redesain FMEA yang terlaksana tepat waktu', num: 'Rencana mitigasi terlaksana', den: 'Total risiko Tinggi/Ekstrem & FMEA', target: '100%', frek: 'Bulanan / Register ManRisk', pj: 'Koordinator ManRisk' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Realisasi Mitigasi Profil Risiko & Pemantauan FMEA', target: 100, unit: '%', months: [76, 80, 84, 88, 90, 92, 94, 96, 98, 99, 100, 100] }],
        pdsaList: [
            { periode: 'TW I–III', indikator: 'Mitigasi Risiko Jaringan RME, Cold Chain & Obat LASA', capaianTarget: 'TW I: 80,0% (Target 100%)', penyebab: 'Belum tersedia modem cadangan 4G RME, alarm suhu digital cold chain & review triwulanan status mitigasi', rtl: 'Pengadaan modem backup 4G RME, pemasangan alarm suhu digital cold chain, pemisahan rak LASA & review mitigasi tiap triwulan di Lokmin', evaluasi: 'Seluruh 5 risiko prioritas turun ke level Rendah dan skor RPN FMEA turun > 85% pada TW IV' }
        ],
        rekomendasiSop: '1. Revisi SOP Penanganan Gangguan RME (peralihan form manual & modem backup) serta SOP Pemantauan Suhu Cold Chain Vaksin hari libur.'
    });

    // TAB 11: TIM SKM & PENGADUAN (INM 6 KEPUASAN MASYARAKAT)
    var d11 = state.tabs.skm;
    d11.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM6', judul: 'Kepuasan Pasien / Masyarakat (SKM)', target: '>= 76,61', cap: '81,20', sop: 'SOP Pelaksanaan Survei Kepuasan Masyarakat (SKM) 9 Unsur', ket: 'INM Melekat Tim SKM (PMK 30/2022)' }
    ];
    var nrrs = [3.48, 3.36, 3.22, 3.68, 3.44, 3.52, 3.56, 3.40, 3.32];
    var rtls = ['Pertahankan papan informasi syarat layanan', 'Sederhanakan alur loket berbasis 5 Klaster ILP', 'Percepat antrean RME & jalur obat racikan', 'Jaga transparansi tarif Perda & gratis JKN', 'Pertahankan kesesuaian paket layanan ILP', 'Lanjutkan pelatihan klinis berkala pegawai', 'Pertahankan budaya 5S', 'Pasang QR SKM & kanal WA aduan di 14 ruang', 'Tambah kursi prioritas lansia/ibu hamil'];
    d11.specs.skm_9 = SKM_BAKU.map(function (u, i) { return { id: nextUid('sk'), kd: u[0], uns: u[1], nrr: nrrs[i], ter: '', ikm: '', mutu: '', rtl: rtls[i] }; });
    applySpecSchemaCalc('skm_9', d11.specs.skm_9);
    d11.specs.keluhan = [
        { id: nextUid('kl'), tgl: '2026-02-12', knl: 'Kotak Saran', unit: 'Loket & Poli', isi: 'Antrean pendaftaran Senin pagi cukup lama pukul 08.30–10.00 WIB', grd: 'Hijau (7 hr)', tl: 'Tambahan 1 petugas loket jam puncak & antrean prioritas', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2026-05-19', knl: 'WhatsApp Resmi', unit: 'Farmasi', isi: 'Waktu tunggu obat racikan anak mencapai 35 menit', grd: 'Kuning (3 hr)', tl: 'Pemisahan jalur racikan vs non-racikan & estimasi waktu', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2026-08-04', knl: 'Tatap Muka / CS', unit: 'IGD', isi: 'Keluarga pasien mengharapkan penjelasan alur rujukan lebih rinci', grd: 'Merah (1x24 jam)', tl: 'Klarifikasi langsung < 24 jam & penguatan komunikasi SBAR', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2026-10-21', knl: 'SP4N-LAPOR', unit: 'Sarpras', isi: 'Kursi tunggu prioritas lansia terbatas saat kunjungan ramai', grd: 'Hijau (7 hr)', tl: 'Penambahan 2 deret kursi prioritas lansia/ibu hamil', st: 'Selesai' }
    ];
    _populateAccreditationTeamPreset('skm', {
        pj: 'PJ Survei SKM & Pengaduan',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'INM 6: Indeks Kepuasan Masyarakat — SKM 9 Unsur (PermenPANRB 14/2017)', dimensi: 'Berorientasi Pasien', tujuan: 'Mengukur kepuasan masyarakat & merespon pengaduan tepat SLA', do: 'Nilai konversi IKM 9 unsur pelayanan skala 0–100 (standar nasional >= 76,61; target peningkatan mutu >= 85)', num: 'Total nilai tertimbang × 25', den: 'Skala 100', target: '>= 76,61', frek: 'Bulanan / Semesteran SKM', pj: 'PJ Survei SKM' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM6', nama: 'INM 6: Nilai Indeks Kepuasan Masyarakat (SKM 9 Unsur)', target: 76.61, unit: '', months: [81.2, 81.8, 82.4, 83.0, 83.8, 84.5, 85.2, 86.0, 86.8, 87.4, 88.0, 88.4] },
            { id: nextUid('mv'), nama: 'Ketepatan Penyelesaian Pengaduan Sesuai SLA Grading Warna', target: 100, unit: '%', months: [95, 96, 98, 100, 100, 100, 100, 100, 100, 100, 100, 100] }
        ],
        pdsaList: [
            { periode: 'TW I–III', indikator: 'Peningkatan Unsur Waktu Layanan (U3) & Sarpras Tunggu (U9) SKM', capaianTarget: 'TW I IKM: 81,8 (Standar >= 76,61)', penyebab: 'Antrean Senin pagi padat, jalur obat racikan tercampur & kursi tunggu lansia terbatas', rtl: 'Aktivasi loket prioritas lansia/ibu hamil, pemisahan jalur obat racikan, 14 standing QR SKM & penambahan 2 deret kursi tunggu', evaluasi: 'IKM meningkat konsisten dari 81,8 (TW I) menjadi 87,9 (TW IV — Kategori Mutu A Sangat Baik)' }
        ],
        rekomendasiSop: '1. Revisi SOP Penanganan Pengaduan & Survei SKM dengan pemanfaatan QR Code di seluruh meja layanan dan SLA grading warna (Hijau/Kuning/Merah).'
    });
}

// ==========================================================================
// 4. PRESET TAB 13 (INDUK KETUA MUTU: IMPP + 6 INM) & TAB 12 (AUDIT SOP)
// ==========================================================================

function _loadPresetIndukAndAudit() {
    var yr = state.cfg.tahun || '2027';
    var ind = state.induk;
    ind.judul = 'LAPORAN INDUK PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS';
    ind.subjudul = 'Konsolidasi 12 Tim Mutu, Penetapan & Monev IMPP serta Rekap Kumulatif 6 INM Nasional';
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
            tujuan: 'Menjamin kesinambungan asuhan klinis, mutu klaim JKN & perlindungan hukum lintas klaster',
            do: 'Pengisian lengkap identitas, SOAP, kode diagnosis ICD-10, terapi, edukasi & tanda tangan elektronik <= 24 jam',
            num: 'Jumlah RME terisi lengkap <= 24 jam', den: 'Total RME disampel per bulan', target: '>= 95%', frek: 'Bulanan / Audit RME', pj: 'Ketua Tim Mutu & PJ Lintas Klaster'
        }
    ];
    ind.imppMonthly = [
        { id: nextUid('mv'), nama: 'IMPP: Kelengkapan Pengisian RME <= 24 Jam', target: 95, unit: '%', months: [78, 81, 84, 87, 90, 92, 94, 95, 96, 96.5, 97, 97.5] }
    ];

    ind.analisisIlp = 'Konsolidasi kinerja 12 Tim Mutu (5 Tim Mutu Klaster ILP, PPI, KP, MFK, K3, ManRisk, SKM, dan Audit Internal) berjalan berkesinambungan mulai Triwulan I hingga Triwulan IV. Seluruh instrumen mandatori akreditasi terpenuhi dan permasalahan capaian pada triwulan awal berhasil dikendalikan melalui tindak lanjut PDSA pada masing-masing tim.';
    ind.evaluasiPeriode = 'Pemantauan berjenjang dari laporan bulanan ke triwulanan memperlihatkan tren peningkatan konsisten pada 6 Indikator Nasional Mutu (INM), Indikator Mutu Prioritas Puskesmas (IMPP), serta indikator IMPEL 5 Klaster ILP hingga seluruh target terpenuhi pada akhir periode.';
    ind.rekomendasiRtm = '1. Pertahankan publikasi terbuka Papan Skor Mutu bulanan untuk 6 INM, IMPP, dan capaian 5 Klaster ILP.\n2. Lanjutkan Audit Internal berbasis kepatuhan prosedur/SOP terhadap seluruh indikator wajib (INM, IMPP, PPI) serta indikator ber-gap periode sebelumnya.\n3. Prioritaskan dukungan anggaran BLUD/BOK tahun berikutnya untuk kalibrasi alkes MFK, sarana K3, buffer stock handrub, dan penguatan RME.';
    ind.penutup = 'Demikian Laporan Induk Program Mutu, Keselamatan Pasien & Audit Internal ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari') + ' Tahun ' + yr + ' ini disusun sebagai bahan pertanggungjawaban resmi pada Rapat Tinjauan Manajemen (RTM), pelaporan Dinas Kesehatan, dan bukti akreditasi paripurna.';
    ind.lampirans = buildTeamInstrumentLampirans('induk', yr);

    // TAB 12: TIM AUDIT INTERNAL & RTM (BERBASIS INDIKATOR MUTU & KEPATUHAN SOP)
    var d12 = state.tabs.audit;
    d12.specs.aud_rnc = buildAutoAuditPlanFromTabs().slice(0, 10);
    d12.specs.aud_til = [
        { id: nextUid('at'), unit: 'Tim KP / IGD & Farmasi (INM 3)', sop: 'SOP Identifikasi Pasien 2 Identitas Aktif', krt: 'Petugas menanyakan Nama Lengkap dan Tanggal Lahir secara aktif sebelum tindakan/obat', mtd: 'Observasi Langsung', patuh: '18/20 (90%)', fkt: '2 kasus jam sibuk IGD hanya menyebut nama tanpa konfirmasi tanggal lahir', st: 'Tidak Sesuai' },
        { id: nextUid('at'), unit: 'Lintas Klaster (IMPP)', sop: 'SOP Pengisian Kelengkapan RME <= 24 Jam', krt: 'Kolom SOAP, ICD-10, edukasi & TTE terisi lengkap maksimal 24 jam pasca kunjungan', mtd: 'Telusur RME', patuh: '24/30 (80%)', fkt: '6 berkas kunjungan Senin pagi belum mencantumkan catatan edukasi lengkap', st: 'Tidak Sesuai' },
        { id: nextUid('at'), unit: 'Tim PPI / 14 Ruang (INM 1)', sop: 'SOP Kebersihan Tangan 5 Momen WHO', krt: 'Petugas melakukan handrub/handwash pada Momen 1 (sebelum kontak) & Momen 5', mtd: 'Observasi Langsung', patuh: '176/200 (88%)', fkt: 'Kepatuhan melampaui standar >= 85%, seluruh dispenser handrub <= 1 meter', st: 'Sesuai' },
        { id: nextUid('at'), unit: 'Klaster 2 / KIA (INM 5)', sop: 'SOP Pelayanan ANC Terpadu 10T & K6', krt: 'Ibu hamil K1 mendapat pemeriksaan dokter/USG & lab terpadu sesuai 10T', mtd: 'Telusur RME', patuh: '19/20 (95%)', fkt: '1 ibu hamil pindahan belum melengkapi pemeriksaan Hb ulang trimester 3', st: 'Observasi' },
        { id: nextUid('at'), unit: 'Klaster 4 / Poli TB (INM 4)', sop: 'SOP Tata Laksana Pengobatan TB SO', krt: 'Pemantauan minum obat PMO & pemeriksaan dahak bulan ke-2 tercatat di SITB', mtd: 'Telusur RME', patuh: '10/10 (100%)', fkt: 'Seluruh kohort aktif memiliki PMO & jadwal dahak ulang terkendali', st: 'Sesuai' }
    ];
    d12.specs.aud_tem = [
        { id: nextUid('am'), unit: 'IGD / Tim KP (SOP Identifikasi Pasien)', tem: 'Kepatuhan verifikasi 2 identitas aktif baru 90% saat jam sibuk (2/20 tidak menanyakan tgl lahir)', kat: 'Mayor', akr: 'Petugas terburu-buru & belum ada stiker pengingat di meja tindakan', rek: 'Pasang stiker pengingat 2 identitas & supervisi mingguan kepatuhan SKP 1', rtl: 'Pemasangan stiker & audit ulang 20 sampel (Target <= 14 hari)', pj: 'Koordinator KP & PJ IGD', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Lintas Klaster (SOP Kelengkapan RME)', tem: 'Kelengkapan RME <= 24 jam baru 80% (6/30 berkas kurang kolom edukasi)', kat: 'Mayor', akr: 'Kolom edukasi RME belum bersifat wajib isi (mandatory) saat simpan', rek: 'Aktifkan validasi wajib isi RME & review 10 berkas harian sebelum tutup poli', rtl: 'Koordinasi SIK aktifkan mandatory field & audit ulang (Target <= 30 hari)', pj: 'PJ Lintas Klaster & SIK', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Klaster 2 (SOP ANC Terpadu 10T)', tem: '1 dari 20 ibu hamil pindahan belum melengkapi pemeriksaan Hb ulang trimester 3', kat: 'Minor', akr: 'Sinkronisasi kohort ibu hamil pindahan dari PMB belum tercatat cepat', rek: 'Terapkan ceklis 10T wajib pada meja KIA & pelacakan bidan desa', rtl: 'Kunjungan pelacakan & pemeriksaan Hb tuntas (Target <= 7 hari)', pj: 'Bidan Koordinator', ver: 'Closed (Tuntas)' }
    ];
    d12.specs.aud_rtm = [
        { id: nextUid('rm'), ag: 'Pembahasan Hasil Audit SOP Wajib (INM, IMPP, PPI) & Capaian TW I–II', anl: 'Ditemukan 2 temuan mayor pada prosedur SKP 1 dan RME <= 24 jam serta 1 minor ANC', kep: 'Wajibkan verifikasi penutupan LKS <= 30 hari & aktifkan mandatory field RME', pj: 'Ketua Tim Mutu & PJ Unit', tgt: 'Juni ' + yr, st: 'Selesai' },
        { id: nextUid('rm'), ag: 'Evaluasi Penutupan Temuan Audit, Laporan Rutin 12 Tim & Rekomendasi Mutu', anl: '100% temuan audit telah Closed; seluruh 6 INM & IMPP mencapai target', kep: 'Disetujui pembaruan SOP unit terkait & dukungan anggaran BLUD tahun berikutnya', pj: 'Kepala Puskesmas & Bendahara', tgt: 'Desember ' + yr, st: 'Selesai' }
    ];

    _populateAccreditationTeamPreset('audit', {
        pj: 'Ketua Tim Audit Internal',
        profilList: [
            { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Ketepatan Penyelesaian Tindak Lanjut Temuan Audit SOP <= 30 Hari', dimensi: 'Efektif', tujuan: 'Menjamin efektivitas perbaikan ketidaksesuaian prosedur', do: 'Persentase temuan audit internal (LKS) yang ditindaklanjuti dan diverifikasi Closed maksimal 30 hari kerja', num: 'Temuan Closed <= 30 hari', den: 'Total temuan audit internal', target: '>= 90%', frek: 'Semesteran / RTM', pj: 'Ketua Tim Audit Internal' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Ketepatan Penyelesaian RTL Temuan Audit SOP <= 30 Hari', target: 90, unit: '%', months: [80, 82, 85, 88, 90, 92, 94, 95, 96, 97, 98, 100] }],
        pdsaList: [
            { periode: 'TW II–IV', indikator: 'Ketepatan Penutupan LKS Audit SOP <= 30 Hari', capaianTarget: 'Siklus I: 85,0% (Target >= 90%)', penyebab: 'Sebagian auditee belum melampirkan bukti objektif (UDNF/foto) saat mengajukan verifikasi', rtl: 'Pendampingan pengisian LKS berbasis bukti objektif & pengingat H-7 batas waktu RTL', evaluasi: '100% temuan audit siklus I & II berstatus Closed tepat waktu sebelum pelaksanaan RTM' }
        ],
        rekomendasiSop: '1. Pertahankan perencanaan audit internal berbasis kinerja indikator mutu (Wajib: INM, IMPP, PPI + Prioritas: IMPEL/Risiko) dan daftar tilik langkah kritis SOP.'
    });
}

function loadFullMutuPresets() {
    _loadPreset5Klaster();
    _loadPresetPpiKp();
    _loadPresetMfkK3MrSkm();
    _loadPresetIndukAndAudit();
}

// Muat preset lengkap 13 Tab secara otomatis saat inisialisasi
loadFullMutuPresets();
