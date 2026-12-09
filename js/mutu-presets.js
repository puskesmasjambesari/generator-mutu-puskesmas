// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 3/8 JS: js/mutu-presets.js
// Berisi: Preset Lengkap 13 Tab Tim Mutu Mengikuti Alur Logis TQM:
//         2 Sumber Masalah -> Prioritas USGF -> Tema & Profil Indikator Mutu
//         (Bab III) -> 5 Whys -> CARL -> 5W+2H -> Implementasi -> Monev
//         Bulanan + Laporan Rutin Mandatori + Evaluasi TW I–IV -> SDCA ->
//         Lampiran Instrumen + Konsolidasi Induk (IMPP & 6 INM) & Audit SOP
// ==========================================================================

function _populateTeamTqmCycle(tabId, cfg) {
    var d = state.tabs[tabId], t = getTabDef(tabId);
    if (!d || !t) return;

    var yr = state.cfg.tahun || '2027', yrData = state.cfg.tahunData || '2026';
    var pusk = state.cfg.puskesmas || 'UPTD PUSKESMAS JAMBESARI';
    var u = cfg.unit !== undefined ? cfg.unit : '%';

    d.pj = cfg.pj || t.pj;
    d.penyusun = cfg.pj || t.pj;
    d.tanggal = getTodayISO();

    // BAB I: PENDAHULUAN (A. Latar Belakang, B. Tujuan, C. Manfaat, D. Dasar Hukum)
    d.pendahuluan = {
        latarBelakang: 'Penyelenggaraan ' + t.nama + ' merupakan bagian integral pengendalian mutu di ' + pusk + ' mengacu pada ' + t.reg + '. Sumber masalah yang diidentifikasi tim berasal dari dua jalur utama, yakni: (1) temuan kesenjangan laporan capaian rutin/audit/keluhan Tahun ' + yrData + ', serta (2) hasil asesmen instrumen mandatori yang melekat pada tim.\n\nBerdasarkan analisis prioritas, isu utama yang memerlukan perhatian perbaikan segera adalah ' + cfg.indikator + ' (capaian awal ' + formatNumberID(cfg.base) + u + ' vs target ' + formatNumberID(cfg.target) + u + '). Oleh karena itu, tim menetapkan tema perbaikan beserta Profil Indikator Mutu terukur untuk dikendalikan melalui siklus PDCA–SDCA sepanjang Tahun ' + yr + '.',
        tujuan: '1. Tujuan Umum: Menyelesaikan masalah prioritas dan mengendalikan risiko/mutu pada lingkup ' + t.nama + ' secara terukur dan berkelanjutan.\n2. Tujuan Khusus:\n   a. Mengidentifikasi masalah dari laporan capaian dan instrumen mandatori tim serta menetapkan prioritas metode ' + (cfg.usgMethod === 'usg' ? 'USG' : 'USGF') + '.\n   b. Menetapkan Tema Perbaikan, Profil Indikator Mutu, kajian PQCDSME, Time Line, pendalaman 5 Whys, solusi CARL, rencana 5W+2H & Initial Goal.\n   c. Melaksanakan implementasi, laporan rutin bulanan/triwulanan, evaluasi pengendalian TW I–IV, evaluasi tahunan (Pareto), Diagram Prototype, dan pembakuan Standar Baru (SDCA).',
        manfaat: '1. Bagi Pimpinan & Ketua Tim Mutu: menyediakan bukti akuntabel kinerja tim untuk konsolidasi Laporan Induk, RTM, perencanaan BLUD/BOK, dan telusur akreditasi.\n2. Bagi Pelaksana Tim: mempermudah pengendalian hambatan setiap triwulan dan menjaga konsistensi kepatuhan SOP.\n3. Bagi Masyarakat: menjamin layanan primer yang aman, efektif, responsif, dan bermutu.',
        dasarHukum: '1. Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan.\n2. Permenkes Nomor 19 Tahun 2024 tentang Penyelenggaraan Puskesmas (ILP).\n3. Permenkes Nomor 34 Tahun 2022 tentang Akreditasi Puskesmas & Kepmenkes Nomor 165 Tahun 2023.\n4. ' + t.reg + '.'
    };

    // DATA TIM (SIAP AKTIF SAAT MODE TIM DIPILIH)
    var tm1 = nextUid('tm'), tm2 = nextUid('tm'), tm3 = nextUid('tm'), tm4 = nextUid('tm');
    d.team = {
        namaTim: 'Tim Perbaikan ' + t.short + ' ' + pusk,
        members: [
            { id: tm1, nama: d.pj, jabatan: 'Ketua Tim', ikutVoting: true },
            { id: tm2, nama: 'Anwar Hidayat, Amd.Kep', jabatan: 'Fasilitator Mutu', ikutVoting: true },
            { id: tm3, nama: 'Perwakilan Unit Layanan', jabatan: 'Anggota', ikutVoting: true },
            { id: tm4, nama: 'Petugas Administrasi / SIK', jabatan: 'Anggota', ikutVoting: true }
        ]
    };

    // BAB II: SUMBER MASALAH (POTENSIAL -> IDENTIFIKASI -> PRIORITAS USGF)
    var uIds = [];
    d.potensial = cfg.masalahList.map(function (m, idx) {
        return { id: nextUid('mp'), sumber: m.sumber || SUMBER_MASALAH_OPTS[0], klaster: m.klaster || cfg.klaster, uraian: m.uraian, target: m.target, capaian: m.capaian, gap: m.gap, masukIdentifikasi: idx < 3 };
    });
    d.identifikasi = d.potensial.filter(function (p) { return p.masukIdentifikasi; }).map(function (p, idx) {
        return { id: nextUid('im'), potensialId: p.id, sumber: p.sumber, klaster: p.klaster, masalah: p.uraian + ' Tahun ' + yrData, target: p.target, capaian: p.capaian, gap: p.gap, dampak: (cfg.masalahList[idx] && cfg.masalahList[idx].dampak) || 'Menurunkan capaian mutu & keselamatan layanan' };
    });
    var scPreset = [[5, 5, 5, 5], [5, 4, 4, 4], [4, 4, 4, 4]];
    d.usg = {
        method: cfg.usgMethod || 'usgf', formula: 'sum',
        rows: d.identifikasi.map(function (im, idx) {
            var id = nextUid('usg'); uIds.push(id);
            var sc = scPreset[idx] || [4, 3, 4, 4];
            return { id: id, identId: im.id, klaster: im.klaster, masalah: im.masalah + ' (' + im.capaian + ' vs target ' + im.target + ')', u: sc[0], s: sc[1], g: sc[2], f: sc[3], keterangan: idx === 0 ? 'Prioritas #1: berdampak langsung pada mutu/keselamatan wajib & layak diintervensi segera' : im.dampak };
        })
    };

    // BAB III: TEMA -> KELAHIRAN PROFIL INDIKATOR MUTU -> PQCDSME -> TIME LINE -> 5 WHYS -> VERIFIKASI
    d.perumusan = {
        usgTopId: uIds[0] || '',
        rumusanMasalah: 'Belum tercapainya standar ' + cfg.indikator + ' pada ' + cfg.klaster + ' ' + pusk + ' Tahun ' + yrData + ' (baru ' + formatNumberID(cfg.base) + u + ' vs target ' + formatNumberID(cfg.target) + u + ').',
        temaPerbaikan: cfg.tema,
        judulPerbaikan: 'PERBAIKAN ' + cfg.tema.toUpperCase() + ' BERBASIS PDCA–SDCA'
    };

    // PROFIL INDIKATOR MUTU LAHIR SEBAGAI ALAT UKUR TEMA PRIORITAS #1 (+ INM MELEKAT BILA ADA)
    d.profilIndikator = cfg.profilList || [
        {
            id: nextUid('pm'), klaster: cfg.klaster, judul: cfg.indikator, dimensi: cfg.dimensi || 'Keselamatan',
            tujuan: 'Mengukur keberhasilan penyelesaian tema "' + cfg.tema + '" secara objektif setiap bulan',
            do: cfg.doText || ('Persentase pelaksanaan ' + cfg.indikator + ' yang memenuhi ketentuan SOP dan standar akreditasi.'),
            num: cfg.numText || 'Jumlah layanan/unit memenuhi standar', den: cfg.denText || 'Total sasaran/observasi periode berjalan',
            target: (cfg.target >= 100 ? '100%' : ('>= ' + formatNumberID(cfg.target) + u)), frek: 'Bulanan / Register & Audit Tim', pj: d.pj
        }
    ];

    d.pqcdsme = {
        show: true,
        ringkasan: 'Tema "' + cfg.tema + '" menitikberatkan unsur Quality (mencapai target ' + formatNumberID(cfg.target) + u + ') dan Safety (pencegahan insiden/risiko), serta berdampak positif pada produktivitas, efisiensi biaya, ketepatan waktu, moral tim, dan lingkungan kerja.',
        items: [
            { kode: 'P', relevansi: 'Terkait Langsung',      kondisiSaatIni: 'Alur kerja belum seragam sehingga memperlambat proses layanan', targetKontribusi: 'Standardisasi checklist mempercepat alur kerja tanpa mengurangi mutu' },
            { kode: 'Q', relevansi: 'Fokus Utama',           kondisiSaatIni: 'Capaian ' + cfg.indikator + ' baru ' + formatNumberID(cfg.base) + u + ' (< ' + formatNumberID(cfg.target) + u + ')', targetKontribusi: 'Menaikkan capaian indikator secara konsisten melampaui target ' + formatNumberID(cfg.target) + u },
            { kode: 'C', relevansi: 'Terkait Langsung',      kondisiSaatIni: 'Potensi pemborosan koreksi ulang akibat ketidaksesuaian prosedur', targetKontribusi: 'Intervensi efisien berbasis swadaya, Lokmin & anggaran BLUD terukur' },
            { kode: 'D', relevansi: 'Dampak Tidak Langsung', kondisiSaatIni: 'Umpan balik bulanan ke pelaksana unit belum terjadwal baku', targetKontribusi: 'Laporan capaian & RTL rutin tersampaikan tepat waktu tiap bulan/triwulan' },
            { kode: 'S', relevansi: 'Fokus Utama',           kondisiSaatIni: 'Kesenjangan prosedur memicu potensi risiko keselamatan pasien/staf', targetKontribusi: 'Menurunkan risiko insiden & menguatkan budaya keselamatan kerja' },
            { kode: 'M', relevansi: 'Terkait Langsung',      kondisiSaatIni: 'Partisipasi aktif evaluasi mutu antar pelaksana belum merata', targetKontribusi: 'Umpan balik transparan membangun tanggung jawab bersama tim' },
            { kode: 'E', relevansi: 'Dampak Tidak Langsung', kondisiSaatIni: 'Media pengingat visual & penataan ruang bantu belum lengkap merata', targetKontribusi: 'Lingkungan kerja tertata rapi, aman, dan ergonomis' }
        ]
    };

    var tlMap = [[0, 1], [1, 2], [2, 3], [3], [3, 4, 5, 6, 7, 8], [3, 4, 5, 6, 7, 8, 9, 10], [10, 11], [11]];
    d.timeline = {
        showPlan: true, showRealisasi: true, periodLabels: MONTH_SHORT.slice(),
        ringkasanRealisasi: 'Seluruh 8 tahapan siklus TQM pada ' + t.short + ' Tahun ' + yr + ' terlaksana tepat waktu hingga pembakuan SK/SOP Standar Baru (SDCA).',
        rows: createDefaultTimelineRows(d.pj).map(function (r, i) {
            (tlMap[i] || [i]).forEach(function (m) { r.planSlots[m] = true; r.actualSlots[m] = true; });
            r.catatan = 'Sesuai jadwal kerja ' + t.short; r.catatanRealisasi = 'Tuntas & terdokumentasi (UDNF)';
            return r;
        })
    };

    d.akar = {
        method: cfg.akarMethod || 'fishbone',
        head: cfg.indikator + ' ' + formatNumberID(cfg.base) + u + ' (< Target ' + formatNumberID(cfg.target) + u + ')',
        treeDampak: 'Tidak tercapainya indikator mutu ' + t.short + ' & temuan akreditasi\nMeningkatnya risiko keselamatan pasien, petugas & keluhan masyarakat',
        branches: cfg.branches.map(function (b) {
            return { id: nextUid('br'), kode: b.kode, kategori: b.kat, faktor: b.w1, w1: b.w1, w2: b.w2, w3: b.w3, w4: b.w4, w5: b.w5 };
        })
    };

    d.ngt = {
        enabled: false, pickMode: 'half_n', customCount: 3,
        catatan: 'Voting NGT menyaring penyebab diduga dominan teratas sebelum uji fakta lapangan.',
        rows: d.akar.branches.map(function (br, idx) {
            var sc = {}; d.team.members.forEach(function (mb) { sc[mb.id] = Math.max(1, 5 - idx); });
            return { id: nextUid('ngt'), branchId: br.id, kode: br.kode, kategori: br.kategori, penyebab: getBranchDeepestWhy(br).text, scores: sc };
        })
    };

    var props = [35, 30, 20, 15];
    d.verifikasi = {
        needTest: true, method: 'lapangan',
        rows: d.akar.branches.map(function (br, idx) {
            var isDom = idx < 4;
            return {
                id: nextUid('vf'), branchId: br.id, kode: br.kode, kategori: br.kategori,
                penyebabDiduga: getBranchDeepestWhy(br).text,
                kesimpulan: isDom ? 'Terbukti di Lapangan' : 'Tidak Terbukti',
                faktaGap: cfg.branches[idx].fakta || (isDom ? 'Audit lapangan membuktikan kesenjangan signifikan di unit layanan.' : 'Selisih lapangan < 2%, tidak dominan.'),
                terbuktiDominan: isDom, proporsi: isDom ? (props[idx] || 15) : 0
            };
        }),
        kesimpulan: ''
    };
    var domList = d.verifikasi.rows.filter(function (v) { return v.terbuktiDominan; });
    var sumP = domList.reduce(function (a, x) { return a + x.proporsi; }, 0);
    if (sumP !== 100 && domList.length) {
        var acc = 0;
        domList.forEach(function (x, i) { x.proporsi = i === domList.length - 1 ? Math.max(0, 100 - acc) : Math.round((x.proporsi / sumP) * 100); acc += x.proporsi; });
    }
    d.verifikasi.kesimpulan = 'Berdasarkan uji fakta lapangan, ditetapkan ' + domList.length + ' Akar Penyebab Terbukti Dominan (100%): ' +
        domList.map(function (v) { return v.penyebabDiduga + ' (' + v.kode + ': ' + v.proporsi + '%)'; }).join('; ') + '.';

    // BAB IV: SOLUSI CARL (>=2/AKAR) -> 5W+2H -> INITIAL GOAL SMART
    d.solusi = [];
    var chosen = [];
    domList.forEach(function (v, idx) {
        var sc = cfg.solusi[idx] || { pilih: 'Perbaikan prosedur & audit rutin mengatasi ' + v.penyebabDiduga, banding: 'Pengadaan sistem pihak ketiga berbiaya tinggi', biaya: 0, dana: 'Swadaya' };
        var s1 = { id: nextUid('sol'), verifId: v.id, kodeAkar: v.kode, akarRef: v.penyebabDiduga, alternatif: sc.pilih, c: 5, a: 5, r: 5, l: idx < 2 ? 5 : 4, terpilih: true, alasan: 'Skor CARL tertinggi, aplikatif segera & biaya efisien' };
        var s2 = { id: nextUid('sol'), verifId: v.id, kodeAkar: v.kode, akarRef: v.penyebabDiduga, alternatif: sc.banding || 'Pengadaan sistem pihak ketiga berbiaya tinggi', c: 2, a: 2, r: 3, l: 4, terpilih: false, alasan: 'Biaya tinggi & waktu implementasi lama' };
        d.solusi.push(s1, s2);
        chosen.push({ sol: s1, cfg: sc, verif: v });
    });

    d.plan5w2h = chosen.map(function (it, idx) {
        var br = findBranchByKodeOrId(d.akar.branches, it.verif.branchId, it.verif.kode);
        var biaya = parseFloat(it.cfg.biaya) || 0, dana = it.cfg.dana || (biaya > 0 ? 'BLUD' : 'Swadaya / Non-Anggaran');
        return {
            id: nextUid('p5'), solusiId: it.sol.id, kodeAkar: it.verif.kode, akarRef: it.verif.penyebabDiduga,
            duriBesarRef: br ? getBranchBigBoneSummary(br, d.akar.method) : it.verif.kategori, solusiRef: it.sol.alternatif,
            what: it.sol.alternatif, why: br ? getBranchBigBoneSummary(br, d.akar.method) : it.verif.penyebabDiduga,
            who: it.cfg.who || d.pj, when: it.cfg.when || (idx === 0 ? 'Bulanan (Jan–Des ' + yr + ')' : 'Triwulanan / Berkala ' + yr),
            where: it.cfg.where || (cfg.klaster + ' ' + pusk),
            how: it.cfg.how || 'Pelaksanaan terstruktur sesuai SOP, ceklis kendali & umpan balik Lokmin Bulanan',
            howMuch: biaya > 0 ? (formatRupiah(biaya) + ' (' + dana + ')') : ('Rp 0 (' + dana + ')'),
            intermediateTarget: it.cfg.interTarget || ('100% unit menuntaskan ' + it.sol.alternatif.slice(0, 60)),
            interSebelum: [35, 45, 55, 60][idx] || 40, interTarget: 100, interSatuan: '%', estimasiBiaya: biaya, sumberDana: dana
        };
    });

    d.initialGoal = {
        labelIndikator: cfg.indikator, baselineNum: cfg.base, targetNum: cfg.target, unit: u,
        smart: {
            s: 'Meningkatkan kinerja ' + cfg.indikator + ' pada lingkup ' + cfg.klaster + ' ' + pusk,
            m: 'Meningkat dari ' + formatNumberID(cfg.base) + u + ' (' + yrData + ') menjadi minimal ' + formatNumberID(cfg.target) + u,
            a: 'Didukung ' + d.pj + ', pelaksana klaster, agenda Lokmin Bulanan & dukungan operasional BLUD',
            r: 'Selaras dengan ' + t.reg + ' dan pencapaian Akreditasi Paripurna',
            t: 'Tercapai stabil dalam 12 bulan pelaksanaan Tahun ' + yr + ' (evaluasi bertahap TW I–IV)'
        },
        smartNarasi: 'Meningkatkan capaian ' + cfg.indikator + ' di ' + pusk + ' dari ' + formatNumberID(cfg.base) + u + ' menjadi minimal ' + formatNumberID(cfg.target) + u + ' pada akhir Tahun ' + yr + '.'
    };

    // BAB V & VI: IMPLEMENTASI, MONEV BULANAN, LAPORAN RUTIN MANDATORI & EVALUASI TRIWULANAN TW I–IV
    d.implementasi = {
        ringkasan: 'Seluruh ' + d.plan5w2h.length + ' rencana perbaikan 5W+2H telah dilaksanakan sepanjang Tahun ' + yr + ' dan dilaporkan secara bulanan hingga triwulanan.',
        rows: buildDerivedImplementasiRows(d.plan5w2h, d)
    };
    d.rutin = buildMandatoryRoutineReports(tabId, yr);

    var r0 = cfg.monthlyRows[0], twCalc = r0 ? calcMonevTriwulan(r0) : { tw1: cfg.base, tw2: cfg.target, tw3: cfg.target, tw4: cfg.end };
    d.monitoring = {
        monthlyRows: cfg.monthlyRows,
        checklist: buildDerivedMonitoringChecklist(d.implementasi.rows),
        triwulanEval: [
            {
                tw: 'TW I', periode: 'Triwulan I (Jan–Mar ' + yr + ')',
                tepatWaktu: true, tepatMetode: true, tepatSasaran: false, tepatTempat: true,
                kesimpulan: 'Capaian awal TW I (' + fmtOptVal(twCalc.tw1) + u + ' vs target ' + formatNumberID(cfg.target) + u + ') mulai meningkat pada masa adaptasi implementasi awal, namun belum merata pada petugas dinas shift.',
                hambatan: 'Sebagian petugas shift dan pegawai baru belum mengikuti sosialisasi awal; pencatatan form pengukuran pada bulan pertama belum seragam.',
                caraMengatasi: 'Melaksanakan pendampingan jemput bola 10 menit pada petugas shift, membagikan form baku & mempublikasikan papan skor bulanan di Lokmin April.'
            },
            {
                tw: 'TW II', periode: 'Triwulan II (Apr–Jun ' + yr + ')',
                tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
                kesimpulan: 'Capaian TW II naik signifikan ke ' + fmtOptVal(twCalc.tw2) + u + '; hambatan adaptasi TW I berhasil ditekan melalui pendampingan shift dan supervisi rutin.',
                hambatan: 'Terjadi pergeseran jadwal 1 siklus observasi pada jam puncak kunjungan Senin pagi serta kebutuhan isi ulang sarana bantu.',
                caraMengatasi: 'Menunjuk 2 observer/petugas cadangan per unit, memasang checklist pengecekan sarana saat operan shift, dan mengajukan buffer stock BLUD.'
            },
            {
                tw: 'TW III', periode: 'Triwulan III (Jul–Sep ' + yr + ')',
                tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
                kesimpulan: 'Capaian TW III mencapai ' + fmtOptVal(twCalc.tw3) + u + ' (melampaui target standar ' + formatNumberID(cfg.target) + u + ') dengan seluruh 4 aspek ketepatan terpenuhi 100%.',
                hambatan: 'Hambatan operasional minimal; perlu menjaga konsistensi kepatuhan saat rotasi petugas atau masa libur nasional.',
                caraMengatasi: 'Menerapkan audit silang antar sub-klaster/unit dan menetapkan jadwal piket kendali mutu hari libur.'
            },
            {
                tw: 'TW IV', periode: 'Triwulan IV (Okt–Des ' + yr + ')',
                tepatWaktu: true, tepatMetode: true, tepatSasaran: true, tepatTempat: true,
                kesimpulan: 'Capaian TW IV stabil optimal di angka ' + fmtOptVal(twCalc.tw4) + u + ' (Akhir Tahun: ' + formatNumberID(cfg.end) + u + '); seluruh hambatan sepanjang tahun berhasil ditekan dan siap dibakukan ke SDCA.',
                hambatan: 'Tidak ditemukan hambatan kritis; fokus beralih ke pemeliharaan standar baru (SDCA) untuk tahun berikutnya.',
                caraMengatasi: 'Mengunci seluruh intervensi berhasil ke dalam SK/SOP Standar Baru dan menyusun agenda monitoring SDCA tahun ' + (parseInt(yr, 10) + 1) + '.'
            }
        ],
        showChart: true, chartType: 'control',
        chartTitle: 'Control Chart Tren Bulanan ' + cfg.indikator + ' (Jan–Des ' + yr + ')',
        chartUnit: u,
        kesimpulan: 'Keseluruhan monitoring bulanan, laporan rutin mandatori tim, dan evaluasi pengendalian TW I–IV menunjukkan tren peningkatan stabil dari ' + formatNumberID(cfg.base) + u + ' hingga ' + formatNumberID(cfg.end) + u + ' tanpa titik di luar batas kendali.',
        rtl: '1. Mempertahankan audit bulanan dan publikasi terbuka hasil evaluasi di Lokmin.\n2. Memastikan orientasi SOP bagi pegawai baru/rotasi dan audit silang triwulanan.\n3. Mengintegrasikan seluruh hasil monitoring dan laporan rutin tim ke Laporan Induk & RTM.'
    };

    // BAB VII & VIII: EVALUASI TAHUNAN, SDCA, PROTOTYPE & LAMPIRAN INSTRUMEN PENGUKURAN
    d.evaluasi = {
        intermediate: buildDerivedEvaluasiIntermediate(d.plan5w2h, d.implementasi.rows),
        initialGoal: { uraian: cfg.indikator, sebelum: cfg.base, target: cfg.target, sesudah: cfg.end, satuan: u, tercapai: cfg.end >= cfg.target },
        statusBerhasil: cfg.end >= cfg.target,
        hambatanKategori: [], hambatanDetail: 'Hambatan TW I–II berhasil diatasi secara progresif sehingga target tahunan tercapai.',
        rencanaPerbaikanUlang: '',
        kesimpulan: 'Seluruh ' + d.plan5w2h.length + ' Intermediate Target tercapai dan Initial Goal ' + cfg.indikator + ' meningkat dari ' + formatNumberID(cfg.base) + u + ' menjadi ' + formatNumberID(cfg.end) + u + ' (Target ' + formatNumberID(cfg.target) + u + '). Perbaikan dinyatakan BERHASIL dan dibakukan ke Standar Baru (SDCA).',
        dampakPositif: 'Kepatuhan SOP lintas unit meningkat, potensi risiko/insiden menurun signifikan, serta kesiapan akreditasi tim menguat.',
        peluangPengembangan: 'Model kendali mutu dan instrumen pengukuran tim dapat direplikasi ke jejaring Pustu/Posyandu dan unit layanan lain.',
        dampakNegatif: 'Tambahan waktu pencatatan ceklis pada masa awal implementasi.',
        upayaMitigasi: 'Integrasi instrumen ke template digital harian dan pembagian peran cadangan antar anggota tim.'
    };

    d.standarBaru = {
        pernyataan: 'Berdasarkan keberhasilan peningkatan ' + cfg.indikator + ' dari ' + formatNumberID(cfg.base) + u + ' menjadi ' + formatNumberID(cfg.end) + u + ', seluruh ' + d.implementasi.rows.length + ' rencana perbaikan yang efektif dengan ini DIBAKUKAN SEBAGAI STANDAR BARU (SDCA) melalui SK dan SOP resmi di ' + pusk + '.',
        rows: buildDerivedSdcaRows(d.implementasi.rows, d.evaluasi)
    };

    d.prototype = {
        show: true, judul: 'DIAGRAM PROTOTYPE IMPROVEMENT: ' + cfg.tema.toUpperCase(),
        inputKondisi: [cfg.indikator + ' baru ' + formatNumberID(cfg.base) + u + ' (< ' + formatNumberID(cfg.target) + u + ')', domList[0] ? domList[0].penyebabDiduga : 'Kesenjangan prosedur', domList[1] ? domList[1].penyebabDiduga : 'Kurangnya monitoring'],
        langkahInovasi: d.plan5w2h.slice(0, 4).map(function (p, i) { return { judul: (i + 1) + '. ' + p.what.slice(0, 38) + (p.what.length > 38 ? '..' : ''), uraian: p.how }; }),
        outputMutu: [cfg.indikator + ' naik ' + formatNumberID(cfg.base) + u + ' → ' + formatNumberID(cfg.end) + u, '100% Intermediate Target tercapai', d.standarBaru.rows.length + ' SK/SOP Standar Baru (SDCA) ditetapkan'],
        outcomeDampak: ['Pemenuhan ' + t.reg + ' & Akreditasi Paripurna', 'Budaya keselamatan & kendali mutu berkelanjutan', 'Siap direplikasi pada unit lain'],
        narasi: 'Prototype Improvement "' + cfg.tema + '" mengintegrasikan perbaikan akar masalah dominan dan pengendalian hambatan triwulanan hingga mencapai ' + formatNumberID(cfg.end) + u + ', kemudian dikunci permanen melalui siklus SDCA.'
    };

    d.teamMeetings = {
        show: true, catatan: 'Pertemuan Tim ' + t.short + ' dilaksanakan rutin sepanjang Tahun ' + yr + ' (terdokumentasi UDNF).',
        rows: [
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 1', tahapan: 'Bab I–II: Sumber Masalah & USGF', jadwalRencana: '12 Jan ' + yr, realisasiTanggal: '12 Jan ' + yr, tempat: 'Aula Puskesmas', pesertaHadir: '4 / 4 Org', agenda: 'Telaah laporan & mandatori tim, skoring USGF', kesimpulanHasil: 'Ditetapkan masalah prioritas #1: ' + cfg.indikator },
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 2', tahapan: 'Bab III–IV: Profil Indikator, 5 Whys & 5W+2H', jadwalRencana: '10 Feb ' + yr, realisasiTanggal: '10 Feb ' + yr, tempat: 'Ruang Mutu', pesertaHadir: '4 / 4 Org', agenda: 'Penetapan Profil Indikator Mutu, 5 Whys, CARL & 5W+2H', kesimpulanHasil: 'Disepakati Profil Indikator, ' + d.plan5w2h.length + ' rencana 5W+2H & Goal' },
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 3', tahapan: 'Bab V–VI: Evaluasi TW I–II', jadwalRencana: '18 Jun ' + yr, realisasiTanggal: '18 Jun ' + yr, tempat: 'Ruang Mutu', pesertaHadir: '4 / 4 Org', agenda: 'Evaluasi hambatan TW I–II & laporan rutin mandatori', kesimpulanHasil: 'RTL korektif shift & cadangan observer berhasil menaikkan capaian' },
            { id: nextUid('mtg'), pertemuanKe: 'Pertemuan 4', tahapan: 'Bab VII–VIII: Evaluasi Tahunan & SDCA', jadwalRencana: '15 Des ' + yr, realisasiTanggal: '15 Des ' + yr, tempat: 'Aula Puskesmas', pesertaHadir: '4 / 4 Org', agenda: 'Evaluasi Pareto akhir tahun, Prototype & SK/SOP SDCA', kesimpulanHasil: 'Capaian ' + formatNumberID(cfg.end) + u + ' dinyatakan Berhasil & dibakukan SDCA' }
        ]
    };

    d.penutup = 'Demikian dokumen Program, Analisis Masalah, Laporan Rutin Bulanan/Triwulanan, hingga Evaluasi Tahunan dan Standar Baru (SDCA) ' + t.nama + ' ' + pusk + ' Tahun ' + yr + ' ini disusun sebagai acuan kendali mutu dan bahan konsolidasi Laporan Induk serta RTM.';
    d.lampirans = buildTeamInstrumentLampirans(tabId, yr);
}

// ==========================================================================
// 1. PRESET TAB 1–5: TIM MUTU 5 KLASTER ILP (INM 5 di K2, INM 4 di K4)
// ==========================================================================

function _loadPreset5Klaster() {
    // KLASTER 1
    state.tabs.klaster1.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Ketatausahaan & Kepegawaian', pjSub: 'Kasubbag TU', layanan: 'Penyampaian laporan rutin klaster <= tanggal 5', cap: '80%', target: '100%', sop: 'SOP Penyampaian & Validasi Laporan Rutin Bulanan' },
        { id: nextUid('il'), sub: 'Manajemen Keuangan BLUD', pjSub: 'Bendahara BLUD', layanan: 'Kesesuaian realisasi SPJ dengan RPK bulanan', cap: '91%', target: '>= 95%', sop: 'SOP Verifikasi SPJ & Pengendalian RPK BLUD' },
        { id: nextUid('il'), sub: 'Manajemen Mutu & SIK', pjSub: 'PJ SIK & Mutu', layanan: 'Pemutakhiran data profil & dashboard ILP bulanan', cap: '86%', target: '100%', sop: 'SOP Pengelolaan Data SIK & Dashboard Mutu ILP' }
    ];
    _populateTeamTqmCycle('klaster1', {
        klaster: KLASTER_ILP[0], pj: 'Anwar Hidayat, Amd.Kep (PJ Mutu Klaster 1)',
        indikator: 'Ketepatan Penyampaian Laporan Rutin Klaster <= Tgl 5', base: 80, target: 100, end: 98.5, unit: '%', dimensi: 'Tepat Waktu',
        tema: 'Disiplin Pelaporan & Tata Kelola Administrasi Klaster 1',
        masalahList: [
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[0], uraian: 'Ketepatan waktu penyampaian laporan rutin bulanan <= tgl 5 baru 80%', target: '100%', capaian: '80%', gap: '-20%', dampak: 'Pembahasan data kinerja pada Lokmin Bulanan terlambat' },
            { sumber: 'Audit Internal & Tindak Lanjut RTM', klaster: KLASTER_ILP[0], uraian: 'Pemutakhiran dashboard capaian ILP bulanan belum lengkap 100%', target: '100%', capaian: '86%', gap: '-14%', dampak: 'Pimpinan kesulitan memantau tren capaian lintas klaster' },
            { sumber: 'PKP / SPM / Lokmin Bulanan', klaster: KLASTER_ILP[0], uraian: 'Kesesuaian waktu penyerahan SPJ BLUD dengan RPK baru 91%', target: '>= 95%', capaian: '91%', gap: '-4%', dampak: 'Menghambat rekonsiliasi keuangan bulanan' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Pengingat batas setor laporan H-3 belum terjadwal baku', w2: 'Belum ada review kelengkapan berkas pra-tanggal 5', w3: 'Jadwal pengumpulan antar sub-klaster belum seragam', w4: 'Verifikasi laporan baru dicek saat Lokmin berlangsung', w5: 'Belum diterapkannya kalender kendali pelaporan H-3 & validasi pra-tanggal 5' },
            { kode: 'MN1', kat: 'Man', w1: 'PJ pelaporan merangkap tugas pelayanan lapangan', w2: 'Saat PJ utama dinas luar tidak ada petugas pengganti', w3: 'Belum ditetapkan petugas cadangan pelaporan tiap unit', w4: 'Alur serah terima data belum terdokumentasi', w5: 'Belum ditetapkannya petugas cadangan (back-up) pelaporan pada tiap sub-klaster' },
            { kode: 'MR1', kat: 'Material', w1: 'Format tabel laporan antar unit masih berbeda-beda', w2: 'Rekapitulasi manual memakan waktu 2–3 hari', w3: 'Belum tersedia template rekap digital seragam', w4: 'Petugas harus menyalin ulang data dari register manual', w5: 'Ketiadaan template rekap digital terstandar & terintegrasi untuk seluruh sub-klaster' },
            { kode: 'MC1', kat: 'Machine', w1: 'Pengiriman laporan masih bergantung penyerahan berkas fisik', w2: 'Belum dioptimalkan folder arsip bersama & grup WA pengingat', w3: 'Akses formulir digital belum dipetakan per PJ', w4: 'Belum ada rekap status setor otomatis', w5: 'Belum optimalnya pemanfaatan folder digital bersama & pengingat otomatis H-3' }
        ],
        solusi: [
            { pilih: 'Penerapan Kalender Kendali Pelaporan H-3 & Validasi Berkas Pra-Tgl 5', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Penetapan SK Petugas Cadangan (Back-up) Pelaporan pada Setiap Sub-Klaster', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Standardisasi Template Rekap Digital Klaster 1 & Dashboard Mutu Terpadu', biaya: 250000, dana: 'BLUD' },
            { pilih: 'Aktivasi Folder Arsip Digital Bersama & Notifikasi Otomatis Grup Mutu H-3', biaya: 0, dana: 'Swadaya' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Ketepatan Penyampaian Laporan Rutin <= Tgl 5', target: 100, unit: '%', months: [82, 86, 90, 92, 94, 96, 97, 97, 98, 99, 100, 100] }]
    });

    // KLASTER 2 (MEMILIKI INM 5: PELAYANAN ANC SESUAI STANDAR)
    state.tabs.klaster2.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Pelayanan Ibu Hamil, Bersalin & Nifas', pjSub: 'Bidan Koordinator', layanan: 'ANC 10T, USG Trimester 1 & 3, Deteksi RESTI', cap: '88%', target: '100%', sop: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6' },
        { id: nextUid('il'), sub: 'Pelayanan Balita, Gizi & Imunisasi', pjSub: 'PJ Gizi & Imunisasi', layanan: 'IDL & Tata Laksana Balita Gizi Kurang/Stunting', cap: '89%', target: '>= 95%', sop: 'SOP Pelayanan Imunisasi & Pemantauan Pertumbuhan Balita' },
        { id: nextUid('il'), sub: 'Kesehatan Remaja & UKS', pjSub: 'PJ UKS', layanan: 'Skrining Anemia & TTD Remaja Putri', cap: '84%', target: '>= 90%', sop: 'SOP Skrining Anemia & Pemberian TTD Remaja Putri' }
    ];
    state.tabs.klaster2.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM5', judul: 'Pelayanan ANC Ibu Hamil Sesuai Standar', target: '100%', cap: '88,0%', gap: '-12,0%', sop: 'SOP Pelayanan Antenatal Care (ANC) Terpadu 10T & K6', ket: 'INM Melekat Klaster 2 — Prioritas Perbaikan' }
    ];
    _populateTeamTqmCycle('klaster2', {
        klaster: KLASTER_ILP[1], pj: 'Bidan Koordinator (PJ Mutu Klaster 2)',
        indikator: 'Pelayanan ANC Ibu Hamil Sesuai Standar 10T & K6 (INM 5)', base: 88, target: 100, end: 98.5, unit: '%', dimensi: 'Efektif',
        tema: 'Akselerasi Cakupan ANC 10T/K6 Sesuai Standar & Deteksi Dini RESTI',
        masalahList: [
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[1], uraian: 'Capaian INM Pelayanan ANC Ibu Hamil Sesuai Standar (10T/K6) baru 88%', target: '100%', capaian: '88,0%', gap: '-12,0%', dampak: 'Risiko keterlambatan deteksi preeklamsia, anemia berat & AKI/AKB' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[1], uraian: 'Cakupan Imunisasi Dasar Lengkap (IDL) balita baru 89% (target >= 95%)', target: '>= 95%', capaian: '89,0%', gap: '-6,0%', dampak: 'Potensi munculnya PD3I di wilayah kerja' },
            { sumber: 'PKP / SPM / Lokmin Bulanan', klaster: KLASTER_ILP[1], uraian: 'Kepatuhan konsumsi TTD remaja putri di sekolah binaan baru 84%', target: '>= 90%', capaian: '84,0%', gap: '-6,0%', dampak: 'Tingginya prevalensi anemia calon ibu' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Sebagian ibu hamil K1 terlambat pemeriksaan dokter/USG & lab terpadu', w2: 'Jadwal ANC terpadu lintas poli (Lab/Gigi/Gizi) belum sinkron di 1 hari', w3: 'Ibu hamil harus datang berulang sehingga menunda K6', w4: 'Belum diterapkan alur satu pintu ANC Terpadu', w5: 'Belum diterapkannya jadwal layanan satu pintu ANC Terpadu 10T/USG & audit kohort bulanan' },
            { kode: 'MN1', kat: 'Man', w1: 'Ibu hamil periksa di PMB/RS swasta belum seluruhnya tercatat di kohort desa', w2: 'Pelaporan balik dari jejaring PMB ke bidan desa belum rutin', w3: 'Kader Posyandu belum seragam mendata ibu hamil baru trimester 1', w4: 'Belum ada pertemuan rutin sinkronisasi data jejaring PMB', w5: 'Belum optimalnya sinkronisasi pencatatan kohort antara bidan desa, kader & jejaring PMB' },
            { kode: 'MR1', kat: 'Material', w1: 'Kartu pengingat jadwal K1–K6 & daftar cek 10T di buku KIA kadang terlewat', w2: 'Belum ada stiker penanda jadwal kunjungan berikutnya & risiko tinggi', w3: 'Media edukasi tanda bahaya kehamilan di Pustu terbatas', w4: 'Stok reagen Hb/protein urin perlu pemantauan berkala', w5: 'Ketiadaan stiker jadwal K1–K6 / tanda RESTI pada buku KIA & ceklis wajib 10T di meja KIA' },
            { kode: 'MC1', kat: 'Machine', w1: 'Pengingat jadwal kunjungan ulang ibu hamil masih manual', w2: 'Ibu hamil mangkir kontrol tidak segera dihubungi pada minggu sama', w3: 'Belum dimanfaatkan grup WA Kelas Ibu Hamil sebagai pengingat kontrol', w4: 'Rekap kohort elektronik belum dimonitor mingguan', w5: 'Belum dimanfaatkannya sistem pengingat digital (WA Kelas Ibu Hamil) untuk pelacakan K6' }
        ],
        solusi: [
            { pilih: 'Aktivasi Layanan Satu Pintu ANC Terpadu (KIA–Lab–Gizi–USG) & Audit Kohort Bulanan', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Sinkronisasi Data Kohort Bulanan Bersama Bidan Desa, Kader & Jejaring PMB', biaya: 350000, dana: 'BOK / BLUD' },
            { pilih: 'Pemasangan Stiker Jadwal K1–K6/RESTI pada Buku KIA & Ceklis Wajib 10T di Poli KIA', biaya: 300000, dana: 'BLUD' },
            { pilih: 'Aktivasi Grup WA Pengingat Kontrol Kelas Ibu Hamil & Pelacakan Mangkir <= 3 Hari', biaya: 0, dana: 'Swadaya' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM5', nama: 'INM 5: Pelayanan ANC Ibu Hamil Sesuai Standar (10T/K6)', target: 100, unit: '%', months: [88, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 100] },
            { id: nextUid('mv'), nama: 'Cakupan Imunisasi Dasar Lengkap (IDL) Klaster 2', target: 95, unit: '%', months: [89, 90, 91, 92, 93, 94, 95, 95, 96, 97, 97, 98] }
        ]
    });

    // KLASTER 3
    state.tabs.klaster3.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Skrining & Tata Laksana PTM', pjSub: 'PJ PTM', layanan: 'Kontrol rutin pasien hipertensi & DM sesuai standar', cap: '72%', target: '>= 85%', sop: 'SOP Tata Laksana & Pemantauan Hipertensi/DM Terkendali' },
        { id: nextUid('il'), sub: 'Pelayanan Kesehatan Lansia', pjSub: 'PJ Lansia', layanan: 'Skrining kesehatan lansia >= 60 tahun (P3G/SKILAS)', cap: '82%', target: '>= 90%', sop: 'SOP Skrining Kesehatan Lansia Terpadu (SKILAS)' },
        { id: nextUid('il'), sub: 'Kesehatan Jiwa & Indera', pjSub: 'PJ Keswa', layanan: 'Tindak lanjut ODGJ berat & skrining indera', cap: '94%', target: '100%', sop: 'SOP Pelayanan Kesehatan Jiwa & Pemantauan Obat ODGJ' }
    ];
    _populateTeamTqmCycle('klaster3', {
        klaster: KLASTER_ILP[2], pj: 'PJ Mutu Klaster 3 (Usia Dewasa & Lansia)',
        indikator: 'Kepatuhan Kontrol Rutin Pasien Hipertensi & DM Terkendali', base: 72, target: 85, end: 89.5, unit: '%', dimensi: 'Efektif',
        tema: 'Pengendalian PTM Hipertensi/DM & Pelayanan Lansia Prima Klaster 3',
        masalahList: [
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[2], uraian: 'Kepatuhan kontrol rutin pasien hipertensi & DM terkendali baru 72% (target >= 85%)', target: '>= 85%', capaian: '72,0%', gap: '-13,0%', dampak: 'Meningkatkan risiko komplikasi stroke, gagal ginjal & rujukan emergensi' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[2], uraian: 'Cakupan skrining kesehatan lansia >= 60 tahun baru 82% (target >= 90%)', target: '>= 90%', capaian: '82,0%', gap: '-8,0%', dampak: 'Risiko penurunan kemandirian lansia tidak terdeteksi dini' },
            { sumber: 'PKP / SPM / Lokmin Bulanan', klaster: KLASTER_ILP[2], uraian: 'Integrasi pencatatan hasil Posbindu/Posyandu ILP ke RME belum lengkap', target: '100%', capaian: '80,0%', gap: '-20,0%', dampak: 'Data capaian SPM PTM tidak tercatat penuh' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Pasien hipertensi/DM berhenti kontrol saat merasa tanpa keluhan', w2: 'Tidak ada sistem pelacakan pasien mangkir ambil obat bulanan', w3: 'Jadwal Prolanis/Posyandu belum terhubung dengan pengingat obat habis', w4: 'Edukasi kepatuhan minum obat jangka panjang belum terstruktur', w5: 'Belum adanya mekanisme pelacakan pasien PTM mangkir & edukasi terstruktur Prolanis bulanan' },
            { kode: 'MN1', kat: 'Man', w1: 'Keluarga pasien lansia belum dilibatkan aktif sebagai pengawas minum obat', w2: 'Sebagian lansia kesulitan datang sendiri ke Puskesmas', w3: 'Kader Posyandu ILP belum terlatih seragam dalam skrining SKILAS', w4: 'Kunjungan rumah bagi lansia berisiko belum terjadwal rutin', w5: 'Belum optimalnya pemberdayaan keluarga & kader Posyandu ILP dalam pendampingan PTM/lansia' },
            { kode: 'MR1', kat: 'Material', w1: 'Pasien tidak membawa catatan riwayat TD/GDS saat kontrol', w2: 'Kartu kendali PTM sering hilang atau tidak terisi lengkap', w3: 'Stok strip GDS di Posbindu desa sempat terbatas', w4: 'Media edukasi diet rendah garam/gula kurang menarik', w5: 'Ketiadaan kartu kendali PTM berwarna & jaminan kecukupan strip pemeriksaan di Posyandu ILP' },
            { kode: 'MC1', kat: 'Machine', w1: 'Rekap data ASIK & RME pasien PTM tidak otomatis sinkron', w2: 'Entri ulang dari buku Posyandu memakan waktu lama', w3: 'Belum dibuat daftar prioritas pasien mangkir bulanan dari RME', w4: 'Alat tensimeter kader perlu cek kalibrasi berkala', w5: 'Belum digunakannya daftar kendali pasien mangkir dari RME & pengingat WA keluarga' }
        ],
        solusi: [
            { pilih: 'Pelacakan Pasien PTM Mangkir & Optimalisasi Edukasi/Senam Prolanis Bulanan', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Pemberdayaan Pengawas Minum Obat Keluarga & Penyegaran Kader Skrining SKILAS', biaya: 400000, dana: 'BOK / BLUD' },
            { pilih: 'Pencetakan Kartu Kendali PTM Berwarna & Pemenuhan Buffer Stock Strip GDS/Kolesterol', biaya: 650000, dana: 'BLUD' },
            { pilih: 'Penarikan Daftar Pasien Mangkir RME Mingguan & Pengingat WA Keluarga Pasien', biaya: 0, dana: 'Swadaya' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kepatuhan Kontrol Rutin Hipertensi & DM Terkendali', target: 85, unit: '%', months: [72, 75, 78, 80, 81, 83, 85, 86, 87, 88, 89, 90] },
            { id: nextUid('mv'), nama: 'Cakupan Skrining Kesehatan Lansia >= 60 Tahun', target: 90, unit: '%', months: [82, 83, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94] }
        ]
    });

    // KLASTER 4 (MEMILIKI INM 4: KEBERHASILAN PENGOBATAN TB SO)
    state.tabs.klaster4.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'Penanggulangan TB & Penyakit Menular', pjSub: 'PJ P2 TB', layanan: 'Pengobatan TB SO, Investigasi Kontak & TPT', cap: '86%', target: '>= 90%', sop: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO' },
        { id: nextUid('il'), sub: 'Surveilans Epidemiologi & Respon KLB', pjSub: 'PJ Surveilans', layanan: 'Pelaporan SKDR Mingguan & PE < 24 Jam', cap: '95%', target: '100%', sop: 'SOP Pelaporan SKDR Mingguan & Penyelidikan Epidemiologi' },
        { id: nextUid('il'), sub: 'Kesehatan Lingkungan', pjSub: 'PJ Kesling', layanan: 'Inspeksi TTU, TPM & Pengawasan Air Minum', cap: '82%', target: '>= 85%', sop: 'SOP Inspeksi Kesehatan Lingkungan TTU/TPM' }
    ];
    state.tabs.klaster4.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM4', judul: 'Keberhasilan Pengobatan Pasien TB SO', target: '>= 90%', cap: '86,0%', gap: '-4,0%', sop: 'SOP Tata Laksana & Pemantauan Pengobatan Pasien TB SO', ket: 'INM Melekat Klaster 4 — Prioritas Perbaikan' }
    ];
    _populateTeamTqmCycle('klaster4', {
        klaster: KLASTER_ILP[3], pj: 'PJ Mutu Klaster 4 (P2M & Kesling)',
        indikator: 'Keberhasilan Pengobatan Pasien TB SO (INM 4)', base: 86, target: 90, end: 94.5, unit: '%', dimensi: 'Efektif',
        tema: 'Penguatan Keberhasilan Pengobatan TB SO (INM 4) & Investigasi Kontak',
        masalahList: [
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[3], uraian: 'Capaian INM Keberhasilan Pengobatan Pasien TB SO baru 86% (target >= 90%)', target: '>= 90%', capaian: '86,0%', gap: '-4,0%', dampak: 'Risiko putus obat, penularan berlanjut & munculnya TB RO' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[3], uraian: 'Cakupan investigasi kontak serumah pasien TB baru 74% (target >= 90%)', target: '>= 90%', capaian: '74,0%', gap: '-16,0%', dampak: 'Kasus TB laten & suspek keluarga tidak tertangani dini' },
            { sumber: 'PKP / SPM / Lokmin Bulanan', klaster: KLASTER_ILP[3], uraian: 'Inspeksi kesehatan lingkungan TTU & TPM baru 82%', target: '>= 85%', capaian: '82,0%', gap: '-3,0%', dampak: 'Risiko penyakit berbasis lingkungan (diare/DBD)' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Pasien TB pada bulan ke-3–4 cenderung berhenti berobat saat gejala membaik', w2: 'Pelacakan pasien mangkir ambil OAT belum berjalan otomatis H+1', w3: 'Pemantauan pemeriksaan dahak ulang bulan ke-2 & akhir belum ketat', w4: 'Belum ada review kohort TB bulanan bersama bidan desa', w5: 'Belum diterapkannya sistem pelacakan mangkir OAT H+1 & audit kohort SITB bulanan' },
            { kode: 'MN1', kat: 'Man', w1: 'Peran Pengawas Menelan Obat (PMO) keluarga belum aktif memantau harian', w2: 'Stigma sosial membuat sebagian pasien enggan dikunjungi', w3: 'Kader TB di desa belum merata aktif melakukan investigasi kontak', w4: 'Edukasi efek samping ringan OAT pada kunjungan awal belum menyeluruh', w5: 'Belum optimalnya pendampingan PMO keluarga & kader TB desa pada fase lanjutan' },
            { kode: 'MR1', kat: 'Material', w1: 'Kartu pengingat jadwal ambil OAT & dahak ulang mudah terlewat', w2: 'Leaflet edukasi efek samping OAT & pencegahan penularan terbatas', w3: 'Pot dahak cadangan untuk kontak serumah di Pustu sempat kurang', w4: 'Checklist edukasi awal TB belum seragam', w5: 'Keterbatasan paket edukasi PMO, kartu pengingat jadwal dahak & stok pot dahak di Pustu' },
            { kode: 'MC1', kat: 'Machine', w1: 'Pembaruan data SITB sering tertunda saat beban poli tinggi', w2: 'Pengingat jadwal ambil OAT via WA belum terjadwal rutin', w3: 'Koordinasi cepat antara Poli TB, Lab & bidan desa belum 1 kanal', w4: 'Status hasil TCM perlu pelacakan aktif', w5: 'Belum optimalnya pemanfaatan pengingat WA jadwal OAT & kanal koordinasi cepat SITB' }
        ],
        solusi: [
            { pilih: 'Audit Kohort SITB Bulanan & Pelacakan Pasien Mangkir OAT H+1 Bersama Bidan Desa', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Kontrak Komitmen PMO Keluarga & Optimalisasi Kader TB Investigasi Kontak Serumah', biaya: 450000, dana: 'BOK / BLUD' },
            { pilih: 'Penyediaan Paket Kartu Jadwal OAT/Dahak, Leaflet Efek Samping & Buffer Pot Dahak Pustu', biaya: 350000, dana: 'BLUD' },
            { pilih: 'Aktivasi Pengingat WA H-2 Jadwal Ambil OAT & Grup Koordinasi Cepat Poli TB–Lab–Desa', biaya: 0, dana: 'Swadaya' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM4', nama: 'INM 4: Keberhasilan Pengobatan Pasien TB SO', target: 90, unit: '%', months: [86, 87, 88, 89, 90, 91, 91, 92, 93, 93, 94, 95] },
            { id: nextUid('mv'), nama: 'Cakupan Investigasi Kontak Serumah TB (Klaster 4)', target: 90, unit: '%', months: [74, 78, 82, 84, 86, 88, 90, 91, 92, 93, 94, 95] }
        ]
    });

    // LINTAS KLASTER
    state.tabs.lintas.specs.impel_ilp = [
        { id: nextUid('il'), sub: 'IGD & Kegawatdaruratan', pjSub: 'PJ IGD', layanan: 'Triase & Response Time <= 5 menit', cap: '90%', target: '100%', sop: 'SOP Triase & Response Time Kegawatdaruratan IGD' },
        { id: nextUid('il'), sub: 'Rawat Inap & Persalinan', pjSub: 'PJ Rawat Inap', layanan: 'Asesmen awal medis & keperawatan <= 24 jam', cap: '92%', target: '100%', sop: 'SOP Asesmen Awal Pasien Rawat Inap <= 24 Jam' },
        { id: nextUid('il'), sub: 'Farmasi, Laboratorium & RME', pjSub: 'PJ Farmasi/Lab/RM', layanan: 'Waktu tunggu obat <= 15 mnt & Kelengkapan RME <= 24 jam', cap: '78%', target: '>= 95%', sop: 'SOP Pengisian Kelengkapan Rekam Medis Elektronik <= 24 Jam' }
    ];
    _populateTeamTqmCycle('lintas', {
        klaster: KLASTER_ILP[4], pj: 'PJ Mutu Lintas Klaster (IGD/Ranap/Farmasi/Lab)', akarMethod: 'tree',
        indikator: 'Kelengkapan Pengisian RME <= 24 Jam & Response Time Lintas Klaster', base: 78, target: 95, end: 97.2, unit: '%', dimensi: 'Terintegrasi',
        tema: 'Optimalisasi Kelengkapan RME <= 24 Jam & Mutu Klinis Lintas Klaster',
        masalahList: [
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: KLASTER_ILP[4], uraian: 'Kelengkapan pengisian Rekam Medis Elektronik (RME) <= 24 jam baru 78% (selaras IMPP)', target: '>= 95%', capaian: '78,0%', gap: '-17,0%', dampak: 'Mengganggu kesinambungan asuhan klinis, klaim JKN & aspek hukum' },
            { sumber: 'Keluhan / Pengaduan Pelanggan', klaster: KLASTER_ILP[4], uraian: 'Waktu tunggu obat non-racikan jam puncak masih 19 menit (target <= 15 mnt)', target: '<= 15 mnt', capaian: '19 mnt', gap: '+4 mnt', dampak: 'Penumpukan antrean di area tunggu farmasi' },
            { sumber: 'Audit Internal & Tindak Lanjut RTM', klaster: KLASTER_ILP[4], uraian: 'Response time IGD pada kunjungan simultan masih 90% (target 100%)', target: '100%', capaian: '90,0%', gap: '-10,0%', dampak: 'Potensi keterlambatan stabilisasi pasien gawat' }
        ],
        branches: [
            { kode: 'PM1', kat: 'Method', w1: 'Belum ada verifikasi kelengkapan RME harian sebelum tutup shift', w2: 'Audit RME hanya dilakukan berkala menjelang akreditasi', w3: 'Belum ada checklist kontrol tutup poli harian', w4: 'Klinisi tidak mendapat umpan balik berkas tidak lengkap', w5: 'Belum diterapkannya verifikasi wajib harian 30 sampel RME & umpan balik mingguan per ruang' },
            { kode: 'PM2', kat: 'Machine', w1: 'Sistem RME masih memperbolehkan simpan meski kolom SOAP kosong', w2: 'Validasi field wajib isi belum diaktifkan penuh', w3: 'Template SOAP cepat antar unit belum seragam', w4: 'Koordinasi penyetelan modul RME belum terjadwal', w5: 'Belum diaktifkannya fitur validasi wajib isi & template cepat SOAP pada aplikasi RME' },
            { kode: 'PM3', kat: 'Man', w1: 'Entry catatan klinis sering ditunda saat antrean jam puncak', w2: 'Sebagian berkas baru dilengkapi keesokan hari (> 24 jam)', w3: 'Kecepatan penguasaan pintasan RME petugas belum merata', w4: 'Pendampingan pengisian cepat RME belum dilaksanakan', w5: 'Belum dilaksanakannya bimbingan teknis pengisian cepat RME & kode ICD-10 bagi seluruh klinisi' },
            { kode: 'PM4', kat: 'Material', w1: 'Daftar kode ICD-10 tersering belum tersedia di tiap meja', w2: 'Petugas mencari kode secara manual sehingga memakan waktu', w3: 'Panduan ringkas pengisian RME belum terpasang di poli', w4: 'Alur triase cepat & pemisahan racikan belum punya penanda jelas', w5: 'Ketiadaan daftar cepat 50 kode ICD-10 & panduan ringkas pengisian RME di 14 ruang layanan' }
        ],
        solusi: [
            { pilih: 'Audit Harian 30 Sampel RME & Umpan Balik Mingguan Kelengkapan per Unit Layanan', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Aktivasi Validasi Wajib Isi (Mandatory Field) & Template Cepat SOAP pada Aplikasi RME', biaya: 0, dana: 'Swadaya SIK' },
            { pilih: 'Bimbingan Teknis Pengisian Cepat RME & Standardisasi ICD-10 di Forum Lokmin Bulanan', biaya: 0, dana: 'Terintegrasi Lokmin' },
            { pilih: 'Pencetakan Daftar Cepat 50 Kode ICD-10 Tersering & Panduan RME di 14 Ruang Layanan', biaya: 350000, dana: 'BLUD' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), nama: 'Kelengkapan Pengisian RME <= 24 Jam (Selaras IMPP)', target: 95, unit: '%', months: [78, 81, 84, 87, 90, 92, 94, 95, 96, 96.5, 97, 97.5] },
            { id: nextUid('mv'), nama: 'Response Time Pelayanan IGD <= 5 Menit', target: 100, unit: '%', months: [90, 93, 95, 96, 97, 98, 99, 99, 100, 100, 100, 100] }
        ]
    });
}

// ==========================================================================
// 2. PRESET TAB 6 (PPI + INM 1 & 2) & TAB 7 (KP + INM 3)
// ==========================================================================

function _loadPresetPpiKp() {
    var d6 = state.tabs.ppi;
    d6.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM1', judul: 'Kepatuhan Kebersihan Tangan (5 Momen WHO)', target: '>= 85%', cap: '76,4%', gap: '-8,6%', sop: 'SOP Kebersihan Tangan 5 Momen & 6 Langkah WHO', ket: 'INM Melekat Tim PPI — Prioritas #1' },
        { id: nextUid('inm'), kode: 'INM2', judul: 'Kepatuhan Penggunaan APD', target: '100%', cap: '94,0%', gap: '-6,0%', sop: 'SOP Penggunaan APD Sesuai Indikasi', ket: 'INM Melekat Tim PPI — Dipantau Bulanan' }
    ];
    d6.specs.icra_prg = [
        { id: nextUid('ip'), risiko: 'Penularan TB/ISPA di ruang tunggu & poli umum saat antrean padat', p: 4, d: 4, s: 3, skor: '', mit: 'Skrining batuk pintu masuk, masker gratis, exhaust fan & jalur cepat Poli TB' },
        { id: nextUid('ip'), risiko: 'Tertusuk jarum/benda tajam (NSI) pada tindakan IGD, Gigi & Lab', p: 3, d: 4, s: 2, skor: '', mit: 'Larangan recapping, safety box <= 3/4 penuh & alur PPP' },
        { id: nextUid('ip'), risiko: 'Kontaminasi silang instrumen ruang gigi & bedah minor', p: 3, d: 4, s: 2, skor: '', mit: 'Sentralisasi sterilisasi autoclave terkalibrasi & cek indikator kimia' },
        { id: nextUid('ip'), risiko: 'Phlebitis pada pemasangan infus Rawat Inap/IGD', p: 3, d: 3, s: 2, skor: '', mit: 'Kepatuhan 100% bundles infus & stiker tanggal pasang' }
    ];
    d6.specs.icra_kon = [
        { id: nextUid('ik'), proyek: 'Renovasi Plafon & Dinding Ruang KIA/Imunisasi', tipe: 'C', grp: 'Sedang', kelas: '', mit: 'Partisi kedap debu, vakum HEPA, alih layanan sementara & pembersihan basah' },
        { id: nextUid('ik'), proyek: 'Perbaikan Lantai & Saluran Air Ruang IGD/Tindakan', tipe: 'C', grp: 'Tinggi', kelas: '', mit: 'Isolasi penuh area kerja, kontrol lalu lintas pekerja & disinfeksi terminal' }
    ];
    d6.specs.icra_out = [
        { id: nextUid('io'), risiko: 'Potensi Outbreak / KLB Diare Akut Pasca Musim Hujan', p: 4, d: 4, s: 2, skor: '', mit: 'Kewaspadaan kontak, stok oralit/cairan, klorin 0,5% & PE 1x24 jam' },
        { id: nextUid('io'), risiko: 'Potensi Outbreak / KLB Campak & Penyakit Menular Airborne', p: 3, d: 4, s: 3, skor: '', mit: 'Ruang isolasi sementara, APD N95, pelacakan kontak & koordinasi Dinkes' }
    ];
    ['icra_prg', 'icra_kon', 'icra_out'].forEach(function (k) { applySpecSchemaCalc(k, d6.specs[k]); });

    _populateTeamTqmCycle('ppi', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator / Tim PPI',
        indikator: 'Kepatuhan Kebersihan Tangan 5 Momen WHO (INM 1)', base: 76.4, target: 85, end: 92, unit: '%', dimensi: 'Keselamatan',
        tema: 'Penguatan Budaya Kebersihan Tangan (GERTAK-5M) & Pengendalian ICRA',
        masalahList: [
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: '14 Ruang Layanan', uraian: 'Kepatuhan kebersihan tangan petugas (INM 1) baru mencapai 76,4% (< standar 85%)', target: '>= 85%', capaian: '76,4%', gap: '-8,6%', dampak: 'Meningkatkan risiko infeksi HAIs & kegagalan target INM Kemenkes' },
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: 'Poli TB & Ruang Tunggu', uraian: 'Skor ICRA penularan TB/ISPA di ruang tunggu padat termasuk level Tinggi (48)', target: 'Terkendali', capaian: 'Skor 48', gap: 'Tinggi', dampak: 'Risiko transmisi droplet/airborne antar pasien & petugas' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: 'IGD, Gigi & Lab', uraian: 'Kepatuhan penggunaan APD lengkap (INM 2) baru 94% (target 100%)', target: '100%', capaian: '94,0%', gap: '-6,0%', dampak: 'Risiko pajanan percikan cairan tubuh infeksius' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Petugas tidak mengetahui capaian cuci tangan ruangannya tiap bulan', w2: 'Hasil audit PPI tidak dipublikasikan kembali ke ruang layanan', w3: 'Laporan hanya direkap untuk portal Kemenkes', w4: 'Belum ditetapkan mekanisme papan skor mutu per ruang', w5: 'Belum adanya sistem umpan balik terbuka papan skor kepatuhan PPI bulanan per ruang layanan' },
            { kode: 'MR1', kat: 'Material', w1: 'Petugas sering lupa Momen 1 saat jam antrean padat', w2: 'Tidak ada pemicu visual mencolok dekat meja periksa', w3: 'Poster 5 Momen lama pudar di sudut dinding belakang', w4: 'Belum ada pembaruan poster kontras tinggi dekat handrub', w5: 'Ketiadaan media pengingat visual 5 Momen kontras tinggi & terstandar di 14 ruang layanan' },
            { kode: 'MC1', kat: 'Machine', w1: 'Petugas harus berdiri/menjangkau jauh memakai handrub', w2: 'Dispenser handrub di beberapa poli jauh dari kursi periksa', w3: 'Penempatan bracket belum mengikuti titik point of care', w4: 'Belum dilakukan inspeksi ergonomis titik handrub', w5: 'Penempatan dispenser handrub di sebagian ruang belum pada jangkauan point of care (<= 1 m)' },
            { kode: 'MN1', kat: 'Man', w1: 'Sebagian pegawai baru belum konsisten 5 Momen & 6 langkah', w2: 'Sosialisasi praktik langsung PPI belum berkala', w3: 'Orientasi PPI hanya teori awal tanpa simulasi ulang', w4: 'Belum dijadwalkan refresing praktik PPI di Lokmin', w5: 'Belum terjadwalnya refresing praktik 5 Momen, 6 Langkah & APD triwulanan di forum Lokmin' },
            { kode: 'EN1', kat: 'Environment', w1: 'Antrean poli umum padat pada pagi hari', w2: 'Petugas tergesa-gesa melayani antrean', w3: 'Kunjungan menumpuk pada Senin & Kamis', w4: '', w5: '', fakta: 'Selisih kepatuhan hari ramai vs sedang hanya 1,8% (bukan dominan).' }
        ],
        solusi: [
            { pilih: 'Audit 200 Peluang/Bulan & Publikasi Terbuka Papan Skor Mutu PPI per Ruangan', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Pengadaan & Pemasangan 28 Poster Akrilik/Vinyl 5 Momen Kontras Tinggi di 14 Ruang', biaya: 850000, dana: 'BLUD' },
            { pilih: 'Inspeksi Ergonomis & Penataan 14 Bracket Dispenser Handrub Point of Care (<= 1 Meter)', biaya: 490000, dana: 'BLUD' },
            { pilih: 'Refresing Praktik 6 Langkah, 5 Momen & APD Triwulanan di Lokmin + Jemput Bola Shift', biaya: 0, dana: 'Terintegrasi Lokmin' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM1', nama: 'INM 1: Kepatuhan Kebersihan Tangan (5 Momen WHO)', target: 85, unit: '%', months: [78, 80, 82, 85, 86, 87, 88, 89, 90, 90, 91, 92] },
            { id: nextUid('mv'), inmCode: 'INM2', nama: 'INM 2: Kepatuhan Penggunaan APD Sesuai Indikasi', target: 100, unit: '%', months: [94, 95, 96, 98, 98, 100, 100, 100, 100, 100, 100, 100] }
        ]
    });

    // TAB 7: TIM KESELAMATAN PASIEN (MEMILIKI INM 3: IDENTIFIKASI PASIEN)
    var d7 = state.tabs.kp;
    d7.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM3', judul: 'Kepatuhan Identifikasi Pasien (SKP 1)', target: '100%', cap: '92,0%', gap: '-8,0%', sop: 'SOP Identifikasi Pasien Menggunakan 2 Identitas Aktif', ket: 'INM Melekat Tim KP — Prioritas #1' }
    ];
    d7.specs.kp_std = [
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 1–2: Hak Pasien & Edukasi Pasien/Keluarga', st: 'Terlaksana', bukti: 'Informed consent & lembar edukasi RME', rtl: 'Audit kelengkapan edukasi triwulanan' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 3–4: Kesinambungan Layanan & Peningkatan Kinerja', st: 'Terlaksana', bukti: 'Form transfer SBAR & laporan 6 SKP', rtl: 'Verifikasi hand-over SBAR tiap shift' },
        { id: nextUid('ks'), jns: '7 Standar KP', elemen: 'Standar 5–7: Peran Kepemimpinan, Diklat Staf & Komunikasi KP', st: 'Sebagian', bukti: 'SK Tim KP & daftar hadir Lokmin', rtl: 'Jadwalkan pelatihan IKP/RCA seluruh staf' },
        { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 1–3: Budaya KP, Kepemimpinan & Integrasi ManRisk', st: 'Terlaksana', bukti: 'Survei Budaya KP & Profil Risiko', rtl: 'Perkuat dimensi respon non-punitive' },
        { id: nextUid('ks'), jns: '7 Langkah KP', elemen: 'Langkah 4–7: Pelaporan IKP, Komunikasi, Belajar & Cegah Cedera', st: 'Terlaksana', bukti: 'SOP IKP 2x24 jam & RCA', rtl: 'Publikasi pembelajaran IKP anonim bulanan' }
    ];
    d7.specs.kp_skp = [
        { id: nextUid('sk'), skp: SKP_BAKU[0], ind: 'Kepatuhan 2 identitas aktif (Nama & Tgl Lahir)', target: '100', cap: '92', sop: 'SOP Identifikasi Pasien 2 Identitas Aktif', rtl: 'Audit mingguan & stiker pengingat meja' },
        { id: nextUid('sk'), skp: SKP_BAKU[1], ind: 'Kepatuhan SBAR & TBaK nilai kritis', target: '100', cap: '90', sop: 'SOP Komunikasi Efektif SBAR & TBaK', rtl: 'Stempel TBaK & simulasi SBAR IGD/Ranap' },
        { id: nextUid('sk'), skp: SKP_BAKU[2], ind: 'Pelabelan 100% obat LASA & High Alert', target: '100', cap: '96', sop: 'SOP Pengelolaan Obat LASA & High Alert', rtl: 'Rak terpisah, Tall Man Lettering & double check' },
        { id: nextUid('sk'), skp: SKP_BAKU[3], ind: 'Checklist time-out bedah minor / cabut gigi', target: '100', cap: '98', sop: 'SOP Keselamatan Bedah Minor & Gigi', rtl: 'Verifikasi time-out sebelum tindakan' },
        { id: nextUid('sk'), skp: SKP_BAKU[4], ind: 'Kepatuhan kebersihan tangan 5 Momen WHO', target: '85', cap: '76.4', sop: 'SOP Kebersihan Tangan 5 Momen WHO', rtl: 'Sinergi GERTAK-5M bersama Tim PPI' },
        { id: nextUid('sk'), skp: SKP_BAKU[5], ind: 'Asesmen risiko jatuh (Get Up & Go)', target: '100', cap: '88', sop: 'SOP Pencegahan & Asesmen Risiko Pasien Jatuh', rtl: 'Pita kuning, handrail & karpet anti-slip' }
    ];
    d7.specs.kp_ikp = [
        { id: nextUid('ik'), tgl: '2026-03-14', unit: 'Farmasi', jns: 'KNC', uraian: 'Hampir tertukar obat nama mirip (LASA), terdeteksi saat double check', p: 3, d: 2, grd: '', rtl: 'Investigasi sederhana, pisahkan rak & label Tall Man Lettering' },
        { id: nextUid('ik'), tgl: '2026-06-22', unit: 'Poli Lansia', jns: 'KPCS', uraian: 'Lantai koridor licin saat hujan berpotensi pasien lansia jatuh', p: 4, d: 2, grd: '', rtl: 'Pasang karpet anti-slip & rambu lantai basah' },
        { id: nextUid('ik'), tgl: '2026-10-05', unit: 'Rawat Inap', jns: 'KTD', uraian: 'Pasien lansia terpeleset ringan di kamar mandi tanpa cedera berat', p: 2, d: 4, grd: '', rtl: 'RCA <= 45 hari, pasang handrail kamar mandi & asesmen ulang jatuh' }
    ];
    applySpecSchemaCalc('kp_ikp', d7.specs.kp_ikp);
    d7.specs.kp_bud = [
        { id: nextUid('kb'), dim: 'Kerja Sama dalam Unit Layanan', pos: '86', target: '80', rtl: 'Pertahankan kolaborasi lintas klaster' },
        { id: nextUid('kb'), dim: 'Umpan Balik & Komunikasi Insiden', pos: '78', target: '80', rtl: 'Bahas pembelajaran IKP anonim di Lokmin' },
        { id: nextUid('kb'), dim: 'Respon Tidak Menyalahkan (Non-Punitive)', pos: '68', target: '80', rtl: 'Deklarasi just culture & sosialisasi alur IKP' },
        { id: nextUid('kb'), dim: 'Dukungan Manajemen untuk KP', pos: '84', target: '80', rtl: 'Prioritaskan sarana pencegahan jatuh & LASA' }
    ];
    _populateTeamTqmCycle('kp', {
        klaster: KLASTER_ILP[4], pj: 'Koordinator Keselamatan Pasien', akarMethod: 'rca',
        indikator: 'Kepatuhan Identifikasi Pasien (SKP 1 / INM 3) & Asesmen Jatuh (SKP 6)', base: 92, target: 100, end: 100, unit: '%', dimensi: 'Keselamatan',
        tema: 'Penguatan 6 SKP (Identifikasi & Risiko Jatuh) serta Budaya Just Culture',
        masalahList: [
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: 'IGD, Farmasi & Lab', uraian: 'Kepatuhan identifikasi 2 identitas aktif (INM 3 / SKP 1) baru 92% (< target 100%)', target: '100%', capaian: '92,0%', gap: '-8,0%', dampak: 'Risiko salah pasien pada tindakan, obat & sampel laboratorium' },
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: 'Loket, Lansia & Ranap', uraian: 'Kepatuhan asesmen risiko jatuh (SKP 6) baru 88% & terjadi 1 KTD terpeleset', target: '100%', capaian: '88,0%', gap: '-12,0%', dampak: 'Risiko cedera jatuh pada pasien lansia & ibu hamil' },
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: 'Seluruh Unit', uraian: 'Skor respon non-punitive Survei Budaya KP masih 68% (< target 80%)', target: '>= 80%', capaian: '68,0%', gap: '-12,0%', dampak: 'Pelaporan KNC & KPCS dari unit masih rendah' }
        ],
        branches: [
            { kode: 'RC1', kat: 'Method', w1: 'Saat jam sibuk petugas hanya memanggil nama tanpa mengonfirmasi tanggal lahir', w2: 'Belum ada audit kepatuhan SKP 1 mingguan & skrining jatuh wajib di loket', w3: 'Alur penandaan pita kuning risiko jatuh belum seragam', w4: 'Supervisi langsung oleh PJ unit belum terjadwal', w5: 'Belum diterapkannya audit kepatuhan SKP 1 mingguan & alur wajib skrining jatuh + pita kuning sejak pendaftaran' },
            { kode: 'RC2', kat: 'Man', w1: 'Staf ragu melaporkan KNC/KPCS karena khawatir disalahkan', w2: 'Pemahaman just culture & batas lapor IKP 2×24 jam belum merata', w3: 'Belum ada sesi pembelajaran IKP anonim di forum Lokmin', w4: 'Pelatihan SBAR & TBaK bagi pegawai baru belum berkala', w5: 'Belum terbangunnya budaya just culture & simulasi rutin IKP/SBAR bagi seluruh 55 pegawai' },
            { kode: 'RC3', kat: 'Material', w1: 'Tidak ada stiker pengingat 2 identitas di meja tindakan/farmasi/lab', w2: 'Handrail kamar mandi & karpet anti-slip koridor belum lengkap', w3: 'Label Tall Man Lettering obat LASA belum terpasang pada seluruh item', w4: 'Stempel TBaK belum tersedia di ruang IGD/Ranap/Lab', w5: 'Keterbatasan stiker pengingat 2 identitas, handrail/anti-slip, pita kuning, stempel TBaK & label LASA' },
            { kode: 'RC4', kat: 'Machine', w1: 'Peringatan pasien nama mirip pada RME belum menonjol', w2: 'Nomor RM & tanggal lahir tidak selalu dicek silang pada etiket obat', w3: 'Formulir IKP manual kurang cepat diakses saat shift malam', w4: 'Belum tersedia QR cepat pelaporan IKP internal', w5: 'Belum tersedianya kanal QR cepat pelaporan IKP internal & verifikasi silang tanggal lahir pada etiket' }
        ],
        solusi: [
            { pilih: 'Audit Mingguan SKP 1 (2 Identitas Aktif) & Skrining Wajib Get Up & Go + Pita Kuning di Pendaftaran', biaya: 250000, dana: 'BLUD' },
            { pilih: 'Deklarasi Just Culture, Pembelajaran IKP Anonim di Lokmin & Simulasi SBAR/TBaK Triwulanan', biaya: 0, dana: 'Terintegrasi Lokmin' },
            { pilih: 'Pemasangan Stiker Pengingat 2 Identitas, Handrail, Karpet Anti-Slip, Stempel TBaK & Label LASA', biaya: 1350000, dana: 'BLUD' },
            { pilih: 'Aktivasi QR Cepat Pelaporan IKP Internal 2×24 Jam & Wajib Tulis Tgl Lahir di Etiket Obat/Lab', biaya: 0, dana: 'Swadaya' }
        ],
        monthlyRows: [
            { id: nextUid('mv'), inmCode: 'INM3', nama: 'INM 3: Kepatuhan Identifikasi Pasien (SKP 1)', target: 100, unit: '%', months: [92, 93, 95, 96, 98, 99, 100, 100, 100, 100, 100, 100] },
            { id: nextUid('mv'), nama: 'Kepatuhan Asesmen Risiko Jatuh (SKP 6)', target: 100, unit: '%', months: [88, 90, 91, 93, 95, 96, 97, 98, 98, 99, 100, 100] }
        ]
    });
}

// ==========================================================================
// 3. PRESET TAB 8 (MFK), TAB 9 (K3), TAB 10 (MANRISK), TAB 11 (SKM + INM 6)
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
    _populateTeamTqmCycle('mfk', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator MFK Puskesmas',
        indikator: 'Kepatuhan Inspeksi 7 Program MFK, APAR & Kalibrasi Alkes', base: 84, target: 100, end: 98.5, unit: '%', dimensi: 'Keselamatan',
        tema: 'Kesiapsiagaan Fasilitas, Utilitas & Mitigasi HVA (7 Indikator MFK)',
        masalahList: [
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: 'Seluruh Gedung', uraian: 'Risiko HVA tertinggi: Padam Listrik (50%) & Kebakaran (59,3%); kepatuhan inspeksi MFK/kalibrasi baru 84%', target: '100%', capaian: '84,0%', gap: '-16,0%', dampak: 'Gangguan utilitas layanan kritis & kegagalan respon darurat' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: 'Lab, IGD & TPS B3', uraian: 'Kelengkapan spill kit B3 pada titik berisiko baru 75%', target: '100%', capaian: '75,0%', gap: '-25,0%', dampak: 'Penanganan tumpahan B3/reagen lambat' },
            { sumber: 'Audit Internal & Tindak Lanjut RTM', klaster: '55 Pegawai', uraian: 'Cakupan simulasi Kode Merah & evakuasi bencana pegawai baru 70%', target: '100%', capaian: '70,0%', gap: '-30,0%', dampak: 'Kesiapsiagaan tim darurat belum merata' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Inspeksi APAR, genset & utilitas belum tercatat rutin pekan ke-1', w2: 'Kartu kendali tidak terpasang di seluruh unit APAR/utilitas', w3: 'Jadwal inspeksi bulanan MFK belum masuk agenda laporan', w4: 'Tindak lanjut kerusakan kecil sering tertunda', w5: 'Belum diterapkannya kartu kendali & jadwal inspeksi wajib 7 program MFK setiap pekan pertama' },
            { kode: 'MN1', kat: 'Man', w1: 'Sebagian pegawai belum terampil mengoperasikan APAR', w2: 'Simulasi Kode Merah & evakuasi belum terjadwal tahunan', w3: 'Pegawai baru belum mendapat orientasi jalur evakuasi', w4: 'Peran tim tanggap darurat belum disimulasikan', w5: 'Belum terjadwalnya simulasi tahunan Kode Merah, praktik APAR & evakuasi bagi 55 pegawai' },
            { kode: 'MR1', kat: 'Material', w1: 'Isi spill kit B3 di TPS B3 & Lab kurang lengkap', w2: 'Belum ada inventaris terpusat masa kedaluwarsa APAR & spill kit', w3: 'Stok cadangan isi ulang tidak dianggarkan berkala', w4: 'Papan rambu titik kumpul luar ruangan pudar', w5: 'Belum tersedianya inventaris terpusat masa berlaku APAR, spill kit B3 lengkap & rambu reflektif' },
            { kode: 'MC1', kat: 'Machine', w1: 'Sebagian alkes mendekati batas waktu kalibrasi BPFK', w2: 'Jadwal induk kalibrasi belum disusun sejak awal tahun', w3: 'Pemutakhiran data ASPAK tidak rutin tiap triwulan', w4: 'Stiker jatuh tempo kalibrasi tidak dipantau berkala', w5: 'Belum adanya jadwal induk kalibrasi alkes tahunan terintegrasi BLUD & update ASPAK' }
        ],
        solusi: [
            { pilih: 'Penerapan Kartu Kendali & Inspeksi Wajib 7 Program MFK Pekan Pertama Bulanan', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Simulasi Tahunan Kode Merah, Praktik APAR & Evakuasi Bencana bagi Seluruh 55 Pegawai', biaya: 450000, dana: 'BLUD' },
            { pilih: 'Pemenuhan 4 Paket Spill Kit B3 Lengkap, Rambu Titik Kumpul & Inventaris Masa Berlaku', biaya: 800000, dana: 'BLUD' },
            { pilih: 'Penyusunan Jadwal Induk Kalibrasi Alkes BPFK via BLUD & Pemutakhiran ASPAK Triwulanan', biaya: 2500000, dana: 'BLUD' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Kepatuhan Inspeksi 7 Program MFK & Kalibrasi Alkes', target: 100, unit: '%', months: [84, 86, 88, 90, 92, 94, 95, 96, 97, 98, 98, 100] }]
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
    _populateTeamTqmCycle('k3', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator K3 Puskesmas',
        indikator: 'Kepatuhan Pengendalian HRA & 11 Indikator K3 Fasyankes', base: 82, target: 100, end: 97.5, unit: '%', dimensi: 'Keselamatan',
        tema: 'Budaya Kerja Aman, Sehat & Ergonomis (11 Indikator K3 FKTP)',
        masalahList: [
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: '14 Ruang Layanan', uraian: 'Bahaya Biologi (Skor 16 Ekstrem) & Ergonomi (Skor 12 Tinggi) pada HRA; kepatuhan K3 baru 82%', target: '100%', capaian: '82,0%', gap: '-18,0%', dampak: 'Risiko cedera NSI, PAK & keluhan muskuloskeletal pegawai' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: 'Lab & Farmasi', uraian: 'Kelengkapan lembar MSDS bahan kimia B3 baru 75%', target: '100%', capaian: '75,0%', gap: '-25,0%', dampak: 'Penanganan paparan kimia darurat tidak sesuai panduan' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: '55 Pegawai', uraian: 'Cakupan pemeriksaan kesehatan berkala (MCU) & kebugaran pegawai baru 76%', target: '>= 90%', capaian: '76,0%', gap: '-14,0%', dampak: 'Faktor risiko penyakit pegawai tidak terdeteksi dini' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Inspeksi K3 per ruang belum dilakukan rutin tiap triwulan', w2: 'Belum ada checklist inspeksi K3 mencakup 5 kategori bahaya', w3: 'Pemantauan 11 indikator K3 belum direkap per triwulan', w4: 'Tindak lanjut near miss K3 belum tercatat baku', w5: 'Belum adanya checklist audit K3 ruang per triwulan yang mencakup 5 bahaya HRA & 11 indikator K3' },
            { kode: 'MN1', kat: 'Man', w1: 'Pegawai belum rutin melakukan peregangan kerja & MCU berkala', w2: 'Sosialisasi alur pajanan NSI & teknik angkat aman jarang dilakukan', w3: 'Kesadaran pelaporan near miss K3 masih rendah', w4: 'Jadwal MCU & Rockport belum terintegrasi agenda tahunan', w5: 'Belum terjadwalnya sosialisasi alur NSI, peregangan harian 10.00/14.00 & MCU/Rockport berkala' },
            { kode: 'MR1', kat: 'Material', w1: 'Lembar MSDS & rambu bahaya K3 belum lengkap di area B3', w2: 'MSDS reagen baru belum diperbarui tercetak', w3: 'Poster ergonomi & peregangan tidak tersedia di loket/RME', w4: 'Belum tersedia map MSDS khusus di Lab, Farmasi & TPS B3', w5: 'Ketiadaan map MSDS/LDKB mutakhir, rambu bahaya K3 & poster ergonomi di ruang kerja' },
            { kode: 'MC1', kat: 'Machine', w1: 'Pencahayaan 2 ruang & kebisingan genset belum optimal', w2: 'Lampu lama redup belum diganti LED >= 300 lux', w3: 'Ear plug petugas genset belum tersedia tetap', w4: 'Cek grounding alkes belum rutin', w5: 'Belum dilakukannya peremajaan lampu LED >= 300 lux, penyediaan ear plug & cek grounding alkes' }
        ],
        solusi: [
            { pilih: 'Inspeksi K3 Triwulanan Menggunakan Checklist 5 Bahaya HRA & Rekap 11 Indikator K3', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Peregangan Harian 10.00/14.00, Sosialisasi Alur NSI, MCU Internal & Tes Kebugaran Rockport', biaya: 0, dana: 'Swadaya Lab' },
            { pilih: 'Penyusunan Map MSDS/LDKB Mutakhir, Rambu Bahaya K3 & Poster Ergonomi di 14 Ruang', biaya: 400000, dana: 'BLUD' },
            { pilih: 'Penggantian Lampu LED >= 300 Lux, Penyediaan Ear Plug Genset & Cek Grounding Alkes', biaya: 750000, dana: 'BLUD' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Kepatuhan Pengendalian HRA & 11 Indikator K3', target: 100, unit: '%', months: [82, 84, 86, 88, 90, 91, 93, 94, 95, 96, 97, 98] }]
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
    _populateTeamTqmCycle('manrisk', {
        klaster: KLASTER_ILP[0], pj: 'Koordinator Manajemen Risiko', akarMethod: 'tree',
        indikator: 'Realisasi Mitigasi Profil Risiko Tinggi/Ekstrem & Penurunan RPN FMEA', base: 75, target: 100, end: 96.5, unit: '%', dimensi: 'Keselamatan',
        tema: 'Pengendalian Risiko Proaktif Lintas Klaster ILP & Redesain FMEA',
        masalahList: [
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: '5 Klaster ILP', uraian: 'Realisasi mitigasi risiko derajat Tinggi & proses FMEA RPN > 150 baru 75%', target: '100%', capaian: '75,0%', gap: '-25,0%', dampak: 'Potensi insiden klinis, gangguan RME & kerusakan vaksin' },
            { sumber: 'Laporan Capaian Mutu / INM / IMPEL', klaster: 'Klaster 1–4 & LK', uraian: 'Pembaruan daftar risiko tahunan lintas klaster terlambat di 2 unit', target: '100%', capaian: '80,0%', gap: '-20,0%', dampak: 'Profil risiko Puskesmas kurang mutakhir' },
            { sumber: 'Audit Internal & Tindak Lanjut RTM', klaster: 'Lintas Klaster', uraian: 'Evaluasi ulang skor RPN pasca redesain FMEA belum rutin semesteran', target: '100%', capaian: '70,0%', gap: '-30,0%', dampak: 'Efektivitas redesain proses kritis belum terverifikasi' }
        ],
        branches: [
            { kode: 'PM1', kat: 'Method', w1: 'Status mitigasi profil risiko tidak dipantau tiap triwulan', w2: 'Register risiko hanya disusun awal tahun', w3: 'Agenda evaluasi risiko belum rutin masuk Lokmin', w4: 'PJ risiko tidak menerima pengingat tenggat mitigasi', w5: 'Belum diterapkannya review triwulanan mitigasi Profil Risiko & pemantauan RPN FMEA di Lokmin' },
            { kode: 'PM2', kat: 'Man', w1: 'Pemahaman grading P × D & FMEA antar PJ klaster belum seragam', w2: 'Sebagian unit menyamakan keluhan biasa dengan risiko strategis', w3: 'Belum ada workshop internal ISO 31000/PMK 25/2019', w4: 'Pendampingan penyusunan profil risiko belum merata', w5: 'Belum meratanya kompetensi PJ Klaster dalam skoring risiko & analisis proaktif FMEA' },
            { kode: 'PM3', kat: 'Material', w1: 'Format register risiko antar klaster sebelumnya berbeda', w2: 'Kompilasi profil risiko Puskesmas lambat', w3: 'Belum digunakan 1 template digital baku untuk 5 klaster', w4: 'Bukti investigasi risiko reaktif tercecer', w5: 'Belum digunakannya template digital terpadu Register Risiko, Investigasi Reaktif & FMEA' },
            { kode: 'PM4', kat: 'Machine', w1: 'Sistem backup RME & cold chain vaksin belum otomatis', w2: 'Modem cadangan & thermometer alarm baru tersedia sebagian', w3: 'Uji coba SOP peralihan darurat belum terjadwal', w4: 'Alat mitigasi risiko belum diprioritaskan di BLUD', w5: 'Belum tersedianya sistem backup otomatis (modem 4G RME & alarm cold chain) pada proses RPN tertinggi' }
        ],
        solusi: [
            { pilih: 'Review Triwulanan Mitigasi Profil Risiko & Pemantauan Penurunan RPN FMEA di Lokmin', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Workshop Internal Grading Risiko (P×D) & FMEA bagi Seluruh PJ Klaster ILP', biaya: 0, dana: 'Terintegrasi Lokmin' },
            { pilih: 'Penerapan Template Digital Terpadu Register Risiko & Investigasi Reaktif (CSV Smart-Merge)', biaya: 0, dana: 'Swadaya Digital' },
            { pilih: 'Pengadaan Modem Backup 4G RME & Thermometer Alarm Digital Cold Chain Vaksin via BLUD', biaya: 1100000, dana: 'BLUD' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Realisasi Mitigasi Profil Risiko & Pemantauan FMEA', target: 100, unit: '%', months: [75, 78, 80, 84, 86, 88, 90, 92, 93, 95, 96, 97] }]
    });

    // TAB 11: TIM SKM & PENGADUAN (MEMILIKI INM 6: KEPUASAN MASYARAKAT)
    var d11 = state.tabs.skm;
    d11.specs.inm_tim = [
        { id: nextUid('inm'), kode: 'INM6', judul: 'Kepuasan Pasien / Masyarakat (SKM)', target: '>= 76,61', cap: '81,20', gap: '+4,59 (Tgt Lokal 85)', sop: 'SOP Pelaksanaan Survei Kepuasan Masyarakat (SKM) 9 Unsur', ket: 'INM Melekat Tim SKM — Peningkatan Menuju Mutu A (>=88,31)' }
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
    _populateTeamTqmCycle('skm', {
        klaster: KLASTER_ILP[0], pj: 'PJ Survei SKM & Pengaduan',
        indikator: 'Nilai Indeks Kepuasan Masyarakat — IKM 9 Unsur (INM 6)', base: 81.2, target: 85.0, end: 88.4, unit: '', dimensi: 'Berorientasi Pasien',
        tema: 'Percepatan Waktu Layanan & Respon Pengaduan Pelanggan Prima',
        masalahList: [
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: 'Loket, Poli & Farmasi', uraian: 'Unsur Waktu Penyelesaian (U3: 80,5) & Sarpras (U9: 83,0) terendah; target lokal IKM >= 85 (Mutu A)', target: '>= 85,0', capaian: '81,2', gap: '-3,8 poin', dampak: 'Menurunkan kepuasan masyarakat terhadap kecepatan & kenyamanan layanan' },
            { sumber: 'Keluhan / Pengaduan Pelanggan', klaster: '14 Ruang Layanan', uraian: 'Keluhan lisan harian di ruang layanan belum seluruhnya masuk register aduan', target: '100%', capaian: '78,0%', gap: '-22,0%', dampak: 'Masukan perbaikan langsung dari pasien terlewat' },
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: '14 Ruang Layanan', uraian: 'QR Code survei SKM & kanal aduan belum terpasang di semua meja poli', target: '100%', capaian: '65,0%', gap: '-35,0%', dampak: 'Partisipasi responden survei harian belum optimal' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Belum ada pemantauan berkala waktu tunggu loket, poli & farmasi', w2: 'Penumpukan antrean jam puncak tidak segera diurai', w3: 'Jalur prioritas lansia/ibu hamil belum dipisahkan tegas', w4: 'Papan estimasi waktu tunggu belum tersedia', w5: 'Belum diterapkannya jalur antrean prioritas & monitoring waktu tunggu bulanan lintas loket–farmasi' },
            { kode: 'MN1', kat: 'Man', w1: 'Keluhan lisan pasien di poli sering tidak dicatat ke register', w2: 'Petugas menganggap keluhan kecil tidak perlu dilaporkan', w3: 'Pemahaman SLA grading warna (Hijau/Kuning/Merah) belum merata', w4: 'Sosialisasi SOP pengaduan belum berkala', w5: 'Belum konsistennya pencatatan keluhan lisan & penerapan SLA grading warna oleh seluruh petugas' },
            { kode: 'MR1', kat: 'Material', w1: 'QR Code SKM hanya terpasang di loket pendaftaran', w2: 'Pasien di farmasi & poli kesulitan mengisi survei digital', w3: 'Belum dicetak standing acrylic QR Code SKM untuk 14 meja layanan', w4: 'Informasi kanal WA resmi & SP4N-LAPOR kurang mencolok', w5: 'Ketiadaan standing acrylic QR Code SKM & informasi kanal pengaduan di 14 ruang layanan' },
            { kode: 'EN1', kat: 'Environment', w1: 'Kursi tunggu prioritas lansia & ibu hamil terbatas saat pagi ramai', w2: 'Sebagian lansia berdiri menunggu panggilan', w3: 'Zona tunggu prioritas belum ditandai jelas', w4: 'Penambahan kursi prioritas belum terealisasi', w5: 'Keterbatasan kursi prioritas lansia/ibu hamil & penandaan zona tunggu di area depan' }
        ],
        solusi: [
            { pilih: 'Aktivasi Antrean Prioritas Lansia/Ibu Hamil, Tambahan Petugas Jam Puncak & Monitor Waktu Tunggu', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Sosialisasi SLA Grading Warna Keluhan (Hijau/Kuning/Merah) & Wajib Catat Keluhan Lisan/WA', biaya: 0, dana: 'Terintegrasi Lokmin' },
            { pilih: 'Pengadaan 14 Standing Acrylic QR Code SKM, Kanal Pengaduan & Papan Estimasi Waktu Tunggu', biaya: 560000, dana: 'BLUD' },
            { pilih: 'Penataan Zona Tunggu & Penambahan 2 Deret Kursi Prioritas Lansia/Ibu Hamil via BLUD', biaya: 1800000, dana: 'BLUD' }
        ],
        monthlyRows: [{ id: nextUid('mv'), inmCode: 'INM6', nama: 'INM 6: Nilai Indeks Kepuasan Masyarakat (SKM 9 Unsur)', target: 85, unit: '', months: [81.2, 81.8, 82.4, 83.0, 83.8, 84.5, 85.2, 86.0, 86.8, 87.4, 88.0, 88.4] }]
    });
}

// ==========================================================================
// 4. PRESET TAB 13 (INDUK: IMPP + KUMULATIF 6 INM) & TAB 12 (AUDIT BERBASIS SOP)
// ==========================================================================

function _loadPresetIndukAndAudit() {
    var yr = state.cfg.tahun || '2027';
    var ind = state.induk;
    ind.judul = 'LAPORAN INDUK PROGRAM MUTU, KESELAMATAN PASIEN & AUDIT INTERNAL PUSKESMAS TAHUN ' + yr;
    ind.subjudul = 'Konsolidasi 12 Tim Mutu, Penetapan IMPP Kesepakatan Semua Tim & Kumulatif 6 INM Nasional';
    ind.penyusun = 'Ketua Tim Mutu & Seluruh Tim Mutu ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari');
    ind.ringkasanNarasi = '';

    // PENETAPAN IMPP KESEPAKATAN SEMUA TIM (TUGAS KETUA TIM MUTU DI LAPORAN INDUK)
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

    ind.analisisIlp = 'Konsolidasi kinerja 12 Tim Mutu (5 Tim Mutu Klaster ILP, PPI, KP, MFK, K3, ManRisk, SKM, dan Audit Internal) menunjukkan keselarasan penuh antara analisis masalah TQM, pengendalian hambatan triwulanan, dan pemenuhan laporan rutin mandatori akreditasi. Seluruh 6 INM yang tersebar pada Tim Klaster 2 (ANC 100%), Klaster 4 (TB SO 95%), Tim PPI (Kebersihan Tangan 92%, APD 100%), Tim KP (Identifikasi Pasien 100%), dan Tim SKM (IKM 88,4) mencapai target nasional, diikuti pencapaian IMPP Kelengkapan RME <= 24 Jam sebesar 97,5%.';
    ind.evaluasiTahunan = 'Evaluasi tahunan lintas 12 tim membuktikan efektivitas integrasi dua sumber masalah (temuan laporan & mandatori tim) ke dalam siklus PDCA–SDCA. Seluruh hambatan yang muncul pada TW I–II berhasil ditekan melalui RTL korektif triwulanan sehingga seluruh indikator prioritas menembus target pada TW III–IV dan dibakukan ke SK/SOP Standar Baru (SDCA).';
    ind.rekomendasiRtl = '1. Pertahankan publikasi terbuka Papan Skor Mutu bulanan untuk 6 INM, IMPP, dan capaian 5 Klaster ILP.\n2. Lanjutkan jadwal Audit Internal berbasis kepatuhan SOP terhadap seluruh indikator wajib (INM, IMPP, PPI) serta indikator ber-gap periode sebelumnya.\n3. Prioritaskan alokasi BLUD/BOK tahun berikutnya untuk kalibrasi alkes MFK, pemeliharaan sarana K3, buffer stock handrub emolien, dan penguatan infrastruktur RME.';
    ind.penutup = 'Demikian Laporan Induk Program Mutu, Keselamatan Pasien & Audit Internal ' + (state.cfg.puskesmas || 'UPTD Puskesmas Jambesari') + ' Tahun ' + yr + ' ini disusun sebagai pertanggungjawaban resmi pada Rapat Tinjauan Manajemen (RTM), pelaporan Dinas Kesehatan, dan bukti akreditasi paripurna.';
    ind.lampirans = buildTeamInstrumentLampirans('induk', yr);

    // TAB 12: TIM AUDIT INTERNAL & RTM (DITARIK OTOMATIS DARI INM, IMPP, PPI & IMPEL)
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
        { id: nextUid('rm'), ag: 'Evaluasi Penutupan Temuan Audit, Laporan Rutin 12 Tim & Pengesahan SDCA', anl: '100% temuan audit telah Closed; seluruh 6 INM & IMPP melampaui target', kep: 'Disahkan seluruh SK/SOP Standar Baru (SDCA) & dukungan anggaran BLUD tahun berikutnya', pj: 'Kepala Puskesmas & Bendahara', tgt: 'Desember ' + yr, st: 'Selesai' }
    ];

    _populateTeamTqmCycle('audit', {
        klaster: KLASTER_ILP[0], pj: 'Ketua Tim Audit Internal',
        indikator: 'Ketepatan Penyelesaian Tindak Lanjut Temuan Audit SOP <= 30 Hari', base: 78, target: 90, end: 97, unit: '%', dimensi: 'Efektif',
        tema: 'Akselerasi Audit Kepatuhan SOP Berbasis Indikator & Penutupan LKS <= 30 Hari',
        masalahList: [
            { sumber: 'Audit Internal & Tindak Lanjut RTM', klaster: 'Seluruh Tim', uraian: 'Ketepatan penyelesaian RTL temuan Audit Internal <= 30 hari baru 78% (target >= 90%)', target: '>= 90%', capaian: '78,0%', gap: '-12,0%', dampak: 'Temuan ketidaksesuaian SOP berulang pada periode audit berikutnya' },
            { sumber: 'Instrumen Mandatori Tim (ICRA/HVA/HRA/FMEA/SKM/IKP)', klaster: 'Tim Audit Internal', uraian: 'Daftar tilik audit sebelumnya masih fokus kelengkapan dokumen, belum menguji langkah kritis SOP indikator mutu', target: '100%', capaian: '75,0%', gap: '-25,0%', dampak: 'Ketidaksesuaian praktik lapangan tidak terdeteksi sejak dini' },
            { sumber: 'Audit Internal & Tindak Lanjut RTM', klaster: 'Unit Auditee', uraian: 'Sebagian auditee terlambat melampirkan bukti objektif penutupan LKS', target: '100%', capaian: '80,0%', gap: '-20,0%', dampak: 'Status LKS tertahan Open menjelang RTM' }
        ],
        branches: [
            { kode: 'MT1', kat: 'Method', w1: 'Belum ada kartu kendali & pengingat H-7 batas waktu penutupan LKS', w2: 'Verifikasi bukti RTL baru ditagih menjelang pelaksanaan RTM', w3: 'Perencanaan audit belum menarik otomatis indikator wajib & ber-gap', w4: 'Daftar tilik belum seluruhnya memecah langkah kritis SOP', w5: 'Belum diterapkannya audit berbasis langkah kritis SOP indikator mutu & pengingat H-7 status LKS' },
            { kode: 'MN1', kat: 'Man', w1: 'Auditee belum seragam memahami format bukti objektif penutupan LKS', w2: 'Sebagian unit menganggap pernyataan lisan cukup menutup temuan', w3: 'Belum ada pendampingan pengisian LKS berbasis bukti (UDNF/foto)', w4: 'Refresh auditor internal metode observasi SOP belum berkala', w5: 'Belum meratanya pemahaman auditee & auditor terkait audit prosedur SOP & bukti objektif LKS' },
            { kode: 'MR1', kat: 'Material', w1: 'Instrumen daftar tilik lama masih memakai struktur Admen/UKM/UKP', w2: 'Belum tersedia paket daftar tilik baku berbasis 12 Tim Mutu & SOP', w3: 'Lembar LKS & matriks RTM terpisah-pisah', w4: 'Arsip bukti penutupan temuan tersebar di unit', w5: 'Belum tersedianya paket instrumen daftar tilik SOP & LKS baku terintegrasi RTM' },
            { kode: 'MC1', kat: 'Machine', w1: 'Jadwal audit sering bentrok dengan jam pelayanan klinis auditor', w2: 'Pemberitahuan jadwal audit ke auditee kerap mendadak', w3: 'Belum ditetapkan SK kalender blok waktu audit H-14', w4: 'Pelacakan status Open/Closed belum terpusat', w5: 'Belum ditetapkannya SK jadwal blok waktu audit H-14 & pelacakan digital status LKS' }
        ],
        solusi: [
            { pilih: 'Perencanaan Audit Otomatis Berbasis Indikator (INM/IMPP/PPI/IMPEL) & Pengingat H-7 LKS', biaya: 0, dana: 'Swadaya' },
            { pilih: 'Pendampingan Pengisian LKS Berbasis Bukti Objektif & Refresh Metode Observasi SOP Auditor', biaya: 0, dana: 'Terintegrasi Lokmin' },
            { pilih: 'Standardisasi Paket Daftar Tilik Langkah Kritis SOP & LKS Terintegrasi RTM', biaya: 250000, dana: 'BLUD' },
            { pilih: 'Penerbitan SK Jadwal Blok Waktu Audit H-14 & Penetapan Pasangan Auditor Silang', biaya: 0, dana: 'Swadaya' }
        ],
        monthlyRows: [{ id: nextUid('mv'), nama: 'Ketepatan Penyelesaian RTL Temuan Audit <= 30 Hari', target: 90, unit: '%', months: [78, 81, 84, 86, 89, 91, 93, 94, 95, 96, 97, 98] }]
    });
}

function loadFullMutuPresets() {
    _loadPreset5Klaster();
    _loadPresetPpiKp();
    _loadPresetMfkK3MrSkm();
    _loadPresetIndukAndAudit();
}

// Muat preset penuh 13 Tab secara otomatis saat inisialisasi
loadFullMutuPresets();
