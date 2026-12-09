// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.1 by Anwar Hidayat
// FILE 6/8 JS: js/mutu-renderer.js
// Pembaruan v4.1:
// - Cover s.d. Bab I & Penutup default Portrait; Bab II–IV & Lampiran Landscape
// - Proteksi anti-overflow otomatis bila tabel lebar diubah user ke Portrait
// - Warna fill berbeda & lencana jelas [INM], [IMPP], [IMPEL], [TEKNIS]
// - Tabel Bulanan & Tabel Triwulanan dipisah di Bab III (Tim & Induk)
// - 10 Tabel Monev terpisah per kelompok mutu (Hasil, Hambatan, Kesimpulan, RTL)
// - Lampiran Hasil RTM per Triwulan otomatis dari 12 Tab di Laporan Induk
// - Hapus "(PDSA Ringkas)", "(TW IV)", & ubah judul ke "Ringkasan Eksekutif"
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
// 1. MESIN PAGINASI 1 SECTION FLOW PER BAB & PROTEKSI ANTI-OVERFLOW PORTRAIT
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

// Memastikan tabel tidak pernah melewati batas lebar halaman Portrait/Landscape
function fitTableWithinBodyWidth(tblEl, bodyEl) {
    if (!tblEl || !bodyEl) return;
    var availW = bodyEl.clientWidth;
    if (!availW || tblEl.scrollWidth <= availW + 1) return;

    if (!tblEl.classList.contains('is-portrait-compact')) tblEl.classList.add('is-portrait-compact');
    if (tblEl.scrollWidth > availW + 1 && !tblEl.classList.contains('is-portrait-ultra')) tblEl.classList.add('is-portrait-ultra');
    if (tblEl.scrollWidth <= availW + 1) return;

    // Fallback akhir: skala proporsional agar 100% aman di dalam batas margin
    var ratio = Math.max(0.55, (availW - 1) / tblEl.scrollWidth);
    var wrap = tblEl.parentElement && tblEl.parentElement.classList.contains('table-scale-wrap') ? tblEl.parentElement : null;
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'table-scale-wrap';
        tblEl.parentNode.insertBefore(wrap, tblEl);
        wrap.appendChild(tblEl);
    }
    tblEl.style.transformOrigin = 'top left';
    tblEl.style.transform = 'scale(' + ratio.toFixed(4) + ')';
    tblEl.style.width = Math.ceil(availW / ratio) + 'px';
    wrap.style.height = Math.ceil(tblEl.offsetHeight * ratio) + 'px';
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

            var isPort = (currentOrient !== 'landscape');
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
                        if (capNode) currentBody.appendChild(capNode);
                        currentBody.appendChild(tblEl);
                        if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;
                    } else if (tbodyEl.children.length > 1) {
                        tbodyEl.removeChild(tr);
                        fitTableWithinBodyWidth(tblEl, currentBody);
                        openNewPage(currentOrient);
                        tblEl = createTableSkeleton(cols, blk.tableClass, currentOrient !== 'landscape');
                        tbodyEl = tblEl.querySelector('tbody');
                        tbodyEl.appendChild(tr);
                        currentBody.appendChild(tblEl);
                    }
                }
            }
            fitTableWithinBodyWidth(tblEl, currentBody);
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
        '<div class="tqm-highlight-box" style="margin-top:1.8mm;margin-bottom:0;"><div class="tqm-highlight-title">Ringkasan Eksekutif</div><div class="tqm-highlight-body">' + escapeHtml(nar) + '</div></div>' +
    '</div>';
}

// ==========================================================================
// 3. TABEL BULANAN TERPISAH, TABEL TRIWULANAN TERPISAH, SKEMA & LAMPIRAN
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

// TABEL A (BAB III): KHUSUS CAPAIAN BULANAN (TERPISAH DARI TABEL TRIWULANAN) + WARNA FILL INM/IMPP
function buildPeriodMonthlyOnlyTableBlock(docObj, monthlyRows, tabId, key, babKey, anc, tableTitle, pm) {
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

// TABEL B (BAB III): KHUSUS REKAP TRIWULANAN (TERPISAH DARI TABEL BULANAN) + WARNA FILL INM/IMPP
function buildPeriodQuarterlyOnlyTableBlock(docObj, monthlyRows, tabId, key, babKey, anc, tableTitle, pm) {
    var orient = getSubOrient(docObj, key, babKey, 'landscape');
    var twCols = ['TW I', 'TW II', 'TW III', 'TW IV'].slice(0, pm.twCount);
    var cols = ['No', 'Kategori', 'Indikator Mutu', 'Target'].concat(twCols);
    if (pm.twCount === 4) cols.push('Rata2 Tahunan');
    cols.push('Status ' + pm.short);

    var rows = (monthlyRows || []).length ? monthlyRows.map(function (r, i) {
        var cat = inferIndicatorCategory(r, tabId);
        var tw = calcMonevTriwulan(r, pm.key);
        var met = tw.activeVal !== null && tw.activeVal >= (parseFloat(r.target) || 0);
        var stTxt = tw.activeVal === null ? 'Belum Ada Data' : (met ? 'Tercapai' : 'Belum Tercapai');
        var cs = [
            { text: String(i + 1), className: 'center-cell' },
            { rawHtml: categoryBadgeHtml(cat), className: 'center-cell' },
            { text: r.nama || '-', style: (cat === 'INM' || cat === 'IMPP') ? 'font-weight:bold;' : '' },
            { text: fmtOptVal(r.target) + (r.unit || ''), className: 'center-cell' }
        ];
        ['tw1', 'tw2', 'tw3', 'tw4'].slice(0, pm.twCount).forEach(function (k, idx) {
            var isCur = (idx === pm.twCount - 1);
            cs.push({ text: fmtOptVal(tw[k]) + (tw[k] !== null ? (r.unit || '') : ''), className: 'center-cell', style: isCur ? 'font-weight:bold;' : '' });
        });
        if (pm.twCount === 4) cs.push({ text: fmtOptVal(tw.thn) + (tw.thn !== null ? (r.unit || '') : ''), className: 'center-cell', style: 'font-weight:bold;' });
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
        var rClass = '';
        if (secKey === 'inm_tim') rClass = 'row-inm';
        else if (secKey === 'impp_sel' && r.sepakat) rClass = 'row-impp';
        else if (secKey === 'profil_mutu') rClass = categoryRowClass(r.kat || inferIndicatorCategory(r, docObj.id));
        else if (secKey === 'impel_ilp') rClass = 'row-impel';

        var cells = [{ text: String(i + 1), className: 'center-cell' }];
        visibleFields.forEach(function (f) {
            if (secKey === 'profil_mutu' && f.k === 'kat') {
                cells.push({ rawHtml: categoryBadgeHtml(r.kat || inferIndicatorCategory(r, docObj.id)), className: 'center-cell' });
                return;
            }
            var val = f.t === 'chk' ? (r[f.k] ? 'Ya' : 'Tidak') : (r[f.k] !== undefined && r[f.k] !== '' ? String(r[f.k]) : '-');
            var cls = (f.t === 'ro' || f.k === 'grd' || f.k === 'kat' || f.k === 'ver' || f.k === 'st') ? getRiskBandClass(val) : (f.t === 'num' || f.t === 'chk' ? 'center-cell' : '');
            cells.push({ text: val, className: cls });
        });
        return { anchorId: opts.anc + '-' + i, rowClass: rClass, cells: cells };
    }) : _emptyTableRow(cols.length);

    if (secKey === 'rutin_skm_9' && rows.length) {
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
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kandidat || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SELEKSI [IMPP] KESEPAKATAN SEMUA TIM (3H + 1P)', 'Urutan Skor Prioritas Kandidat IMPP Puskesmas', '') });
        } else if (secKey === 'mfk_hva') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kjd || '-', val: parseNumericVal(r.ris) }; }), 'PARETO PERSENTASE RISIKO HVA (KAISER PERMANENTE)', 'Urutan Ancaman Bahaya MFK dari Risiko Tertinggi', '%') });
        } else if (secKey === 'mr_fmea') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.mod || r.prs || '-', val: parseNumericVal(r.rpn) }; }), 'PARETO SKOR RPN FMEA AWAL', 'Prioritas Proses Berisiko Tinggi Berdasarkan RPN (S × O × D)', '') });
        } else if (secKey === 'icra_prg') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.risiko || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SKOR RISIKO ICRA PROGRAM PPI', 'Urutan Risiko Infeksi Berdasarkan Probabilitas × Dampak × Sistem', '') });
        } else if (secKey === 'rutin_skm_9') {
            blocks.push({ orientation: orient, html: buildComparisonBarSvgHtml('GRAFIK NILAI IKM 9 UNSUR PELAYANAN [INM 6 — SKM]', 'Standar PermenPANRB 14/2017 (Skala 0–100)', rows.map(function (r) { return { lbl: r.kd || '-', sub: (r.uns || '').slice(0, 12), val: parseNumericVal(r.ikm), col: '#0f766e' }; }), '') });
        }
    }
}

function appendLampiransToBlocks(blocks, docObj, lampirans, anchorPrefix, startIdxOffset, forcedTotalCount) {
    var lamps = lampirans || [], offset = startIdxOffset || 0;
    var totalAll = forcedTotalCount !== undefined ? forcedTotalCount : (offset + lamps.length);
    lamps.forEach(function (lp, li) {
        var orient = normalizeOrientation(lp.orientation || 'landscape'), anc = (anchorPrefix || 'lamp') + '-' + li;
        var sep = shouldSeparateSection(docObj, anc, true);
        var lbl = totalAll === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(offset + li));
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
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: oB1, html: buildExecSummaryCardHtml(tabId, d.ringkasanNarasi) });

    // BAB I: PENDAHULUAN (DEFAULT PORTRAIT — 1 SECTION FLOW)
    blocks.push({ anchorId: 'bab1', orientation: oB1, pageBreakBefore: (o.showRingkasan !== false), html: '<div class="ka-sec-header is-bab-style">BAB I<br>PENDAHULUAN</div>' });
    [['b1-latar', 'A. Latar Belakang', d.pendahuluan.latarBelakang], ['b1-tujuan', 'B. Tujuan', d.pendahuluan.tujuan], ['b1-dasar', 'C. Dasar Hukum dan Regulasi', d.pendahuluan.dasarHukum]].forEach(function (sub) {
        blocks.push({ anchorId: sub[0], orientation: oB1, html: '<div class="ka-sub-header">' + sub[1] + '</div>' });
        var ps = parseRichTextToBlocks(sub[2], true, oB1);
        (ps.length ? ps : [{ orientation: oB1, html: '<p class="doc-para"><i>(Belum diisi)</i></p>' }]).forEach(function (b) { blocks.push(b); });
    });

    // BAB II: PROFIL, TARGET & MANDATORI AWAL TAHUN (DEFAULT LANDSCAPE — 1 SECTION FLOW)
    var oB2 = getSectionOrient(d, 'bab2', 'landscape'), b2Ltr = 65;
    blocks.push({ anchorId: 'bab2', orientation: oB2, pageBreakBefore: shouldSeparateSection(d, 'bab2', true), html: '<div class="ka-sec-header is-bab-style">BAB II<br>PROFIL, TARGET INDIKATOR &amp; MANDATORI AWAL TAHUN</div>' });
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.profilIndikator || [], {
        key: 'profil_mutu', babKey: 'bab2', anc: 'profil-mutu',
        subHeader: String.fromCharCode(b2Ltr++) + '. Profil &amp; Target Indikator Mutu ' + escapeHtml(t.short) + ' (INM / IMPP / IMPEL / Teknis)',
        tableTitle: 'Tabel 2.1 Profil & Target Indikator Mutu ' + t.short + ' (Kuning = INM, Biru = IMPP, Hijau = IMPEL)'
    });
    (t.mandSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
        appendSchemaTableBlocks(blocks, d, secKey, d.specs[secKey] || [], {
            key: 'sec_' + secKey, babKey: 'bab2', anc: 'sec-' + secKey,
            subHeader: String.fromCharCode(b2Ltr++) + '. ' + escapeHtml(sc.title),
            tableTitle: 'Tabel 2.' + (idx + 2) + ' ' + sc.title,
            withAutoChart: true
        });
    });

    // BAB III: CAPAIAN BULANAN (TERPISAH), REKAP TW (TERPISAH) & LAPORAN RUTIN AKTUAL (DEFAULT LANDSCAPE)
    var oB3 = getSectionOrient(d, 'bab3', 'landscape'), b3Ltr = 65;
    var mvOrient = getSubOrient(d, 'monev_monthly', 'bab3', 'landscape');
    var twRecOrient = getSubOrient(d, 'monev_tw_recap', 'bab3', 'landscape');

    blocks.push({ anchorId: 'bab3', orientation: oB3, pageBreakBefore: shouldSeparateSection(d, 'bab3', true), html: '<div class="ka-sec-header is-bab-style">BAB III<br>CAPAIAN INDIKATOR &amp; LAPORAN RUTIN (' + escapeHtml(pm.docTag) + ')</div>' });

    // A. TABEL BULANAN TERPISAH
    blocks.push({ anchorId: 'monev-monthly', orientation: mvOrient, pageBreakBefore: shouldSeparateSection(d, 'monev_monthly', false), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Capaian Indikator Mutu Bulanan (' + escapeHtml(pm.label) + ')</div>' });
    blocks.push(buildPeriodMonthlyOnlyTableBlock(d, d.monthlyRows, tabId, 'monev_monthly', 'bab3', 'monev-row', 'Tabel 3.1 Capaian Indikator Mutu Bulanan ' + t.short + ' (' + pm.label + ' ' + c.tahun + ')', pm));

    // B. TABEL REKAP TRIWULANAN TERPISAH + GRAFIK TREN
    blocks.push({ anchorId: 'monev-tw-recap', orientation: twRecOrient, pageBreakBefore: shouldSeparateSection(d, 'monev_tw_recap', false), html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Rekapitulasi Capaian Indikator Mutu Triwulanan (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push(buildPeriodQuarterlyOnlyTableBlock(d, d.monthlyRows, tabId, 'monev_tw_recap', 'bab3', 'monev-twr', 'Tabel 3.2 Rekapitulasi Capaian Triwulanan ' + t.short + ' (' + pm.short + ' ' + c.tahun + ')', pm));
    if (d.showChart !== false) {
        blocks.push({ anchorId: 'monev-chart', orientation: twRecOrient, html: buildMonitoringChartSvgHtml({ monthlyRows: d.monthlyRows, chartType: d.chartType }, pm.key) });
    }

    // C dst. LAPORAN RUTIN / CAPAIAN AKTUAL MANDATORI TIM
    (t.rutinSecs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
        if (secKey === 'rutin_kp_budaya' && pm.twCount < 4) {
            blocks.push({ anchorId: 'rutin-rutin_kp_budaya', orientation: oB3, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Hasil Survei Budaya Keselamatan Pasien</div>' });
            blocks.push({ orientation: oB3, html: '<p class="doc-para"><i>Survei Budaya Keselamatan Pasien dilaksanakan 1 (satu) kali setahun dan hasil capaiannya dilaporkan lengkap pada Laporan Tahunan.</i></p>' });
            return;
        }
        appendSchemaTableBlocks(blocks, d, secKey, (d.rutin && d.rutin[secKey]) || [], {
            key: 'rutin_' + secKey, babKey: 'bab3', anc: 'rutin-' + secKey,
            subHeader: String.fromCharCode(b3Ltr++) + '. ' + escapeHtml(sc.title) + ' (' + escapeHtml(pm.short) + ')',
            tableTitle: 'Tabel 3.' + (idx + 3) + ' ' + sc.title,
            filterPeriodRows: (secKey !== 'rutin_skm_9' && secKey !== 'rutin_kp_std' && secKey !== 'rutin_kp_skp'),
            withAutoChart: (secKey === 'rutin_skm_9')
        });
    });

    // BAB IV: MONITORING & EVALUASI PER TRIWULAN (HASIL, HAMBATAN, KESIMPULAN, RTL) — DEFAULT LANDSCAPE
    var oB4 = getSectionOrient(d, 'bab4', 'landscape');
    var oTw4 = getSubOrient(d, 'monev_tw', 'bab4', 'landscape');
    var oRtl4 = getSubOrient(d, 'pdsa_sec', 'bab4', 'landscape');
    var r0 = (d.monthlyRows || [])[0], tw0 = r0 ? calcMonevTriwulan(r0, 'tahunan') : {}, twKs = ['tw1', 'tw2', 'tw3', 'tw4'];
    var twList = ((d.triwulanEval && d.triwulanEval.length) ? d.triwulanEval : createDefaultTriwulanEval(c.tahun)).slice(0, pm.twCount);

    blocks.push({ anchorId: 'bab4', orientation: oB4, pageBreakBefore: shouldSeparateSection(d, 'bab4', true), html: '<div class="ka-sec-header is-bab-style">BAB IV<br>MONITORING, EVALUASI &amp; RENCANA TINDAK LANJUT (' + escapeHtml(pm.docTag) + ')</div>' });
    blocks.push({ anchorId: 'monev-tw', orientation: oTw4, pageBreakBefore: shouldSeparateSection(d, 'monev_tw', false), html: '<div class="ka-sub-header">A. Monitoring &amp; Evaluasi Per Triwulan — Hasil Monitoring, Hambatan, Kesimpulan &amp; RTL</div>' });
    blocks.push({
        isTable: true, orientation: oTw4, tableClass: 'dense-table',
        tableTitle: 'Tabel 4.1 Monitoring & Evaluasi Mutu ' + t.short + ' per Triwulan (' + pm.label + ')',
        cols: ['Triwulan & Capaian', 'Ketepatan Pelaksanaan', 'Hasil Monitoring & Kesimpulan', 'Hambatan / Halangan', 'Rencana Tindak Lanjut (RTL)'],
        rows: twList.map(function (ev, i) {
            var capTxt = ev.periode + '\nCapaian: ' + fmtOptVal(tw0[twKs[i]]) + (r0 && r0.unit ? r0.unit : '') + (r0 ? (' (Tgt: ' + fmtOptVal(r0.target) + (r0.unit || '') + ')') : '');
            var ket = 'Waktu: ' + (ev.tepatWaktu ? 'Tepat' : 'Tidak') + '\nMetode: ' + (ev.tepatMetode ? 'Tepat' : 'Tidak') + '\nSasaran: ' + (ev.tepatSasaran ? 'Tepat' : 'Tidak') + '\nTempat: ' + (ev.tepatTempat ? 'Tepat' : 'Tidak');
            return { anchorId: 'monev-tw-' + i, cells: [{ text: capTxt, style: 'font-weight:bold;' }, ket, ev.kesimpulan || '-', ev.hambatan || '-', ev.caraMengatasi || '-'] };
        })
    });

    var rtlShown = (d.pdsaRows || []).filter(function (r) { return _isTextInActivePeriod(r.periode, pm.twCount); });
    blocks.push({ anchorId: 'pdsa-sec', orientation: oRtl4, pageBreakBefore: shouldSeparateSection(d, 'pdsa_sec', false), html: '<div class="ka-sub-header">B. Matriks Analisis Kesenjangan, Tindak Lanjut (RTL) &amp; Evaluasi Hasil</div>' });
    blocks.push({
        isTable: true, orientation: oRtl4, tableClass: 'dense-table', tableTitle: 'Tabel 4.2 Matriks Analisis Kesenjangan & Rencana Tindak Lanjut (' + pm.short + ')',
        cols: ['No', 'Periode', 'Indikator / Temuan', 'Capaian vs Target', 'Penyebab & Hambatan', 'Rencana Tindak Lanjut (RTL) & PJ', 'Hasil Evaluasi', 'Status'],
        rows: rtlShown.length ? rtlShown.map(function (r, i) {
            return { anchorId: 'pdsa-row-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, { text: r.periode || '-', className: 'center-cell' }, r.indikator || '-', r.capaianVsTarget || '-', r.penyebab || '-', (r.rtl || '-') + (r.pj ? ('\nPJ: ' + r.pj) : ''), r.evaluasi || '-', { text: r.status || '-', className: getRiskBandClass(r.status) }] };
        }) : _emptyTableRow(8, 'Seluruh indikator pada periode ini telah mencapai target.')
    });

    // BAB V: REKOMENDASI & PENUTUP (DEFAULT PORTRAIT — MENYATU TTD)
    var oB5 = getSectionOrient(d, 'bab5', 'portrait');
    blocks.push({ anchorId: 'bab5', orientation: oB5, pageBreakBefore: shouldSeparateSection(d, 'bab5', true), html: '<div class="ka-sec-header is-bab-style">BAB V<br>REKOMENDASI &amp; PENUTUP</div>' });
    blocks.push({ orientation: oB5, html: '<div class="ka-sub-header">A. Rekomendasi Perbaikan / Revisi SOP &amp; Usulan RTM</div>' });
    parseRichTextToBlocks(d.rekomendasiSop || '(Belum diisi)', true, oB5).forEach(function (b) { blocks.push(b); });
    blocks.push({ orientation: oB5, html: '<div class="ka-sub-header">B. Penutup</div>' });
    parseRichTextToBlocks(d.penutup || 'Demikian laporan ini disusun.', true, oB5).forEach(function (b) { blocks.push(b); });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: oB5, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, d.pj || c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    // LAMPIRAN INSTRUMEN PENGUKURAN AKREDITASI (DEFAULT LANDSCAPE)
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
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; PROFIL, TARGET INDIKATOR &amp; MANDATORI AWAL TAHUN', pageText: String(am['bab2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; CAPAIAN INDIKATOR &amp; LAPORAN RUTIN (' + escapeHtml(pm.short) + ')', pageText: String(am['bab3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; MONITORING, EVALUASI &amp; RENCANA TINDAK LANJUT', pageText: String(am['bab4'] || 1) },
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
// 5. HELPER 10 TABEL MONEV TERPISAH DI LAPORAN INDUK (BAB IV)
//    (INM, IMPP, IMPEL, PPI, KP, MFK, K3, ManRisk, SKM, Audit Internal)
// ==========================================================================

function _buildTeamTwMonevRows(tabId, pm) {
    var td = state.tabs[tabId], r0 = (td.monthlyRows || [])[0], tw0 = r0 ? calcMonevTriwulan(r0, 'tahunan') : {}, twKs = ['tw1', 'tw2', 'tw3', 'tw4'];
    var evs = ((td.triwulanEval && td.triwulanEval.length) ? td.triwulanEval : createDefaultTriwulanEval(state.cfg.tahun)).slice(0, pm.twCount);
    return evs.map(function (ev, i) {
        return [
            { text: ev.tw + '\n(' + fmtOptVal(tw0[twKs[i]]) + (r0 && r0.unit ? r0.unit : '') + ')', className: 'center-cell', style: 'font-weight:bold;' },
            ev.kesimpulan || '-',
            ev.hambatan || '-',
            'Waktu:' + (ev.tepatWaktu ? 'Ya' : 'Tdk') + ', Metode:' + (ev.tepatMetode ? 'Ya' : 'Tdk') + ', Sasaran:' + (ev.tepatSasaran ? 'Ya' : 'Tdk') + '. ' + (ev.kesimpulan || '').slice(0, 90),
            ev.caraMengatasi || '-'
        ];
    });
}

function appendIndukSeparatedMonevBlocks(blocks, orient, pm) {
    var c = state.cfg, secIdx = 65;

    function pushMonevGroup(subTitle, tblTitle, rows, rowClass) {
        blocks.push({ orientation: orient, html: '<div class="ka-sub-header">' + String.fromCharCode(secIdx++) + '. ' + subTitle + '</div>' });
        blocks.push({
            isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: tblTitle,
            cols: ['Periode / Unit', 'Hasil Monitoring', 'Hambatan', 'Kesimpulan', 'Rencana Tindak Lanjut (RTL)'],
            rows: rows.length ? rows.map(function (rw) {
                return rowClass ? { rowClass: rowClass, cells: rw } : rw;
            }) : _emptyTableRow(5)
        });
    }

    // 1. MONEV KHUSUS [INM] (6 INDIKATOR NASIONAL MUTU)
    var inms = collectCumulativeInmRows(pm.key);
    pushMonevGroup(
        'Monitoring &amp; Evaluasi Kelompok [INM] — 6 Indikator Nasional Mutu (' + escapeHtml(pm.short) + ')',
        'Tabel 4.1 Monitoring & Evaluasi [INM] (' + pm.label + ' ' + c.tahun + ')',
        inms.map(function (x) {
            var td = state.tabs[x.tabId], ev = (td.triwulanEval && td.triwulanEval[pm.twCount - 1]) || {};
            return [
                { rawHtml: categoryBadgeHtml('INM') + '<strong>' + escapeHtml(x.code) + '</strong> (' + escapeHtml(x.tim) + ')', style: 'font-weight:bold;' },
                x.nama + ': Capaian ' + pm.short + ' = ' + fmtOptVal(x.activeVal) + x.unit + ' (Target >= ' + formatNumberID(x.target) + x.unit + ')',
                ev.hambatan || 'Tidak ada hambatan kritis',
                'Status ' + pm.short + ': ' + x.status + '. ' + (ev.kesimpulan || ''),
                ev.caraMengatasi || 'Pertahankan monitoring bulanan & kepatuhan SOP'
            ];
        }),
        'row-inm'
    );

    // 2. MONEV KHUSUS [IMPP]
    var imppR0 = (state.induk.imppMonthly || [])[0], imppTw = imppR0 ? calcMonevTriwulan(imppR0, 'tahunan') : {}, lkEvs = (state.tabs.lintas.triwulanEval || []).slice(0, pm.twCount), twKs = ['tw1', 'tw2', 'tw3', 'tw4'];
    pushMonevGroup(
        'Monitoring &amp; Evaluasi Kelompok [IMPP] — Indikator Mutu Prioritas Puskesmas (' + escapeHtml(pm.short) + ')',
        'Tabel 4.2 Monitoring & Evaluasi [IMPP] (' + pm.label + ' ' + c.tahun + ')',
        lkEvs.map(function (ev, i) {
            var val = imppR0 ? fmtOptVal(imppTw[twKs[i]]) + (imppR0.unit || '%') : '-';
            var met = imppR0 && imppTw[twKs[i]] !== null && imppTw[twKs[i]] >= imppR0.target;
            return [
                { rawHtml: categoryBadgeHtml('IMPP') + '<strong>' + escapeHtml(ev.tw) + '</strong>', className: 'center-cell' },
                (imppR0 ? imppR0.nama : 'IMPP') + ': ' + val + ' (Target >= ' + (imppR0 ? imppR0.target : 95) + '%)',
                ev.hambatan || '-',
                (met ? 'Tercapai. ' : 'Belum Tercapai. ') + (ev.kesimpulan || ''),
                ev.caraMengatasi || '-'
            ];
        }),
        'row-impp'
    );

    // 3. MONEV KHUSUS [IMPEL] 5 KLASTER ILP
    pushMonevGroup(
        'Monitoring &amp; Evaluasi Kelompok [IMPEL] — 5 Klaster ILP (' + escapeHtml(pm.short) + ')',
        'Tabel 4.3 Monitoring & Evaluasi [IMPEL] 5 Klaster ILP (' + pm.label + ' ' + c.tahun + ')',
        ['klaster1', 'klaster2', 'klaster3', 'klaster4', 'lintas'].map(function (tid) {
            var tDef = getTabDef(tid), td = state.tabs[tid], st = computePeriodStats(td.monthlyRows, pm.key);
            var ev = (td.triwulanEval && td.triwulanEval[pm.twCount - 1]) || {};
            return [
                { rawHtml: categoryBadgeHtml('IMPEL') + '<strong>' + escapeHtml(tDef.short) + '</strong>' },
                'Rata-rata ' + pm.short + ': ' + st.avg + '% (' + st.met + '/' + st.measured + ' indikator tercapai)',
                ev.hambatan || '-',
                ev.kesimpulan || '-',
                ev.caraMengatasi || '-'
            ];
        }),
        'row-impel'
    );

    // 4 s.d. 10. MONEV TERPISAH PER TIM TEKNIS (PPI, KP, MFK, K3, MANRISK, SKM, AUDIT INTERNAL)
    [
        ['ppi', 'Tim PPI (3 ICRA, HAIs, Audit, Pajanan, Diklat & KLB)', 'Tabel 4.4'],
        ['kp', 'Tim Keselamatan Pasien (7 Std/Lkg, 6 SKP, IKP & Budaya KP)', 'Tabel 4.5'],
        ['mfk', 'Tim MFK (HVA Kaiser, Inspeksi & 7 Indikator Utama MFK)', 'Tabel 4.6'],
        ['k3', 'Tim K3 (HRA, Inspeksi, MCU/Kebugaran, KAK/PAK & 11 Indikator K3)', 'Tabel 4.7'],
        ['manrisk', 'Tim Manajemen Risiko (Profil Risiko, Risiko Reaktif & FMEA)', 'Tabel 4.8'],
        ['skm', 'Tim SKM & Pengaduan (9 Unsur SKM & SLA Keluhan)', 'Tabel 4.9'],
        ['audit', 'Tim Audit Internal (Audit SOP INM/IMPP/IMPEL & LKS)', 'Tabel 4.10']
    ].forEach(function (grp) {
        pushMonevGroup(
            'Monitoring &amp; Evaluasi ' + escapeHtml(grp[1]) + ' (' + escapeHtml(pm.short) + ')',
            grp[2] + ' Monitoring & Evaluasi ' + grp[1] + ' (' + pm.label + ')',
            _buildTeamTwMonevRows(grp[0], pm),
            ''
        );
    });
}

// ==========================================================================
// 6. RENDERER TAB 13: LAPORAN INDUK KETUA TIM MUTU + LAMPIRAN RTM PER TRIWULAN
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
            docKind: 'Laporan Induk Ketua Tim Mutu (IMPP, 6 INM & RTM)', judul: d.judul, pj: c.pjJabatan, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: mods.filter(function (m) { return isTabFilled(m.id); }).length + '/12 Tim Mutu | ' + inmOk + '/6 INM Tercapai pada ' + pm.short,
            statement: 'Laporan Induk Mutu Periode ' + pm.label + ' Tahun ' + c.tahun + ' ini menyatukan kinerja 12 Tim Mutu, monitoring IMPP kesepakatan semua tim, rekap kumulatif 6 INM, serta hasil Rapat Tinjauan Manajemen ' + c.puskesmas + '.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });

    var blocks = [];
    // HALAMAN 1 (PORTRAIT): KOP + JUDUL + META + RINGKASAN EKSEKUTIF
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: 'portrait', html: buildKopHtml() });
    blocks.push({ anchorId: o.showKop ? '' : 'anchor-kop', orientation: 'portrait', html: '<div class="ka-header-title-block"><div class="ka-header-kind">LAPORAN INDUK KETUA TIM MUTU PUSKESMAS</div><div class="ka-header-title">' + escapeHtml((d.judul || '').toUpperCase()) + '</div><div class="ka-header-sub">' + escapeHtml(d.subjudul || '') + '</div></div>' });
    blocks.push({ orientation: 'portrait', html: '<table class="ka-meta-strip"><tr><td style="width:52%;"><strong>Ketua Tim Mutu:</strong> ' + escapeHtml(c.pjNama) + '</td><td style="width:48%;"><strong>Periode:</strong> ' + escapeHtml(pm.label + ' ' + c.tahun) + '</td></tr></table>' });
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: 'portrait', html: buildExecSummaryCardHtml('induk', d.ringkasanNarasi) });

    // BAB I: STATUS & CAPAIAN 12 TIM MUTU (DEFAULT LANDSCAPE)
    var o1 = getSectionOrient(d, 'i1', 'landscape');
    blocks.push({ anchorId: 'ind-i1', orientation: o1, pageBreakBefore: shouldSeparateSection(d, 'i1', true), html: '<div class="ka-sec-header is-bab-style">BAB I<br>STATUS &amp; RINGKASAN CAPAIAN 12 TIM MUTU (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push({
        isTable: true, orientation: o1, tableClass: 'dense-table', tableTitle: 'Tabel 1. Rekapitulasi Kelengkapan & Capaian 12 Tim Mutu (' + pm.label + ')',
        cols: ['No', 'Tim Mutu / Program', 'Penanggung Jawab', 'Status', 'Capaian ' + pm.short, 'Aksi RTL'],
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

    // BAB II: KUMULATIF 6 [INM] NASIONAL (DEFAULT LANDSCAPE + FILL KUNING KHUSUS INM)
    var o2 = getSectionOrient(d, 'i2', 'landscape');
    var inmTwCols = ['TW I', 'TW II', 'TW III', 'TW IV'].slice(0, pm.twCount);
    var inmCols = ['Kode', 'Tim Pemilik', 'Indikator Nasional Mutu [INM] (PMK 30/2022)', 'Target'].concat(inmTwCols).concat(['Status ' + pm.short]);
    blocks.push({ anchorId: 'ind-i2', orientation: o2, pageBreakBefore: shouldSeparateSection(d, 'i2', true), html: '<div class="ka-sec-header is-bab-style">BAB II<br>REKAPITULASI KUMULATIF 6 INDIKATOR NASIONAL MUTU [INM]</div>' });
    blocks.push({
        isTable: true, orientation: o2, tableClass: 'dense-table', tableTitle: 'Tabel 2. Capaian Kumulatif 6 [INM] (' + pm.label + ') — Ditarik Otomatis dari Tim Pemilik',
        cols: inmCols,
        rows: inms.map(function (x) {
            var cs = [
                { rawHtml: categoryBadgeHtml('INM') + '<strong>' + escapeHtml(x.code) + '</strong>', className: 'center-cell' },
                x.tim,
                { text: x.nama, style: 'font-weight:bold;' },
                { text: '>=' + formatNumberID(x.target) + x.unit, className: 'center-cell' }
            ];
            ['tw1', 'tw2', 'tw3', 'tw4'].slice(0, pm.twCount).forEach(function (k, idx) {
                cs.push({ text: fmtOptVal(x[k]) + (x[k] !== null ? x.unit : ''), className: 'center-cell', style: idx === pm.twCount - 1 ? 'font-weight:bold;' : '' });
            });
            cs.push({ text: x.status, className: getRiskBandClass(x.status) });
            return { rowClass: 'row-inm', cells: cs };
        })
    });
    blocks.push({
        orientation: o2,
        html: buildComparisonBarSvgHtml(
            'KOMPARASI CAPAIAN 6 INDIKATOR NASIONAL MUTU [INM] (' + pm.short + ')',
            'Rekap Kumulatif Ketua Tim Mutu dari Tim PPI, Tim KP, Klaster 4, Klaster 2 & Tim SKM',
            inms.map(function (x) { return { lbl: x.code, sub: x.tim, val: x.activeVal || 0, col: x.status === 'Tercapai' ? '#0f766e' : '#d97706' }; }),
            ''
        )
    });

    // BAB III: PENETAPAN & MONITORING [IMPP] (BULANAN & TW TERPISAH — DEFAULT LANDSCAPE + FILL BIRU)
    var o3 = getSectionOrient(d, 'i3', 'landscape');
    blocks.push({ anchorId: 'ind-i3', orientation: o3, pageBreakBefore: shouldSeparateSection(d, 'i3', true), html: '<div class="ka-sec-header is-bab-style">BAB III<br>PENETAPAN &amp; MONITORING [IMPP] (KESEPAKATAN SEMUA TIM)</div>' });
    appendSchemaTableBlocks(blocks, d, 'impp_sel', d.imppSel || [], { key: 'i_impp_sel', babKey: 'i3', anc: 'ind-impp-sel', subHeader: 'A. Seleksi [IMPP] Lintas Tim (Metode 3H + 1P)', tableTitle: 'Tabel 3.1 Seleksi Kandidat [IMPP] Kesepakatan Semua Tim', withAutoChart: true });
    appendSchemaTableBlocks(blocks, d, 'profil_mutu', d.imppProfil || [], { key: 'i_impp_prof', babKey: 'i3', anc: 'ind-impp-prof', subHeader: 'B. Profil Indikator [IMPP] Terpilih', tableTitle: 'Tabel 3.2 Profil Indikator Mutu Prioritas Puskesmas [IMPP]' });

    var oImMv = getSubOrient(d, 'i_impp_mv', 'i3', 'landscape');
    blocks.push({ anchorId: 'ind-impp-mv', orientation: oImMv, pageBreakBefore: shouldSeparateSection(d, 'i_impp_mv', false), html: '<div class="ka-sub-header">C. Monitoring Bulanan [IMPP] (' + escapeHtml(pm.label) + ')</div>' });
    blocks.push(buildPeriodMonthlyOnlyTableBlock(d, d.imppMonthly, 'induk', 'i_impp_mv', 'i3', 'ind-impp-mv', 'Tabel 3.3 Capaian Bulanan [IMPP] (' + pm.label + ' ' + c.tahun + ')', pm));
    blocks.push({ orientation: oImMv, html: '<div class="ka-sub-header">D. Rekapitulasi Triwulanan &amp; Grafik Tren [IMPP] (' + escapeHtml(pm.short) + ')</div>' });
    blocks.push(buildPeriodQuarterlyOnlyTableBlock(d, d.imppMonthly, 'induk', 'i_impp_mv', 'i3', 'ind-impp-tw', 'Tabel 3.4 Rekapitulasi Triwulanan [IMPP] (' + pm.short + ' ' + c.tahun + ')', pm));
    blocks.push({ orientation: oImMv, html: buildMonitoringChartSvgHtml({ monthlyRows: d.imppMonthly, chartType: 'control', chartTitle: 'CONTROL CHART TREN [IMPP] (' + pm.short + ' ' + c.tahun + ')', chartUnit: '%' }, pm.key) });

    // BAB IV: 10 TABEL MONITORING & EVALUASI TERPISAH PER KELOMPOK MUTU (DEFAULT LANDSCAPE)
    var o4 = getSectionOrient(d, 'i4', 'landscape');
    blocks.push({ anchorId: 'ind-i4', orientation: o4, pageBreakBefore: shouldSeparateSection(d, 'i4', true), html: '<div class="ka-sec-header is-bab-style">BAB IV<br>MONITORING &amp; EVALUASI MUTU PER KELOMPOK (INM, IMPP, IMPEL &amp; TIM TEKNIS)</div>' });
    appendIndukSeparatedMonevBlocks(blocks, o4, pm);

    // BAB V: ANALISIS ILP, REKOMENDASI RTM & PENUTUP (DEFAULT PORTRAIT — MENYATU TTD)
    var o5 = getSectionOrient(d, 'i5', 'portrait');
    blocks.push({ anchorId: 'ind-i5', orientation: o5, pageBreakBefore: shouldSeparateSection(d, 'i5', true), html: '<div class="ka-sec-header is-bab-style">BAB V<br>ANALISIS ILP, REKOMENDASI RTM &amp; PENUTUP</div>' });
    [['A. Analisis Kinerja Mutu Lintas 5 Klaster ILP', d.analisisIlp], ['B. Evaluasi Capaian Periode ' + pm.short, d.evaluasiPeriode], ['C. Rekomendasi & Tindak Lanjut RTM', d.rekomendasiRtm], ['D. Penutup', d.penutup]].forEach(function (sec) {
        blocks.push({ orientation: o5, html: '<div class="ka-sub-header">' + escapeHtml(sec[0]) + '</div>' });
        parseRichTextToBlocks(sec[1] || '(Belum diisi)', true, o5).forEach(function (b) { blocks.push(b); });
    });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: o5, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    // LAMPIRAN HASIL RTM LENGKAP PER TRIWULAN (DITARIK DARI 12 TAB) + LAMPIRAN LAINNYA
    if (!Array.isArray(d.rtmRecords) || !d.rtmRecords.length) d.rtmRecords = buildAutoRtmRecordsFromTabs();
    var rtmShown = (d.showRtmLampiran !== false) ? d.rtmRecords.slice(0, pm.twCount) : [];
    var custLamps = d.lampirans || [];
    var totalLamps = rtmShown.length + custLamps.length;
    var oRtm = getSectionOrient(d, 'rtm_lamp', 'landscape');
    var lampTocs = [];

    rtmShown.forEach(function (rec, rIdx) {
        var lb = totalLamps === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(rIdx));
        var anc = 'ind-rtm-' + rIdx;
        blocks.push({
            anchorId: rIdx === 0 ? 'ind-rtm-lamp' : anc, orientation: oRtm, pageBreakBefore: true,
            html: '<div class="book-lamp-header">' + lb + '<br>HASIL ' + escapeHtml(rec.judul || rec.nomor) + '</div>'
        });
        blocks.push({
            anchorId: rIdx === 0 ? anc : '', orientation: oRtm,
            html: '<table class="rtm-box-meta"><tr><td style="width:24%;font-weight:bold;">Rapat / Periode</td><td style="width:26%;">' + escapeHtml(rec.nomor) + '</td><td style="width:20%;font-weight:bold;">Waktu &amp; Tempat</td><td style="width:30%;">' + escapeHtml(rec.tanggal + ' | ' + rec.tempat) + '</td></tr>' +
                '<tr><td style="font-weight:bold;">Pimpinan Rapat</td><td>' + escapeHtml(rec.pimpinanRapat || c.kaPuskesmas) + '</td><td style="font-weight:bold;">Fokus Pembahasan</td><td>' + escapeHtml(rec.fokus || '-') + '</td></tr></table>'
        });
        blocks.push({
            isTable: true, orientation: oRtm, tableClass: 'dense-table',
            tableTitle: 'Tabel Hasil Pembahasan, Keputusan & RTL ' + rec.nomor,
            cols: ['No', 'Tim / Sumber', 'Agenda Pembahasan', 'Hasil & Capaian', 'Keputusan / RTL', 'PJ', 'Tindak Lanjut Audit'],
            rows: (rec.items || []).length ? rec.items.map(function (it, ii) {
                return [{ text: String(ii + 1), className: 'center-cell' }, { text: it.tim || '-', style: 'font-weight:bold;' }, it.agenda || '-', it.hasil || '-', it.rtl || '-', it.pj || '-', it.auditNext || '-'];
            }) : _emptyTableRow(7)
        });
        blocks.push({
            orientation: oRtm,
            html: '<div class="lamp-outro-note">Notulensi dan keputusan ' + escapeHtml(rec.nomor) + ' ini berlaku sebagai dasar pelaksanaan perbaikan dan/atau bahan audit internal periode berikutnya.</div>'
        });
        lampTocs.push({ anc: rIdx === 0 ? 'ind-rtm-lamp' : anc, lbl: lb + ' &nbsp; HASIL ' + escapeHtml(rec.nomor.toUpperCase()) });
    });

    appendLampiransToBlocks(blocks, d, custLamps, 'ilamp', rtmShown.length, totalLamps);
    custLamps.forEach(function (lp, i) {
        var lb = totalLamps === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(rtmShown.length + i));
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
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; MONITORING &amp; EVALUASI PER KELOMPOK MUTU', pageText: String(am['ind-i4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; ANALISIS ILP, REKOMENDASI RTM &amp; PENUTUP', pageText: String(am['ind-i5'] || 1) }
        );
        lampTocs.forEach(function (lt) { toc.push({ rowClass: 'toc-row-bab', titleHtml: lt.lbl, pageText: String(am[lt.anc] || 1) }); });
        pageCount += insertPaginatedTOCPages(container, bodyRes.pages[0] || null, toc, tocStartRoman);
    }
    return pageCount;
}

// ==========================================================================
// 7. ZOOM FIT-LEBAR, AUTO-FOCUS HIGHLIGHT & DISPATCHER PRATINJAU UTAMA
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
