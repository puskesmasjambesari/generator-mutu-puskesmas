// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 6/9 JS: js/mutu-renderer-1.js
// Berisi: Parser Rich Text, Mesin Paginasi Cerdas (Sambung/Hal. Baru +
//         Portrait/Landscape), Komponen Resmi (Cover, Kop, Pengesahan, TOC,
//         5 Persetujuan Manajemen, Ringkasan Eksekutif), Renderer Lampiran
//         Menyatu Outro, Renderer Tabel Skema, Zoom & Auto-Focus Highlight
// ==========================================================================

function getLogoSrc() { return customLogoDataUrl || 'Lambang_Bondowoso.jpg'; }

function logoImgHtml(cssClass) {
    return '<img src="' + getLogoSrc() + '" alt="Logo Instansi" class="' + cssClass + '" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=\'Lambang_Bondowoso (1).jpg\';}else{this.style.visibility=\'hidden\';}" />';
}

function parseRichTextToBlocks(rawText, useIndent, orientation, pairFirst) {
    if (!rawText || !String(rawText).trim()) return [];
    var orient = normalizeOrientation(orientation);
    var lines = String(rawText).replace(/\r\n/g, '\n').split('\n');
    var blocks = [], i = 0;

    while (i < lines.length) {
        var line = lines[i].trim();
        if (!line) { i++; continue; }

        if (line.charAt(0) === '|' && line.charAt(line.length - 1) === '|') {
            var tableLines = [];
            while (i < lines.length) {
                var tl = lines[i].trim();
                if (tl.charAt(0) === '|' && tl.charAt(tl.length - 1) === '|') { tableLines.push(tl); i++; }
                else break;
            }
            var parsedRows = [];
            for (var t = 0; t < tableLines.length; t++) {
                var cells = tableLines[t].slice(1, -1).split('|').map(function (c) { return c.trim(); });
                if (!cells.every(function (c) { return /^[-:\s]+$/.test(c); })) parsedRows.push(cells);
            }
            if (parsedRows.length) blocks.push({ isTable: true, orientation: orient, tableTitle: '', cols: parsedRows[0], rows: parsedRows.slice(1) });
            continue;
        }

        var listMatch = line.match(/^(\d+\.|[a-zA-Z]\.|-|•)\s+(.*)$/);
        if (listMatch) {
            var marker = listMatch[1] === '-' ? '•' : listMatch[1];
            blocks.push({ orientation: orient, pairPrev: !!(pairFirst && !blocks.length), html: '<div class="doc-list-item"><span class="doc-list-num">' + escapeHtml(marker) + '</span><div class="doc-list-text">' + escapeHtml(listMatch[2]) + '</div></div>' });
            i++; continue;
        }

        blocks.push({ orientation: orient, pairPrev: !!(pairFirst && !blocks.length), html: '<p class="doc-para' + (useIndent ? ' doc-para-indent' : '') + '">' + escapeHtml(line) + '</p>' });
        i++;
    }
    return blocks;
}

// ==========================================================================
// 1. MESIN PAGINASI CERDAS MULTI-ORIENTASI & KONTROL SAMBUNG / HAL. BARU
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

function createTableRowEl(rowSpec, colCount) {
    var tr = document.createElement('tr');
    var cells = Array.isArray(rowSpec) ? rowSpec : (rowSpec.cells || []);
    if (!Array.isArray(rowSpec)) {
        if (rowSpec.rowClass) tr.className = rowSpec.rowClass;
        if (rowSpec.anchorId) tr.setAttribute('data-anchor', rowSpec.anchorId);
    }
    var html = '';
    if (Array.isArray(rowSpec)) {
        for (var c = 0; c < colCount; c++) {
            var val = (cells[c] !== undefined) ? cells[c] : '';
            html += '<td' + (c === 0 ? ' class="center-cell"' : '') + '>' + escapeHtmlWithBr(val) + '</td>';
        }
    } else {
        for (var i = 0; i < cells.length; i++) {
            var cell = cells[i];
            if (typeof cell === 'object' && cell !== null) {
                var attrs = (cell.className ? ' class="' + cell.className + '"' : '') +
                    (cell.colSpan && cell.colSpan > 1 ? ' colspan="' + cell.colSpan + '"' : '') +
                    (cell.style ? ' style="' + cell.style + '"' : '');
                var content = cell.rawHtml !== undefined ? cell.rawHtml : escapeHtmlWithBr(cell.text !== undefined ? cell.text : '');
                html += '<td' + attrs + '>' + content + '</td>';
            } else {
                html += '<td>' + escapeHtmlWithBr(cell !== undefined ? cell : '') + '</td>';
            }
        }
    }
    tr.innerHTML = html;
    return tr;
}

function _detectBlockKind(blk) {
    if (blk.isTable) return 'tbl';
    if (blk.isLegend || blk.isOutro) return 'leg';
    var h = blk.html || '';
    if (/ka-sec-header/.test(h)) return 'bab';
    if (/book-lamp-header/.test(h)) return 'lamp';
    if (/ka-sub-header/.test(h)) return 'sub';
    if (/ka-kop-wrap/.test(h)) return 'kop';
    if (/ka-header-title-block/.test(h)) return 'ttl';
    if (/ka-meta-strip/.test(h)) return 'meta';
    if (/exec-summary-wrap/.test(h)) return 'exec';
    if (/paired-block/.test(h)) return 'pair';
    if (/tqm-chart-wrap|fishbone-svg-wrap|tree-rca-box/.test(h)) return 'diag';
    if (/mgmt-approval-box/.test(h)) return 'app';
    if (/tqm-highlight-box|sdca-statement-box/.test(h)) return 'box';
    if (/ka-end-sig-wrap/.test(h)) return 'sig';
    return 'txt';
}

function paginateFlowBlocks(container, blocks, pageFactory) {
    var pages = [], anchorPageMap = {}, currentPage = null, currentBody = null, maxH = 0;
    var currentOrient = (blocks.length > 0 && blocks[0].orientation === 'landscape') ? 'landscape' : 'portrait';
    var st = { head: true, bab: false, sub: false, tbl: false, diag: false, pair: false, app: false, flowSection: false };

    function openNewPage(orient, keepFlow) {
        currentOrient = (orient === 'landscape') ? 'landscape' : 'portrait';
        currentPage = pageFactory(pages.length, currentOrient);
        currentPage.classList.toggle('is-landscape', currentOrient === 'landscape');
        currentPage.setAttribute('data-orientation', currentOrient);
        container.appendChild(currentPage);
        currentBody = currentPage.querySelector('.page-body');
        maxH = getAvailableBodyHeight(currentPage);
        pages.push(currentPage);
        st = { head: true, bab: false, sub: false, tbl: false, diag: false, pair: false, app: false, flowSection: !!keepFlow };
    }

    openNewPage(currentOrient, false);

    for (var i = 0; i < blocks.length; i++) {
        var blk = blocks[i];
        var kind = _detectBlockKind(blk);
        var blkOrient = (blk.orientation === 'landscape' || blk.orientation === 'portrait') ? blk.orientation : currentOrient;

        if (blk.enterFlowSection) st.flowSection = true;
        if (blk.exitFlowSection) st.flowSection = false;

        var orientChanged = (blkOrient !== currentOrient);
        var needBreak = orientChanged || (!!blk.pageBreakBefore && !blk.joinPrev);

        if (blk.pairPrev || blk.joinPrev) {
            // Jika pengguna memilih Sambung atau blok pasangan wajib, hanya pisah bila orientasi berbeda
            needBreak = orientChanged;
        } else if (currentBody.children.length > 0) {
            if (st.flowSection) {
                if (kind === 'bab' || kind === 'lamp') needBreak = true;
            } else {
                if (kind === 'bab' || kind === 'lamp' || kind === 'app') needBreak = true;
                else if (kind === 'sub' && (!st.head || st.sub)) needBreak = true;
                else if ((kind === 'tbl' || kind === 'diag' || kind === 'pair' || kind === 'box') && !st.head) needBreak = true;
                else if ((st.tbl || st.diag || st.pair || st.app) && kind !== 'leg' && kind !== 'meta' && kind !== 'sig') needBreak = true;
            }
        }

        if (needBreak && currentBody.children.length > 0) {
            openNewPage(blkOrient, st.flowSection && !blk.exitFlowSection && kind !== 'lamp');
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
                        openNewPage(currentOrient, st.flowSection);
                        if (capNode) currentBody.appendChild(capNode);
                        currentBody.appendChild(tblEl);
                        if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;
                    } else if (tbodyEl.children.length > 1) {
                        tbodyEl.removeChild(tr);
                        openNewPage(currentOrient, st.flowSection);
                        tblEl = createTableSkeleton(cols, blk.tableClass);
                        tbodyEl = tblEl.querySelector('tbody');
                        tbodyEl.appendChild(tr);
                        currentBody.appendChild(tblEl);
                    }
                }
            }
            st.tbl = true;
            st.head = false;
            continue;
        }

        var wrap = document.createElement('div');
        wrap.innerHTML = blk.html || '';
        var node = wrap.firstElementChild || wrap;
        if (blk.anchorId) node.setAttribute('data-anchor', blk.anchorId);

        var priorCount = currentBody.children.length;
        if (priorCount === 0 && node.classList) node.classList.add('is-first-on-page');
        currentBody.appendChild(node);

        var isOverflow = getCurrentBodyHeight(currentBody) > maxH;
        var orphanHead = ((kind === 'sub' || kind === 'bab' || kind === 'lamp') && getCurrentBodyHeight(currentBody) > maxH - 40);
        if ((isOverflow || orphanHead) && priorCount > 0 && !blk.pairPrev) {
            currentBody.removeChild(node);
            openNewPage(currentOrient, st.flowSection);
            if (node.classList) node.classList.add('is-first-on-page');
            currentBody.appendChild(node);
        }

        if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;

        if (kind === 'bab' || kind === 'lamp') {
            st.bab = true; st.head = true; st.tbl = false; st.diag = false; st.pair = false; st.app = false;
        } else if (kind === 'sub') {
            st.sub = true; st.head = true; st.tbl = false; st.diag = false; st.pair = false; st.app = false;
        } else if (kind === 'diag') { st.diag = true; st.head = false; }
        else if (kind === 'pair') { st.pair = true; st.head = false; }
        else if (kind === 'app')  { st.app = true;  st.head = false; }
        else if (kind === 'box' || kind === 'txt' || kind === 'sig' || kind === 'exec') st.head = false;
    }

    return { pages: pages, anchorPageMap: anchorPageMap };
}

// ==========================================================================
// 2. KOMPONEN RESMI: COVER, KOP, PENGESAHAN, TTD, CHECKPOINT, TOC & LAMPIRAN
// ==========================================================================

function buildCoverPage(opts) {
    var c = state.cfg;
    var page = createDocPageShell({ isCover: true, orientation: 'portrait', anchorId: 'anchor-cover' });
    page.querySelector('.page-body').innerHTML =
        '<div class="book-cover-frame"><div class="book-cover-inner">' +
            '<div class="cover-top">' +
                '<div class="cover-doc-type">' + escapeHtml(opts.docKind || 'DOKUMEN MUTU PUSKESMAS') + '</div>' +
                '<div class="cover-doc-title">' + escapeHtml((opts.judul || '').trim().toUpperCase()) + '</div>' +
                ((opts.subjudul || '').trim() ? '<div class="cover-doc-subtitle">' + escapeHtml(opts.subjudul.trim()) + '</div>' : '') +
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

function buildMgmtApprovalBoxHtml(title, statement, verdictText, pjRole, tanggal) {
    var c = state.cfg;
    return '<div class="mgmt-approval-box"><div class="mgmt-approval-header">LEMBAR PERSETUJUAN MANAJEMEN — ' + escapeHtml(title) + '</div>' +
        '<div class="mgmt-approval-statement">' + escapeHtml(statement) + '</div>' +
        (verdictText ? '<div class="mgmt-approval-verdict">"' + escapeHtml(verdictText) + '"</div>' : '') +
        buildSignatureGridHtml(c.pimpinanJabatan || 'Kepala Puskesmas', c.kaPuskesmas, c.nipKa, pjRole || c.pjJabatan, c.pjNama, c.pjNip, tanggal) + '</div>';
}

function buildPengesahanPage(opts, romanLabel) {
    var c = state.cfg;
    var page = createDocPageShell({ orientation: 'portrait', footerText: romanLabel, anchorId: 'anchor-pengesahan' });
    page.querySelector('.page-body').innerHTML =
        '<div class="front-section-title">LEMBAR PENGESAHAN</div>' +
        '<table class="pengesahan-meta-table">' +
            '<tr><td style="width:45mm;font-weight:bold;">Jenis Dokumen</td><td style="width:4mm;">:</td><td>' + escapeHtml(opts.docKind) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Judul Dokumen</td><td>:</td><td style="font-weight:bold;">' + escapeHtml((opts.judul || '').trim().toUpperCase()) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Penanggung Jawab</td><td>:</td><td>' + escapeHtml(opts.pj || c.pjJabatan) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Ringkasan Capaian</td><td>:</td><td style="font-weight:bold;">' + escapeHtml(opts.summaryInfo || '-') + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Tahun Pelaksanaan</td><td>:</td><td>' + escapeHtml(c.tahun) + ' (Data Dasar ' + escapeHtml(c.tahunData) + ')</td></tr>' +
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
        body = pg.querySelector('.page-body');
        maxH = getAvailableBodyHeight(pg);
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
    var ex = buildAutoExecSummaryData(tabId);
    var nar = (customNarrative || '').trim() ? customNarrative.trim() : ex.autoText;
    return '<div class="exec-summary-wrap">' +
        '<div class="ka-exec-header">RINGKASAN EKSEKUTIF</div>' +
        '<table class="doc-content-table ka-summary-table dense-table"><thead><tr><th style="width:45mm;">Aspek Kunci Mutu</th><th>Ringkasan Otomatis Capaian &amp; Keputusan</th></tr></thead><tbody>' +
        ex.rows.map(function (r) { return '<tr><td class="ka-sum-aspect">' + escapeHtml(r[0]) + '</td><td>' + escapeHtml(r[1]) + '</td></tr>'; }).join('') +
        '</tbody></table>' +
        '<div class="tqm-highlight-box" style="margin-top:1.8mm;margin-bottom:0;"><div class="tqm-highlight-title">Narasi Ringkasan Eksekutif</div><div class="tqm-highlight-body">' + escapeHtml(nar) + '</div></div>' +
    '</div>';
}

// LAMPIRAN: URAIAN PENUTUP (OUTRO) MENYATU 1 SECTION DENGAN TABELNYA + KONTROL SAMBUNG/HAL. BARU
function appendLampiransToBlocks(blocks, docObj, lampirans, anchorPrefix, startIdxOffset, forcedTotalCount) {
    var lamps = lampirans || [], offset = startIdxOffset || 0;
    var totalAll = forcedTotalCount !== undefined ? forcedTotalCount : (offset + lamps.length);

    lamps.forEach(function (lp, li) {
        var orient = normalizeOrientation(lp.orientation);
        var anc = (anchorPrefix || 'lamp') + '-' + li;
        var joined = isSectionJoined(docObj, anc);
        var lbl = totalAll === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(offset + li));
        var title = (lp.judul || '').trim().toUpperCase();

        blocks.push({
            anchorId: anc, orientation: orient, pageBreakBefore: !joined, joinPrev: joined, exitFlowSection: true,
            html: '<div class="book-lamp-header">' + lbl + (title ? '<br>' + escapeHtml(title) : '') + '</div>'
        });

        parseRichTextToBlocks(lp.intro, false, orient, true).forEach(function (b) { b.pairPrev = true; blocks.push(b); });

        (lp.tables || []).forEach(function (tb, tIdx) {
            if (!tb.cols || !tb.cols.length) return;
            blocks.push({ isTable: true, orientation: orient, pairPrev: (tIdx === 0), tableClass: 'dense-table', tableTitle: (tb.judul || '').trim(), cols: tb.cols, rows: tb.rows || [] });
        });

        if ((lp.outro || '').trim()) {
            blocks.push({
                orientation: orient, pairPrev: true, isOutro: true,
                html: '<div class="lamp-outro-note">' + escapeHtml(lp.outro.trim()) + '</div>'
            });
        }
    });
}

function _emptyTableRow(colCount, msg) {
    return [{ cells: [{ text: msg || '(Belum diisi — silakan input di sidebar atau klik Generate AI)', colSpan: colCount, className: 'center-cell' }] }];
}

// RENDERER UNIVERSAL TABEL SKEMA (MANDATORI, RUTIN, PROFIL MUTU, IMPP) + GRAFIK SPESIFIK
function appendSchemaTableBlocks(blocks, docObj, secKey, rows, opts) {
    var sc = SPEC_SCHEMAS[secKey];
    if (!sc) return;
    rows = rows || [];
    applySpecSchemaCalc(secKey, rows);

    var orient = opts.orient || getSubOrient(docObj, opts.key, opts.babKey, sc.orient);
    var joined = isSectionJoined(docObj, opts.key);
    var cols = ['No'].concat(sc.fields.map(function (f) { return f.l; }));
    var tRows = rows.length ? rows.map(function (r, i) {
        var cells = [{ text: String(i + 1), className: 'center-cell' }];
        sc.fields.forEach(function (f) {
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
        blocks.push({ anchorId: opts.anc, orientation: orient, joinPrev: joined, html: '<div class="ka-sub-header">' + opts.subHeader + '</div>' });
    }
    blocks.push({
        anchorId: opts.subHeader ? '' : opts.anc, isTable: true, orientation: orient,
        pairPrev: !!opts.subHeader, joinPrev: !opts.subHeader && joined,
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
            blocks.push({ orientation: orient, html: buildComparisonBarSvgHtml('GRAFIK NILAI IKM 9 UNSUR PELAYANAN (SKM)', 'Standar PermenPANRB 14/2017 (Skala 0–100)', rows.map(function (r) { return { lbl: r.kd || '-', val: parseNumericVal(r.ikm), col: '#0f766e' }; }), '') });
        }
    }
}

// ==========================================================================
// 3. ZOOM FIT-LEBAR, AUTO-FOCUS HIGHLIGHT & DISPATCHER PRATINJAU UTAMA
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
    if (!target && anchorId.indexOf('-') > 0) {
        target = container.querySelector('[data-anchor="' + anchorId.replace(/-[^-]+$/, '') + '"]');
    }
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
        var txt = (target.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 46);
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
        var tDef = getTabDef(currentTabId);
        var fInfo = (FONT_FAMILIES[currentFontFamily] || FONT_FAMILIES.arial).label + ' ' + currentFontSize + 'pt';
        var sInfo = 'Spasi ' + (LINE_SPACINGS[currentLineSpacing] ? LINE_SPACINGS[currentLineSpacing].label : '1,15');
        badgeEl.innerHTML = '<i class="fa-solid fa-layer-group"></i> ' + totalRenderedPages + ' Hal. (' +
            escapeHtml(tDef.short) + ' &bull; ' + PAPER_SIZES[currentPaperSize].label +
            (landCount > 0 ? (' &bull; ' + landCount + ' Land.') : '') + ' &bull; ' + fInfo + ' &bull; ' + sInfo + ')';
    }
}
