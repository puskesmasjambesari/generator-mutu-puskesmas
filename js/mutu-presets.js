// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v2.0 by Anwar Hidayat
// FILE 2/7 JS: js/mutu-presets.js
// Berisi: Mesin Preset Kontinuitas Penuh TQM (PDCA–SDCA) untuk Seluruh
//         15 Tab Mutu (INM, IMPP, IMPEL 5 Klaster ILP, PPI/ICRA, KP,
//         MFK/HVA, K3/HRA, ManRisk/FMEA, Keluhan/SKM, Audit/RTM & Induk)
// ==========================================================================

function _populateFullTqmCycle(tabId, cfg) {
    var d = state.tabs[tabId];
    var t = getTabDef(tabId);
    if (!d || !t) return;

    var yr = state.cfg.tahun || '2027';
    var yrData = state.cfg.tahunData || '2026';
    var pusk = state.cfg.puskesmas || 'UPTD PUSKESMAS JAMBESARI';
    var u = cfg.unit !== undefined ? cfg.unit : '%';

    d.pj = cfg.pj || t.pj;
    d.penyusun = cfg.pj || t.pj;
    d.tanggal = getTodayISO();

    // 1. BAB I: PENDAHULUAN (A. Latar Belakang, B. Tujuan, C. Manfaat, D. Dasar Hukum)
    d.pendahuluan = {
        latarBelakang: 'Penyelenggaraan ' + t.nama + ' merupakan pilar wajib tata kelola mutu layanan primer di ' + pusk + ' sesuai amanat ' + t.reg + '. Transformasi Integrasi Layanan Primer (ILP) menuntut setiap Tim Mutu Klaster dan koordinator program khusus melaksanakan pengukuran, analisis kesenjangan, mitigasi risiko, dan perbaikan berkelanjutan berbasis bukti.\n\nBerdasarkan evaluasi capaian data dasar Tahun ' + yrData + ', ditemukan kesenjangan prioritas pada indikator ' + cfg.indikator + ' yang baru mencapai ' + formatNumberID(cfg.base) + u + ' dari target standar ' + formatNumberID(cfg.target) + u + '. Dokumen ini menyusun siklus utuh Total Quality Management (PDCA–SDCA) mulai dari instrumen khusus mutu, penentuan prioritas, pendalaman 5 Whys, implementasi, monitoring bulanan/triwulanan, evaluasi tahunan, hingga pembakuan standar baru.',
        tujuan: '1. Tujuan Umum: Meningkatkan kinerja ' + t.nama + ' secara terukur dan berkelanjutan guna menjamin keselamatan pasien dan mutu pelayanan di ' + pusk + '.\n2. Tujuan Khusus:\n   a. Melaksanakan pengukuran instrumen khusus ' + t.short + ' dan menyusun profil indikator mutu terstandar.\n   b. Menetapkan prioritas masalah (' + (cfg.usgMethod === 'usg' ? 'USG' : 'USGF') + '), analisis PQCDSME, akar penyebab 5 Whys, seleksi solusi CARL, dan rencana perbaikan 5W+2H beserta Intermediate Target serta Initial Goal.\n   c. Melaksanakan implementasi, monitoring bulanan/triwulanan, evaluasi tahunan (Pareto & dampak), menyusun Diagram Prototype Improvement, serta menetapkan SK/SOP Standar Baru (SDCA).',
        manfaat: '1. Bagi Pimpinan & Manajemen Puskesmas: menyediakan bukti objektif pengendalian mutu untuk Rapat Tinjauan Manajemen (RTM), perencanaan BLUD/BOK, dan pemenuhan standar akreditasi paripurna.\n2. Bagi Tim Mutu Klaster ILP & Pelaksana Program: mempermudah penelusuran akar penyebab, konsistensi pelaksanaan SOP, serta evaluasi capaian bulanan hingga tahunan.\n3. Bagi Masyarakat Pengguna Layanan: menjamin layanan kesehatan primer yang aman, tepat waktu, responsif, dan bermutu tinggi.',
        dasarHukum: '1. Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan.\n2. Peraturan Menteri Kesehatan Nomor 19 Tahun 2024 tentang Penyelenggaraan Pusat Kesehatan Masyarakat (Integrasi Layanan Primer / ILP).\n3. Peraturan Menteri Kesehatan Nomor 34 Tahun 2022 tentang Akreditasi Puskesmas, Klinik, Laboratorium Kesehatan, UTD, TPMD, dan TPMDG serta Kepmenkes Nomor 165 Tahun 2023.\n4. ' + t.reg + '.'
    };

    // 2. DATA TIM & NGT (SIAP AKTIF SAAT MODE TIM DIPILIH)
    var tm1 = nextUid('tm'), tm2 = nextUid('tm'), tm3 = nextUid('tm'), tm4 = nextUid('tm');
    d.team = {
        namaTim: 'Tim Perbaikan Mutu ' + t.short + ' ' + pusk,
        members: [
            { id: tm1, nama: d.pj, jabatan: 'Ketua Tim', ikutVoting: true },
            { id: tm2, nama: 'Anwar Hidayat, Amd.Kep', jabatan: 'Sekretaris / Fasilitator Mutu', ikutVoting: true },
            { id: tm3, nama: 'PJ Klaster Terkait', jabatan: 'Anggota (Unit Layanan)', ikutVoting: true },
            { id: tm4, nama: 'Petugas Sarpras / SIK', jabatan: 'Anggota (Dukungan Teknis)', ikutVoting: true }
        ]
    };

    // 3. MASALAH POTENSIAL -> IDENTIFIKASI -> PRIORITAS USG/USGF
    var mpIds = [], imIds = [], uIds = [];
    d.potensial = cfg.masalahList.map(function (m, idx) {
        var id = nextUid('mp'); mpIds.push(id);
        return {
            id: id, sumber: m.sumber || SUMBER_MASALAH_OPTS[0], klaster: m.klaster || cfg.klaster,
            uraian: m.uraian, target: m.target, capaian: m.capaian, gap: m.gap,
            masukIdentifikasi: idx < 3
        };
    });

    d.identifikasi = d.potensial.filter(function (p) { return p.masukIdentifikasi; }).map(function (p, idx) {
        var id = nextUid('im'); imIds.push(id);
        return {
            id: id, potensialId: p.id, sumber: p.sumber, klaster: p.klaster,
            masalah: p.uraian + ' Tahun ' + yrData, target: p.target, capaian: p.capaian, gap: p.gap,
            dampak: (cfg.masalahList[idx] && cfg.masalahList[idx].dampak) || 'Menurunkan capaian indikator mutu, keselamatan pasien, dan kinerja akreditasi Puskesmas'
        };
    });

    var defScores = [[5, 5, 5, 5], [5, 4, 4, 4], [4, 4, 4, 4]];
    d.usg = {
        method: cfg.usgMethod || 'usgf',
        formula: 'sum',
        rows: d.identifikasi.map(function (im, idx) {
            var id = nextUid('usg'); uIds.push(id);
            var sc = defScores[idx] || [4, 3, 4, 4];
            return {
                id: id, identId: im.id, klaster: im.klaster,
                masalah: im.masalah + ' (' + im.capaian + ' vs target ' + im.target + ')',
                u: sc[0], s: sc[1], g: sc[2], f: sc[3],
                keterangan: idx === 0 ? 'Prioritas #1 berdampak langsung pada indikator wajib/keselamatan dan sangat layak diintervensi segera' : im.dampak
            };
        })
    };

    // 4. PERUMUSAN MASALAH, TEMA, JUDUL & ANALISIS PQCDSME
    d.perumusan = {
        usgTopId: uIds[0] || '',
        rumusanMasalah: 'Masih belum tercapainya standar ' + cfg.indikator + ' pada ' + cfg.klaster + ' ' + pusk + ' Tahun ' + yrData + ', yaitu baru mencapai ' + formatNumberID(cfg.base) + u + ' dari target ' + formatNumberID(cfg.target) + u + ' (kesenjangan ' + formatNumberID(cfg.base - cfg.target) + u + ').',
        temaPerbaikan: cfg.tema,
        judulPerbaikan: cfg.judulProyek || ('AKSELERASI ' + cfg.tema.toUpperCase() + ' BERBASIS SIKLUS PDCA–SDCA')
    };

    d.pqcdsme = {
        show: true,
        ringkasan: 'Pemilihan tema "' + cfg.tema + '" berfokus utama pada unsur Quality (pencapaian target ' + formatNumberID(cfg.target) + u + ') dan Safety (pencegahan risiko/insiden), serta mendorong efisiensi biaya, ketepatan waktu layanan, dan budaya kerja positif lintas klaster ILP.',
        items: [
            { kode: 'P', relevansi: 'Terkait Langsung',      kondisiSaatIni: 'Alur kerja belum seragam sehingga menimbulkan pengulangan verifikasi', targetKontribusi: 'Standarisasi checklist & alur kerja mempercepat proses tanpa mengurangi kualitas' },
            { kode: 'Q', relevansi: 'Fokus Utama',           kondisiSaatIni: 'Capaian ' + cfg.indikator + ' baru ' + formatNumberID(cfg.base) + u + ' (< target ' + formatNumberID(cfg.target) + u + ')', targetKontribusi: 'Meningkatkan capaian secara stabil melampaui target ' + formatNumberID(cfg.target) + u },
            { kode: 'C', relevansi: 'Terkait Langsung',      kondisiSaatIni: 'Risiko pemborosan biaya koreksi akibat ketidaksesuaian SOP/insiden', targetKontribusi: 'Intervensi berbiaya efisien berbasis swadaya, Lokmin & BLUD terukur' },
            { kode: 'D', relevansi: 'Dampak Tidak Langsung', kondisiSaatIni: 'Umpan balik hasil audit & capaian bulanan belum tepat waktu ke unit', targetKontribusi: 'Publikasi capaian & RTL rutin setiap tanggal 5 bulan berjalan' },
            { kode: 'S', relevansi: 'Fokus Utama',           kondisiSaatIni: 'Kesenjangan standar berpotensi menimbulkan risiko klinis/keselamatan', targetKontribusi: 'Menurunkan risiko insiden dan memperkuat budaya keselamatan pasien/petugas' },
            { kode: 'M', relevansi: 'Terkait Langsung',      kondisiSaatIni: 'Keterlibatan aktif antar staf dalam evaluasi mutu belum merata', targetKontribusi: 'Transparansi papan skor & apresiasi menumbuhkan semangat perbaikan tim' },
            { kode: 'E', relevansi: 'Dampak Tidak Langsung', kondisiSaatIni: 'Media pengingat visual & tata ruang bantu kerja belum lengkap merata', targetKontribusi: 'Lingkungan kerja tertata ergonomis, informatif, dan aman bagi pasien' }
        ]
    };

    // 5. TIME LINE 12 BULAN (RENCANA & REALISASI)
    var tlPlanMap = [[0,1],[1,2],[2,3],[3],[3,4,5,6,7,8],[3,4,5,6,7,8,9,10],[10,11],[11]];
    d.timeline = {
        showPlan: true,
        showRealisasi: true,
        periodLabels: MONTH_SHORT.slice(),
        ringkasanRealisasi: 'Seluruh 8 tahapan siklus TQM (Bab I–VIII) pada ' + t.short + ' Tahun ' + yr + ' terlaksana sesuai jadwal rencana dari Januari hingga Desember dengan 100% rencana berhasil dibakukan ke standar baru SDCA.',
        rows: createDefaultTimelineRows(d.pj).map(function (r, idx) {
            var sl = tlPlanMap[idx] || [idx];
            sl.forEach(function (m) { r.planSlots[m] = true; r.actualSlots[m] = true; });
            r.status = 'Tepat Waktu';
            r.catatan = 'Sesuai agenda kerja ' + t.short;
            r.catatanRealisasi = 'Tuntas & terdokumentasi (UDNF)';
            return r;
        })
    };

    // 6. AKAR PENYEBAB (1 METODE + 5 WHYS PENUH) -> NGT -> VERIFIKASI & PIE CHART 100%
    var brIds = [], vfIds = [];
    d.akar = {
        method: cfg.akarMethod || 'fishbone',
        head: cfg.indikator + ' ' + formatNumberID(cfg.base) + u + ' (< Target ' + formatNumberID(cfg.target) + u + ')',
        treeDampak: 'Tidak tercapainya standar mutu ' + t.short + ' & kepatuhan regulasi akreditasi\nMeningkatnya potensi risiko klinis, insiden, dan penurunan kepuasan masyarakat',
        branches: cfg.branches.map(function (b) {
            var id = nextUid('br'); brIds.push(id);
            return {
                id: id, kode: b.kode, kategori: b.kat, faktor: b.w1,
                w1: b.w1, w2: b.w2, w3: b.w3, w4: b.w4, w5: b.w5
            };
        })
    };

    // NGT siap pakai saat mode Tim diaktifkan
    d.ngt = {
        enabled: false, pickMode: 'half_n', customCount: 3,
        catatan: 'Voting NGT oleh anggota tim menyaring akar penyebab diduga dominan teratas sebelum verifikasi fakta lapangan.',
        rows: d.akar.branches.map(function (br, idx) {
            var sc = {};
            d.team.members.forEach(function (mb) { sc[mb.id] = Math.max(1, 5 - idx); });
            return { id: nextUid('ngt'), branchId: br.id, kode: br.kode, kategori: br.kategori, penyebab: getBranchDeepestWhy(br).text, scores: sc };
        })
    };

    var props = [35, 30, 20, 15];
    d.verifikasi = {
        needTest: true,
        method: 'lapangan',
        rows: d.akar.branches.map(function (br, idx) {
            var id = nextUid('vf'); vfIds.push(id);
            var isDom = idx < 4;
            var deep = getBranchDeepestWhy(br).text;
            return {
                id: id, branchId: br.id, kode: br.kode, kategori: br.kategori,
                penyebabDiduga: deep,
                kesimpulan: isDom ? 'Terbukti di Lapangan' : 'Tidak Terbukti',
                faktaGap: cfg.branches[idx].fakta || (isDom ? 'Audit lapangan menemukan kesenjangan signifikan pada unit terkait.' : 'Selisih di lapangan tidak signifikan (< 3%) sehingga bukan penyebab dominan.'),
                terbuktiDominan: isDom,
                proporsi: isDom ? (props[idx] || 15) : 0
            };
        }),
        kesimpulan: ''
    };
    var domList = d.verifikasi.rows.filter(function (v) { return v.terbuktiDominan; });
    var sumP = domList.reduce(function (a, x) { return a + x.proporsi; }, 0);
    if (sumP !== 100 && domList.length > 0) {
        var acc = 0;
        domList.forEach(function (x, i) {
            x.proporsi = i === domList.length - 1 ? Math.max(0, 100 - acc) : Math.round((x.proporsi / sumP) * 100);
            acc += x.proporsi;
        });
    }
    d.verifikasi.kesimpulan = 'Berdasarkan uji fakta lapangan, ditetapkan ' + domList.length + ' Akar Penyebab Terbukti Dominan (total 100%): ' +
        domList.map(function (v) { return v.penyebabDiduga + ' (' + v.kode + ': ' + v.proporsi + '%)'; }).join('; ') + '.';

    // 7. ALTERNATIF SOLUSI CARL (>= 2 PER AKAR DOMINAN) -> RENCANA 5W+2H -> INITIAL GOAL SMART
    d.solusi = [];
    var chosenSols = [];
    domList.forEach(function (v, idx) {
        var sCfg = cfg.solusi[idx] || { pilih: 'Perbaikan sistem & audit rutin untuk mengatasi ' + v.penyebabDiduga, banding: 'Pengadaan sistem pihak ketiga berbiaya tinggi', biaya: 0, dana: 'Swadaya / Non-Anggaran' };
        var id1 = nextUid('sol'), id2 = nextUid('sol');
        var s1 = {
            id: id1, verifId: v.id, kodeAkar: v.kode, akarRef: v.penyebabDiduga,
            alternatif: sCfg.pilih, c: 5, a: 5, r: 5, l: idx < 2 ? 5 : 4, terpilih: true,
            alasan: 'Skor CARL tertinggi, aplikatif segera, biaya efisien & daya ungkit besar'
        };
        var s2 = {
            id: id2, verifId: v.id, kodeAkar: v.kode, akarRef: v.penyebabDiduga,
            alternatif: sCfg.banding || 'Pengembangan sistem eksternal berbayar dengan pengadaan baru',
            c: 2, a: 2, r: 3, l: 4, terpilih: false,
            alasan: 'Membutuhkan biaya besar dan waktu implementasi terlalu lama'
        };
        d.solusi.push(s1, s2);
        chosenSols.push({ sol: s1, cfg: sCfg, verif: v });
    });

    d.plan5w2h = chosenSols.map(function (item, idx) {
        var br = findBranchByKodeOrId(d.akar.branches, item.verif.branchId, item.verif.kode);
        var biaya = parseFloat(item.cfg.biaya) || 0;
        var dana = item.cfg.dana || (biaya > 0 ? 'BLUD' : 'Swadaya / Non-Anggaran');
        var baseInter = [30, 45, 55, 60][idx] || 40;
        return {
            id: nextUid('p5'), solusiId: item.sol.id, kodeAkar: item.verif.kode,
            akarRef: item.verif.penyebabDiduga,
            duriBesarRef: br ? getBranchBigBoneSummary(br, d.akar.method) : item.verif.kategori,
            solusiRef: item.sol.alternatif,
            what: item.sol.alternatif,
            why: br ? getBranchBigBoneSummary(br, d.akar.method) : ('Mengatasi ' + item.verif.penyebabDiduga),
            who: item.cfg.who || d.pj,
            when: item.cfg.when || (idx === 0 ? 'Bulanan (Jan–Des ' + yr + ')' : (idx === 1 ? 'Triwulanan (Mar, Jun, Sep, Des ' + yr + ')' : 'Februari & Evaluasi Berkala ' + yr)),
            where: item.cfg.where || (cfg.klaster + ' ' + pusk),
            how: item.cfg.how || 'Pelaksanaan terstruktur sesuai SOP, checklist kendali, dan umpan balik di Lokmin Bulanan',
            howMuch: biaya > 0 ? (formatRupiah(biaya) + ' (' + dana + ')') : ('Rp 0 (' + dana + ')'),
            intermediateTarget: item.cfg.interTarget || ('100% unit/sasaran menuntaskan ' + item.sol.alternatif.slice(0, 62)),
            interSebelum: baseInter, interTarget: 100, interSatuan: '%',
            estimasiBiaya: biaya, sumberDana: dana, kategori: biaya > 0 ? 'Beranggaran' : 'Non-Anggaran'
        };
    });

    d.initialGoal = {
        labelIndikator: cfg.indikator,
        baselineNum: cfg.base,
        targetNum: cfg.target,
        unit: u,
        smart: {
            s: 'Meningkatkan kinerja ' + cfg.indikator + ' pada ' + cfg.klaster + ' ' + pusk,
            m: 'Meningkat dari baseline ' + formatNumberID(cfg.base) + u + ' (' + yrData + ') menjadi minimal ' + formatNumberID(cfg.target) + u,
            a: 'Didukung ' + d.pj + ', seluruh PJ Klaster ILP, agenda rutin Lokmin, dan alokasi operasional BLUD/swadaya',
            r: 'Selaras dengan pemenuhan ' + t.reg + ' serta standar Akreditasi Paripurna Puskesmas',
            t: 'Tercapai stabil dalam 12 bulan pelaksanaan Tahun ' + yr + ' (evaluasi berkala TW I–IV)'
        },
        smartNarasi: 'Meningkatkan capaian ' + cfg.indikator + ' di ' + pusk + ' dari ' + formatNumberID(cfg.base) + u + ' menjadi minimal ' + formatNumberID(cfg.target) + u + ' pada akhir Tahun ' + yr + '.'
    };

    // 8. IMPLEMENTASI -> MONITORING BULANAN/TRIWULANAN -> EVALUASI -> SDCA -> PROTOTYPE
    d.implementasi = {
        ringkasan: 'Seluruh ' + d.plan5w2h.length + ' rencana perbaikan 5W+2H telah diimplementasikan secara terukur sepanjang Tahun ' + yr + ' pada ' + cfg.klaster + ' ' + pusk + ' dengan dokumentasi lengkap (UDNF).',
        rows: buildDerivedImplementasiRows(d.plan5w2h, d)
    };

    d.monitoring = {
        monthlyRows: cfg.monthlyRows,
        checklist: buildDerivedMonitoringChecklist(d.implementasi.rows),
        showChart: true,
        chartType: 'control',
        chartTitle: 'Control Chart Tren Bulanan ' + cfg.indikator + ' (Jan–Des ' + yr + ')',
        chartUnit: u,
        kesimpulan: 'Monitoring bulanan dan rekapitulasi Triwulan I–IV menunjukkan tren perbaikan konsisten pada ' + cfg.indikator + ' hingga mencapai ' + formatNumberID(cfg.end) + u + ' (melampaui target ' + formatNumberID(cfg.target) + u + ') dengan seluruh titik berada dalam batas kendali.',
        rtl: '1. Mempertahankan audit/supervisi bulanan dan umpan balik terbuka di Lokakarya Mini.\n2. Menjadwalkan orientasi/refresing berkala bagi petugas baru dan dinas shift.\n3. Mengintegrasikan hasil pemantauan ke dalam agenda Rapat Tinjauan Manajemen (RTM).'
    };

    d.evaluasi = {
        intermediate: buildDerivedEvaluasiIntermediate(d.plan5w2h, d.implementasi.rows),
        initialGoal: {
            uraian: cfg.indikator,
            sebelum: cfg.base, target: cfg.target, sesudah: cfg.end, satuan: u, tercapai: cfg.end >= cfg.target
        },
        statusBerhasil: cfg.end >= cfg.target,
        hambatanKategori: [],
        hambatanDetail: 'Hambatan minor berupa penyesuaian jadwal dinas shift dan keseragaman pencatatan telah teratasi melalui RTL Monitoring Triwulanan.',
        rencanaPerbaikanUlang: '',
        kesimpulan: 'Seluruh ' + d.plan5w2h.length + ' Intermediate Target tercapai dan Initial Goal ' + cfg.indikator + ' meningkat dari ' + formatNumberID(cfg.base) + u + ' menjadi ' + formatNumberID(cfg.end) + u + ' (melampaui target ' + formatNumberID(cfg.target) + u + '). Perbaikan dinyatakan BERHASIL dan dilanjutkan ke penetapan Standar Baru (SDCA).',
        dampakPositif: 'Meningkatnya kedisiplinan tim lintas klaster ILP, penurunan potensi insiden/ketidaksesuaian, serta meningkatnya kepercayaan masyarakat terhadap layanan ' + pusk + '.',
        peluangPengembangan: 'Model perbaikan dan papan kendali mutu ini dapat direplikasi pada seluruh sub-klaster ILP dan jaringan Pustu/Posyandu wilayah kerja.',
        dampakNegatif: 'Penambahan beban pencatatan checklist harian pada masa adaptasi awal implementasi.',
        upayaMitigasi: 'Integrasi checklist ke dalam register digital/RME harian serta pembagian peran cadangan antar petugas klaster.'
    };

    d.standarBaru = {
        pernyataan: 'Berdasarkan hasil evaluasi tahunan yang membuktikan keberhasilan peningkatan ' + cfg.indikator + ' dari ' + formatNumberID(cfg.base) + u + ' menjadi ' + formatNumberID(cfg.end) + u + ', maka seluruh ' + d.implementasi.rows.length + ' rencana perbaikan yang terbukti efektif dengan ini DIBAKUKAN SEBAGAI STANDAR BARU (SIKLUS SDCA) melalui penetapan SK dan SOP di ' + pusk + '.',
        rows: buildDerivedSdcaRows(d.implementasi.rows, d.evaluasi)
    };

    d.prototype = {
        show: true,
        judul: 'DIAGRAM PROTOTYPE IMPROVEMENT: ' + cfg.tema.toUpperCase(),
        inputKondisi: [
            cfg.indikator + ' baru ' + formatNumberID(cfg.base) + u + ' (< target ' + formatNumberID(cfg.target) + u + ')',
            d.verifikasi.rows[0] ? d.verifikasi.rows[0].penyebabDiduga : 'Belum ada umpan balik rutin',
            d.verifikasi.rows[1] ? d.verifikasi.rows[1].penyebabDiduga : 'Refresing kompetensi belum berkala'
        ],
        langkahInovasi: d.plan5w2h.slice(0, 4).map(function (p, i) {
            return { judul: (i + 1) + '. ' + p.what.slice(0, 38) + (p.what.length > 38 ? '..' : ''), uraian: p.how };
        }),
        outputMutu: [
            cfg.indikator + ' meningkat ' + formatNumberID(cfg.base) + u + ' → ' + formatNumberID(cfg.end) + u,
            '100% Intermediate Target pada ' + domList.length + ' akar dominan tercapai',
            d.standarBaru.rows.length + ' Dokumen SK/SOP Standar Baru (SDCA) ditetapkan'
        ],
        outcomeDampak: [
            'Pemenuhan ' + t.reg + ' & Akreditasi Paripurna',
            'Penurunan risiko klinis/keselamatan & penguatan budaya mutu ILP',
            'Siap direplikasi pada unit/sub-klaster layanan lain'
        ],
        narasi: 'Prototype Improvement "' + cfg.tema + '" menyatukan pembenahan metode umpan balik terbuka, penyegaran kompetensi berkala, dan dukungan media bantu kerja hingga menaikkan capaian dari ' + formatNumberID(cfg.base) + u + ' menjadi ' + formatNumberID(cfg.end) + u + ', lalu dikunci secara permanen melalui siklus SDCA.'
    };

    d.teamMeetings = {
        show: true,
        catatan: 'Pertemuan Tim ' + t.short + ' dilaksanakan berkala sepanjang Tahun ' + yr + ' dan terdokumentasi lengkap (UDNF).',
        rows: [
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 1', tahapan: 'Bab I–II: Data Dasar & Prioritas', jadwalRencana: '12 Jan ' + yr, realisasiTanggal: '12 Jan ' + yr, tempat: 'Aula Puskesmas', pesertaHadir: '4 / 4 Anggota', agenda: 'Inventarisasi instrumen ' + t.short + ' & skoring USGF', kesimpulanHasil: 'Ditetapkan masalah prioritas #1: ' + cfg.indikator },
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 2', tahapan: 'Bab III: PQCDSME, 5 Whys & Verifikasi', jadwalRencana: '09 Feb ' + yr, realisasiTanggal: '09 Feb ' + yr, tempat: 'Ruang Mutu', pesertaHadir: '4 / 4 Anggota', agenda: 'Pendalaman 5 Whys, uji fakta lapangan & Pie Chart 100%', kesimpulanHasil: 'Ditetapkan ' + domList.length + ' akar terbukti dominan' },
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 3', tahapan: 'Bab IV: CARL, 5W+2H & Initial Goal', jadwalRencana: '23 Feb ' + yr, realisasiTanggal: '23 Feb ' + yr, tempat: 'Ruang Mutu', pesertaHadir: '4 / 4 Anggota', agenda: 'Seleksi solusi CARL & penetapan matriks 5W+2H', kesimpulanHasil: 'Disepakati ' + d.plan5w2h.length + ' rencana perbaikan & Goal ' + formatNumberID(cfg.target) + u },
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 4', tahapan: 'Bab V–VI: Monev Triwulan I–II', jadwalRencana: '15 Jun ' + yr, realisasiTanggal: '15 Jun ' + yr, tempat: 'Aula Puskesmas', pesertaHadir: '4 / 4 Anggota', agenda: 'Review Control Chart, checklist monev & RTL semester I', kesimpulanHasil: 'Tren capaian meningkat konsisten; hambatan shift teratasi' },
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 5', tahapan: 'Bab VII–VIII: Evaluasi & SDCA', jadwalRencana: '14 Des ' + yr, realisasiTanggal: '14 Des ' + yr, tempat: 'Aula Puskesmas', pesertaHadir: '4 / 4 Anggota', agenda: 'Evaluasi Pareto akhir tahun, Prototype & draf SK/SOP SDCA', kesimpulanHasil: 'Capaian ' + formatNumberID(cfg.end) + u + ' dinyatakan Berhasil & dibakukan SDCA' }
        ]
    };

    d.penutup = 'Demikian dokumen Program, Analisis Masalah, Monitoring Evaluasi Bulanan/Triwulanan, hingga Evaluasi Tahunan dan Standar Baru (SDCA) ' + t.nama + ' ' + pusk + ' Tahun ' + yr + ' ini disusun untuk dilaksanakan secara konsisten dan dilaporkan pada Rapat Tinjauan Manajemen (RTM).';
    d.lampirans = [
        {
            judul: 'MATRIKS KONTROL INTERMEDIATE TARGET, CAPAIAN & STANDAR BARU ' + t.short.toUpperCase() + ' TAHUN ' + yr,
            intro: 'Lampiran ini merangkum keterkaitan antara Akar Penyebab Dominan, Rencana Perbaikan 5W+2H, Intermediate Target, dan Standar Baru (SDCA) pada ' + t.nama + '.',
            outro: 'Seluruh bukti pelaksanaan (UDNF, foto, dan salinan SK/SOP) diarsipkan oleh Tim Mutu ' + pusk + '.',
            orientation: 'landscape',
            tables: [
                {
                    judul: 'Tabel Lampiran. Ringkasan Kendali Mutu ' + t.short + ' Tahun ' + yr,
                    cols: ['No', 'Akar Penyebab Dominan', 'Rencana Perbaikan (What)', 'Intermediate Target', 'Standar Baru (SDCA)', 'PJ'],
                    rows: d.plan5w2h.map(function (p, i) {
                        var sd = d.standarBaru.rows[i];
                        return [
                            String(i + 1),
                            getFullAkarDisplay(d, p.kodeAkar, p.akarRef),
                            p.what,
                            p.intermediateTarget,
                            sd ? sd.namaDokumen : '-',
                            p.who
                        ];
                    })
                }
            ]
        }
    ];
}

// ==========================================================================
// 1. PRESET TAB 1 (INM) & TAB 2 (IMPP)
// ==========================================================================

function _loadPresetInmImpp() {
    var d1 = state.tabs.inm;
    var inmRows = [
        ['Kepatuhan Kebersihan Tangan (5 Momen WHO)', 'Keselamatan', 'Mencegah transmisi HAIs antar pasien & petugas', 'Kepatuhan petugas melakukan 5 Momen WHO pada 200 peluang/bulan', 'Jumlah peluang patuh', '200 peluang/bulan', '>= 85%', 'Bulanan / Form Observasi PPI', 'Koordinator PPI', [78, 80, 82, 85, 86, 87, 88, 89, 90, 90, 91, 92]],
        ['Kepatuhan Penggunaan APD', 'Keselamatan', 'Melindungi petugas & pasien dari paparan infeksius', 'Kepatuhan penggunaan APD lengkap sesuai indikasi tindakan klinis', 'Petugas patuh APD', 'Total peluang observasi', '100%', 'Bulanan / Audit PPI', 'Koordinator PPI', [94, 95, 96, 98, 98, 100, 100, 100, 100, 100, 100, 100]],
        ['Kepatuhan Identifikasi Pasien', 'Keselamatan', 'Mencegah salah pasien pada tindakan, obat & sampel', 'Verifikasi minimal 2 identitas aktif (Nama & Tgl Lahir) sebelum layanan', 'Prosedur teridentifikasi benar', 'Total prosedur diamati', '100%', 'Bulanan / Audit SKP 1', 'Koordinator KP', [92, 93, 95, 96, 98, 99, 100, 100, 100, 100, 100, 100]],
        ['Keberhasilan Pengobatan Pasien TB SO', 'Efektif', 'Memutus rantai penularan TB sensitif obat', 'Persentase pasien TB SO yang sembuh atau pengobatan lengkap', 'Pasien TB SO sembuh/lengkap', 'Total kohort TB SO', '>= 90%', 'Triwulanan / SITB', 'PJ P2 TB (Klaster 4)', [86, 87, 88, 89, 90, 90, 91, 92, 92, 93, 93, 94]],
        ['Pelayanan ANC Ibu Hamil Sesuai Standar', 'Efektif', 'Mendeteksi dini risiko kehamilan & mencegah AKI/AKB', 'Ibu hamil mendapat layanan ANC 10T & K6 lengkap sesuai standar', 'Ibu hamil ANC sesuai standar', 'Total sasaran ibu hamil', '100%', 'Bulanan / Kohort KIA', 'PJ KIA (Klaster 2)', [88, 89, 90, 92, 93, 95, 96, 97, 98, 98, 99, 100]],
        ['Kepuasan Pasien / Masyarakat (SKM)', 'Berorientasi Pasien', 'Mengukur mutu pelayanan dari persepsi masyarakat', 'Nilai IKM 9 unsur pelayanan sesuai PermenPANRB 14/2017', 'Total nilai tertimbang × 25', 'Skala 100', '>= 76,61', 'Semesteran / Survei SKM', 'PJ Survei SKM', [81, 81.5, 82, 83, 84, 85, 85.5, 86, 87, 88, 88.2, 88.4]]
    ];
    d1.specs.profil_mutu = inmRows.map(function (x) {
        return { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: x[0], dimensi: x[1], tujuan: x[2], do: x[3], num: x[4], den: x[5], target: x[6], frek: x[7], pj: x[8] };
    });
    _populateFullTqmCycle('inm', {
        klaster: KLASTER_ILP[0], pj: 'Anwar Hidayat, Amd.Kep (Ketua Tim Mutu / PIC INM)',
        indikator: 'Kepatuhan Kebersihan Tangan (5 Momen WHO — INM)', base: 76.4, target: 85, end: 92, unit: '%',
        tema: 'Penguatan Budaya Kebersihan Tangan (GERTAK-5M) Berbasis Umpan Balik Terbuka',
        masalahList: [
            { sumber: 'Capaian INM / IMPP / IMPEL', klaster: 'Klaster 1 (PPI)', uraian: 'Kepatuhan kebersihan tangan petugas (5 Momen WHO) pada 14 ruang layanan masih di bawah standar INM', target: '>= 85%', capaian: '76,4%', gap: '-8,6%', dampak: 'Meningkatkan risiko infeksi HAIs dan kegagalan target INM Kemenkes' },
            { sumber: 'Capaian INM / IMPP / IMPEL', klaster: 'Lintas Klaster', uraian: 'Kepatuhan identifikasi pasien (2 identitas aktif) di IGD & Rawat Inap belum mencapai 100%', target: '100%', capaian: '92,0%', gap: '-8,0%', dampak: 'Berpotensi memicu Insiden Keselamatan Pasien (IKP) salah tindakan' },
            { sumber: 'Capaian INM / IMPP / IMPEL', klaster: 'Klaster 4 (P2 TB)', uraian: 'Keberhasilan pengobatan pasien TB SO masih di bawah standar 90%', target: '>= 90%', capaian: '86,0%', gap: '-4,0%', dampak: 'Risiko putus obat dan munculnya kasus TB RO' },
            { sumber: 'Survei Kepuasan Masyarakat (SKM)', klaster: 'Klaster 1', uraian: 'Nilai unsur kecepatan waktu pelayanan pada SKM masih di bawah target prima 85', target: '>= 85', capaian: '81,2', gap: '-3,8', dampak: 'Menurunkan kepuasan pengguna layanan' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Petugas tidak mengetahui capaian kepatuhan cuci tangan ruangannya setiap bulan', w2: 'Hasil audit PPI bulanan tidak pernah dipublikasikan ke ruang layanan', w3: 'Laporan hanya direkap untuk unggah portal Kemenkes', w4: 'Belum ditetapkan mekanisme papan skor mutu per ruang', w5: 'Belum adanya sistem umpan balik terbuka papan skor kepatuhan PPI bulanan per ruang layanan', fakta: '80% (16/20) petugas yang diwawancara tidak mengetahui skor kepatuhan ruangannya.' },
            { kode: 'MR1', kat: 'Material', w1: 'Petugas sering lupa Momen 1 saat jam antrean padat', w2: 'Tidak ada pemicu visual mencolok di dekat meja periksa', w3: 'Poster 5 Momen lama sudah pudar di sudut dinding belakang', w4: 'Belum ada pembaruan poster kontras tinggi dekat handrub', w5: 'Ketiadaan media pengingat visual 5 Momen yang mencolok dan terstandar di 14 ruang layanan', fakta: 'Inspeksi 14 ruang menemukan 6 ruang (42,9%) tanpa poster 5 Momen yang jelas.' },
            { kode: 'MC1', kat: 'Machine', w1: 'Petugas harus berdiri/menjangkau jauh untuk memakai handrub', w2: 'Dispenser handrub di beberapa poli diletakkan di meja belakang', w3: 'Penempatan bracket belum mengikuti titik perawatan (point of care)', w4: 'Belum dilakukan inspeksi ergonomis titik handrub tiap ruang', w5: 'Penempatan dispenser handrub di sebagian ruang belum berada pada jangkauan point of care (<=1m)', fakta: 'Pada 5 dari 14 ruang (35,7%), jarak handrub > 1,5 meter dari meja periksa.' },
            { kode: 'MN1', kat: 'Man', w1: 'Sebagian pegawai baru belum konsisten mempraktikkan 5 Momen', w2: 'Sosialisasi praktik langsung 6 langkah belum berkala', w3: 'Orientasi PPI hanya teori awal tanpa simulasi ulang', w4: 'Belum dijadwalkan sesi refresing PPI di forum Lokmin', w5: 'Belum terjadwalnya refresing praktik 5 Momen & 6 Langkah PPI triwulanan di forum Lokmin', fakta: 'Catatan Lokmin tahun lalu menunjukkan 0 sesi refresing praktik PPI semester II.' },
            { kode: 'EN1', kat: 'Environment', w1: 'Antrean poli umum padat pada pagi hari', w2: 'Petugas tergesa melayani antrean panjang', w3: 'Kunjungan harian menumpuk pada Senin & Kamis', w4: '', w5: '', fakta: 'Selisih kepatuhan hari ramai (75,5%) vs sedang (77,3%) hanya 1,8% (tidak dominan).' }
        ],
        solusi: [
            { pilih: 'Audit Kepatuhan Kebersihan Tangan (200 Peluang/Bulan) & Publikasi Terbuka Papan Skor Mutu per Ruangan', banding: 'Pengembangan aplikasi mobile audit PPI berbayar pihak ketiga', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% (14/14) ruang menerima papan skor PPI bulanan' },
            { pilih: 'Pengadaan & Pemasangan 28 Poster Akrilik/Vinyl 5 Momen Kontras Tinggi di 14 Ruang Layanan', banding: 'Pemasangan layar TV edukasi digital di 14 poli', biaya: 850000, dana: 'BLUD', interTarget: '100% (14/14) ruang terpasang poster 5 Momen standar WHO' },
            { pilih: 'Inspeksi Ergonomis & Penataan 14 Bracket Dispenser Handrub di Titik Point of Care (<= 1 Meter)', banding: 'Pengadaan 14 dispenser sensor elektrik otomatis', biaya: 490000, dana: 'BLUD', interTarget: '100% dispenser handrub berada <= 1 meter di point of care' },
            { pilih: 'Refresing Praktik 6 Langkah & 5 Momen Triwulanan Terintegrasi Lokmin Bulanan + Jemput Bola Shift', banding: 'Mengirim seluruh 55 pegawai workshop eksternal luar kota', biaya: 0, dana: 'Terintegrasi Lokmin', interTarget: '100% pegawai lulus simulasi praktik 6 langkah & 5 Momen' }
        ],
        monthlyRows: inmRows.map(function (x) {
            return { id: nextUid('mv'), nama: x[0], target: parseNumericVal(x[6].replace(/[^\d.,]/g, '')) || 85, unit: x[0].indexOf('SKM') >= 0 ? '' : '%', months: x[9] };
        })
    });

    // TAB 2: IMPP
    var d2 = state.tabs.impp;
    d2.specs.impp_sel = [
        { id: nextUid('ip'), klaster: KLASTER_ILP[4], kandidat: 'Kelengkapan Pengisian Rekam Medis Elektronik (RME) <= 24 Jam', hr: 5, hv: 5, hc: 4, pp: 5, skor: '', sepakat: true },
        { id: nextUid('ip'), klaster: KLASTER_ILP[4], kandidat: 'Waktu Tunggu Pelayanan Obat Non-Racikan <= 15 Menit', hr: 4, hv: 5, hc: 3, pp: 4, skor: '', sepakat: false },
        { id: nextUid('ip'), klaster: KLASTER_ILP[1], kandidat: 'Deteksi Dini Ibu Hamil Risiko Tinggi (RESTI) pada Kunjungan K1', hr: 5, hv: 4, hc: 4, pp: 4, skor: '', sepakat: false },
        { id: nextUid('ip'), klaster: KLASTER_ILP[2], kandidat: 'Kepatuhan Kontrol Rutin Pasien Hipertensi Terkendali', hr: 4, hv: 4, hc: 4, pp: 4, skor: '', sepakat: false }
    ];
    applySpecSchemaCalc('impp_sel', d2.specs.impp_sel);
    d2.specs.profil_mutu = [
        { id: nextUid('pm'), klaster: KLASTER_ILP[4], judul: 'Kelengkapan Pengisian Rekam Medis Elektronik (RME) <= 24 Jam (IMPP)', dimensi: 'Terintegrasi', tujuan: 'Menjamin kesinambungan informasi klinis & perlindungan hukum layanan', do: 'RME memuat identitas, anamnesis, pemeriksaan, diagnosis ICD-10, terapi & tanda tangan elektronik lengkap <= 24 jam', num: 'Jumlah RME terisi lengkap <= 24 jam', den: 'Total RME disampel per bulan', target: '>= 95%', frek: 'Bulanan / Audit RME', pj: 'PJ Rekam Medis & SIK' }
    ];
    _populateFullTqmCycle('impp', {
        klaster: KLASTER_ILP[4], pj: 'Anwar Hidayat, Amd.Kep (Ketua Tim Mutu)', akarMethod: 'tree',
        indikator: 'Kelengkapan Pengisian RME <= 24 Jam (IMPP)', base: 78.0, target: 95, end: 97.2, unit: '%',
        tema: 'Optimalisasi Kelengkapan RME Terpadu Lintas Klaster ILP',
        masalahList: [
            { sumber: 'Capaian INM / IMPP / IMPEL', klaster: 'Lintas Klaster', uraian: 'Kelengkapan pengisian Rekam Medis Elektronik (RME) <= 24 jam masih di bawah target 95%', target: '>= 95%', capaian: '78,0%', gap: '-17,0%', dampak: 'Menghambat kesinambungan asuhan klinis, klaim JKN, dan pembuktian hukum' },
            { sumber: 'Keluhan / Pengaduan Pelanggan', klaster: 'Farmasi', uraian: 'Waktu tunggu pelayanan obat non-racikan pada jam puncak melebihi 15 menit', target: '<= 15 mnt', capaian: '19 mnt', gap: '+4 mnt', dampak: 'Penumpukan antrean ruang tunggu farmasi' },
            { sumber: 'Audit Internal & RTM', klaster: 'Klaster 1–4', uraian: 'Ketepatan pengisian kode diagnosis ICD-10 antar klaster belum seragam', target: '100%', capaian: '84,0%', gap: '-16,0%', dampak: 'Laporan morbiditas bulanan kurang akurat' }
        ],
        branches: [
            { kode: 'PM1', kat: 'Method', w1: 'Belum ada verifikasi harian kelengkapan RME sebelum tutup poli', w2: 'Audit RME hanya dilakukan secara sampel saat menjelang akreditasi', w3: 'Belum ditetapkan checklist kontrol penutupan shift RME', w4: 'PJ ruang belum menerima laporan ketidaklengkapan berkas mingguan', w5: 'Belum adanya mekanisme verifikasi wajib harian dan umpan balik mingguan kelengkapan RME per klaster', fakta: '75% ketidaklengkapan terjadi pada kolom edukasi & asesmen ulang yang terlewat.' },
            { kode: 'PM2', kat: 'Machine', w1: 'Petugas dapat menutup kunjungan RME meski kolom SOAP belum lengkap', w2: 'Sistem RME belum mengaktifkan validasi field wajib isi', w3: 'Template SOAP antar poli belum seragam dan lambat diisi manual', w4: 'Belum dilakukan koordinasi konfigurasi template cepat dengan tim SIK', w5: 'Belum diaktifkannya fitur validasi wajib isi & template cepat SOAP pada aplikasi RME', fakta: 'Uji coba RME menunjukkan 6 kolom klinis utama tidak bersifat mandatory.' },
            { kode: 'PM3', kat: 'Man', w1: 'Pengisian catatan klinis sering ditunda saat antrean pasien padat', w2: 'Sebagian petugas mengisi RME keesokan harinya melewati 24 jam', w3: 'Kecepatan pengetikan & penguasaan pintasan RME petugas belum merata', w4: 'Belum ada pendampingan praktik pengisian cepat RME', w5: 'Belum dilaksanakannya pendampingan praktik pengisian cepat RME & kode ICD-10 bagi seluruh klinisi', fakta: '45% berkas tidak lengkap berasal dari kunjungan hari Senin & Kamis.' },
            { kode: 'PM4', kat: 'Material', w1: 'Daftar kode ICD-10 tersering tidak tersedia di meja periksa', w2: 'Petugas membutuhkan waktu mencari kode secara manual', w3: 'Belum dibuat buku saku/daftar cepat 50 kode ICD-10 tersering', w4: 'Belum dibagikan panduan ringkas pengisian RME per ruang', w5: 'Ketiadaan daftar cepat 50 kode ICD-10 tersering & panduan ringkas RME di 14 ruang layanan', fakta: 'Inspeksi menemukan hanya 3 dari 14 ruang yang memiliki daftar kode cepat.' }
        ],
        solusi: [
            { pilih: 'Audit Harian 30 Sampel RME & Umpan Balik Mingguan Kelengkapan per Klaster ILP', banding: 'Merekrut tenaga admin entri khusus untuk setiap poli', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% klaster menerima rekap audit kelengkapan RME mingguan' },
            { pilih: 'Aktivasi Validasi Wajib Isi (Mandatory Field) & Template Cepat SOAP pada Modul RME', banding: 'Penggantian vendor perangkat lunak RME baru', biaya: 0, dana: 'Swadaya Tim SIK', interTarget: '100% kolom wajib SOAP & TTE aktif validasi pada aplikasi RME' },
            { pilih: 'Bimbingan Teknis Pengisian Cepat RME & Standardisasi ICD-10 pada Forum Lokmin Bulanan', banding: 'Pelatihan RME eksternal berbayar di luar kabupaten', biaya: 0, dana: 'Terintegrasi Lokmin', interTarget: '100% klinisi terampil mengisi RME lengkap <= 5 menit/pasien' },
            { pilih: 'Pencetakan & Pemasangan Daftar Cepat 50 Kode ICD-10 Tersering & Panduan RME di 14 Ruang', banding: 'Pengadaan buku cetak ICD-10 tebal untuk setiap meja', biaya: 350000, dana: 'BLUD', interTarget: '100% (14/14) ruang layanan dilengkapi daftar cepat ICD-10' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kelengkapan Pengisian RME <= 24 Jam (IMPP)', target: 95, unit: '%', months: [78, 81, 84, 87, 89, 91, 93, 94, 95, 96, 96.8, 97.2] }
        ]
    });
}

// ==========================================================================
// 2. PRESET TAB 3 s.d. TAB 7: IMPEL 5 KLASTER ILP
// ==========================================================================

function _loadPresetImpel5() {
    var specs = [
        {
            id: 'impel_k1', klaster: KLASTER_ILP[0], pj: 'Anwar Hidayat, Amd.Kep (PJ Mutu Klaster 1)',
            subs: [
                ['Ketatausahaan & Kepegawaian', 'Kasubbag TU', 'Ketepatan waktu penyampaian laporan bulanan klaster <= tanggal 5', '100%'],
                ['Manajemen Keuangan BLUD', 'Bendahara BLUD', 'Kesesuaian realisasi SPJ & RPK bulanan tepat waktu', '>= 95%'],
                ['Manajemen Mutu & SIK', 'PJ SIK & Mutu', 'Pemutakhiran dashboard capaian ILP & arsip akreditasi', '100%']
            ],
            ind: 'Ketepatan Waktu Penyampaian Laporan Rutin Klaster <= Tgl 5', base: 80, target: 100, end: 98.5,
            tema: 'Disiplin Pelaporan & Tata Kelola Administrasi Klaster 1',
            months: [80, 83, 86, 89, 91, 93, 95, 96, 97, 98, 98, 100]
        },
        {
            id: 'impel_k2', klaster: KLASTER_ILP[1], pj: 'Bidan Koordinator (PJ Mutu Klaster 2)',
            subs: [
                ['Pelayanan Ibu Hamil, Bersalin & Nifas', 'PJ KIA', 'Cakupan deteksi dini ibu hamil RESTI pada K1 & ANC K6', '100%'],
                ['Pelayanan Balita, Gizi & Imunisasi', 'PJ Gizi & Imunisasi', 'Cakupan Imunisasi Dasar Lengkap (IDL) & tata laksana gizi kurang', '>= 95%'],
                ['Pelayanan Kesehatan Remaja & UKS', 'PJ UKS & Remaja', 'Skrining anemia & kepatuhan konsumsi TTD remaja putri', '>= 90%']
            ],
            ind: 'Cakupan Deteksi Dini Ibu Hamil RESTI & Layanan KIA Terpadu', base: 82, target: 100, end: 98,
            tema: 'Akselerasi Layanan KIA-Gizi Terintegrasi Klaster 2',
            months: [82, 84, 86, 88, 90, 92, 94, 95, 96, 97, 98, 98]
        },
        {
            id: 'impel_k3', klaster: KLASTER_ILP[2], pj: 'PJ Mutu Klaster 3 (Usia Dewasa & Lansia)',
            subs: [
                ['Skrining & Tata Laksana PTM', 'PJ PTM', 'Kepatuhan kontrol rutin pasien hipertensi & DM terkendali', '>= 85%'],
                ['Pelayanan Kesehatan Lansia', 'PJ Lansia', 'Cakupan skrining kesehatan lansia >= 60 tahun sesuai standar', '>= 90%'],
                ['Kesehatan Jiwa & Indera', 'PJ Keswa', 'Pasien ODGJ berat mendapat pelayanan kesehatan standar', '100%']
            ],
            ind: 'Kepatuhan Kontrol Rutin Hipertensi & DM Sesuai Standar (Klaster 3)', base: 72, target: 85, end: 89.5,
            tema: 'Pengendalian PTM & Pelayanan Lansia Prima Klaster 3',
            months: [72, 74, 76, 79, 81, 83, 84, 85, 86.5, 87.5, 88.5, 89.5]
        },
        {
            id: 'impel_k4', klaster: KLASTER_ILP[3], pj: 'PJ Mutu Klaster 4 (P2M & Kesling)',
            subs: [
                ['Penanggulangan TB & Penyakit Menular', 'PJ P2 TB', 'Cakupan investigasi kontak serumah pasien TB terkonfirmasi', '>= 90%'],
                ['Surveilans Epidemiologi & KLB', 'PJ Surveilans', 'Ketepatan & kelengkapan pelaporan SKDR mingguan', '100%'],
                ['Kesehatan Lingkungan', 'PJ Kesling', 'Inspeksi Kesling TTU, TPM & kualitas air minum memenuhi syarat', '>= 85%']
            ],
            ind: 'Cakupan Investigasi Kontak Serumah TB & Surveilans SKDR (Klaster 4)', base: 74, target: 90, end: 94.5,
            tema: 'Penguatan Investigasi Kontak TB & Surveilans Cepat Klaster 4',
            months: [74, 77, 80, 82, 85, 87, 89, 90, 91.5, 92.5, 93.5, 94.5]
        },
        {
            id: 'impel_lk', klaster: KLASTER_ILP[4], pj: 'PJ Mutu Lintas Klaster (IGD/Ranap/Farmasi/Lab)',
            subs: [
                ['IGD & Kegawatdaruratan', 'PJ IGD', 'Response time pelayanan kegawatdaruratan <= 5 menit', '100%'],
                ['Rawat Inap & Persalinan', 'PJ Rawat Inap', 'Kepatuhan asesmen awal medis & keperawatan <= 24 jam', '100%'],
                ['Farmasi & Laboratorium', 'PJ Farmasi & Lab', 'Waktu tunggu obat non-racikan <= 15 mnt & hasil lab <= 60 mnt', '>= 90%']
            ],
            ind: 'Response Time IGD <= 5 Menit & Ketepatan Layanan Lintas Klaster', base: 84, target: 95, end: 97.5,
            tema: 'Percepatan Response Time & Mutu Klinis Lintas Klaster',
            months: [84, 86, 88, 90, 91, 92.5, 94, 95, 95.5, 96.5, 97, 97.5]
        }
    ];

    specs.forEach(function (sp) {
        var d = state.tabs[sp.id];
        d.specs.impel_ilp = sp.subs.map(function (s) {
            return { id: nextUid('ilp'), klaster: sp.klaster, pjKl: sp.pj, sub: s[0], pjSub: s[1], ind: s[2], target: s[3] };
        });
        d.specs.profil_mutu = sp.subs.map(function (s) {
            return {
                id: nextUid('pm'), klaster: sp.klaster, judul: s[2], dimensi: 'Efektif',
                tujuan: 'Menjamin mutu layanan sub-klaster ' + s[0],
                do: 'Persentase pelaksanaan layanan ' + s[0] + ' yang memenuhi standar operasional ILP',
                num: 'Jumlah sasaran/layanan memenuhi standar', den: 'Total sasaran/kunjungan periode berjalan',
                target: s[3], frek: 'Bulanan / Register ILP', pj: s[1]
            };
        });
        _populateFullTqmCycle(sp.id, {
            klaster: sp.klaster, pj: sp.pj, indikator: sp.ind, base: sp.base, target: sp.target, end: sp.end, unit: '%',
            tema: sp.tema,
            masalahList: [
                { sumber: 'Capaian INM / IMPP / IMPEL', klaster: sp.klaster, uraian: 'Capaian ' + sp.ind + ' masih di bawah target standar', target: '>= ' + sp.target + '%', capaian: sp.base + '%', gap: (sp.base - sp.target) + '%', dampak: 'Menurunkan kinerja klaster ILP & mutu pelayanan masyarakat' },
                { sumber: 'PKP / SPM / Lokmin', klaster: sp.klaster, uraian: 'Koordinasi tindak lanjut antar sub-klaster dan jaringan Pustu/Posyandu belum seragam', target: '100%', capaian: '82%', gap: '-18%', dampak: 'Tindak lanjut kasus sasaran risiko tinggi tertunda' },
                { sumber: 'Audit Internal & RTM', klaster: sp.klaster, uraian: 'Ketepatan pelaporan register bulanan sub-klaster masih terlambat di 2 unit', target: '100%', capaian: '85%', gap: '-15%', dampak: 'Rekapitulasi data capaian klaster terlambat dibahas di Lokmin' }
            ],
            branches: [
                { kode: 'MT1', kat: 'Method', w1: 'Monitoring capaian sub-klaster belum berjalan rutin mingguan', w2: 'Evaluasi capaian hanya dilakukan saat akhir triwulan', w3: 'Belum ada jadwal review pra-Lokmin di tingkat klaster', w4: 'PJ sub-klaster tidak segera mengetahui gap bulanan', w5: 'Belum diterapkannya review rutin bulanan indikator IMPEL antar sub-klaster sebelum Lokmin', fakta: 'Rekap klaster menunjukkan 3 bulan terakhir evaluasi dilakukan setelah tenggat.' },
                { kode: 'MN1', kat: 'Man', w1: 'Sebagian petugas sub-klaster memegang tugas rangkap', w2: 'Pelayanan & pencatatan tertunda saat petugas dinas luar', w3: 'Belum ditetapkan petugas cadangan (back-up) per sub-klaster', w4: 'Alur serah terima tugas harian belum tertulis baku', w5: 'Belum ditetapkannya pembagian peran cadangan & kalender kerja baku pada setiap sub-klaster ILP', fakta: 'Ditemukan 2 sub-klaster mengalami keterlambatan layanan saat PJ utama cuti/tugas luar.' },
                { kode: 'MR1', kat: 'Material', w1: 'Format pencatatan capaian antar sub-klaster berbeda-beda', w2: 'Rekapitulasi data klaster membutuhkan waktu kompilasi lama', w3: 'Belum tersedia template rekap IMPEL digital seragam', w4: 'Belum dilakukan sosialisasi template standar ke kader/Pustu', w5: 'Ketiadaan formulir & dashboard rekap digital IMPEL terstandar bagi seluruh sub-klaster', fakta: 'Kompilasi manual memakan waktu 3–4 hari kerja tiap awal bulan.' },
                { kode: 'MC1', kat: 'Machine', w1: 'Pengingat jadwal tindak lanjut sasaran belum otomatis', w2: 'Tindak lanjut sasaran mangkir mengandalkan catatan manual', w3: 'Belum dimanfaatkan kalender pengingat digital/WA grup klaster', w4: 'Belum dibuat mekanisme pelacakan cepat sasaran risiko', w5: 'Belum optimalnya pemanfaatan media pengingat digital & grup koordinasi tindak lanjut sasaran ILP', fakta: '22% sasaran mangkir kontrol tidak segera dihubungi pada minggu yang sama.' }
            ],
            solusi: [
                { pilih: 'Pelaksanaan Review Rutin Indikator IMPEL Sub-Klaster setiap Minggu ke-4 Pra-Lokmin', banding: 'Rapat evaluasi eksternal berbayar setiap bulan', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% sub-klaster mengikuti review bulanan tepat waktu' },
                { pilih: 'Penetapan SK Pembagian Peran Cadangan (Back-up) & Kalender Kerja Baku Sub-Klaster ILP', banding: 'Penambahan pegawai kontrak baru di tiap sub-klaster', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% sub-klaster memiliki PJ utama & cadangan aktif' },
                { pilih: 'Standardisasi Template & Dashboard Rekap Digital IMPEL Lintas Sub-Klaster & Pustu', banding: 'Pembelian sistem informasi berlangganan baru', biaya: 300000, dana: 'BLUD', interTarget: '100% sub-klaster melapor memakai template digital baku' },
                { pilih: 'Aktivasi Kalender Pengingat Digital & Koordinasi WA Cepat Pelacakan Sasaran Mangkir', banding: 'Pengiriman surat panggilan cetak fisik untuk semua sasaran', biaya: 0, dana: 'Terintegrasi Operasional', interTarget: '100% sasaran prioritas dihubungi <= 3 hari pasca jadwal' }
            ],
            monthlyRows: [{ id: nextUid('mv'), nama: sp.ind, target: sp.target, unit: '%', months: sp.months }]
        });
    });
}

// ==========================================================================
// 3. PRESET TAB 8 (PPI & ICRA) & TAB 9 (KESELAMATAN PASIEN)
// ==========================================================================

function _loadPresetPpiKp() {
    var d8 = state.tabs.ppi;
    d8.specs.ppi_ind = [
        { id: nextUid('pp'), kat: 'Kewaspadaan Standar', elemen: 'Kepatuhan Kebersihan Tangan 5 Momen WHO', target: '85', cap: '76.4', rtl: 'Publikasi papan skor PPI, poster kontras & handrub <=1m' },
        { id: nextUid('pp'), kat: 'Kewaspadaan Standar', elemen: 'Kepatuhan Penggunaan APD & Etika Batuk', target: '100', cap: '94', rtl: 'Audit APD mingguan & masker gratis pasien batuk di loket' },
        { id: nextUid('pp'), kat: 'Kewaspadaan Standar', elemen: 'Dekontaminasi, Sterilisasi Alkes & Pengelolaan Limbah B3', target: '100', cap: '90', rtl: 'Uji indikator autoclave tiap siklus & pemilahan kuning/hitam' },
        { id: nextUid('pp'), kat: 'Kewaspadaan Isolasi', elemen: 'Kepatuhan Kewaspadaan Transmisi Airborne (Poli TB & Triase Batuk)', target: '100', cap: '85', rtl: 'Optimalisasi exhaust fan, alur cepat TB & APD N95' },
        { id: nextUid('pp'), kat: 'Surveilans & Bundles HAIs', elemen: 'Kepatuhan Bundles Phlebitis, IDO & ISK (Angka HAIs < 1,5%)', target: '100', cap: '91', rtl: 'Checklist bundles troli tindakan harian & surveilans aktif' },
        { id: nextUid('pp'), kat: 'Audit PPI', elemen: 'Pelaksanaan Audit PPI Triwulanan pada 14 Ruang Layanan', target: '100', cap: '86', rtl: 'Jadwal audit baku & verifikasi RTL temuan <= 14 hari' }
    ];
    d8.specs.icra_prg = [
        { id: nextUid('ip'), risiko: 'Penularan TB/ISPA di ruang tunggu & poli umum saat antrean padat', p: 4, d: 4, s: 3, skor: '', mit: 'Skrining batuk di pintu masuk, masker gratis, exhaust fan & jalur cepat Poli TB' },
        { id: nextUid('ip'), risiko: 'Tertusuk jarum/benda tajam (NSI) pada tindakan IGD, Gigi & Lab', p: 3, d: 4, s: 2, skor: '', mit: 'Larangan recapping, safety box <=3/4 penuh & alur profilaksis pasca pajanan' },
        { id: nextUid('ip'), risiko: 'Kontaminasi silang instrumen ruang gigi & bedah minor', p: 3, d: 4, s: 2, skor: '', mit: 'Sentralisasi sterilisasi autoclave terkalibrasi & cek indikator kimia' },
        { id: nextUid('ip'), risiko: 'Infeksi Phlebitis pada pemasangan infus Rawat Inap/IGD', p: 3, d: 3, s: 2, skor: '', mit: 'Penerapan 100% bundles infus, stiker tanggal pasang & observasi harian' }
    ];
    d8.specs.icra_kon = [
        { id: nextUid('ik'), proyek: 'Renovasi Plafon & Dinding Ruang KIA/Imunisasi', tipe: 'C', grp: 'Sedang', kelas: '', mit: 'Partisi plastik kedap debu, vakum HEPA, relokasi layanan sementara & pembersihan basah' },
        { id: nextUid('ik'), proyek: 'Perbaikan Lantai & Saluran Air Ruang IGD/Tindakan', tipe: 'C', grp: 'Tinggi', kelas: '', mit: 'Isolasi penuh area kerja, kontrol lalu lintas pekerja & disinfeksi terminal sebelum operasional' }
    ];
    d8.specs.icra_out = [
        { id: nextUid('io'), risiko: 'Potensi Outbreak / KLB Diare Akut & Muntaber Pasca Musim Hujan', p: 4, d: 4, s: 2, skor: '', mit: 'Aktivasi kewaspadaan kontak, stok oralit/cairan, disinfeksi klorin 0,5% & PE 1x24 jam' },
        { id: nextUid('io'), risiko: 'Potensi Outbreak / KLB Campak & Penyakit Menular Airborne', p: 3, d: 4, s: 3, skor: '', mit: 'Ruang isolasi sementara, APD N95, pelacakan kontak & koordinasi cepat Dinkes' }
    ];
    applySpecSchemaCalc('icra_prg', d8.specs.icra_prg);
    applySpecSchemaCalc('icra_kon', d8.specs.icra_kon);
    applySpecSchemaCalc('icra_out', d8.specs.icra_out);
    d8.specs.profil_mutu = [
        { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Kepatuhan Bundles Pencegahan Phlebitis & IDO (PPI)', dimensi: 'Keselamatan', tujuan: 'Menurunkan angka HAIs < 1,5%', do: 'Seluruh elemen bundles PPI dijalankan pada setiap tindakan invasif/infus', num: 'Tindakan patuh bundles', den: 'Total tindakan diamati', target: '100%', frek: 'Bulanan / Surveilans PPI', pj: 'Koordinator PPI' },
        { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Kepatuhan Pemilahan Limbah Medis Infeksius & Benda Tajam', dimensi: 'Keselamatan', tujuan: 'Mencegah pajanan infeksi & pencemaran lingkungan', do: 'Limbah medis terpilah 100% sesuai kode warna & safety box <=3/4', num: 'Ruang patuh pemilahan', den: '14 Ruang layanan', target: '100%', frek: 'Bulanan / Audit PPI', pj: 'Koord. PPI & Kesling' }
    ];
    _populateFullTqmCycle('ppi', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator Tim PPI', indikator: 'Kepatuhan Bundles HAIs & Kewaspadaan Standar PPI', base: 85, target: 100, end: 98.5, unit: '%',
        tema: 'Zero HAIs Melalui Kepatuhan Bundles & Pengendalian ICRA Terpadu',
        masalahList: [
            { sumber: 'Analisis ICRA / HVA / HRA', klaster: 'IGD, Poli TB & Ranap', uraian: 'Kepatuhan kewaspadaan transmisi airborne & bundles HAIs belum mencapai 100%', target: '100%', capaian: '85,0%', gap: '-15,0%', dampak: 'Risiko penularan TB/ISPA dan kejadian phlebitis/IDO di fasilitas' },
            { sumber: 'Audit Internal & RTM', klaster: 'Ruang Tindakan & Gigi', uraian: 'Pengisian safety box benda tajam di 2 ruang tindakan melebihi batas 3/4 penuh', target: '100%', capaian: '86,0%', gap: '-14,0%', dampak: 'Meningkatkan risiko cedera tertusuk jarum (NSI) petugas' },
            { sumber: 'Audit Internal & RTM', klaster: '14 Ruang Layanan', uraian: 'Tindak lanjut hasil audit PPI ruang layanan belum diverifikasi <= 14 hari', target: '100%', capaian: '86,0%', gap: '-14,0%', dampak: 'Ketidaksesuaian PPI berulang di periode audit berikutnya' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Checklist bundles HAIs belum rutin diisi di troli tindakan', w2: 'Belum ada audit silang bundles mingguan antara IGD & Rawat Inap', w3: 'Surveilans HAIs masih bergantung pada laporan pasif', w4: 'Belum ditetapkan mekanisme verifikasi bundles saat operan shift', w5: 'Belum diterapkannya audit silang bundles HAIs mingguan & checklist wajib di troli tindakan', fakta: 'Audit menemukan 30% pasien infus tidak memiliki catatan tanggal pasang lengkap.' },
            { kode: 'MN1', kat: 'Man', w1: 'Petugas jaga malam kadang melewatkan satu elemen bundles', w2: 'Pemahaman detail ICRA & bundles HAIs pada staf baru belum merata', w3: 'Simulasi praktik bundles & penanganan pajanan jarang dilakukan', w4: 'Belum dijadwalkan penyegaran PPI khusus tindakan invasif', w5: 'Belum terjadwalnya simulasi praktik bundles HAIs, APD N95 & alur pajanan setiap triwulan', fakta: '5 dari 14 petugas tindakan belum pernah mengikuti simulasi ulang bundles.' },
            { kode: 'MR1', kat: 'Material', w1: 'Stiker tanggal pasang infus & garis batas safety box belum seragam', w2: 'Petugas menulis tanggal pasang pada plester biasa yang mudah pudar', w3: 'Penanda batas maksimal 3/4 pada safety box kurang mencolok', w4: 'Belum diadakan stiker penanda khusus standar PPI', w5: 'Ketiadaan stiker tanggal pasang infus & penanda garis merah batas 3/4 safety box di troli tindakan', fakta: 'Hanya 2 dari 6 troli tindakan yang memiliki label tanggal khusus.' },
            { kode: 'EN1', kat: 'Environment', w1: 'Sirkulasi udara area triase batuk kurang optimal pada jam ramai', w2: 'Pasien batuk masih duduk bercampur di ruang tunggu umum', w3: 'Alur skrining batuk di pintu masuk belum disertai penanda jelas', w4: 'Exhaust fan poli TB belum dicek berkala setiap bulan', w5: 'Belum terpisahnya alur skrining batuk pintu masuk dan pemeliharaan rutin exhaust fan ruang TB', fakta: 'Pengukuran aliran udara menunjukkan 1 unit exhaust perlu pembersihan rutin.' }
        ],
        solusi: [
            { pilih: 'Audit Silang Bundles HAIs Mingguan & Pemasangan Checklist Wajib di Troli Tindakan', banding: 'Menugaskan 1 petugas khusus mengawasi tiap tindakan', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% troli tindakan memiliki & mengisi checklist bundles' },
            { pilih: 'Simulasi Praktik Bundles HAIs, APD N95 & Alur Pajanan NSI Setiap Triwulan di Lokmin', banding: 'Pelatihan sertifikasi PPI eksternal seluruh pegawai', biaya: 0, dana: 'Terintegrasi Lokmin', interTarget: '100% petugas klinis lulus uji praktik bundles & APD' },
            { pilih: 'Pengadaan Stiker Tanggal Pasang Infus & Penanda Garis Merah Batas 3/4 Safety Box', banding: 'Pembelian alat infus pintar elektronik', biaya: 400000, dana: 'BLUD', interTarget: '100% troli tindakan & safety box dilengkapi label standar' },
            { pilih: 'Penataan Jalur Cepat Skrining Batuk Pintu Masuk & Jadwal Servis Bulanan Exhaust Fan TB', banding: 'Pembangunan gedung isolasi terpisah baru', biaya: 600000, dana: 'BLUD', interTarget: '100% pasien batuk terdeteksi di triase & exhaust laik fungsi' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kepatuhan Bundles HAIs (Phlebitis/IDO/ISK)', target: 100, unit: '%', months: [85, 87, 89, 91, 93, 94, 95, 96, 97, 98, 98, 99] },
            { id: nextUid('mv'), nama: 'Kepatuhan Pemilahan Limbah Medis B3', target: 100, unit: '%', months: [90, 92, 93, 95, 96, 97, 98, 98, 99, 100, 100, 100] }
        ]
    });

    // TAB 9: KESELAMATAN PASIEN
    var d9 = state.tabs.kp;
    d9.specs.kp_std = [
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 1–2: Hak Pasien & Mendidik Pasien dan Keluarga', st: 'Terlaksana', bukti: 'Form informed consent & catatan edukasi RME', rtl: 'Audit kelengkapan edukasi triwulanan' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 3–4: Keselamatan Pasien dalam Kesinambungan Layanan & Peningkatan Kinerja', st: 'Terlaksana', bukti: 'Form transfer pasien, SBAR & laporan 6 SKP', rtl: 'Verifikasi hand-over SBAR tiap operan shift' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 5–7: Peran Kepemimpinan, Mendidik Staf & Komunikasi Keselamatan Pasien', st: 'Sebagian', bukti: 'SK Tim KP, notulensi Lokmin & materi orientasi', rtl: 'Jadwalkan pelatihan IKP/RCA & just culture seluruh staf' },
        { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 1–3: Membangun Kesadaran Nilai KP, Memimpin Staf & Integrasi ManRisk', st: 'Terlaksana', bukti: 'Survei Budaya KP & Profil Risiko lintas klaster', rtl: 'Perkuat dimensi respon tidak menyalahkan (non-punitive)' },
        { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 4–7: Sistem Pelaporan IKP, Komunikasi Pasien, Belajar & Cegah Cedera', st: 'Terlaksana', bukti: 'SOP Pelaporan IKP 2x24 jam, investigasi & RCA', rtl: 'Publikasi pembelajaran IKP anonim bulanan di Lokmin' }
    ];
    d9.specs.kp_skp = [
        { id: nextUid('sk'), skp: SKP_BAKU[0], ind: 'Kepatuhan 2 identitas aktif (Nama & Tgl Lahir)', target: '100', cap: '92', rtl: 'Audit mingguan & stiker pengingat di meja periksa' },
        { id: nextUid('sk'), skp: SKP_BAKU[1], ind: 'Kepatuhan TBaK & SBAR pelaporan nilai kritis', target: '100', cap: '90', rtl: 'Stempel TBaK & simulasi komunikasi SBAR IGD/Ranap' },
        { id: nextUid('sk'), skp: SKP_BAKU[2], ind: 'Pelabelan 100% obat LASA & High Alert (HAM)', target: '100', cap: '96', rtl: 'Pemisahan rak LASA, Tall Man Lettering & double check' },
        { id: nextUid('sk'), skp: SKP_BAKU[3], ind: 'Kepatuhan checklist bedah minor / pencabutan gigi', target: '100', cap: '98', rtl: 'Verifikasi time-out sebelum tindakan invasif' },
        { id: nextUid('sk'), skp: SKP_BAKU[4], ind: 'Kepatuhan kebersihan tangan 5 Momen WHO', target: '85', cap: '76.4', rtl: 'Sinergi GERTAK-5M bersama Tim PPI' },
        { id: nextUid('sk'), skp: SKP_BAKU[5], ind: 'Kepatuhan asesmen risiko jatuh (Get Up & Go)', target: '100', cap: '88', rtl: 'Pita kuning risiko jatuh, handrail & karpet anti-slip' }
    ];
    d9.specs.kp_bud = [
        { id: nextUid('kb'), dim: 'Kerja Sama dalam Unit Layanan', pos: '86', target: '80', rtl: 'Pertahankan kolaborasi lintas klaster ILP' },
        { id: nextUid('kb'), dim: 'Umpan Balik & Komunikasi Mengenai Insiden', pos: '78', target: '80', rtl: 'Sesi pembelajaran IKP anonim rutin di Lokmin' },
        { id: nextUid('kb'), dim: 'Respon Tidak Menyalahkan (Non-Punitive)', pos: '68', target: '80', rtl: 'Komitmen pimpinan penerapan just culture pelaporan IKP' },
        { id: nextUid('kb'), dim: 'Dukungan Manajemen untuk Keselamatan Pasien', pos: '84', target: '80', rtl: 'Prioritas anggaran sarana pencegahan jatuh & LASA' }
    ];
    d9.specs.kp_ikp = [
        { id: nextUid('ik'), tgl: '2026-03-14', unit: 'Farmasi', jns: 'KNC', uraian: 'Hampir tertukar obat nama mirip (LASA) saat penyiapan resep, terdeteksi saat double check', p: 3, d: 2, grd: '', rtl: 'Investigasi sederhana, pisahkan rak LASA & pasang label Tall Man Lettering' },
        { id: nextUid('ik'), tgl: '2026-06-22', unit: 'Poli Lansia', jns: 'KPCS', uraian: 'Lantai koridor licin saat hujan berpotensi menyebabkan pasien lansia terjatuh', p: 4, d: 2, grd: '', rtl: 'Pemasangan karpet anti-slip & rambu peringatan lantai basah' },
        { id: nextUid('ik'), tgl: '2026-09-10', unit: 'IGD', jns: 'KTC', uraian: 'Kesalahan penulisan dosis pada resep namun segera dikoreksi sebelum diminum pasien', p: 2, d: 3, grd: '', rtl: 'Investigasi sederhana, verifikasi ulang resep elektronik & edukasi staf' },
        { id: nextUid('ik'), tgl: '2026-10-05', unit: 'Rawat Inap', jns: 'KTD', uraian: 'Pasien lansia terpeleset ringan di kamar mandi tanpa cedera berat', p: 2, d: 4, grd: '', rtl: 'RCA <= 45 hari, pemasangan handrail kamar mandi & asesmen ulang risiko jatuh' }
    ];
    applySpecSchemaCalc('kp_ikp', d9.specs.kp_ikp);
    d9.specs.profil_mutu = [
        { id: nextUid('pm'), klaster: KLASTER_ILP[4], judul: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6) & 6 SKP Terpadu', dimensi: 'Keselamatan', tujuan: 'Mencegah insiden pasien jatuh & cedera layanan', do: 'Skrining Get Up & Go dilakukan 100% pada pasien lansia/berisiko di loket & poli', num: 'Pasien berisiko yang diskrining jatuh', den: 'Total pasien berisiko', target: '100%', frek: 'Bulanan / Audit SKP', pj: 'Koordinator Keselamatan Pasien' }
    ];
    _populateFullTqmCycle('kp', {
        klaster: KLASTER_ILP[4], pj: 'Koordinator Keselamatan Pasien', akarMethod: 'rca',
        indikator: 'Kepatuhan 6 Sasaran Keselamatan Pasien (SKP 6 & SKP 1)', base: 88, target: 100, end: 98.5, unit: '%',
        tema: 'Penguatan 6 SKP & Budaya Pelaporan IKP Tanpa Menyalahkan (Just Culture)',
        masalahList: [
            { sumber: 'Insiden Keselamatan Pasien (IKP)', klaster: 'Lintas Klaster', uraian: 'Kepatuhan asesmen risiko jatuh (SKP 6: 88%) dan identifikasi pasien (SKP 1: 92%) belum 100%', target: '100%', capaian: '88,0%', gap: '-12,0%', dampak: 'Terjadinya KTD pasien lansia terpeleset & risiko salah tindakan' },
            { sumber: 'Insiden Keselamatan Pasien (IKP)', klaster: 'Seluruh Unit', uraian: 'Skor dimensi respon tidak menyalahkan pada Survei Budaya KP masih rendah (68%)', target: '>= 80%', capaian: '68,0%', gap: '-12,0%', dampak: 'Pelaporan KNC dan KPCS oleh staf masih rendah (under-reporting)' },
            { sumber: 'Insiden Keselamatan Pasien (IKP)', klaster: 'Farmasi', uraian: 'Masih ditemukan insiden KNC obat LASA pada jam puncak layanan', target: '0 Insiden', capaian: '1 KNC', gap: '+1', dampak: 'Berisiko berkembang menjadi KTD kesalahan pemberian obat' }
        ],
        branches: [
            { kode: 'RC1', kat: 'Method', w1: 'Skrining Get Up & Go belum dilakukan sejak pintu masuk/pendaftaran', w2: 'Pasien risiko jatuh tidak langsung dikenali di ruang tunggu', w3: 'Belum ditetapkan alur penandaan pita kuning risiko jatuh', w4: 'Audit kepatuhan 6 SKP belum rutin per bulan', w5: 'Belum diterapkannya alur skrining Get Up & Go wajib di pendaftaran beserta penandaan pita kuning', fakta: 'Pada 12% pasien lansia tidak tercatat hasil skrining risiko jatuh di RME.' },
            { kode: 'RC2', kat: 'Man', w1: 'Staf masih ragu melaporkan insiden nyaris celaka (KNC/KPCS)', w2: 'Terdapat kekhawatiran dianggap bersalah saat melapor IKP', w3: 'Pemahaman prinsip just culture & alur lapor 2x24 jam belum merata', w4: 'Belum ada sesi pembelajaran IKP anonim rutin di Lokmin', w5: 'Belum terbangunnya budaya just culture dan sosialisasi alur pelaporan IKP 2x24 jam secara berkala', fakta: 'Skor dimensi non-punitive pada Survei Budaya KP baru 68% (< target 80%).' },
            { kode: 'RC3', kat: 'Material', w1: 'Sarana fisik pencegah jatuh di koridor & kamar mandi belum lengkap', w2: 'Lantai koridor licin saat hujan tanpa karpet anti-slip', w3: 'Kamar mandi rawat inap belum seluruhnya memiliki handrail', w4: 'Label Tall Man Lettering obat LASA belum terpasang pada semua item', w5: 'Keterbatasan handrail kamar mandi, karpet anti-slip, pita kuning & label LASA menonjol', fakta: 'Hasil RCA KTD kamar mandi menunjukkan tidak tersedianya pegangan tangan (handrail).' },
            { kode: 'RC4', kat: 'Machine', w1: 'Peringatan nilai kritis & verifikasi TBaK belum seragam', w2: 'Catatan telepon nilai kritis kerap tidak distempel TBaK', w3: 'Belum disediakan stempel TBaK di ruang IGD, Ranap & Lab', w4: 'Simulasi komunikasi SBAR antar shift belum terjadwal', w5: 'Belum tersedianya stempel TBaK & pelatihan komunikasi efektif SBAR terjadwal di IGD/Ranap/Lab', fakta: '10% catatan konsultasi telepon belum mencantumkan konfirmasi baca ulang.' }
        ],
        solusi: [
            { pilih: 'Penerapan Skrining Get Up & Go Wajib di Pendaftaran + Pemasangan Pita Kuning Risiko Jatuh', banding: 'Menugaskan pendamping khusus untuk setiap pasien lansia', biaya: 250000, dana: 'BLUD', interTarget: '100% pasien lansia/berisiko diskrining & ditandai pita kuning' },
            { pilih: 'Deklarasi Just Culture, Sosialisasi Alur IKP 2x24 Jam & Pembelajaran IKP Anonim di Lokmin', banding: 'Penggunaan konsultan eksternal budaya keselamatan', biaya: 0, dana: 'Terintegrasi Lokmin', interTarget: 'Skor budaya non-punitive meningkat dari 68% menjadi >= 82%' },
            { pilih: 'Pemasangan Handrail Kamar Mandi, Karpet Anti-Slip Koridor & Label Tall Man Lettering LASA', banding: 'Renovasi total lantai seluruh gedung Puskesmas', biaya: 1200000, dana: 'BLUD', interTarget: '100% titik rawan jatuh terpasang handrail/anti-slip & 100% LASA berlabel' },
            { pilih: 'Pengadaan Stempel TBaK & Simulasi Komunikasi Efektif SBAR Triwulanan di IGD/Ranap/Lab', banding: 'Sistem perekam telepon otomatis berbayar', biaya: 150000, dana: 'BLUD', interTarget: '100% pelaporan nilai kritis terdokumentasi SBAR & TBaK' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kepatuhan Identifikasi Pasien (SKP 1)', target: 100, unit: '%', months: [92, 93, 95, 96, 98, 99, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6)', target: 100, unit: '%', months: [88, 90, 91, 93, 95, 96, 97, 98, 98, 99, 100, 100] }
        ]
    });
}

// ==========================================================================
// 4. PRESET TAB 10 (MFK/HVA), TAB 11 (K3/HRA), TAB 12 (MANRISK/FMEA)
// ==========================================================================

function _loadPresetMfkK3Manrisk() {
    // TAB 10: MFK & HVA
    var d10 = state.tabs.mfk;
    d10.specs.mfk_hva = [
        ['Alam', 'Gempa Bumi', 2, 2, 2, 2, 2, 2, 2, 'Simulasi evakuasi, pemetaan titik kumpul & perkuatan rak alkes/obat'],
        ['Alam', 'Banjir / Genangan Hujan Deras', 2, 1, 2, 2, 2, 1, 2, 'Peninggian panel listrik, pompa air & pengamanan arsip/farmasi'],
        ['Teknologi', 'Padam Listrik PLN Berkepanjangan', 3, 2, 1, 3, 2, 2, 2, 'Uji coba genset mingguan, UPS RME/Lab & cadangan BBM 48 jam'],
        ['Teknologi', 'Kebakaran Gedung / Korsleting Listrik', 2, 3, 3, 3, 2, 2, 2, 'Inspeksi APAR bulanan, cek panel listrik & latihan Kode Merah'],
        ['Manusia', 'Kecelakaan Massal (KLL) / Kerusuhan', 2, 3, 1, 2, 2, 2, 2, 'Aktivasi Disaster Plan, triase halaman & koordinasi cepat PSC 119'],
        ['Hazmat', 'Tumpahan Limbah B3 / Reagen Lab', 2, 2, 1, 2, 2, 1, 2, 'Spill kit lengkap di Lab/IGD/TPS B3 & SOP penanganan tumpahan']
    ].map(function (x) {
        return { id: nextUid('hv'), kat: x[0], kjd: x[1], p: x[2], hm: x[3], pr: x[4], bs: x[5], ks: x[6], in: x[7], ek: x[8], ris: '', mit: x[9] };
    });
    applySpecSchemaCalc('mfk_hva', d10.specs.mfk_hva);
    d10.specs.profil_mutu = [
        { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Kepatuhan Inspeksi Utilitas, APAR & Kalibrasi Alkes (MFK)', dimensi: 'Keselamatan', tujuan: 'Menjamin keamanan fisik fasilitas & keandalan alkes', do: 'Persentase unit APAR, genset, TPS B3 & alkes wajib uji yang terinspeksi/terkalibrasi laik pakai', num: 'Unit laik & terkalibrasi', den: 'Total unit wajib uji', target: '100%', frek: 'Bulanan / Register MFK', pj: 'Koordinator MFK' }
    ];
    _populateFullTqmCycle('mfk', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator MFK Puskesmas', indikator: 'Kesiapan Utilitas, APAR & Kalibrasi Alkes (MFK)', base: 84, target: 100, end: 98.5, unit: '%',
        tema: 'Kesiapsiagaan Fasilitas, Utilitas & Mitigasi Risiko HVA',
        masalahList: [
            { sumber: 'Analisis ICRA / HVA / HRA', klaster: 'Seluruh Gedung', uraian: 'Kepatuhan inspeksi bulanan APAR, uji genset & kalibrasi alkes baru 84%', target: '100%', capaian: '84,0%', gap: '-16,0%', dampak: 'Risiko kegagalan utilitas saat listrik padam atau kebakaran' },
            { sumber: 'Analisis ICRA / HVA / HRA', klaster: 'Lab, IGD & TPS B3', uraian: 'Kelengkapan isi spill kit B3 belum merata di seluruh titik berisiko', target: '100%', capaian: '75,0%', gap: '-25,0%', dampak: 'Penanganan tumpahan bahan kimia/infeksius lambat' },
            { sumber: 'Audit Internal & RTM', klaster: 'Seluruh Pegawai', uraian: 'Simulasi Kode Merah & evakuasi bencana belum diikuti 100% pegawai', target: '100%', capaian: '70,0%', gap: '-30,0%', dampak: 'Respon tim saat keadaan darurat belum terlatih merata' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Pengecekan APAR & genset belum tercatat teratur setiap bulan', w2: 'Kartu kendali tidak terpasang pada semua unit APAR/utilitas', w3: 'Belum ada jadwal inspeksi tetap pekan pertama setiap bulan', w4: 'Laporan kelayakan MFK tidak rutin dibahas di Lokmin', w5: 'Belum diterapkannya kartu kendali & jadwal inspeksi MFK wajib setiap pekan pertama bulanan', fakta: '4 dari 12 unit APAR tidak memiliki catatan cek tekanan 3 bulan terakhir.' },
            { kode: 'MN1', kat: 'Man', w1: 'Sebagian pegawai belum terampil menggunakan APAR saat darurat', w2: 'Latihan praktik Kode Merah & evakuasi belum terjadwal tahunan', w3: 'Pegawai baru belum mendapat orientasi denah jalur evakuasi', w4: 'Simulasi hanya diikuti sebagian kecil staf saat akreditasi', w5: 'Belum terjadwalnya simulasi tahunan Kode Merah, praktik APAR & evakuasi bagi seluruh 55 pegawai', fakta: '30% pegawai belum pernah mempraktikkan cara pakai APAR secara langsung.' },
            { kode: 'MR1', kat: 'Material', w1: 'Isi spill kit B3 di beberapa ruang tidak lengkap', w2: 'Pengisian ulang APD & penyerap tumpahan pasca pakai tertunda', w3: 'Belum ada daftar inventaris terpusat masa kedaluwarsa spill kit & APAR', w4: 'Pengusulan isi ulang tidak masuk jadwal pengadaan berkala', w5: 'Belum tersedianya sistem inventaris terpusat & stok cadangan spill kit B3 serta isi ulang APAR', fakta: 'Spill kit di TPS B3 kekurangan kacamata pelindung dan plastik kuning tebal.' },
            { kode: 'MC1', kat: 'Machine', w1: 'Sebagian alkes mendekati batas waktu kalibrasi tahunan', w2: 'Jadwal kalibrasi alkes belum dipetakan sejak awal tahun anggaran', w3: 'Koordinasi penganggaran kalibrasi BLUD sering terlambat', w4: 'Stiker jatuh tempo kalibrasi di alat tidak dipantau rutin', w5: 'Belum adanya jadwal induk kalibrasi alkes tahunan terintegrasi dengan perencanaan BLUD', fakta: '5 unit tensimeter & 1 autoclave memerlukan pembaruan sertifikat kalibrasi.' }
        ],
        solusi: [
            { pilih: 'Penerapan Kartu Kendali & Inspeksi Wajib APAR, Genset, IPAL & TPS B3 Pekan Pertama Bulanan', banding: 'Kontrak pihak ketiga untuk inspeksi harian', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% unit APAR, genset & utilitas terinspeksi tiap bulan' },
            { pilih: 'Simulasi Tahunan Kode Merah, Praktik APAR & Evakuasi Bencana bagi Seluruh 55 Pegawai', banding: 'Mengirim seluruh pegawai diklat pemadam luar kota', biaya: 450000, dana: 'BLUD', interTarget: '100% pegawai mengikuti simulasi Kode Merah & evakuasi' },
            { pilih: 'Pemenuhan 4 Paket Spill Kit B3 Lengkap (Lab, IGD, Gigi, TPS B3) & Inventaris Masa Berlaku', banding: 'Pengadaan lemari Hazmat otomatis berbiaya tinggi', biaya: 800000, dana: 'BLUD', interTarget: '100% titik berisiko B3 memiliki spill kit lengkap & siap pakai' },
            { pilih: 'Penyusunan Jadwal Induk Kalibrasi Alkes Tahunan & Realisasi Kalibrasi BPFK via BLUD', banding: 'Penggantian seluruh alkes lama tanpa kalibrasi', biaya: 2500000, dana: 'BLUD', interTarget: '100% alkes wajib uji memiliki sertifikat kalibrasi berlaku' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Kepatuhan Inspeksi MFK, APAR & Kalibrasi Alkes', target: 100, unit: '%', months: [84, 86, 88, 90, 92, 94, 95, 96, 97, 98, 98, 100] }]
    });

    // TAB 11: K3 & HRA
    var d11 = state.tabs.k3;
    d11.specs.k3_hra = [
        ['Ruang Genset & Poli Gigi', 'Fisik', 'Kebisingan mesin genset/kompresor & pencahayaan < 300 lux', 3, 3, '', 'Rekayasa Teknik', 'Peredam genset, ear plug & penggantian lampu LED >= 300 lux'],
        ['Laboratorium & Sterilisasi', 'Kimia', 'Paparan uap klorin/reagen & bahan desinfektan B3', 3, 4, '', 'Substitusi', 'Ventilasi exhaust, MSDS terpasang & APD masker/sarung tangan nitril'],
        ['IGD, Poli TB & Lab', 'Biologi', 'Tertusuk jarum bekas (NSI) & paparan aerosol/droplet TB', 4, 4, '', 'Administratif', 'Larangan recapping, safety box <=3/4, APD N95 & vaksinasi Hepatitis B'],
        ['Loket, RME & Poli', 'Ergonomi', 'Posisi duduk statis > 4 jam & angkat pasien manual', 4, 3, '', 'Administratif', 'Peregangan kerja 10.00/14.00, kursi ergonomis & teknik angkat aman'],
        ['IGD & Rawat Inap', 'Psikososial', 'Beban kerja shift malam & penanganan komplain pasien', 3, 3, '', 'Administratif', 'Rotasi shift proporsional, konseling & pemeriksaan kesehatan berkala (MCU)']
    ].map(function (x) {
        return { id: nextUid('hr'), unit: x[0], kat: x[1], sbr: x[2], p: x[3], s: x[4], lvl: '', hrk: x[6], mit: x[7] };
    });
    applySpecSchemaCalc('k3_hra', d11.specs.k3_hra);
    d11.specs.profil_mutu = [
        { id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: 'Kepatuhan Pengendalian Risiko HRA K3 & Zero Insiden NSI', dimensi: 'Keselamatan', tujuan: 'Melindungi kesehatan & keselamatan kerja seluruh 55 pegawai', do: 'Pengendalian 5 kategori bahaya HRA terlaksana 100% dan 0 kejadian tertusuk jarum (NSI)', num: 'Unit patuh K3 & bebas NSI', den: '14 Ruang & 55 Pegawai', target: '100%', frek: 'Triwulanan / Register K3', pj: 'Koordinator K3' }
    ];
    _populateFullTqmCycle('k3', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator K3 Puskesmas', indikator: 'Kepatuhan Pengendalian Risiko HRA K3 & Zero NSI', base: 82, target: 100, end: 97.5, unit: '%',
        tema: 'Budaya Kerja Aman, Sehat & Ergonomis (K3 FKTP)',
        masalahList: [
            { sumber: 'Analisis ICRA / HVA / HRA', klaster: '14 Ruang Layanan', uraian: 'Kepatuhan pengendalian bahaya biologi/ergonomi & cakupan MCU pegawai baru 82%', target: '100%', capaian: '82,0%', gap: '-18,0%', dampak: 'Risiko penyakit akibat kerja (PAK), nyeri punggung & pajanan NSI' },
            { sumber: 'Audit Internal & RTM', klaster: 'Lab & Gudang Farmasi', uraian: 'Lembar MSDS (LDKB) bahan kimia B3 belum terpasang lengkap di semua rak penyimpanan', target: '100%', capaian: '75,0%', gap: '-25,0%', dampak: 'Penanganan darurat paparan bahan kimia tidak sesuai prosedur' },
            { sumber: 'Analisis ICRA / HVA / HRA', klaster: 'Seluruh Pegawai', uraian: 'Pelaporan insiden nyaris celaka (near miss) K3 belum berjalan tertib', target: '100%', capaian: '70,0%', gap: '-30,0%', dampak: 'Potensi bahaya kerja tidak segera dimitigasi' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Inspeksi keselamatan kerja per ruang belum dilakukan berkala', w2: 'Belum ada checklist audit K3 terstandar untuk 5 kategori bahaya', w3: 'Pemantauan K3 hanya dilakukan insidental saat ada keluhan', w4: 'Hasil evaluasi HRA tidak dimonitor tiap triwulan', w5: 'Belum adanya checklist audit K3 ruang per triwulan yang mencakup 5 kategori bahaya HRA', fakta: 'Audit triwulanan tahun lalu belum mencakup bahaya ergonomi & pencahayaan.' },
            { kode: 'MN1', kat: 'Man', w1: 'Pegawai belum rutin melakukan peregangan kerja & MCU berkala', w2: 'Sosialisasi alur pasca pajanan NSI & teknik angkat aman jarang dilakukan', w3: 'Kesadaran pelaporan near miss K3 masih rendah', w4: 'Jadwal MCU pegawai belum terintegrasi program K3', w5: 'Belum terjadwalnya sosialisasi alur pajanan NSI, senam peregangan & pemeriksaan kesehatan berkala pegawai', fakta: '20% pegawai melaporkan keluhan pegal leher/punggung akibat duduk statis.' },
            { kode: 'MR1', kat: 'Material', w1: 'Lembar MSDS & rambu bahaya K3 belum lengkap di area B3', w2: 'MSDS bahan kimia lama tidak diperbarui saat pengadaan reagen baru', w3: 'Poster panduan peregangan kerja tidak tersedia di ruang loket/RME', w4: 'Belum tersedia map MSDS khusus di Lab, Farmasi & TPS B3', w5: 'Ketiadaan map MSDS/LDKB mutakhir, rambu bahaya K3 & poster ergonomi di titik kerja berisiko', fakta: '3 jenis reagen kimia baru di Lab belum memiliki lembar MSDS tercetak.' },
            { kode: 'MC1', kat: 'Machine', w1: 'Pencahayaan di 2 ruang pelayanan & peredam genset belum optimal', w2: 'Lampu lama redup belum diganti LED hemat energi', w3: 'Pengukuran intensitas cahaya & kebisingan belum berkala', w4: 'Pemeliharaan sarpras K3 belum masuk daftar prioritas rutin', w5: 'Belum dilakukannya pengukuran lingkungan kerja berkala & peremajaan lampu LED/peredam genset', fakta: 'Hasil cek visual ruang arsip & genset menunjukkan pencahayaan kurang memadai.' }
        ],
        solusi: [
            { pilih: 'Inspeksi K3 Triwulanan Menggunakan Checklist Baku 5 Kategori Bahaya HRA di 14 Ruang', banding: 'Audit K3 berbayar lembaga eksternal tiap bulan', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% (14/14) ruang diaudit K3 tiap triwulan' },
            { pilih: 'Peregangan Kerja Harian Pukul 10.00/14.00, Sosialisasi Alur NSI & MCU Pegawai Berkala', banding: 'Rujukan MCU seluruh pegawai ke rumah sakit swasta', biaya: 0, dana: 'Swadaya & Lab Internal', interTarget: '100% pegawai mengikuti MCU internal & peregangan rutin' },
            { pilih: 'Penyusunan Map MSDS/LDKB Mutakhir, Rambu Bahaya K3 & Poster Ergonomi di Unit Berisiko', banding: 'Papan penunjuk LED digital di tiap ruang', biaya: 400000, dana: 'BLUD', interTarget: '100% bahan kimia B3 memiliki MSDS & rambu terpasang' },
            { pilih: 'Penggantian Lampu LED >= 300 Lux, Penyediaan Ear Plug Genset & Cek Lingkungan Kerja', banding: 'Penggantian mesin genset baru seluruhnya', biaya: 750000, dana: 'BLUD', interTarget: '100% ruang memenuhi standar pencahayaan & kebisingan K3' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Kepatuhan Pengendalian Risiko HRA K3', target: 100, unit: '%', months: [82, 84, 86, 88, 90, 91, 93, 94, 95, 96, 97, 97.5] }]
    });

    // TAB 12: MANRISK & FMEA
    var d12 = state.tabs.manrisk;
    d12.specs.mr_reg = [
        [KLASTER_ILP[4], 'Kesalahan pemberian obat LASA pada jam sibuk Farmasi', 'Rak obat mirip berdekatan & belum konsisten double check', 3, 4, 'Pemisahan rak LASA, stiker Tall Man Lettering & wajib double check', 'PJ Farmasi'],
        [KLASTER_ILP[4], 'Keterlambatan penanganan pasien gawat darurat IGD', 'Triase belum terpilah saat kunjungan simultan', 2, 5, 'Penerapan triase cepat <=5 menit & sistem panggil tim cadangan', 'PJ IGD'],
        [KLASTER_ILP[1], 'Kerusakan potensi vaksin akibat suhu cold chain keluar 2–8°C', 'Fluktuasi listrik & pemantauan suhu hari libur terlewat', 2, 4, 'Thermometer alarm digital, piket cek suhu hari libur & UPS/genset', 'PJ Imunisasi'],
        [KLASTER_ILP[0], 'Gangguan jaringan RME menghambat antrean pendaftaran', 'Koneksi internet tunggal tanpa jalur cadangan', 4, 3, 'Modem backup 4G/5G & SOP peralihan formulir manual darurat', 'PJ SIK'],
        [KLASTER_ILP[3], 'Penularan TB di ruang tunggu pasien umum & lansia', 'Alur pasien batuk belum terpisah sejak loket', 3, 4, 'Skrining batuk pintu masuk, masker gratis & jalur cepat Poli TB', 'PJ Klaster 4']
    ].map(function (x) { return { id: nextUid('mr'), kl: x[0], ris: x[1], ak: x[2], p: x[3], d: x[4], grd: '', mit: x[5], pj: x[6] }; });
    d12.specs.mr_fmea = [
        ['Penyerahan Obat Farmasi', 'Obat LASA tertukar saat antrean padat', 'Salah minum obat / KTD', 7, 6, 6, 'Pemisahan rak LASA, stiker warna & verifikasi 5 Benar', 5, 2, 2],
        ['Identifikasi Pasien IGD', 'Pasien nama sama tidak dicek tanggal lahir', 'Salah tindakan / obat', 8, 4, 5, 'Wajib 2 identitas aktif & gelang identitas IGD/Ranap', 6, 2, 2],
        ['Penyimpanan Cold Chain Vaksin', 'Suhu kulkas vaksin < 2°C atau > 8°C', 'Vaksin rusak / KIPI', 8, 3, 6, 'Alarm suhu digital, checklist 2x/hari & UPS backup', 6, 1, 2],
        ['Pelayanan Sampel Laboratorium', 'Label tabung spesimen tertukar', 'Salah diagnosis & terapi', 7, 4, 5, 'Pelabelan barcode di depan pasien & double check hasil', 5, 2, 2]
    ].map(function (x) { return { id: nextUid('fm'), prs: x[0], mod: x[1], efk: x[2], s: x[3], o: x[4], d: x[5], rpn: '', red: x[6], s2: x[7], o2: x[8], d2: x[9], rpn2: '' }; });
    applySpecSchemaCalc('mr_reg', d12.specs.mr_reg);
    applySpecSchemaCalc('mr_fmea', d12.specs.mr_fmea);
    _populateFullTqmCycle('manrisk', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator Manajemen Risiko', akarMethod: 'tree',
        indikator: 'Realisasi Mitigasi Profil Risiko Tinggi/Ekstrem & Penurunan RPN FMEA', base: 75, target: 100, end: 96.5, unit: '%',
        tema: 'Pengendalian Risiko Proaktif Lintas Klaster ILP & Redesain FMEA',
        masalahList: [
            { sumber: 'Manajemen Risiko & FMEA', klaster: 'Seluruh Klaster ILP', uraian: 'Realisasi mitigasi risiko derajat Tinggi/Ekstrem & proses RPN > 150 baru 75%', target: '100%', capaian: '75,0%', gap: '-25,0%', dampak: 'Potensi insiden klinis, gangguan operasional RME, dan kerusakan vaksin' },
            { sumber: 'Manajemen Risiko & FMEA', klaster: 'Klaster 1–4 & LK', uraian: 'Pembaruan daftar risiko tahunan dari 5 Klaster ILP belum tepat waktu', target: '100%', capaian: '80,0%', gap: '-20,0%', dampak: 'Profil risiko Puskesmas belum mencerminkan ancaman aktual lapangan' },
            { sumber: 'Audit Internal & RTM', klaster: 'Lintas Klaster', uraian: 'Evaluasi ulang RPN pasca redesain FMEA belum dilakukan per semester', target: '100%', capaian: '70,0%', gap: '-30,0%', dampak: 'Efektivitas redesain proses berisiko tinggi belum terukur' }
        ],
        branches: [
            { kode: 'PM1', kat: 'Method', w1: 'Status mitigasi profil risiko tidak dipantau secara berkala', w2: 'Daftar risiko hanya disusun di awal tahun tanpa review triwulanan', w3: 'Belum ada integrasi agenda evaluasi risiko di Lokmin', w4: 'PJ risiko tidak menerima pengingat tenggat mitigasi', w5: 'Belum diterapkannya review triwulanan status mitigasi Profil Risiko & RPN FMEA di forum Lokmin', fakta: '3 dari 5 risiko derajat Tinggi baru dimitigasi sebagian pada semester I.' },
            { kode: 'PM2', kat: 'Man', w1: 'Pemahaman skoring P × D dan FMEA antar PJ klaster belum seragam', w2: 'Beberapa PJ masih menyamakan keluhan biasa dengan risiko strategis', w3: 'Belum dilakukan pendampingan praktis penyusunan register risiko ILP', w4: 'Materi pelatihan ISO 31000/PMK 25/2019 belum disegarkan', w5: 'Belum meratanya kompetensi PJ Klaster dalam grading risiko & analisis proaktif FMEA', fakta: 'Terdapat variasi penilaian dampak pada 2 klaster saat penyusunan awal.' },
            { kode: 'PM3', kat: 'Material', w1: 'Template register risiko antar unit sebelumnya berbeda format', w2: 'Penggabungan profil risiko tingkat Puskesmas memakan waktu lama', w3: 'Belum ditetapkan 1 formulir digital standar untuk 5 Klaster ILP', w4: 'Arsip bukti mitigasi tersebar di masing-masing unit', w5: 'Belum digunakannya template digital baku Register Risiko & FMEA terpadu untuk 5 Klaster ILP', fakta: 'Pengumpulan register manual tahun lalu terlambat 3 minggu.' },
            { kode: 'PM4', kat: 'Machine', w1: 'Jaringan RME & cold chain vaksin belum seluruhnya memiliki backup otomatis', w2: 'Modem cadangan & thermometer alarm baru tersedia sebagian', w3: 'Pengujian sistem backup darurat belum dijadwalkan rutin', w4: 'Kebutuhan alat mitigasi risiko belum diprioritaskan di RUK/BLUD', w5: 'Belum tersedianya sistem backup otomatis (modem 4G RME & alarm cold chain) pada proses RPN tertinggi', fakta: 'Tercatat 3 kali gangguan koneksi RME & 2 kali lupa cek suhu hari libur.' }
        ],
        solusi: [
            { pilih: 'Review Triwulanan Status Mitigasi Profil Risiko & Evaluasi Ulang RPN FMEA pada Lokmin', banding: 'Menyewa auditor risiko eksternal setiap triwulan', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% risiko Tinggi/Ekstrem direview tiap triwulan' },
            { pilih: 'Workshop Internal Grading Risiko (P×D) & FMEA bagi Seluruh PJ Klaster & Sub-Klaster ILP', banding: 'Pelatihan manajemen risiko di luar kota', biaya: 0, dana: 'Terintegrasi Lokmin', interTarget: '100% PJ Klaster mampu menyusun register risiko & FMEA akurat' },
            { pilih: 'Penerapan Template Digital Terpadu Register Risiko & FMEA (Generator Mutu CSV Smart-Merge)', banding: 'Pengembangan sistem ERP manajemen risiko berbayar', biaya: 0, dana: 'Swadaya Digital', interTarget: '100% klaster mengirimkan CSV register risiko tepat waktu' },
            { pilih: 'Pengadaan Modem Backup 4G RME & Thermometer Alarm Digital Cold Chain Vaksin via BLUD', banding: 'Penggantian seluruh server & kulkas vaksin baru', biaya: 1100000, dana: 'BLUD', interTarget: '100% sistem backup RME & alarm suhu vaksin aktif berfungsi' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Realisasi Mitigasi Profil Risiko & FMEA', target: 100, unit: '%', months: [75, 78, 80, 84, 86, 88, 90, 92, 93, 95, 96, 96.5] }]
    });
}

// ==========================================================================
// 5. PRESET TAB 13 (KELUHAN & SKM), TAB 14 (AUDIT INTERNAL/RTM) & TAB 15 (INDUK)
// ==========================================================================

function _loadPresetSkmAuditInduk() {
    // TAB 13: KELUHAN & SKM
    var d13 = state.tabs.skm;
    d13.specs.keluhan = [
        { id: nextUid('kl'), tgl: '2026-02-12', knl: 'Kotak Saran', unit: 'Loket & Poli Umum', isi: 'Antrean pendaftaran hari Senin cukup lama pada pukul 08.30–10.00 WIB', grd: 'Hijau (7 hr)', tl: 'Penambahan 1 petugas loket jam puncak & aktivasi antrean prioritas', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2026-05-19', knl: 'WhatsApp Resmi', unit: 'Farmasi', isi: 'Waktu tunggu obat racikan anak mencapai 35 menit pada jam padat', grd: 'Kuning (3 hr)', tl: 'Pemisahan jalur racikan vs non-racikan & papan estimasi waktu tunggu', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2026-08-04', knl: 'Tatap Muka / CS', unit: 'IGD', isi: 'Keluarga pasien merasa penjelasan alur rujukan perlu lebih rinci', grd: 'Merah (1x24 jam)', tl: 'Klarifikasi langsung < 24 jam, pendampingan rujukan & penguatan komunikasi SBAR', st: 'Selesai' },
        { id: nextUid('kl'), tgl: '2026-10-21', knl: 'SP4N-LAPOR', unit: 'Sarpras', isi: 'Kursi ruang tunggu lansia kurang memadai saat kunjungan pagi ramai', grd: 'Hijau (7 hr)', tl: 'Penambahan 2 deret kursi prioritas lansia/ibu hamil di area depan', st: 'Selesai' }
    ];
    var nrrs = [3.48, 3.36, 3.22, 3.68, 3.44, 3.52, 3.56, 3.40, 3.32];
    var rtls = [
        'Pertahankan papan informasi syarat layanan yang jelas di pintu masuk',
        'Sederhanakan alur triase & pemetaan loket berbasis 5 Klaster ILP',
        'Percepat antrean RME & pemisahan jalur obat racikan/non-racikan',
        'Pertahankan transparansi tarif Perda dan layanan gratis peserta JKN',
        'Jaga kesesuaian paket pelayanan sesuai standar masing-masing klaster',
        'Lanjutkan pelatihan klinis & penyegaran SOP berkala pegawai',
        'Pertahankan budaya 5S (Senyum, Sapa, Salam, Sopan, Santun)',
        'Publikasikan QR Code SKM & nomor WA aduan di 14 ruang layanan',
        'Tambah kursi prioritas lansia/ibu hamil & optimalkan ventilasi tunggu'
    ];
    d13.specs.skm_9 = SKM_BAKU.map(function (u, i) {
        return { id: nextUid('sk'), kd: u[0], uns: u[1], nrr: nrrs[i], ter: '', ikm: '', mutu: '', rtl: rtls[i] };
    });
    applySpecSchemaCalc('skm_9', d13.specs.skm_9);
    _populateFullTqmCycle('skm', {
        klaster: KLASTER_ILP[0], pj: 'PJ Pengaduan & Survei SKM', indikator: 'Nilai Indeks Kepuasan Masyarakat (IKM 9 Unsur)', base: 81.2, target: 85.0, end: 88.4, unit: '',
        tema: 'Percepatan Waktu Layanan & Respon Pengaduan Pelanggan Prima',
        masalahList: [
            { sumber: 'Survei Kepuasan Masyarakat (SKM)', klaster: 'Loket, Poli & Farmasi', uraian: 'Skor unsur waktu penyelesaian (U3: 80,5) & sarpras tunggu (U9: 83,0) terendah pada SKM', target: '>= 85,0', capaian: '81,2', gap: '-3,8 poin', dampak: 'Menurunkan persepsi kepuasan masyarakat terhadap kecepatan layanan' },
            { sumber: 'Keluhan / Pengaduan Pelanggan', klaster: 'Seluruh Ruang', uraian: 'Keluhan lisan harian di ruang layanan belum seluruhnya tercatat pada register aduan', target: '100%', capaian: '78,0%', gap: '-22,0%', dampak: 'Peluang perbaikan dari masukan langsung pasien terlewat' },
            { sumber: 'Survei Kepuasan Masyarakat (SKM)', klaster: '14 Ruang Layanan', uraian: 'Pemasangan QR Code survei SKM & kanal pengaduan belum merata di semua meja poli', target: '100%', capaian: '65,0%', gap: '-35,0%', dampak: 'Partisipasi responden survei harian belum maksimal' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Belum ada pemantauan berkala waktu tunggu loket, poli & farmasi', w2: 'Penumpukan antrean pada jam puncak tidak segera diurai', w3: 'Belum ditetapkan pemisahan jalur antrean prioritas lansia/ibu hamil', w4: 'Belum tersedia papan estimasi waktu tunggu layanan', w5: 'Belum diterapkannya sistem antrean prioritas & monitoring waktu tunggu bulanan lintas loket–farmasi', fakta: 'Pengukuran acak menunjukkan waktu tunggu Senin pagi mencapai 28 menit.' },
            { kode: 'MN1', kat: 'Man', w1: 'Sebagian keluhan lisan pasien tidak dicatat ke buku/register pengaduan', w2: 'Petugas menganggap keluhan kecil yang sudah dijawab tidak perlu dicatat', w3: 'Pemahaman grading warna keluhan (Hijau/Kuning/Merah) belum merata', w4: 'Sosialisasi SOP penanganan pengaduan belum berkala', w5: 'Belum konsistennya pencatatan keluhan lisan & penerapan SLA grading warna oleh seluruh petugas layanan', fakta: 'Hanya 4 keluhan formal tercatat meski ada masukan lisan rutin di poli.' },
            { kode: 'MR1', kat: 'Material', w1: 'QR Code SKM & informasi kanal pengaduan hanya terpasang di loket depan', w2: 'Pasien di ruang farmasi dan poli kesulitan mengakses survei digital', w3: 'Belum dicetak standing acrylic QR Code SKM untuk 14 ruang layanan', w4: 'Papan informasi alur layanan ILP belum diperbarui', w5: 'Ketiadaan media standing QR Code SKM & informasi kanal pengaduan di seluruh 14 meja layanan', fakta: 'Inspeksi menemukan 9 dari 14 ruang belum memiliki QR Code survei SKM.' },
            { kode: 'EN1', kat: 'Environment', w1: 'Kursi tunggu prioritas lansia & ibu hamil terbatas saat pagi ramai', w2: 'Sebagian pasien lansia berdiri menunggu panggilan loket', w3: 'Penataan kursi ruang tunggu belum memberi zona prioritas jelas', w4: 'Penambahan kursi prioritas belum direalisasikan', w5: 'Keterbatasan kursi prioritas lansia/ibu hamil & penataan zona tunggu yang nyaman di area depan', fakta: 'Muncul aduan melalui SP4N-LAPOR terkait kurangnya kursi tunggu lansia.' }
        ],
        solusi: [
            { pilih: 'Aktivasi Antrean Prioritas Lansia/Ibu Hamil, Tambahan Petugas Jam Puncak & Monitor Waktu Tunggu', banding: 'Pembangunan gedung ruang tunggu baru', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: 'Waktu tunggu loket & obat non-racikan <= 15 menit (100%)' },
            { pilih: 'Sosialisasi SLA Grading Warna Keluhan (Hijau/Kuning/Merah) & Wajib Catat Keluhan Lisan/WA', banding: 'Membentuk divisi call center 24 jam terpisah', biaya: 0, dana: 'Terintegrasi Lokmin', interTarget: '100% keluhan tercatat & selesai tepat waktu sesuai SLA' },
            { pilih: 'Pengadaan 14 Standing Acrylic QR Code SKM, Kanal Pengaduan & Papan Estimasi Waktu Tunggu', banding: 'Pengadaan mesin kios survei layar sentuh di tiap poli', biaya: 560000, dana: 'BLUD', interTarget: '100% (14/14) ruang terpasang QR Code SKM & info aduan' },
            { pilih: 'Penataan Zona Tunggu & Penambahan 2 Deret Kursi Prioritas Lansia/Ibu Hamil via BLUD', banding: 'Renovasi total interior lobi Puskesmas', biaya: 1800000, dana: 'BLUD', interTarget: 'Skor unsur sarpras (U9) meningkat dari 83,0 menjadi >= 88,0' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Nilai Indeks Kepuasan Masyarakat (IKM 9 Unsur)', target: 85, unit: '', months: [81.2, 81.8, 82.4, 83.0, 83.8, 84.5, 85.2, 86.0, 86.8, 87.4, 88.0, 88.4] }]
    });

    // TAB 14: TIM AUDIT INTERNAL & RTM
    var d14 = state.tabs.audit;
    d14.specs.aud_rnc = [
        { id: nextUid('ar'), unit: KLASTER_ILP[0], lingkup: 'Tata kelola dokumen akreditasi, SK/SOP, profil mutu & capaian 6 INM', aud: 'Ketua Tim Audit & Auditor 1', jdw: 'Mei & Nov 2027', mtd: 'Telusur Dokumen' },
        { id: nextUid('ar'), unit: KLASTER_ILP[1], lingkup: 'Kepatuhan SOP ANC 10T, deteksi RESTI, gizi balita & cold chain vaksin', aud: 'Auditor 2 & Auditor 3', jdw: 'Mei & Nov 2027', mtd: 'Observasi' },
        { id: nextUid('ar'), unit: KLASTER_ILP[2], lingkup: 'Tata laksana hipertensi/DM, skrining lansia & pelayanan ODGJ', aud: 'Auditor 3 & Auditor 4', jdw: 'Mei & Nov 2027', mtd: 'Wawancara' },
        { id: nextUid('ar'), unit: KLASTER_ILP[3], lingkup: 'Investigasi kontak TB, pelaporan SKDR & pengelolaan limbah B3/IPAL', aud: 'Auditor 4 & Auditor 5', jdw: 'Mei & Nov 2027', mtd: 'Observasi' },
        { id: nextUid('ar'), unit: KLASTER_ILP[4], lingkup: 'Response time IGD, kelengkapan RME <=24 jam, 6 SKP & penataan LASA', aud: 'Ketua Tim Audit & Auditor 6', jdw: 'Mei & Nov 2027', mtd: 'Simulasi' }
    ];
    d14.specs.aud_til = [
        { id: nextUid('at'), unit: 'IGD & Rawat Inap', krt: 'SOP Identifikasi Pasien (2 identitas aktif sebelum tindakan/obat)', fkt: '18 dari 20 observasi sesuai; 2 kasus hanya menyebut nama tanpa tanggal lahir', st: 'Tidak Sesuai', cat: 'Terbitkan temuan mayor SKP 1' },
        { id: nextUid('at'), unit: 'Farmasi', krt: 'SOP Penataan Obat LASA & High Alert (stiker warna & rak terpisah)', fkt: 'Seluruh rak LASA terpisah & berlabel Tall Man Lettering', st: 'Sesuai', cat: 'Pertahankan double check' },
        { id: nextUid('at'), unit: 'Poli TB & Lab', krt: 'SOP Kewaspadaan Airborne & Kepatuhan Penggunaan APD N95', fkt: 'Ventilasi exhaust berjalan, 1 petugas lupa memasang masker sebelum triase', st: 'Observasi', cat: 'Pasang pengingat di pintu' },
        { id: nextUid('at'), unit: 'Klaster 2 (KIA)', krt: 'SOP Pemantauan Suhu Cold Chain Vaksin 2–8°C 2x/hari', fkt: 'Catatan suhu hari libur minggu ke-2 belum terisi lengkap', st: 'Tidak Sesuai', cat: 'Atur jadwal piket hari libur' }
    ];
    d14.specs.aud_tem = [
        { id: nextUid('am'), unit: 'IGD & Rawat Inap', tem: 'Kepatuhan identifikasi 2 identitas aktif baru 90% pada jam sibuk', kat: 'Mayor', akr: 'Petugas terburu-buru & belum ada stiker pengingat di meja tindakan', rek: 'Audit kepatuhan SKP 1 mingguan & pasang pengingat visual di meja', rtl: 'Pemasangan stiker pengingat & supervisi PJ IGD (Target <= 14 hari)', pj: 'PJ Lintas Klaster', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Klaster 2 (KIA)', tem: 'Pencatatan suhu cold chain vaksin pada hari libur terlewat 2 kali', kat: 'Minor', akr: 'Belum ada jadwal piket cadangan pemantau suhu hari libur', rek: 'Susun jadwal piket terintegrasi IGD & aktifkan alarm suhu digital', rtl: 'Penerbitan jadwal piket cold chain & pasang alarm (Target <= 7 hari)', pj: 'PJ Imunisasi', ver: 'Closed (Tuntas)' },
        { id: nextUid('am'), unit: 'Poli Umum & RME', tem: 'Pengisian lengkap RME <= 24 jam baru mencapai 82% dari sampel', kat: 'Mayor', akr: 'Penundaan entry SOAP saat antrean padat tanpa validasi tutup poli', rek: 'Terapkan verifikasi wajib kelengkapan RME sebelum layanan ditutup', rtl: 'Review harian 10 berkas RME oleh PJ Poli (Target <= 30 hari)', pj: 'PJ SIK & Poli', ver: 'Closed (Tuntas)' }
    ];
    d14.specs.aud_rtm = [
        { id: nextUid('rm'), ag: 'Pembahasan Hasil Audit Internal Semester I & Capaian INM/IMPP/IMPEL', anl: 'Ditemukan 2 temuan mayor (SKP 1 & RME <=24 jam) dan 1 temuan minor (cold chain)', kep: 'Wajibkan verifikasi penutupan RTL <= 30 hari, aktivasi alarm cold chain & validasi RME', pj: 'Ketua Tim Mutu & PJ Klaster', tgt: 'Juni 2027', st: 'Selesai' },
        { id: nextUid('rm'), ag: 'Evaluasi Tindak Lanjut Audit, IKP, HVA/HRA, ManRisk & SKM Semester II', anl: '96% temuan audit telah Closed; dibutuhkan dukungan BLUD untuk kalibrasi alkes & spill kit', kep: 'Disetujui alokasi BLUD kalibrasi/APAR/spill kit & penguncian standar baru SDCA', pj: 'Kepala Puskesmas & Bendahara', tgt: 'Desember 2027', st: 'Selesai' }
    ];
    _populateFullTqmCycle('audit', {
        klaster: KLASTER_ILP[0], pj: 'Ketua Tim Audit Internal', indikator: 'Ketepatan Penyelesaian Tindak Lanjut Audit Internal (<= 30 Hari)', base: 78, target: 90, end: 96, unit: '%',
        tema: 'Akselerasi Penutupan Temuan Audit Internal & Efektivitas RTM',
        masalahList: [
            { sumber: 'Audit Internal & RTM', klaster: '5 Klaster ILP', uraian: 'Penyelesaian tindak lanjut (RTL) temuan Audit Internal tepat waktu <= 30 hari baru 78%', target: '>= 90%', capaian: '78,0%', gap: '-12,0%', dampak: 'Temuan ketidaksesuaian SOP berulang pada siklus audit berikutnya' },
            { sumber: 'Audit Internal & RTM', klaster: 'Unit Auditee', uraian: 'Sebagian auditee belum melampirkan bukti objektif lengkap saat verifikasi penutupan', target: '100%', capaian: '80,0%', gap: '-20,0%', dampak: 'Status temuan tertahan Open dan tidak dapat segera ditutup' },
            { sumber: 'Audit Internal & RTM', klaster: 'Tim Audit', uraian: 'Pelaksanaan audit lintas klaster kerap bergeser dari jadwal rencana', target: '100%', capaian: '83,0%', gap: '-17,0%', dampak: 'Laporan audit terlambat masuk sebagai bahan utama RTM' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Belum ada sistem pemantauan pengingat H-7 batas waktu RTL auditee', w2: 'Verifikasi penutupan temuan baru ditagih menjelang RTM', w3: 'Belum ada dashboard pelacakan status Open/Closed temuan audit', w4: 'Evaluasi progres RTL tidak masuk agenda rutin Lokmin bulanan', w5: 'Belum diterapkannya kartu kendali pelacakan status Open/Closed & pengingat H-7 batas RTL auditee', fakta: '4 dari 12 temuan audit tahun lalu baru diserahkan bukti RTL > 35 hari.' },
            { kode: 'MN1', kat: 'Man', w1: 'Auditee belum seragam memahami format bukti objektif penutupan LKS', w2: 'Sebagian PJ menganggap pernyataan lisan cukup untuk menutup temuan', w3: 'Belum ada pendampingan pengisian LKS & bukti verifikasi bagi PJ klaster baru', w4: 'Refresh auditor internal tentang standar ILP belum dilakukan', w5: 'Belum meratanya pemahaman auditee & auditor terkait format bukti objektif penutupan LKS berbasis ILP', fakta: '3 berkas RTL dikembalikan auditor karena tidak dilampiri foto/UDNF.' },
            { kode: 'MR1', kat: 'Material', w1: 'Daftar tilik audit masih memakai struktur lama (Admen/UKM/UKP)', w2: 'Auditor perlu menyesuaikan manual pertanyaan ke struktur 5 Klaster ILP', w3: 'Belum disusun paket instrumen daftar tilik baku berbasis PMK 19/2024', w4: 'Format LKS & rekap RTM belum terintegrasi dalam 1 sistem', w5: 'Belum tersedianya paket daftar tilik & LKS Audit Internal terstandar berbasis 5 Klaster ILP', fakta: 'Daftar tilik lama belum memuat elemen skrining siklus hidup Klaster 2–3.' },
            { kode: 'MC1', kat: 'Machine', w1: 'Jadwal audit sering bentrok dengan pelayanan harian auditor', w2: 'Auditor kesulitan membagi waktu antara tugas klinis & telusur lapangan', w3: 'Belum ditetapkan jadwal blok waktu khusus audit yang disahkan Pimpinan', w4: 'Pemberitahuan jadwal ke auditee dilakukan mendadak', w5: 'Belum ditetapkannya kalender blok waktu audit resmi H-14 yang disahkan Kepala Puskesmas', fakta: '2 jadwal audit semester I bergeser akibat auditor bertugas di lapangan.' }
        ],
        solusi: [
            { pilih: 'Penerapan Dashboard Kendali Status Open/Closed & Pengingat H-7 Batas RTL di Grup Mutu', banding: 'Pengembangan portal aplikasi audit internal berbayar', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% temuan terpantau H-7 & diverifikasi <= 30 hari' },
            { pilih: 'Pendampingan Pengisian LKS & Bukti Objektif (UDNF/Foto) bagi Seluruh PJ Klaster di Lokmin', banding: 'Pelatihan auditor eksternal berbayar seluruh staf', biaya: 0, dana: 'Terintegrasi Lokmin', interTarget: '100% pengajuan penutupan RTL lengkap bukti objektif' },
            { pilih: 'Penyusunan Paket Daftar Tilik & LKS Baku Audit Internal Berbasis 5 Klaster ILP (PMK 19/2024)', banding: 'Membeli modul instrumen konsultan akreditasi', biaya: 250000, dana: 'BLUD', interTarget: '100% (5/5) Klaster ILP memiliki daftar tilik audit baku' },
            { pilih: 'Penerbitan SK Jadwal Blok Waktu Audit H-14 & Pembagian Pasangan Auditor Silang', banding: 'Menutup layanan poli selama pelaksanaan audit', biaya: 0, dana: 'Swadaya / Non-Anggaran', interTarget: '100% jadwal audit terlaksana tepat waktu sebelum RTM' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Ketepatan Penyelesaian RTL Audit Internal <= 30 Hari', target: 90, unit: '%', months: [78, 80, 82, 84, 86, 88, 90, 92, 93, 94, 95, 96] }]
    });

    // TAB 15: LAPORAN INDUK KESELURUHAN
    var ind = state.induk;
    var yr = state.cfg.tahun || '2027';
    ind.judul = 'LAPORAN PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS TAHUN ' + yr;
    ind.subjudul = 'Kompilasi Terpadu 14 Modul Mutu: INM, IMPP, IMPEL 5 Klaster ILP, PPI/ICRA, KP, MFK/HVA, K3/HRA, ManRisk/FMEA, SKM & Audit Internal';
    ind.penyusun = 'Tim Mutu & Tim Audit Internal ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari');
    ind.ringkasanNarasi = '';
    ind.analisisIlp = 'Transformasi tata kelola mutu dari struktur lama (Admen, UKM, UKPP) ke dalam 5 Tim Mutu Klaster ILP (Klaster 1 Manajemen, Klaster 2 Ibu/Anak/Remaja, Klaster 3 Usia Dewasa/Lansia, Klaster 4 P2M/Kesling, dan Lintas Klaster) meningkatkan akuntabilitas pelaporan bulanan serta ketajaman tindak lanjut lintas sub-klaster. Seluruh 6 Indikator Nasional Mutu (INM) melampaui standar Kemenkes, IMPP kelengkapan RME <= 24 jam mencapai 97,2%, nilai IKM SKM meningkat ke 88,4 (Mutu A), dan penyelesaian tindak lanjut Audit Internal tepat waktu <= 30 hari mencapai 96%.';
    ind.evaluasiTahunan = 'Evaluasi tahunan lintas 14 modul mutu membuktikan efektivitas siklus TQM PDCA–SDCA yang diterapkan secara konsisten. Seluruh temuan prioritas dari profil risiko, FMEA, HVA, HRA, ICRA, Insiden Keselamatan Pasien (IKP), dan Audit Internal telah diintervensi melalui matriks 5W+2H, dievaluasi menggunakan grafik Control Chart dan Pareto, serta dibakukan menjadi SK dan SOP Standar Baru beserta Diagram Prototype Improvement.';
    ind.rekomendasiRtl = '1. Pertahankan transparansi Papan Skor Mutu bulanan untuk seluruh 6 INM, IMPP, dan indikator IMPEL 5 Klaster ILP.\n2. Jadwalkan simulasi tahunan Kode Merah (MFK/HVA), penyegaran PPI/Bundles HAIs, Just Culture IKP, dan audit silang lintas klaster.\n3. Prioritaskan dukungan anggaran BLUD/BOK tahun berikutnya untuk kalibrasi alkes berkala, pemeliharaan sarana MFK/K3, buffer stock handrub emolien, serta penguatan infrastruktur RME.';
    ind.penutup = 'Demikian Laporan Mutu Keseluruhan ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari') + ' Tahun ' + yr + ' ini disusun sebagai bahan pertanggungjawaban kinerja pada Rapat Tinjauan Manajemen (RTM), pelaporan kepada Dinas Kesehatan Kabupaten Bondowoso, serta dokumen bukti komprehensif akreditasi paripurna.';
    ind.lampirans = [
        {
            judul: 'REKAPITULASI KONSOLIDASI DOKUMEN STANDAR BARU (SDCA) & KEPUTUSAN RTM TAHUN ' + yr,
            intro: 'Lampiran induk ini merangkum seluruh dokumen SK/SOP Standar Baru (SDCA) yang dihasilkan dari 14 modul mutu sepanjang Tahun ' + yr + '.',
            outro: 'Seluruh dokumen regulasi telah diregister dalam daftar induk dokumen terkendali UPTD Puskesmas Jambesari.',
            orientation: 'landscape',
            tables: [
                {
                    judul: 'Tabel Lampiran Induk. Ringkasan Modul Mutu & Jumlah Standar Baru (SDCA) Tahun ' + yr,
                    cols: ['No', 'Kelompok / Modul Mutu', 'PJ Utama', 'Tema Perbaikan Prioritas', 'Jumlah SK/SOP SDCA'],
                    rows: MUTU_TABS.filter(function (t) { return !t.isInduk; }).map(function (t, i) {
                        var td = state.tabs[t.id];
                        return [String(i + 1), t.nama, td.pj, td.perumusan.temaPerbaikan || '-', String((td.standarBaru.rows || []).length) + ' Dokumen'];
                    })
                }
            ]
        }
    ];
}

function loadFullMutuPresets() {
    _loadPresetInmImpp();
    _loadPresetImpel5();
    _loadPresetPpiKp();
    _loadPresetMfkK3Manrisk();
    _loadPresetSkmAuditInduk();
}

// Muat preset lengkap secara default saat aplikasi dibuka
loadFullMutuPresets();
