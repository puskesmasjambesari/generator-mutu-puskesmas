// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.0 by Anwar Hidayat
// FILE 6/8 JS: js/mutu-renderer.js
// Fokus: Mesin Paginasi 1 Section Flow per Bab, Fix Total [object Object],
//        4 Laporan Lengkap Mandiri per Periode (TW I, TW II, TW III, Tahunan),
//        Penutup Lampiran Menyatu Tabel, Renderer 12 Tim + Induk Ketua Mutu
// ==========================================================================

function getLogoSrc() { return customLogoDataUrl || 'Lambang_Bondowoso.jpg'; }

function logoImgHtml(cssClass) {
    return '<img src="' + getLogoSrc() + '" alt="Logo Instansi" class="' + cssClass + '" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=\'Lambang_Bondowoso (1).jpg\';}else{this.style.visibility=\'hidden\';}" />';
}

function parseRichTextToBlocks(rawText, useIndent, orientation) {
    if (!rawText || !String(rawText).trim()) return [];
    var orient = normalizeOrientation(orientation);
    var lines = String(rawText).replace(/\r\n/g, '\n').split('\n'), blocks = [], i = 0;
    while (i < lines.length) {
        var line = lines[i].trim();
        if (!line) { i++; continue; }
        var listMatch = line.match(/^(\d+\.|[a-zA-Z]\.|-|•)\s+(.*)$/);
        if (listMatch) {
            var marker = listMatch[1] === '-' ? '•' : listMatch[1];
            blocks.push({ orientation: orient, html: '<div class="doc-list-item"><span class="doc-list-num">' + escapeHtml(marker) + '</span><div class="doc-list-text">' + escapeHtml(listMatch[2]) + '</div></div>' });
            i++; continue;
        }
        blocks.push({ orientation: orient, html: '<p class="doc-para' + (useIndent ? ' doc-para-indent' : '') + '">' + escapeHtml(line) + '</p>' });
        i++;
    }
    return blocks;
}

// ==========================================================================
// 1. MESIN PAGINASI 1 SECTION FLOW PER BAB & FIX TOTAL [object Object]
// ==========================================================================

function createDocPageShell(options) {
    options = options || {};
    var isLand = (options.orientation === 'landscape');
    var page = document.createElement('div');
    page.className = 'doc-page' + (options.isCover ? ' cover-page' : '') + (isLand ? ' is-landscape' : '');
    page.setAttribute('data-orientation', isLand ? 'landscape' : 'portrait');
    if (options.anchorId) page.setAttribute('data-anchor', options.anchorId);
    var bottomInner = options.footerHtml
        ? '<div class="page-running-footer book-footer">' + options.footerHtml + '</div>'
        : (options.footerText ? '<div class="page-running-footer">' + escapeHtml(options.footerText) + '</div>' : '');
    page.innerHTML = '<div class="page-body"></div>' + (bottomInner ? '<div class="page-bottom-meta">' + bottomInner + '</div>' : '');
    return page;
}

function getAvailableBodyHeight(pageEl) {
    var comp = window.getComputedStyle(pageEl);
    var padT = parseFloat(comp.paddingTop) || 0, padB = parseFloat(comp.paddingBottom) || 0;
    var bm = pageEl.querySelector('.page-bottom-meta');
    var bmH = bm ? Math.ceil(bm.getBoundingClientRect().height) : 0;
    return Math.floor(pageEl.clientHeight - padT - padB - bmH) - 4;
}

function getCurrentBodyHeight(bodyEl) { return Math.ceil(bodyEl.getBoundingClientRect().height); }

function createTableSkeleton(cols, tableClass) {
    var tbl = document.createElement('table');
    tbl.className = 'doc-content-table' + (tableClass ? (' ' + tableClass) : '');
    tbl.innerHTML = '<thead><tr>' + cols.map(function (c) { return '<th>' + escapeHtml(c) + '</th>'; }).join('') + '</tr></thead><tbody></tbody>';
    return tbl;
}

// PERBAIKAN BUG [object Object]: Tangani sel objek & primitif secara seragam di semua format baris
function createTableRowEl(rowSpec, colCount) {
    var tr = document.createElement('tr');
    var isArr = Array.isArray(rowSpec);
    var cells = isArr ? rowSpec : (rowSpec.cells || []);
    if (!isArr) {
        if (rowSpec.rowClass) tr.className = rowSpec.rowClass;
        if (rowSpec.anchorId) tr.setAttribute('data-anchor', rowSpec.anchorId);
    }
    var html = '', len = cells.length || colCount;
    for (var i = 0; i < len; i++) {
        var cell = cells[i];
        if (typeof cell === 'object' && cell !== null) {
            var attrs = (cell.className ? ' class="' + cell.className + '"' : '') +
                (cell.colSpan && cell.colSpan > 1 ? ' colspan="' + cell.colSpan + '"' : '') +
                (cell.style ? ' style="' + cell.style + '"' : '');
            var content = cell.rawHtml !== undefined ? cell.rawHtml : escapeHtmlWithBr(cell.text !== undefined ? cell.text : '');
            html += '<td' + attrs + '>' + content + '</td>';
        } else {
            var cls = (isArr && i === 0) ? ' class="center-cell"' : '';
            html += '<td' + cls + '>' + escapeHtmlWithBr(cell !== undefined ? cell : '') + '</td>';
        }
    }
    tr.innerHTML = html;
    return tr;
}

function paginateFlowBlocks(container, blocks, pageFactory) {
    var pages = [], anchorPageMap = {}, currentPage = null, currentBody = null, maxH = 0;
    var currentOrient = (blocks.length > 0 && blocks[0].orientation === 'landscape') ? 'landscape' : 'portrait';

    function openNewPage(orient) {
        currentOrient = (orient === 'landscape') ? 'landscape' : 'portrait';
        currentPage = pageFactory(pages.length, currentOrient);
        currentPage.classList.toggle('is-landscape', currentOrient === 'landscape');
        currentPage.setAttribute('data-orientation', currentOrient);
        container.appendChild(currentPage);
        currentBody = currentPage.querySelector('.page-body');
        maxH = getAvailableBodyHeight(currentPage);
        pages.push(currentPage);
    }

    openNewPage(currentOrient);

    for (var i = 0; i < blocks.length; i++) {
        var blk = blocks[i];
        var blkOrient = (blk.orientation === 'landscape' || blk.orientation === 'portrait') ? blk.orientation : currentOrient;
        var orientChanged = (blkOrient !== currentOrient);
        var needBreak = orientChanged || !!blk.pageBreakBefore;

        if (needBreak && currentBody.children.length > 0) {
            openNewPage(blkOrient);
        } else if (orientChanged) {
            currentOrient = blkOrient;
            currentPage.classList.toggle('is-landscape', currentOrient === 'landscape');
            currentPage.setAttribute('data-orientation', currentOrient);
            maxH = getAvailableBodyHeight(currentPage);
        }

        if (blk.isTable) {
            var cols = blk.cols || [], rows = blk.rows || [];
            if (!cols.length) continue;

            var capNode = null;
            if (blk.tableTitle) {
                capNode = document.createElement('div');
                capNode.className = 'doc-table-caption';
                capNode.textContent = blk.tableTitle;
                if (blk.anchorId) capNode.setAttribute('data-anchor', blk.anchorId);
                currentBody.appendChild(capNode);
            }

            var tblEl = createTableSkeleton(cols, blk.tableClass);
            if (!capNode && blk.anchorId) tblEl.setAttribute('data-anchor', blk.anchorId);
            var tbodyEl = tblEl.querySelector('tbody');
            currentBody.appendChild(tblEl);
            if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;

            for (var r = 0; r < rows.length; r++) {
                var tr = createTableRowEl(rows[r], cols.length);
                tbodyEl.appendChild(tr);

                if (getCurrentBodyHeight(currentBody) > maxH) {
                    if (tbodyEl.children.length === 1 && currentBody.children.length > (capNode ? 2 : 1)) {
                        if (capNode) currentBody.removeChild(capNode);
                        currentBody.removeChild(tblEl);
                        openNewPage(currentOrient);
                        if (capNode) currentBody.appendChild(capNode);
                        currentBody.appendChild(tblEl);
                        if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;
                    } else if (tbodyEl.children.length > 1) {
                        tbodyEl.removeChild(tr);
                        openNewPage(currentOrient);
                        tblEl = createTableSkeleton(cols, blk.tableClass);
                        tbodyEl = tblEl.querySelector('tbody');
                        tbodyEl.appendChild(tr);
                        currentBody.appendChild(tblEl);
                    }
                }
            }
            continue;
        }

        var wrap = document.createElement('div');
        wrap.innerHTML = blk.html || '';
        var node = wrap.firstElementChild || wrap;
        if (blk.anchorId) node.setAttribute('data-anchor', blk.anchorId);

        var priorCount = currentBody.children.length;
        if (priorCount === 0 && node.classList) node.classList.add('is-first-on-page');
        currentBody.appendChild(node);

        var isHead = /ka-sec-header|ka-sub-header|book-lamp-header/.test(blk.html || '');
        var isOverflow = getCurrentBodyHeight(currentBody) > maxH;
        var orphanHead = (isHead && getCurrentBodyHeight(currentBody) > maxH - 46);
        if ((isOverflow || orphanHead) && priorCount > 0) {
            currentBody.removeChild(node);
            openNewPage(currentOrient);
            if (node.classList) node.classList.add('is-first-on-page');
            currentBody.appendChild(node);
        }

        if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;
    }

    return { pages: pages, anchorPageMap: anchorPageMap };
}

// ==========================================================================
// 2. KOMPONEN RESMI (COVER PERIODE, KOP, PENGESAHAN, TTD, TOC, RINGKASAN)
// ==========================================================================

function buildCoverPage(opts) {
    var c = state.cfg, pm = getPeriodMeta();
    var page = createDocPageShell({ isCover: true, orientation: 'portrait', anchorId: 'anchor-cover' });
    page.querySelector('.page-body').innerHTML =
        '<div class="book-cover-frame"><div class="book-cover-inner">' +
            '<div class="cover-top">' +
                '<div class="cover-doc-type">' + escapeHtml(opts.docKind || 'LAPORAN MUTU PUSKESMAS') + '</div>' +
                '<div class="cover-doc-title">' + escapeHtml((opts.judul || '').trim().toUpperCase()) + '</div>' +
                ((opts.subjudul || '').trim() ? '<div class="cover-doc-subtitle">' + escapeHtml(opts.subjudul.trim()) + '</div>' : '') +
                '<div class="cover-period-badge">PERIODE: ' + escapeHtml(pm.docTag) + ' TAHUN ' + escapeHtml(c.tahun) + '</div>' +
            '</div>' +
            '<div class="cover-middle">' +
                logoImgHtml('cover-logo') +
                ((opts.penyusun || '').trim() ? '<div class="cover-penyusun-lbl">Disusun Oleh :</div><div class="cover-penyusun-val">' + escapeHtml(opts.penyusun.trim()) + '</div>' : '') +
            '</div>' +
            '<div class="cover-bottom">' +
                '<div>' + escapeHtml(c.pemda) + '</div><div>' + escapeHtml(c.dinas) + '</div><div>' + escapeHtml(c.puskesmas) + '</div>' +
                '<div class="cover-tahun">TAHUN ' + escapeHtml(c.tahun) + '</div>' +
            '</div>' +
        '</div></div>';
    return page;
}

function buildKopHtml() {
    var c = state.cfg;
    return '<div><div class="ka-kop-wrap">' + logoImgHtml('ka-kop-logo') +
        '<div class="ka-kop-text"><div class="ka-kop-pemda">' + escapeHtml(c.pemda) + '</div><div class="ka-kop-dinas">' + escapeHtml(c.dinas) + '</div><div class="ka-kop-pusk">' + escapeHtml(c.puskesmas) + '</div>' +
        (c.alamat1 ? '<div class="ka-kop-addr">' + escapeHtml(c.alamat1) + '</div>' : '') +
        (c.alamat2 ? '<div class="ka-kop-addr">' + escapeHtml(c.alamat2) + '</div>' : '') +
        '</div></div><div class="ka-kop-double-line"></div></div>';
}

function buildSignatureGridHtml(leftRole, leftName, leftNip, rightRole, rightName, rightNip, tanggal) {
    var c = state.cfg;
    var lN = (leftName || '').trim() ? '<td class="pengesahan-sig-nama">' + escapeHtml(leftName) + '</td>' : '<td class="pengesahan-sig-blank">........................................</td>';
    var rN = (rightName || '').trim() ? '<td class="pengesahan-sig-nama">' + escapeHtml(rightName) + '</td>' : '<td class="pengesahan-sig-blank">........................................</td>';
    return '<table class="pengesahan-sig-grid">' +
        '<tr><td>Mengetahui / Menyetujui,</td><td>' + escapeHtml(c.kota) + ', ' + escapeHtml(formatTanggalIndo(tanggal)) + '</td></tr>' +
        '<tr><td style="font-weight:bold;">' + escapeHtml(leftRole) + '</td><td style="font-weight:bold;">' + escapeHtml(rightRole) + '</td></tr>' +
        '<tr><td class="pengesahan-sig-space"></td><td class="pengesahan-sig-space"></td></tr>' +
        '<tr>' + lN + rN + '</tr>' +
        '<tr><td>' + ((leftNip || '').trim() ? 'NIP. ' + escapeHtml(leftNip) : 'NIP. ...................................') + '</td>' +
        '<td>' + ((rightNip || '').trim() ? 'NIP. ' + escapeHtml(rightNip) : 'NIP. ...................................') + '</td></tr></table>';
}

function buildOptionalDinkesSigHtml() {
    var c = state.cfg;
    var nH = (c.kaDinkes || '').trim() ? '<div class="pengesahan-sig-nama" style="font-size:10pt;">' + escapeHtml(c.kaDinkes) + '</div>' : '<div class="pengesahan-sig-blank" style="font-size:10pt;">....................................................</div>';
    var pH = (c.nipKaDinkes || '').trim() ? '<div style="font-size:9.5pt;">NIP. ' + escapeHtml(c.nipKaDinkes) + '</div>' : '<div style="font-size:9.5pt;">NIP. ...............................................</div>';
    return '<div class="dinkes-sig-wrap"><div style="font-size:10pt;">Mengetahui / Mengesahkan,</div><div style="font-size:10pt;font-weight:bold;">Kepala ' + escapeHtml(c.dinas) + ' Kabupaten ' + escapeHtml(c.kota) + '</div><div style="height:16mm;"></div>' + nH + pH + '</div>';
}

function buildPengesahanPage(opts, romanLabel) {
    var c = state.cfg, pm = getPeriodMeta();
    var page = createDocPageShell({ orientation: 'portrait', footerText: romanLabel, anchorId: 'anchor-pengesahan' });
    page.querySelector('.page-body').innerHTML =
        '<div class="front-section-title">LEMBAR PENGESAHAN</div>' +
        '<table class="pengesahan-meta-table">' +
            '<tr><td style="width:45mm;font-weight:bold;">Jenis Dokumen</td><td style="width:4mm;">:</td><td>' + escapeHtml(opts.docKind) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Periode Laporan</td><td>:</td><td style="font-weight:bold;">' + escapeHtml(pm.label + ' ' + c.tahun) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Judul Dokumen</td><td>:</td><td style="font-weight:bold;">' + escapeHtml((opts.judul || '').trim().toUpperCase()) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Penanggung Jawab</td><td>:</td><td>' + escapeHtml(opts.pj || c.pjJabatan) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Ringkasan Capaian</td><td>:</td><td style="font-weight:bold;">' + escapeHtml(opts.summaryInfo || '-') + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Tanggal Penetapan</td><td>:</td><td>' + escapeHtml(formatTanggalIndo(opts.tanggal)) + '</td></tr>' +
        '</table><p class="doc-para">' + escapeHtml(opts.statement || '') + '</p>' +
        buildSignatureGridHtml(c.pimpinanJabatan || 'Kepala Puskesmas', c.kaPuskesmas, c.nipKa, opts.pj || c.pjJabatan, c.pjNama, c.pjNip, opts.tanggal) +
        (opts.showDinkes ? buildOptionalDinkesSigHtml() : '');
    return page;
}

function insertPaginatedTOCPages(container, insertBeforeNode, tocEntries, startRomanNum) {
    var created = 0, pg = null, body = null, tbody = null, maxH = 0;
    function openTOC(isFirst) {
        pg = createDocPageShell({ orientation: 'portrait', footerText: toSmallRoman(startRomanNum + created), anchorId: isFirst ? 'anchor-toc' : '' });
        container.insertBefore(pg, insertBeforeNode || null);
        body = pg.querySelector('.page-body'); maxH = getAvailableBodyHeight(pg);
        if (isFirst) { var hd = document.createElement('div'); hd.className = 'front-section-title'; hd.textContent = 'DAFTAR ISI'; body.appendChild(hd); }
        var tbl = document.createElement('table'); tbl.className = 'toc-table'; tbl.innerHTML = '<tbody></tbody>';
        body.appendChild(tbl); tbody = tbl.querySelector('tbody'); created++;
    }
    openTOC(true);
    tocEntries.forEach(function (item) {
        var tr = document.createElement('tr'); tr.className = item.rowClass;
        tr.innerHTML = '<td>' + item.titleHtml + '</td><td class="toc-page-cell">' + escapeHtml(item.pageText) + '</td>';
        tbody.appendChild(tr);
        if (getCurrentBodyHeight(body) > maxH && tbody.children.length > 1) { tbody.removeChild(tr); openTOC(false); tbody.appendChild(tr); }
    });
    return created;
}

function buildExecSummaryCardHtml(tabId, customNarrative) {
    var pm = getPeriodMeta(), ex = buildAutoExecSummaryData(tabId, pm.key);
    var nar = (customNarrative || '').trim() ? customNarrative.trim() : ex.autoText;
    return '<div class="exec-summary-wrap">' +
        '<div class="ka-exec-header">RINGKASAN EKSEKUTIF (' + escapeHtml(pm.docTag) + ')</div>' +
        '<table class="doc-content-table ka-summary-table dense-table"><thead><tr><th style="width:45mm;">Aspek Kunci Mutu</th><th>Ringkasan Otomatis Periode ' + escapeHtml(pm.short) + '</th></tr></thead><tbody>' +
        ex.rows.map(function (r) { return '<tr><td class="ka-sum-aspect">' + escapeHtml(r[0]) + '</td><td>' + escapeHtml(r[1]) + '</td></tr>'; }).join('') +
        '</tbody></table>' +
        '<div class="tqm-highlight-box" style="margin-top:1.8mm;margin-bottom:0;"><div class="tqm-highlight-title">Narasi Ringkasan Eksekutif</div><div class="tqm-highlight-body">' + escapeHtml(nar) + '</div></div>' +
    '</div>';
}

// ==========================================================================
// 3. HELPER FILTER PERIODE UNTUK TABEL BULANAN, RUTIN, PDSA & LAMPIRAN
// ==========================================================================

function _emptyTableRow(colCount, msg) {
    return [{ cells: [{ text: msg || '(Belum diisi — silakan input di sidebar atau klik Generate AI)', colSpan: colCount, className: 'center-cell' }] }];
}

function _isTextInActivePeriod(periodText, twCount) {
    if (twCount >= 4) return true;
    var s = String(periodText || '').toUpperCase();
    if (!s || /TW\s*I\b|TW\s*1\b/.test(s)) return true;
    if (twCount >= 2 && /TW\s*II\b|TW\s*2\b|SEM\s*I\b|SIKLUS\s*I\b/.test(s)) return true;
    if (twCount >= 3 && /TW\s*III\b|TW\s*3\b/.test(s)) return true;
    if (/TW\s*(IV|4|III|3|II|2)|SIKLUS\s*II\b/.test(s)) return false;
    return true;
}

function buildPeriodMonthlyTableBlock(docObj, monthlyRows, key, babKey, anc, tableTitle, pm) {
    var orient = getSubOrient(docObj, key, babKey, pm.twCount >= 3 ? 'landscape' : 'portrait');
    var twCols = ['TW I', 'TW II', 'TW III', 'TW IV'].slice(0, pm.twCount);
    var cols = ['No', 'Indikator Mutu', 'Tgt'].concat(pm.months.map(function (m) { return MONTH_SHORT[m]; })).concat(twCols);
    if (pm.twCount === 4) cols.push('Rata2 Thn');
    cols.push('Status');

    var rows = (monthlyRows || []).length ? monthlyRows.map(function (r, i) {
        var tw = calcMonevTriwulan(r, pm.key);
        var met = tw.activeVal !== null && tw.activeVal >= (parseFloat(r.target) || 0);
        var stTxt = tw.activeVal === null ? 'Belum Ada Data' : (met ? 'Tercapai' : 'Belum Tercapai');
        var cs = [
            { text: String(i + 1), className: 'center-cell' },
            r.nama || '-',
            { text: fmtOptVal(r.target) + (r.unit || ''), className: 'center-cell' }
        ];
        pm.months.forEach(function (m) {
            var v = (r.months && r.months[m] !== undefined) ? r.months[m] : '';
            cs.push({ text: v === '' ? '-' : formatNumberID(v), className: 'center-cell' });
        });
        ['tw1', 'tw2', 'tw3', 'tw4'].slice(0, pm.twCount).forEach(function (k, idx) {
            var isCur = (idx === pm.twCount - 1);
            cs.push({ text: fmtOptVal(tw[k]), className: 'center-cell', style: isCur ? 'font-weight:bold;background:#eff6ff;' : 'font-weight:bold;' });
        });
        if (pm.twCount === 4) cs.push({ text: fmtOptVal(tw.thn), className: 'center-cell', style: 'font-weight:bold;' });
        cs.push({ text: stTxt, className: getRiskBandClass(stTxt) });
        return { anchorId: anc + '-' + i, cells: cs };
    }) : _emptyTableRow(cols.length);

    return { isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: tableTitle, cols: cols, rows: rows };
}

function appendSchemaTableBlocks(blocks, docObj, secKey, rows, opts) {
    var sc = SPEC_SCHEMAS[secKey];
    if (!sc) return;
    var pm = getPeriodMeta();
    rows = rows || [];
    applySpecSchemaCalc(secKey, rows);

    // Filter kolom TW di tabel laporan rutin agar sesuai periode aktif (TW I hanya tampil TW I, dst.)
    var hiddenTwKeys = {};
    if (pm.twCount < 2) hiddenTwKeys.tw2 = 1;
    if (pm.twCount < 3) hiddenTwKeys.tw3 = 1;
    if (pm.twCount < 4) hiddenTwKeys.tw4 = 1;
    var visibleFields = sc.fields.filter(function (f) { return !hiddenTwKeys[f.k]; });

    // Filter baris laporan periodik (inspeksi/aduan/audit progres) sesuai periode aktif
    var filteredRows = rows;
    if (opts.filterPeriodRows && pm.twCount < 4) {
        filteredRows = rows.filter(function (r) {
            var pTxt = r.per || r.sik || r.tgl || '';
            return _isTextInActivePeriod(pTxt, pm.twCount);
        });
    }

    var orient = opts.orient || getSubOrient(docObj, opts.key, opts.babKey, sc.orient);
    var forceSep = shouldSeparateSection(docObj, opts.key, false);
    var cols = ['No'].concat(visibleFields.map(function (f) { return f.l; }));
    var tRows = filteredRows.length ? filteredRows.map(function (r, i) {
        var cells = [{ text: String(i + 1), className: 'center-cell' }];
        visibleFields.forEach(function (f) {
            var val = f.t === 'chk' ? (r[f.k] ? 'Ya' : 'Tidak') : (r[f.k] !== undefined && r[f.k] !== '' ? String(r[f.k]) : '-');
            var cls = (f.t === 'ro' || f.k === 'grd' || f.k === 'kat' || f.k === 'ver' || f.k === 'st') ? getRiskBandClass(val) : (f.t === 'num' || f.t === 'chk' ? 'center-cell' : '');
            cells.push({ text: val, className: cls });
        });
        return { anchorId: opts.anc + '-' + i, cells: cells };
    }) : _emptyTableRow(cols.length);

    if (secKey === 'skm_9' && rows.length) {
        var sm = calcSkmSummary(rows);
        tRows.push({
            rowClass: 'total-row',
            cells: [
                { text: 'TOTAL NILAI IKM (9 UNSUR)', colSpan: 4, style: 'text-align:right;' },
                { text: formatNumberID(sm.sumTer, 3), className: 'center-cell' },
                { text: formatNumberID(sm.ikm, 2), className: 'center-cell' },
                { text: sm.kat, className: getRiskBandClass(sm.kat) },
                { text: sm.cnt + '/9 Unsur' }
            ]
        });
    }

    if (opts.subHeader) {
        blocks.push({ anchorId: opts.anc, orientation: orient, pageBreakBefore: forceSep, html: '<div class="ka-sub-header">' + opts.subHeader + '</div>' });
    }
    blocks.push({
        anchorId: opts.subHeader ? '' : opts.anc, isTable: true, orientation: orient,
        pageBreakBefore: !opts.subHeader && forceSep,
        tableClass: 'dense-table', tableTitle: opts.tableTitle || ('Tabel ' + sc.title),
        cols: cols, rows: tRows
    });

    if (opts.withAutoChart) {
        if (secKey === 'impp_sel') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kandidat || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SELEKSI IMPP KESEPAKATAN SEMUA TIM (3H + 1P)', 'Urutan Skor Prioritas Kandidat IMPP Puskesmas', '') });
        } else if (secKey === 'mfk_hva') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kjd || '-', val: parseNumericVal(r.ris) }; }), 'PARETO PERSENTASE RISIKO HVA (KAISER PERMANENTE)', 'Urutan Ancaman Bahaya MFK dari Risiko Tertinggi', '%') });
        } else if (secKey === 'mr_fmea') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.mod || r.prs || '-', val: parseNumericVal(r.rpn) }; }), 'PARETO SKOR RPN FMEA AWAL', 'Prioritas Proses Berisiko Tinggi Berdasarkan RPN (S × O × D)', '') });
        } else if (secKey === 'icra_prg') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.risiko || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SKOR RISIKO ICRA PROGRAM PPI', 'Urutan Risiko Infeksi Berdasarkan Probabilitas × Dampak × Sistem', '') });
        } else if (secKey === 'skm_9') {
            blocks.push({ orientation: orient, html: buildComparisonBarSvgHtml('GRAFIK NILAI IKM 9 UNSUR PELAYANAN (SKM)', 'Standar PermenPANRB 14/2017 (Skala 0–100)', rows.map(function (r) { return { lbl: r.kd || '-', sub: (r.uns || '').slice(0, 12), val: parseNumericVal(r.ikm), col: '#0f766e' }; }), '') });
        }
    }
}

function appendLampiransToBlocks(blocks, docObj, lampirans, anchorPrefix) {
    var lamps = lampirans || [];
    lamps.forEach(function (lp, li) {
        var orient = normalizeOrientation(lp.orientation), anc = (anchorPrefix || 'lamp') + '-' + li;
        var sep = shouldSeparateSection(docObj, anc, true);
        var lbl = lamps.length === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(li));
        var title = (lp.judul || '').trim().toUpperCase();
        blocks.push({ anchorId: anc, orientation: orient, pageBreakBefore: sep, html: '<div class="book-lamp-header">' + lbl + (title ? '<br>' + escapeHtml(title) : '') + '</div>' });
        parseRichTextToBlocks(lp.intro, false, orient).forEach(function (b) { blocks.push(b); });
        (lp.tables || []).forEach(function (tb) {
            if (!tb.cols || !tb.cols.length) return;
            blocks.push({ isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: (tb.judul || '').trim(), cols: tb.cols, rows: tb.rows || [] });
        });
        if ((lp.outro || '').trim()) {
            blocks.push({ orientation: orient, html: '<div class="lamp-outro-note">' + escapeHtml(lp.outro.trim()) + '</div>' });
        }
    });
}

// ==========================================================================
// 4. RENDERER DOKUMEN LENGKAP TAB 1 s.d. TAB 12 (PERIODE TW I – TAHUNAN)
// ==========================================================================

function renderMutuTabPreview(container, tabId) {
    var t = getTabDef(tabId), d = state.tabs[tabId], c = state.cfg, o = d.opts || {}, pm = getPeriodMeta();
    var pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var pageCount = 0, frontEntries = [], romanCounter = 1;
    var st = computePeriodStats(d.monthlyRows, pm.key);

    if (o.showCover) {
        container.appendChild(buildCoverPage({ docKind: t.nama, judul: d.judul, subjudul: d.subjudul, penyusun: d.penyusun || d.pj }));
        pageCount++;
    }
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage({
            docKind: t.nama, judul: d.judul, pj: d.pj || t.pj, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: st.met + '/' + st.measured + ' Indikator Tercapai pada ' + pm.short + ' (Rata-rata: ' + st.avg + ') | ' + (d.pdsaRows || []).length + ' Aksi PDSA',
            statement: 'Laporan Mutu Periode ' + pm.label + ' Tahun ' + c.tahun + ' pada ' + t.nama + ' ini disahkan sebagai pertanggungjawaban tim kepada Kepala Puskesmas dan bahan konsolidasi Ketua Tim Mutu.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });

    var blocks = [], oB1 = getSectionOrient(d, 'bab1', 'portrait');

    // HALAMAN 1: KOP + JUDUL + META PERIODE + RINGKASAN EKSEKUTIF
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: oB1, html: buildKopHtml() });
    blocks.push({ anchorId: o.showKop ? '' : 'anchor-kop', orientation: oB1, html: '<div class="ka-header-title-block"><div class="ka-header-kind">' + escapeHtml(t.nama) + '</div><div class="ka-header-title">' + escapeHtml((d.judul || '').trim().toUpperCase()) + '</div><div class="ka-header-sub">' + escapeHtml(d.subjudul || '') + '</div></div>' });
    blocks.push({ orientation: oB1, html: '<table class="ka-meta-strip"><tr><td style="width:55%;"><strong>Penanggung Jawab:</strong> ' + escapeHtml(d.pj || t.pj) + '</td><td style="width:45%;"><strong>Periode:</strong> ' + escapeHtml(pm.label + ' ' + c.tahun) + '</td></tr></table>' });
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: oB1, html: buildExecSummaryCardHtml(tabId, d.ringkasanNarasi) });

    // BAB I: PENDAHULUAN (1 SECTION FLOW)
    blocks.push({ anchorId: 'bab1', orientation: oB1, pageBreakBefore: (o.showRingkasan !== false), html: '<div class="ka-sec-header is-bab-style">BAB I<br>PENDAHULUAN</div>' });
    [['b1-latar', 'A. Latar Belakang', d.pendahuluan.latarBelakang], ['b1-tujuan', 'B. Tujuan', d.pendahuluan.tujuan], ['b1-dasar', 'C. Dasar Hukum dan Regulasi', d.pendahuluan.dasarHukum]].forEach(function (sub) {
        blocks.push({ anchorId: sub[0], orientation: oB1, html: '<div class="ka-sub-header">' + sub[1] + '</div>' });
        var ps = parseRichTextToBlocks(sub[2], true, oB1);
        (ps.length ? ps : [{ orientation: oB1, html: '<p class="doc-para"><i>(Belum diisi)</i></p>' }]).forEach(function (b) { blocks.push(b); });
    });

    // BAB II: PROFIL INDIKATOR & INSTRUMEN MANDATORI TIM (1 SECTION FLOW)
    var oB2 = getSectionOrient(d, 'bab2', 'portrait'), b2Ltr = 65;
    blocks.push({ anchorId: 'bab2', orientation: oB2, pageBreakBefore: shouldSeparateSection(d, 'bab2', true), html: '<div class="ka-sec-header is-bab-style">BAB II<br>PROFIL INDIKATOR &amp; INSTRUMEN MANDATORI TIM</div>' });
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.profilIndikator || [], {
        key: 'profil_mutu', babKey: 'bab2', anc: 'profil-mutu',
        subHeader: String.fromCharCode(b2Ltr++) + '. Profil Indikator Mutu ' + escapeHtml(t.short),
        tableTitle: 'Tabel 2.1 Profil Indikator Mutu Tim'
    });
    (t.mandSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
        if (secKey === 'kp_bud' && pm.twCount < 4) {
            blocks.push({ anchorId: 'sec-kp_bud', orientation: oB2, html: '<div class="ka-sub-header">' + String.fromCharCode(b2Ltr++) + '. Survei Budaya Keselamatan Pasien</div>' });
            blocks.push({ orientation: oB2, html: '<p class="doc-para"><i>Survei Budaya Keselamatan Pasien dilaksanakan 1 (satu) kali setahun dan dilaporkan lengkap pada Laporan Tahunan (Triwulan IV).</i></p>' });
            return;
        }
        appendSchemaTableBlocks(blocks, d, secKey, d.specs[secKey] || [], {
            key: 'sec_' + secKey, babKey: 'bab2', anc: 'sec-' + secKey,
            subHeader: String.fromCharCode(b2Ltr++) + '. ' + escapeHtml(sc.title),
            tableTitle: 'Tabel 2.' + (idx + 2) + ' ' + sc.title,
            withAutoChart: true
        });
    });

    // BAB III: CAPAIAN BULANAN, GRAFIK TREN & LAPORAN RUTIN MANDATORI (PERIODE AKTIF)
    var oB3 = getSectionOrient(d, 'bab3', 'portrait'), b3Ltr = 65;
    blocks.push({ anchorId: 'bab3', orientation: oB3, pageBreakBefore: shouldSeparateSection(d, 'bab3', true), html: '<div class="ka-sec-header is-bab-style">BAB III<br>CAPAIAN INDIKATOR &amp; LAPORAN RUTIN (' + escapeHtml(pm.docTag) + ')</div>' });
    var mvOrient = getSubOrient(d, 'monev_monthly', 'bab3', pm.twCount >= 3 ? 'landscape' : 'portrait');
    blocks.push({ anchorId: 'monev-monthly', orientation: mvOrient, pageBreakBefore: shouldSeparateSection(d, 'monev_monthly', false), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Rekapitulasi Capaian Indikator Mutu (' + escapeHtml(pm.label) + ')</div>' });
    blocks.push(buildPeriodMonthlyTableBlock(d, d.monthlyRows, 'monev_monthly', 'bab3', 'monev-row', 'Tabel 3.1 Capaian Indikator Bulanan & Rekap ' + pm.short + ' Tahun ' + c.tahun, pm));
    if (d.showChart !== false) {
        blocks.push({ anchorId: 'monev-chart', orientation: mvOrient, html: buildMonitoringChartSvgHtml({ monthlyRows: d.monthlyRows, chartType: d.chartType }, pm.key) });
    }

    (t.rutinSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
        if (secKey === 'rutin_kp_budaya' && pm.twCount < 4) return;
        appendSchemaTableBlocks(blocks, d, secKey, (d.rutin && d.rutin[secKey]) || [], {
            key: 'rutin_' + secKey, babKey: 'bab3', anc: 'rutin-' + secKey,
            subHeader: String.fromCharCode(b3Ltr++) + '. ' + escapeHtml(sc.title) + ' (' + escapeHtml(pm.short) + ')',
            tableTitle: 'Tabel 3.' + (idx + 2) + ' ' + sc.title,
            filterPeriodRows: true
        });
    });

    // BAB IV: EVALUASI KETEPATAN/HAMBATAN PERIODE & ANALISIS RTL (PDSA RINGKAS)
    var oB4 = getSectionOrient(d, 'bab4', 'portrait');
    var r0 = (d.monthlyRows || [])[0], tw0 = r0 ? calcMonevTriwulan(r0, 'tahunan') : {}, twKs = ['tw1', 'tw2', 'tw3', 'tw4'];
    var twList = ((d.triwulanEval && d.triwulanEval.length) ? d.triwulanEval : createDefaultTriwulanEval(c.tahun)).slice(0, pm.twCount);
    blocks.push({ anchorId: 'bab4', orientation: oB4, pageBreakBefore: shouldSeparateSection(d, 'bab4', true), html: '<div class="ka-sec-header is-bab-style">BAB IV<br>EVALUASI PERIODE &amp; TINDAK LANJUT (PDSA)</div>' });
    blocks.push({ anchorId: 'monev-tw', orientation: getSubOrient(d, 'monev_tw', 'bab4', 'portrait'), pageBreakBefore: shouldSeparateSection(d, 'monev_tw', false), html: '<div class="ka-sub-header">A. Kesimpulan Monitoring, Ketepatan Pelaksanaan &amp; Pengendalian Hambatan (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push({
        isTable: true, orientation: getSubOrient(d, 'monev_tw', 'bab4', 'portrait'), tableClass: 'dense-table',
        tableTitle: 'Tabel 4.1 Evaluasi Ketepatan Pelaksanaan, Hambatan & Cara Mengatasi (' + pm.label + ')',
        cols: ['Triwulan & Capaian', '4 Aspek Ketepatan', 'Kesimpulan Monitoring', 'Hambatan Lapangan', 'Cara Mengatasi (RTL Progresif)'],
        rows: twList.map(function (ev, i) {
            var capTxt = ev.periode + '\nRata-rata: ' + fmtOptVal(tw0[twKs[i]]) + (r0 && r0.unit ? r0.unit : '') + (r0 ? (' (Tgt: ' + fmtOptVal(r0.target) + (r0.unit || '') + ')') : '');
            var ket = 'Waktu: ' + (ev.tepatWaktu ? 'Tepat' : 'Tidak') + '\nMetode: ' + (ev.tepatMetode ? 'Tepat' : 'Tidak') + '\nSasaran: ' + (ev.tepatSasaran ? 'Tepat' : 'Tidak') + '\nTempat: ' + (ev.tepatTempat ? 'Tepat' : 'Tidak');
            return { anchorId: 'monev-tw-' + i, cells: [{ text: capTxt, style: 'font-weight:bold;' }, ket, ev.kesimpulan || '-', ev.hambatan || '-', ev.caraMengatasi || '-'] };
        })
    });

    var pdsaShown = (d.pdsaRows || []).filter(function (r) { return _isTextInActivePeriod(r.periode, pm.twCount); });
    var oPdsa = getSubOrient(d, 'pdsa_sec', 'bab4', 'portrait');
    blocks.push({ anchorId: 'pdsa-sec', orientation: oPdsa, pageBreakBefore: shouldSeparateSection(d, 'pdsa_sec', false), html: '<div class="ka-sub-header">B. Analisis Kesenjangan &amp; Rencana Tindak Lanjut (PDSA Ringkas)</div>' });
    blocks.push({
        isTable: true, orientation: oPdsa, tableClass: 'dense-table', tableTitle: 'Tabel 4.2 Matriks Analisis Masalah & Tindak Lanjut PDSA (' + pm.short + ')',
        cols: ['No', 'Periode', 'Indikator / Temuan', 'Capaian vs Target', 'Penyebab Utama', 'Rencana Tindak Lanjut (RTL) & PJ', 'Evaluasi Hasil', 'Status'],
        rows: pdsaShown.length ? pdsaShown.map(function (r, i) {
            return { anchorId: 'pdsa-row-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, { text: r.periode || '-', className: 'center-cell' }, r.indikator || '-', r.capaianVsTarget || '-', r.penyebab || '-', (r.rtl || '-') + (r.pj ? ('\nPJ: ' + r.pj) : ''), r.evaluasi || '-', { text: r.status || '-', className: getRiskBandClass(r.status) }] };
        }) : _emptyTableRow(8, 'Seluruh indikator pada periode ini telah mencapai target atau belum ada catatan PDSA.')
    });

    // BAB V: REKOMENDASI SOP & PENUTUP (MENYATU TTD)
    var oB5 = getSectionOrient(d, 'bab5', 'portrait');
    blocks.push({ anchorId: 'bab5', orientation: oB5, pageBreakBefore: shouldSeparateSection(d, 'bab5', true), html: '<div class="ka-sec-header is-bab-style">BAB V<br>REKOMENDASI &amp; PENUTUP</div>' });
    blocks.push({ orientation: oB5, html: '<div class="ka-sub-header">A. Rekomendasi Perbaikan / Revisi SOP &amp; Usulan RTM</div>' });
    parseRichTextToBlocks(d.rekomendasiSop || '(Belum diisi)', true, oB5).forEach(function (b) { blocks.push(b); });
    blocks.push({ orientation: oB5, html: '<div class="ka-sub-header">B. Penutup</div>' });
    parseRichTextToBlocks(d.penutup || 'Demikian laporan ini disusun.', true, oB5).forEach(function (b) { blocks.push(b); });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: oB5, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, d.pj || c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    // LAMPIRAN INSTRUMEN PENGUKURAN AKREDITASI
    appendLampiransToBlocks(blocks, d, d.lampirans, 'lamp');

    var footTitle = escapeHtml(t.short + ' (' + pm.short + ' ' + c.tahun + ') — ' + c.puskesmas);
    var bodyRes = paginateFlowBlocks(container, blocks, function (idx, orient) {
        return createDocPageShell({ orientation: orient, footerHtml: o.showFooter ? ('<span class="footer-doc-title">' + footTitle + '</span><span class="footer-doc-right"><span class="footer-page-num">' + (idx + 1) + '</span></span>') : '' });
    });
    pageCount += bodyRes.pages.length;

    if (o.showDaftarIsi) {
        var am = bodyRes.anchorPageMap, toc = frontEntries.slice();
        if (o.showRingkasan !== false) toc.push({ rowClass: 'toc-row-bab', titleHtml: 'RINGKASAN EKSEKUTIF (' + escapeHtml(pm.short) + ')', pageText: String(am['anchor-ringkasan'] || 1) });
        toc.push(
            { rowClass: 'toc-row-bab', titleHtml: 'BAB I &nbsp; PENDAHULUAN', pageText: String(am['bab1'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; PROFIL INDIKATOR &amp; INSTRUMEN MANDATORI TIM', pageText: String(am['bab2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; CAPAIAN INDIKATOR &amp; LAPORAN RUTIN (' + escapeHtml(pm.short) + ')', pageText: String(am['bab3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; EVALUASI PERIODE &amp; TINDAK LANJUT (PDSA)', pageText: String(am['bab4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; REKOMENDASI &amp; PENUTUP', pageText: String(am['bab5'] || 1) }
        );
        (d.lampirans || []).forEach(function (lp, i) {
            var lb = d.lampirans.length === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(i));
            toc.push({ rowClass: 'toc-row-bab', titleHtml: lb + (lp.judul ? ' &nbsp; ' + escapeHtml(lp.judul.toUpperCase()) : ''), pageText: String(am['lamp-' + i] || 1) });
        });
        pageCount += insertPaginatedTOCPages(container, bodyRes.pages[0] || null, toc, tocStartRoman);
    }
    return pageCount;
}

// ==========================================================================
// 5. RENDERER TAB 13: LAPORAN INDUK KETUA TIM MUTU (TW I – TAHUNAN)
// ==========================================================================

function renderIndukPreview(container) {
    var d = state.induk, c = state.cfg, o = d.opts || {}, pm = getPeriodMeta();
    var pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var mods = MUTU_TABS.filter(function (t) { return !t.isInduk; }), inms = collectCumulativeInmRows(pm.key);
    var inmOk = inms.filter(function (x) { return x.status === 'Tercapai'; }).length;
    var pageCount = 0, frontEntries = [], romanCounter = 1;

    if (o.showCover) {
        container.appendChild(buildCoverPage({ docKind: 'LAPORAN INDUK MUTU PUSKESMAS', judul: d.judul, subjudul: d.subjudul, penyusun: d.penyusun }));
        pageCount++;
    }
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage({
            docKind: 'Laporan Induk Ketua Tim Mutu (IMPP & 6 INM)', judul: d.judul, pj: c.pjJabatan, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: mods.filter(function (m) { return isTabFilled(m.id); }).length + '/12 Tim Mutu | ' + inmOk + '/6 INM Tercapai pada ' + pm.short,
            statement: 'Laporan Induk Mutu Periode ' + pm.label + ' Tahun ' + c.tahun + ' ini menyatukan kinerja 12 Tim Mutu, monitoring IMPP kesepakatan semua tim, dan rekap kumulatif 6 INM ' + c.puskesmas + '.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });

    var blocks = [];
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: 'portrait', html: buildKopHtml() });
    blocks.push({ anchorId: o.showKop ? '' : 'anchor-kop', orientation: 'portrait', html: '<div class="ka-header-title-block"><div class="ka-header-kind">LAPORAN INDUK KETUA TIM MUTU PUSKESMAS</div><div class="ka-header-title">' + escapeHtml((d.judul || '').toUpperCase()) + '</div><div class="ka-header-sub">' + escapeHtml(d.subjudul || '') + '</div></div>' });
    blocks.push({ orientation: 'portrait', html: '<table class="ka-meta-strip"><tr><td style="width:52%;"><strong>Ketua Tim Mutu:</strong> ' + escapeHtml(c.pjNama) + '</td><td style="width:48%;"><strong>Periode:</strong> ' + escapeHtml(pm.label + ' ' + c.tahun) + '</td></tr></table>' });
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: 'portrait', html: buildExecSummaryCardHtml('induk', d.ringkasanNarasi) });

    // BAB I: STATUS & RINGKASAN CAPAIAN 12 TIM MUTU
    var o1 = getSectionOrient(d, 'i1', 'portrait');
    blocks.push({ anchorId: 'ind-i1', orientation: o1, pageBreakBefore: shouldSeparateSection(d, 'i1', true), html: '<div class="ka-sec-header is-bab-style">BAB I<br>STATUS &amp; RINGKASAN CAPAIAN 12 TIM MUTU (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push({
        isTable: true, orientation: o1, tableClass: 'dense-table', tableTitle: 'Tabel 1. Rekapitulasi Kelengkapan & Capaian 12 Tim Mutu (' + pm.label + ')',
        cols: ['No', 'Tim Mutu / Program', 'Penanggung Jawab', 'Status', 'Capaian ' + pm.short, 'Aksi PDSA'],
        rows: mods.map(function (t, i) {
            var td = state.tabs[t.id], st = computePeriodStats(td.monthlyRows, pm.key);
            return [
                { text: String(i + 1), className: 'center-cell' },
                t.nama,
                td.pj || t.pj,
                { text: isTabFilled(t.id) ? 'Terisi' : 'Kosong', className: isTabFilled(t.id) ? 'band-low' : 'band-med' },
                { text: st.avg + ' (' + st.met + '/' + st.measured + ')', className: 'center-cell', style: 'font-weight:bold;' },
                { text: String((td.pdsaRows || []).length), className: 'center-cell' }
            ];
        })
    });

    // BAB II: KUMULATIF 6 INM NASIONAL (PERIODE AKTIF)
    var o2 = getSectionOrient(d, 'i2', pm.twCount >= 3 ? 'landscape' : 'portrait');
    var inmTwCols = ['TW I', 'TW II', 'TW III', 'TW IV'].slice(0, pm.twCount);
    var inmCols = ['Kode', 'Tim Pemilik', 'Indikator Nasional Mutu (PMK 30/2022)', 'Target'].concat(inmTwCols).concat(['Status ' + pm.short]);
    blocks.push({ anchorId: 'ind-i2', orientation: o2, pageBreakBefore: shouldSeparateSection(d, 'i2', true), html: '<div class="ka-sec-header is-bab-style">BAB II<br>REKAPITULASI KUMULATIF 6 INDIKATOR NASIONAL MUTU (INM)</div>' });
    blocks.push({
        isTable: true, orientation: o2, tableClass: 'dense-table', tableTitle: 'Tabel 2. Capaian Kumulatif 6 INM (' + pm.label + ') — Ditarik Otomatis dari Tim Pemilik',
        cols: inmCols,
        rows: inms.map(function (x) {
            var cs = [
                { text: x.code, className: 'center-cell', style: 'font-weight:bold;' },
                x.tim, x.nama,
                { text: '>=' + formatNumberID(x.target) + x.unit, className: 'center-cell' }
            ];
            ['tw1', 'tw2', 'tw3', 'tw4'].slice(0, pm.twCount).forEach(function (k, idx) {
                cs.push({ text: fmtOptVal(x[k]) + (x[k] !== null ? x.unit : ''), className: 'center-cell', style: idx === pm.twCount - 1 ? 'font-weight:bold;background:#eff6ff;' : '' });
            });
            cs.push({ text: x.status, className: getRiskBandClass(x.status) });
            return cs;
        })
    });
    blocks.push({
        orientation: o2,
        html: buildComparisonBarSvgHtml(
            'KOMPARASI CAPAIAN 6 INDIKATOR NASIONAL MUTU (' + pm.short + ')',
            'Rekap Kumulatif Ketua Tim Mutu dari Tim PPI, Tim KP, Klaster 4, Klaster 2 & Tim SKM',
            inms.map(function (x) { return { lbl: x.code, sub: x.tim, val: x.activeVal || 0, col: x.status === 'Tercapai' ? '#0f766e' : '#2563eb' }; }),
            ''
        )
    });

    // BAB III: PENETAPAN & MONITORING IMPP (KESEPAKATAN SEMUA TIM — 1 SECTION FLOW)
    var o3 = getSectionOrient(d, 'i3', 'portrait');
    blocks.push({ anchorId: 'ind-i3', orientation: o3, pageBreakBefore: shouldSeparateSection(d, 'i3', true), html: '<div class="ka-sec-header is-bab-style">BAB III<br>PENETAPAN &amp; MONITORING IMPP (KESEPAKATAN SEMUA TIM)</div>' });
    appendSchemaTableBlocks(blocks, d, 'impp_sel', d.imppSel || [], { key: 'i_impp_sel', babKey: 'i3', anc: 'ind-impp-sel', subHeader: 'A. Seleksi IMPP Lintas Tim (Metode 3H + 1P)', tableTitle: 'Tabel 3.1 Seleksi Kandidat IMPP Kesepakatan Semua Tim', withAutoChart: true });
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.imppProfil || [], { key: 'i_impp_prof', babKey: 'i3', anc: 'ind-impp-prof', subHeader: 'B. Profil Indikator IMPP Terpilih', tableTitle: 'Tabel 3.2 Profil Indikator Mutu Prioritas Puskesmas (IMPP)' });

    var oImMv = getSubOrient(d, 'i_impp_mv', 'i3', pm.twCount >= 3 ? 'landscape' : 'portrait');
    blocks.push({ anchorId: 'ind-impp-mv', orientation: oImMv, pageBreakBefore: shouldSeparateSection(d, 'i_impp_mv', false), html: '<div class="ka-sub-header">C. Monitoring Capaian IMPP (' + escapeHtml(pm.label) + ')</div>' });
    blocks.push(buildPeriodMonthlyTableBlock(d, d.imppMonthly, 'i_impp_mv', 'i3', 'ind-impp-mv', 'Tabel 3.3 Capaian Bulanan & Rekap IMPP (' + pm.short + ' ' + c.tahun + ')', pm));
    blocks.push({ orientation: oImMv, html: buildMonitoringChartSvgHtml({ monthlyRows: d.imppMonthly, chartType: 'control', chartTitle: 'CONTROL CHART TREN IMPP (' + pm.short + ' ' + c.tahun + ')', chartUnit: '%' }, pm.key) });

    // BAB IV: REKAP PROGRAM KHUSUS, AUDIT & RINGKASAN PDSA LINTAS TIM
    var o4 = getSectionOrient(d, 'i4', 'portrait');
    var skmS = calcSkmSummary((state.tabs.skm && state.tabs.skm.specs.skm_9) || []), au = state.tabs.audit.specs;
    var pdsaAll = [];
    mods.forEach(function (t) {
        (state.tabs[t.id].pdsaRows || []).filter(function (r) { return _isTextInActivePeriod(r.periode, pm.twCount); }).forEach(function (r) {
            pdsaAll.push([t.short, r.periode || '-', r.indikator || '-', r.rtl || '-', r.evaluasi || '-', { text: r.status || '-', className: getRiskBandClass(r.status) }]);
        });
    });

    blocks.push({ anchorId: 'ind-i4', orientation: o4, pageBreakBefore: shouldSeparateSection(d, 'i4', true), html: '<div class="ka-sec-header is-bab-style">BAB IV<br>REKAP PROGRAM KHUSUS, AUDIT INTERNAL &amp; TINDAK LANJUT PDSA</div>' });
    blocks.push({ orientation: o4, html: '<div class="ka-sub-header">A. Ringkasan Kinerja Instrumen Mandatori Program Khusus</div>' });
    blocks.push({
        isTable: true, orientation: o4, tableClass: 'ka-summary-table dense-table', tableTitle: 'Tabel 4.1 Rekapitulasi Instrumen Mandatori PPI, KP, MFK, K3, ManRisk, SKM & Audit Internal',
        cols: ['Tim Teknis / Instrumen', 'Ringkasan Capaian & Status Akreditasi'],
        rows: [
            [{ text: 'Tim PPI (3 ICRA & 5 Laporan Rutin)', className: 'ka-sum-aspect' }, (state.tabs.ppi.specs.icra_prg || []).length + ' ICRA Program | ' + (state.tabs.ppi.specs.icra_kon || []).length + ' Konstruksi | ' + (state.tabs.ppi.specs.icra_out || []).length + ' Outbreak | ' + (state.tabs.ppi.rutin.rutin_ppi_hais || []).length + ' Surveilans HAIs'],
            [{ text: 'Tim KP (7 Std, 7 Lkg, 6 SKP & IKP)', className: 'ka-sum-aspect' }, (state.tabs.kp.specs.kp_skp || []).length + ' SKP dipantau | ' + (state.tabs.kp.specs.kp_ikp || []).length + ' IKP tercatat & diinvestigasi' + (pm.twCount === 4 ? ' | Survei Budaya KP tahunan tuntas' : '')],
            [{ text: 'Tim MFK (HVA & 7 Indikator MFK)', className: 'ka-sum-aspect' }, (state.tabs.mfk.specs.mfk_hva || []).length + ' Potensi Bahaya HVA | ' + (state.tabs.mfk.rutin.rutin_mfk_7ind || []).length + ' Indikator Utama MFK & Inspeksi Fasilitas'],
            [{ text: 'Tim K3 (HRA & 11 Indikator K3)', className: 'ka-sum-aspect' }, (state.tabs.k3.specs.k3_hra || []).length + ' Identifikasi HRA | ' + (state.tabs.k3.rutin.rutin_k3_11ind || []).length + ' Indikator K3, MCU & Kebugaran Karyawan'],
            [{ text: 'Tim ManRisk (Profil Risiko & FMEA)', className: 'ka-sum-aspect' }, (state.tabs.manrisk.specs.mr_reg || []).length + ' Profil Risiko | ' + (state.tabs.manrisk.specs.mr_fmea || []).length + ' Proses FMEA & Laporan Risiko Reaktif'],
            [{ text: 'Tim SKM & Pengaduan', className: 'ka-sum-aspect' }, (state.tabs.skm.specs.keluhan || []).length + ' Pengaduan ber-SLA | Nilai IKM 9 Unsur: ' + formatNumberID(skmS.ikm, 2) + ' — ' + skmS.kat],
            [{ text: 'Tim Audit Internal & RTM', className: 'ka-sum-aspect' }, (au.aud_rnc || []).length + ' Objek Audit SOP (Wajib INM/IMPP/PPI + Prioritas) | ' + (au.aud_tem || []).length + ' Temuan LKS | ' + (au.aud_rtm || []).length + ' Agenda RTM']
        ]
    });

    blocks.push({ orientation: o4, html: '<div class="ka-sub-header">B. Kompilasi Aksi Perbaikan PDSA Lintas 12 Tim (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push({
        isTable: true, orientation: o4, tableClass: 'dense-table', tableTitle: 'Tabel 4.2 Rekapitulasi Aksi Perbaikan PDSA Lintas Tim (' + pm.label + ')',
        cols: ['Tim', 'Periode', 'Indikator / Temuan', 'Rencana Tindak Lanjut (RTL)', 'Evaluasi Hasil', 'Status'],
        rows: pdsaAll.length ? pdsaAll : _emptyTableRow(6)
    });

    // BAB V: ANALISIS ILP, EVALUASI PERIODE, REKOMENDASI RTM & PENUTUP (1 SECTION FLOW)
    var o5 = getSectionOrient(d, 'i5', 'portrait');
    blocks.push({ anchorId: 'ind-i5', orientation: o5, pageBreakBefore: shouldSeparateSection(d, 'i5', true), html: '<div class="ka-sec-header is-bab-style">BAB V<br>ANALISIS ILP, REKOMENDASI RTM &amp; PENUTUP</div>' });
    [['A. Analisis Kinerja Mutu Lintas 5 Klaster ILP', d.analisisIlp], ['B. Evaluasi Capaian Periode ' + pm.short, d.evaluasiPeriode], ['C. Rekomendasi & Tindak Lanjut RTM', d.rekomendasiRtm], ['D. Penutup', d.penutup]].forEach(function (sec) {
        blocks.push({ orientation: o5, html: '<div class="ka-sub-header">' + escapeHtml(sec[0]) + '</div>' });
        parseRichTextToBlocks(sec[1] || '(Belum diisi)', true, o5).forEach(function (b) { blocks.push(b); });
    });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: o5, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    appendLampiransToBlocks(blocks, d, d.lampirans, 'ilamp');

    var bodyRes = paginateFlowBlocks(container, blocks, function (idx, orient) {
        return createDocPageShell({ orientation: orient, footerHtml: o.showFooter ? ('<span class="footer-doc-title">' + escapeHtml('LAPORAN INDUK MUTU ' + pm.short + ' ' + c.tahun + ' — ' + c.puskesmas) + '</span><span class="footer-doc-right"><span class="footer-page-num">' + (idx + 1) + '</span></span>') : '' });
    });
    pageCount += bodyRes.pages.length;

    if (o.showDaftarIsi) {
        var am = bodyRes.anchorPageMap, toc = frontEntries.slice();
        if (o.showRingkasan !== false) toc.push({ rowClass: 'toc-row-bab', titleHtml: 'RINGKASAN EKSEKUTIF (' + escapeHtml(pm.short) + ')', pageText: String(am['anchor-ringkasan'] || 1) });
        toc.push(
            { rowClass: 'toc-row-bab', titleHtml: 'BAB I &nbsp; STATUS &amp; RINGKASAN CAPAIAN 12 TIM MUTU', pageText: String(am['ind-i1'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; REKAPITULASI KUMULATIF 6 INM NASIONAL', pageText: String(am['ind-i2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; PENETAPAN &amp; MONITORING IMPP (KESEPAKATAN TIM)', pageText: String(am['ind-i3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; REKAP PROGRAM KHUSUS, AUDIT &amp; PDSA', pageText: String(am['ind-i4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; ANALISIS ILP, REKOMENDASI RTM &amp; PENUTUP', pageText: String(am['ind-i5'] || 1) }
        );
        (d.lampirans || []).forEach(function (lp, i) {
            var lb = d.lampirans.length === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(i));
            toc.push({ rowClass: 'toc-row-bab', titleHtml: lb + (lp.judul ? ' &nbsp; ' + escapeHtml(lp.judul.toUpperCase()) : ''), pageText: String(am['ilamp-' + i] || 1) });
        });
        pageCount += insertPaginatedTOCPages(container, bodyRes.pages[0] || null, toc, tocStartRoman);
    }
    return pageCount;
}

// ==========================================================================
// 6. ZOOM FIT-LEBAR, AUTO-FOCUS HIGHLIGHT & DISPATCHER PRATINJAU UTAMA
// ==========================================================================

function wrapPagesForZoom(container) {
    Array.prototype.slice.call(container.querySelectorAll(':scope > .doc-page')).forEach(function (pg) {
        var wrap = document.createElement('div');
        wrap.className = 'page-scale-wrap';
        container.insertBefore(wrap, pg);
        wrap.appendChild(pg);
    });
}

function applyPreviewZoom() {
    var container = $('previewAreaContainer');
    if (!container) return;
    var availW = Math.max(280, container.clientWidth - 46);
    container.querySelectorAll('.page-scale-wrap').forEach(function (wrap) {
        var pg = wrap.querySelector('.doc-page');
        if (!pg) return;
        var natW = pg.offsetWidth || 794, natH = pg.offsetHeight || 1123;
        var scale = (currentPreviewZoom === 'fit') ? Math.min(1, availW / natW) : (parseFloat(currentPreviewZoom) || 1);
        pg.style.transform = Math.abs(scale - 1) < 0.002 ? '' : ('scale(' + scale.toFixed(4) + ')');
        wrap.style.width = Math.ceil(natW * scale) + 'px';
        wrap.style.height = Math.ceil(natH * scale) + 'px';
    });
}

function focusPreviewAnchor(anchorId, smooth) {
    if (!anchorId) return false;
    var container = $('previewAreaContainer');
    if (!container) return false;
    var target = container.querySelector('[data-anchor="' + anchorId + '"]');
    if (!target && anchorId.indexOf('-') > 0) target = container.querySelector('[data-anchor="' + anchorId.replace(/-[^-]+$/, '') + '"]');
    if (!target) return false;

    var cRect = container.getBoundingClientRect(), tRect = target.getBoundingClientRect();
    var nextTop = Math.max(0, container.scrollTop + (tRect.top - cRect.top) - 64);
    if (smooth && typeof container.scrollTo === 'function') container.scrollTo({ top: nextTop, behavior: 'smooth' });
    else container.scrollTop = nextTop;

    target.classList.remove('preview-active-highlight');
    void target.offsetWidth;
    target.classList.add('preview-active-highlight');

    var hintEl = $('previewFocusHint');
    if (hintEl) {
        var txt = (target.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 44);
        hintEl.innerHTML = '<i class="fa-solid fa-crosshairs"></i> Menyorot: <strong>' + escapeHtml(txt || anchorId) + '</strong>';
    }
    return true;
}

function updatePreview(focusAnchorId) {
    var container = $('previewAreaContainer');
    if (!container) return;
    var prevTop = container.scrollTop, prevLeft = container.scrollLeft;

    container.innerHTML = '';
    totalRenderedPages = (currentTabId === 'induk') ? renderIndukPreview(container) : renderMutuTabPreview(container, currentTabId);

    wrapPagesForZoom(container);
    applyPreviewZoom();

    var targetAnchor = (typeof focusAnchorId === 'string' && focusAnchorId) ? focusAnchorId : '';
    if (!targetAnchor || !focusPreviewAnchor(targetAnchor, false)) {
        container.scrollTop = prevTop;
        container.scrollLeft = prevLeft;
    }

    var landCount = container.querySelectorAll('.doc-page.is-landscape').length;
    var badgeEl = $('pageSummaryBadge');
    if (badgeEl) {
        var tDef = getTabDef(currentTabId), pm = getPeriodMeta();
        var fInfo = (FONT_FAMILIES[currentFontFamily] || FONT_FAMILIES.arial).label + ' ' + currentFontSize + 'pt';
        badgeEl.innerHTML = '<i class="fa-solid fa-layer-group"></i> ' + totalRenderedPages + ' Hal. (' +
            escapeHtml(tDef.short) + ' &bull; ' + escapeHtml(pm.short) + ' &bull; ' + PAPER_SIZES[currentPaperSize].label +
            (landCount > 0 ? (' &bull; ' + landCount + ' Land.') : '') + ' &bull; ' + fInfo + ')';
    }
}
