// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.2 by Anwar Hidayat
// FILE 6/8 JS: js/mutu-renderer.js
// Pembaruan v4.2:
// - Filter Periode Akurat (Kode TW, Siklus, Tanggal ISO & Nama Bulan)
// - Kesesuaian Otomatis Angka & Status TW I -> TW II -> TW III -> Tahunan
//   pada Tabel 4.1, Tabel 4.2, 10 Tabel Monev Induk, Ringkasan & Bab V Induk
// - Tetap Mempertahankan Anti-Overflow Portrait, Fill INM/IMPP/IMPEL,
//   Tabel Bulanan vs TW Terpisah, dan Lampiran Hasil RTM I–IV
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
// 1. MESIN PAGINASI 1 SECTION FLOW PER BAB + PROTEKSI ANTI-OVERFLOW PORTRAIT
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

function createTableSkeleton(cols, tableClass, isPortrait) {
    var cls = 'doc-content-table' + (tableClass ? (' ' + tableClass) : '');
    if (isPortrait) {
        if (cols.length >= 10) cls += ' is-portrait-ultra';
        else if (cols.length >= 7) cls += ' is-portrait-compact';
    }
    var tbl = document.createElement('table');
    tbl.className = cls;
    tbl.innerHTML = '<thead><tr>' + cols.map(function (c) { return '<th>' + escapeHtml(c) + '</th>'; }).join('') + '</tr></thead><tbody></tbody>';
    return tbl;
}

function ensureTableFitsWidth(tblEl, bodyEl) {
    if (!tblEl || !bodyEl) return;
    var availW = bodyEl.clientWidth;
    if (!availW || tblEl.scrollWidth <= availW + 1) return;
    var ratio = Math.max(0.55, (availW - 2) / tblEl.scrollWidth);
    var wrap = document.createElement('div');
    wrap.className = 'table-scale-wrap';
    tblEl.parentNode.insertBefore(wrap, tblEl);
    wrap.appendChild(tblEl);
    tblEl.style.width = tblEl.scrollWidth + 'px';
    tblEl.style.transformOrigin = 'top left';
    tblEl.style.transform = 'scale(' + ratio.toFixed(4) + ')';
    wrap.style.height = Math.ceil(tblEl.offsetHeight * ratio + 4) + 'px';
}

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
            var isPort = (currentOrient !== 'landscape');

            var capNode = null;
            if (blk.tableTitle) {
                capNode = document.createElement('div');
                capNode.className = 'doc-table-caption';
                capNode.textContent = blk.tableTitle;
                if (blk.anchorId) capNode.setAttribute('data-anchor', blk.anchorId);
                currentBody.appendChild(capNode);
            }

            var tblEl = createTableSkeleton(cols, blk.tableClass, isPort);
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
                        isPort = (currentOrient !== 'landscape');
                        if (capNode) currentBody.appendChild(capNode);
                        currentBody.appendChild(tblEl);
                        if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;
                    } else if (tbodyEl.children.length > 1) {
                        tbodyEl.removeChild(tr);
                        if (isPort) ensureTableFitsWidth(tblEl, currentBody);
                        openNewPage(currentOrient);
                        isPort = (currentOrient !== 'landscape');
                        tblEl = createTableSkeleton(cols, blk.tableClass, isPort);
                        tbodyEl = tblEl.querySelector('tbody');
                        tbodyEl.appendChild(tr);
                        currentBody.appendChild(tblEl);
                    }
                }
            }
            if (isPort) ensureTableFitsWidth(tblEl, currentBody);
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
// 2. KOMPONEN RESMI (COVER, KOP, PENGESAHAN, TTD, TOC, RINGKASAN EKSEKUTIF)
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

function buildExecSummaryCardHtml(tabId, docObj) {
    var pm = getPeriodMeta(), ex = buildAutoExecSummaryData(tabId, pm.key);
    var customNar = typeof getPeriodRingkasan === 'function' ? getPeriodRingkasan(docObj, pm.key) : (docObj && docObj.ringkasanNarasi);
    var nar = (customNar || '').trim() ? customNar.trim() : ex.autoText;
    return '<div class="exec-summary-wrap">' +
        '<div class="ka-exec-header">RINGKASAN EKSEKUTIF (' + escapeHtml(pm.docTag) + ')</div>' +
        '<table class="doc-content-table ka-summary-table dense-table"><thead><tr><th style="width:45mm;">Aspek Kunci Mutu</th><th>Ringkasan Otomatis Periode ' + escapeHtml(pm.short) + '</th></tr></thead><tbody>' +
        ex.rows.map(function (r) { return '<tr><td class="ka-sum-aspect">' + escapeHtml(r[0]) + '</td><td>' + escapeHtml(r[1]) + '</td></tr>'; }).join('') +
        '</tbody></table>' +
        '<div class="tqm-highlight-box" style="margin-top:1.8mm;margin-bottom:0;"><div class="tqm-highlight-title">Ringkasan Eksekutif</div><div class="tqm-highlight-body">' + escapeHtml(nar) + '</div></div>' +
    '</div>';
}

// ==========================================================================
// 3. FILTER PERIODE AKURAT, TABEL BULANAN TERPISAH, TABEL TW TERPISAH & SKEMA
// ==========================================================================

function _emptyTableRow(colCount, msg) {
    return [{ cells: [{ text: msg || '(Belum diisi — silakan input di sidebar atau klik Generate AI)', colSpan: colCount, className: 'center-cell' }] }];
}

// Memfilter baris kejadian/laporan periodik sesuai periode aktif (ISO Date, Bulan Indo, TW, Siklus)
function _isTextInActivePeriod(periodText, twCount) {
    if (twCount >= 4) return true;
    var s = String(periodText || '').trim();
    if (!s) return true;
    var maxMonth = twCount * 3;

    // 1. Cek tanggal ISO YYYY-MM-DD (mis. 2027-05-18 -> bulan 5)
    var isoM = s.match(/\b\d{4}-(\d{1,2})-\d{1,2}\b/);
    if (isoM) {
        var mm = parseInt(isoM[1], 10);
        if (!isNaN(mm) && mm >= 1 && mm <= 12) return mm <= maxMonth;
    }

    var up = s.toUpperCase();
    // Rentang TW I–IV selalu tampil pada semua periode (mencakup TW I)
    if (/TW\s*I\s*[-–]\s*IV/.test(up)) return true;

    // 2. Cek kode Triwulan / Siklus spesifik
    if (/TW\s*(IV|4)\b|SIKLUS\s*II\b|SEM\s*II\b/.test(up)) return twCount >= 4;
    if (/TW\s*(III|3)\b/.test(up)) return twCount >= 3;
    if (/TW\s*(II|2)\b|SEM\s*I\b|SIKLUS\s*I\b/.test(up)) return twCount >= 2;
    if (/TW\s*(I|1)\b/.test(up)) return true;

    // 3. Cek nama bulan Indonesia (mis. "18 Mar 2027", "12 Agu 2027")
    var mMap = [
        [1, /\bJAN(UARI)?\b/], [2, /\bFEB(RUARI)?\b/], [3, /\bMAR(ET)?\b/],
        [4, /\bAPR(IL)?\b/],   [5, /\bMEI\b/],         [6, /\bJUN(I)?\b/],
        [7, /\bJUL(I)?\b/],    [8, /\bAGU(STUS)?\b/],  [9, /\bSEP(TEMBER)?\b/],
        [10, /\bOKT(OBER)?\b/],[11, /\bNOV(EMBER)?\b/],[12, /\bDES(EMBER)?\b/]
    ];
    for (var i = 0; i < mMap.length; i++) {
        if (mMap[i][1].test(up)) return mMap[i][0] <= maxMonth;
    }
    return true;
}

function _describeIndicatorScopeLabel(monthlyRows, tabId) {
    var set = {};
    (monthlyRows || []).forEach(function (r) { set[inferIndicatorCategory(r, tabId)] = 1; });
    var ks = Object.keys(set);
    return ks.length ? ('[' + ks.join(' & ') + ']') : '';
}

function _formatProgressionChain(row, pm) {
    var tw = calcMonevTriwulan(row, pm.key), u = row.unit || '';
    var keys = ['tw1', 'tw2', 'tw3', 'tw4'].slice(0, pm.twCount);
    var lbls = ['TW I', 'TW II', 'TW III', 'TW IV'];
    var parts = keys.map(function (k, idx) { return lbls[idx] + ': ' + fmtOptVal(tw[k]) + (tw[k] !== null ? u : ''); });
    return parts.join(' → ') + ' (Tgt ' + formatNumberID(row.target) + u + ')';
}

function buildMonthlyOnlyTableBlock(docObj, monthlyRows, key, babKey, anc, tableTitle, pm, tabId) {
    var orient = getSubOrient(docObj, key, babKey, 'landscape');
    var cols = ['No', 'Kategori', 'Indikator Mutu', 'Target'].concat(pm.months.map(function (m) { return MONTH_SHORT[m]; }));
    var rows = (monthlyRows || []).length ? monthlyRows.map(function (r, i) {
        var cat = inferIndicatorCategory(r, tabId);
        var cs = [
            { text: String(i + 1), className: 'center-cell' },
            { rawHtml: categoryBadgeHtml(cat), className: 'center-cell' },
            { text: r.nama || '-', style: (cat === 'INM' || cat === 'IMPP') ? 'font-weight:bold;' : '' },
            { text: fmtOptVal(r.target) + (r.unit || ''), className: 'center-cell' }
        ];
        pm.months.forEach(function (m) {
            var v = (r.months && r.months[m] !== undefined) ? r.months[m] : '';
            cs.push({ text: v === '' ? '-' : formatNumberID(v), className: 'center-cell' });
        });
        return { anchorId: anc + '-' + i, rowClass: categoryRowClass(cat), cells: cs };
    }) : _emptyTableRow(cols.length);

    return { isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: tableTitle, cols: cols, rows: rows };
}

function buildTriwulanOnlyTableBlock(docObj, monthlyRows, key, babKey, anc, tableTitle, pm, tabId) {
    var orient = getSubOrient(docObj, key, babKey, 'landscape');
    var twCols = ['TW I', 'TW II', 'TW III', 'TW IV'].slice(0, pm.twCount);
    var cols = ['No', 'Kategori', 'Indikator Mutu', 'Target'].concat(twCols).concat(['Rata-rata Kumulatif', 'Status ' + pm.short]);

    var rows = (monthlyRows || []).length ? monthlyRows.map(function (r, i) {
        var cat = inferIndicatorCategory(r, tabId), tw = calcMonevTriwulan(r, pm.key);
        var met = tw.activeVal !== null && tw.activeVal >= (parseFloat(r.target) || 0);
        var stTxt = tw.activeVal === null ? 'Belum Ada Data' : (met ? 'Tercapai' : 'Belum Tercapai');
        var cs = [
            { text: String(i + 1), className: 'center-cell' },
            { rawHtml: categoryBadgeHtml(cat), className: 'center-cell' },
            { text: r.nama || '-', style: (cat === 'INM' || cat === 'IMPP') ? 'font-weight:bold;' : '' },
            { text: fmtOptVal(r.target) + (r.unit || ''), className: 'center-cell' }
        ];
        ['tw1', 'tw2', 'tw3', 'tw4'].slice(0, pm.twCount).forEach(function (k, idx) {
            cs.push({ text: fmtOptVal(tw[k]) + (tw[k] !== null ? (r.unit || '') : ''), className: 'center-cell', style: idx === pm.twCount - 1 ? 'font-weight:bold;' : '' });
        });
        cs.push({ text: fmtOptVal(tw.cum) + (tw.cum !== null ? (r.unit || '') : ''), className: 'center-cell', style: 'font-weight:bold;' });
        cs.push({ text: stTxt, className: getRiskBandClass(stTxt) });
        return { anchorId: anc + '-tw-' + i, rowClass: categoryRowClass(cat), cells: cs };
    }) : _emptyTableRow(cols.length);

    return { isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: tableTitle, cols: cols, rows: rows };
}

function appendSchemaTableBlocks(blocks, docObj, secKey, rows, opts) {
    var sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
    var pm = getPeriodMeta();
    rows = rows || [];
    applySpecSchemaCalc(secKey, rows);

    var hiddenTwKeys = {};
    if (pm.twCount < 2) hiddenTwKeys.tw2 = 1;
    if (pm.twCount < 3) hiddenTwKeys.tw3 = 1;
    if (pm.twCount < 4) hiddenTwKeys.tw4 = 1;
    var visibleFields = sc.fields.filter(function (f) { return !hiddenTwKeys[f.k]; });

    var filteredRows = rows;
    if (opts.filterPeriodRows && pm.twCount < 4) {
        filteredRows = rows.filter(function (r) { return _isTextInActivePeriod(r.per || r.sik || r.tgl || '', pm.twCount); });
    }

    var orient = opts.orient || getSubOrient(docObj, opts.key, opts.babKey, sc.orient);
    var forceSep = shouldSeparateSection(docObj, opts.key, false);
    var cols = ['No'].concat(visibleFields.map(function (f) { return f.l; }));

    var tRows = filteredRows.length ? filteredRows.map(function (r, i) {
        var rCat = '';
        if (secKey === 'profil_mutu') rCat = inferIndicatorCategory(r, opts.tabId);
        else if (secKey === 'inm_tim') rCat = 'INM';
        else if (secKey === 'impp_sel' && r.sepakat) rCat = 'IMPP';
        else if (secKey === 'impel_ilp') rCat = 'IMPEL';

        var cells = [{ text: String(i + 1), className: 'center-cell' }];
        visibleFields.forEach(function (f) {
            if (secKey === 'profil_mutu' && f.k === 'kat') { cells.push({ rawHtml: categoryBadgeHtml(rCat), className: 'center-cell' }); return; }
            var val = f.t === 'chk' ? (r[f.k] ? 'Ya' : 'Tidak') : (r[f.k] !== undefined && r[f.k] !== '' ? String(r[f.k]) : '-');
            var cls = (f.t === 'ro' || f.k === 'grd' || f.k === 'kat' || f.k === 'ver' || f.k === 'st') ? getRiskBandClass(val) : (f.t === 'num' || f.t === 'chk' ? 'center-cell' : '');
            cells.push({ text: val, className: cls });
        });
        return { anchorId: opts.anc + '-' + i, rowClass: categoryRowClass(rCat), cells: cells };
    }) : _emptyTableRow(cols.length, 'Tidak ada kejadian/data tercatat pada periode ' + pm.short + '.');

    if ((secKey === 'rutin_skm_9' || secKey === 'skm_9') && rows.length) {
        var sm = calcSkmSummary(rows);
        tRows.push({
            rowClass: 'total-row',
            cells: [
                { text: 'TOTAL NILAI IKM [INM 6] (9 UNSUR)', colSpan: 4, style: 'text-align:right;' },
                { text: formatNumberID(sm.sumTer, 3), className: 'center-cell' },
                { text: formatNumberID(sm.ikm, 2), className: 'center-cell' },
                { text: sm.kat, className: getRiskBandClass(sm.kat) },
                { text: sm.cnt + '/9 Unsur' }
            ]
        });
    }

    if (opts.subHeader) blocks.push({ anchorId: opts.anc, orientation: orient, pageBreakBefore: forceSep, html: '<div class="ka-sub-header">' + opts.subHeader + '</div>' });
    blocks.push({ anchorId: opts.subHeader ? '' : opts.anc, isTable: true, orientation: orient, pageBreakBefore: !opts.subHeader && forceSep, tableClass: 'dense-table', tableTitle: opts.tableTitle || ('Tabel ' + sc.title), cols: cols, rows: tRows });

    if (opts.withAutoChart) {
        if (secKey === 'impp_sel') blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kandidat || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SELEKSI [IMPP] KESEPAKATAN SEMUA TIM (3H + 1P)', 'Urutan Skor Prioritas Kandidat IMPP Puskesmas', '') });
        else if (secKey === 'mfk_hva') blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kjd || '-', val: parseNumericVal(r.ris) }; }), 'PARETO PERSENTASE RISIKO HVA (KAISER PERMANENTE)', 'Urutan Ancaman Bahaya MFK dari Risiko Tertinggi', '%') });
        else if (secKey === 'mr_fmea') blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.mod || r.prs || '-', val: parseNumericVal(r.rpn) }; }), 'PARETO SKOR RPN FMEA AWAL', 'Prioritas Proses Berisiko Tinggi Berdasarkan RPN (S × O × D)', '') });
        else if (secKey === 'icra_prg') blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.risiko || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SKOR RISIKO ICRA PROGRAM PPI', 'Urutan Risiko Infeksi Berdasarkan Probabilitas × Dampak × Sistem', '') });
        else if (secKey === 'rutin_skm_9' || secKey === 'skm_9') blocks.push({ orientation: orient, html: buildComparisonBarSvgHtml('GRAFIK NILAI IKM 9 UNSUR PELAYANAN [INM 6 — SKM]', 'Standar PermenPANRB 14/2017 (Skala 0–100)', rows.map(function (r) { return { lbl: r.kd || '-', sub: (r.uns || '').slice(0, 12), val: parseNumericVal(r.ikm), col: '#0f766e' }; }), '') });
    }
}

function appendLampiransToBlocks(blocks, docObj, lampirans, anchorPrefix, startIdxOffset, totalCount) {
    var lamps = lampirans || [], off = startIdxOffset || 0;
    var tot = totalCount !== undefined ? totalCount : (off + lamps.length);
    lamps.forEach(function (lp, li) {
        var orient = normalizeOrientation(lp.orientation || 'landscape'), anc = (anchorPrefix || 'lamp') + '-' + li;
        var sep = shouldSeparateSection(docObj, anc, true);
        var lbl = tot === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(off + li));
        var title = (lp.judul || '').trim().toUpperCase();
        blocks.push({ anchorId: anc, orientation: orient, pageBreakBefore: sep, html: '<div class="book-lamp-header">' + lbl + (title ? '<br>' + escapeHtml(title) : '') + '</div>' });
        parseRichTextToBlocks(lp.intro, false, orient).forEach(function (b) { blocks.push(b); });
        (lp.tables || []).forEach(function (tb) {
            if (!tb.cols || !tb.cols.length) return;
            blocks.push({ isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: (tb.judul || '').trim(), cols: tb.cols, rows: tb.rows || [] });
        });
        if ((lp.outro || '').trim()) blocks.push({ orientation: orient, html: '<div class="lamp-outro-note">' + escapeHtml(lp.outro.trim()) + '</div>' });
    });
}

// ==========================================================================
// 4. RENDERER DOKUMEN LENGKAP TAB 1 s.d. TAB 12 (BERKESINAMBUNGAN TW I–TAHUNAN)
// ==========================================================================

function renderMutuTabPreview(container, tabId) {
    var t = getTabDef(tabId), d = state.tabs[tabId], c = state.cfg, o = d.opts || {}, pm = getPeriodMeta();
    var pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var pageCount = 0, frontEntries = [], romanCounter = 1;
    var st = computePeriodStats(d.monthlyRows, pm.key);
    var scopeLbl = _describeIndicatorScopeLabel(d.monthlyRows, tabId);

    if (o.showCover) { container.appendChild(buildCoverPage({ docKind: t.nama, judul: d.judul, subjudul: d.subjudul, penyusun: d.penyusun || d.pj })); pageCount++; }
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage({
            docKind: t.nama, judul: d.judul, pj: d.pj || t.pj, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: st.met + '/' + st.measured + ' Indikator Tercapai pada ' + pm.short + ' (Rata-rata: ' + st.avg + ') | ' + (d.pdsaRows || []).length + ' Aksi RTL',
            statement: 'Laporan Mutu Periode ' + pm.label + ' Tahun ' + c.tahun + ' pada ' + t.nama + ' ini disahkan sebagai pertanggungjawaban tim kepada Kepala Puskesmas dan bahan konsolidasi Ketua Tim Mutu.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });

    var blocks = [], oB1 = getSectionOrient(d, 'bab1', 'portrait');

    // HALAMAN 1 (PORTRAIT): KOP + JUDUL + META + RINGKASAN EKSEKUTIF
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: oB1, html: buildKopHtml() });
    blocks.push({ anchorId: o.showKop ? '' : 'anchor-kop', orientation: oB1, html: '<div class="ka-header-title-block"><div class="ka-header-kind">' + escapeHtml(t.nama) + '</div><div class="ka-header-title">' + escapeHtml((d.judul || '').trim().toUpperCase()) + '</div><div class="ka-header-sub">' + escapeHtml(d.subjudul || '') + '</div></div>' });
    blocks.push({ orientation: oB1, html: '<table class="ka-meta-strip"><tr><td style="width:55%;"><strong>Penanggung Jawab:</strong> ' + escapeHtml(d.pj || t.pj) + '</td><td style="width:45%;"><strong>Periode:</strong> ' + escapeHtml(pm.label + ' ' + c.tahun) + '</td></tr></table>' });
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: oB1, html: buildExecSummaryCardHtml(tabId, d) });

    // BAB I (PORTRAIT): PENDAHULUAN
    blocks.push({ anchorId: 'bab1', orientation: oB1, pageBreakBefore: (o.showRingkasan !== false), html: '<div class="ka-sec-header is-bab-style">BAB I<br>PENDAHULUAN</div>' });
    [['b1-latar', 'A. Latar Belakang', d.pendahuluan.latarBelakang], ['b1-tujuan', 'B. Tujuan', d.pendahuluan.tujuan], ['b1-dasar', 'C. Dasar Hukum dan Regulasi', d.pendahuluan.dasarHukum]].forEach(function (sub) {
        blocks.push({ anchorId: sub[0], orientation: oB1, html: '<div class="ka-sub-header">' + sub[1] + '</div>' });
        var ps = parseRichTextToBlocks(sub[2], true, oB1);
        (ps.length ? ps : [{ orientation: oB1, html: '<p class="doc-para"><i>(Belum diisi)</i></p>' }]).forEach(function (b) { blocks.push(b); });
    });

    // BAB II (LANDSCAPE): PROFIL, TARGET & INSTRUMEN MANDATORI TIM
    var oB2 = getSectionOrient(d, 'bab2', 'landscape'), b2Ltr = 65;
    blocks.push({ anchorId: 'bab2', orientation: oB2, pageBreakBefore: shouldSeparateSection(d, 'bab2', true), html: '<div class="ka-sec-header is-bab-style">BAB II<br>PROFIL, TARGET &amp; INSTRUMEN MANDATORI TIM</div>' });
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.profilIndikator || [], {
        key: 'profil_mutu', babKey: 'bab2', anc: 'profil-mutu', tabId: tabId,
        subHeader: String.fromCharCode(b2Ltr++) + '. Profil Indikator Mutu ' + escapeHtml(t.short + ' ' + scopeLbl),
        tableTitle: 'Tabel 2.1 Profil Indikator Mutu ' + t.short + ' ' + scopeLbl
    });
    (t.mandSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
        appendSchemaTableBlocks(blocks, d, secKey, d.specs[secKey] || [], {
            key: 'sec_' + secKey, babKey: 'bab2', anc: 'sec-' + secKey, tabId: tabId,
            subHeader: String.fromCharCode(b2Ltr++) + '. ' + escapeHtml(sc.title),
            tableTitle: 'Tabel 2.' + (idx + 2) + ' ' + sc.title,
            withAutoChart: true
        });
    });

    // BAB III (LANDSCAPE): TABEL BULANAN TERPISAH, TABEL TW TERPISAH, GRAFIK & LAPORAN RUTIN AKTUAL
    var oB3 = getSectionOrient(d, 'bab3', 'landscape'), b3Ltr = 65;
    blocks.push({ anchorId: 'bab3', orientation: oB3, pageBreakBefore: shouldSeparateSection(d, 'bab3', true), html: '<div class="ka-sec-header is-bab-style">BAB III<br>CAPAIAN INDIKATOR &amp; LAPORAN KEGIATAN RUTIN (' + escapeHtml(pm.docTag) + ')</div>' });

    var mvOrient = getSubOrient(d, 'monev_monthly', 'bab3', 'landscape');
    blocks.push({ anchorId: 'monev-monthly', orientation: mvOrient, pageBreakBefore: shouldSeparateSection(d, 'monev_monthly', false), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Tabel Capaian Bulanan Indikator Mutu ' + escapeHtml(scopeLbl) + ' (' + escapeHtml(pm.label) + ')</div>' });
    blocks.push(buildMonthlyOnlyTableBlock(d, d.monthlyRows, 'monev_monthly', 'bab3', 'monev-row', 'Tabel 3.1A Capaian Bulanan Indikator Mutu ' + scopeLbl + ' (' + pm.label + ' ' + c.tahun + ')', pm, tabId));

    var twOrient = getSubOrient(d, 'monev_tw_recap', 'bab3', 'landscape');
    blocks.push({ anchorId: 'monev-tw-recap', orientation: twOrient, pageBreakBefore: shouldSeparateSection(d, 'monev_tw_recap', false), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Tabel Rekapitulasi Triwulanan Indikator Mutu ' + escapeHtml(scopeLbl) + ' (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push(buildTriwulanOnlyTableBlock(d, d.monthlyRows, 'monev_tw_recap', 'bab3', 'monev-row', 'Tabel 3.1B Rekapitulasi Capaian Triwulanan Indikator Mutu ' + scopeLbl + ' (' + pm.short + ' ' + c.tahun + ')', pm, tabId));

    if (d.showChart !== false) blocks.push({ anchorId: 'monev-chart', orientation: twOrient, html: buildMonitoringChartSvgHtml({ monthlyRows: d.monthlyRows, chartType: d.chartType }, pm.key) });

    (t.rutinSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
        if (secKey === 'rutin_kp_budaya' && pm.twCount < 4) {
            blocks.push({ anchorId: 'rutin-rutin_kp_budaya', orientation: oB3, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Hasil Survei Budaya Keselamatan Pasien</div>' });
            blocks.push({ orientation: oB3, html: '<p class="doc-para"><i>Survei Budaya Keselamatan Pasien dilaksanakan 1 (satu) kali setahun dan hasil surveinya dilaporkan lengkap pada Laporan Tahunan.</i></p>' });
            return;
        }
        appendSchemaTableBlocks(blocks, d, secKey, (d.rutin && d.rutin[secKey]) || [], {
            key: 'rutin_' + secKey, babKey: 'bab3', anc: 'rutin-' + secKey, tabId: tabId,
            subHeader: String.fromCharCode(b3Ltr++) + '. ' + escapeHtml(sc.title) + ' (' + escapeHtml(pm.short) + ')',
            tableTitle: 'Tabel 3.' + (idx + 2) + ' ' + sc.title,
            filterPeriodRows: (secKey !== 'rutin_skm_9' && secKey !== 'rutin_kp_std'),
            withAutoChart: (secKey === 'rutin_skm_9')
        });
    });

    // BAB IV (LANDSCAPE): EVALUASI BERJENJANG TW I..AKTIF & MATRIKS ANALISIS/RTL SINKRON PERIODE
    var oB4 = getSectionOrient(d, 'bab4', 'landscape');
    var twKs = ['tw1', 'tw2', 'tw3', 'tw4'], pKs = ['tw1', 'tw2', 'tw3', 'tahunan'];
    var twList = ((d.triwulanEval && d.triwulanEval.length) ? d.triwulanEval : createDefaultTriwulanEval(c.tahun)).slice(0, pm.twCount);
    blocks.push({ anchorId: 'bab4', orientation: oB4, pageBreakBefore: shouldSeparateSection(d, 'bab4', true), html: '<div class="ka-sec-header is-bab-style">BAB IV<br>EVALUASI MONITORING, HAMBATAN &amp; RENCANA TINDAK LANJUT</div>' });
    var oTw = getSubOrient(d, 'monev_tw', 'bab4', 'landscape');
    blocks.push({ anchorId: 'monev-tw', orientation: oTw, pageBreakBefore: shouldSeparateSection(d, 'monev_tw', false), html: '<div class="ka-sub-header">A. Hasil Monitoring, Ketepatan, Hambatan, Kesimpulan &amp; RTL per Triwulan (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push({
        isTable: true, orientation: oTw, tableClass: 'dense-table',
        tableTitle: 'Tabel 4.1 Evaluasi Monitoring Berjenjang, Hambatan, Kesimpulan & RTL ' + t.short + ' (' + pm.label + ')',
        cols: ['Triwulan & Hasil Monitoring', '4 Aspek Ketepatan', 'Hambatan / Halangan Lapangan', 'Kesimpulan Monitoring', 'Rencana Tindak Lanjut (RTL)'],
        rows: twList.map(function (ev, i) {
            var qSt = computePeriodStats(d.monthlyRows, pKs[i]);
            var lines = [ev.periode, 'Tercapai: ' + qSt.met + '/' + qSt.measured + ' (Rata2: ' + qSt.avg + ')'];
            (d.monthlyRows || []).slice(0, 3).forEach(function (mr) {
                var tw = calcMonevTriwulan(mr, pKs[i]);
                lines.push('• ' + mr.nama.replace(/^\[(INM\s*\d*|IMPP|IMPEL|TEKNIS)\]\s*/i, '').slice(0, 26) + ': ' + fmtOptVal(tw[twKs[i]]) + (mr.unit || ''));
            });
            var ket = 'Waktu: ' + (ev.tepatWaktu ? 'Tepat' : 'Tidak') + '\nMetode: ' + (ev.tepatMetode ? 'Tepat' : 'Tidak') + '\nSasaran: ' + (ev.tepatSasaran ? 'Tepat' : 'Tidak') + '\nTempat: ' + (ev.tepatTempat ? 'Tepat' : 'Tidak');
            return { anchorId: 'monev-tw-' + i, cells: [{ text: lines.join('\n'), style: 'font-weight:bold;' }, ket, ev.hambatan || '-', ev.kesimpulan || '-', ev.caraMengatasi || '-'] };
        })
    });

    // Matriks Analisis & RTL selalu menyelaraskan angka capaian & status sesuai periode aktif
    var oRtl = getSubOrient(d, 'pdsa_sec', 'bab4', 'landscape');
    var rtlRows = (d.pdsaRows || []).map(function (r, i) {
        var matchedMr = (d.monthlyRows || []).find(function (m) { return _normKey(m.nama) === _normKey(r.indikator) || (_normKey(r.indikator).length > 8 && _normKey(m.nama).indexOf(_normKey(r.indikator).slice(0, 14)) >= 0); });
        var liveGap = r.capaianVsTarget || '-', liveEval = r.evaluasi || '-', liveSt = r.status || '-', livePer = pm.twCount === 1 ? 'TW I' : ('TW I–' + ['TW I','TW II','TW III','TW IV'][pm.twCount - 1]);
        if (matchedMr) {
            var tw = calcMonevTriwulan(matchedMr, pm.key), met = tw.activeVal !== null && tw.activeVal >= (parseFloat(matchedMr.target) || 0);
            liveGap = _formatProgressionChain(matchedMr, pm);
            liveSt = met ? 'Tercapai' : 'Proses';
            if (pm.twCount < 4) {
                liveEval = met ? ('Memenuhi target pada ' + pm.short + ' (' + fmtOptVal(tw.activeVal) + (matchedMr.unit || '') + ')') : ('Dalam percepatan pada ' + pm.short + ' (' + fmtOptVal(tw.activeVal) + (matchedMr.unit || '') + ' vs target ' + formatNumberID(matchedMr.target) + (matchedMr.unit || '') + ')');
            }
        }
        var cat = inferIndicatorCategory({ nama: r.indikator }, tabId);
        return { anchorId: 'pdsa-row-' + i, rowClass: categoryRowClass(cat), cells: [{ text: String(i + 1), className: 'center-cell' }, { text: livePer, className: 'center-cell' }, r.indikator || '-', liveGap, r.penyebab || '-', (r.rtl || '-') + (r.pj ? ('\nPJ: ' + r.pj) : ''), liveEval, { text: liveSt, className: getRiskBandClass(liveSt) }] };
    });

    blocks.push({ anchorId: 'pdsa-sec', orientation: oRtl, pageBreakBefore: shouldSeparateSection(d, 'pdsa_sec', false), html: '<div class="ka-sub-header">B. Matriks Analisis Kesenjangan &amp; Rencana Tindak Lanjut (RTL)</div>' });
    blocks.push({
        isTable: true, orientation: oRtl, tableClass: 'dense-table', tableTitle: 'Tabel 4.2 Matriks Analisis Kesenjangan & Tindak Lanjut ' + t.short + ' (' + pm.short + ')',
        cols: ['No', 'Periode', 'Indikator / Temuan', 'Progres Monitoring vs Target', 'Penyebab & Hambatan', 'Rencana Tindak Lanjut (RTL) & PJ', 'Kesimpulan / Evaluasi', 'Status'],
        rows: rtlRows.length ? rtlRows : _emptyTableRow(8, 'Seluruh indikator pada periode ini telah mencapai target.')
    });

    // BAB V (PORTRAIT): REKOMENDASI & PENUTUP (MENYATU TTD)
    var oB5 = getSectionOrient(d, 'bab5', 'portrait');
    blocks.push({ anchorId: 'bab5', orientation: oB5, pageBreakBefore: shouldSeparateSection(d, 'bab5', true), html: '<div class="ka-sec-header is-bab-style">BAB V<br>REKOMENDASI &amp; PENUTUP</div>' });
    blocks.push({ orientation: oB5, html: '<div class="ka-sub-header">A. Rekomendasi Perbaikan / Revisi SOP &amp; Usulan RTM</div>' });
    parseRichTextToBlocks(d.rekomendasiSop || '(Belum diisi)', true, oB5).forEach(function (b) { blocks.push(b); });
    blocks.push({ orientation: oB5, html: '<div class="ka-sub-header">B. Penutup</div>' });
    parseRichTextToBlocks(d.penutup || 'Demikian laporan ini disusun.', true, oB5).forEach(function (b) { blocks.push(b); });
    if (o.showTtdAkhir) blocks.push({ anchorId: 'anchor-ttd', orientation: oB5, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, d.pj || c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });

    appendLampiransToBlocks(blocks, d, d.lampirans, 'lamp', 0, (d.lampirans || []).length);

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
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; PROFIL, TARGET &amp; INSTRUMEN MANDATORI TIM', pageText: String(am['bab2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; CAPAIAN INDIKATOR &amp; LAPORAN RUTIN (' + escapeHtml(pm.short) + ')', pageText: String(am['bab3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; EVALUASI MONITORING, HAMBATAN &amp; RTL', pageText: String(am['bab4'] || 1) },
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
// 5. RENDERER TAB 13: LAPORAN INDUK KETUA TIM MUTU (100% SINKRON PERIODE)
// ==========================================================================

function _buildGroupMonevTableBlocks(blocks, orient, letter, groupTitle, rows, rowCls) {
    blocks.push({ orientation: orient, html: '<div class="ka-sub-header">' + letter + '. Monitoring &amp; Evaluasi ' + escapeHtml(groupTitle) + '</div>' });
    blocks.push({
        isTable: true, orientation: orient, tableClass: 'dense-table',
        tableTitle: 'Tabel Monev ' + groupTitle + ' (Hasil Monitoring, Hambatan, Kesimpulan & RTL)',
        cols: ['Lingkup / Periode', 'Hasil Monitoring (Progres)', 'Hambatan / Halangan', 'Kesimpulan', 'Rencana Tindak Lanjut (RTL)'],
        rows: rows.length ? rows.map(function (r) { return { rowClass: rowCls || '', cells: r }; }) : _emptyTableRow(5)
    });
}

function renderIndukPreview(container) {
    var d = state.induk, c = state.cfg, o = d.opts || {}, pm = getPeriodMeta(), pNarr = getIndukNarrForPeriod(pm.key);
    var pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var mods = MUTU_TABS.filter(function (t) { return !t.isInduk; }), inms = collectCumulativeInmRows(pm.key);
    var inmOk = inms.filter(function (x) { return x.status === 'Tercapai'; }).length;
    var pageCount = 0, frontEntries = [], romanCounter = 1;

    if (o.showCover) { container.appendChild(buildCoverPage({ docKind: 'LAPORAN INDUK MUTU PUSKESMAS', judul: d.judul, subjudul: d.subjudul, penyusun: d.penyusun })); pageCount++; }
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage({
            docKind: 'Laporan Induk Ketua Tim Mutu (IMPP, 6 INM & RTM)', judul: d.judul, pj: c.pjJabatan, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: mods.filter(function (m) { return isTabFilled(m.id); }).length + '/12 Tim Mutu | ' + inmOk + '/6 INM Tercapai pada ' + pm.short,
            statement: 'Laporan Induk Mutu Periode ' + pm.label + ' Tahun ' + c.tahun + ' ini menyatukan kinerja 12 Tim Mutu, monitoring IMPP, rekap kumulatif 6 INM, dan hasil RTM ' + c.puskesmas + '.'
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
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: 'portrait', html: buildExecSummaryCardHtml('induk', d) });

    // BAB I (LANDSCAPE): STATUS & CAPAIAN 12 TIM MUTU SESUAI PERIODE
    var o1 = getSectionOrient(d, 'i1', 'landscape');
    blocks.push({ anchorId: 'ind-i1', orientation: o1, pageBreakBefore: shouldSeparateSection(d, 'i1', true), html: '<div class="ka-sec-header is-bab-style">BAB I<br>STATUS &amp; RINGKASAN CAPAIAN 12 TIM MUTU (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push({
        isTable: true, orientation: o1, tableClass: 'dense-table', tableTitle: 'Tabel 1. Rekapitulasi Kelengkapan & Progres 12 Tim Mutu (' + pm.label + ')',
        cols: ['No', 'Tim Mutu / Program', 'Penanggung Jawab', 'Status', 'Capaian ' + pm.short, 'Aksi RTL'],
        rows: mods.map(function (t, i) {
            var td = state.tabs[t.id], st = computePeriodStats(td.monthlyRows, pm.key);
            return [{ text: String(i + 1), className: 'center-cell' }, t.nama, td.pj || t.pj, { text: isTabFilled(t.id) ? 'Terisi' : 'Kosong', className: isTabFilled(t.id) ? 'band-low' : 'band-med' }, { text: st.avg + ' (' + st.met + '/' + st.measured + ')', className: 'center-cell', style: 'font-weight:bold;' }, { text: String((td.pdsaRows || []).length), className: 'center-cell' }];
        })
    });

    // BAB II (LANDSCAPE): KUMULATIF 6 INM NASIONAL
    var o2 = getSectionOrient(d, 'i2', 'landscape'), inmTwCols = ['TW I', 'TW II', 'TW III', 'TW IV'].slice(0, pm.twCount);
    blocks.push({ anchorId: 'ind-i2', orientation: o2, pageBreakBefore: shouldSeparateSection(d, 'i2', true), html: '<div class="ka-sec-header is-bab-style">BAB II<br>REKAPITULASI KUMULATIF 6 INDIKATOR NASIONAL MUTU [INM]</div>' });
    blocks.push({
        isTable: true, orientation: o2, tableClass: 'dense-table', tableTitle: 'Tabel 2. Capaian Kumulatif 6 [INM] (PMK 30/2022) — Periode ' + pm.label,
        cols: ['Kode', 'Kategori', 'Tim Pemilik', 'Indikator Nasional Mutu [INM]', 'Target'].concat(inmTwCols).concat(['Status ' + pm.short]),
        rows: inms.map(function (x) {
            var cs = [{ text: x.code, className: 'center-cell', style: 'font-weight:bold;' }, { rawHtml: categoryBadgeHtml('INM'), className: 'center-cell' }, x.tim, { text: x.nama, style: 'font-weight:bold;' }, { text: '>=' + formatNumberID(x.target) + x.unit, className: 'center-cell' }];
            ['tw1', 'tw2', 'tw3', 'tw4'].slice(0, pm.twCount).forEach(function (k, idx) { cs.push({ text: fmtOptVal(x[k]) + (x[k] !== null ? x.unit : ''), className: 'center-cell', style: idx === pm.twCount - 1 ? 'font-weight:bold;' : '' }); });
            cs.push({ text: x.status, className: getRiskBandClass(x.status) });
            return { rowClass: 'row-inm', cells: cs };
        })
    });
    blocks.push({ orientation: o2, html: buildComparisonBarSvgHtml('KOMPARASI CAPAIAN 6 INDIKATOR NASIONAL MUTU [INM] (' + pm.short + ')', 'Rekap Kumulatif Ketua Tim Mutu dari Tim PPI, Tim KP, Klaster 4, Klaster 2 & Tim SKM', inms.map(function (x) { return { lbl: x.code, sub: x.tim, val: x.activeVal || 0, col: x.status === 'Tercapai' ? '#0f766e' : '#d97706' }; }), '') });

    // BAB III (LANDSCAPE): PENETAPAN & MONITORING [IMPP] (BULANAN & TW TERPISAH)
    var o3 = getSectionOrient(d, 'i3', 'landscape');
    blocks.push({ anchorId: 'ind-i3', orientation: o3, pageBreakBefore: shouldSeparateSection(d, 'i3', true), html: '<div class="ka-sec-header is-bab-style">BAB III<br>PENETAPAN &amp; MONITORING [IMPP] (KESEPAKATAN SEMUA TIM)</div>' });
    appendSchemaTableBlocks(blocks, d, 'impp_sel', d.imppSel || [], { key: 'i_impp_sel', babKey: 'i3', anc: 'ind-impp-sel', subHeader: 'A. Seleksi [IMPP] Lintas Tim (Metode 3H + 1P)', tableTitle: 'Tabel 3.1 Seleksi Kandidat [IMPP] Kesepakatan Semua Tim', withAutoChart: true });
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.imppProfil || [], { key: 'i_impp_prof', babKey: 'i3', anc: 'ind-impp-prof', subHeader: 'B. Profil Indikator [IMPP] Terpilih', tableTitle: 'Tabel 3.2 Profil Indikator Mutu Prioritas Puskesmas [IMPP]' });

    var oImMv = getSubOrient(d, 'i_impp_mv', 'i3', 'landscape');
    blocks.push({ anchorId: 'ind-impp-mv', orientation: oImMv, pageBreakBefore: shouldSeparateSection(d, 'i_impp_mv', false), html: '<div class="ka-sub-header">C. Tabel Capaian Bulanan [IMPP] (' + escapeHtml(pm.label) + ')</div>' });
    blocks.push(buildMonthlyOnlyTableBlock(d, d.imppMonthly, 'i_impp_mv', 'i3', 'ind-impp-mv', 'Tabel 3.3A Capaian Bulanan [IMPP] (' + pm.label + ' ' + c.tahun + ')', pm, 'induk'));
    blocks.push({ orientation: oImMv, html: '<div class="ka-sub-header">D. Tabel Rekapitulasi Triwulanan [IMPP] (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push(buildTriwulanOnlyTableBlock(d, d.imppMonthly, 'i_impp_mv', 'i3', 'ind-impp-mv', 'Tabel 3.3B Rekapitulasi Triwulanan [IMPP] (' + pm.short + ' ' + c.tahun + ')', pm, 'induk'));
    blocks.push({ orientation: oImMv, html: buildMonitoringChartSvgHtml({ monthlyRows: d.imppMonthly, chartType: 'control', chartTitle: 'CONTROL CHART TREN [IMPP] (' + pm.short + ' ' + c.tahun + ')', chartUnit: '%' }, pm.key) });

    // BAB IV (LANDSCAPE): 10 TABEL MONEV TERPISAH DENGAN PROGRES BERJENJANG TW I -> AKTIF
    var o4 = getSectionOrient(d, 'i4', 'landscape'), twIdx = pm.twCount - 1, twKs = ['tw1','tw2','tw3','tw4'], pKs = ['tw1','tw2','tw3','tahunan'];
    blocks.push({ anchorId: 'ind-i4', orientation: o4, pageBreakBefore: shouldSeparateSection(d, 'i4', true), html: '<div class="ka-sec-header is-bab-style">BAB IV<br>MONITORING &amp; EVALUASI TERPISAH PER KELOMPOK MUTU (' + escapeHtml(pm.docTag) + ')</div>' });

    // A. INM
    _buildGroupMonevTableBlocks(blocks, o4, 'A', 'Kelompok [INM] (6 Indikator Nasional Mutu)', inms.map(function (x) {
        var td = state.tabs[x.tabId], ev = (td.triwulanEval && td.triwulanEval[twIdx]) || {};
        var prog = ['TW I','TW II','TW III','TW IV'].slice(0, pm.twCount).map(function (lb, k) { return lb + ': ' + fmtOptVal(x[twKs[k]]) + (x[twKs[k]] !== null ? x.unit : ''); }).join(' → ');
        return [x.code + ' (' + x.tim + ')\n' + x.nama, prog + '\n(Target >=' + formatNumberID(x.target) + x.unit + ' — ' + x.status + ')', ev.hambatan || '-', ev.kesimpulan || '-', ev.caraMengatasi || '-'];
    }), 'row-inm');

    // B. IMPP
    var lkEv = (state.tabs.lintas.triwulanEval && state.tabs.lintas.triwulanEval[twIdx]) || {};
    _buildGroupMonevTableBlocks(blocks, o4, 'B', 'Kelompok [IMPP] (Indikator Mutu Prioritas Puskesmas)', (d.imppMonthly || []).map(function (r) {
        return [pm.short + '\n' + (r.nama || 'IMPP'), _formatProgressionChain(r, pm), lkEv.hambatan || '-', lkEv.kesimpulan || '-', lkEv.caraMengatasi || '-'];
    }), 'row-impp');

    // C. IMPEL (5 Klaster ILP)
    _buildGroupMonevTableBlocks(blocks, o4, 'C', 'Kelompok [IMPEL] (Tim Mutu Klaster 1 s.d. Lintas Klaster)', ['klaster1','klaster2','klaster3','klaster4','lintas'].map(function (tid) {
        var td = state.tabs[tid], tDef = getTabDef(tid), ev = (td.triwulanEval && td.triwulanEval[twIdx]) || {};
        var prog = ['TW I','TW II','TW III','TW IV'].slice(0, pm.twCount).map(function (lb, k) { return lb + ': ' + computePeriodStats(td.monthlyRows, pKs[k]).avg + '%'; }).join(' → ');
        var stNow = computePeriodStats(td.monthlyRows, pm.key);
        return [tDef.short + ' (' + pm.short + ')', prog + '\n(Tercapai: ' + stNow.met + '/' + stNow.measured + ')', ev.hambatan || '-', ev.kesimpulan || '-', ev.caraMengatasi || '-'];
    }), 'row-impel');

    // D–J. PPI, KP, MFK, K3, ManRisk, SKM, Audit Internal
    [['D','ppi','Tim Teknis PPI (3 ICRA, INM 1–2 & 5 Laporan Rutin)'],
     ['E','kp','Tim Teknis Keselamatan Pasien (7 Std, 7 Lkg, 6 SKP, IKP & Budaya)'],
     ['F','mfk','Tim Teknis MFK (HVA Kaiser & 7 Indikator Utama MFK)'],
     ['G','k3','Tim Teknis K3 (HRA, MCU/Kebugaran & 11 Indikator K3)'],
     ['H','manrisk','Tim Teknis Manajemen Risiko (Profil Risiko, Risiko Reaktif & FMEA)'],
     ['I','skm','Tim Teknis SKM & Pengaduan (9 Unsur & SLA Keluhan)'],
     ['J','audit','Tim Audit Internal & Tindak Lanjut RTM (Audit SOP INM/IMPP/IMPEL)']
    ].forEach(function (cfg) {
        var td = state.tabs[cfg[1]], evs = (td.triwulanEval || createDefaultTriwulanEval(c.tahun)).slice(0, pm.twCount);
        _buildGroupMonevTableBlocks(blocks, o4, cfg[0], cfg[2], evs.map(function (ev, i) {
            var qLines = (td.monthlyRows || []).map(function (mr) {
                var tw = calcMonevTriwulan(mr, pKs[i]);
                return '• ' + mr.nama.replace(/^\[(INM\s*\d*|IMPP|IMPEL|TEKNIS)\]\s*/i, '').slice(0, 32) + ': ' + fmtOptVal(tw[twKs[i]]) + (mr.unit || '') + ' (Tgt ' + fmtOptVal(mr.target) + (mr.unit || '') + ')';
            });
            return [ev.periode, qLines.join('\n') || '-', ev.hambatan || '-', ev.kesimpulan || '-', ev.caraMengatasi || '-'];
        }), '');
    });

    // BAB V (PORTRAIT): ANALISIS ILP, EVALUASI PERIODE, REKOMENDASI RTM & PENUTUP (SPESIFIK PERIODE AKTIF)
    var o5 = getSectionOrient(d, 'i5', 'portrait');
    blocks.push({ anchorId: 'ind-i5', orientation: o5, pageBreakBefore: shouldSeparateSection(d, 'i5', true), html: '<div class="ka-sec-header is-bab-style">BAB V<br>ANALISIS ILP, REKOMENDASI RTM &amp; PENUTUP</div>' });
    [['A. Analisis Kinerja Mutu Lintas 5 Klaster ILP (' + pm.short + ')', pNarr.analisisIlp], ['B. Evaluasi Capaian Periode ' + pm.short, pNarr.evaluasiPeriode], ['C. Rekomendasi & Tindak Lanjut RTM (' + pm.short + ')', pNarr.rekomendasiRtm], ['D. Penutup', d.penutup]].forEach(function (sec) {
        blocks.push({ orientation: o5, html: '<div class="ka-sub-header">' + escapeHtml(sec[0]) + '</div>' });
        parseRichTextToBlocks(sec[1] || '(Belum diisi)', true, o5).forEach(function (b) { blocks.push(b); });
    });
    if (o.showTtdAkhir) blocks.push({ anchorId: 'anchor-ttd', orientation: o5, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });

    // LAMPIRAN HASIL RTM PER TRIWULAN (TW I -> RTM I; TW II -> RTM I–II; TW III -> RTM I–III; TAHUNAN -> RTM I–IV)
    if (!Array.isArray(d.rtmRecords) || !d.rtmRecords.length) d.rtmRecords = buildAutoRtmRecordsFromTabs();
    var activeRtms = (d.showRtmLampiran !== false) ? d.rtmRecords.slice(0, pm.twCount) : [];
    var custLamps = d.lampirans || [], totalLamps = activeRtms.length + custLamps.length;
    var rtmOrient = getSectionOrient(d, 'rtm_lamp', 'landscape'), lampTocs = [];

    activeRtms.forEach(function (rec, rIdx) {
        var lb = totalLamps === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(rIdx));
        var anc = rIdx === 0 ? 'ind-rtm-lamp' : ('ind-rtm-' + rIdx);
        blocks.push({ anchorId: anc, orientation: rtmOrient, pageBreakBefore: true, html: '<div class="book-lamp-header">' + lb + '<br>HASIL ' + escapeHtml(rec.nomor.toUpperCase()) + '</div>' });
        blocks.push({
            orientation: rtmOrient,
            html: '<table class="rtm-box-meta">' +
                '<tr><td style="width:22%;font-weight:bold;">Judul RTM</td><td colspan="3" style="font-weight:bold;">' + escapeHtml(rec.judul) + '</td></tr>' +
                '<tr><td style="font-weight:bold;">Waktu / Periode</td><td style="width:28%;">' + escapeHtml(rec.tanggal) + '</td><td style="width:18%;font-weight:bold;">Tempat &amp; Pimpinan</td><td>' + escapeHtml(rec.tempat + ' — ' + rec.pimpinanRapat) + '</td></tr>' +
                '<tr><td style="font-weight:bold;">Fokus Pembahasan</td><td colspan="3">' + escapeHtml(rec.fokus) + '</td></tr></table>'
        });
        blocks.push({
            isTable: true, orientation: rtmOrient, tableClass: 'dense-table', tableTitle: 'Tabel Keputusan & Rencana Tindak Lanjut ' + rec.nomor,
            cols: ['No', 'Tim / Kelompok Mutu', 'Agenda Pembahasan RTM', 'Hasil Pembahasan / Capaian', 'Keputusan & RTL RTM', 'PJ', 'Tindak Lanjut Audit'],
            rows: (rec.items || []).map(function (it, ii) {
                var cat = inferIndicatorCategory({ nama: it.tim + ' ' + it.agenda });
                return { rowClass: categoryRowClass(cat), cells: [{ text: String(ii + 1), className: 'center-cell' }, { text: it.tim || '-', style: 'font-weight:bold;' }, it.agenda || '-', it.hasil || '-', it.rtl || '-', it.pj || '-', { text: it.auditNext || '-', className: 'center-cell' }] };
            })
        });
        blocks.push({ orientation: rtmOrient, html: '<div class="lamp-outro-note">Keputusan ' + escapeHtml(rec.nomor) + ' ini disahkan oleh Pimpinan dan Ketua Tim Mutu untuk dilaksanakan oleh seluruh 12 Tim Mutu serta diverifikasi tindak lanjutnya pada siklus Audit Internal &amp; RTM berikutnya.</div>' });
        lampTocs.push({ anc: anc, lbl: lb + ' &nbsp; HASIL ' + escapeHtml(rec.nomor.toUpperCase()) });
    });

    appendLampiransToBlocks(blocks, d, custLamps, 'ilamp', activeRtms.length, totalLamps);
    custLamps.forEach(function (lp, i) {
        var lb = totalLamps === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(activeRtms.length + i));
        lampTocs.push({ anc: 'ilamp-' + i, lbl: lb + (lp.judul ? ' &nbsp; ' + escapeHtml(lp.judul.toUpperCase()) : '') });
    });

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
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; MONITORING &amp; EVALUASI TERPISAH PER KELOMPOK MUTU', pageText: String(am['ind-i4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; ANALISIS ILP, REKOMENDASI RTM &amp; PENUTUP', pageText: String(am['ind-i5'] || 1) }
        );
        lampTocs.forEach(function (lt) { toc.push({ rowClass: 'toc-row-bab', titleHtml: lt.lbl, pageText: String(am[lt.anc] || 1) }); });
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
    var container = $('previewAreaContainer'); if (!container) return;
    var availW = Math.max(280, container.clientWidth - 46);
    container.querySelectorAll('.page-scale-wrap').forEach(function (wrap) {
        var pg = wrap.querySelector('.doc-page'); if (!pg) return;
        var natW = pg.offsetWidth || 794, natH = pg.offsetHeight || 1123;
        var scale = (currentPreviewZoom === 'fit') ? Math.min(1, availW / natW) : (parseFloat(currentPreviewZoom) || 1);
        pg.style.transform = Math.abs(scale - 1) < 0.002 ? '' : ('scale(' + scale.toFixed(4) + ')');
        wrap.style.width = Math.ceil(natW * scale) + 'px';
        wrap.style.height = Math.ceil(natH * scale) + 'px';
    });
}

function focusPreviewAnchor(anchorId, smooth) {
    if (!anchorId) return false;
    var container = $('previewAreaContainer'); if (!container) return false;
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
    var container = $('previewAreaContainer'); if (!container) return;
    var prevTop = container.scrollTop, prevLeft = container.scrollLeft;

    container.innerHTML = '';
    totalRenderedPages = (currentTabId === 'induk') ? renderIndukPreview(container) : renderMutuTabPreview(container, currentTabId);

    wrapPagesForZoom(container);
    applyPreviewZoom();

    var targetAnchor = (typeof focusAnchorId === 'string' && focusAnchorId) ? focusAnchorId : '';
    if (!targetAnchor || !focusPreviewAnchor(targetAnchor, false)) {
        container.scrollTop = prevTop; container.scrollLeft = prevLeft;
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
