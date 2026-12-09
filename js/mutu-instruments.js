// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.1 by Anwar Hidayat
// FILE 2/8 JS: js/mutu-instruments.js
// Berisi: Bank Preset Laporan Rutin / Capaian Aktual Bab III per Tim
//         & Bank Lengkap Lampiran Instrumen Pengukuran Akreditasi (13 Tab)
//         mencakup INM, IMPP, IMPEL, PPI, KP, MFK, K3, ManRisk, SKM & Audit
// ==========================================================================

function buildMandatoryRoutineReports(tabId, yr) {
    yr = yr || (state && state.cfg && state.cfg.tahun) || '2027';

    if (tabId === 'klaster1') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: '[IMPEL] Ketatausahaan & Kepegawaian (Laporan <= Tgl 5)', tgt: '100%', tw1: '89%', tw2: '96%', tw3: '100%', tw4: '100%', ket: 'Kalender kendali H-3 & PJ cadangan menuntaskan keterlambatan.' },
                { id: nextUid('rk'), sub: '[IMPEL] Manajemen Keuangan BLUD (Kesesuaian SPJ & RPK)', tgt: '>= 95%', tw1: '92,7%', tw2: '96%', tw3: '97,7%', tw4: '99,3%', ket: 'Realisasi SPJ selaras RPK bulanan tanpa temuan mayor.' },
                { id: nextUid('rk'), sub: '[IMPEL] Manajemen Mutu & SIK (Dashboard ILP Bulanan)', tgt: '100%', tw1: '90%', tw2: '96%', tw3: '100%', tw4: '100%', ket: 'Template digital terstandar mempercepat kompilasi.' }
            ]
        };
    }

    if (tabId === 'klaster2') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: '[INM 5] Pelayanan ANC Ibu Hamil Sesuai Standar (10T & K6)', tgt: '100%', tw1: '94%', tw2: '99%', tw3: '100%', tw4: '100%', ket: 'Layanan satu pintu ANC Terpadu & sinkronisasi jejaring PMB.' },
                { id: nextUid('rk'), sub: '[IMPEL] Cakupan Imunisasi Dasar Lengkap (IDL) Balita', tgt: '>= 95%', tw1: '90%', tw2: '93,3%', tw3: '95,7%', tw4: '97,3%', ket: 'Sweeping imunisasi kejar & pengingat kader H-2 Posyandu.' },
                { id: nextUid('rk'), sub: '[IMPEL] Skrining Anemia & TTD Remaja Putri (UKS)', tgt: '>= 90%', tw1: '85%', tw2: '89%', tw3: '92%', tw4: '94%', ket: 'Koordinasi UKS sekolah mempercepat distribusi TTD.' }
            ]
        };
    }

    if (tabId === 'klaster3') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: '[IMPEL] Kontrol Rutin Hipertensi & DM Terkendali', tgt: '>= 85%', tw1: '76,3%', tw2: '83%', tw3: '87%', tw4: '90%', ket: 'Kartu kendali PTM berwarna, WA keluarga & Prolanis bulanan.' },
                { id: nextUid('rk'), sub: '[IMPEL] Skrining Kesehatan Lansia >= 60 Tahun (SKILAS)', tgt: '>= 90%', tw1: '84%', tw2: '88,3%', tw3: '91,7%', tw4: '94%', ket: 'Integrasi SKILAS di Posyandu ILP & kunjungan rumah.' },
                { id: nextUid('rk'), sub: '[IMPEL] Pelayanan ODGJ Berat Sesuai Standar', tgt: '100%', tw1: '96%', tw2: '98%', tw3: '100%', tw4: '100%', ket: 'Pemantauan minum obat berkala oleh perawat desa.' }
            ]
        };
    }

    if (tabId === 'klaster4') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: '[INM 4] Keberhasilan Pengobatan Pasien TB SO', tgt: '>= 90%', tw1: '88%', tw2: '90,3%', tw3: '92,3%', tw4: '94,3%', ket: 'Kontrak komitmen PMO & pelacakan mangkir OAT H+1.' },
                { id: nextUid('rk'), sub: '[IMPEL] Investigasi Kontak Serumah Pasien TB', tgt: '>= 90%', tw1: '81%', tw2: '88%', tw3: '92%', tw4: '94,3%', ket: 'Buffer pot dahak di Pustu & kolaborasi kader TB desa.' },
                { id: nextUid('rk'), sub: '[IMPEL] Ketepatan SKDR Mingguan & Inspeksi Kesling', tgt: '100%', tw1: '96%', tw2: '98%', tw3: '100%', tw4: '100%', ket: 'Alert SKDR ditindaklanjuti PE < 24 jam.' }
            ]
        };
    }

    if (tabId === 'lintas') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: '[IMPP] Kelengkapan Pengisian RME <= 24 Jam', tgt: '>= 95%', tw1: '84,3%', tw2: '93%', tw3: '96%', tw4: '97,5%', ket: 'Validasi wajib isi (mandatory field) & review 30 sampel/minggu.' },
                { id: nextUid('rk'), sub: '[IMPEL] Response Time Pelayanan IGD <= 5 Menit', tgt: '100%', tw1: '96%', tw2: '99,7%', tw3: '100%', tw4: '100%', ket: 'Triase cepat & tim cadangan jaga menghilangkan antrean kritis.' },
                { id: nextUid('rk'), sub: '[IMPEL] Waktu Tunggu Obat Non-Racikan <= 15 Mnt & Lab <= 60 Mnt', tgt: '>= 90%', tw1: '86%', tw2: '90%', tw3: '93%', tw4: '96%', ket: 'Pemisahan jalur racikan vs non-racikan mempercepat serah terima.' }
            ]
        };
    }

    if (tabId === 'ppi') {
        return {
            rutin_ppi_hais: [
                { id: nextUid('ph'), jns: 'Phlebitis (Infus Perifer)', den: '420 hari pasang infus', kasus: '2', rate: '0,48%', tgt: '< 1,5%', rtl: 'Pertahankan bundles infus & stiker tanggal pasang <= 72 jam.' },
                { id: nextUid('ph'), jns: 'Infeksi Daerah Operasi (IDO Bedah Minor)', den: '165 tindakan', kasus: '0', rate: '0,00%', tgt: '< 2,0%', rtl: 'Pertahankan teknik aseptik & sterilisasi autoclave terkalibrasi.' },
                { id: nextUid('ph'), jns: 'Infeksi Saluran Kemih (ISK Kateter)', den: '85 hari pasang kateter', kasus: '0', rate: '0,00%', tgt: '< 4,7%', rtl: 'Kepatuhan bundles kateter & evaluasi indikasi lepas dini.' }
            ],
            rutin_ppi_audit: [
                { id: nextUid('pa'), area: '[INM 1] Kebersihan Tangan (5 Momen WHO — 200 peluang/bln)', tw1: '82,0%', tw2: '86,0%', tw3: '89,0%', tw4: '91,7%', rtl: 'Publikasi papan skor bulanan & handrub point of care <= 1m.' },
                { id: nextUid('pa'), area: '[INM 2] Kepatuhan Penggunaan APD Sesuai Indikasi', tw1: '97,7%', tw2: '100%', tw3: '100%', tw4: '100%', rtl: 'Buffer stock APD lengkap & cek stok operan shift.' },
                { id: nextUid('pa'), area: 'Dekontaminasi, Sterilisasi Alkes & Pemilahan Limbah B3', tw1: '91,0%', tw2: '95,5%', tw3: '98,0%', tw4: '100%', rtl: 'Uji indikator kimia autoclave & garis batas 3/4 safety box.' },
                { id: nextUid('pa'), area: 'Kewaspadaan Transmisi Airborne (Poli TB & Triase Batuk)', tw1: '87,0%', tw2: '93,0%', tw3: '97,0%', tw4: '99,0%', rtl: 'Servis bulanan exhaust fan TB & skrining batuk pintu masuk.' }
            ],
            rutin_ppi_pajanan: [
                { id: nextUid('ppj'), tgl: 'TW I–IV ' + yr, unit: 'Seluruh 14 Ruang Layanan', jns: 'Tertusuk Jarum (NSI) / Percikan Cairan Tubuh', tind: '0 kasus pajanan; SOP alur bilas, lapor <= 2 jam & PPP terpasang di IGD/Lab/Gigi.', st: 'Nihil' }
            ],
            rutin_ppi_diklat: [
                { id: nextUid('pdk'), keg: 'Refresing Praktik 6 Langkah, 5 Momen & Bundles HAIs (Lokmin)', sas: 'Seluruh Pegawai (55 Org)', jml: '55 Org (4x/Thn)', jdw: 'Mar, Jun, Sep, Des ' + yr, hsl: '98% lulus simulasi praktik & orientasi pegawai baru tuntas.' },
                { id: nextUid('pdk'), keg: 'Edukasi Etika Batuk & Kebersihan Tangan Pasien/Pengunjung', sas: 'Pasien & Keluarga', jml: '1.450 Org', jdw: 'Mingguan di Ruang Tunggu', hsl: 'Pengunjung batuk patuh memakai masker di area triase.' }
            ],
            rutin_ppi_klb: [
                { id: nextUid('pkl'), per: 'TW I–IV ' + yr, kjd: 'Surveilans Aktif Diare, Campak & ISPA Berat (SKDR)', rsp: 'Tidak terjadi KLB di fasilitas; ruang isolasi sementara & APD N95 siaga 24 jam.', st: 'Nihil KLB' }
            ]
        };
    }

    if (tabId === 'kp') {
        var ikpRows = [
            { id: nextUid('ik'), tgl: yr + '-02-14', unit: 'Farmasi', jns: 'KNC', uraian: 'Hampir tertukar obat LASA saat antrean padat, terdeteksi pada double check', p: 3, d: 2, grd: '', rtl: 'Investigasi sederhana, pisahkan rak LASA & pasang label Tall Man Lettering' },
            { id: nextUid('ik'), tgl: yr + '-05-18', unit: 'Poli Lansia', jns: 'KPCS', uraian: 'Lantai koridor licin saat hujan berpotensi pasien lansia jatuh', p: 4, d: 2, grd: '', rtl: 'Pasang karpet anti-slip & rambu peringatan lantai basah' },
            { id: nextUid('ik'), tgl: yr + '-07-09', unit: 'Rawat Inap', jns: 'KTD', uraian: 'Pasien lansia terpeleset ringan di kamar mandi tanpa cedera berat', p: 2, d: 4, grd: '', rtl: 'RCA <= 45 hari, pasang handrail kamar mandi & skrining jatuh wajib di loket' }
        ];
        if (typeof applySpecSchemaCalc === 'function') applySpecSchemaCalc('rutin_kp_ikp', ikpRows);

        return {
            rutin_kp_std: [
                { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 1–2: Hak Pasien & Mendidik Pasien dan Keluarga', st: 'Terlaksana', bukti: 'Informed consent & catatan edukasi RME lengkap', rtl: 'Pertahankan audit kelengkapan edukasi triwulanan' },
                { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 3–4: Kesinambungan Layanan & Peningkatan Kinerja', st: 'Terlaksana', bukti: 'Form transfer SBAR & rekap capaian 6 SKP bulanan', rtl: 'Verifikasi hand-over SBAR tiap operan shift' },
                { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 5–7: Kepemimpinan, Diklat Staf & Komunikasi KP', st: 'Terlaksana', bukti: 'SK Tim KP, sosialisasi Lokmin & deklarasi just culture', rtl: 'Refresing IKP/SBAR bagi pegawai baru & rotasi' },
                { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 1–3: Budaya KP, Kepemimpinan & Integrasi ManRisk', st: 'Terlaksana', bukti: 'Survei Budaya KP & integrasi Profil Risiko lintas klaster', rtl: 'Pertahankan budaya non-punitive pelaporan insiden' },
                { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 4–7: Sistem Pelaporan IKP 2x24 Jam, Belajar & Cegah Cedera', st: 'Terlaksana', bukti: 'SOP IKP, investigasi sederhana (KNC/KPCS) & RCA (KTD)', rtl: 'Pembelajaran IKP anonim bulanan pada Lokmin' }
            ],
            rutin_kp_skp: [
                { id: nextUid('ksk'), skp: SKP_BAKU[0], tgt: '100%', tw1: '96,7%', tw2: '99,7%', tw3: '100%', tw4: '100%', ket: '[INM 3] Stabil 100% pasca pemasangan stiker 2 identitas & audit mingguan.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[1], tgt: '100%', tw1: '92,0%', tw2: '96,0%', tw3: '99,0%', tw4: '100%', ket: 'Stempel TBaK & SBAR diterapkan penuh pada pelaporan nilai kritis.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[2], tgt: '100%', tw1: '96,0%', tw2: '98,5%', tw3: '100%', tw4: '100%', ket: 'Rak LASA terpisah, Tall Man Lettering & double check aktif.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[3], tgt: '100%', tw1: '98,0%', tw2: '100%', tw3: '100%', tw4: '100%', ket: 'Checklist time-out bedah minor & cabut gigi patuh 100%.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[4], tgt: '>= 85%', tw1: '82,0%', tw2: '86,0%', tw3: '89,0%', tw4: '91,7%', ket: 'Sinergi pemantauan 5 Momen WHO bersama Tim PPI.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[5], tgt: '100%', tw1: '92,0%', tw2: '97,7%', tw3: '100%', tw4: '100%', ket: 'Skrining Get Up & Go, pita kuning, handrail & karpet anti-slip.' }
            ],
            rutin_kp_ikp: ikpRows,
            rutin_kp_edukasi: [
                { id: nextUid('ked'), topik: 'Hak & Kewajiban Pasien, Identifikasi Aktif & Pencegahan Jatuh', unit: 'Loket, Poli Lansia & Ranap', sas: 'Pasien & Keluarga', jml: '1.280 Org', ev: 'Pasien lansia/keluarga memahami penggunaan pita kuning & handrail.' },
                { id: nextUid('ked'), topik: 'Sosialisasi Budaya Just Culture & Alur Pelaporan IKP 2x24 Jam', unit: 'Seluruh Unit (Lokmin)', sas: '55 Pegawai', jml: '55 Org (2x/Thn)', ev: 'Kesadaran pelaporan KNC/KPCS meningkat tanpa rasa takut disalahkan.' }
            ],
            rutin_kp_budaya: [
                { id: nextUid('kbd'), dim: 'Kerja Sama dalam Unit Layanan', resp: '55 Pegawai', skor: '88%', tgt: '>= 80%', rtl: 'Pertahankan kolaborasi lintas klaster ILP.' },
                { id: nextUid('kbd'), dim: 'Umpan Balik & Komunikasi Mengenai Insiden', resp: '55 Pegawai', skor: '84%', tgt: '>= 80%', rtl: 'Lanjutkan pembelajaran IKP anonim bulanan.' },
                { id: nextUid('kbd'), dim: 'Respon Tidak Menyalahkan (Non-Punitive)', resp: '55 Pegawai', skor: '81%', tgt: '>= 80%', rtl: 'Meningkat +13% dari 68% berkat deklarasi just culture.' },
                { id: nextUid('kbd'), dim: 'Dukungan Manajemen untuk Keselamatan Pasien', resp: '55 Pegawai', skor: '87%', tgt: '>= 80%', rtl: 'Pertahankan dukungan anggaran sarana SKP.' }
            ]
        };
    }

    if (tabId === 'mfk') {
        return {
            rutin_mfk_inspeksi: [
                { id: nextUid('mfi'), per: 'TW I ' + yr, area: 'Gedung Utama, IGD, Farmasi & IPAL', tem: '2 APAR mendekati masa servis; 1 lampu darurat koridor redup', tl: 'Servis isi ulang APAR & ganti lampu darurat LED', st: 'Aman/Laik' },
                { id: nextUid('mfi'), per: 'TW II ' + yr, area: 'Ruang Genset, TPS B3, Lab & KIA', tem: 'Isi spill kit TPS B3 kurang plastik kuning tebal', tl: 'Kelengkapan 4 paket spill kit B3 dipenuhi via BLUD', st: 'Aman/Laik' },
                { id: nextUid('mfi'), per: 'TW III ' + yr, area: 'Seluruh 14 Ruang & Jalur Evakuasi', tem: 'Rambu titik kumpul luar ruangan mulai pudar', tl: 'Penggantian papan rambu titik kumpul reflektif', st: 'Aman/Laik' },
                { id: nextUid('mfi'), per: 'TW IV ' + yr, area: 'Seluruh Fasilitas & Utilitas Air/Listrik', tem: 'Seluruh utilitas, APAR, genset & IPAL berfungsi baik', tl: 'Pertahankan kartu kendali bulanan & jadwal kalibrasi tahun depan', st: 'Aman/Laik' }
            ],
            rutin_mfk_7ind: [
                { id: nextUid('mf7'), ind: '1. Keselamatan & Keamanan Fasilitas (Inspeksi Fisik & Akses)', tgt: '100%', tw1: '90%', tw2: '95%', tw3: '98%', tw4: '100%', ket: 'Kartu kendali inspeksi bulanan berjalan penuh.' },
                { id: nextUid('mf7'), ind: '2. Pengelolaan B3 & Limbah B3 (Manifest, TPS B3, IPAL & Spill Kit)', tgt: '100%', tw1: '88%', tw2: '95%', tw3: '100%', tw4: '100%', ket: 'Manifest pengangkut berizin & uji efluen IPAL memenuhi baku mutu.' },
                { id: nextUid('mf7'), ind: '3. Penanggulangan Bencana (HVA, Disaster Plan & Jalur Evakuasi)', tgt: '100%', tw1: '85%', tw2: '92%', tw3: '96%', tw4: '100%', ket: 'Simulasi evakuasi gempa & titik kumpul terlaksana.' },
                { id: nextUid('mf7'), ind: '4. Proteksi Kebakaran (Inspeksi APAR Bulanan & Simulasi Kode Merah)', tgt: '100%', tw1: '86%', tw2: '94%', tw3: '98%', tw4: '100%', ket: '12 unit APAR laik pakai & 55 pegawai latihan Kode Merah.' },
                { id: nextUid('mf7'), ind: '5. Peralatan Medis (Kalibrasi, Pemeliharaan Preventif & ASPAK)', tgt: '100%', tw1: '85%', tw2: '93,3%', tw3: '99,3%', tw4: '100%', ket: 'Kalibrasi BPFK & pembaruan data ASPAK tuntas.' },
                { id: nextUid('mf7'), ind: '6. Sistem Utilitas (Listrik PLN/Genset, Air Bersih, Gas Medis & UPS)', tgt: '100%', tw1: '92%', tw2: '96%', tw3: '98%', tw4: '100%', ket: 'Uji genset mingguan & cadangan BBM 48 jam terjaga.' },
                { id: nextUid('mf7'), ind: '7. Pendidikan & Pelatihan MFK Pegawai (Kode Merah/Evakuasi/B3)', tgt: '100%', tw1: '75%', tw2: '88%', tw3: '95%', tw4: '100%', ket: 'Seluruh 55 pegawai tersosialisasi peran tim tanggap darurat.' }
            ]
        };
    }

    if (tabId === 'k3') {
        return {
            rutin_k3_inspeksi: [
                { id: nextUid('k3i'), per: 'TW I–II ' + yr, unit: 'Lab, Farmasi, Poli Gigi & Genset', tem: '3 reagen baru belum ada MSDS tercetak; pencahayaan ruang arsip < 300 lux', tl: 'Lengkapi map MSDS B3 & ganti lampu LED >= 300 lux', st: 'Memenuhi' },
                { id: nextUid('k3i'), per: 'TW III–IV ' + yr, unit: '14 Ruang Layanan & Loket RME', tem: 'Seluruh rambu K3, MSDS, ergonomi & APD memenuhi standar', tl: 'Pertahankan inspeksi checklist 5 bahaya per triwulan', st: 'Memenuhi' }
            ],
            rutin_k3_sehat: [
                { id: nextUid('k3s'), keg: 'Pemeriksaan Kesehatan Berkala (MCU Internal: TD, GDS, Kolesterol, BMI)', sas: '55 Pegawai', cap: '53/55 (96,4%)', hsl: '6 pegawai terdeteksi faktor risiko PTM — ditindaklanjuti konseling gizi & kontrol.' },
                { id: nextUid('k3s'), keg: 'Pengukuran Kebugaran Jasmani (Rockport) & Peregangan 10.00/14.00', sas: '55 Pegawai', cap: '52/55 (94,5%)', hsl: 'Kategori kebugaran Baik/Cukup 88%; keluhan nyeri punggung menurun.' },
                { id: nextUid('k3s'), keg: 'Imunisasi Hepatitis B Petugas Risiko Tinggi (IGD, Lab, Gigi, KIA)', sas: '24 Petugas Risiko Tinggi', cap: '24/24 (100%)', hsl: 'Seluruh petugas klinis risiko tinggi terlindungi vaksinasi lengkap.' }
            ],
            rutin_k3_insiden: [
                { id: nextUid('k3n'), tgl: 'TW I–IV ' + yr, jns: 'Nihil', unit: 'Seluruh Unit', ur: '0 kasus Kecelakaan Kerja (KAK), 0 kasus PAK, dan 1 Near Miss lantai licin tertangani dengan karpet anti-slip.', st: 'Tuntas' }
            ],
            rutin_k3_11ind: [
                { id: nextUid('k11'), ind: '1. Pengenalan & Pengendalian Bahaya (HRA K3)', tgt: '100%', tw1: '84%', tw2: '90%', tw3: '95%', tw4: '98%', ket: 'Checklist 5 kategori bahaya berjalan rutin.' },
                { id: nextUid('k11'), ind: '2. Penerapan Kewaspadaan Standar & APD K3 Petugas', tgt: '100%', tw1: '96%', tw2: '100%', tw3: '100%', tw4: '100%', ket: 'Sinergi audit APD dengan Tim PPI.' },
                { id: nextUid('k11'), ind: '3. Penerapan Prinsip Ergonomi (Posisi Kerja & Angkat Pasien)', tgt: '>= 90%', tw1: '78%', tw2: '85%', tw3: '90%', tw4: '94%', ket: 'Peregangan 10.00/14.00 & penataan kursi loket/RME.' },
                { id: nextUid('k11'), ind: '4. Cakupan Pemeriksaan Kesehatan Berkala (MCU) Pegawai', tgt: '>= 90%', tw1: '49%', tw2: '79%', tw3: '92%', tw4: '96,4%', ket: 'Dilaksanakan bergilir per klaster via Lab Internal.' },
                { id: nextUid('k11'), ind: '5. Cakupan Vaksinasi Hepatitis B Petugas Risiko Tinggi', tgt: '100%', tw1: '92%', tw2: '96%', tw3: '100%', tw4: '100%', ket: 'Seluruh 24 petugas klinis risiko tinggi tervaksin.' },
                { id: nextUid('k11'), ind: '6. Pembudayaan PHBS & Kebugaran Jasmani di Fasyankes', tgt: '>= 90%', tw1: '82%', tw2: '88%', tw3: '92%', tw4: '94,5%', ket: 'Senam Jumat & tes Rockport semesteran.' },
                { id: nextUid('k11'), ind: '7. Pengelolaan B3 & Kelengkapan Lembar MSDS/LDKB', tgt: '100%', tw1: '75%', tw2: '92%', tw3: '98%', tw4: '100%', ket: 'Map MSDS lengkap di Lab, Farmasi & TPS B3.' },
                { id: nextUid('k11'), ind: '8. Pencegahan & Pengendalian Kebakaran (Kesiapan K3)', tgt: '100%', tw1: '86%', tw2: '94%', tw3: '98%', tw4: '100%', ket: 'Terintegrasi latihan Kode Merah bersama MFK.' },
                { id: nextUid('k11'), ind: '9. Pengelolaan Sarana Prasarana & Lingkungan Kerja', tgt: '>= 90%', tw1: '82%', tw2: '88%', tw3: '94%', tw4: '97%', ket: 'Penggantian lampu LED >= 300 lux & ear plug genset.' },
                { id: nextUid('k11'), ind: '10. Pengelolaan Peralatan Medis dari Aspek K3', tgt: '100%', tw1: '88%', tw2: '94%', tw3: '98%', tw4: '100%', ket: 'Pengecekan grounding & kabel alkes rutin.' },
                { id: nextUid('k11'), ind: '11. Pencatatan & Pelaporan KAK, PAK & Near Miss (Zero NSI)', tgt: '100%', tw1: '90%', tw2: '95%', tw3: '100%', tw4: '100%', ket: 'Zero NSI/KAK/PAK; near miss tertangani < 24 jam.' }
            ]
        };
    }

    if (tabId === 'manrisk') {
        return {
            rutin_mr_reaktif: [
                { id: nextUid('mrr'), tgl: '18 Mar ' + yr, unit: 'Loket & Poli (SIK)', kjd: 'Gangguan jaringan internet RME selama 45 menit saat jam puncak', inv: 'Koneksi ISP tunggal terputus; belum segera pindah modem cadangan', tl: 'Aktivasi modem backup 4G otomatis & uji coba SOP form darurat' },
                { id: nextUid('mrr'), tgl: '12 Agu ' + yr, unit: 'Klaster 2 (Imunisasi)', kjd: 'Fluktuasi listrik hampir menaikkan suhu kulkas vaksin mendekati 8°C', inv: 'Genset sempat delay 3 menit saat beban puncak', tl: 'Pemasangan UPS khusus cold chain & alarm suhu digital' }
            ],
            rutin_mr_mitigasi: [
                { id: nextUid('mrm'), ris: 'Kesalahan pemberian obat LASA pada jam sibuk Farmasi', lvl: '12 (Tinggi)', mit: 'Pemisahan rak LASA, Tall Man Lettering & wajib double check', res: '4 (Rendah)', st: 'Terkendali' },
                { id: nextUid('mrm'), ris: 'Keterlambatan triase IGD saat kunjungan simultan', lvl: '10 (Tinggi)', mit: 'Penerapan triase cepat <= 5 mnt & tim panggil cadangan', res: '4 (Rendah)', st: 'Terkendali' },
                { id: nextUid('mrm'), ris: 'Kerusakan vaksin akibat suhu cold chain keluar 2–8°C', lvl: '8 (Sedang)', mit: 'Alarm suhu digital, UPS backup & piket cek suhu hari libur', res: '3 (Rendah)', st: 'Terkendali' },
                { id: nextUid('mrm'), ris: 'Gangguan jaringan RME menghambat antrean pendaftaran', lvl: '12 (Tinggi)', mit: 'Modem backup 4G/5G & SOP peralihan manual darurat', res: '4 (Rendah)', st: 'Terkendali' }
            ],
            rutin_mr_fmea: [
                { id: nextUid('mrf'), prs: 'Penyerahan Obat Farmasi (LASA)', rpn1: '252', tw2: '96', tw4: '20', ev: 'Penurunan RPN 92%; 0 insiden salah obat sepanjang tahun.' },
                { id: nextUid('mrf'), prs: 'Identifikasi Pasien IGD', rpn1: '160', tw2: '60', tw4: '24', ev: 'Penurunan RPN 85%; kepatuhan 2 identitas aktif mencapai 100%.' },
                { id: nextUid('mrf'), prs: 'Penyimpanan Cold Chain Vaksin', rpn1: '144', tw2: '48', tw4: '12', ev: 'Penurunan RPN 91%; suhu 100% stabil di rentang 2–8°C.' },
                { id: nextUid('mrf'), prs: 'Pelayanan Sampel Laboratorium', rpn1: '140', tw2: '50', tw4: '20', ev: 'Penurunan RPN 86%; pelabelan barcode depan pasien 100%.' }
            ]
        };
    }

    if (tabId === 'skm') {
        var nrrs = [3.52, 3.44, 3.34, 3.72, 3.50, 3.58, 3.62, 3.48, 3.42];
        var rtls = ['Pertahankan papan informasi syarat layanan di pintu masuk', 'Pertahankan alur loket terintegrasi 5 Klaster ILP', 'Pertahankan pemisahan jalur obat racikan & monitor waktu tunggu', 'Pertahankan transparansi tarif Perda & gratis JKN', 'Jaga kesesuaian paket pelayanan tiap klaster', 'Lanjutkan pelatihan klinis & penyegaran SOP pegawai', 'Pertahankan budaya 5S (Senyum, Sapa, Salam, Sopan, Santun)', 'Pertahankan 14 standing QR Code SKM & respon SLA WA aduan', 'Pertahankan kursi prioritas lansia/ibu hamil & kebersihan ruang tunggu'];
        var skm9 = SKM_BAKU.map(function (u, i) { return { id: nextUid('sk'), kd: u[0], uns: u[1], nrr: nrrs[i], ter: '', ikm: '', mutu: '', rtl: rtls[i] }; });
        if (typeof applySpecSchemaCalc === 'function') applySpecSchemaCalc('rutin_skm_9', skm9);

        return {
            rutin_skm_9: skm9,
            rutin_keluhan: [
                { id: nextUid('kl'), tgl: yr + '-02-12', knl: 'Kotak Saran', unit: 'Loket & Poli', isi: 'Antrean pendaftaran Senin pagi cukup lama pukul 08.30–10.00 WIB', grd: 'Hijau (7 hr)', tl: 'Tambahan 1 petugas loket jam puncak & antrean prioritas lansia', st: 'Selesai' },
                { id: nextUid('kl'), tgl: yr + '-05-19', knl: 'WhatsApp Resmi', unit: 'Farmasi', isi: 'Waktu tunggu obat racikan anak mencapai 35 menit', grd: 'Kuning (3 hr)', tl: 'Pemisahan jalur racikan vs non-racikan & papan estimasi waktu', st: 'Selesai' },
                { id: nextUid('kl'), tgl: yr + '-08-04', knl: 'Tatap Muka / CS', unit: 'IGD', isi: 'Keluarga pasien mengharapkan penjelasan alur rujukan lebih rinci', grd: 'Merah (1x24 jam)', tl: 'Klarifikasi langsung < 24 jam & penguatan komunikasi SBAR keluarga', st: 'Selesai' },
                { id: nextUid('kl'), tgl: yr + '-10-21', knl: 'SP4N-LAPOR', unit: 'Sarpras', isi: 'Kursi tunggu prioritas lansia terbatas saat kunjungan ramai', grd: 'Hijau (7 hr)', tl: 'Penambahan 2 deret kursi prioritas lansia/ibu hamil via BLUD', st: 'Selesai' }
            ],
            rutin_skm_aduan: [
                { id: nextUid('ska'), per: 'TW I ' + yr, jml: '4', hj: '3', kn: '1', mr: '0', sla: '100%', ket: 'Penambahan petugas loket Senin pagi menurunkan waktu tunggu.' },
                { id: nextUid('ska'), per: 'TW II ' + yr, jml: '3', hj: '2', kn: '1', mr: '0', sla: '100%', ket: 'Pemisahan jalur obat racikan & papan estimasi waktu tunggu.' },
                { id: nextUid('ska'), per: 'TW III ' + yr, jml: '2', hj: '1', kn: '0', mr: '1', sla: '100%', ket: 'Aduan merah IGD diklarifikasi < 24 jam & penguatan SBAR.' },
                { id: nextUid('ska'), per: 'TW IV ' + yr, jml: '2', hj: '2', kn: '0', mr: '0', sla: '100%', ket: 'Kursi prioritas lansia ditambah; IKM naik menjadi 87,9 (Mutu B/A).' }
            ]
        };
    }

    if (tabId === 'audit') {
        return {
            rutin_audit_progres: [
                { id: nextUid('rap'), sik: 'Siklus I (Mei ' + yr + ')', unit: '6 INM, IMPP, PPI & IMPEL 5 Klaster ILP', may: '2', min: '2', cls: '92%', ket: 'Dibahas pada RTM II Semester I Juni ' + yr + '.' },
                { id: nextUid('rap'), sik: 'Siklus II (Nov ' + yr + ')', unit: 'Verifikasi LKS, KP, MFK, K3, ManRisk & SKM', may: '0', min: '2', cls: '100%', ket: 'Seluruh LKS Closed <= 30 hari & dilaporkan pada RTM IV.' }
            ]
        };
    }

    return {};
}

// ==========================================================================
// BANK LENGKAP LAMPIRAN INSTRUMEN PENGUKURAN AKREDITASI (DEFAULT LANDSCAPE)
// ==========================================================================

function _mkInstrLamp(judul, intro, outro, tblTitle, cols, rows) {
    return {
        judul: judul, intro: intro, outro: outro, orientation: 'landscape',
        tables: [{ judul: tblTitle, cols: cols, rows: rows }]
    };
}

function buildTeamInstrumentLampirans(tabId, yr) {
    yr = yr || (state && state.cfg && state.cfg.tahun) || '2027';

    if (tabId === 'klaster1') {
        return [
            _mkInstrLamp(
                'INSTRUMEN VALIDASI KETEPATAN LAPORAN RUTIN SUB-KLASTER [IMPEL KLASTER 1]',
                'Digunakan bulanan oleh PJ Mutu Klaster 1 untuk memverifikasi ketepatan setor laporan <= tanggal 5 dari seluruh sub-klaster.',
                'Rumus Capaian = (Jumlah Sub-Klaster setor lengkap <= tanggal 5 / Total Sub-Klaster) × 100%. Target: 100%.',
                'Formulir Ceklis Validasi Laporan Bulanan Klaster 1',
                ['No', 'Sub-Klaster / Unit', 'Jenis Laporan Rutin', 'Tgl Diterima', 'Lengkap & Valid (Ya/Tdk)', 'Tepat Waktu <= Tgl 5', 'Paraf Verifikator'],
                [['1', 'Ketatausahaan & Kepegawaian', 'Absensi, SK & Arsip Surat', '..../..../' + yr, 'Ya / Tdk', 'Ya / Tdk', ''], ['2', 'Keuangan BLUD', 'Realisasi SPJ & RPK Bulanan', '..../..../' + yr, 'Ya / Tdk', 'Ya / Tdk', ''], ['3', 'SIK & Mutu', 'Rekap Dashboard ILP', '..../..../' + yr, 'Ya / Tdk', 'Ya / Tdk', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN MONITORING KESESUAIAN SPJ BLUD DENGAN RPK & PEMUTAKHIRAN SIK [IMPEL KLASTER 1]',
                'Digunakan bulanan untuk mengaudit kesesuaian bukti pertanggungjawaban keuangan BLUD terhadap RPK dan kelengkapan data SIK.',
                'Temuan ketidaksesuaian wajib dikoreksi sebelum penutupan buku bulanan dan dibahas pada Lokmin.',
                'Formulir Audit Kesesuaian SPJ/RPK & Pemutakhiran SIK',
                ['No', 'Bulan', 'Kegiatan RPK', 'Pagu RPK', 'Realisasi SPJ', 'Kesesuaian Bukti', 'Catatan Audit Internal Klaster 1'],
                [['1', 'Jan–Mar', '', 'Rp ........', 'Rp ........', 'Sesuai / Belum', ''], ['2', 'Apr–Jun', '', 'Rp ........', 'Rp ........', 'Sesuai / Belum', '']]
            )
        ];
    }

    if (tabId === 'klaster2') {
        return [
            _mkInstrLamp(
                'INSTRUMEN AUDIT KEPATUHAN PELAYANAN ANC 10T & K6 [INM 5] — KLASTER 2',
                'Instrumen bulanan berbasis kohort KIA/RME untuk menghitung capaian INM 5 (Pelayanan ANC Ibu Hamil Sesuai Standar PMK 30/2022).',
                'Rumus [INM 5] = (Jumlah ibu hamil mendapat ANC 10T & K6 sesuai standar / Total sasaran ibu hamil) × 100%. Target: 100%.',
                'Formulir Telusur Kohort Pelayanan ANC Sesuai Standar (INM 5)',
                ['No', 'Inisial Ibu / No. RM', 'Desa / Jejaring', 'Kunjungan (K1–K6)', '10T & Lab Lengkap', 'USG TM1 & TM3', 'Status Standar INM 5'],
                [['1', '', '', 'K1 / K2 / K3 / K4 / K5 / K6', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Belum'], ['2', '', '', 'K1 / K2 / K3 / K4 / K5 / K6', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Belum'], ['3', '', '', 'K1 / K2 / K3 / K4 / K5 / K6', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Belum']]
            ),
            _mkInstrLamp(
                'INSTRUMEN MONITORING IMUNISASI DASAR LENGKAP (IDL) & TTD REMAJA PUTRI [IMPEL KLASTER 2]',
                'Digunakan bulanan oleh PJ Imunisasi & PJ UKS untuk memantau cakupan IDL balita, status gizi, serta skrining anemia/TTD remaja putri.',
                'Setiap sasaran mangkir Posyandu/sekolah wajib dicatat pada kolom pelacakan untuk kunjungan kejar oleh bidan desa.',
                'Formulir Monitoring IDL Balita & UKS Remaja Putri',
                ['No', 'Desa / Sekolah', 'Sasaran Bayi / Rematri', 'Capaian IDL / TTD', 'Persentase (%)', 'Sasaran Mangkir', 'Rencana Sweeping / Pelacakan'],
                [['1', '', 'Bayi 0–11 Bln', '.... / ....', '.... %', '.... anak', ''], ['2', '', 'Remaja Putri SMP/SMA', '.... / ....', '.... %', '.... siswi', '']]
            )
        ];
    }

    if (tabId === 'klaster3') {
        return [
            _mkInstrLamp(
                'INSTRUMEN AUDIT KEPATUHAN KONTROL HIPERTENSI & DM TERKENDALI [IMPEL KLASTER 3]',
                'Digunakan bulanan oleh PJ PTM untuk memverifikasi kontrol rutin, pengukuran TD/GDS, dan kepatuhan obat pasien hipertensi/DM.',
                'Rumus Capaian = (Jumlah pasien HT/DM kontrol rutin & terkendali / Total sasaran terdaftar) × 100%. Target >= 85%.',
                'Formulir Monitoring Pasien Hipertensi & DM Terkendali',
                ['No', 'Inisial Pasien / RM', 'Diagnosis (HT/DM)', 'Kontrol Bulan Ini', 'Hasil TD / GDS', 'Terkendali (Ya/Tdk)', 'Tindak Lanjut WA / Kunjungan'],
                [['1', '', 'HT / DM', 'Ya / Mangkir', '.... / ....', 'Ya / Tdk', ''], ['2', '', 'HT / DM', 'Ya / Mangkir', '.... / ....', 'Ya / Tdk', ''], ['3', '', 'HT / DM', 'Ya / Mangkir', '.... / ....', 'Ya / Tdk', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN SKRINING KESEHATAN LANSIA (SKILAS) & PEMANTAUAN ODGJ [IMPEL KLASTER 3]',
                'Formulir pemantauan cakupan skrining lansia >= 60 tahun (kognitif, mobilitas, malnutrisi, penglihatan, pendengaran, depresi) & pelayanan ODGJ berat.',
                'Lansia dengan temuan penurunan kapasitas intrinsik wajib dirujuk ke dokter Klaster 3 untuk tata laksana terpadu.',
                'Formulir Skrining Lansia Terpadu (SKILAS) & Pemantauan ODGJ',
                ['No', 'Inisial / Usia / Desa', 'Kategori (Lansia/ODGJ)', 'Skrining SKILAS Lengkap', 'Kepatuhan Obat', 'Kategori Risiko', 'Tindak Lanjut Klinis / Rumah'],
                [['1', '', 'Lansia >= 60 Thn', 'Lengkap / Belum', 'Ya / Tdk', 'Mandiri / Risiko', ''], ['2', '', 'ODGJ Berat', 'Kontrol Rutin', 'Patuh / Putus', 'Stabil / Kambuh', '']]
            )
        ];
    }

    if (tabId === 'klaster4') {
        return [
            _mkInstrLamp(
                'INSTRUMEN AUDIT KOHORT KEBERHASILAN PENGOBATAN TB SO [INM 4] & KONTAK TRACING',
                'Digunakan bulanan berbasis SITB untuk menghitung Angka Keberhasilan Pengobatan TB SO (PMK 30/2022) dan investigasi kontak serumah.',
                'Rumus [INM 4] = (Jumlah pasien TB SO sembuh + pengobatan lengkap / Total kohort TB SO) × 100%. Target >= 90%.',
                'Formulir Audit Kohort TB SO (INM 4) & Investigasi Kontak Serumah',
                ['No', 'No. SITB / Inisial', 'Tgl Mulai OAT', 'PMO Aktif', 'Hasil Dahak Bln 2/Akhir', 'Hasil Akhir (Sembuh/Lkp/DO)', 'Kontak Serumah Diperiksa'],
                [['1', '', '..../..../' + yr, 'Ya / Tdk', 'Neg / Pos', 'Sembuh / Lengkap / DO', '.... / .... Org'], ['2', '', '..../..../' + yr, 'Ya / Tdk', 'Neg / Pos', 'Sembuh / Lengkap / DO', '.... / .... Org']]
            ),
            _mkInstrLamp(
                'INSTRUMEN PEMANTAUAN SKDR MINGGUAN & INSPEKSI KESLING TTU/TPM [IMPEL KLASTER 4]',
                'Digunakan mingguan oleh PJ Surveilans untuk ketepatan SKDR dan bulanan oleh PJ Kesling untuk inspeksi TTU, TPM & air minum.',
                'Setiap sinyal alert SKDR wajib dilakukan Penyelidikan Epidemiologi (PE) maksimal 1×24 jam.',
                'Formulir Monitoring SKDR Mingguan & Inspeksi Kesehatan Lingkungan',
                ['No', 'Minggu / Bulan', 'Objek (SKDR / TTU / TPM / SAB)', 'Tepat Waktu / Memenuhi Syarat', 'Alert / Temuan Risiko', 'Tindakan PE / Pembinaan', 'Status'],
                [['1', 'Minggu ke-...', 'Laporan SKDR Mingguan', 'Tepat / Terlambat', 'Nihil / Ada Alert', '', 'Tuntas'], ['2', 'Bulan ...', 'Inspeksi TTU / TPM / Air Minum', 'Memenuhi / Tidak', '', '', 'Tuntas']]
            )
        ];
    }

    if (tabId === 'lintas') {
        return [
            _mkInstrLamp(
                'INSTRUMEN AUDIT KELENGKAPAN REKAM MEDIS ELEKTRONIK <= 24 JAM [IMPP]',
                'Digunakan mingguan (minimal 30 sampel RME) oleh PJ Rekam Medis & Lintas Klaster untuk mengukur capaian IMPP Puskesmas.',
                'Rumus [IMPP] = (Jumlah sampel RME lengkap 6 elemen <= 24 jam / Total sampel) × 100%. Target >= 95%.',
                'Formulir Audit Kelengkapan Pengisian RME <= 24 Jam (IMPP)',
                ['No', 'Tgl / No. RM', 'Unit / Poli', 'Identitas & SOAP', 'Kode ICD-10', 'Terapi & Edukasi', 'TTE <= 24 Jam', 'Kesimpulan'],
                [['1', '', 'Poli Umum / KIA', 'Lkp / Blm', 'Ada / Tdk', 'Lkp / Blm', 'Ya / Tdk', 'Lengkap / Belum'], ['2', '', 'IGD / Ranap', 'Lkp / Blm', 'Ada / Tdk', 'Lkp / Blm', 'Ya / Tdk', 'Lengkap / Belum'], ['3', '', 'Poli Gigi / Lansia', 'Lkp / Blm', 'Ada / Tdk', 'Lkp / Blm', 'Ya / Tdk', 'Lengkap / Belum']]
            ),
            _mkInstrLamp(
                'INSTRUMEN MONITORING RESPONSE TIME IGD & WAKTU TUNGGU FARMASI/LAB [IMPEL LINTAS KLASTER]',
                'Digunakan bulanan oleh PJ IGD, Farmasi, dan Laboratorium untuk memantau kecepatan layanan klinis sesuai standar.',
                'Standar: Response Time IGD <= 5 menit (100%), Obat Non-Racikan <= 15 menit (>= 90%), Hasil Lab Sederhana <= 60 menit (>= 90%).',
                'Formulir Pengukuran Response Time IGD & Waktu Tunggu Obat/Lab',
                ['No', 'Tanggal / Unit', 'No. RM', 'Jam Datang / Resep Masuk', 'Jam Dilayani / Diserahkan', 'Durasi (Menit)', 'Status Standar'],
                [['1', 'IGD', '', '00:00', '00:00', '.... mnt', 'Memenuhi / Tidak'], ['2', 'Farmasi (Non-Racikan)', '', '00:00', '00:00', '.... mnt', 'Memenuhi / Tidak'], ['3', 'Laboratorium', '', '00:00', '00:00', '.... mnt', 'Memenuhi / Tidak']]
            )
        ];
    }

    if (tabId === 'ppi') {
        return [
            _mkInstrLamp(
                'INSTRUMEN 1: OBSERVASI KEPATUHAN KEBERSIHAN TANGAN 5 MOMEN WHO [INM 1]',
                'Digunakan observer PPI terlatih minimal 200 peluang/bulan pada seluruh 14 ruang layanan sesuai PMK 30/2022 & PMK 27/2017.',
                'Momen: M1=Sblm kontak pasien; M2=Sblm aseptik; M3=Stlh cairan tubuh; M4=Stlh kontak pasien; M5=Stlh lingkungan. Target [INM 1] >= 85%.',
                'Formulir Observasi Kebersihan Tangan 5 Momen WHO (INM 1)',
                ['No', 'Tanggal / Ruang', 'Profesi Petugas', 'Momen (M1–M5)', 'Tindakan (HR / HW / Miss)', '6 Langkah Benar', 'Patuh (Ya/Tdk)'],
                [['1', 'Poli Umum', 'Dokter / Perawat', 'M1 / M2 / M3 / M4 / M5', 'HR / HW / Miss', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'IGD / Tindakan', 'Perawat', 'M1 / M2 / M3 / M4 / M5', 'HR / HW / Miss', 'Ya / Tdk', 'Ya / Tdk'], ['3', 'KIA / Lab / Gigi', 'Bidan / ATLM / Perawat Gigi', 'M1 / M2 / M3 / M4 / M5', 'HR / HW / Miss', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 2: OBSERVASI KEPATUHAN PENGGUNAAN APD SESUAI INDIKASI [INM 2]',
                'Digunakan bulanan oleh Tim PPI untuk menilai kepatuhan pemakaian APD lengkap sesuai indikasi klinis dan transmisi (Target 100%).',
                'Rumus [INM 2] = (Jumlah petugas patuh mengenakan APD lengkap sesuai indikasi / Total petugas diamati) × 100%.',
                'Formulir Audit Kepatuhan Penggunaan APD (INM 2)',
                ['No', 'Tanggal / Ruang', 'Jenis Tindakan Klinis', 'APD Wajib Sesuai Indikasi', 'Terpakai Lengkap & Benar', 'Cara Lepas Benar', 'Patuh (Ya/Tdk)'],
                [['1', 'IGD', 'Rawat Luka / Infus', 'Masker, Sarung Tangan, Apron', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'Poli Gigi', 'Tindakan Aerosol', 'Masker, Face Shield, Sarung Tangan, Gaun', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['3', 'Poli TB / Lab', 'Sputum / Flebotomi', 'N95/Masker Bedah, Sarung Tangan, Jas Lab', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 3: SURVEILANS HAIs & AUDIT BUNDLES (PHLEBITIS, IDO, ISK)',
                'Digunakan harian/mingguan pada pasien Rawat Inap, IGD, dan Bedah Minor untuk mendeteksi dini HAIs serta kepatuhan bundles PPI.',
                'Rumus Rate Phlebitis/ISK = (Jumlah kasus / Total hari pasang) × 1000‰ atau %. Standar Phlebitis < 1,5%, IDO < 2%.',
                'Formulir Surveilans Aktif HAIs & Ceklis Bundles Pencegahan Infeksi',
                ['No', 'Tgl / Ruang', 'Inisial Pasien / RM', 'Jenis Tindakan (Infus/Kateter/Bedah)', 'Elemen Bundles Terpenuhi', 'Tanda Infeksi (Kemerahan/Pus/Demam)', 'Kesimpulan HAIs'],
                [['1', 'Ranap / IGD', '', 'Infus Perifer', 'Cuci tangan, antiseptik, stiker tgl, <= 72 jam', 'Tidak / Ada', 'Bukan / HAIs'], ['2', 'Tindakan', '', 'Bedah Minor / Jahit', 'Aseptik, instrumen steril, edukasi rawat luka', 'Tidak / Ada', 'Bukan / HAIs']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 4: AUDIT KEWASPADAAN STANDAR, STERILISASI, LIMBAH B3 & ICRA KONSTRUKSI',
                'Digunakan triwulanan oleh Tim PPI untuk mengaudit kepatuhan lingkungan, autoclave, pemilahan limbah medis, dan pengawasan renovasi (ICRA).',
                'Ketidaksesuaian mayor (misal safety box > 3/4 atau indikator autoclave gagal) wajib dikoreksi segera <= 1×24 jam.',
                'Formulir Audit Kewaspadaan Standar, Sterilisasi & ICRA Konstruksi',
                ['No', 'Elemen Audit PPI / ICRA', 'Kriteria Standar FKTP', 'Lokasi Diperiksa', 'Memenuhi (Ya/Tdk)', 'Tindak Lanjut Korektif'],
                [['1', 'Dekontaminasi & Sterilisasi', 'Alur kotor-bersih jelas, indikator kimia autoclave berubah warna', 'Ruang Steril / Gigi', 'Ya / Tdk', ''], ['2', 'Limbah B3 & Benda Tajam', 'Pemilahan kuning/hitam 100%, safety box <= 3/4, tanpa recapping', '14 Ruang', 'Ya / Tdk', ''], ['3', 'Pengendalian ICRA Konstruksi', 'Partisi kedap debu, alur pekerja terpisah, pembersihan basah', 'Area Renovasi', 'Ya / Tdk', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 5: FORMULIR PELAPORAN INSIDEN PAJANAN PPI (NSI / PERCIKAN) & ALUR PPP',
                'Digunakan segera (< 2 jam) apabila terjadi kecelakaan tertusuk jarum bekas (NSI) atau percikan cairan tubuh pada petugas.',
                'Alur Wajib: (1) Jangan dipencet, bilas air mengalir & sabun, (2) Lapor Tim PPI <= 2 jam, (3) Cek status sumber & evaluasi Profilaksis Pasca Pajanan (PPP).',
                'Formulir Laporan Insiden Pajanan & Tindak Lanjut PPP',
                ['No', 'Komponen Laporan Pajanan PPI', 'Isian Petugas / Tim PPI'],
                [['1', 'Tanggal, Jam & Lokasi Kejadian', 'Tgl: ..../..../' + yr + ' | Jam: ....:.... WIB | Unit: ............................'], ['2', 'Identitas Petugas & Jenis Pajanan', 'Nama/Unit: ...................... | Jenis: Tertusuk Jarum (NSI) / Percikan Mukosa'], ['3', 'Pertolongan Pertama & Status Sumber', 'Bilas air mengalir: Ya/Tdk | Status Sumber (HBsAg/HIV/HCV): ....................'], ['4', 'Keputusan PPP & Pemantauan Lanjutan', 'Rekomendasi Dokter/PPI: .................... | Jadwal Follow-up: Bln 1 / 3 / 6']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 6: PENCATATAN DIKLAT/EDUKASI PPI & KESIAPSIAGAAN KLB (ICRA OUTBREAK)',
                'Mendokumentasikan kehadiran dan evaluasi diklat PPI pegawai, edukasi etika batuk pengunjung, serta kesiapan ruang isolasi terhadap potensi KLB.',
                'Lampirkan daftar hadir, materi, dan dokumentasi foto sebagai bukti akreditasi program diklat PPI.',
                'Formulir Logbook Diklat/Edukasi PPI & Ceklis Kesiapsiagaan KLB',
                ['No', 'Tanggal', 'Kegiatan Diklat / Edukasi / Kesiapan KLB', 'Sasaran & Jumlah', 'Metode / Materi', 'Hasil Evaluasi / Status Siaga'],
                [['1', '..../..../' + yr, 'Refresing Praktik 6 Langkah, 5 Momen & APD', '55 Pegawai', 'Simulasi Lokmin', 'Lulus / Perlu Ulang'], ['2', '..../..../' + yr, 'Cek Kesiapan Ruang Isolasi & APD N95 (ICRA Outbreak)', 'Poli TB / IGD', 'Inspeksi Fisik', 'Siaga / Perlu Pemenuhan']]
            )
        ];
    }

    if (tabId === 'kp') {
        return [
            _mkInstrLamp(
                'INSTRUMEN 1: MONITORING SKP 1 — KETEPATAN IDENTIFIKASI PASIEN [INM 3]',
                'Digunakan bulanan oleh Tim KP untuk mengobservasi verifikasi minimal 2 identitas aktif (Nama Lengkap & Tanggal Lahir) sebelum obat, sampel lab, atau tindakan.',
                'Rumus [INM 3 / SKP 1] = (Jumlah prosedur teridentifikasi benar / Total prosedur diamati) × 100%. Target: 100%.',
                'Formulir Observasi Ketepatan Identifikasi Pasien (SKP 1 / INM 3)',
                ['No', 'Tanggal / Unit', 'Jenis Layanan (Obat/Lab/Tindakan)', 'Tanya Nama Aktif', 'Tanya Tgl Lahir / RM', 'Cocokkan RME/Etiket', 'Patuh 100% (Ya/Tdk)'],
                [['1', 'Farmasi', 'Penyerahan Obat', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'Laboratorium', 'Pengambilan Sampel', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['3', 'IGD / Ranap', 'Injeksi / Tindakan', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 2: MONITORING SKP 2 — PENINGKATAN KOMUNIKASI EFEKTIF (SBAR & TBaK)',
                'Digunakan bulanan pada IGD, Rawat Inap, KIA, dan Laboratorium untuk menilai kepatuhan komunikasi SBAR saat operan/konsultasi serta stempel TBaK untuk nilai kritis.',
                'Rumus SKP 2 = (Jumlah pelaporan nilai kritis/konsul telepon tercatat SBAR & TBaK lengkap / Total kasus) × 100%. Target: 100%.',
                'Formulir Audit Komunikasi Efektif SBAR & TBaK (SKP 2)',
                ['No', 'Tanggal / Unit', 'No. RM / Jenis Komunikasi', 'Format SBAR Lengkap', 'Tulis–Baca–Konfirmasi (TBaK)', 'Stempel & TTD <= 24 Jam', 'Patuh (Ya/Tdk)'],
                [['1', 'IGD / Ranap', 'Konsultasi Dokter via Telepon', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'Laboratorium', 'Pelaporan Nilai Kritis', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 3: MONITORING SKP 3 — KEAMANAN OBAT KEWASPADAAN TINGGI (LASA & HAM)',
                'Digunakan bulanan di Farmasi, Gudang Obat, dan IGD untuk memastikan pemisahan obat LASA, pelabelan Tall Man Lettering/stiker High Alert, dan double check.',
                'Target SKP 3: 100% obat LASA/HAM tersimpan terpisah, berlabel jelas, dan melewati double check saat penyerahan.',
                'Formulir Audit Penyimpanan & Penyerahan Obat LASA / High Alert (SKP 3)',
                ['No', 'Unit Diperiksa', 'Item Obat LASA / HAM', 'Rak Terpisah & Berjarak', 'Label High Alert / Tall Man', 'Double Check Penyerahan', 'Sesuai (Ya/Tdk)'],
                [['1', 'Farmasi', 'Daftar Obat LASA', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'IGD / Troli Emergensi', 'Obat High Alert (Epinefrin/MgSO4/dll)', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 4: MONITORING SKP 4 (TEPAT PROSEDUR/LOKASI) & SKP 5 (PENCEGAHAN INFEKSI)',
                'Digunakan bulanan di Poli Gigi, Ruang Tindakan/IGD, dan VK untuk verifikasi checklist time-out sebelum tindakan invasif serta kepatuhan cuci tangan klinis.',
                'Setiap tindakan pencabutan gigi dan bedah minor wajib didahului verifikasi Tepat Pasien, Tepat Lokasi/Gigi, dan Tepat Prosedur.',
                'Formulir Audit Keselamatan Tindakan Invasif (SKP 4 & SKP 5)',
                ['No', 'Tanggal / Unit', 'Jenis Tindakan Invasif', 'Verifikasi Pasien & Lokasi', 'Checklist Time-Out Lengkap', 'Cuci Tangan 5 Momen (SKP 5)', 'Patuh (Ya/Tdk)'],
                [['1', 'Poli Gigi', 'Pencabutan / Bedah Mulut', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'IGD / Tindakan', 'Bedah Minor / Jahit Luka', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 5: MONITORING SKP 6 — PENGURANGAN RISIKO PASIEN JATUH (GET UP & GO)',
                'Digunakan bulanan di Pendaftaran, Poli Lansia, KIA, dan Rawat Inap untuk menilai skrining Get Up & Go serta pemasangan pita kuning/sarana anti-jatuh.',
                'Kriteria Get Up & Go: (a) Cara berjalan tidak seimbang/sempoyongan/alat bantu; (b) Menopang saat akan duduk. Jika Ya salah satu/keduanya -> Pasang Pita Kuning & Edukasi.',
                'Formulir Skrining & Audit Pencegahan Risiko Pasien Jatuh (SKP 6)',
                ['No', 'Tanggal / Unit', 'Inisial Pasien / Usia', 'Hasil Get Up & Go (Rendah/Tinggi)', 'Pita Kuning Terpasang', 'Handrail/Anti-Slip & Edukasi', 'Patuh (Ya/Tdk)'],
                [['1', 'Loket / Lansia', '', 'Tidak Berisiko / Berisiko', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'Rawat Inap / KIA', '', 'Tidak Berisiko / Berisiko', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 6: FORMULIR PELAPORAN INSIDEN KESELAMATAN PASIEN (IKP / IKD 2×24 JAM)',
                'Formulir pelaporan internal rahasia dan non-punitive untuk Sentinel, KTD, KTC, KNC, dan KPCS sesuai Permenkes No. 11 Tahun 2017.',
                'Batas lapor: <= 2×24 jam ke Tim KP. Grading Biru/Hijau -> Investigasi Sederhana (<= 14 hr); Kuning/Merah -> RCA wajib (<= 45 hr).',
                'Formulir Laporan Internal Insiden Keselamatan Pasien (IKP / IKD)',
                ['No', 'Komponen Pelaporan IKP / IKD', 'Isian Pelapor & Tim Keselamatan Pasien (Rahasia)'],
                [['1', 'Tanggal, Jam & Lokasi Insiden', 'Tgl: ..../..../' + yr + ' | Jam: ....:.... WIB | Unit: ............................'], ['2', 'Jenis Insiden & Inisial Pasien', 'Sentinel / KTD / KTC / KNC / KPCS | Inisial & Usia: ..........................'], ['3', 'Kronologi & Tindakan Segera', '....................................................................................'], ['4', 'Skoring Matriks Grading (P × D)', 'Probabilitas (1–5): .... × Dampak (1–5): .... | Pita: Biru / Hijau / Kuning / Merah'], ['5', 'Tindak Lanjut (Inv. Sederhana / RCA)', 'Batas Waktu: 14 / 45 Hari | Ringkasan Rekomendasi: ...........................']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 7: KUESIONER SURVEI BUDAYA KESELAMATAN PASIEN (TAHUNAN) & LOG EDUKASI KP',
                'Instrumen survei tahunan anonim kepada seluruh 55 pegawai untuk mengukur kematangan budaya keselamatan pasien (target respon positif >= 80%).',
                'Skala Likert 1–5 (1=Sangat Tidak Setuju s.d. 5=Sangat Setuju). Skor positif dihitung dari persentase responden menjawab Setuju (4) & Sangat Setuju (5).',
                'Kuesioner Ringkas 4 Dimensi Utama Budaya Keselamatan Pasien',
                ['No', 'Dimensi Budaya Keselamatan Pasien', 'Pernyataan Kuesioner Pegawai (Anonim)', 'Skala Pilihan (1–5)'],
                [['1', 'Kerja Sama dalam Unit', 'Anggota tim di unit saya saling mendukung dan bekerja sama saat beban kerja tinggi.', '1 | 2 | 3 | 4 | 5'], ['2', 'Umpan Balik & Komunikasi Insiden', 'Kami selalu diberi umpan balik atas perubahan yang dilakukan berdasarkan laporan insiden.', '1 | 2 | 3 | 4 | 5'], ['3', 'Respon Tidak Menyalahkan (Non-Punitive)', 'Pegawai merasa aman melaporkan KNC/KPCS tanpa khawatir disalahkan secara pribadi.', '1 | 2 | 3 | 4 | 5'], ['4', 'Dukungan Manajemen untuk KP', 'Pimpinan Puskesmas menjadikan keselamatan pasien prioritas utama dan menyediakan sarana pendukung.', '1 | 2 | 3 | 4 | 5']]
            )
        ];
    }

    if (tabId === 'mfk') {
        return [
            _mkInstrLamp(
                'INSTRUMEN 1: LEMBAR PENILAIAN HVA KAISER PERMANENTE (4 DIMENSI BAHAYA)',
                'Digunakan awal tahun oleh Tim MFK untuk mengidentifikasi dan memeringkat ancaman bencana (Alam, Teknologi, Manusia, Hazmat).',
                'Skor 0=N/A, 1=Rendah, 2=Sedang, 3=Tinggi. Persentase Risiko = (Prob/3) × ((Manusia+Properti+Layanan+Kesiapan+Internal+Eksternal)/18) × 100%.',
                'Formulir Skoring Hazard Vulnerability Analysis (HVA)',
                ['No', 'Dimensi', 'Potensi Bahaya / Kejadian', 'Prob (0–3)', 'Dampak (Mns/Prp/Lyn)', 'Kesiapan (Siap/Int/Eks)', '% Risiko', 'Prioritas Mitigasi'],
                [['1', 'Alam / Teknologi', '', '0–3', '.... / .... / ....', '.... / .... / ....', '.... %', ''], ['2', 'Manusia / Hazmat', '', '0–3', '.... / .... / ....', '.... / .... / ....', '.... %', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 2: CHECKLIST INSPEKSI KESELAMATAN & KEAMANAN FISIK FASILITAS',
                'Digunakan bulanan oleh Tim MFK untuk menginspeksi gedung, lantai/koridor, pencahayaan, jalur evakuasi, dan keamanan area Puskesmas.',
                'Temuan fisik berisiko jatuh/cedera wajib segera ditandai dan dilaporkan untuk perbaikan cepat.',
                'Formulir Inspeksi Keselamatan & Keamanan Bangunan',
                ['No', 'Area Gedung Diinspeksi', 'Struktur/Lantai/Atap', 'Pencahayaan & Ventilasi', 'Jalur Evakuasi & Titik Kumpul', 'Keamanan & Akses', 'Status & Tindak Lanjut'],
                [['1', 'Gedung Utama, Loket & Poli', 'Baik / Rusak', 'Memadai / Kurang', 'Bebas Hambatan / Tdk', 'Aman / Perlu Cek', ''], ['2', 'IGD, Rawat Inap & Farmasi', 'Baik / Rusak', 'Memadai / Kurang', 'Bebas Hambatan / Tdk', 'Aman / Perlu Cek', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 3: KARTU KENDALI PROTEKSI KEBAKARAN (APAR) & SIMULASI KODE MERAH',
                'Digunakan setiap pekan pertama bulanan untuk memeriksa seluruh 12 unit APAR serta mendokumentasikan pelatihan Kode Merah pegawai.',
                'APAR tidak laik (tekanan merah/pin lepas/kedaluwarsa) wajib diganti atau diisi ulang segera.',
                'Formulir Inspeksi Bulanan APAR & Latihan Kode Merah',
                ['No', 'Kode & Lokasi APAR', 'Jenis & Kapasitas', 'Jarum Tekanan (Hijau)', 'Pin, Selang & Tabung', 'Tgl Kedaluwarsa', 'Status (Laik/Servis)'],
                [['1', 'APAR-01 (Lobi / Loket)', 'Powder 3 kg', 'Hijau / Merah', 'Utuh / Rusak', '..../....', 'Laik / Servis'], ['2', 'APAR-02 (IGD / Farmasi / Genset)', 'Powder / CO2', 'Hijau / Merah', 'Utuh / Rusak', '..../....', 'Laik / Servis']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 4: MONITORING UTILITAS (GENSET, AIR, UPS) & PENGELOLAAN B3 / IPAL / SPILL KIT',
                'Digunakan mingguan untuk uji nyala genset dan bulanan untuk kualitas air bersih, IPAL, TPS B3, manifest pengangkut, serta kelengkapan spill kit.',
                'Pastikan cadangan BBM genset >= 48 jam operasional dan logbook limbah B3 tercatat tertib tiap penimbangan.',
                'Formulir Monitoring Utilitas Kritis & Pengelolaan Limbah B3',
                ['No', 'Sistem Utilitas / B3', 'Standar Operasional', 'Hasil Cek Aktual', 'Ketersediaan Cadangan / Manifest', 'Status (Laik/Tdk)'],
                [['1', 'Genset & UPS RME/Cold Chain', 'Uji nyala mingguan normal, BBM >= 48 jam', 'Normal / Gangguan', 'BBM .... Liter', 'Laik / Tdk'], ['2', 'Air Bersih & IPAL', 'Air mengalir 24 jam, uji efluen IPAL memenuhi baku mutu', 'Normal / Gangguan', 'Hasil Lab ....', 'Laik / Tdk'], ['3', 'TPS B3 & 4 Paket Spill Kit', 'Terkunci, logbook & manifest berizin, isi spill kit utuh', 'Lengkap / Kurang', 'Manifest No. ....', 'Laik / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 5: KARTU KENDALI KALIBRASI & PEMELIHARAAN PERALATAN MEDIS (ASPAK)',
                'Digunakan untuk memantau masa berlaku sertifikat kalibrasi BPFK, pemeliharaan preventif, dan sinkronisasi data ASPAK tiap triwulan.',
                'Seluruh alkes wajib uji yang aktif digunakan wajib tertempel stiker hijau Laik Pakai & Terkalibrasi.',
                'Formulir Monitoring Kalibrasi & Pemeliharaan Alkes (ASPAK)',
                ['No', 'Nama Alkes & Ruang', 'No. Inventaris / ASPAK', 'Pemeliharaan Preventif', 'Tgl Kalibrasi Terakhir', 'Jatuh Tempo Berikutnya', 'Status (Laik/Rusak)'],
                [['1', 'Autoclave / Sterilisator', '', 'Rutin / Belum', '..../..../' + yr, '..../....', 'Laik / Rusak'], ['2', 'Tensimeter / Timbangan / EKG / USG', '', 'Rutin / Belum', '..../..../' + yr, '..../....', 'Laik / Rusak'], ['3', 'Kulkas Vaksin (Cold Chain)', '', 'Cek 2x/hari', '..../..../' + yr, '..../....', 'Laik / Rusak']]
            )
        ];
    }

    if (tabId === 'k3') {
        return [
            _mkInstrLamp(
                'INSTRUMEN 1: LEMBAR IDENTIFIKASI BAHAYA & PENILAIAN RISIKO HRA (5 KATEGORI K3)',
                'Digunakan awal tahun dan saat perubahan alur kerja untuk menilai bahaya Fisik, Kimia, Biologi, Ergonomi, dan Psikososial sesuai PMK 52/2018.',
                'Skor HRA = Peluang (1–5) × Keparahan (1–5). Kendalikan sesuai 5 hierarki: Eliminasi -> Substitusi -> Rekayasa Teknik -> Administratif -> APD.',
                'Formulir Health Risk Assessment (HRA) K3 Puskesmas',
                ['No', 'Unit / Ruang', 'Kategori Bahaya', 'Sumber Bahaya Potensial', 'P (1–5) × S (1–5)', 'Level Risiko', 'Hierarki & Rencana Pengendalian'],
                [['1', 'Lab / IGD / Gigi', 'Biologi / Kimia', '', '.... × .... = ....', 'Rendah/Sedang/Tinggi', ''], ['2', 'Loket / Genset / Poli', 'Fisik / Ergonomi / Psikososial', '', '.... × .... = ....', 'Rendah/Sedang/Tinggi', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 2: CHECKLIST INSPEKSI K3 BERKALA RUANG LAYANAN (11 INDIKATOR K3)',
                'Digunakan triwulanan oleh Tim K3 untuk menginspeksi seluruh 14 ruang layanan sebagai dasar perhitungan 11 Indikator K3 Fasyankes.',
                'Capaian (%) = (Jumlah kriteria terpenuhi / Total kriteria diperiksa) × 100%.',
                'Formulir Inspeksi K3 Triwulanan Ruang Pelayanan',
                ['No', 'Aspek K3 Diperiksa', 'Standar PMK 52/2018', 'Lokasi / Ruang', 'Memenuhi (Ya/Tdk)', 'Tindakan Perbaikan'],
                [['1', 'Lingkungan Fisik', 'Pencahayaan >= 300 lux, kebisingan terkendali, instalasi listrik aman', '14 Ruang', 'Ya / Tdk', ''], ['2', 'Kewaspadaan Standar & APD', 'APD sesuai risiko tersedia, safety box <= 3/4, tanpa recapping', 'IGD/Lab/Gigi/KIA', 'Ya / Tdk', ''], ['3', 'Ergonomi & PHBS Kerja', 'Kursi/meja ergonomis, peregangan 10.00/14.00, kawasan tanpa rokok', 'Loket/RME/Poli', 'Ya / Tdk', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 3: PEMANTAUAN KESEHATAN BERKALA (MCU), VAKSINASI HEP-B & KEBUGARAN KARYAWAN',
                'Digunakan oleh Tim K3 untuk merekap hasil MCU internal, tes kebugaran jasmani (Rockport), dan status imunisasi Hepatitis B 55 pegawai.',
                'Pegawai dengan temuan faktor risiko PTM/PAK wajib mendapat konseling gizi/klinis dan pemantauan ulang.',
                'Formulir Rekap MCU, Vaksinasi Hepatitis B & Kebugaran Pegawai',
                ['No', 'Nama / Unit Pegawai', 'Hasil MCU (TD/GDS/BMI)', 'Status Vaksin Hep-B', 'Hasil Tes Kebugaran (Rockport)', 'Faktor Risiko', 'Tindak Lanjut K3'],
                [['1', '', 'Normal / Perlu Kontrol', 'Lengkap / Belum', 'Baik / Cukup / Kurang', '', ''], ['2', '', 'Normal / Perlu Kontrol', 'Lengkap / Belum', 'Baik / Cukup / Kurang', '', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 4: FORMULIR PELAPORAN KECELAKAAN KERJA (KAK), PAK & NEAR MISS',
                'Digunakan maksimal 1×24 jam apabila terjadi kecelakaan kerja, dugaan Penyakit Akibat Kerja (PAK), atau kejadian nyaris celaka (Near Miss).',
                'Setiap kejadian Near Miss wajib ditangani sumber bahayanya sebelum berkembang menjadi kecelakaan kerja.',
                'Formulir Laporan Insiden KAK, PAK & Near Miss K3',
                ['No', 'Tanggal / Unit', 'Kategori (KAK/PAK/Near Miss)', 'Kronologi Kejadian', 'Cedera / Dampak', 'Pengendalian Sumber Bahaya', 'Status'],
                [['1', '..../..../' + yr, 'KAK / PAK / Near Miss', '', '', '', 'Tuntas / Pantau'], ['2', '..../..../' + yr, 'KAK / PAK / Near Miss', '', '', '', 'Tuntas / Pantau']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 5: PENGAWASAN BAHAN B3, KELENGKAPAN MSDS/LDKB & ERGONOMI KERJA',
                'Digunakan semesteran untuk memeriksa inventaris bahan kimia berbahaya (reagen/desinfektan), stiker simbol B3, dan map MSDS/LDKB.',
                'Setiap pengadaan reagen atau bahan kimia baru wajib melampirkan MSDS tercetak di rak penyimpanan.',
                'Formulir Audit Inventaris B3 & Kelengkapan MSDS/LDKB',
                ['No', 'Lokasi Penyimpanan', 'Nama Bahan Kimia / B3', 'Simbol Bahaya Terpasang', 'Lembar MSDS/LDKB Tersedia', 'APD Penanganan Tersedia', 'Status'],
                [['1', 'Laboratorium', 'Reagen / Klorin / Alkohol', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Lengkapi'], ['2', 'Farmasi & TPS B3', 'Desinfektan / Limbah B3', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Lengkapi']]
            )
        ];
    }

    if (tabId === 'manrisk') {
        return [
            _mkInstrLamp(
                'INSTRUMEN 1: FORMULIR IDENTIFIKASI & REGISTER RISIKO UNIT LINTAS 5 KLASTER ILP',
                'Digunakan awal tahun dan setiap ada perubahan layanan oleh PJ Klaster untuk melaporkan daftar risiko ke Tim Manajemen Risiko.',
                'Skor Risiko = Probabilitas (1–5) × Dampak (1–5). Level: 1–4 Rendah, 5–9 Sedang, 10–14 Tinggi, 15–25 Ekstrem.',
                'Formulir Usulan Register Risiko Unit / Klaster ILP',
                ['No', 'Klaster / Unit', 'Pernyataan Risiko', 'Penyebab & Dampak', 'P (1–5)', 'D (1–5)', 'Skor & Grading', 'Usulan Pengendalian'],
                [['1', 'Klaster 1–4 / Lintas Klaster', '', '', '1–5', '1–5', '....', ''], ['2', 'Klaster 1–4 / Lintas Klaster', '', '', '1–5', '1–5', '....', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 2: FORMULIR INVESTIGASI RISIKO REAKTIF (KEJADIAN OPERASIONAL / NON-IKP)',
                'Digunakan saat muncul kejadian gangguan operasional (mis. server RME down, suhu cold chain menyimpang, listrik padam) untuk investigasi cepat.',
                'Hasil investigasi risiko reaktif wajib diperbarui ke dalam Register & Profil Risiko Puskesmas.',
                'Formulir Laporan Investigasi Risiko Reaktif',
                ['No', 'Tanggal / Unit', 'Uraian Kejadian Reaktif', 'Dampak Layanan', 'Akar Penyebab Langsung', 'Tindakan Korektif & Pencegahan', 'PJ & Target'],
                [['1', '..../..../' + yr, '', '', '', '', ''], ['2', '..../..../' + yr, '', '', '', '', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 3: MONITORING REALISASI MITIGASI PROFIL RISIKO & SKOR RESIDUAL',
                'Digunakan tiap triwulan untuk memantau pelaksanaan rencana mitigasi pada risiko derajat Tinggi/Ekstrem dan menilai penurunan skor residual.',
                'Risiko yang skor residualnya masih >= 10 wajib dieskalasi ke Rapat Tinjauan Manajemen (RTM).',
                'Formulir Monitoring Mitigasi Profil Risiko Triwulanan',
                ['No', 'Pernyataan Risiko Prioritas', 'Skor Awal', 'Rencana Mitigasi', 'Realisasi Lapangan', 'Skor Residual', 'Status (Terkendali/Eskalasi)'],
                [['1', '', '....', '', '', '....', 'Terkendali / Proses'], ['2', '', '....', '', '', '....', 'Terkendali / Proses']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 4: LEMBAR KERJA ANALISIS PROAKTIF FMEA & PEMANTAUAN PENURUNAN RPN',
                'Digunakan oleh Tim ManRisk untuk menganalisis proses berisiko tinggi (S×O×D = RPN Awal), merancang redesain, dan memverifikasi RPN Akhir.',
                'Skala S (Severity), O (Occurrence), D (Detection): 1–10. Fokus redesain pada modus kegagalan dengan RPN tertinggi.',
                'Formulir Analisis & Pemantauan FMEA',
                ['No', 'Proses Kritis & Modus Kegagalan', 'Dampak Kegagalan', 'S1 × O1 × D1 = RPN1', 'Redesain / Aksi Perbaikan', 'S2 × O2 × D2 = RPN2', '% Penurunan RPN'],
                [['1', '', '', '.. × .. × .. = ..', '', '.. × .. × .. = ..', '.... %'], ['2', '', '', '.. × .. × .. = ..', '', '.. × .. × .. = ..', '.... %']]
            )
        ];
    }

    if (tabId === 'skm') {
        return [
            _mkInstrLamp(
                'INSTRUMEN 1: KUESIONER SURVEI KEPUASAN MASYARAKAT — 9 UNSUR [INM 6] (PERMENPANRB 14/2017)',
                'Digunakan pada survei harian (QR Code) maupun survei periodik semesteran untuk menilai 9 unsur pelayanan Puskesmas.',
                'Skala: 1 = Tidak Sesuai, 2 = Kurang Sesuai, 3 = Sesuai, 4 = Sangat Sesuai. Target Nasional [INM 6] >= 76,61.',
                'Kuesioner 9 Unsur Pelayanan SKM (INM 6)',
                ['Kode', 'Unsur Pelayanan (PermenPANRB 14/2017)', 'Pertanyaan Ringkas Responden', 'Pilihan Skor (Lingkari)'],
                SKM_BAKU.map(function (u) {
                    return [u[0], u[1], 'Bagaimana pendapat Saudara tentang ' + u[1].toLowerCase() + ' pelayanan di Puskesmas ini?', '1  |  2  |  3  |  4'];
                })
            ),
            _mkInstrLamp(
                'INSTRUMEN 2: LEMBAR PENGOLAHAN NRR, NRR TERTIMBANG & KONVERSI NILAI IKM 9 UNSUR',
                'Digunakan oleh PJ SKM untuk merekap total skor responden menjadi Nilai Rata-Rata (NRR), NRR Tertimbang (× 0,111), dan IKM (× 25).',
                'Kategori Mutu: A (88,31–100 Sangat Baik), B (76,61–88,30 Baik), C (65,00–76,60 Kurang Baik), D (25,00–64,99 Tidak Baik).',
                'Formulir Rekapitulasi Pengolahan Indeks Kepuasan Masyarakat (IKM)',
                ['Kode', 'Unsur Pelayanan', 'Jumlah Nilai Unsur', 'Jumlah Responden', 'NRR (1–4)', 'NRR Tertimbang (× 1/9)', 'Nilai IKM (× 25)'],
                SKM_BAKU.slice(0, 4).map(function (u) { return [u[0], u[1], '......', '......', '......', '......', '......']; }).concat([['U5–U9', 'Lanjutkan untuk Unsur U5 s.d. U9 sesuai rekap responden', '......', '......', '......', '......', '......']])
            ),
            _mkInstrLamp(
                'INSTRUMEN 3: REGISTER PENERIMAAN, GRADING SLA & PENYELESAIAN PENGADUAN PELANGGAN',
                'Mencatat seluruh keluhan dari Kotak Saran, WhatsApp Resmi, Tatap Muka/CS, dan SP4N-LAPOR beserta bukti penyelesaiannya.',
                'SLA Grading: Hijau (Ringan) <= 7 hari kerja | Kuning (Sedang) <= 3 hari kerja | Merah (Kritis) <= 1×24 jam.',
                'Formulir Register Pengaduan & Evaluasi Kepatuhan SLA',
                ['No', 'Tgl & Kanal Aduan', 'Unit Terkait', 'Uraian Keluhan Pelanggan', 'Grading Warna (H/K/M)', 'Tindak Lanjut & Klarifikasi', 'Tgl Selesai & Status SLA'],
                [['1', '..../..../' + yr, '', '', 'H / K / M', '', 'Sesuai SLA / Lewat'], ['2', '..../..../' + yr, '', '', 'H / K / M', '', 'Sesuai SLA / Lewat']]
            )
        ];
    }

    if (tabId === 'audit') {
        return [
            _mkInstrLamp(
                'INSTRUMEN 1: DAFTAR TILIK AUDIT KEPATUHAN SOP UNTUK 6 [INM] (WAJIB AUDIT)',
                'Digunakan Tim Auditor Internal untuk menguji kepatuhan langkah kritis SOP pada seluruh 6 Indikator Nasional Mutu (PMK 30/2022).',
                'Metode utama adalah observasi langsung pelaksanaan prosedur dan telusur RME/SITB/Kohort, bukan sekadar cek keberadaan dokumen SOP.',
                'Formulir Daftar Tilik Audit SOP 6 INM',
                ['No', 'Kode & Indikator [INM]', 'Judul SOP Diaudit', 'Langkah Kritis Prosedur SOP', 'Metode Telusur', 'Kepatuhan (n/N = %)', 'Status (Sesuai/Tdk)'],
                INM_OWNER_MAP.map(function (x, i) { return [String(i + 1), x.code + ': ' + x.nama, x.sop, 'Pelaksanaan langkah inti SOP sesuai standar ' + formatNumberID(x.target) + x.unit, 'Observasi / Telusur', '.... / .... (....%)', 'Sesuai / Tdk']; })
            ),
            _mkInstrLamp(
                'INSTRUMEN 2: DAFTAR TILIK AUDIT KEPATUHAN SOP UNTUK [IMPP] PUSKESMAS (WAJIB AUDIT)',
                'Digunakan untuk mengaudit pelaksanaan SOP Indikator Mutu Prioritas Puskesmas (IMPP) hasil kesepakatan lintas tim pada RTM Awal Tahun.',
                'Ketidaksesuaian prosedur pada IMPP wajib diterbitkan LKS dengan batas penyelesaian <= 30 hari.',
                'Formulir Daftar Tilik Audit SOP IMPP',
                ['No', 'Unit / Klaster Pelaksana', 'Judul SOP [IMPP]', 'Kriteria Langkah Kritis SOP', 'Sampel Diperiksa', 'Fakta Objektif Lapangan', 'Status'],
                [['1', 'Lintas Klaster & Poli', 'SOP Kelengkapan RME <= 24 Jam', 'Pengisian lengkap SOAP, ICD-10, terapi, edukasi & TTE <= 24 jam', '30 Berkas RME', '', 'Sesuai / Tdk'], ['2', 'Unit Pendukung SIK', 'SOP Validasi & Review RME', 'Verifikasi harian kelengkapan & umpan balik mingguan berjalan', '4 Laporan Mingguan', '', 'Sesuai / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 3: DAFTAR TILIK AUDIT KEPATUHAN SOP [IMPEL] 5 KLASTER ILP',
                'Digunakan Tim Auditor Internal untuk mengaudit pelaksanaan SOP pada indikator mutu pelayanan (IMPEL) Klaster 1, 2, 3, 4, dan Lintas Klaster.',
                'Objek audit IMPEL diprioritaskan pada indikator klaster yang memiliki kesenjangan capaian atau risiko pelayanan tinggi.',
                'Formulir Daftar Tilik Audit SOP IMPEL 5 Klaster ILP',
                ['No', 'Klaster ILP [IMPEL]', 'Indikator IMPEL & SOP Diaudit', 'Langkah Kritis Prosedur SOP', 'Metode', 'Kepatuhan (%)', 'Status'],
                [['1', 'Klaster 1 (Manajemen)', 'SOP Pelaporan Bulanan & Verifikasi SPJ BLUD', 'Validasi kelengkapan laporan <= tgl 5 & kesesuaian SPJ/RPK', 'Telusur Dokumen', '.... %', 'Sesuai / Tdk'], ['2', 'Klaster 2 (Ibu/Anak/Remaja)', 'SOP Imunisasi IDL & Deteksi RESTI KIA', 'Kepatuhan rantai dingin vaksin & alur deteksi dini RESTI', 'Observasi / RME', '.... %', 'Sesuai / Tdk'], ['3', 'Klaster 3 (Dewasa/Lansia)', 'SOP Tata Laksana HT/DM & Skrining SKILAS', 'Pemeriksaan rutin, edukasi obat & skrining lansia >= 60 thn', 'Telusur RME', '.... %', 'Sesuai / Tdk'], ['4', 'Klaster 4 (P2M & Kesling)', 'SOP Investigasi Kontak TB & SKDR Mingguan', 'Pelacakan kontak serumah & PE < 24 jam saat alert SKDR', 'Telusur SITB/SKDR', '.... %', 'Sesuai / Tdk'], ['5', 'Lintas Klaster (IGD/Farm/Lab)', 'SOP Triase IGD <= 5 Mnt & Pelayanan Obat Non-Racikan', 'Respon triase darurat <= 5 mnt & verifikasi 5 Benar obat', 'Simulasi / Observasi', '.... %', 'Sesuai / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 4: DAFTAR TILIK AUDIT SOP PROGRAM TEKNIS (PPI, KP, MFK, K3, MANRISK, SKM)',
                'Digunakan untuk mengaudit pelaksanaan standar wajib tim teknis mutu di luar 6 INM (Bundles HAIs/ICRA, SKP 2–6/IKP, APAR/Kalibrasi, HRA/MSDS, FMEA, SLA Keluhan).',
                'Audit dilakukan melalui observasi fisik ruangan, wawancara staf, dan simulasi prosedur darurat.',
                'Formulir Daftar Tilik Audit SOP Program Teknis Mutu',
                ['No', 'Tim Teknis', 'SOP / Standar Wajib Diaudit', 'Kriteria Lapangan', 'Metode', 'Fakta Objektif', 'Status'],
                [['1', 'Tim PPI (Wajib)', 'SOP Bundles HAIs, Sterilisasi & Limbah B3', 'Kepatuhan bundles, indikator autoclave & safety box <= 3/4', 'Observasi', '', 'Sesuai / Tdk'], ['2', 'Tim KP', 'SOP SBAR/TBaK, Obat LASA & Pencegahan Jatuh', 'Stempel TBaK, rak LASA terpisah & pita kuning risiko jatuh', 'Observasi', '', 'Sesuai / Tdk'], ['3', 'Tim MFK & K3', 'SOP Inspeksi APAR, Spill Kit B3, Kalibrasi & MSDS', 'Kartu kendali APAR, stiker kalibrasi & map MSDS lengkap', 'Inspeksi Fisik', '', 'Sesuai / Tdk'], ['4', 'Tim ManRisk & SKM', 'SOP Mitigasi Profil Risiko/FMEA & SLA Pengaduan', 'Realisasi mitigasi risiko tinggi & ketepatan SLA aduan', 'Telusur Bukti', '', 'Sesuai / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN 5: LEMBAR KETIDAKSESUAIAN (LKS), VERIFIKASI RTL & MASUKAN RTM',
                'Formulir resmi pencatatan temuan ketidaksesuaian (Mayor/Minor), penetapan RTL oleh auditee, dan verifikasi penutupan (Closed) oleh auditor.',
                'LKS yang melewati batas waktu 30 hari kerja wajib dieskalasi ke Rapat Tinjauan Manajemen (RTM).',
                'Formulir Lembar Ketidaksesuaian (LKS) & Verifikasi Penutupan',
                ['No', 'Komponen LKS Audit Internal', 'Isian Auditor Internal & Auditee'],
                [['1', 'Unit Auditee & Kategori Objek', 'Unit: .................... | Objek: [INM] / [IMPP] / [IMPEL] / [Teknis]'], ['2', 'Judul SOP & Kategori Temuan', 'SOP: .................................... | Kategori: Mayor / Minor / Observasi'], ['3', 'Uraian Fakta Ketidaksesuaian', '....................................................................................'], ['4', 'Akar Penyebab & RTL Auditee', 'Penyebab: ............................ | RTL & Target Waktu (<= 30 hr): ...............'], ['5', 'Verifikasi Auditor & Status LKS', 'Tgl Verifikasi: ..../..../' + yr + ' | Bukti (UDNF/Foto): Ada/Tdk | Status: Closed / Open']]
            )
        ];
    }

    // TAB 13: LAPORAN INDUK KETUA TIM MUTU (Selain Lampiran Hasil RTM Otomatis per Triwulan)
    return [
        _mkInstrLamp(
            'BERITA ACARA KESEPAKATAN PENETAPAN [IMPP] LINTAS 12 TIM MUTU TAHUN ' + yr,
            'Dokumentasi kesepakatan bersama antara Kepala Puskesmas, Ketua Tim Mutu, 5 Tim Mutu Klaster ILP, dan seluruh Koordinator Tim Teknis dalam menetapkan Indikator Mutu Prioritas Puskesmas (IMPP) metode 3H+1P.',
            'IMPP terpilih wajib disusun Profil Indikator Mutunya, dipantau bulanan, dan masuk objek wajib Audit Internal.',
            'Daftar Hadir & Kesepakatan Penetapan IMPP Lintas Tim',
            ['No', 'Jabatan / Perwakilan Tim', 'Nama Pejabat / Koordinator', 'Persetujuan IMPP', 'Tanda Tangan'],
            [['1', 'Kepala Puskesmas', (state.cfg && state.cfg.kaPuskesmas) || '', 'Setuju', '1. .............'], ['2', 'Ketua Tim Mutu Puskesmas', (state.cfg && state.cfg.pjNama) || '', 'Setuju', '2. .............'], ['3', 'Perwakilan PJ Klaster 1–4 & Lintas Klaster [IMPEL]', 'Seluruh PJ Klaster ILP', 'Setuju', '3. .............'], ['4', 'Koordinator PPI, KP, MFK, K3, ManRisk, SKM & Audit', 'Seluruh Koordinator Tim Teknis', 'Setuju', '4. .............']]
        ),
        _mkInstrLamp(
            'MATRIKS KENDALI PENGUMPULAN LAPORAN BULANAN & TRIWULANAN 12 TIM MUTU',
            'Instrumen kendali Ketua Tim Mutu untuk memastikan seluruh 12 Tim Mutu mengirimkan data bulanan (CSV Tab) tepat waktu untuk konsolidasi 6 INM, IMPP, IMPEL, dan bahan RTM.',
            'Rekapitulasi ketepatan setor menjadi bahan evaluasi kinerja manajemen mutu pada setiap Rapat Tinjauan Manajemen.',
            'Formulir Kendali Setoran Laporan 12 Tim Mutu',
            ['No', 'Tim Mutu', 'Fokus Laporan Wajib', 'Setor TW I', 'Setor TW II', 'Setor TW III', 'Setor Tahunan'],
            [['1', 'Tim Klaster 1–4 & Lintas Klaster', 'IMPEL + INM 4 (TB SO) & INM 5 (ANC)', 'Tepat / Blm', 'Tepat / Blm', 'Tepat / Blm', 'Tepat / Blm'], ['2', 'Tim PPI & Tim KP', 'INM 1–3, 3 ICRA, 5 Lap. PPI, 6 SKP, IKP & Budaya', 'Tepat / Blm', 'Tepat / Blm', 'Tepat / Blm', 'Tepat / Blm'], ['3', 'Tim MFK, K3, ManRisk, SKM & Audit', 'HVA/7 MFK, HRA/11 K3, FMEA, INM 6 SKM & Audit SOP', 'Tepat / Blm', 'Tepat / Blm', 'Tepat / Blm', 'Tepat / Blm']]
        )
    ];
}
