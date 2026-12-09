// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 2/8 JS: js/mutu-instruments.js (BARU)
// Berisi: Bank Preset Laporan Rutin Mandatori Melekat per Tim (Bulanan->TW)
//         & Lampiran Instrumen Pengukuran Akreditasi untuk Seluruh 13 Tab
// ==========================================================================

function buildMandatoryRoutineReports(tabId, yr) {
    yr = yr || (state && state.cfg && state.cfg.tahun) || '2027';

    if (tabId === 'klaster1') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: 'Ketatausahaan & Kepegawaian (Laporan <= Tgl 5)', tgt: '100%', tw1: '86%', tw2: '94%', tw3: '97%', tw4: '100%', ket: 'Kalender kendali digital menuntaskan keterlambatan laporan.' },
                { id: nextUid('rk'), sub: 'Manajemen Keuangan BLUD (Kesesuaian SPJ & RPK)', tgt: '>= 95%', tw1: '92%', tw2: '95%', tw3: '97%', tw4: '98%', ket: 'Realisasi SPJ selaras RPK bulanan tanpa temuan mayor.' },
                { id: nextUid('rk'), sub: 'Manajemen Mutu & SIK (Pemutakhiran Dashboard ILP)', tgt: '100%', tw1: '90%', tw2: '96%', tw3: '100%', tw4: '100%', ket: 'Pemutakhiran data profil & capaian rutin sebelum Lokmin.' }
            ]
        };
    }

    if (tabId === 'klaster2') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar (10T/K6)', tgt: '100%', tw1: '90%', tw2: '94%', tw3: '97%', tw4: '100%', ket: 'Deteksi dini K1 dan pelacakan kader meningkatkan cakupan K6.' },
                { id: nextUid('rk'), sub: 'Pelayanan Balita, Gizi & Imunisasi Dasar Lengkap (IDL)', tgt: '>= 95%', tw1: '89%', tw2: '92%', tw3: '95%', tw4: '97%', ket: 'Sweeping imunisasi di Posyandu menekan angka drop-out.' },
                { id: nextUid('rk'), sub: 'Kesehatan Remaja & UKS (Skrining Anemia & TTD Rematri)', tgt: '>= 90%', tw1: '84%', tw2: '88%', tw3: '91%', tw4: '93%', ket: 'Koordinasi UKS sekolah mempercepat distribusi TTD.' }
            ]
        };
    }

    if (tabId === 'klaster3') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: 'Skrining & Kontrol Rutin Hipertensi/DM Terkendali', tgt: '>= 85%', tw1: '75%', tw2: '81%', tw3: '86%', tw4: '89%', ket: 'Pengingat WA & kartu kontrol Prolanis meningkatkan kepatuhan.' },
                { id: nextUid('rk'), sub: 'Cakupan Skrining Kesehatan Lansia >= 60 Tahun', tgt: '>= 90%', tw1: '82%', tw2: '86%', tw3: '90%', tw4: '93%', ket: 'Integrasi Posyandu Lansia & kunjungan rumah berjalan rutin.' },
                { id: nextUid('rk'), sub: 'Pelayanan ODGJ Berat Sesuai Standar', tgt: '100%', tw1: '95%', tw2: '98%', tw3: '100%', tw4: '100%', ket: 'Kunjungan rumah pemantauan minum obat rutin terlaksana.' }
            ]
        };
    }

    if (tabId === 'klaster4') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', tgt: '>= 90%', tw1: '87%', tw2: '90%', tw3: '92%', tw4: '94%', ket: 'Pendampingan PMO & pelacakan mangkir menjaga kepatuhan OAT.' },
                { id: nextUid('rk'), sub: 'Investigasi Kontak Serumah Pasien TB Terkonfirmasi', tgt: '>= 90%', tw1: '78%', tw2: '85%', tw3: '90%', tw4: '94%', ket: 'Kolaborasi kader TB & bidan desa mempercepat kontak tracing.' },
                { id: nextUid('rk'), sub: 'Ketepatan & Kelengkapan Laporan SKDR Mingguan & Kesling', tgt: '100%', tw1: '96%', tw2: '98%', tw3: '100%', tw4: '100%', ket: 'Alert SKDR ditindaklanjuti PE < 24 jam.' }
            ]
        };
    }

    if (tabId === 'lintas') {
        return {
            rutin_klaster: [
                { id: nextUid('rk'), sub: 'Response Time Pelayanan IGD <= 5 Menit', tgt: '100%', tw1: '94%', tw2: '97%', tw3: '99%', tw4: '100%', ket: 'Triase cepat & tim cadangan jaga menghilangkan antrean kritis.' },
                { id: nextUid('rk'), sub: 'Kelengkapan Pengisian RME <= 24 Jam (Selaras IMPP)', tgt: '>= 95%', tw1: '82%', tw2: '90%', tw3: '95%', tw4: '97%', ket: 'Validasi wajib isi & review harian meningkatkan kelengkapan.' },
                { id: nextUid('rk'), sub: 'Waktu Tunggu Obat Non-Racikan <= 15 Mnt & Lab <= 60 Mnt', tgt: '>= 90%', tw1: '85%', tw2: '89%', tw3: '92%', tw4: '95%', ket: 'Pemisahan jalur racikan vs non-racikan mempercepat serah terima.' }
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
                { id: nextUid('pa'), area: 'INM 1: Kebersihan Tangan (5 Momen WHO — 200 peluang/bln)', tw1: '80,0%', tw2: '86,0%', tw3: '89,0%', tw4: '91,0%', rtl: 'Pertahankan papan skor mutu bulanan & handrub point of care.' },
                { id: nextUid('pa'), area: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', tw1: '95,0%', tw2: '98,7%', tw3: '100%', tw4: '100%', rtl: 'Stok buffer APD & audit supervisi mingguan.' },
                { id: nextUid('pa'), area: 'Dekontaminasi, Sterilisasi Alkes & Pemilahan Limbah B3', tw1: '91,0%', tw2: '95,5%', tw3: '98,0%', tw4: '100%', rtl: 'Cek indikator kimia autoclave & garis batas 3/4 safety box.' },
                { id: nextUid('pa'), area: 'Kewaspadaan Transmisi Airborne (Poli TB & Triase Batuk)', tw1: '86,0%', tw2: '92,0%', tw3: '96,0%', tw4: '99,0%', rtl: 'Pemeliharaan exhaust fan rutin & skrining batuk pintu masuk.' }
            ],
            rutin_ppi_pajanan: [
                { id: nextUid('ppj'), tgl: 'TW I–IV ' + yr, unit: 'Seluruh 14 Ruang Layanan', jns: 'Tertusuk Jarum (NSI) / Percikan Cairan Tubuh', tind: '0 kasus pajanan; SOP alur bilas, lapor <= 2 jam & PPP terpasang di IGD/Lab/Gigi.', st: 'Nihil' }
            ],
            rutin_ppi_diklat: [
                { id: nextUid('pdk'), keg: 'Refresing Praktik 6 Langkah, 5 Momen & Bundles HAIs (Lokmin)', sas: 'Seluruh Pegawai (55 Org)', jml: '55 Org (4x/Thn)', jdw: 'Mar, Jun, Sep, Des ' + yr, hsl: '98% lulus simulasi praktik & orientasi pegawai baru tuntas.' },
                { id: nextUid('pdk'), keg: 'Edukasi Etika Batuk & Kebersihan Tangan Pasien/Pengunjung', sas: 'Pasien & Keluarga', jml: '1.450 Org', jdw: 'Mingguan di Ruang Tunggu', hsl: 'Pengunjung batuk patuh memakai masker di area triase.' }
            ],
            rutin_ppi_klb: [
                { id: nextUid('pkl'), per: 'TW I–IV ' + yr, kjd: 'Surveilans Aktif Diare, Campak & ISPA Berat (SKDR)', rsp: 'Tidak terjadi KLB di fasilitas; ruang isolasi sementara & paket APD N95 siaga 24 jam.', st: 'Nihil KLB' }
            ]
        };
    }

    if (tabId === 'kp') {
        return {
            rutin_kp_skp: [
                { id: nextUid('ksk'), skp: SKP_BAKU[0], tgt: '100%', tw1: '93,3%', tw2: '97,7%', tw3: '100%', tw4: '100%', ket: 'INM 3 tercapai stabil 100% sejak TW III.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[1], tgt: '100%', tw1: '91,0%', tw2: '95,5%', tw3: '98,5%', tw4: '100%', ket: 'Stempel TBaK & SBAR diterapkan penuh pada nilai kritis.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[2], tgt: '100%', tw1: '96,0%', tw2: '98,0%', tw3: '100%', tw4: '100%', ket: 'Rak LASA terpisah, Tall Man Lettering & double check aktif.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[3], tgt: '100%', tw1: '98,0%', tw2: '100%', tw3: '100%', tw4: '100%', ket: 'Checklist time-out bedah minor & cabut gigi patuh 100%.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[4], tgt: '>= 85%', tw1: '80,0%', tw2: '86,0%', tw3: '89,0%', tw4: '91,0%', ket: 'Sinergi GERTAK-5M bersama Tim PPI.' },
                { id: nextUid('ksk'), skp: SKP_BAKU[5], tgt: '100%', tw1: '89,7%', tw2: '94,7%', tw3: '97,7%', tw4: '99,7%', ket: 'Skrining Get Up & Go & pita kuning risiko jatuh aktif.' }
            ],
            rutin_kp_edukasi: [
                { id: nextUid('ked'), topik: 'Hak & Kewajiban Pasien, Identifikasi Aktif & Pencegahan Jatuh', unit: 'Loket, Poli Lansia & Ranap', sas: 'Pasien & Keluarga', jml: '1.280 Org', ev: 'Pasien lansia/keluarga memahami penggunaan pita kuning & handrail.' },
                { id: nextUid('ked'), topik: 'Sosialisasi Budaya Just Culture & Alur Pelaporan IKP 2x24 Jam', unit: 'Seluruh Unit (Lokmin)', sas: '55 Pegawai', jml: '55 Org (2x/Thn)', ev: 'Kesadaran pelaporan KNC/KPCS meningkat tanpa rasa takut.' }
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
                { id: nextUid('mfi'), per: 'TW IV ' + yr, area: 'Seluruh Fasilitas & Utilitas Air/Listrik', tem: 'Seluruh utilitas, APAR, genset & IPAL berfungsi baik', tl: 'Pertahankan kartu kendali bulanan & jadwal kalibrasi ' + (parseInt(yr, 10) + 1), st: 'Aman/Laik' }
            ],
            rutin_mfk_7ind: [
                { id: nextUid('mf7'), ind: '1. Keselamatan & Keamanan Fasilitas (Inspeksi Fisik & CCTV/Akses)', tgt: '100%', tw1: '90%', tw2: '95%', tw3: '98%', tw4: '100%', ket: 'Kartu kendali inspeksi bulanan berjalan penuh.' },
                { id: nextUid('mf7'), ind: '2. Pengelolaan B3 & Limbah B3 (Manifest, TPS B3, IPAL & Spill Kit)', tgt: '100%', tw1: '88%', tw2: '95%', tw3: '100%', tw4: '100%', ket: 'Manifest pengangkut berizin & uji efluen IPAL memenuhi baku mutu.' },
                { id: nextUid('mf7'), ind: '3. Penanggulangan Bencana (HVA, Disaster Plan & Jalur Evakuasi)', tgt: '100%', tw1: '85%', tw2: '92%', tw3: '96%', tw4: '100%', ket: 'Simulasi evakuasi gempa & titik kumpul terlaksana.' },
                { id: nextUid('mf7'), ind: '4. Proteksi Kebakaran (Inspeksi APAR Bulanan & Simulasi Kode Merah)', tgt: '100%', tw1: '86%', tw2: '94%', tw3: '98%', tw4: '100%', ket: '12 unit APAR laik pakai & 55 pegawai latihan Kode Merah.' },
                { id: nextUid('mf7'), ind: '5. Peralatan Medis (Kalibrasi, Pemeliharaan Preventif & ASPAK)', tgt: '100%', tw1: '82%', tw2: '90%', tw3: '96%', tw4: '100%', ket: 'Kalibrasi BPFK & pembaruan data ASPAK tuntas.' },
                { id: nextUid('mf7'), ind: '6. Sistem Utilitas (Listrik PLN/Genset, Air Bersih, Gas Medis & UPS)', tgt: '100%', tw1: '92%', tw2: '96%', tw3: '98%', tw4: '100%', ket: 'Uji genset mingguan & cadangan BBM 48 jam terjaga.' },
                { id: nextUid('mf7'), ind: '7. Pendidikan & Pelatihan MFK Pegawai (Kode Merah/Evakuasi/B3)', tgt: '100%', tw1: '75%', tw2: '88%', tw3: '95%', tw4: '100%', ket: 'Seluruh 55 pegawai tersosialisasi peran tim tanggap darurat.' }
            ]
        };
    }

    if (tabId === 'k3') {
        return {
            rutin_k3_inspeksi: [
                { id: nextUid('k3i'), per: 'TW I–II ' + yr, unit: 'Lab, Farmasi, Poli Gigi & Genset', tem: '3 reagen baru belum ada MSDS tercetak; pencahayaan ruang arsip < 300 lux', tl: 'Lengkapi map MSDS B3 & ganti lampu LED 300 lux', st: 'Memenuhi' },
                { id: nextUid('k3i'), per: 'TW III–IV ' + yr, unit: '14 Ruang Layanan & Loket RME', tem: 'Seluruh rambu K3, MSDS, ergonomi & APD memenuhi standar', tl: 'Pertahankan inspeksi checklist 5 bahaya per triwulan', st: 'Memenuhi' }
            ],
            rutin_k3_sehat: [
                { id: nextUid('k3s'), keg: 'Pemeriksaan Kesehatan Berkala (MCU Internal: TD, GDS, Kolesterol, BMI)', sas: '55 Pegawai', cap: '53/55 (96,4%)', hsl: '6 pegawai terdeteksi faktor risiko hipertensi/dislipidemia — ditindaklanjuti konseling gizi & kontrol.' },
                { id: nextUid('k3s'), keg: 'Pengukuran Kebugaran Jasmani (Rockport) & Peregangan 10.00/14.00', sas: '55 Pegawai', cap: '52/55 (94,5%)', hsl: 'Kategori kebugaran Baik/Cukup 88%; keluhan nyeri punggung kerja menurun.' },
                { id: nextUid('k3s'), keg: 'Imunisasi Hepatitis B bagi Petugas Risiko Tinggi (IGD, Lab, Gigi, KIA)', sas: '24 Petugas Risiko Tinggi', cap: '24/24 (100%)', hsl: 'Seluruh petugas risiko tinggi terlindungi vaksinasi lengkap.' }
            ],
            rutin_k3_insiden: [
                { id: nextUid('k3n'), tgl: 'TW I–IV ' + yr, jns: 'Nihil', unit: 'Seluruh Unit', ur: '0 kasus Kecelakaan Kerja, 0 kasus PAK, dan 1 Near Miss lantai licin koridor yang segera ditangani dengan karpet anti-slip.', st: 'Tuntas' }
            ],
            rutin_k3_11ind: [
                { id: nextUid('k11'), ind: '1. Kepatuhan Pengenalan & Pengendalian Bahaya (HRA K3)', tgt: '100%', tw1: '84%', tw2: '90%', tw3: '95%', tw4: '98%', ket: 'Checklist 5 kategori bahaya berjalan rutin.' },
                { id: nextUid('k11'), ind: '2. Penerapan Kewaspadaan Standar & APD K3 Petugas', tgt: '100%', tw1: '94%', tw2: '98%', tw3: '100%', tw4: '100%', ket: 'Sinergi audit APD dengan Tim PPI.' },
                { id: nextUid('k11'), ind: '3. Penerapan Prinsip Ergonomi (Posisi Kerja & Angkat Pasien)', tgt: '>= 90%', tw1: '78%', tw2: '85%', tw3: '90%', tw4: '94%', ket: 'Peregangan bersama & penataan kursi loket/RME.' },
                { id: nextUid('k11'), ind: '4. Cakupan Pemeriksaan Kesehatan Berkala (MCU) Pegawai', tgt: '>= 90%', tw1: '40%', tw2: '75%', tw3: '92%', tw4: '96,4%', ket: 'Dilaksanakan bertahap via Lab Internal.' },
                { id: nextUid('k11'), ind: '5. Cakupan Vaksinasi Hepatitis B Petugas Berisiko Tinggi', tgt: '100%', tw1: '92%', tw2: '96%', tw3: '100%', tw4: '100%', ket: 'Seluruh 24 petugas klinis risiko tinggi tervaksin.' },
                { id: nextUid('k11'), ind: '6. Pelaksanaan Pembudayaan PHBS & Kebugaran Jasmani di Fasyankes', tgt: '>= 90%', tw1: '82%', tw2: '88%', tw3: '92%', tw4: '94,5%', ket: 'Senam Jumat & tes Rockport semesteran.' },
                { id: nextUid('k11'), ind: '7. Pengelolaan B3 & Kelengkapan Lembar MSDS/LDKB', tgt: '100%', tw1: '75%', tw2: '90%', tw3: '98%', tw4: '100%', ket: 'Map MSDS lengkap di Lab, Farmasi & TPS B3.' },
                { id: nextUid('k11'), ind: '8. Pencegahan & Pengendalian Kebakaran (Kesiapan Tim K3)', tgt: '100%', tw1: '86%', tw2: '94%', tw3: '98%', tw4: '100%', ket: 'Terintegrasi latihan Kode Merah bersama MFK.' },
                { id: nextUid('k11'), ind: '9. Pengelolaan Sarana Prasarana & Lingkungan Kerja (Cahaya/Bising)', tgt: '>= 90%', tw1: '82%', tw2: '88%', tw3: '94%', tw4: '97%', ket: 'Penggantian lampu LED >= 300 lux & ear plug genset.' },
                { id: nextUid('k11'), ind: '10. Pengelolaan Peralatan Medis dari Aspek K3 (Laik & Aman Listrik)', tgt: '100%', tw1: '88%', tw2: '94%', tw3: '98%', tw4: '100%', ket: 'Pengecekan grounding & kabel alkes rutin.' },
                { id: nextUid('k11'), ind: '11. Pencatatan & Pelaporan KAK, PAK & Near Miss (Zero NSI)', tgt: '100%', tw1: '90%', tw2: '95%', tw3: '100%', tw4: '100%', ket: 'Zero NSI/KAK/PAK; near miss tertangani < 24 jam.' }
            ]
        };
    }

    if (tabId === 'manrisk') {
        return {
            rutin_mr_reaktif: [
                { id: nextUid('mrr'), tgl: '18 Mar ' + yr, unit: 'Loket & Poli (SIK)', kjd: 'Gangguan jaringan internet RME selama 45 menit saat jam puncak', inv: 'Koneksi ISP tunggal terputus; belum segera pindah modem cadangan', tl: 'Aktivasi modem backup 4G otomatis & uji coba SOP form darurat' },
                { id: nextUid('mrr'), tgl: '12 Agu ' + yr, unit: 'Klaster 2 (Imunisasi)', kjd: 'Fluktuasi listrik hampir menurunkan suhu kulkas vaksin mendekati 8°C', inv: 'Genset sempat delay 3 menit saat beban puncak', tl: 'Pemasangan UPS khusus cold chain & alarm suhu digital SMS/suara' }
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
                { id: nextUid('mrf'), prs: 'Pelayanan Sampel Laboratorium', rpn1: '140', tw2: '50', tw4: '20', ev: 'Penurunan RPN 86%; pelabelan barcode di depan pasien 100%.' }
            ]
        };
    }

    if (tabId === 'skm') {
        return {
            rutin_skm_aduan: [
                { id: nextUid('ska'), per: 'TW I ' + yr, jml: '4', hj: '3', kn: '1', mr: '0', sla: '100%', ket: 'Penambahan petugas loket Senin pagi menurunkan waktu tunggu.' },
                { id: nextUid('ska'), per: 'TW II ' + yr, jml: '3', hj: '2', kn: '1', mr: '0', sla: '100%', ket: 'Pemisahan jalur obat racikan & papan estimasi waktu tunggu.' },
                { id: nextUid('ska'), per: 'TW III ' + yr, jml: '2', hj: '1', kn: '0', mr: '1', sla: '100%', ket: 'Aduan merah IGD diklarifikasi < 24 jam & penguatan SBAR.' },
                { id: nextUid('ska'), per: 'TW IV ' + yr, jml: '2', hj: '2', kn: '0', mr: '0', sla: '100%', ket: 'Kursi prioritas lansia ditambah; IKM naik menjadi 88,4 (Mutu A).' }
            ]
        };
    }

    if (tabId === 'audit') {
        return {
            rutin_audit_progres: [
                { id: nextUid('rap'), sik: 'Siklus I (Mei ' + yr + ')', unit: '5 Klaster ILP, PPI, KP, MFK & IMPP', may: '2', min: '2', cls: '92%', ket: 'Dibahas pada RTM Semester I Juni ' + yr + '.' },
                { id: nextUid('rap'), sik: 'Siklus II (Nov ' + yr + ')', unit: '5 Klaster ILP, K3, ManRisk & SKM', may: '0', min: '2', cls: '100%', ket: 'Seluruh temuan Closed <= 30 hari & dilaporkan pada RTM Semester II.' }
            ]
        };
    }

    return {};
}

// ==========================================================================
// BANK LAMPIRAN INSTRUMEN PENGUKURAN AKREDITASI UNTUK SETIAP TIM (13 TAB)
// ==========================================================================

function _mkInstrLamp(judul, intro, outro, orient, tblTitle, cols, rows) {
    return {
        judul: judul, intro: intro, outro: outro, orientation: orient || 'portrait',
        tables: [{ judul: tblTitle, cols: cols, rows: rows }]
    };
}

function buildTeamInstrumentLampirans(tabId, yr) {
    yr = yr || (state && state.cfg && state.cfg.tahun) || '2027';

    if (tabId === 'klaster1') {
        return [
            _mkInstrLamp(
                'INSTRUMEN PENGUKURAN & VALIDASI CAPAIAN MUTU KLASTER 1 (MANAJEMEN)',
                'Digunakan setiap bulan oleh PJ Mutu Klaster 1 untuk mengukur ketepatan laporan rutin, realisasi SPJ BLUD, dan pemutakhiran dashboard SIK/ILP.',
                'Catatan Pengisian: Beri tanda (v) pada kolom Ya/Tidak. Capaian (%) = (Jumlah Ya / Total Unit Dinilai) × 100%.',
                'portrait',
                'Formulir Ceklis Validasi Indikator Mutu Klaster 1',
                ['No', 'Unit / Sub-Klaster', 'Indikator Diukur', 'Tgl Terima / Bukti', 'Sesuai Standar (Ya/Tdk)', 'Catatan Verifikator'],
                [['1', 'Ketatausahaan & Kepegawaian', 'Laporan rutin <= tgl 5', '..../..../' + yr, 'Ya / Tdk', ''], ['2', 'Keuangan BLUD', 'Kesesuaian SPJ & RPK', '..../..../' + yr, 'Ya / Tdk', ''], ['3', 'SIK & Mutu', 'Update Dashboard ILP', '..../..../' + yr, 'Ya / Tdk', '']]
            )
        ];
    }

    if (tabId === 'klaster2') {
        return [
            _mkInstrLamp(
                'INSTRUMEN AUDIT KEPATUHAN PELAYANAN ANC 10T & K6 (INM 5) — KLASTER 2',
                'Instrumen audit bulanan berdasarkan kohort KIA/RME untuk menilai kepatuhan pelayanan Antenatal Care (ANC) ibu hamil sesuai standar PMK 30/2022.',
                'Rumus INM 5 = (Jumlah ibu hamil yang mendapat pelayanan ANC 10T & K6 sesuai standar / Total sasaran ibu hamil) × 100%. Target: 100%.',
                'portrait',
                'Formulir Observasi / Telusur Kohort ANC Sesuai Standar (INM 5)',
                ['No', 'Inisial Ibu / No. RM', 'Kunjungan (K1–K6)', '10T Lengkap (Ya/Tdk)', 'Deteksi RESTI & USG', 'Kesimpulan Standar'],
                [['1', '', 'K1 / K2 / K3 / K4 / K5 / K6', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Belum'], ['2', '', 'K1 / K2 / K3 / K4 / K5 / K6', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Belum'], ['3', '', 'K1 / K2 / K3 / K4 / K5 / K6', 'Ya / Tdk', 'Ya / Tdk', 'Sesuai / Belum']]
            )
        ];
    }

    if (tabId === 'klaster3') {
        return [
            _mkInstrLamp(
                'INSTRUMEN PENGUKURAN KEPATUHAN KONTROL PTM & SKRINING LANSIA — KLASTER 3',
                'Instrumen bulanan Klaster 3 untuk memverifikasi kontrol rutin pasien hipertensi/DM terkendali dan cakupan skrining kesehatan lansia >= 60 tahun.',
                'Rumus Capaian = (Jumlah pasien PTM/Lansia mendapat layanan standar / Total sasaran terdaftar) × 100%.',
                'portrait',
                'Formulir Audit Layanan PTM & Skrining Lansia Terpadu',
                ['No', 'Inisial Pasien / RM', 'Kategori (HT/DM/Lansia)', 'Kontrol Rutin / Skrining', 'TD / GDS Terkendali', 'Keterangan Tindak Lanjut'],
                [['1', '', 'HT / DM / Lansia', 'Ya / Tdk', 'Ya / Tdk', ''], ['2', '', 'HT / DM / Lansia', 'Ya / Tdk', 'Ya / Tdk', ''], ['3', '', 'HT / DM / Lansia', 'Ya / Tdk', 'Ya / Tdk', '']]
            )
        ];
    }

    if (tabId === 'klaster4') {
        return [
            _mkInstrLamp(
                'INSTRUMEN PENGUKURAN KEBERHASILAN PENGOBATAN TB SO (INM 4) & KONTAK TRACING',
                'Instrumen evaluasi kohort SITB untuk menghitung Angka Keberhasilan Pengobatan TB SO (PMK 30/2022) dan cakupan investigasi kontak serumah.',
                'Rumus INM 4 = (Jumlah pasien TB SO sembuh + pengobatan lengkap / Total kohort TB SO) × 100%. Target >= 90%.',
                'portrait',
                'Formulir Audit Kohort TB SO (INM 4) & Investigasi Kontak Serumah',
                ['No', 'No. Reg SITB / Inisial', 'Tgl Mulai OAT', 'Hasil Akhir (Sembuh/Lengkap/DO)', 'Kontak Serumah Diperiksa', 'Keterangan PMO'],
                [['1', '', '..../..../' + yr, 'Sembuh / Lengkap / DO', '.... / .... Org', ''], ['2', '', '..../..../' + yr, 'Sembuh / Lengkap / DO', '.... / .... Org', ''], ['3', '', '..../..../' + yr, 'Sembuh / Lengkap / DO', '.... / .... Org', '']]
            )
        ];
    }

    if (tabId === 'lintas') {
        return [
            _mkInstrLamp(
                'INSTRUMEN PENGUKURAN RESPONSE TIME IGD, WAKTU TUNGGU OBAT & KELENGKAPAN RME',
                'Digunakan bulanan oleh PJ Lintas Klaster untuk mengukur mutu layanan gawat darurat, farmasi, laboratorium, dan kelengkapan RME <= 24 jam.',
                'Standar Acuan: Response Time IGD <= 5 menit (100%), Obat Non-Racikan <= 15 menit (>= 90%), Kelengkapan RME <= 24 jam (>= 95%).',
                'portrait',
                'Formulir Pencatatan Mutu Klinis Lintas Klaster',
                ['No', 'Tanggal / Unit', 'No. RM Pasien', 'Waktu Datang / Resep', 'Waktu Dilayani / Selesai', 'Durasi / Status Standar'],
                [['1', 'IGD', '', '00:00', '00:00', '.... mnt (Memenuhi/Tdk)'], ['2', 'Farmasi', '', '00:00', '00:00', '.... mnt (Memenuhi/Tdk)'], ['3', 'RME / Poli', '', '..../....', 'SOAP/ICD10/TTE', 'Lengkap / Belum']]
            )
        ];
    }

    if (tabId === 'ppi') {
        return [
            _mkInstrLamp(
                'INSTRUMEN OBSERVASI KEPATUHAN KEBERSIHAN TANGAN 5 MOMEN WHO (INM 1)',
                'Digunakan observer PPI terlatih minimal 200 peluang/bulan di seluruh 14 ruang layanan (PMK 30/2022 & PMK 27/2017).',
                'Keterangan Momen: M1=Sblm kontak pasien; M2=Sblm aseptik; M3=Stlh cairan tubuh; M4=Stlh kontak pasien; M5=Stlh lingkungan. Rumus = (Total Patuh HR/HW / Total Peluang) × 100%. Target >= 85%.',
                'portrait',
                'Formulir Audit Observasi Kebersihan Tangan (INM 1)',
                ['No', 'Ruang / Profesi', 'Momen (M1–M5)', 'Tindakan (HR / HW / Miss)', '6 Langkah Benar', 'Patuh (Ya/Tdk)'],
                [['1', 'Poli Umum / Dokter', 'M1 / M2 / M3 / M4 / M5', 'HR / HW / Miss', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'IGD / Perawat', 'M1 / M2 / M3 / M4 / M5', 'HR / HW / Miss', 'Ya / Tdk', 'Ya / Tdk'], ['3', 'KIA / Bidan', 'M1 / M2 / M3 / M4 / M5', 'HR / HW / Miss', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN OBSERVASI KEPATUHAN PENGGUNAAN APD (INM 2)',
                'Mengukur kepatuhan petugas mengenakan APD sesuai indikasi transmisi dan jenis tindakan klinis (Target 100%).',
                'Rumus INM 2 = (Jumlah petugas patuh menggunakan APD sesuai indikasi / Total petugas diamati) × 100%.',
                'portrait',
                'Formulir Audit Kepatuhan Penggunaan APD (INM 2)',
                ['No', 'Ruang / Unit', 'Jenis Tindakan', 'APD Wajib Sesuai Indikasi', 'Terpakai Lengkap', 'Patuh (Ya/Tdk)'],
                [['1', 'IGD / Tindakan', 'Rawat Luka / Infus', 'Masker, Sarung Tangan, Apron', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'Poli Gigi', 'Tindakan Aerosol', 'Masker, Face Shield, Sarung Tangan, Gaun', 'Ya / Tdk', 'Ya / Tdk'], ['3', 'Poli TB / Lab', 'Pengambilan Sputum/Darah', 'N95/Masker Bedah, Sarung Tangan, Jas Lab', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN SURVEILANS HAIs, BUNDLES & LAPORAN INSIDEN PAJANAN PPI',
                'Formulir harian pemantauan risiko infeksi (Phlebitis, IDO, ISK) serta pencatatan kejadian pajanan benda tajam/cairan tubuh.',
                'Jika terjadi pajanan (NSI/percikan): lakukan bilas air mengalir, lapor Tim PPI <= 2 jam, dan ikuti alur Profilaksis Pasca Pajanan (PPP).',
                'portrait',
                'Formulir Surveilans Bundles HAIs & Kejadian Pajanan',
                ['No', 'Tgl / Ruang', 'Inisial Pasien / Petugas', 'Tindakan / Jenis Pajanan', 'Elemen Bundles / Tanda Infeksi', 'Tindak Lanjut / PPP'],
                [['1', 'Ranap / IGD', '', 'Infus / Kateter / Luka', 'Tgl pasang, dressing, kemerahan (Ya/Tdk)', ''], ['2', 'Unit Pajanan', '', 'NSI / Percikan Mukosa', 'Sumber pajanan & status HBsAg/HIV', 'Bilas + Lapor <= 2 jam']]
            )
        ];
    }

    if (tabId === 'kp') {
        return [
            _mkInstrLamp(
                'INSTRUMEN PELAPORAN SKP 1: KETEPATAN IDENTIFIKASI PASIEN (INM 3)',
                'Digunakan bulanan oleh Tim Keselamatan Pasien untuk mengukur kepatuhan verifikasi minimal 2 identitas aktif (Nama Lengkap & Tanggal Lahir) sebelum pemberian obat, pengambilan sampel, atau tindakan klinis.',
                'Rumus INM 3 / SKP 1 = (Jumlah prosedur/tindakan dengan identifikasi benar / Total prosedur diamati) × 100%. Target: 100%.',
                'portrait',
                'Formulir Observasi Ketepatan Identifikasi Pasien (SKP 1 / INM 3)',
                ['No', 'Tanggal / Unit', 'Jenis Layanan (Obat/Lab/Tindakan)', 'Tanya Nama Aktif (Ya/Tdk)', 'Tanya Tgl Lahir / RM (Ya/Tdk)', 'Patuh 100% (Ya/Tdk)'],
                [['1', 'Farmasi', 'Penyerahan Obat', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['2', 'Laboratorium', 'Pengambilan Sampel', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk'], ['3', 'IGD / Ranap', 'Pemberian Injeksi / Tindakan', 'Ya / Tdk', 'Ya / Tdk', 'Ya / Tdk']]
            ),
            _mkInstrLamp(
                'INSTRUMEN AUDIT KEPATUHAN SKP 2 s.d. SKP 6 (SBAR/TBaK, LASA/HAM, TIME-OUT & RISIKO JATUH)',
                'Formulir audit terpadu bulanan untuk memantau Sasaran Keselamatan Pasien 2, 3, 4, 5, dan 6 pada seluruh ruang pelayanan.',
                'Setiap ketidaksesuaian pada elemen SKP wajib segera dikoreksi langsung di unit dan dicatat dalam RTL triwulanan.',
                'portrait',
                'Formulir Audit Kepatuhan SKP 2–6',
                ['No', 'Sasaran (SKP)', 'Elemen Penilaian Kunci', 'Unit Diobservasi', 'Hasil (Sesuai/Tdk)', 'Catatan / RTL'],
                [['1', 'SKP 2 (Komunikasi)', 'Pelaporan nilai kritis dicatat SBAR & distempel TBaK', 'IGD / Lab / Ranap', 'Sesuai / Tdk', ''], ['2', 'SKP 3 (Obat HAM/LASA)', 'Obat LASA terpisah, berlabel Tall Man & double check', 'Farmasi / IGD', 'Sesuai / Tdk', ''], ['3', 'SKP 4 (Tepat Prosedur)', 'Checklist time-out bedah minor / cabut gigi lengkap', 'Poli Gigi / IGD', 'Sesuai / Tdk', ''], ['4', 'SKP 6 (Risiko Jatuh)', 'Skrining Get Up & Go di pendaftaran & pita kuning terpasang', 'Loket / Lansia / Ranap', 'Sesuai / Tdk', '']]
            ),
            _mkInstrLamp(
                'FORMULIR PELAPORAN INSIDEN KESELAMATAN PASIEN (IKP 2×24 JAM) & SURVEI BUDAYA KP',
                'Formulir standar pelaporan internal IKP (Sentinel, KTD, KTC, KNC, KPCS) bersifat rahasia dan non-punitive (tidak menyalahkan) serta kisi-kisi evaluasi Budaya KP tahunan.',
                'Batas waktu pelaporan IKP: maksimal 2×24 jam ke Tim KP. Grading Biru/Hijau -> Investigasi Sederhana (<= 14 hr); Kuning/Merah -> RCA (<= 45 hr).',
                'portrait',
                'Formulir Laporan Internal Insiden Keselamatan Pasien (IKP)',
                ['No', 'Komponen Laporan IKP', 'Isian Pelapor (Rahasia / Non-Punitive)'],
                [['1', 'Tanggal, Jam & Lokasi Kejadian', 'Tgl: ..../..../' + yr + ' | Jam: ....:.... WIB | Unit: ............................'], ['2', 'Jenis Insiden & Pasien Terdampak', 'Sentinel / KTD / KTC / KNC / KPCS | Inisial & Umur Pasien: ..................'], ['3', 'Kronologi Singkat Kejadian', '....................................................................................'], ['4', 'Tindakan Segera & Grading Awal', 'Tindakan: ......................... | Pita Grading: Biru / Hijau / Kuning / Merah']]
            )
        ];
    }

    if (tabId === 'mfk') {
        return [
            _mkInstrLamp(
                'INSTRUMEN CHECKLIST INSPEKSI KESELAMATAN, KEAMANAN FASILITAS, APAR & UTILITAS (MFK)',
                'Digunakan setiap bulan oleh Tim MFK untuk menginspeksi gedung, APAR, genset, air bersih, TPS B3, IPAL, dan jalur evakuasi.',
                'Temuan tidak laik pakai wajib segera dilaporkan ke Pimpinan dan ditindaklanjuti pada RPK/pemeliharaan BLUD.',
                'portrait',
                'Formulir Inspeksi Bulanan 7 Program Utama MFK',
                ['No', 'Objek Inspeksi MFK', 'Standar Kelayakan', 'Kondisi (Laik/Tidak)', 'Tindak Lanjut & Batas Waktu'],
                [['1', 'APAR (12 Unit)', 'Tekanan hijau, pin tersegel, belum kedaluwarsa, bebas halangan', 'Laik / Tidak', ''], ['2', 'Genset & UPS RME/Cold Chain', 'Uji nyala mingguan normal, BBM >= 48 jam, aki baik', 'Laik / Tidak', ''], ['3', 'TPS B3, IPAL & Spill Kit', 'Terkunci, logbook manifest lengkap, spill kit utuh, IPAL lancar', 'Laik / Tidak', ''], ['4', 'Jalur Evakuasi & Titik Kumpul', 'Rambu terbaca jelas, koridor bebas hambatan, pintu darurat lancar', 'Laik / Tidak', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN KARTU KENDALI KALIBRASI & PEMELIHARAAN PERALATAN MEDIS (ASPAK)',
                'Memantau status laik pakai, jadwal pemeliharaan preventif, dan masa berlaku sertifikat kalibrasi BPFK untuk seluruh alkes wajib uji.',
                'Pastikan stiker hijau (Laik Pakai & Terkalibrasi) terpasang pada setiap alat medis aktif.',
                'portrait',
                'Formulir Monitoring Kalibrasi & Pemeliharaan Alkes',
                ['No', 'Nama Alkes & Ruang', 'No. Inventaris / ASPAK', 'Tgl Kalibrasi Terakhir', 'Jatuh Tempo Berikutnya', 'Status (Laik/Rusak)'],
                [['1', 'Autoclave / Sterilisator', '', '..../..../' + yr, '..../....', 'Laik / Rusak'], ['2', 'Tensimeter / Timbangan / EKG', '', '..../..../' + yr, '..../....', 'Laik / Rusak'], ['3', 'Kulkas Vaksin (Cold Chain)', '', '..../..../' + yr, '..../....', 'Laik / Rusak']]
            )
        ];
    }

    if (tabId === 'k3') {
        return [
            _mkInstrLamp(
                'INSTRUMEN CHECKLIST INSPEKSI K3 BERKALA RUANG LAYANAN (5 KATEGORI BAHAYA)',
                'Digunakan triwulanan oleh Tim K3 untuk memeriksa pemenuhan aspek Fisik, Kimia, Biologi, Ergonomi, dan Psikososial sesuai PMK 52/2018.',
                'Rekap persentase kepatuhan per ruang menjadi dasar pengisian laporan 11 Indikator K3 Fasyankes.',
                'portrait',
                'Formulir Inspeksi K3 Ruang Pelayanan',
                ['No', 'Kategori Bahaya K3', 'Kriteria Pemeriksaan Lapangan', 'Memenuhi (Ya/Tdk)', 'Rekomendasi Pengendalian'],
                [['1', 'Fisik', 'Pencahayaan >= 300 lux, kebisingan genset terkendali, kabel aman', 'Ya / Tdk', ''], ['2', 'Kimia', 'Bahan B3 berlabel, tersedia MSDS/LDKB, ventilasi/exhaust aktif', 'Ya / Tdk', ''], ['3', 'Biologi', 'Safety box <= 3/4, tidak ada recapping, APD standar tersedia', 'Ya / Tdk', ''], ['4', 'Ergonomi & Psikososial', 'Kursi/meja ergonomis, poster peregangan terpasang, jadwal shift adil', 'Ya / Tdk', '']]
            ),
            _mkInstrLamp(
                'INSTRUMEN PEMANTAUAN KESEHATAN, KEBUGARAN KARYAWAN & PELAPORAN KAK / PAK / NEAR MISS',
                'Formulir rekap MCU berkala, tes kebugaran Rockport, vaksinasi Hepatitis B, serta pelaporan insiden Kecelakaan Kerja, PAK, dan Near Miss.',
                'Setiap insiden KAK/PAK/Near Miss wajib dicatat maksimal 1×24 jam dan ditindaklanjuti pengendalian sumber bahayanya.',
                'portrait',
                'Formulir Pemantauan Kesehatan Karyawan & Insiden K3',
                ['No', 'Nama / Unit Pegawai', 'Hasil MCU & Kebugaran', 'Status Vaksin Hep-B', 'Riwayat KAK/PAK/Near Miss', 'Tindak Lanjut K3'],
                [['1', '', 'Normal / Perlu Kontrol | Bugar', 'Lengkap / Belum', 'Nihil / Ada', ''], ['2', '', 'Normal / Perlu Kontrol | Bugar', 'Lengkap / Belum', 'Nihil / Ada', ''], ['3', '', 'Normal / Perlu Kontrol | Bugar', 'Lengkap / Belum', 'Nihil / Ada', '']]
            )
        ];
    }

    if (tabId === 'manrisk') {
        return [
            _mkInstrLamp(
                'INSTRUMEN IDENTIFIKASI RISIKO UNIT, INVESTIGASI RISIKO REAKTIF & PEMANTAUAN FMEA',
                'Formulir operasional bagi seluruh Klaster ILP untuk melaporkan risiko baru/reaktif serta memantau efektivitas redesain FMEA setiap semester.',
                'Skoring Risiko = Probabilitas (1–5) × Dampak (1–5). Risiko Tinggi (>=10) dan Ekstrem (>=15) wajib dibuatkan rencana mitigasi prioritas.',
                'portrait',
                'Formulir Laporan Risiko Reaktif & Pemantauan FMEA',
                ['No', 'Tanggal / Klaster', 'Uraian Risiko / Kejadian Reaktif', 'Skor P×D / RPN', 'Aksi Mitigasi / Redesain', 'Skor Residual & Status'],
                [['1', '..../..../' + yr, '', 'P:.. × D:.. = ..', '', 'Terkendali / Proses'], ['2', '..../..../' + yr, '', 'S:.. × O:.. × D:..', '', 'Terkendali / Proses']]
            )
        ];
    }

    if (tabId === 'skm') {
        return [
            _mkInstrLamp(
                'INSTRUMEN KUESIONER SURVEI KEPUASAN MASYARAKAT — 9 UNSUR (INM 6 / PERMENPANRB 14/2017)',
                'Digunakan pada survei harian (QR Code) maupun survei periodik semesteran untuk menghitung nilai IKM skala 0–100 (Target >= 76,61).',
                'Skala Penilaian: 1 = Tidak Sesuai/Buruk, 2 = Kurang Sesuai, 3 = Sesuai/Baik, 4 = Sangat Sesuai/Sangat Baik. IKM = Total (NRR × 0,111) × 25.',
                'portrait',
                'Kuesioner 9 Unsur Pelayanan SKM (INM 6)',
                ['Kode', 'Unsur Pelayanan (PermenPANRB 14/2017)', 'Pertanyaan Ringkas Responden', 'Pilihan Skor (Lingkari)'],
                SKM_BAKU.map(function (u) {
                    return [u[0], u[1], 'Bagaimana pendapat Saudara tentang ' + u[1].toLowerCase() + ' pelayanan di Puskesmas ini?', '1  |  2  |  3  |  4'];
                })
            ),
            _mkInstrLamp(
                'INSTRUMEN REGISTER PENERIMAAN & PENYELESAIAN PENGADUAN PELANGGAN',
                'Formulir pencatatan keluhan dari seluruh kanal (Kotak Saran, WA Resmi, Tatap Muka/CS, SP4N-LAPOR, Media Sosial) beserta SLA grading warna.',
                'SLA Respon: Hijau <= 7 hari kerja | Kuning <= 3 hari kerja | Merah <= 1×24 jam (klarifikasi segera).',
                'portrait',
                'Formulir Register Pengaduan Pelanggan',
                ['No', 'Tgl & Kanal', 'Unit Terkait', 'Ringkasan Keluhan', 'Grading (H/K/M)', 'Tindak Lanjut & Tgl Selesai'],
                [['1', '..../..../' + yr, '', '', 'H / K / M', ''], ['2', '..../..../' + yr, '', '', 'H / K / M', '']]
            )
        ];
    }

    if (tabId === 'audit') {
        return [
            _mkInstrLamp(
                'INSTRUMEN DAFTAR TILIK AUDIT KEPATUHAN SOP & LEMBAR KETIDAKSESUAIAN (LKS)',
                'Digunakan oleh Tim Auditor Internal saat telusur lapangan terhadap SOP indikator wajib (INM, IMPP, PPI) dan indikator prioritas (IMPEL/Risiko).',
                'Setiap ketidaksesuaian Mayor/Minor wajib diterbitkan LKS dan diverifikasi penutupannya (Closed) maksimal 30 hari kerja.',
                'portrait',
                'Formulir Lembar Ketidaksesuaian (LKS) & Verifikasi RTL Audit Internal',
                ['No', 'Komponen LKS Audit Internal', 'Isian Auditor & Auditee'],
                [['1', 'Unit Auditee & Judul SOP Diaudit', 'Unit: ............................ | SOP: ............................................'], ['2', 'Indikator Mutu Acuan (INM/IMPP/PPI/IMPEL)', '....................................................................................'], ['3', 'Fakta Temuan & Kategori (Mayor/Minor)', '....................................................................................'], ['4', 'Akar Masalah & RTL Auditee (Target <= 30 hr)', '....................................................................................'], ['5', 'Hasil Verifikasi Auditor & Status', 'Tgl Verifikasi: ..../..../' + yr + ' | Status: Closed (Tuntas) / Open (Proses)']]
            )
        ];
    }

    // TAB 13: LAPORAN INDUK KETUA TIM MUTU
    return [
        _mkInstrLamp(
            'BERITA ACARA KESEPAKATAN PENETAPAN IMPP LINTAS TIM MUTU TAHUN ' + yr,
            'Dokumentasi kesepakatan bersama antara Kepala Puskesmas, Ketua Tim Mutu, 5 Tim Mutu Klaster ILP, dan seluruh Koordinator Program Khusus dalam menetapkan Indikator Mutu Prioritas Puskesmas (IMPP) metode 3H+1P.',
            'IMPP terpilih wajib disusun Profil Indikator Mutunya, dipantau bulanan oleh unit pelaksana, dan diaudit oleh Tim Audit Internal.',
            'portrait',
            'Daftar Hadir & Kesepakatan Penetapan IMPP Lintas Tim',
            ['No', 'Jabatan / Perwakilan Tim', 'Nama Pejabat / Koordinator', 'Persetujuan IMPP', 'Tanda Tangan'],
            [['1', 'Kepala Puskesmas', (state.cfg && state.cfg.kaPuskesmas) || '', 'Setuju', '1. .............'], ['2', 'Ketua Tim Mutu', (state.cfg && state.cfg.pjNama) || '', 'Setuju', '2. .............'], ['3', 'Perwakilan PJ Klaster 1–4 & Lintas Klaster', 'Seluruh PJ Klaster ILP', 'Setuju', '3. .............'], ['4', 'Koordinator PPI, KP, MFK, K3, ManRisk, SKM & Audit', 'Seluruh Koordinator Tim', 'Setuju', '4. .............']]
        )
    ];
}
