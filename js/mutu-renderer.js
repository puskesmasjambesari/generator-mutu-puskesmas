// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v2.0 by Anwar Hidayat
// FILE 5/7 JS: js/mutu-renderer.js
// Berisi: Parser Rich Text & Tabel Markdown, Mesin Paginasi Cerdas
//         Multi-Orientasi, Komponen Resmi (Cover, Kop, Pengesahan, TOC,
//         5 Checkpoint Persetujuan, Ringkasan Eksekutif), Renderer Penuh
//         Tab 1–14 & Tab 15 Laporan Induk, Zoom Fit Lebar & Auto-Focus
// ==========================================================================

function getLogoSrc() {
    return customLogoDataUrl || 'Lambang_Bondowoso.jpg';
}

function logoImgHtml(cssClass) {
    return '<img src="' + getLogoSrc() + '" alt="Logo Instansi" class="' + cssClass + '" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=\'Lambang_Bondowoso (1).jpg\';}else{this.style.visibility=\'hidden\';}" />';
}

// ==========================================================================
// 1. PARSER PARAGRAF, DAFTAR BERNOMOR & TABEL MARKDOWN
// ==========================================================================

function parseRichTextToBlocks(rawText, useIndent, orientation) {
    if (!rawText || !String(rawText).trim()) return [];
    var orient = normalizeOrientation(orientation);
    var lines = String(rawText).replace(/\r\n/g, '\n').split('\n');
    var blocks = [];
    var i = 0;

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
            if (parsedRows.length > 0) {
                blocks.push({ isTable: true, orientation: orient, tableTitle: '', cols: parsedRows[0], rows: parsedRows.slice(1) });
            }
            continue;
        }

        var listMatch = line.match(/^(\d+\.|[a-zA-Z]\.|-|•)\s+(.*)$/);
        if (listMatch) {
            var marker = listMatch[1] === '-' ? '•' : listMatch[1];
            blocks.push({
                orientation: orient,
                html: '<div class="doc-list-item"><span class="doc-list-num">' + escapeHtml(marker) + '</span><div class="doc-list-text">' + escapeHtml(listMatch[2]) + '</div></div>'
            });
            i++;
            continue;
        }

        blocks.push({
            orientation: orient,
            html: '<p class="doc-para' + (useIndent ? ' doc-para-indent' : '') + '">' + escapeHtml(line) + '</p>'
        });
        i++;
    }
    return blocks;
}

// ==========================================================================
// 2. MESIN PAGINASI CERDAS MULTI-ORIENTASI
//    - Hal. 1: Kop + Judul + Meta + Ringkasan Eksekutif (menyatu 1 halaman)
//    - Bab I Pendahuluan: mengalir utuh tanpa pisah paksa antar sub-bab
//    - Bab II–VIII & Lampiran: pisah halaman antar Bab/Sub-Bab/Tabel/Diagram
//    - Pengecualian 1 halaman: Initial Goal+Diagram, Chart+RTL Monev,
//      Evaluasi Initial Goal+Kesimpulan/Dampak, serta Penutup+Isi+TTD
// ==========================================================================

function createDocPageShell(options) {
    options = options || {};
    var isLand = (options.orientation === 'landscape');
    var page = document.createElement('div');
    page.className = 'doc-page' + (options.isCover ? ' cover-page' : '') + (isLand ? ' is-landscape' : '');
    page.setAttribute('data-orientation', isLand ? 'landscape' : 'portrait');
    if (options.anchorId) page.setAttribute('data-anchor', options.anchorId);

    var bottomInner = '';
    if (options.footerHtml) {
        bottomInner = '<div class="page-running-footer book-footer">' + options.footerHtml + '</div>';
    } else if (options.footerText) {
        bottomInner = '<div class="page-running-footer">' + escapeHtml(options.footerText) + '</div>';
    }
    page.innerHTML = '<div class="page-body"></div>' + (bottomInner ? '<div class="page-bottom-meta">' + bottomInner + '</div>' : '');
    return page;
}

function getAvailableBodyHeight(pageEl) {
    var comp = window.getComputedStyle(pageEl);
    var padT = parseFloat(comp.paddingTop) || 0;
    var padB = parseFloat(comp.paddingBottom) || 0;
    var bm = pageEl.querySelector('.page-bottom-meta');
    var bmH = bm ? Math.ceil(bm.getBoundingClientRect().height) : 0;
    return Math.floor(pageEl.clientHeight - padT - padB - bmH) - 4;
}

function getCurrentBodyHeight(bodyEl) {
    return Math.ceil(bodyEl.getBoundingClientRect().height);
}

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
                var attrs = '';
                if (cell.className) attrs += ' class="' + cell.className + '"';
                if (cell.colSpan && cell.colSpan > 1) attrs += ' colspan="' + cell.colSpan + '"';
                if (cell.style) attrs += ' style="' + cell.style + '"';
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
    if (blk.isLegend) return 'leg';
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
    var pages = [];
    var anchorPageMap = {};
    var currentPage = null;
    var currentBody = null;
    var maxH = 0;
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

        var needBreak = !!blk.pageBreakBefore || (blkOrient !== currentOrient);

        if (blk.pairPrev) {
            needBreak = false;
        } else if (currentBody.children.length > 0) {
            if (st.flowSection) {
                // Di dalam Bab I Pendahuluan atau Bab Penutup: mengalir alami tanpa pisah paksa antar sub-bab
                if (kind === 'bab' || kind === 'lamp') needBreak = true;
            } else {
                // Aturan pemisahan tegas untuk Bab II–VIII, tiap Sub-Bab, tiap Tabel, Diagram, & Persetujuan
                if (kind === 'bab' || kind === 'lamp' || kind === 'app') needBreak = true;
                else if (kind === 'sub' && (!st.head || st.sub)) needBreak = true;
                else if ((kind === 'tbl' || kind === 'diag' || kind === 'pair' || kind === 'box') && !st.head) needBreak = true;
                else if ((st.tbl || st.diag || st.pair || st.app) && kind !== 'leg' && kind !== 'meta' && kind !== 'sig') needBreak = true;
            }
        }

        if (needBreak && currentBody.children.length > 0) {
            openNewPage(blkOrient, st.flowSection && !blk.exitFlowSection && kind !== 'lamp');
        } else if (blkOrient !== currentOrient) {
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
        var orphanHeading = (st.flowSection && (kind === 'sub' || kind === 'bab') && getCurrentBodyHeight(currentBody) > maxH - 36);
        if ((isOverflow || orphanHeading) && priorCount > 0 && !blk.pairPrev) {
            currentBody.removeChild(node);
            openNewPage(currentOrient, st.flowSection);
            if (node.classList) node.classList.add('is-first-on-page');
            currentBody.appendChild(node);
        }

        if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;

        if (kind === 'bab') st.bab = true;
        else if (kind === 'sub') st.sub = true;
        else if (kind === 'diag') { st.diag = true; st.head = false; }
        else if (kind === 'pair') { st.pair = true; st.head = false; }
        else if (kind === 'app')  { st.app = true;  st.head = false; }
        else if (kind === 'box' || kind === 'txt' || kind === 'sig' || kind === 'exec') st.head = false;
    }

    return { pages: pages, anchorPageMap: anchorPageMap };
}

// ==========================================================================
// 3. KOMPONEN DOKUMEN RESMI: COVER, KOP, PENGESAHAN, TTD, CHECKPOINT, TOC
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
                '<div>' + escapeHtml(c.pemda) + '</div>' +
                '<div>' + escapeHtml(c.dinas) + '</div>' +
                '<div>' + escapeHtml(c.puskesmas) + '</div>' +
                '<div class="cover-tahun">TAHUN ' + escapeHtml(c.tahun) + '</div>' +
            '</div>' +
        '</div></div>';
    return page;
}

function buildKopHtml() {
    var c = state.cfg;
    return '<div>' +
        '<div class="ka-kop-wrap">' +
            logoImgHtml('ka-kop-logo') +
            '<div class="ka-kop-text">' +
                '<div class="ka-kop-pemda">' + escapeHtml(c.pemda) + '</div>' +
                '<div class="ka-kop-dinas">' + escapeHtml(c.dinas) + '</div>' +
                '<div class="ka-kop-pusk">' + escapeHtml(c.puskesmas) + '</div>' +
                (c.alamat1 ? '<div class="ka-kop-addr">' + escapeHtml(c.alamat1) + '</div>' : '') +
                (c.alamat2 ? '<div class="ka-kop-addr">' + escapeHtml(c.alamat2) + '</div>' : '') +
            '</div>' +
        '</div>' +
        '<div class="ka-kop-double-line"></div>' +
    '</div>';
}

function buildSignatureGridHtml(leftRole, leftName, leftNip, rightRole, rightName, rightNip, tanggal) {
    var c = state.cfg;
    var lName = (leftName || '').trim() ? '<td class="pengesahan-sig-nama">' + escapeHtml(leftName) + '</td>' : '<td class="pengesahan-sig-blank">........................................</td>';
    var rName = (rightName || '').trim() ? '<td class="pengesahan-sig-nama">' + escapeHtml(rightName) + '</td>' : '<td class="pengesahan-sig-blank">........................................</td>';
    return '<table class="pengesahan-sig-grid">' +
        '<tr><td>Mengetahui / Menyetujui,</td><td>' + escapeHtml(c.kota) + ', ' + escapeHtml(formatTanggalIndo(tanggal)) + '</td></tr>' +
        '<tr><td style="font-weight:bold;">' + escapeHtml(leftRole) + '</td><td style="font-weight:bold;">' + escapeHtml(rightRole) + '</td></tr>' +
        '<tr><td class="pengesahan-sig-space"></td><td class="pengesahan-sig-space"></td></tr>' +
        '<tr>' + lName + rName + '</tr>' +
        '<tr><td>' + ((leftNip || '').trim() ? 'NIP. ' + escapeHtml(leftNip) : 'NIP. ...................................') + '</td>' +
            '<td>' + ((rightNip || '').trim() ? 'NIP. ' + escapeHtml(rightNip) : 'NIP. ...................................') + '</td></tr>' +
    '</table>';
}

function buildOptionalDinkesSigHtml() {
    var c = state.cfg;
    var nHtml = (c.kaDinkes || '').trim()
        ? '<div class="pengesahan-sig-nama" style="font-size:10pt;">' + escapeHtml(c.kaDinkes) + '</div>'
        : '<div class="pengesahan-sig-blank" style="font-size:10pt;">....................................................</div>';
    var nipHtml = (c.nipKaDinkes || '').trim()
        ? '<div style="font-size:9.5pt;">NIP. ' + escapeHtml(c.nipKaDinkes) + '</div>'
        : '<div style="font-size:9.5pt;">NIP. ...............................................</div>';
    return '<div class="dinkes-sig-wrap">' +
        '<div style="font-size:10pt;">Mengetahui / Mengesahkan,</div>' +
        '<div style="font-size:10pt;font-weight:bold;">Kepala ' + escapeHtml(c.dinas) + ' Kabupaten ' + escapeHtml(c.kota) + '</div>' +
        '<div style="height:16mm;"></div>' + nHtml + nipHtml +
    '</div>';
}

function buildMgmtApprovalBoxHtml(title, statement, verdictText, pjRole, tanggal) {
    var c = state.cfg;
    return '<div class="mgmt-approval-box">' +
        '<div class="mgmt-approval-header">LEMBAR PERSETUJUAN MANAJEMEN — ' + escapeHtml(title) + '</div>' +
        '<div class="mgmt-approval-statement">' + escapeHtml(statement) + '</div>' +
        (verdictText ? '<div class="mgmt-approval-verdict">"' + escapeHtml(verdictText) + '"</div>' : '') +
        buildSignatureGridHtml(c.pimpinanJabatan || 'Kepala Puskesmas', c.kaPuskesmas, c.nipKa, pjRole || c.pjJabatan, c.pjNama, c.pjNip, tanggal) +
    '</div>';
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
            '<tr><td style="font-weight:bold;">Tahun Pelaksanaan</td><td>:</td><td>' + escapeHtml(c.tahun) + ' (Data Dasar Tahun ' + escapeHtml(c.tahunData) + ')</td></tr>' +
            '<tr><td style="font-weight:bold;">Tanggal Penetapan</td><td>:</td><td>' + escapeHtml(formatTanggalIndo(opts.tanggal)) + '</td></tr>' +
        '</table>' +
        '<p class="doc-para">' + escapeHtml(opts.statement || '') + '</p>' +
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
        if (isFirst) {
            var hd = document.createElement('div'); hd.className = 'front-section-title'; hd.textContent = 'DAFTAR ISI';
            body.appendChild(hd);
        }
        var tbl = document.createElement('table'); tbl.className = 'toc-table'; tbl.innerHTML = '<tbody></tbody>';
        body.appendChild(tbl);
        tbody = tbl.querySelector('tbody');
        created++;
    }
    openTOC(true);
    tocEntries.forEach(function (item) {
        var tr = document.createElement('tr'); tr.className = item.rowClass;
        tr.innerHTML = '<td>' + item.titleHtml + '</td><td class="toc-page-cell">' + escapeHtml(item.pageText) + '</td>';
        tbody.appendChild(tr);
        if (getCurrentBodyHeight(body) > maxH && tbody.children.length > 1) {
            tbody.removeChild(tr); openTOC(false); tbody.appendChild(tr);
        }
    });
    return created;
}

function buildExecSummaryCardHtml(tabId, customNarrative) {
    var ex = buildAutoExecSummaryData(tabId);
    var nar = (customNarrative || '').trim() ? customNarrative.trim() : ex.autoText;
    var rowsHtml = ex.rows.map(function (r) {
        return '<tr><td class="ka-sum-aspect">' + escapeHtml(r[0]) + '</td><td>' + escapeHtml(r[1]) + '</td></tr>';
    }).join('');
    return '<div class="exec-summary-wrap">' +
        '<div class="ka-exec-header">RINGKASAN EKSEKUTIF</div>' +
        '<table class="doc-content-table ka-summary-table dense-table"><thead><tr><th style="width:45mm;">Aspek Kunci Mutu</th><th>Ringkasan Otomatis Capaian &amp; Keputusan</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
        '<div class="tqm-highlight-box" style="margin-top:1.8mm;margin-bottom:0;"><div class="tqm-highlight-title">Narasi Ringkasan Eksekutif</div><div class="tqm-highlight-body">' + escapeHtml(nar) + '</div></div>' +
    '</div>';
}

function appendLampiransToBlocks(blocks, lampirans, anchorPrefix, startIdxOffset, forcedTotalCount) {
    var lamps = lampirans || [];
    var offset = startIdxOffset || 0;
    var totalAll = forcedTotalCount !== undefined ? forcedTotalCount : (offset + lamps.length);

    lamps.forEach(function (lp, li) {
        var orient = normalizeOrientation(lp.orientation);
        var lbl = totalAll === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(offset + li));
        var title = (lp.judul || '').trim().toUpperCase();
        blocks.push({
            anchorId: (anchorPrefix || 'lamp') + '-' + li,
            orientation: orient, pageBreakBefore: true,
            html: '<div class="book-lamp-header">' + lbl + (title ? '<br>' + escapeHtml(title) : '') + '</div>'
        });
        parseRichTextToBlocks(lp.intro, false, orient).forEach(function (b) { blocks.push(b); });
        (lp.tables || []).forEach(function (tb) {
            if (!tb.cols || !tb.cols.length) return;
            blocks.push({ isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: (tb.judul || '').trim(), cols: tb.cols, rows: tb.rows || [] });
        });
        parseRichTextToBlocks(lp.outro, false, orient).forEach(function (b) { blocks.push(b); });
    });
}

function _emptyTableRow(colCount, msg) {
    return [{ cells: [{ text: msg || '(Belum diisi — silakan input di sidebar atau klik Generate AI)', colSpan: colCount, className: 'center-cell' }] }];
}

// ==========================================================================
// 4. RENDERER INSTRUMEN KHUSUS MUTU + GRAFIK SPESIFIK MODUL (BAB II)
// ==========================================================================

function appendSpecSectionsToBlocks(blocks, tDef, d) {
    (tDef.secs || []).forEach(function (secKey, idx) {
        var sc = SPEC_SCHEMAS[secKey];
        if (!sc) return;
        var rows = d.specs[secKey] || [];
        applySpecSchemaCalc(secKey, rows);

        var orient = getSubOrient(d, 'sec_' + secKey, 'bab2', sc.orient);
        var cols = ['No'].concat(sc.fields.map(function (f) { return f.l; }));
        var tRows = rows.length ? rows.map(function (r, i) {
            var cells = [{ text: String(i + 1), className: 'center-cell' }];
            sc.fields.forEach(function (f) {
                var val = f.t === 'chk' ? (r[f.k] ? 'Ya' : 'Tidak') : (r[f.k] !== undefined && r[f.k] !== '' ? String(r[f.k]) : '-');
                var cls = (f.t === 'ro' || f.k === 'grd' || f.k === 'kat' || f.k === 'ver' || f.k === 'st') ? getRiskBandClass(val) : (f.t === 'num' || f.t === 'chk' ? 'center-cell' : '');
                cells.push({ text: val, className: cls });
            });
            return { anchorId: 'sec-' + secKey + '-' + i, cells: cells };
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
                    { text: sm.cnt + '/9 Unsur Terisi' }
                ]
            });
        }

        blocks.push({ anchorId: 'sec-' + secKey, orientation: orient, html: '<div class="ka-sub-header">' + String.fromCharCode(65 + idx) + '. ' + escapeHtml(sc.title) + '</div>' });
        blocks.push({ isTable: true, orientation: orient, tableClass: 'dense-table', tableTitle: 'Tabel 2.' + (idx + 1) + ' ' + sc.title, cols: cols, rows: tRows });

        // Grafik Otomatis Khusus Instrumen Mutu
        if (secKey === 'impp_sel') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kandidat || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SELEKSI KANDIDAT IMPP (3H + 1P)', 'Urutan Skor Prioritas Kandidat Indikator Mutu Prioritas Puskesmas', '') });
        } else if (secKey === 'mfk_hva') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.kjd || '-', val: parseNumericVal(r.ris) }; }), 'PARETO PERSENTASE RISIKO HVA (KAISER PERMANENTE)', 'Urutan Ancaman Bahaya MFK dari Risiko Tertinggi ke Terendah', '%') });
        } else if (secKey === 'mr_fmea') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.mod || r.prs || '-', val: parseNumericVal(r.rpn) }; }), 'PARETO SKOR RPN FMEA AWAL', 'Prioritas Proses Berisiko Tinggi Berdasarkan Risk Priority Number (S × O × D)', '') });
        } else if (secKey === 'icra_prg') {
            blocks.push({ orientation: orient, html: buildGenericParetoSvgHtml(rows.map(function (r) { return { lbl: r.risiko || '-', val: parseNumericVal(r.skor) }; }), 'PARETO SKOR RISIKO ICRA PROGRAM PPI', 'Urutan Risiko Infeksi Berdasarkan Probabilitas × Dampak × Sistem', '') });
        } else if (secKey === 'skm_9') {
            blocks.push({ orientation: orient, html: buildComparisonBarSvgHtml('GRAFIK NILAI IKM 9 UNSUR PELAYANAN (SKM)', 'Standar PermenPANRB Nomor 14 Tahun 2017 (Skala 0–100)', rows.map(function (r) { return { lbl: r.kd || '-', val: parseNumericVal(r.ikm), col: '#0f766e' }; }), '') });
        }
    });
}

// ==========================================================================
// 5. RENDERER DOKUMEN LENGKAP TAB 1 s.d. TAB 14
// ==========================================================================

function renderMutuTabPreview(container, tabId) {
    var t = getTabDef(tabId);
    var d = state.tabs[tabId];
    var c = state.cfg;
    var o = d.opts || {};
    var app = d.approvals || {};
    var isTim = (d.executionMode === 'tim');
    var pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var pageCount = 0;
    var frontEntries = [];
    var romanCounter = 1;

    var mvStat = computeMonevStats(d);
    var sdcaCount = (d.standarBaru.rows || []).length;
    var uMeta = getUsgRankedMeta(d.usg);
    var topProbText = uMeta.topIdx >= 0 ? d.usg.rows[uMeta.topIdx].masalah : (d.perumusan.rumusanMasalah || 'Masalah Prioritas #1');
    var temaText = (d.perumusan.temaPerbaikan || '-').trim();

    // 1. COVER
    if (o.showCover) {
        container.appendChild(buildCoverPage({
            docKind: t.nama, judul: d.judul, subjudul: d.subjudul,
            penyusun: isTim && d.team.namaTim ? (d.team.namaTim + ' — ' + d.penyusun) : (d.penyusun || d.pj)
        }));
        pageCount++;
    }

    // 2. LEMBAR PENGESAHAN
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage({
            docKind: t.nama, judul: d.judul, pj: d.pj || t.pj, tanggal: d.tanggal,
            showDinkes: !!o.showTtdDinkes,
            summaryInfo: 'Rata-rata Tahunan: ' + mvStat.avg + ' | ' + (d.plan5w2h || []).length + ' Plan 5W+2H | ' + sdcaCount + ' SK/SOP SDCA',
            statement: 'Dokumen Program, Analisis Masalah, Monitoring Evaluasi Triwulanan, hingga Evaluasi Tahunan dan Standar Baru (SDCA) ' + t.nama + ' ini disahkan sebagai pedoman dan bukti kendali mutu di ' + c.puskesmas + '.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) {
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });
    }

    var blocks = [];
    var oB1 = getSectionOrient(d, 'bab1', 'portrait');
    var pelaksanaStr = isTim ? ('Tim — ' + (d.team.namaTim || 'Tim Perbaikan Mutu')) : ('PJ — ' + (d.pj || t.pj));

    // HALAMAN 1: KOP + JUDUL + META + RINGKASAN EKSEKUTIF (MENYATU 1 HALAMAN)
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: oB1, html: buildKopHtml() });
    blocks.push({
        anchorId: o.showKop ? '' : 'anchor-kop', orientation: oB1, pairPrev: !!o.showKop,
        html: '<div class="ka-header-title-block">' +
            '<div class="ka-header-kind">' + escapeHtml(t.nama) + '</div>' +
            '<div class="ka-header-title">' + escapeHtml((d.judul || '').trim().toUpperCase()) + '</div>' +
            (d.subjudul ? '<div class="ka-header-sub">' + escapeHtml(d.subjudul) + '</div>' : '') +
        '</div>'
    });
    blocks.push({
        orientation: oB1, pairPrev: true,
        html: '<table class="ka-meta-strip"><tr><td style="width:58%;"><strong>Pelaksana:</strong> ' + escapeHtml(pelaksanaStr) + '</td><td style="width:42%;"><strong>Tahun:</strong> ' + escapeHtml(c.tahun) + ' (Data ' + escapeHtml(c.tahunData) + ')</td></tr></table>'
    });

    if (o.showRingkasan !== false) {
        blocks.push({ anchorId: 'anchor-ringkasan', orientation: oB1, pairPrev: true, html: buildExecSummaryCardHtml(tabId, d.ringkasanNarasi) });
    }

    // BAB I: PENDAHULUAN (UTUH 1 SECTION FLOW — SUB-BAB A, B, C, D TIDAK DIPISAH PAKSA)
    blocks.push({ anchorId: 'bab1', orientation: oB1, pageBreakBefore: (o.showRingkasan !== false), enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB I<br>PENDAHULUAN</div>' });
    [
        ['b1-latar', 'A. Latar Belakang', d.pendahuluan.latarBelakang],
        ['b1-tujuan', 'B. Tujuan Umum dan Tujuan Khusus', d.pendahuluan.tujuan],
        ['b1-manfaat', 'C. Manfaat', d.pendahuluan.manfaat],
        ['b1-dasar', 'D. Dasar Hukum dan Regulasi', d.pendahuluan.dasarHukum]
    ].forEach(function (sub) {
        blocks.push({ anchorId: sub[0], orientation: oB1, html: '<div class="ka-sub-header">' + sub[1] + '</div>' });
        var ps = parseRichTextToBlocks(sub[2], true, oB1);
        (ps.length ? ps : [{ orientation: oB1, html: '<p class="doc-para"><i>(Belum diisi)</i></p>' }]).forEach(function (b) { blocks.push(b); });
    });

    if (isTim) {
        blocks.push({ anchorId: 'b1-team', orientation: oB1, html: '<div class="ka-sub-header">E. Susunan Tim Perbaikan (' + escapeHtml(d.team.namaTim || 'Tim Mutu') + ')</div>' });
        blocks.push({
            isTable: true, orientation: oB1, tableClass: 'dense-table', tableTitle: 'Tabel 1.1 Susunan Anggota Tim Perbaikan',
            cols: ['No', 'Nama Anggota Tim', 'Jabatan / Peran dalam Tim', 'Voting NGT'],
            rows: (d.team.members || []).length ? d.team.members.map(function (m, i) {
                return [{ text: String(i + 1), className: 'center-cell' }, m.nama || '-', m.jabatan || '-', { text: m.ikutVoting !== false ? 'Ya' : 'Tidak', className: 'center-cell' }];
            }) : _emptyTableRow(4)
        });
    }

    // BAB II: INSTRUMEN KHUSUS MUTU, MASALAH POTENSIAL, IDENTIFIKASI & PRIORITAS USG/USGF
    var oB2 = getSectionOrient(d, 'bab2', 'landscape');
    blocks.push({ anchorId: 'bab2', orientation: oB2, pageBreakBefore: true, exitFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB II<br>INSTRUMEN KHUSUS MUTU &amp; PENETAPAN PRIORITAS MASALAH</div>' });
    appendSpecSectionsToBlocks(blocks, t, d);

    var nextLtr = 65 + (t.secs || []).length;
    var oPot = getSubOrient(d, 'tqm_pot', 'bab2', 'landscape');
    blocks.push({ anchorId: 'tqm-pot', orientation: oPot, html: '<div class="ka-sub-header">' + String.fromCharCode(nextLtr++) + '. Daftar Masalah Potensial Multi-Sumber</div>' });
    blocks.push({
        isTable: true, orientation: oPot, tableClass: 'dense-table', tableTitle: 'Tabel Daftar Masalah Potensial Tahun ' + c.tahunData,
        cols: ['No', 'Sumber Data', 'Klaster / Unit', 'Uraian Masalah Potensial', 'Target', 'Capaian', 'Gap', 'Masuk Identifikasi'],
        rows: (d.potensial || []).length ? d.potensial.map(function (p, i) {
            return { anchorId: 'tqm-pot-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, p.sumber || '-', p.klaster || '-', p.uraian || '-', { text: p.target || '-', className: 'center-cell' }, { text: p.capaian || '-', className: 'center-cell' }, { text: p.gap || '-', className: 'center-cell' }, { text: p.masukIdentifikasi ? 'Ya' : 'Dipantau', className: 'center-cell' }] };
        }) : _emptyTableRow(8)
    });

    var oId = getSubOrient(d, 'tqm_ident', 'bab2', 'landscape');
    blocks.push({ anchorId: 'tqm-ident', orientation: oId, html: '<div class="ka-sub-header">' + String.fromCharCode(nextLtr++) + '. Identifikasi Masalah dan Analisis Dampak</div>' });
    blocks.push({
        isTable: true, orientation: oId, tableClass: 'dense-table', tableTitle: 'Tabel Matriks Identifikasi Masalah Terpilih',
        cols: ['No', 'Sumber', 'Klaster / Unit', 'Pernyataan Masalah', 'Target', 'Capaian', 'Gap', 'Dampak Jika Tidak Ditangani'],
        rows: (d.identifikasi || []).length ? d.identifikasi.map(function (im, i) {
            return { anchorId: 'tqm-ident-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, im.sumber || '-', im.klaster || '-', im.masalah || '-', { text: im.target || '-', className: 'center-cell' }, { text: im.capaian || '-', className: 'center-cell' }, { text: im.gap || '-', className: 'center-cell' }, im.dampak || '-'] };
        }) : _emptyTableRow(8)
    });

    var oUsg = getSubOrient(d, 'tqm_usg', 'bab2', 'landscape'), isUsgf = (d.usg.method === 'usgf');
    blocks.push({ anchorId: 'tqm-usg', orientation: oUsg, html: '<div class="ka-sub-header">' + String.fromCharCode(nextLtr++) + '. Penetapan Prioritas Masalah (Metode ' + (isUsgf ? 'USGF' : 'USG') + ')</div>' });
    var usgCols = isUsgf ? ['No', 'Klaster', 'Uraian Masalah', 'U', 'S', 'G', 'F', 'Skor', 'Rank', 'Justifikasi'] : ['No', 'Klaster', 'Uraian Masalah', 'U', 'S', 'G', 'Skor', 'Rank', 'Justifikasi'];
    blocks.push({
        isTable: true, orientation: oUsg, tableClass: 'dense-table', tableTitle: 'Tabel Matriks Penetapan Prioritas Masalah (' + (isUsgf ? 'USGF' : 'USG') + ')',
        cols: usgCols,
        rows: (d.usg.rows || []).length ? d.usg.rows.map(function (r, i) {
            var rk = uMeta.rankByIdx[i], cs = [{ text: String(i + 1), className: 'center-cell' }, r.klaster || '-', r.masalah || '-', { text: String(clampScore(r.u)), className: 'center-cell' }, { text: String(clampScore(r.s)), className: 'center-cell' }, { text: String(clampScore(r.g)), className: 'center-cell' }];
            if (isUsgf) cs.push({ text: String(clampScore(r.f)), className: 'center-cell' });
            cs.push({ text: String(uMeta.scoreByIdx[i]), className: 'center-cell' }, { text: 'Rank #' + rk, className: 'center-cell' }, r.keterangan || '-');
            return { anchorId: 'tqm-usg-' + i, rowClass: rk === 1 ? 'rank-1-row' : '', cells: cs };
        }) : _emptyTableRow(usgCols.length)
    });
    blocks.push({ orientation: oUsg, html: buildGenericParetoSvgHtml((d.usg.rows || []).map(function (r, i) { return { lbl: r.masalah || '-', val: uMeta.scoreByIdx[i] || 0 }; }), 'BAR CHART PARETO PRIORITAS MASALAH (' + (isUsgf ? 'USGF' : 'USG') + ')', 'Urutan Skor Prioritas Masalah untuk Penetapan Masalah #1', '') });

    // BAB III: TEMA, PQCDSME, TIME LINE RENCANA, AKAR 5 WHYS, NGT & VERIFIKASI PIE 100%
    var oB3 = getSectionOrient(d, 'bab3', 'landscape'), oRum = getSubOrient(d, 'tqm_rumusan', 'bab3', 'portrait'), b3Ltr = 65;
    blocks.push({ anchorId: 'bab3', orientation: oRum, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB III<br>PENETAPAN TEMA, AKAR PENYEBAB &amp; VERIFIKASI DOMINAN</div>' });
    blocks.push({ anchorId: 'tqm-rumusan', orientation: oRum, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Perumusan Masalah Prioritas (#1), Tema &amp; Judul Proyek</div>' });
    blocks.push({
        orientation: oRum,
        html: '<div class="tqm-highlight-box"><div class="tqm-highlight-title">1. Rumusan Masalah Prioritas (4W + 1H)</div><div class="tqm-highlight-body">' + escapeHtml(d.perumusan.rumusanMasalah || '-') + '</div>' +
            '<div class="tqm-highlight-title" style="margin-top:2.2mm;">2. Penetapan Tema &amp; Judul Proyek Perbaikan</div><div class="tqm-highlight-body"><strong>Tema:</strong> ' + escapeHtml(temaText) + '\n<strong>Judul Proyek:</strong> ' + escapeHtml(d.perumusan.judulPerbaikan || '-') + '</div></div>'
    });

    if (d.pqcdsme && d.pqcdsme.show !== false) {
        var oPq = getSubOrient(d, 'tqm_pqcdsme', 'bab3', 'portrait');
        blocks.push({ anchorId: 'tqm-pqcdsme', orientation: oPq, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Analisis Unsur PQCDSME dalam Pemilihan Tema</div>' });
        blocks.push({
            isTable: true, orientation: oPq, tableClass: 'dense-table', tableTitle: 'Tabel Analisis 7 Unsur PQCDSME terhadap Tema Perbaikan',
            cols: ['Kode', 'Unsur PQCDSME', 'Relevansi', 'Kondisi Saat Ini', 'Target Kontribusi Tema'],
            rows: PQCDSME_DEFS.map(function (def, idx) {
                var it = (d.pqcdsme.items || [])[idx] || {};
                return { rowClass: it.relevansi === 'Fokus Utama' ? 'pq-utama-row' : '', cells: [{ text: def.kode, className: 'center-cell', style: 'font-weight:bold;' }, def.nama, { text: it.relevansi || '-', className: 'center-cell' }, it.kondisiSaatIni || '-', it.targetKontribusi || '-'] };
            })
        });
    }

    if (d.timeline && d.timeline.showPlan !== false) {
        var oTlp = getSubOrient(d, 'tqm_tl_plan', 'bab3', 'landscape');
        blocks.push({ anchorId: 'tqm-tl-plan', orientation: oTlp, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Time Line Rencana Penyelesaian Perbaikan (Bab I–VIII)</div>' });
        buildTimelineDocBlocks(d.timeline, 'plan', oTlp, 'Tabel Time Line Rencana Penyelesaian Perbaikan Tahun ' + c.tahun, '').forEach(function (b) { blocks.push(b); });
    }

    if (app.tema !== false) {
        blocks.push({
            anchorId: 'tqm-app-tema', orientation: 'portrait',
            html: buildMgmtApprovalBoxHtml('PENETAPAN TEMA PERBAIKAN & TIME LINE', 'Manajemen telah menelaah penetapan prioritas masalah #1 (' + topProbText + '), kajian unsur PQCDSME, serta Time Line rencana penyelesaian Bab I–VIII.', pimpTitle + ' setuju Tema yang diambil adalah ' + temaText + '.', d.pj, d.tanggal)
        });
    }

    // AKAR PENYEBAB: DIAGRAM + TABEL 5 WHYS
    var oAk = getSubOrient(d, 'tqm_akar', 'bab3', 'landscape'), akM = d.akar.method || 'fishbone';
    var akLbl = akM === 'tree' ? 'Pohon Masalah (Menyatu 5 Whys)' : (akM === 'rca' ? 'Root Cause Analysis / RCA (Menyatu 5 Whys)' : 'Diagram Fishbone 5M+1E (Menyatu 5 Whys)');
    blocks.push({ anchorId: 'tqm-akar', orientation: oAk, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Analisis Akar Penyebab Masalah (' + akLbl + ')</div>' });
    blocks.push({ orientation: oAk, html: akM === 'fishbone' ? buildFishbone5WhySvgHtml(d.akar.head, d.akar.branches) : buildTreeOrRcaDiagramHtml(d.akar) });
    blocks.push({
        isTable: true, orientation: oAk, tableClass: 'dense-table', tableTitle: 'Tabel Pendalaman Akar Penyebab (5 Whys)',
        cols: ['Kode', 'Kategori / Faktor', 'Why 1 (Duri Besar)', 'Why 2', 'Why 3', 'Why 4', 'Why 5', 'Duri Terkecil (Akar Diduga Dominan)'],
        rows: (d.akar.branches || []).length ? d.akar.branches.map(function (br, i) {
            var dp = getBranchDeepestWhy(br);
            return { anchorId: 'tqm-akar-' + i, cells: [{ text: br.kode || ('A' + (i + 1)), className: 'center-cell', style: 'font-weight:bold;' }, akM === 'fishbone' ? (br.kategori || '-') : (br.faktor || br.kategori || '-'), br.w1 || '-', br.w2 || '-', br.w3 || '-', br.w4 || '-', br.w5 || '-', { text: '[W' + (dp.level || 1) + '] ' + (dp.text || '-'), style: 'font-weight:bold;background:#f3f4f6;' }] };
        }) : _emptyTableRow(8)
    });

    if (isTim && d.ngt && d.ngt.enabled) {
        var oNgt = getSubOrient(d, 'tqm_ngt', 'bab3', 'landscape'), nMeta = computeNgtRanking(d.ngt, d.team);
        blocks.push({ anchorId: 'tqm-ngt', orientation: oNgt, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Penyaringan Akar Diduga Dominan — Voting NGT Tim</div>' });
        blocks.push({
            isTable: true, orientation: oNgt, tableClass: 'dense-table', tableTitle: 'Tabel Hasil Voting Nominal Group Technique (NGT)',
            cols: ['Kode', 'Akar Diduga Dominan'].concat(nMeta.voters.map(function (v) { return v.nama; })).concat(['Total', 'Rank', 'Keputusan']),
            rows: (d.ngt.rows || []).map(function (r, idx) {
                var win = !!nMeta.selectedByIdx[idx];
                var cs = [{ text: r.kode, className: 'center-cell' }, r.penyebab || '-'].concat(nMeta.voters.map(function (v) { return { text: String((r.scores && r.scores[v.id]) || 0), className: 'center-cell' }; })).concat([{ text: String(nMeta.totalByIdx[idx] || 0), className: 'center-cell' }, { text: '#' + (nMeta.rankByIdx[idx] || '-'), className: 'center-cell' }, { text: win ? 'TERPILIH' : 'Tidak', className: 'center-cell' }]);
                return { rowClass: win ? 'ngt-winner-row' : '', cells: cs };
            })
        });
    }

    // VERIFIKASI AKAR DOMINAN + PIE CHART 100%
    var oVf = getSubOrient(d, 'tqm_verif', 'bab3', 'landscape'), pd = getDominanProporsiData(d.verifikasi.rows), pctMap = {};
    pd.slices.forEach(function (s) { pctMap[s.id] = s.pct; });
    blocks.push({ anchorId: 'tqm-verif', orientation: oVf, html: '<div class="ka-sub-header">' + String.fromCharCode(b3Ltr++) + '. Verifikasi Akar Penyebab Dominan &amp; Pie Chart (100%)</div>' });
    blocks.push({
        isTable: true, orientation: oVf, tableClass: 'dense-table', tableTitle: 'Tabel Verifikasi Akar Penyebab Terbukti Dominan (' + (d.verifikasi.method === 'korelasi' ? 'Uji Korelasi' : 'Uji Fakta Lapangan') + ')',
        cols: ['Kode', 'Faktor', 'Akar Penyebab Diduga Dominan', 'Hasil Uji', 'Fakta Lapangan / Gap', 'Status', 'Proporsi (%)'],
        rows: (d.verifikasi.rows || []).length ? d.verifikasi.rows.map(function (r, i) {
            return { anchorId: 'tqm-verif-' + i, rowClass: r.terbuktiDominan ? 'rank-1-row' : '', cells: [{ text: r.kode || '-', className: 'center-cell' }, r.kategori || '-', r.penyebabDiduga || '-', { text: r.kesimpulan || '-', className: 'center-cell' }, r.faktaGap || '-', { text: r.terbuktiDominan ? 'TERBUKTI DOMINAN' : 'Bukan Dominan', className: 'center-cell' }, { text: r.terbuktiDominan ? (formatNumberID(pctMap[r.id] || 0) + '%') : '-', className: 'center-cell' }] };
        }) : _emptyTableRow(7)
    });
    blocks.push({ anchorId: 'tqm-pie', orientation: oVf, html: buildDominanPieChartSvgHtml(d.verifikasi.rows) });

    if (app.akar !== false) {
        var domFull = pd.slices.map(function (s) { return s.penyebab + ' (' + s.kode + ': ' + formatNumberID(s.pct) + '%)'; }).join('; ') || '-';
        blocks.push({
            anchorId: 'tqm-app-akar', orientation: 'portrait',
            html: buildMgmtApprovalBoxHtml('PENETAPAN AKAR PENYEBAB DOMINAN', 'Manajemen telah meninjau hasil penelusuran 5 Whys, verifikasi lapangan/korelasi, serta Pie Chart kontribusi (100%).', pimpTitle + ' menyetujui ' + pd.slices.length + ' Akar Penyebab Dominan: ' + domFull + '.', d.pj, d.tanggal)
        });
    }

    // BAB IV: SOLUSI CARL, 5W+2H & INITIAL GOAL (PERNYATAAN SMART + DIAGRAM = 1 HALAMAN)
    var oSol = getSubOrient(d, 'tqm_sol', 'bab4', 'landscape'), o5w = getSubOrient(d, 'tqm_5w2h', 'bab4', 'landscape'), oGl = getSubOrient(d, 'tqm_goal', 'bab4', 'portrait');
    var carlMeta = getCarlRankedMeta(d.solusi);
    blocks.push({ anchorId: 'bab4', orientation: oSol, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB IV<br>PEMILIHAN SOLUSI, RENCANA 5W+2H &amp; INITIAL GOAL</div>' });
    blocks.push({ anchorId: 'tqm-sol', orientation: oSol, html: '<div class="ka-sub-header">A. Evaluasi Alternatif Solusi (&ge;2 Pilihan/Akar Dominan — CARL)</div>' });
    blocks.push({
        isTable: true, orientation: oSol, tableClass: 'dense-table', tableTitle: 'Tabel Matriks Seleksi Alternatif Solusi Metode CARL',
        cols: ['No', 'Akar Penyebab Dominan', 'Alternatif Solusi', 'C', 'A', 'R', 'L', 'Skor', 'Rank', 'Keputusan', 'Alasan'],
        rows: (d.solusi || []).length ? d.solusi.map(function (s, i) {
            return { anchorId: 'tqm-sol-' + i, rowClass: s.terpilih ? 'rank-1-row' : '', cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, s.kodeAkar, s.akarRef), s.alternatif || '-', { text: String(clampScore(s.c)), className: 'center-cell' }, { text: String(clampScore(s.a)), className: 'center-cell' }, { text: String(clampScore(s.r)), className: 'center-cell' }, { text: String(clampScore(s.l)), className: 'center-cell' }, { text: String(carlMeta.scoreByIdx[i]), className: 'center-cell' }, { text: '#' + carlMeta.rankByIdx[i], className: 'center-cell' }, { text: s.terpilih ? 'TERPILIH' : 'Pembanding', className: 'center-cell' }, s.alasan || '-'] };
        }) : _emptyTableRow(11)
    });

    blocks.push({ anchorId: 'tqm-5w2h', orientation: o5w, html: '<div class="ka-sub-header">B. Rencana Perbaikan 5W + 2H dan Intermediate Target</div>' });
    blocks.push({
        isTable: true, orientation: o5w, tableClass: 'dense-table', tableTitle: 'Tabel Matriks Perencanaan Perbaikan 5W + 2H dan Intermediate Target',
        cols: ['No', 'Akar Penyebab Dominan', 'What (Tindakan Perbaikan)', 'Why (Pangkal / Duri Besar)', 'Who', 'When', 'Where', 'How (Metode)', 'How Much (Biaya & Intermediate Target)'],
        rows: (d.plan5w2h || []).length ? d.plan5w2h.map(function (p, i) {
            var hm = 'Biaya: ' + (p.howMuch || formatRupiah(p.estimasiBiaya || 0)) + '\nIntermediate Target: ' + (p.intermediateTarget || '-') + ' (' + formatNumberID(p.interSebelum) + (p.interSatuan || '%') + ' → ' + formatNumberID(p.interTarget) + (p.interSatuan || '%') + ')';
            return { anchorId: 'tqm-5w2h-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, p.kodeAkar, p.akarRef), p.what || '-', p.why || '-', p.who || '-', p.when || '-', p.where || '-', p.how || '-', hm] };
        }) : _emptyTableRow(9)
    });

    // PASANGAN WAJIB 1 HALAMAN #1: TABEL INITIAL GOAL SMART + DIAGRAM INITIAL GOAL
    var ig = d.initialGoal || { smart: {} };
    var smartTblHtml = '<table class="doc-content-table ka-summary-table dense-table"><thead><tr><th style="width:42mm;">Kriteria SMART</th><th>Uraian Target Initial Goal</th></tr></thead><tbody>' +
        [['S — Specific', ig.smart && ig.smart.s], ['M — Measurable', ig.smart && ig.smart.m], ['A — Achievable', ig.smart && ig.smart.a], ['R — Relevant', ig.smart && ig.smart.r], ['T — Time-bound', ig.smart && ig.smart.t]].map(function (x) {
            return '<tr><td class="ka-sum-aspect">' + x[0] + '</td><td>' + escapeHtml(x[1] || '-') + '</td></tr>';
        }).join('') +
        '<tr class="rank-1-row"><td class="ka-sum-aspect">Pernyataan Initial Goal</td><td>' + escapeHtml(ig.smartNarasi || '-') + '</td></tr></tbody></table>';
    blocks.push({ anchorId: 'tqm-goal', orientation: oGl, html: '<div class="ka-sub-header">C. Penetapan Initial Goal (SMART) &amp; Grafik Komparasi Target</div>' });
    blocks.push({ orientation: oGl, pairPrev: true, html: '<div class="paired-block">' + smartTblHtml + buildInitialGoalBarChartSvgHtml(ig) + '</div>' });

    if (app.planning !== false) {
        blocks.push({
            anchorId: 'tqm-app-plan', orientation: 'portrait',
            html: buildMgmtApprovalBoxHtml('PERENCANAAN PERBAIKAN 5W+2H & INITIAL GOAL', 'Manajemen menyetujui matriks rencana perbaikan 5W+2H, Intermediate Target, dan Initial Goal (' + formatNumberID(ig.baselineNum) + (ig.unit || '') + ' → ' + formatNumberID(ig.targetNum) + (ig.unit || '') + ').', pimpTitle + ' menyetujui Rencana Perbaikan 5W+2H untuk segera diimplementasikan pada ' + t.nama + '.', d.pj, d.tanggal)
        });
    }

    // BAB V: IMPLEMENTASI PERBAIKAN
    var oB5 = getSectionOrient(d, 'bab5', 'landscape'), totBiayaImpl = (d.implementasi.rows || []).reduce(function (a, r) { return a + (parseFloat(r.realisasiBiaya) || 0); }, 0);
    blocks.push({ anchorId: 'bab5', orientation: oB5, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB V<br>IMPLEMENTASI PERBAIKAN</div>' });
    var impRows = (d.implementasi.rows || []).map(function (r, i) {
        return { anchorId: 'impl-row-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, r.kodeAkar, r.akarRef), r.what || '-', (r.when || '-') + '\n' + (r.where || '-'), (r.who || '-') + '\n(' + (r.frekuensi || '-') + ')', { text: formatRupiah(r.realisasiBiaya || 0) + '\n(' + (r.sumberDana || '-') + ')', className: 'num-cell' }, (r.hasilPelaksanaan || '-') + (r.capaianUraian ? '\nCapaian: ' + r.capaianUraian : '')] };
    });
    if (impRows.length) impRows.push({ rowClass: 'total-row', cells: [{ text: 'TOTAL REALISASI BIAYA IMPLEMENTASI', colSpan: 5, style: 'text-align:right;' }, { text: formatRupiah(totBiayaImpl), className: 'num-cell' }, { text: '' }] });
    blocks.push({
        isTable: true, orientation: oB5, tableClass: 'dense-table', tableTitle: 'Tabel Laporan Pelaksanaan Implementasi Perbaikan (Do)',
        cols: ['No', 'Akar Penyebab Dominan', 'Kegiatan Implementasi (What)', 'Waktu & Lokasi', 'PJ & Frekuensi', 'Realisasi Biaya', 'Hasil & Capaian Nyata'],
        rows: impRows.length ? impRows : _emptyTableRow(7)
    });

    // BAB VI: MONITORING BULANAN & TRIWULANAN + CHECKLIST + (CHART + RTL 1 HALAMAN)
    var oB6 = getSectionOrient(d, 'bab6', 'landscape'), oMvM = getSubOrient(d, 'monev_monthly', 'bab6', 'landscape'), oMvC = getSubOrient(d, 'monev_chk', 'bab6', 'landscape'), oMvCh = getSubOrient(d, 'monev_chart', 'bab6', 'landscape');
    blocks.push({ anchorId: 'bab6', orientation: oMvM, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB VI<br>MONITORING EVALUASI BULANAN &amp; TRIWULANAN</div>' });
    blocks.push({ anchorId: 'monev-monthly', orientation: oMvM, html: '<div class="ka-sub-header">A. Rekapitulasi Capaian Bulanan (Jan–Des) &amp; Triwulan I–IV</div>' });
    var mvCols = ['No', 'Indikator Mutu', 'Tgt'].concat(MONTH_SHORT).concat(['TW I', 'TW II', 'TW III', 'TW IV', 'Thn']);
    blocks.push({
        isTable: true, orientation: oMvM, tableClass: 'dense-table', tableTitle: 'Tabel Monitoring Capaian Bulanan & Rekapitulasi Triwulanan Tahun ' + c.tahun,
        cols: mvCols,
        rows: (d.monitoring.monthlyRows || []).length ? d.monitoring.monthlyRows.map(function (r, i) {
            var tw = calcMonevTriwulan(r);
            var cs = [{ text: String(i + 1), className: 'center-cell' }, r.nama || '-', { text: fmtOptVal(r.target), className: 'center-cell' }]
                .concat((r.months || new Array(12).fill('')).map(function (v) { return { text: v === '' ? '-' : formatNumberID(v), className: 'center-cell' }; }))
                .concat([tw.tw1, tw.tw2, tw.tw3, tw.tw4, tw.thn].map(function (v, ti) { return { text: fmtOptVal(v), className: 'center-cell', style: ti === 4 ? 'font-weight:bold;background:#eff6ff;' : 'font-weight:bold;' }; }));
            return { anchorId: 'monev-row-' + i, cells: cs };
        }) : _emptyTableRow(20)
    });

    blocks.push({ anchorId: 'monev-chk', orientation: oMvC, html: '<div class="ka-sub-header">B. Checklist Monitoring Ketepatan Pelaksanaan</div>' });
    blocks.push({
        isTable: true, orientation: oMvC, tableClass: 'dense-table', tableTitle: 'Tabel Checklist Ketepatan Waktu, Sasaran, Tempat & Metode',
        cols: ['No', 'Akar Penyebab Dominan', 'Kegiatan Dimonitor', 'Waktu', 'Sasaran', 'Tempat', 'Metode', 'Hambatan Lapangan'],
        rows: (d.monitoring.checklist || []).length ? d.monitoring.checklist.map(function (ck, i) {
            return { anchorId: 'monev-chk-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, ck.kodeAkar, ck.akarRef), ck.kegiatan || '-', { text: ck.tepatWaktu ? 'Tepat' : 'Tidak', className: 'center-cell' }, { text: ck.tepatSasaran ? 'Tepat' : 'Tidak', className: 'center-cell' }, { text: ck.tepatTempat ? 'Tepat' : 'Tidak', className: 'center-cell' }, { text: ck.tepatMetode ? 'Tepat' : 'Tidak', className: 'center-cell' }, ck.hambatan || '-'] };
        }) : _emptyTableRow(8)
    });

    // PASANGAN WAJIB 1 HALAMAN #2: RUN/CONTROL CHART + KESIMPULAN & RTL MONEV
    var rtlBoxHtml = '<div class="tqm-highlight-box" data-anchor="monev-rtl" style="margin-top:1.5mm;margin-bottom:0;"><div class="tqm-highlight-title">Kesimpulan Monitoring Triwulanan</div><div class="tqm-highlight-body">' + escapeHtml(d.monitoring.kesimpulan || '-') + '</div><div class="tqm-highlight-title" style="margin-top:1.8mm;">Rencana Tindak Lanjut (RTL) Monitoring</div><div class="tqm-highlight-body">' + escapeHtml(d.monitoring.rtl || '-') + '</div></div>';
    blocks.push({ anchorId: 'monev-chart', orientation: oMvCh, html: '<div class="ka-sub-header">C. Grafik Tren Monitoring (' + (d.monitoring.chartType === 'run' ? 'Run Chart' : 'Control Chart') + '), Kesimpulan &amp; RTL</div>' });
    blocks.push({ orientation: oMvCh, pairPrev: true, html: '<div class="paired-block">' + (d.monitoring.showChart !== false ? buildMonitoringChartSvgHtml(d.monitoring) : '') + rtlBoxHtml + '</div>' });

    // BAB VII: EVALUASI TAHUNAN (INTERMEDIATE PARETO + [EVALUASI INITIAL GOAL & DAMPAK = 1 HALAMAN])
    var oEvI = getSubOrient(d, 'eval_inter', 'bab7', 'landscape'), oEvG = getSubOrient(d, 'eval_goal', 'bab7', 'landscape');
    var ev = d.evaluasi, eg = ev.initialGoal || {};
    blocks.push({ anchorId: 'bab7', orientation: oEvI, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB VII<br>EVALUASI KEGIATAN TAHUNAN</div>' });
    blocks.push({ anchorId: 'eval-inter', orientation: oEvI, html: '<div class="ka-sub-header">A. Evaluasi Pencapaian Intermediate Target (Pareto Sebelum vs Sesudah)</div>' });
    blocks.push({
        isTable: true, orientation: oEvI, tableClass: 'dense-table', tableTitle: 'Tabel Evaluasi Ketercapaian Intermediate Target per Akar Penyebab Dominan',
        cols: ['No', 'Akar Penyebab Dominan', 'Intermediate Target', 'Sebelum', 'Target', 'Sesudah', 'Selisih', 'Status'],
        rows: (ev.intermediate || []).length ? ev.intermediate.map(function (r, i) {
            var df = (parseFloat(r.sesudah) || 0) - (parseFloat(r.sebelum) || 0), sat = r.satuan || '%';
            return { anchorId: 'eval-inter-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, r.kodeAkar, r.akarRef), r.namaAkar || '-', { text: formatNumberID(r.sebelum) + sat, className: 'center-cell' }, { text: formatNumberID(r.target) + sat, className: 'center-cell' }, { text: formatNumberID(r.sesudah) + sat, className: 'center-cell', style: 'font-weight:bold;' }, { text: (df >= 0 ? '+' : '') + formatNumberID(df) + sat, className: 'center-cell' }, { text: r.tercapai ? 'TERCAPAI' : 'BELUM', className: r.tercapai ? 'band-low' : 'band-ext' }] };
        }) : _emptyTableRow(8)
    });
    blocks.push({ orientation: oEvI, html: buildParetoIntermediateSvgHtml(ev.intermediate) });

    // PASANGAN WAJIB 1 HALAMAN #3: DIAGRAM EVALUASI INITIAL GOAL + KESIMPULAN & TABEL ANALISIS DAMPAK
    var dampakTblHtml = '<div class="tqm-highlight-box" style="margin:1.5mm 0;"><div class="tqm-highlight-title">Kesimpulan Evaluasi Tahunan</div><div class="tqm-highlight-body"><strong>Status:</strong> ' + (ev.statusBerhasil !== false ? 'BERHASIL (Lanjut SDCA)' : 'BELUM TERATASI (Siklus PDSA Ulang)') + ' — ' + escapeHtml(ev.kesimpulan || '-') + '</div></div>' +
        '<table class="doc-content-table ka-summary-table dense-table" style="margin-bottom:0;"><thead><tr><th style="width:36mm;">Aspek Dampak</th><th>Uraian Dampak Teridentifikasi</th><th>Peluang Pengembangan / Upaya Mitigasi</th></tr></thead><tbody>' +
        '<tr><td class="ka-sum-aspect">Dampak Positif</td><td>' + escapeHtml(ev.dampakPositif || '-') + '</td><td>' + escapeHtml(ev.peluangPengembangan || '-') + '</td></tr>' +
        '<tr><td class="ka-sum-aspect">Dampak Negatif</td><td>' + escapeHtml(ev.dampakNegatif || '-') + '</td><td>' + escapeHtml(ev.upayaMitigasi || '-') + '</td></tr></tbody></table>';
    blocks.push({ anchorId: 'eval-goal', orientation: oEvG, html: '<div class="ka-sub-header">B. Evaluasi Initial Goal, Kesimpulan &amp; Analisis Dampak</div>' });
    blocks.push({ orientation: oEvG, pairPrev: true, html: '<div class="paired-block">' + buildParetoInitialGoalSvgHtml(eg) + dampakTblHtml + '</div>' });

    if (app.evaluasi !== false) {
        var evVerd = ev.statusBerhasil !== false
            ? (pimpTitle + ' setuju bahwa Perbaikan pada ' + t.nama + ' (' + topProbText + ') Dinyatakan Berhasil.')
            : (pimpTitle + ' menyetujui perpanjangan waktu / siklus PDSA ulang karena target belum sepenuhnya tercapai.');
        blocks.push({ anchorId: 'eval-app', orientation: 'portrait', html: buildMgmtApprovalBoxHtml('EVALUASI KEGIATAN TAHUNAN', 'Berdasarkan capaian Intermediate Target, Initial Goal, dan analisis dampak, manajemen menetapkan keputusan evaluasi:', evVerd, d.pj, d.tanggal) });
    }

    // BAB VIII: PENETAPAN STANDAR BARU (SDCA) & DIAGRAM PROTOTYPE IMPROVEMENT
    var oB8 = getSectionOrient(d, 'bab8', 'landscape');
    blocks.push({ anchorId: 'bab8', orientation: oB8, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB VIII<br>PENETAPAN STANDAR BARU (SIKLUS SDCA)</div>' });
    blocks.push({ orientation: oB8, pairPrev: true, html: '<div class="sdca-statement-box"><div class="sdca-statement-head">PERNYATAAN PENETAPAN STANDAR BARU (STANDARDIZE – DO – CHECK – ACT)</div><div class="tqm-highlight-body">' + escapeHtml(d.standarBaru.pernyataan || '-') + '</div></div>' });
    blocks.push({
        isTable: true, orientation: oB8, tableClass: 'dense-table', tableTitle: 'Tabel Daftar Penetapan Standar Baru (SK / SOP Baru atau Revisi SOP)',
        cols: ['No', 'Akar Penyebab Dominan', 'Rencana Perbaikan Berhasil', 'Jenis Regulasi', 'Judul SK / SOP Standar Baru', 'Ketentuan Standar Baru', 'PJ & Monev', 'Status'],
        rows: (d.standarBaru.rows || []).length ? d.standarBaru.rows.map(function (r, i) {
            return { anchorId: 'sdca-row-' + i, cells: [{ text: String(i + 1), className: 'center-cell' }, getFullAkarDisplay(d, r.kodeAkar, r.akarRef), r.rencanaBerhasil || '-', { text: r.jenisDokumen || '-', className: 'center-cell' }, { text: r.namaDokumen || '-', style: 'font-weight:bold;' }, r.ringkasanStandar || '-', (r.pj || '-') + '\n(' + (r.jadwalMonevSdca || '-') + ')', { text: r.status || '-', className: 'center-cell' }] };
        }) : _emptyTableRow(8)
    });

    if (app.sdca !== false) {
        blocks.push({ anchorId: 'sdca-app', orientation: 'portrait', html: buildMgmtApprovalBoxHtml('PENETAPAN STANDAR BARU (SDCA)', 'Seluruh ' + sdcaCount + ' rencana perbaikan berhasil telah dibakukan menjadi dokumen SK/SOP standar baru.', pimpTitle + ' menetapkan seluruh Standar Baru (SDCA) berlaku efektif pada unit terkait di ' + c.puskesmas + '.', d.pj, d.tanggal) });
    }

    if (d.prototype && d.prototype.show !== false) {
        var oPr = getSectionOrient(d, 'prototype', 'landscape');
        blocks.push({ anchorId: 'proto-sec', orientation: oPr, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">DIAGRAM PROTOTYPE IMPROVEMENT<br>ALUR INOVASI, PENINGKATAN MUTU &amp; DAMPAK</div>' });
        blocks.push({ orientation: oPr, pairPrev: true, html: buildPrototypeImprovementSvgHtml(d.prototype) });
    }

    // BAB IX: PENUTUP (MENYATU DENGAN NARASI & TTD AKHIR)
    var oB9 = getSectionOrient(d, 'bab9', 'portrait');
    blocks.push({ anchorId: 'bab9', orientation: oB9, pageBreakBefore: true, enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB IX<br>PENUTUP</div>' });
    var penBlks = parseRichTextToBlocks(d.penutup, true, oB9);
    (penBlks.length ? penBlks : [{ orientation: oB9, html: '<p class="doc-para">Demikian laporan mutu ini disusun.</p>' }]).forEach(function (b) { blocks.push(b); });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: oB9, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, d.pj || c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    // LAMPIRAN: TIME LINE REALISASI + PERTEMUAN TIM (MODE TIM) + LAMPIRAN TAMBAHAN
    var showTlR = d.timeline && d.timeline.showRealisasi !== false;
    var showMtg = isTim && d.teamMeetings && d.teamMeetings.show !== false;
    var customLamps = d.lampirans || [];
    var totalLampDocs = (showTlR ? 1 : 0) + (showMtg ? 1 : 0) + customLamps.length;
    var lampCur = 0, lampTocs = [];

    if (showTlR) {
        var oTl = getSectionOrient(d, 'timeline', 'landscape');
        var tlLb = totalLampDocs === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(lampCur++));
        blocks.push({ anchorId: 'lamp-tl', orientation: oTl, pageBreakBefore: true, exitFlowSection: true, html: '<div class="book-lamp-header">' + tlLb + '<br>TIME LINE RENCANA DAN REALISASI PENYELESAIAN PERBAIKAN</div>' });
        if ((d.timeline.ringkasanRealisasi || '').trim()) blocks.push({ orientation: oTl, pairPrev: true, html: '<p class="doc-para">' + escapeHtml(d.timeline.ringkasanRealisasi) + '</p>' });
        buildTimelineDocBlocks(d.timeline, 'realisasi', oTl, 'Tabel Komparasi Time Line Rencana (Biru) dan Realisasi (Hijau/Oranye) Tahun ' + c.tahun, '').forEach(function (b, idx) {
            if (idx === 0) b.pairPrev = true;
            blocks.push(b);
        });
        lampTocs.push({ anc: 'lamp-tl', lbl: tlLb + ' &nbsp; TIME LINE RENCANA DAN REALISASI' });
    }

    if (showMtg) {
        var oMtg = getSectionOrient(d, 'meetings', 'landscape');
        var mtLb = totalLampDocs === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(lampCur++));
        blocks.push({ anchorId: 'lamp-mtg', orientation: oMtg, pageBreakBefore: true, exitFlowSection: true, html: '<div class="book-lamp-header">' + mtLb + '<br>JADWAL, REALISASI &amp; KESIMPULAN PERTEMUAN TIM</div>' });
        blocks.push({
            isTable: true, orientation: oMtg, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel Rekapitulasi Pertemuan ' + (d.team.namaTim || 'Tim Perbaikan'),
            cols: ['No', 'Pertemuan', 'Tahapan', 'Rencana', 'Realisasi', 'Tempat', 'Kehadiran', 'Agenda', 'Kesimpulan Hasil'],
            rows: (d.teamMeetings.rows || []).length ? d.teamMeetings.rows.map(function (r, i) {
                return [{ text: String(i + 1), className: 'center-cell' }, r.pertemuanKe, r.tahapan, r.jadwalRencana, r.realisasiTanggal, r.tempat, r.pesertaHadir, r.agenda, r.kesimpulanHasil];
            }) : _emptyTableRow(9)
        });
        lampTocs.push({ anc: 'lamp-mtg', lbl: mtLb + ' &nbsp; REKAPITULASI PERTEMUAN TIM' });
    }

    var startCust = lampCur;
    appendLampiransToBlocks(blocks, customLamps, 'lamp', startCust, totalLampDocs);
    customLamps.forEach(function (lp, i) {
        var lb = totalLampDocs === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(startCust + i));
        lampTocs.push({ anc: 'lamp-' + i, lbl: lb + (lp.judul ? ' &nbsp; ' + escapeHtml(lp.judul.toUpperCase()) : '') });
    });

    var footTitle = escapeHtml(t.short + ' ' + c.tahun + ' — ' + (d.judul || '').trim().toUpperCase());
    var bodyRes = paginateFlowBlocks(container, blocks, function (idx, orient) {
        return createDocPageShell({
            orientation: orient,
            footerHtml: o.showFooter ? ('<span class="footer-doc-title">' + footTitle + '</span><span class="footer-doc-right"><span class="footer-page-num">' + (idx + 1) + '</span></span>') : ''
        });
    });
    pageCount += bodyRes.pages.length;

    // DAFTAR ISI OTOMATIS
    if (o.showDaftarIsi) {
        var am = bodyRes.anchorPageMap, toc = frontEntries.slice();
        if (o.showRingkasan !== false) toc.push({ rowClass: 'toc-row-bab', titleHtml: 'RINGKASAN EKSEKUTIF', pageText: String(am['anchor-ringkasan'] || 1) });
        toc.push(
            { rowClass: 'toc-row-bab', titleHtml: 'BAB I &nbsp; PENDAHULUAN', pageText: String(am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'A. Latar Belakang', pageText: String(am['b1-latar'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'B. Tujuan Umum dan Tujuan Khusus', pageText: String(am['b1-tujuan'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'C. Manfaat', pageText: String(am['b1-manfaat'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-sub', titleHtml: 'D. Dasar Hukum dan Regulasi', pageText: String(am['b1-dasar'] || am['bab1'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; INSTRUMEN KHUSUS MUTU &amp; PRIORITAS MASALAH', pageText: String(am['bab2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; TEMA, PQCDSME, AKAR 5 WHYS &amp; VERIFIKASI', pageText: String(am['bab3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; SOLUSI CARL, RENCANA 5W+2H &amp; INITIAL GOAL', pageText: String(am['bab4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; IMPLEMENTASI PERBAIKAN', pageText: String(am['bab5'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB VI &nbsp; MONITORING EVALUASI BULANAN &amp; TRIWULANAN', pageText: String(am['bab6'] || 1) },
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
// 6. RENDERER TAB 15: LAPORAN MUTU KESELURUHAN (INDUK)
// ==========================================================================

function renderIndukPreview(container) {
    var d = state.induk, c = state.cfg, o = d.opts || {}, pimpTitle = c.pimpinanJabatan || 'Kepala Puskesmas';
    var mods = MUTU_TABS.filter(function (t) { return !t.isInduk; });
    var pageCount = 0, frontEntries = [], romanCounter = 1;

    if (o.showCover) {
        container.appendChild(buildCoverPage({ docKind: 'LAPORAN MUTU KESELURUHAN PUSKESMAS', judul: d.judul, subjudul: d.subjudul, penyusun: d.penyusun }));
        pageCount++;
    }
    if (o.showPengesahan) {
        var rLbl = toSmallRoman(romanCounter++);
        var filledCnt = mods.filter(function (m) { return isTabFilled(m.id); }).length;
        container.appendChild(buildPengesahanPage({
            docKind: 'Laporan Mutu Keseluruhan Puskesmas (Induk)', judul: d.judul, pj: c.pjJabatan, tanggal: d.tanggal, showDinkes: !!o.showTtdDinkes,
            summaryInfo: filledCnt + ' / 14 Modul Mutu Terkonsolidasi Tahun ' + c.tahun,
            statement: 'Laporan Mutu Keseluruhan ini merupakan kompilasi resmi seluruh Tim Mutu Klaster ILP, Program Khusus (PPI, KP, MFK, K3, ManRisk, SKM), dan Tim Audit Internal ' + c.puskesmas + '.'
        }, rLbl));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: rLbl });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (o.showDaftarIsi) frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });

    var blocks = [];
    // HALAMAN 1: KOP + JUDUL + RINGKASAN EKSEKUTIF INDUK (MENYATU 1 HALAMAN)
    if (o.showKop) blocks.push({ anchorId: 'anchor-kop', orientation: 'portrait', html: buildKopHtml() });
    blocks.push({ anchorId: o.showKop ? '' : 'anchor-kop', orientation: 'portrait', pairPrev: !!o.showKop, html: '<div class="ka-header-title-block"><div class="ka-header-kind">LAPORAN MUTU KESELURUHAN PUSKESMAS (INDUK)</div><div class="ka-header-title">' + escapeHtml((d.judul || '').toUpperCase()) + '</div><div class="ka-header-sub">' + escapeHtml(d.subjudul || '') + '</div></div>' });
    if (o.showRingkasan !== false) blocks.push({ anchorId: 'anchor-ringkasan', orientation: 'portrait', pairPrev: true, html: buildExecSummaryCardHtml('induk', d.ringkasanNarasi) });

    // BAB I: STATUS KELENGKAPAN 14 MODUL MUTU
    var o1 = getSectionOrient(d, 'i1', 'landscape');
    blocks.push({ anchorId: 'ind-i1', orientation: o1, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB I<br>STATUS KELENGKAPAN 14 PROGRAM &amp; SUB-PROGRAM MUTU</div>' });
    blocks.push({
        isTable: true, orientation: o1, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel 1. Rekapitulasi Status 14 Modul Mutu, ILP & Audit Internal Tahun ' + c.tahun,
        cols: ['No', 'Program / Sub-Program Mutu', 'PJ Klaster / Koordinator', 'Status', 'Tema Perbaikan Prioritas', 'Plan 5W+2H', 'SDCA'],
        rows: mods.map(function (t, i) {
            var td = state.tabs[t.id];
            return [{ text: String(i + 1), className: 'center-cell' }, t.nama, td.pj || t.pj, { text: isTabFilled(t.id) ? 'Terisi' : 'Kosong', className: isTabFilled(t.id) ? 'band-low' : 'band-med' }, td.perumusan.temaPerbaikan || '-', { text: String((td.plan5w2h || []).length), className: 'center-cell' }, { text: String((td.standarBaru.rows || []).length), className: 'center-cell' }];
        })
    });

    // BAB II: CAPAIAN 4 KELOMPOK MUTU + GRAFIK KOMPARASI
    var o2 = getSectionOrient(d, 'i2', 'landscape'), mvAll = [], barSum = [];
    mods.forEach(function (t) {
        var rs = (state.tabs[t.id].monitoring && state.tabs[t.id].monitoring.monthlyRows) || [], sum = 0, cnt = 0;
        rs.forEach(function (r) {
            var tw = calcMonevTriwulan(r);
            mvAll.push([t.short, r.nama || '-', { text: fmtOptVal(r.target), className: 'center-cell' }, { text: fmtOptVal(tw.tw1), className: 'center-cell' }, { text: fmtOptVal(tw.tw2), className: 'center-cell' }, { text: fmtOptVal(tw.tw3), className: 'center-cell' }, { text: fmtOptVal(tw.tw4), className: 'center-cell' }, { text: fmtOptVal(tw.thn), className: 'center-cell', style: 'font-weight:bold;' }]);
            if (tw.thn !== null) { sum += tw.thn; cnt++; }
        });
        if (cnt) barSum.push({ lbl: t.short, val: Math.round((sum / cnt) * 10) / 10, col: '#2563eb' });
    });
    blocks.push({ anchorId: 'ind-i2', orientation: o2, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB II<br>CAPAIAN 4 KELOMPOK MUTU (INM, IMPP, IMPEL ILP &amp; MUTU KHUSUS)</div>' });
    blocks.push({ isTable: true, orientation: o2, pairPrev: true, tableClass: 'dense-table', tableTitle: 'Tabel 2. Kompilasi Capaian Indikator Mutu Triwulan I–IV & Tahunan', cols: ['Modul', 'Indikator Mutu', 'Target', 'TW I', 'TW II', 'TW III', 'TW IV', 'Tahunan'], rows: mvAll.length ? mvAll : _emptyTableRow(8) });
    blocks.push({ orientation: o2, html: buildComparisonBarSvgHtml('KOMPARASI RATA-RATA CAPAIAN TAHUNAN PER PROGRAM MUTU', 'Konsolidasi 14 Modul Mutu UPTD Puskesmas Tahun ' + c.tahun, barSum, '%') });

    // BAB III: REKAP RISIKO, FMEA, HVA, HRA, ICRA, IKP, SKM & AUDIT INTERNAL
    var o3 = getSectionOrient(d, 'i3', 'portrait');
    var skmS = calcSkmSummary((state.tabs.skm && state.tabs.skm.specs.skm_9) || []);
    var au = state.tabs.audit.specs;
    blocks.push({ anchorId: 'ind-i3', orientation: o3, pageBreakBefore: true, html: '<div class="ka-sec-header is-bab-style">BAB III<br>REKAPITULASI RISIKO, FMEA, HVA, HRA, ICRA, IKP, SKM &amp; AUDIT</div>' });
    blocks.push({
        isTable: true, orientation: o3, pairPrev: true, tableClass: 'ka-summary-table', tableTitle: 'Tabel 3. Ringkasan Instrumen Khusus Keselamatan, Risiko, Kepuasan & Audit Internal',
        cols: ['Instrumen Khusus Mutu', 'Ringkasan Rekapitulasi Capaian & Status'],
        rows: [
            [{ text: 'Manajemen Risiko', className: 'ka-sum-aspect' }, (state.tabs.manrisk.specs.mr_reg || []).length + ' Profil Risiko lintas 5 Klaster ILP'],
            [{ text: 'Analisis FMEA', className: 'ka-sum-aspect' }, (state.tabs.manrisk.specs.mr_fmea || []).length + ' Proses Kritis dilakukan redesain penurunan RPN'],
            [{ text: 'MFK (Analisis HVA)', className: 'ka-sum-aspect' }, (state.tabs.mfk.specs.mfk_hva || []).length + ' Potensi Bahaya (Alam, Teknologi, Manusia, Hazmat)'],
            [{ text: 'K3 (Analisis HRA)', className: 'ka-sum-aspect' }, (state.tabs.k3.specs.k3_hra || []).length + ' Identifikasi Bahaya (5 kategori) & Hierarki Pengendalian'],
            [{ text: 'PPI (Analisis ICRA)', className: 'ka-sum-aspect' }, (state.tabs.ppi.specs.icra_prg || []).length + ' ICRA Program | ' + (state.tabs.ppi.specs.icra_kon || []).length + ' ICRA Konstruksi | ' + (state.tabs.ppi.specs.icra_out || []).length + ' ICRA Outbreak'],
            [{ text: 'Keselamatan Pasien (IKP)', className: 'ka-sum-aspect' }, (state.tabs.kp.specs.kp_skp || []).length + ' SKP | ' + (state.tabs.kp.specs.kp_ikp || []).length + ' Insiden IKP tercatat & diinvestigasi'],
            [{ text: 'Keluhan & SKM (9 Unsur)', className: 'ka-sum-aspect' }, (state.tabs.skm.specs.keluhan || []).length + ' Keluhan ditangani | Nilai IKM: ' + formatNumberID(skmS.ikm, 2) + ' — Mutu ' + skmS.kat],
            [{ text: 'Audit Internal & RTM', className: 'ka-sum-aspect' }, (au.aud_rnc || []).length + ' Rencana Audit | ' + (au.aud_tem || []).length + ' Temuan | ' + (au.aud_rtm || []).length + ' Keputusan RTM']
        ]
    });

    // BAB IV: ANALISIS LINTAS KLASTER ILP, EVALUASI TAHUNAN & KOMPILASI SDCA
    var o4 = getSectionOrient(d, 'i4', 'landscape'), sdAll = [];
    mods.forEach(function (t) {
        var td = state.tabs[t.id];
        (td.standarBaru.rows || []).forEach(function (r) { sdAll.push([t.short, getFullAkarDisplay(td, r.kodeAkar, r.akarRef), r.rencanaBerhasil || '-', r.jenisDokumen || '-', r.namaDokumen || '-', r.pj || '-', { text: r.status || '-', className: 'center-cell' }]); });
    });
    blocks.push({ anchorId: 'ind-i4', orientation: o4, pageBreakBefore: true, enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB IV<br>ANALISIS LINTAS KLASTER ILP, EVALUASI TAHUNAN &amp; SDCA</div>' });
    blocks.push({ orientation: o4, html: '<div class="ka-sub-header">A. Analisis Kinerja Mutu Berbasis 5 Klaster ILP</div>' });
    parseRichTextToBlocks(d.analisisIlp || '(Belum diisi)', true, o4).forEach(function (b) { blocks.push(b); });
    blocks.push({ orientation: o4, html: '<div class="ka-sub-header">B. Evaluasi Tahunan Keseluruhan</div>' });
    parseRichTextToBlocks(d.evaluasiTahunan || '(Belum diisi)', true, o4).forEach(function (b) { blocks.push(b); });
    blocks.push({ isTable: true, orientation: o4, exitFlowSection: true, pageBreakBefore: true, tableClass: 'dense-table', tableTitle: 'Tabel 4. Kompilasi Seluruh SK / SOP Standar Baru (SDCA) Tahun ' + c.tahun, cols: ['Modul', 'Akar Penyebab Dominan', 'Rencana Berhasil', 'Jenis', 'Judul SK / SOP Baru', 'PJ', 'Status'], rows: sdAll.length ? sdAll : _emptyTableRow(7) });

    // BAB V: REKOMENDASI, RTL & PENUTUP (MENYATU TTD)
    var o5 = getSectionOrient(d, 'i5', 'portrait');
    blocks.push({ anchorId: 'ind-i5', orientation: o5, pageBreakBefore: true, enterFlowSection: true, html: '<div class="ka-sec-header is-bab-style">BAB V<br>REKOMENDASI, RTL &amp; PENUTUP</div>' });
    blocks.push({ orientation: o5, html: '<div class="ka-sub-header">A. Rekomendasi dan Rencana Tindak Lanjut (RTM)</div>' });
    parseRichTextToBlocks(d.rekomendasiRtl || '(Belum diisi)', true, o5).forEach(function (b) { blocks.push(b); });
    blocks.push({ orientation: o5, html: '<div class="ka-sub-header">B. Penutup</div>' });
    parseRichTextToBlocks(d.penutup || 'Demikian Laporan Mutu Keseluruhan ini ditetapkan.', true, o5).forEach(function (b) { blocks.push(b); });
    if (o.showTtdAkhir) {
        blocks.push({ anchorId: 'anchor-ttd', orientation: o5, html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(pimpTitle, c.kaPuskesmas, c.nipKa, c.pjJabatan, c.pjNama, c.pjNip, d.tanggal) + (o.showTtdDinkes ? buildOptionalDinkesSigHtml() : '') + '</div>' });
    }

    appendLampiransToBlocks(blocks, d.lampirans, 'ilamp', 0, (d.lampirans || []).length);

    var bodyRes = paginateFlowBlocks(container, blocks, function (idx, orient) {
        return createDocPageShell({
            orientation: orient,
            footerHtml: o.showFooter ? ('<span class="footer-doc-title">' + escapeHtml('LAPORAN INDUK MUTU ' + c.tahun + ' — ' + c.puskesmas) + '</span><span class="footer-doc-right"><span class="footer-page-num">' + (idx + 1) + '</span></span>') : ''
        });
    });
    pageCount += bodyRes.pages.length;

    if (o.showDaftarIsi) {
        var am = bodyRes.anchorPageMap, toc = frontEntries.slice();
        if (o.showRingkasan !== false) toc.push({ rowClass: 'toc-row-bab', titleHtml: 'RINGKASAN EKSEKUTIF', pageText: String(am['anchor-ringkasan'] || 1) });
        toc.push(
            { rowClass: 'toc-row-bab', titleHtml: 'BAB I &nbsp; STATUS KELENGKAPAN 14 PROGRAM MUTU', pageText: String(am['ind-i1'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB II &nbsp; CAPAIAN 4 KELOMPOK MUTU (INM, IMPP, IMPEL &amp; KHUSUS)', pageText: String(am['ind-i2'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB III &nbsp; REKAPITULASI RISIKO, FMEA, HVA, HRA, ICRA, IKP, SKM &amp; AUDIT', pageText: String(am['ind-i3'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB IV &nbsp; ANALISIS LINTAS KLASTER ILP, EVALUASI &amp; SDCA', pageText: String(am['ind-i4'] || 1) },
            { rowClass: 'toc-row-bab', titleHtml: 'BAB V &nbsp; REKOMENDASI, RTL &amp; PENUTUP', pageText: String(am['ind-i5'] || 1) }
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
