// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 7/9 JS: js/mutu-renderer-2.js
// Berisi: Renderer Dokumen Lengkap Tab 1–12 (Alur 2 Sumber Masalah -> USGF ->
//         Tema & Profil Indikator Mutu -> 5 Whys -> CARL -> 5W+2H -> Impl. ->
//         Laporan Rutin & Evaluasi TW I–IV -> Evaluasi Tahunan -> SDCA ->
//         Prototype -> Lampiran Instrumen) & Tab 13 Laporan Induk (IMPP + 6 INM)
// ==========================================================================

function renderMutuTabPreview(container, tabId) {
    var t = getTabDef(tabId), d = state.tabs[tabId], c = state.cfg, o = d.opts || {}, app = d.approvals || {};
    var isTim = (d.executionMode === 'tim'), pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var pageCount = 0, frontEntries = [], romanCounter = 1;

    var mvStat = computeMonevStats(d), sdcaCount = (d.standarBaru.rows || []).length;
    var uMeta = getUsgRankedMeta(d.usg);
    var topProbText = uMeta.topIdx >= 0 ? d.usg.rows[uMeta.topIdx].masalah : (d.perumusan.rumusanMasalah || 'Masalah Prioritas #1');
    var temaText = (d.perumusan.temaPerbaikan || '-').trim();

    if (o.showCover) {
        container.appendChild(buildCoverPage({ docKind: t.nama, judul: d.judul, subjudul: d.subjudul, penyusun: isTim && d.team.namaTim ? (d.team.namaTim + ' — ' + d.penyusun) : (d.penyusun || d.pj) }));
        pageCount++;
    }
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage({
            docKind: t.nama, judul: d.judul, pj: d.pj || t.pj, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: 'Rata-rata Tahunan: ' + mvStat.avg + ' | ' + (d.plan5w2h || []).length + ' Plan 5W+2H | ' + sdcaCount + ' SK/SOP SDCA',
            statement: 'Dokumen Program, Analisis Masalah, Laporan Rutin Bulanan/Triwulanan, hingga Evaluasi Tahunan dan Standar Baru (SDCA) ' + t.nama + ' ini disahkan sebagai pedoman dan bukti akreditasi ' + c.puskesmas + '.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });

    var blocks = [], oB1 = getSectionOrient(d, 'bab1', 'portrait');
    var pelaksanaStr = isTim ? ('Tim — ' + (d.team.namaTim || 'Tim Perbaikan Mutu')) : ('PJ — ' + (d.pj || t.pj));

    // HALAMAN 1: KOP + JUDUL + META + RINGKASAN EKSEKUTIF (MENYATU 1 HALAMAN)
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: oB1, html: buildKopHtml() });
    blocks.push({ anchorId: o.showKop ? '' : 'anchor-kop', orientation: oB1, pairPrev: !!o.showKop, html: '<div class="ka-header-title-block"><div class="ka-header-kind">' + escapeHtml(t.nama) + '</div><div class="ka-header-title">' + escapeHtml((d.judul || '').trim().toUpperCase()) + '</div>' + (d.subjudul ? '<div class="ka-header-sub">' + escapeHtml(d.subjudul) + '</div>' : '') + '</div>' });
    blocks.push({ orientation: oB1, pairPrev: true, html: '<table class="ka-meta-strip"><tr><td style="width:58%;"><strong>Pelaksana:</strong> ' + escapeHtml(pelaksanaStr) + '</td><td style="width:42%;"><strong>Tahun:</strong> ' + escapeHtml(c.tahun) + ' (Data ' + escapeHtml(c.tahunData) + ')</td></tr></table>' });
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: oB1, pairPrev: true, html: buildExecSummaryCardHtml(tabId, d.ringkasanNarasi) });

    // BAB I: PENDAHULUAN (UTUH 1 SECTION FLOW — SUB-BAB A, B, C, D TIDAK DIPISAH PAKSA)
    blocks.push({ anchorId: 'bab1', orientation: oB1, pageBreakBefore: (o.showRingkasan !== false), enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB I<br>PENDAHULUAN</div>' });
    [['b1-latar', 'A. Latar Belakang', d.pendahuluan.latarBelakang], ['b1-tujuan', 'B. Tujuan Umum dan Tujuan Khusus', d.pendahuluan.tujuan], ['b1-manfaat', 'C. Manfaat', d.pendahuluan.manfaat], ['b1-dasar', 'D. Dasar Hukum dan Regulasi', d.pendahuluan.dasarHukum]].forEach(function (sub) {
        blocks.push({ anchorId: sub[0], orientation: oB1, html: '<div class="ka-sub-header">' + sub[1] + '</div>' });
        var ps = parseRichTextToBlocks(sub[2], true, oB1);
        (ps.length ? ps : [{ orientation: oB1, html: '<p class="doc-para"><i>(Belum diisi)</i></p>' }]).forEach(function (b) { blocks.push(b); });
    });
    if (isTim) {
        blocks.push({ anchorId: 'b1-team', orientation: oB1, html: '<div class="ka-sub-header">E. Susunan Tim Perbaikan (' + escapeHtml(d.team.namaTim || 'Tim Mutu') + ')</div>' });
        blocks.push({ isTable: true, orientation: oB1, tableClass: 'dense-table', tableTitle: 'Tabel 1.1 Susunan Anggota Tim Perbaikan', cols: ['No', 'Nama Anggota Tim', 'Peran dalam Tim', 'Voting NGT'], rows: (d.team.members || []).length ? d.team.members.map(function (m, i) { return [{ text: String(i + 1), className: 'center-cell' }, m.nama || '-', m.jabatan || '-', { text: m.ikutVoting !== false ? 'Ya' : 'Tidak', className: 'center-cell' }]; }) : _emptyTableRow(4) });
    }

    // BAB II: 2 SUMBER MASALAH (MANDATORI TIM + TEMUAN LAPORAN) -> PRIORITAS USGF
    var oB2 = getSectionOrient(d, 'bab2', 'portrait'), jB2 = isSectionJoined(d, 'bab2'), b2Ltr = 65;
    blocks.push({ anchorId: 'bab2', orientation: oB2, pageBreakBefore: !jB2, joinPrev: jB2, exitFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB II<br>SUMBER MASALAH (MANDATORI &amp; LAPORAN) &amp; PRIORITAS MASALAH</div>' });
    (t.mandSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey];
        if (!sc) return;
        appendSchemaTableBlocks(blocks, d, secKey, d.specs[secKey] || [], {
            key: 'sec_' + secKey, babKey: 'bab2', anc: 'sec-' + secKey,
            subHeader: String.fromCharCode(b2Ltr++) + '. ' + escapeHtml(sc.title),
            tableTitle: 'Tabel 2.' + (idx + 1) + ' ' + sc.title,
            withAutoChart: true
        });
    });

    var oPot = getSubOrient(d, 'tqm_pot', 'bab2', 'portrait');
    blocks.push({ anchorId: 'tqm-pot', orientation: oPot, joinPrev: isSectionJoined(d, 'tqm_pot'), html: '<div class="ka-sub-header">' + String.fromCharCode(b2Ltr++) + '. Daftar Masalah Potensial (Laporan &amp; Mandatori Tim)</div>' });
    blocks.push({ isTable: true, orientation: oPot, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Daftar Masalah Potensial Tahun ' + c.tahunData, cols: ['No', 'Sumber Data', 'Klaster/Unit', 'Uraian Masalah Potensial', 'Target', 'Capaian', 'Gap', 'Identifikasi'], rows: (d.potensial || []).length ? d.potensial.map(function (p, i) { return { anchorId: 'tqm-pot-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, p.sumber || '-', p.klaster || '-', p.uraian || '-', { text: p.target || '-', className: 'center-cell' }, { text: p.capaian || '-', className: 'center-cell' }, { text: p.gap || '-', className: 'center-cell' }, { text: p.masukIdentifikasi ? 'Ya' : 'Dipantau', className: 'center-cell' }] }; }) : _emptyTableRow(8) });

    var oId = getSubOrient(d, 'tqm_ident', 'bab2', 'portrait');
    blocks.push({ anchorId: 'tqm-ident', orientation: oId, joinPrev: isSectionJoined(d, 'tqm_ident'), html: '<div class="ka-sub-header">' + String.fromCharCode(b2Ltr++) + '. Identifikasi Masalah dan Analisis Dampak</div>' });
    blocks.push({ isTable: true, orientation: oId, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Identifikasi Masalah Terpilih', cols: ['No', 'Sumber', 'Klaster/Unit', 'Pernyataan Masalah', 'Target', 'Capaian', 'Gap', 'Dampak'], rows: (d.identifikasi || []).length ? d.identifikasi.map(function (im, i) { return { anchorId: 'tqm-ident-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, im.sumber || '-', im.klaster || '-', im.masalah || '-', { text: im.target || '-', className: 'center-cell' }, { text: im.capaian || '-', className: 'center-cell' }, { text: im.gap || '-', className: 'center-cell' }, im.dampak || '-'] }; }) : _emptyTableRow(8) });

    var oUsg = getSubOrient(d, 'tqm_usg', 'bab2', 'portrait'), isUsgf = (d.usg.method === 'usgf');
    var usgCols = isUsgf ? ['No', 'Unit', 'Uraian Masalah', 'U', 'S', 'G', 'F', 'Skor', 'Rank', 'Justifikasi'] : ['No', 'Unit', 'Uraian Masalah', 'U', 'S', 'G', 'Skor', 'Rank', 'Justifikasi'];
    blocks.push({ anchorId: 'tqm-usg', orientation: oUsg, joinPrev: isSectionJoined(d, 'tqm_usg'), html: '<div class="ka-sub-header">' + String.fromCharCode(b2Ltr++) + '. Penetapan Prioritas Masalah (' + (isUsgf ? 'USGF' : 'USG') + ')</div>' });
    blocks.push({
        isTable: true, orientation: oUsg, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Matriks Prioritas Masalah (' + (isUsgf ? 'USGF' : 'USG') + ')', cols: usgCols,
        rows: (d.usg.rows || []).length ? d.usg.rows.map(function (r, i) {
            var rk = uMeta.rankByIdx[i], cs = [{ text: String(i + 1), className: 'center-cell' }, r.klaster || '-', r.masalah || '-', { text: String(clampScore(r.u)), className: 'center-cell' }, { text: String(clampScore(r.s)), className: 'center-cell' }, { text: String(clampScore(r.g)), className: 'center-cell' }];
            if (isUsgf) cs.push({ text: String(clampScore(r.f)), className: 'center-cell' });
            cs.push({ text: String(uMeta.scoreByIdx[i]), className: 'center-cell' }, { text: '#' + rk, className: 'center-cell' }, r.keterangan || '-');
            return { anchorId: 'tqm-usg-' + i, rowClass: rk === 1 ? 'rank-1-row' : '', cells: cs };
        }) : _emptyTableRow(usgCols.length)
    });
    blocks.push({ orientation: oUsg, html: buildGenericParetoSvgHtml((d.usg.rows || []).map(function (r, i) { return { lbl: r.masalah || '-', val: uMeta.scoreByIdx[i] || 0 }; }), 'PARETO PRIORITAS MASALAH (' + (isUsgf ? 'USGF' : 'USG') + ')', 'Penetapan Masalah Prioritas #1 sebagai Dasar Kelahiran Tema & Indikator Mutu', '') });

    // BAB III: TEMA -> PROFIL INDIKATOR MUTU (LAHIR DARI PRIORITAS #1) -> PQCDSME -> TIME LINE -> 5 WHYS -> NGT -> VERIFIKASI
    var oRum = getSubOrient(d, 'tqm_rumusan', 'bab3', 'portrait'), jB3 = isSectionJoined(d, 'bab3'), b3Ltr = 65;
    blocks.push({ anchorId: 'bab3', orientation: oRum, pageBreakBefore: !jB3, joinPrev: jB3, html: '<div class="ka-sec-header is-bab-style">BAB III<br>PENETAPAN TEMA, PROFIL INDIKATOR MUTU &amp; AKAR PENYEBAB</div>' });
    blocks.push({ anchorId: 'tqm-rumusan', orientation: oRum, joinPrev: isSectionJoined(d, 'tqm_rumusan'), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Perumusan Masalah (#1), Tema &amp; Judul Proyek</div>' });
    blocks.push({ orientation: oRum, pairPrev: true, html: '<div class="tqm-highlight-box"><div class="tqm-highlight-title">1. Rumusan Masalah Prioritas (4W + 1H)</div><div class="tqm-highlight-body">' + escapeHtml(d.perumusan.rumusanMasalah || '-') + '</div><div class="tqm-highlight-title" style="margin-top:2mm;">2. Tema &amp; Judul Proyek Perbaikan</div><div class="tqm-highlight-body"><strong>Tema:</strong> ' + escapeHtml(temaText) + '\n<strong>Judul Proyek:</strong> ' + escapeHtml(d.perumusan.judulPerbaikan || '-') + '</div></div>' });

    // PROFIL INDIKATOR MUTU DITETAPKAN SETELAH TEMA PRIORITAS
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.profilIndikator || [], {
        key: 'profil_mutu', babKey: 'bab3', anc: 'profil-mutu',
        subHeader: String.fromCharCode(b3Ltr++) + '. Penetapan Profil Indikator Mutu (Sebagai Alat Ukur Tema Prioritas)',
        tableTitle: 'Tabel 3.1 Profil Indikator Mutu Ditetapkan Berdasarkan Masalah Prioritas #1'
    });

    if (d.pqcdsme && d.pqcdsme.show !== false) {
        var oPq = getSubOrient(d, 'tqm_pqcdsme', 'bab3', 'portrait');
        blocks.push({ anchorId: 'tqm-pqcdsme', orientation: oPq, joinPrev: isSectionJoined(d, 'tqm_pqcdsme'), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Analisis 7 Unsur PQCDSME</div>' });
        blocks.push({ isTable: true, orientation: oPq, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Keterkaitan Tema Perbaikan terhadap 7 Unsur PQCDSME', cols: ['Kode', 'Unsur PQCDSME', 'Relevansi', 'Kondisi Saat Ini', 'Target Kontribusi Tema'], rows: PQCDSME_DEFS.map(function (def, idx) { var it = (d.pqcdsme.items || [])[idx] || {}; return { rowClass: it.relevansi === 'Fokus Utama' ? 'pq-utama-row' : '', cells: [{ text: def.kode, className: 'center-cell', style: 'font-weight:bold;' }, def.nama, { text: it.relevansi || '-', className: 'center-cell' }, it.kondisiSaatIni || '-', it.targetKontribusi || '-'] }; }) });
    }

    if (d.timeline && d.timeline.showPlan !== false) {
        var oTlp = getSubOrient(d, 'tqm_tl_plan', 'bab3', 'landscape');
        blocks.push({ anchorId: 'tqm-tl-plan', orientation: oTlp, joinPrev: isSectionJoined(d, 'tqm_tl_plan'), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Time Line Rencana Penyelesaian Perbaikan (Bab I–VIII)</div>' });
        buildTimelineDocBlocks(d.timeline, 'plan', oTlp, 'Tabel Time Line Rencana Penyelesaian Tahun ' + c.tahun, '').forEach(function (b, idx) { if (idx === 0) b.pairPrev = true; blocks.push(b); });
    }

    if (app.tema !== false) {
        var indNm = (d.profilIndikator && d.profilIndikator[0]) ? d.profilIndikator[0].judul : (d.initialGoal.labelIndikator || '-');
        blocks.push({ anchorId: 'tqm-app-tema', orientation: 'portrait', html: buildMgmtApprovalBoxHtml('PENETAPAN TEMA, PROFIL INDIKATOR MUTU & TIME LINE', 'Manajemen telah menelaah masalah prioritas #1 (' + topProbText + '), Profil Indikator Mutu (' + indNm + '), kajian PQCDSME, serta Time Line rencana.', pimpTitle + ' setuju Tema "' + temaText + '" dan Profil Indikator Mutu tersebut ditetapkan untuk diselesaikan.', d.pj, d.tanggal) });
    }

    var oAk = getSubOrient(d, 'tqm_akar', 'bab3', 'landscape'), akM = d.akar.method || 'fishbone';
    var akLbl = akM === 'tree' ? 'Pohon Masalah (Menyatu 5 Whys)' : (akM === 'rca' ? 'RCA (Menyatu 5 Whys)' : 'Fishbone 5M+1E (Menyatu 5 Whys)');
    blocks.push({ anchorId: 'tqm-akar', orientation: oAk, joinPrev: isSectionJoined(d, 'tqm_akar'), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Analisis Akar Penyebab (' + akLbl + ')</div>' });
    blocks.push({ orientation: oAk, pairPrev: true, html: akM === 'fishbone' ? buildFishbone5WhySvgHtml(d.akar.head, d.akar.branches) : buildTreeOrRcaDiagramHtml(d.akar) });
    blocks.push({ isTable: true, orientation: oAk, tableClass: 'dense-table', tableTitle: 'Tabel Pendalaman Akar Penyebab (5 Whys)', cols: ['Kode', 'Faktor', 'Why 1 (Duri Besar)', 'Why 2', 'Why 3', 'Why 4', 'Why 5', 'Duri Terkecil (Akar Diduga Dominan)'], rows: (d.akar.branches || []).length ? d.akar.branches.map(function (br, i) { var dp = getBranchDeepestWhy(br); return { anchorId: 'tqm-akar-' + i, cells: [{ text: br.kode || ('A' + (i + 1)), className: 'center-cell', style: 'font-weight:bold;' }, akM === 'fishbone' ? (br.kategori || '-') : (br.faktor || br.kategori || '-'), br.w1 || '-', br.w2 || '-', br.w3 || '-', br.w4 || '-', br.w5 || '-', { text: '[W' + (dp.level || 1) + '] ' + (dp.text || '-'), style: 'font-weight:bold;background:#f3f4f6;' }] }; }) : _emptyTableRow(8) });

    if (isTim && d.ngt && d.ngt.enabled) {
        var oNgt = getSubOrient(d, 'tqm_ngt', 'bab3', 'portrait'), nMeta = computeNgtRanking(d.ngt, d.team);
        blocks.push({ anchorId: 'tqm-ngt', orientation: oNgt, joinPrev: isSectionJoined(d, 'tqm_ngt'), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Penyaringan Akar Dominan — Voting NGT Tim</div>' });
        blocks.push({ isTable: true, orientation: oNgt, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Hasil Voting NGT Anggota Tim', cols: ['Kode', 'Akar Diduga Dominan'].concat(nMeta.voters.map(function (v) { return v.nama; })).concat(['Total', 'Rank', 'Keputusan']), rows: (d.ngt.rows || []).map(function (r, idx) { var win = !!nMeta.selectedByIdx[idx]; return { rowClass: win ? 'ngt-winner-row' : '', cells: [{ text: r.kode, className: 'center-cell' }, r.penyebab || '-'].concat(nMeta.voters.map(function (v) { return { text: String((r.scores && r.scores[v.id]) || 0), className: 'center-cell' }; })).concat([{ text: String(nMeta.totalByIdx[idx] || 0), className: 'center-cell' }, { text: '#' + (nMeta.rankByIdx[idx] || '-'), className: 'center-cell' }, { text: win ? 'TERPILIH' : 'Tidak', className: 'center-cell' }]) }; }) });
    }

    var oVf = getSubOrient(d, 'tqm_verif', 'bab3', 'portrait'), pd = getDominanProporsiData(d.verifikasi.rows), pctMap = {};
    pd.slices.forEach(function (s) { pctMap[s.id] = s.pct; });
    blocks.push({ anchorId: 'tqm-verif', orientation: oVf, joinPrev: isSectionJoined(d, 'tqm_verif'), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Verifikasi Akar Dominan &amp; Pie Chart (100%)</div>' });
    blocks.push({ isTable: true, orientation: oVf, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Verifikasi Akar Penyebab Dominan', cols: ['Kode', 'Faktor', 'Akar Penyebab Diduga Dominan', 'Hasil Uji', 'Fakta Lapangan / Gap', 'Status', 'Proporsi'], rows: (d.verifikasi.rows || []).length ? d.verifikasi.rows.map(function (r, i) { return { anchorId: 'tqm-verif-' + i, rowClass: r.terbuktiDominan ? 'rank-1-row' : '', cells: [{ text: r.kode || '-', className: 'center-cell' }, r.kategori || '-', r.penyebabDiduga || '-', { text: r.kesimpulan || '-', className: 'center-cell' }, r.faktaGap || '-', { text: r.terbuktiDominan ? 'DOMINAN' : 'Bukan', className: 'center-cell' }, { text: r.terbuktiDominan ? (formatNumberID(pctMap[r.id] || 0) + '%') : '-', className: 'center-cell' }] }; }) : _emptyTableRow(7) });
    blocks.push({ anchorId: 'tqm-pie', orientation: oVf, html: buildDominanPieChartSvgHtml(d.verifikasi.rows) });

    if (app.akar !== false) {
        var domFull = pd.slices.map(function (s) { return s.penyebab + ' (' + s.kode + ': ' + formatNumberID(s.pct) + '%)'; }).join('; ') || '-';
        blocks.push({ anchorId: 'tqm-app-akar', orientation: 'portrait', html: buildMgmtApprovalBoxHtml('PENETAPAN AKAR PENYEBAB DOMINAN', 'Manajemen menyetujui hasil penelusuran 5 Whys, verifikasi lapangan/korelasi & Pie Chart (100%).', pimpTitle + ' menyetujui ' + pd.slices.length + ' Akar Penyebab Dominan: ' + domFull + '.', d.pj, d.tanggal) });
    }

    // BAB IV: SOLUSI CARL, 5W+2H & INITIAL GOAL (PASANGAN WAJIB 1 HALAMAN #1)
    var oSol = getSubOrient(d, 'tqm_sol', 'bab4', 'portrait'), o5w = getSubOrient(d, 'tqm_5w2h', 'bab4', 'landscape'), oGl = getSubOrient(d, 'tqm_goal', 'bab4', 'portrait');
    var carlMeta = getCarlRankedMeta(d.solusi), jB4 = isSectionJoined(d, 'bab4');
    blocks.push({ anchorId: 'bab4', orientation: oSol, pageBreakBefore: !jB4, joinPrev: jB4, html: '<div class="ka-sec-header is-bab-style">BAB IV<br>PEMILIHAN SOLUSI, RENCANA 5W+2H &amp; INITIAL GOAL</div>' });
    blocks.push({ anchorId: 'tqm-sol', orientation: oSol, joinPrev: isSectionJoined(d, 'tqm_sol'), html: '<div class="ka-sub-header">A. Evaluasi Alternatif Solusi (&ge;2 Pilihan/Akar Dominan — CARL)</div>' });
    blocks.push({ isTable: true, orientation: oSol, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Seleksi Alternatif Solusi Metode CARL', cols: ['No', 'Akar Penyebab Dominan', 'Alternatif Solusi', 'C', 'A', 'R', 'L', 'Skor', 'Rank', 'Keputusan', 'Alasan'], rows: (d.solusi || []).length ? d.solusi.map(function (s, i) { return { anchorId: 'tqm-sol-' + i, rowClass: s.terpilih ? 'rank-1-row' : '', cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, s.kodeAkar, s.akarRef), s.alternatif || '-', { text: String(clampScore(s.c)), className: 'center-cell' }, { text: String(clampScore(s.a)), className: 'center-cell' }, { text: String(clampScore(s.r)), className: 'center-cell' }, { text: String(clampScore(s.l)), className: 'center-cell' }, { text: String(carlMeta.scoreByIdx[i]), className: 'center-cell' }, { text: '#' + carlMeta.rankByIdx[i], className: 'center-cell' }, { text: s.terpilih ? 'TERPILIH' : 'Pembanding', className: 'center-cell' }, s.alasan || '-'] }; }) : _emptyTableRow(11) });

    blocks.push({ anchorId: 'tqm-5w2h', orientation: o5w, joinPrev: isSectionJoined(d, 'tqm_5w2h'), html: '<div class="ka-sub-header">B. Rencana Perbaikan 5W + 2H &amp; Intermediate Target</div>' });
    blocks.push({ isTable: true, orientation: o5w, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Perencanaan Perbaikan 5W + 2H & Intermediate Target', cols: ['No', 'Akar Penyebab Dominan', 'What (Tindakan Perbaikan)', 'Why (Duri Besar)', 'Who', 'When', 'Where', 'How', 'How Much (Biaya & Intermediate Target)'], rows: (d.plan5w2h || []).length ? d.plan5w2h.map(function (p, i) { var hm = 'Biaya: ' + (p.howMuch || formatRupiah(p.estimasiBiaya || 0)) + '\nIntermediate Target: ' + (p.intermediateTarget || '-') + ' (' + formatNumberID(p.interSebelum) + (p.interSatuan || '%') + ' → ' + formatNumberID(p.interTarget) + (p.interSatuan || '%') + ')'; return { anchorId: 'tqm-5w2h-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, p.kodeAkar, p.akarRef), p.what || '-', p.why || '-', p.who || '-', p.when || '-', p.where || '-', p.how || '-', hm] }; }) : _emptyTableRow(9) });

    var ig = d.initialGoal || { smart: {} };
    var smartTbl = '<table class="doc-content-table ka-summary-table dense-table"><thead><tr><th style="width:40mm;">Kriteria SMART</th><th>Uraian Target Initial Goal</th></tr></thead><tbody>' +
        [['S — Specific', ig.smart && ig.smart.s], ['M — Measurable', ig.smart && ig.smart.m], ['A — Achievable', ig.smart && ig.smart.a], ['R — Relevant', ig.smart && ig.smart.r], ['T — Time-bound', ig.smart && ig.smart.t]].map(function (x) { return '<tr><td class="ka-sum-aspect">' + x[0] + '</td><td>' + escapeHtml(x[1] || '-') + '</td></tr>'; }).join('') +
        '<tr class="rank-1-row"><td class="ka-sum-aspect">Pernyataan Initial Goal</td><td>' + escapeHtml(ig.smartNarasi || '-') + '</td></tr></tbody></table>';
    blocks.push({ anchorId: 'tqm-goal', orientation: oGl, joinPrev: isSectionJoined(d, 'tqm_goal'), html: '<div class="ka-sub-header">C. Penetapan Initial Goal (SMART) &amp; Grafik Komparasi</div>' });
    blocks.push({ orientation: oGl, pairPrev: true, html: '<div class="paired-block">' + smartTbl + buildInitialGoalBarChartSvgHtml(ig) + '</div>' });

    if (app.planning !== false) {
        blocks.push({ anchorId: 'tqm-app-plan', orientation: 'portrait', html: buildMgmtApprovalBoxHtml('PERENCANAAN 5W+2H & INITIAL GOAL', 'Manajemen menyetujui rencana perbaikan 5W+2H, Intermediate Target & Initial Goal (' + formatNumberID(ig.baselineNum) + (ig.unit || '') + ' → ' + formatNumberID(ig.targetNum) + (ig.unit || '') + ').', pimpTitle + ' menyetujui Rencana Perbaikan 5W+2H untuk segera diimplementasikan pada ' + t.nama + '.', d.pj, d.tanggal) });
    }

    // BAB V: IMPLEMENTASI PERBAIKAN
    var oB5 = getSectionOrient(d, 'bab5', 'portrait'), jB5 = isSectionJoined(d, 'bab5');
    var totBiaya = (d.implementasi.rows || []).reduce(function (a, r) { return a + (parseFloat(r.realisasiBiaya) || 0); }, 0);
    blocks.push({ anchorId: 'bab5', orientation: oB5, pageBreakBefore: !jB5, joinPrev: jB5, html: '<div class="ka-sec-header is-bab-style">BAB V<br>IMPLEMENTASI PERBAIKAN &amp; MITIGASI</div>' });
    var impRows = (d.implementasi.rows || []).map(function (r, i) { return { anchorId: 'impl-row-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, r.kodeAkar, r.akarRef), r.what || '-', (r.when || '-') + '\n' + (r.where || '-'), (r.who || '-') + '\n(' + (r.frekuensi || '-') + ')', { text: formatRupiah(r.realisasiBiaya || 0), className: 'num-cell' }, (r.hasilPelaksanaan || '-') + (r.capaianUraian ? '\nCapaian: ' + r.capaianUraian : '')] }; });
    if (impRows.length) impRows.push({ rowClass: 'total-row', cells: [{ text: 'TOTAL REALISASI BIAYA', colSpan: 5, style: 'text-align:right;' }, { text: formatRupiah(totBiaya), className: 'num-cell' }, { text: '' }] });
    blocks.push({ isTable: true, orientation: oB5, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Laporan Pelaksanaan Implementasi (Do)', cols: ['No', 'Akar Penyebab Dominan', 'Kegiatan (What)', 'Waktu & Lokasi', 'PJ & Frek.', 'Biaya', 'Hasil & Capaian'], rows: impRows.length ? impRows : _emptyTableRow(7) });

    // BAB VI: MONITORING BULANAN, LAPORAN RUTIN MANDATORI, EVALUASI TW I–IV & (CHART + RTL 1 HAL.)
    var oMvM = getSubOrient(d, 'monev_monthly', 'bab6', 'landscape'), oMvTw = getSubOrient(d, 'monev_tw', 'bab6', 'portrait'), oMvCh = getSubOrient(d, 'monev_chart', 'bab6', 'portrait');
    var jB6 = isSectionJoined(d, 'bab6'), b6Ltr = 65;
    blocks.push({ anchorId: 'bab6', orientation: oMvM, pageBreakBefore: !jB6, joinPrev: jB6, html: '<div class="ka-sec-header is-bab-style">BAB VI<br>MONITORING BULANAN, LAPORAN RUTIN &amp; EVALUASI TRIWULANAN</div>' });
    blocks.push({ anchorId: 'monev-monthly', orientation: oMvM, joinPrev: isSectionJoined(d, 'monev_monthly'), html: '<div class="ka-sub-header">' + String.fromCharCode(b6Ltr++) + '. Rekapitulasi Capaian Indikator Bulanan (Jan–Des) &amp; Triwulan I–IV</div>' });
    blocks.push({
        isTable: true, orientation: oMvM, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Capaian Indikator Bulanan & Rata-Rata Triwulanan Tahun ' + c.tahun,
        cols: ['No', 'Indikator Mutu', 'Tgt'].concat(MONTH_SHORT).concat(['TW I', 'TW II', 'TW III', 'TW IV', 'Thn']),
        rows: (d.monitoring.monthlyRows || []).length ? d.monitoring.monthlyRows.map(function (r, i) {
            var tw = calcMonevTriwulan(r);
            return { anchorId: 'monev-row-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, r.nama || '-', { text: fmtOptVal(r.target), className: 'center-cell' }].concat((r.months || new Array(12).fill('')).map(function (v) { return { text: v === '' ? '-' : formatNumberID(v), className: 'center-cell' }; })).concat([tw.tw1, tw.tw2, tw.tw3, tw.tw4, tw.thn].map(function (v, ti) { return { text: fmtOptVal(v), className: 'center-cell', style: ti === 4 ? 'font-weight:bold;background:#eff6ff;' : 'font-weight:bold;' }; })) };
        }) : _emptyTableRow(20)
    });

    // LAPORAN RUTIN MANDATORI MELEKAT PADA TIM
    (t.rutinSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey];
        if (!sc) return;
        appendSchemaTableBlocks(blocks, d, secKey, (d.rutin && d.rutin[secKey]) || [], {
            key: 'rutin_' + secKey, babKey: 'bab6', anc: 'rutin-' + secKey,
            subHeader: String.fromCharCode(b6Ltr++) + '. ' + escapeHtml(sc.title),
            tableTitle: 'Tabel 6.' + (idx + 2) + ' ' + sc.title
        });
    });

    // EVALUASI & PENGENDALIAN HAMBATAN PER TRIWULAN (TW I – TW IV)
    var r0 = (d.monitoring.monthlyRows || [])[0], tw0 = r0 ? calcMonevTriwulan(r0) : {}, twKs = ['tw1', 'tw2', 'tw3', 'tw4'];
    var twList = (d.monitoring.triwulanEval && d.monitoring.triwulanEval.length) ? d.monitoring.triwulanEval : createDefaultTriwulanEval();
    blocks.push({ anchorId: 'monev-tw', orientation: oMvTw, joinPrev: isSectionJoined(d, 'monev_tw'), html: '<div class="ka-sub-header">' + String.fromCharCode(b6Ltr++) + '. Kesimpulan Hasil Monitoring, Ketepatan &amp; Pengendalian Hambatan Per Triwulan (TW I–IV)</div>' });
    blocks.push({
        isTable: true, orientation: oMvTw, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Evaluasi Ketepatan Pelaksanaan, Hambatan & Cara Mengatasi Hambatan Per Triwulan',
        cols: ['Triwulan & Capaian', 'Ketepatan (Waktu / Metode / Sasaran / Tempat)', 'Kesimpulan Hasil Monitoring Triwulan', 'Hambatan / Halangan Lapangan', 'Cara Mengatasi Hambatan (RTL Progresif)'],
        rows: twList.map(function (ev, i) {
            var capTxt = ev.periode + '\nRata-rata: ' + fmtOptVal(tw0[twKs[i]]) + (r0 && r0.unit ? r0.unit : '') + (r0 ? (' (Tgt: ' + fmtOptVal(r0.target) + (r0.unit || '') + ')') : '');
            var ketepatan = 'Waktu: ' + (ev.tepatWaktu ? 'Tepat' : 'Tidak') + '\nMetode: ' + (ev.tepatMetode ? 'Tepat' : 'Tidak') + '\nSasaran: ' + (ev.tepatSasaran ? 'Tepat' : 'Tidak') + '\nTempat: ' + (ev.tepatTempat ? 'Tepat' : 'Tidak');
            return { anchorId: 'monev-tw-' + i, cells: [{ text: capTxt, style: 'font-weight:bold;' }, ketepatan, ev.kesimpulan || '-', ev.hambatan || '-', ev.caraMengatasi || '-'] };
        })
    });

    // PASANGAN WAJIB 1 HALAMAN #2: RUN/CONTROL CHART + KESIMPULAN & RTL MONEV
    var rtlBox = '<div class="tqm-highlight-box" data-anchor="monev-rtl" style="margin-top:1.5mm;margin-bottom:0;"><div class="tqm-highlight-title">Kesimpulan Agregat Monitoring</div><div class="tqm-highlight-body">' + escapeHtml(d.monitoring.kesimpulan || '-') + '</div><div class="tqm-highlight-title" style="margin-top:1.8mm;">RTL Pengendalian Lintas Triwulan</div><div class="tqm-highlight-body">' + escapeHtml(d.monitoring.rtl || '-') + '</div></div>';
    blocks.push({ anchorId: 'monev-chart', orientation: oMvCh, joinPrev: isSectionJoined(d, 'monev_chart'), html: '<div class="ka-sub-header">' + String.fromCharCode(b6Ltr++) + '. Grafik Tren Monitoring (' + (d.monitoring.chartType === 'run' ? 'Run Chart' : 'Control Chart') + '), Kesimpulan &amp; RTL</div>' });
    blocks.push({ orientation: oMvCh, pairPrev: true, html: '<div class="paired-block">' + (d.monitoring.showChart !== false ? buildMonitoringChartSvgHtml(d.monitoring) : '') + rtlBox + '</div>' });

    // BAB VII: EVALUASI TAHUNAN (INTERMEDIATE PARETO + [EVALUASI INITIAL GOAL & DAMPAK = 1 HALAMAN])
    var oEvI = getSubOrient(d, 'eval_inter', 'bab7', 'portrait'), oEvG = getSubOrient(d, 'eval_goal', 'bab7', 'portrait');
    var ev = d.evaluasi, eg = ev.initialGoal || {}, jB7 = isSectionJoined(d, 'bab7');
    blocks.push({ anchorId: 'bab7', orientation: oEvI, pageBreakBefore: !jB7, joinPrev: jB7, html: '<div class="ka-sec-header is-bab-style">BAB VII<br>EVALUASI KEGIATAN TAHUNAN</div>' });
    blocks.push({ anchorId: 'eval-inter', orientation: oEvI, joinPrev: isSectionJoined(d, 'eval_inter'), html: '<div class="ka-sub-header">A. Evaluasi Pencapaian Intermediate Target (Pareto)</div>' });
    blocks.push({ isTable: true, orientation: oEvI, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Evaluasi Ketercapaian Intermediate Target per Akar Penyebab Dominan', cols: ['No', 'Akar Penyebab Dominan', 'Intermediate Target', 'Sebelum', 'Target', 'Sesudah', 'Selisih', 'Status'], rows: (ev.intermediate || []).length ? ev.intermediate.map(function (r, i) { var df = (parseFloat(r.sesudah) || 0) - (parseFloat(r.sebelum) || 0), sat = r.satuan || '%'; return { anchorId: 'eval-inter-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, r.kodeAkar, r.akarRef), r.namaAkar || '-', { text: formatNumberID(r.sebelum) + sat, className: 'center-cell' }, { text: formatNumberID(r.target) + sat, className: 'center-cell' }, { text: formatNumberID(r.sesudah) + sat, className: 'center-cell', style: 'font-weight:bold;' }, { text: (df >= 0 ? '+' : '') + formatNumberID(df) + sat, className: 'center-cell' }, { text: r.tercapai ? 'TERCAPAI' : 'BELUM', className: r.tercapai ? 'band-low' : 'band-ext' }] }; }) : _emptyTableRow(8) });
    blocks.push({ orientation: oEvI, html: buildParetoIntermediateSvgHtml(ev.intermediate) });

    // PASANGAN WAJIB 1 HALAMAN #3: DIAGRAM EVALUASI INITIAL GOAL + KESIMPULAN & DAMPAK
    var dampakTbl = '<div class="tqm-highlight-box" style="margin:1.4mm 0;"><div class="tqm-highlight-title">Kesimpulan Evaluasi Tahunan</div><div class="tqm-highlight-body"><strong>Status:</strong> ' + (ev.statusBerhasil !== false ? 'BERHASIL (Lanjut SDCA)' : 'BELUM TERATASI (PDSA Ulang)') + ' — ' + escapeHtml(ev.kesimpulan || '-') + '</div></div>' +
        '<table class="doc-content-table ka-summary-table dense-table" style="margin-bottom:0;"><thead><tr><th style="width:34mm;">Aspek Dampak</th><th>Uraian Dampak</th><th>Peluang / Mitigasi</th></tr></thead><tbody>' +
        '<tr><td class="ka-sum-aspect">Dampak Positif</td><td>' + escapeHtml(ev.dampakPositif || '-') + '</td><td>' + escapeHtml(ev.peluangPengembangan || '-') + '</td></tr>' +
        '<tr><td class="ka-sum-aspect">Dampak Negatif</td><td>' + escapeHtml(ev.dampakNegatif || '-') + '</td><td>' + escapeHtml(ev.upayaMitigasi || '-') + '</td></tr></tbody></table>';
    blocks.push({ anchorId: 'eval-goal', orientation: oEvG, joinPrev: isSectionJoined(d, 'eval_goal'), html: '<div class="ka-sub-header">B. Evaluasi Initial Goal, Kesimpulan &amp; Analisis Dampak</div>' });
    blocks.push({ orientation: oEvG, pairPrev: true, html: '<div class="paired-block">' + buildParetoInitialGoalSvgHtml(eg) + dampakTbl + '</div>' });

    if (app.evaluasi !== false) {
        var evVerd = ev.statusBerhasil !== false ? (pimpTitle + ' setuju bahwa Perbaikan pada ' + t.nama + ' Dinyatakan Berhasil.') : (pimpTitle + ' menyetujui siklus PDSA ulang / perpanjangan waktu perbaikan.');
        blocks.push({ anchorId: 'eval-app', orientation: 'portrait', html: buildMgmtApprovalBoxHtml('EVALUASI KEGIATAN TAHUNAN', 'Berdasarkan capaian Intermediate Target, Initial Goal & analisis dampak, manajemen menetapkan:', evVerd, d.pj, d.tanggal) });
    }

    // BAB VIII: STANDAR BARU (SDCA) & PROTOTYPE
    var oB8 = getSectionOrient(d, 'bab8', 'portrait'), jB8 = isSectionJoined(d, 'bab8');
    blocks.push({ anchorId: 'bab8', orientation: oB8, pageBreakBefore: !jB8, joinPrev: jB8, html: '<div class="ka-sec-header is-bab-style">BAB VIII<br>PENETAPAN STANDAR BARU (SIKLUS SDCA)</div>' });
    blocks.push({ orientation: oB8, pairPrev: true, html: '<div class="sdca-statement-box"><div class="sdca-statement-head">PERNYATAAN PENETAPAN STANDAR BARU (SDCA)</div><div class="tqm-highlight-body">' + escapeHtml(d.standarBaru.pernyataan || '-') + '</div></div>' });
    blocks.push({ isTable: true, orientation: oB8, tableClass: 'dense-table', tableTitle: 'Tabel Daftar Penetapan Standar Baru (SK / SOP Baru atau Revisi SOP)', cols: ['No', 'Akar Penyebab Dominan', 'Rencana Berhasil', 'Jenis', 'Judul SK / SOP Baru', 'Ketentuan Standar', 'PJ & Monev', 'Status'], rows: (d.standarBaru.rows || []).length ? d.standarBaru.rows.map(function (r, i) { return { anchorId: 'sdca-row-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, r.kodeAkar, r.akarRef), r.rencanaBerhasil || '-', { text: r.jenisDokumen || '-', className: 'center-cell' }, { text: r.namaDokumen || '-', style: 'font-weight:bold;' }, r.ringkasanStandar || '-', (r.pj || '-') + '\n(' + (r.jadwalMonevSdca || '-') + ')', { text: r.status || '-', className: 'center-cell' }] }; }) : _emptyTableRow(8) });

    if (app.sdca !== false) {
        blocks.push({ anchorId: 'sdca-app', orientation: 'portrait', html: buildMgmtApprovalBoxHtml('PENETAPAN STANDAR BARU (SDCA)', 'Seluruh ' + sdcaCount + ' rencana perbaikan berhasil telah dibakukan menjadi dokumen SK/SOP.', pimpTitle + ' menetapkan seluruh Standar Baru (SDCA) berlaku efektif di ' + c.puskesmas + '.', d.pj, d.tanggal) });
    }
    if (d.prototype && d.prototype.show !== false) {
        var oPr = getSectionOrient(d, 'prototype', 'landscape'), jPr = isSectionJoined(d, 'prototype');
        blocks.push({ anchorId: 'proto-sec', orientation: oPr, pageBreakBefore: !jPr, joinPrev: jPr, html: '<div class="ka-sec-header is-bab-style">DIAGRAM PROTOTYPE IMPROVEMENT<br>ALUR INOVASI, PENINGKATAN MUTU &amp; DAMPAK</div>' });
        blocks.push({ orientation: oPr, pairPrev: true, html: buildPrototypeImprovementSvgHtml(d.prototype) });
    }

    // BAB IX: PENUTUP (MENYATU NARASI & TTD)
    var oB9 = getSectionOrient(d, 'bab9', 'portrait'), jB9 = isSectionJoined(d, 'bab9');
    blocks.push({ anchorId: 'bab9', orientation: oB9, pageBreakBefore: !jB9, joinPrev: jB9, enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB IX<br>PENUTUP</div>' });
    var penBlks = parseRichTextToBlocks(d.penutup, true, oB9);
    (penBlks.length ? penBlks : [{ orientation: oB9, html: '<p class="doc-para">Demikian laporan mutu ini disusun.</p>' }]).forEach(function (b) { blocks.push(b); });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: oB9, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, d.pj || c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    // LAMPIRAN: TIME LINE REALISASI + PERTEMUAN TIM + LAMPIRAN INSTRUMEN PENGUKURAN AKREDITASI
    var showTlR = d.timeline && d.timeline.showRealisasi !== false, showMtg = isTim && d.teamMeetings && d.teamMeetings.show !== false;
    var customLamps = d.lampirans || [], totalLampDocs = (showTlR ? 1 : 0) + (showMtg ? 1 : 0) + customLamps.length;
    var lampCur = 0, lampTocs = [];

    if (showTlR) {
        var oTl = getSectionOrient(d, 'timeline', 'landscape'), jTl = isSectionJoined(d, 'timeline');
        var tlLb = totalLampDocs === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(lampCur++));
        blocks.push({ anchorId: 'lamp-tl', orientation: oTl, pageBreakBefore: !jTl, joinPrev: jTl, exitFlowSection: true, html: '<div class="book-lamp-header">' + tlLb + '<br>TIME LINE RENCANA DAN REALISASI PENYELESAIAN PERBAIKAN</div>' });
        if ((d.timeline.ringkasanRealisasi || '').trim()) blocks.push({ orientation: oTl, pairPrev: true, html: '<p class="doc-para">' + escapeHtml(d.timeline.ringkasanRealisasi) + '</p>' });
        buildTimelineDocBlocks(d.timeline, 'realisasi', oTl, 'Tabel Komparasi Time Line Rencana & Realisasi Tahun ' + c.tahun, '').forEach(function (b, idx) { if (idx === 0) b.pairPrev = true; blocks.push(b); });
        lampTocs.push({ anc: 'lamp-tl', lbl: tlLb + ' &nbsp; TIME LINE RENCANA DAN REALISASI' });
    }

    if (showMtg) {
        var oMtg = getSectionOrient(d, 'meetings', 'landscape'), jMtg = isSectionJoined(d, 'meetings');
        var mtLb = totalLampDocs === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(lampCur++));
        blocks.push({ anchorId: 'lamp-mtg', orientation: oMtg, pageBreakBefore: !jMtg, joinPrev: jMtg, exitFlowSection: true, html: '<div class="book-lamp-header">' + mtLb + '<br>JADWAL, REALISASI &amp; KESIMPULAN PERTEMUAN TIM</div>' });
        blocks.push({ isTable: true, orientation: oMtg, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Rekapitulasi Pertemuan Tim', cols: ['No', 'Pertemuan', 'Tahapan', 'Rencana', 'Realisasi', 'Tempat', 'Kehadiran', 'Agenda', 'Kesimpulan'], rows: (d.teamMeetings.rows || []).length ? d.teamMeetings.rows.map(function (r, i) { return [{ text: String(i + 1), className: 'center-cell' }, r.pertemuanKe, r.tahapan, r.jadwalRencana, r.realisasiTanggal, r.tempat, r.pesertaHadir, r.agenda, r.kesimpulanHasil]; }) : _emptyTableRow(9) });
        lampTocs.push({ anc: 'lamp-mtg', lbl: mtLb + ' &nbsp; REKAPITULASI PERTEMUAN TIM' });
    }

    var startCust = lampCur;
    appendLampiransToBlocks(blocks, d, customLamps, 'lamp', startCust, totalLampDocs);
    customLamps.forEach(function (lp, i) {
        var lb = totalLampDocs === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(startCust + i));
        lampTocs.push({ anc: 'lamp-' + i, lbl: lb + (lp.judul ? ' &nbsp; ' + escapeHtml(lp.judul.toUpperCase()) : '') });
    });

    var footTitle = escapeHtml(t.short + ' ' + c.tahun + ' — ' + (d.judul || '').trim().toUpperCase());
    var bodyRes = paginateFlowBlocks(container, blocks, function (idx, orient) {
        return createDocPageShell({ orientation: orient, footerHtml: o.showFooter ? ('<span class="footer-doc-title">' + footTitle + '</span><span class="footer-doc-right"><span class="footer-page-num">' + (idx + 1) + '</span></span>') : '' });
    });
    pageCount += bodyRes.pages.length;

    if (o.showDaftarIsi) {
        var am = bodyRes.anchorPageMap, toc = frontEntries.slice();
        if (o.showRingkasan !== false) toc.push({ rowClass: 'toc-row-bab', titleHtml: 'RINGKASAN EKSEKUTIF', pageText: String(am['anchor-ringkasan'] || 1) });
        toc.push(
            { rowClass: 'toc-row-bab', titleHtml: 'BAB I &nbsp; PENDAHULUAN', pageText: String(am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'A. Latar Belakang', pageText: String(am['b1-latar'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'B. Tujuan Umum dan Tujuan Khusus', pageText: String(am['b1-tujuan'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'C. Manfaat', pageText: String(am['b1-manfaat'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'D. Dasar Hukum dan Regulasi', pageText: String(am['b1-dasar'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; SUMBER MASALAH &amp; PRIORITAS MASALAH', pageText: String(am['bab2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; TEMA, PROFIL INDIKATOR MUTU &amp; AKAR 5 WHYS', pageText: String(am['bab3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; SOLUSI CARL, RENCANA 5W+2H &amp; INITIAL GOAL', pageText: String(am['bab4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; IMPLEMENTASI PERBAIKAN &amp; MITIGASI', pageText: String(am['bab5'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB VI &nbsp; MONEV BULANAN, LAPORAN RUTIN &amp; EVALUASI TW I–IV', pageText: String(am['bab6'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB VII &nbsp; EVALUASI KEGIATAN TAHUNAN', pageText: String(am['bab7'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB VIII &nbsp; PENETAPAN STANDAR BARU (SDCA)', pageText: String(am['bab8'] || 1) }
        );
        if (d.prototype && d.prototype.show !== false) toc.push({ rowClass: 'toc-row-bab', titleHtml: 'DIAGRAM PROTOTYPE IMPROVEMENT', pageText: String(am['proto-sec'] || 1) });
        toc.push({ rowClass: 'toc-row-bab', titleHtml: 'BAB IX &nbsp; PENUTUP', pageText: String(am['bab9'] || 1) });
        lampTocs.forEach(function (lt) { toc.push({ rowClass: 'toc-row-bab', titleHtml: lt.lbl, pageText: String(am[lt.anc] || 1) }); });
        pageCount += insertPaginatedTOCPages(container, bodyRes.pages[0] || null, toc, tocStartRoman);
    }
    return pageCount;
}

// ==========================================================================
// RENDERER TAB 13: LAPORAN INDUK KETUA TIM MUTU (KUMULATIF 6 INM + IMPP)
// ==========================================================================

function renderIndukPreview(container) {
    var d = state.induk, c = state.cfg, o = d.opts || {}, pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var mods = MUTU_TABS.filter(function (t) { return !t.isInduk; }), inms = collectCumulativeInmRows();
    var pageCount = 0, frontEntries = [], romanCounter = 1;

    if (o.showCover) {
        container.appendChild(buildCoverPage({ docKind: 'LAPORAN INDUK MUTU PUSKESMAS', judul: d.judul, subjudul: d.subjudul, penyusun: d.penyusun }));
        pageCount++;
    }
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage({
            docKind: 'Laporan Induk Ketua Tim Mutu (IMPP & 6 INM)', judul: d.judul, pj: c.pjJabatan, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: mods.filter(function (m) { return isTabFilled(m.id); }).length + '/12 Tim Mutu | ' + inms.filter(function (x) { return x.status === 'Tercapai'; }).length + '/6 INM Tercapai',
            statement: 'Laporan Induk ini menyatukan kinerja seluruh 12 Tim Mutu, penetapan IMPP kesepakatan semua tim, serta rekap kumulatif 6 INM ' + c.puskesmas + '.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });

    var blocks = [];
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: 'portrait', html: buildKopHtml() });
    blocks.push({ anchorId: o.showKop ? '' : 'anchor-kop', orientation: 'portrait', pairPrev: !!o.showKop, html: '<div class="ka-header-title-block"><div class="ka-header-kind">LAPORAN INDUK KETUA TIM MUTU PUSKESMAS</div><div class="ka-header-title">' + escapeHtml((d.judul || '').toUpperCase()) + '</div><div class="ka-header-sub">' + escapeHtml(d.subjudul || '') + '</div></div>' });
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: 'portrait', pairPrev: true, html: buildExecSummaryCardHtml('induk', d.ringkasanNarasi) });

    // BAB I: STATUS 12 TIM MUTU
    var o1 = getSectionOrient(d, 'i1', 'portrait'), j1 = isSectionJoined(d, 'i1');
    blocks.push({ anchorId: 'ind-i1', orientation: o1, pageBreakBefore: !j1, joinPrev: j1, html: '<div class="ka-sec-header is-bab-style">BAB I<br>STATUS KELENGKAPAN 12 TIM MUTU &amp; AUDIT INTERNAL</div>' });
    blocks.push({ isTable: true, orientation: o1, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel 1. Rekapitulasi Status 12 Tim Mutu Puskesmas Tahun ' + c.tahun, cols: ['No', 'Tim Mutu / Program', 'PJ Tim', 'Status', 'Tema Prioritas', '5W+2H', 'SDCA'], rows: mods.map(function (t, i) { var td = state.tabs[t.id]; return [{ text: String(i + 1), className: 'center-cell' }, t.nama, td.pj || t.pj, { text: isTabFilled(t.id) ? 'Terisi' : 'Kosong', className: isTabFilled(t.id) ? 'band-low' : 'band-med' }, td.perumusan.temaPerbaikan || '-', { text: String((td.plan5w2h || []).length), className: 'center-cell' }, { text: String((td.standarBaru.rows || []).length), className: 'center-cell' }]; }) });

    // BAB II: REKAP KUMULATIF 6 INM NASIONAL (OTOMATIS DARI TIM PEMILIK)
    var o2 = getSectionOrient(d, 'i2', 'landscape'), j2 = isSectionJoined(d, 'i2');
    blocks.push({ anchorId: 'ind-i2', orientation: o2, pageBreakBefore: !j2, joinPrev: j2, html: '<div class="ka-sec-header is-bab-style">BAB II<br>REKAPITULASI KUMULATIF 6 INDIKATOR NASIONAL MUTU (INM)</div>' });
    blocks.push({
        isTable: true, orientation: o2, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel 2. Capaian Kumulatif 6 INM (PMK 30/2022) Ditarik Otomatis dari Tim Pemilik',
        cols: ['Kode', 'Tim Pemilik', 'Indikator Nasional Mutu (INM)', 'Target', 'TW I', 'TW II', 'TW III', 'TW IV', 'Tahunan', 'Status'],
        rows: inms.map(function (x) {
            return [{ text: x.code, className: 'center-cell', style: 'font-weight:bold;' }, x.tim, x.nama, { text: '>=' + formatNumberID(x.target) + x.unit, className: 'center-cell' }, { text: fmtOptVal(x.tw1), className: 'center-cell' }, { text: fmtOptVal(x.tw2), className: 'center-cell' }, { text: fmtOptVal(x.tw3), className: 'center-cell' }, { text: fmtOptVal(x.tw4), className: 'center-cell' }, { text: fmtOptVal(x.thn) + x.unit, className: 'center-cell', style: 'font-weight:bold;' }, { text: x.status, className: x.status === 'Tercapai' ? 'band-low' : 'band-med' }];
        })
    });
    blocks.push({ orientation: o2, html: buildComparisonBarSvgHtml('KOMPARASI CAPAIAN TAHUNAN 6 INDIKATOR NASIONAL MUTU (INM)', 'Rekap Kumulatif Ketua Tim Mutu dari Klaster 2, Klaster 4, Tim PPI, Tim KP & Tim SKM', inms.map(function (x) { return { lbl: x.code + ' (' + x.tim + ')', val: x.thn || 0, col: x.status === 'Tercapai' ? '#0f766e' : '#2563eb' }; }), '') });

    // BAB III: PENETAPAN & MONEV IMPP (TUGAS KETUA TIM MUTU — KESEPAKATAN SEMUA TIM)
    var o3 = getSectionOrient(d, 'i3', 'portrait'), j3 = isSectionJoined(d, 'i3');
    blocks.push({ anchorId: 'ind-i3', orientation: o3, pageBreakBefore: !j3, joinPrev: j3, html: '<div class="ka-sec-header is-bab-style">BAB III<br>PENETAPAN &amp; MONITORING IMPP (KESEPAKATAN SEMUA TIM)</div>' });
    appendSchemaTableBlocks(blocks, d, 'impp_sel', d.imppSel || [], { key: 'i_impp_sel', babKey: 'i3', anc: 'ind-impp-sel', subHeader: 'A. Seleksi IMPP Lintas Tim (Metode 3H + 1P)', tableTitle: 'Tabel 3.1 Seleksi Kandidat IMPP Kesepakatan Semua Tim', withAutoChart: true });
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.imppProfil || [], { key: 'i_impp_prof', babKey: 'i3', anc: 'ind-impp-prof', subHeader: 'B. Profil Indikator IMPP Terpilih', tableTitle: 'Tabel 3.2 Profil Indikator Mutu Prioritas Puskesmas (IMPP)' });

    var oImMv = getSubOrient(d, 'i_impp_mv', 'i3', 'landscape');
    blocks.push({ anchorId: 'ind-impp-mv', orientation: oImMv, joinPrev: isSectionJoined(d, 'i_impp_mv'), html: '<div class="ka-sub-header">C. Monitoring Bulanan &amp; Triwulanan IMPP</div>' });
    blocks.push({
        isTable: true, orientation: oImMv, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel 3.3 Capaian Bulanan & Rekap Triwulanan IMPP Tahun ' + c.tahun,
        cols: ['No', 'Indikator IMPP', 'Tgt'].concat(MONTH_SHORT).concat(['TW I', 'TW II', 'TW III', 'TW IV', 'Thn']),
        rows: (d.imppMonthly || []).length ? d.imppMonthly.map(function (r, i) { var tw = calcMonevTriwulan(r); return { anchorId: 'ind-impp-mv-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, r.nama || '-', { text: fmtOptVal(r.target), className: 'center-cell' }].concat((r.months || new Array(12).fill('')).map(function (v) { return { text: v === '' ? '-' : formatNumberID(v), className: 'center-cell' }; })).concat([tw.tw1, tw.tw2, tw.tw3, tw.tw4, tw.thn].map(function (v) { return { text: fmtOptVal(v), className: 'center-cell', style: 'font-weight:bold;' }; })) }; }) : _emptyTableRow(20)
    });
    blocks.push({ orientation: oImMv, html: buildMonitoringChartSvgHtml({ monthlyRows: d.imppMonthly, chartType: 'control', chartTitle: 'CONTROL CHART TREN BULANAN IMPP TAHUN ' + c.tahun, chartUnit: '%' }) });

    // BAB IV: REKAP RISIKO, FMEA, HVA, HRA, ICRA, IKP, SKM & AUDIT INTERNAL
    var o4 = getSectionOrient(d, 'i4', 'portrait'), j4 = isSectionJoined(d, 'i4');
    var skmS = calcSkmSummary((state.tabs.skm && state.tabs.skm.specs.skm_9) || []), au = state.tabs.audit.specs;
    blocks.push({ anchorId: 'ind-i4', orientation: o4, pageBreakBefore: !j4, joinPrev: j4, html: '<div class="ka-sec-header is-bab-style">BAB IV<br>REKAPITULASI RISIKO, FMEA, HVA, HRA, ICRA, IKP, SKM &amp; AUDIT</div>' });
    blocks.push({
        isTable: true, orientation: o4, pairPrev: true, tableClass: 'ka-summary-table', tableTitle: 'Tabel 4. Ringkasan Kinerja Program Khusus, Risiko, Keselamatan & Audit Internal',
        cols: ['Tim / Instrumen Mandatori', 'Ringkasan Rekapitulasi Capaian'],
        rows: [
            [{ text: 'Tim PPI (3 ICRA & HAIs)', className: 'ka-sum-aspect' }, (state.tabs.ppi.specs.icra_prg || []).length + ' ICRA Program | ' + (state.tabs.ppi.specs.icra_kon || []).length + ' Konstruksi | ' + (state.tabs.ppi.specs.icra_out || []).length + ' Outbreak | ' + (state.tabs.ppi.rutin.rutin_ppi_hais || []).length + ' Surveilans HAIs'],
            [{ text: 'Tim KP (6 SKP, IKP & Budaya)', className: 'ka-sum-aspect' }, (state.tabs.kp.specs.kp_skp || []).length + ' SKP | ' + (state.tabs.kp.specs.kp_ikp || []).length + ' IKP tercatat | Evaluasi Budaya KP tahunan terlaksana'],
            [{ text: 'Tim MFK (HVA & 7 Indikator)', className: 'ka-sum-aspect' }, (state.tabs.mfk.specs.mfk_hva || []).length + ' Bahaya HVA | ' + (state.tabs.mfk.rutin.rutin_mfk_7ind || []).length + ' Indikator Utama MFK terpantau TW I–IV'],
            [{ text: 'Tim K3 (HRA & 11 Indikator)', className: 'ka-sum-aspect' }, (state.tabs.k3.specs.k3_hra || []).length + ' Bahaya HRA | ' + (state.tabs.k3.rutin.rutin_k3_11ind || []).length + ' Indikator K3 & MCU/Kebugaran Karyawan'],
            [{ text: 'Tim ManRisk (Profil & FMEA)', className: 'ka-sum-aspect' }, (state.tabs.manrisk.specs.mr_reg || []).length + ' Profil Risiko | ' + (state.tabs.manrisk.specs.mr_fmea || []).length + ' FMEA + Laporan Risiko Reaktif'],
            [{ text: 'Tim SKM & Pengaduan', className: 'ka-sum-aspect' }, (state.tabs.skm.specs.keluhan || []).length + ' Keluhan ditangani | IKM SKM: ' + formatNumberID(skmS.ikm, 2) + ' (' + skmS.kat + ')'],
            [{ text: 'Tim Audit Internal (SOP)', className: 'ka-sum-aspect' }, (au.aud_rnc || []).length + ' Objek Audit SOP (INM/IMPP/PPI/IMPEL) | ' + (au.aud_tem || []).length + ' Temuan LKS | ' + (au.aud_rtm || []).length + ' RTM']
        ]
    });

    // BAB V: ANALISIS ILP, EVALUASI TAHUNAN & KOMPILASI SDCA
    var o5 = getSectionOrient(d, 'i5', 'portrait'), j5 = isSectionJoined(d, 'i5'), sdAll = [];
    mods.forEach(function (t) { var td = state.tabs[t.id]; (td.standarBaru.rows || []).forEach(function (r) { sdAll.push([t.short, getFullAkarDisplay(td, r.kodeAkar, r.akarRef), r.rencanaBerhasil || '-', r.jenisDokumen || '-', r.namaDokumen || '-', r.pj || '-', { text: r.status || '-', className: 'center-cell' }]); }); });
    blocks.push({ anchorId: 'ind-i5', orientation: o5, pageBreakBefore: !j5, joinPrev: j5, enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB V<br>ANALISIS LINTAS KLASTER ILP, EVALUASI TAHUNAN &amp; SDCA</div>' });
    blocks.push({ orientation: o5, html: '<div class="ka-sub-header">A. Analisis Kinerja Mutu Berbasis 5 Klaster ILP</div>' });
    parseRichTextToBlocks(d.analisisIlp || '(Belum diisi)', true, o5).forEach(function (b) { blocks.push(b); });
    blocks.push({ orientation: o5, html: '<div class="ka-sub-header">B. Evaluasi Tahunan Keseluruhan</div>' });
    parseRichTextToBlocks(d.evaluasiTahunan || '(Belum diisi)', true, o5).forEach(function (b) { blocks.push(b); });
    blocks.push({ isTable: true, orientation: getSectionOrient(d, 'i_sdca', 'landscape'), exitFlowSection: true, pageBreakBefore: true, tableClass: 'dense-table', tableTitle: 'Tabel 5. Kompilasi Seluruh SK / SOP Standar Baru (SDCA) 12 Tim Mutu Tahun ' + c.tahun, cols: ['Tim', 'Akar Penyebab Dominan', 'Rencana Berhasil', 'Jenis', 'Judul SK / SOP Baru', 'PJ', 'Status'], rows: sdAll.length ? sdAll : _emptyTableRow(7) });

    // BAB VI: REKOMENDASI RTM & PENUTUP (MENYATU TTD)
    var o6 = getSectionOrient(d, 'i6', 'portrait'), j6 = isSectionJoined(d, 'i6');
    blocks.push({ anchorId: 'ind-i6', orientation: o6, pageBreakBefore: !j6, joinPrev: j6, enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB VI<br>REKOMENDASI RTM &amp; PENUTUP</div>' });
    blocks.push({ orientation: o6, html: '<div class="ka-sub-header">A. Rekomendasi dan Rencana Tindak Lanjut (RTM)</div>' });
    parseRichTextToBlocks(d.rekomendasiRtl || '(Belum diisi)', true, o6).forEach(function (b) { blocks.push(b); });
    blocks.push({ orientation: o6, html: '<div class="ka-sub-header">B. Penutup</div>' });
    parseRichTextToBlocks(d.penutup || 'Demikian Laporan Induk Mutu ini ditetapkan.', true, o6).forEach(function (b) { blocks.push(b); });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: o6, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    appendLampiransToBlocks(blocks, d, d.lampirans, 'ilamp', 0, (d.lampirans || []).length);

    var bodyRes = paginateFlowBlocks(container, blocks, function (idx, orient) {
        return createDocPageShell({ orientation: orient, footerHtml: o.showFooter ? ('<span class="footer-doc-title">' + escapeHtml('LAPORAN INDUK MUTU ' + c.tahun + ' — ' + c.puskesmas) + '</span><span class="footer-doc-right"><span class="footer-page-num">' + (idx + 1) + '</span></span>') : '' });
    });
    pageCount += bodyRes.pages.length;

    if (o.showDaftarIsi) {
        var am = bodyRes.anchorPageMap, toc = frontEntries.slice();
        if (o.showRingkasan !== false) toc.push({ rowClass: 'toc-row-bab', titleHtml: 'RINGKASAN EKSEKUTIF', pageText: String(am['anchor-ringkasan'] || 1) });
        toc.push(
            { rowClass: 'toc-row-bab', titleHtml: 'BAB I &nbsp; STATUS KELENGKAPAN 12 TIM MUTU', pageText: String(am['ind-i1'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; REKAPITULASI KUMULATIF 6 INM NASIONAL', pageText: String(am['ind-i2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; PENETAPAN &amp; MONITORING IMPP (KESEPAKATAN TIM)', pageText: String(am['ind-i3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; REKAP RISIKO, FMEA, HVA, HRA, ICRA, IKP, SKM &amp; AUDIT', pageText: String(am['ind-i4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; ANALISIS ILP, EVALUASI TAHUNAN &amp; SDCA', pageText: String(am['ind-i5'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB VI &nbsp; REKOMENDASI RTM &amp; PENUTUP', pageText: String(am['ind-i6'] || 1) }
        );
        (d.lampirans || []).forEach(function (lp, i) {
            var lb = d.lampirans.length === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(i));
            toc.push({ rowClass: 'toc-row-bab', titleHtml: lb + (lp.judul ? ' &nbsp; ' + escapeHtml(lp.judul.toUpperCase()) : ''), pageText: String(am['ilamp-' + i] || 1) });
        });
        pageCount += insertPaginatedTOCPages(container, bodyRes.pages[0] || null, toc, tocStartRoman);
    }
    return pageCount;
}
