// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v2.0 by Anwar Hidayat
// FILE 3/7 JS: js/mutu-charts.js
// Berisi: 7+ Generator Grafik & Diagram SVG Presisi Cetak A4/F4
//         (Fishbone 5M+1E 5 Whys, Pohon Masalah/RCA, Pie Chart 100%,
//          Pareto Universal & Intermediate, Bar Initial Goal & Evaluasi,
//          Run/Control Chart, Komparasi SKM/Induk, Prototype Improvement)
//         + Template Grafik Kosong & Tabel Berwarna Time Line
// ==========================================================================

function wrapSvgLines(str, maxChars, maxLines) {
    var words = String(str || '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return ['-'];
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
        var test = cur ? (cur + ' ' + words[i]) : words[i];
        if (test.length <= maxChars) {
            cur = test;
        } else {
            if (cur) lines.push(cur);
            cur = words[i].length > maxChars ? words[i].slice(0, maxChars - 1) : words[i];
            if (lines.length >= maxLines - 1) break;
        }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 3) {
        lines[maxLines - 1] = lines[maxLines - 1].slice(0, Math.max(4, maxChars - 2)) + '..';
    }
    return lines;
}

// TEMPLATE GRAFIK KOSONG (TETAP TAMPIL SAAT TULISAN/ANGKA DIHAPUS)
function buildBlankChartSvgHtml(title, noteText) {
    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 760 190" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="0" y="0" width="760" height="190" fill="#ffffff"/>' +
        '<text x="380" y="20" text-anchor="middle" font-size="10.8" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK / DIAGRAM').toUpperCase()) + '</text>' +
        '<line x1="68" y1="38" x2="68" y2="152" stroke="#000000" stroke-width="1.2"/>' +
        '<line x1="68" y1="152" x2="704" y2="152" stroke="#000000" stroke-width="1.2"/>' +
        '<line x1="68" y1="68" x2="704" y2="68" stroke="#e5e7eb" stroke-dasharray="4,3"/>' +
        '<line x1="68" y1="96" x2="704" y2="96" stroke="#e5e7eb" stroke-dasharray="4,3"/>' +
        '<line x1="68" y1="124" x2="704" y2="124" stroke="#e5e7eb" stroke-dasharray="4,3"/>' +
        '<rect x="175" y="76" width="420" height="38" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="4,3"/>' +
        '<text x="385" y="99" text-anchor="middle" font-size="9.2" fill="#475569">' + escapeHtml(noteText || 'Template Grafik Kosong — Otomatis terisi saat data/angka diinput di sidebar') + '</text>' +
    '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 1. DIAGRAM FISHBONE 5M+1E BERTINGKAT 5 WHYS (6 DURI UTAMA PENUH W1–W5)
// ==========================================================================

function buildFishbone5WhySvgHtml(headText, branches) {
    var byCat = { Man: [], Method: [], Material: [], Machine: [], Money: [], Environment: [] };
    (branches || []).forEach(function (br) {
        var cat = byCat[br.kategori] ? br.kategori : 'Method';
        byCat[cat].push(br);
    });

    var topDefs = [
        { key: 'Man',         label: 'MAN (SDM)',        xEnd: 264, xOut: 218 },
        { key: 'Method',      label: 'METHOD (METODE)',  xEnd: 524, xOut: 478 },
        { key: 'Material',    label: 'MATERIAL (BAHAN)', xEnd: 784, xOut: 738 }
    ];
    var botDefs = [
        { key: 'Machine',     label: 'MACHINE (ALAT/IT)', xEnd: 264, xOut: 218 },
        { key: 'Money',       label: 'MONEY (ANGGARAN)',  xEnd: 524, xOut: 478 },
        { key: 'Environment', label: 'ENVIRONMENT',       xEnd: 784, xOut: 738 }
    ];

    var svg = '<svg class="fishbone-svg" viewBox="0 0 980 480" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="980" height="480" fill="#ffffff"/>';
    svg += '<line x1="16" y1="240" x2="788" y2="240" stroke="#000000" stroke-width="2.6"/>';
    svg += '<polygon points="786,234 802,240 786,246" fill="#000000"/>';
    svg += '<rect x="803" y="170" width="169" height="140" rx="5" fill="#e9ecef" stroke="#000000" stroke-width="2"/>';
    svg += '<text x="887" y="188" text-anchor="middle" font-size="9.3" font-weight="bold" fill="#000000">MASALAH PRIORITAS #1:</text>';

    var headLines = wrapSvgLines(headText || '(Kepala Ikan / Masalah Prioritas)', 21, 5);
    for (var hl = 0; hl < headLines.length; hl++) {
        svg += '<text x="887" y="' + (208 + hl * 16) + '" text-anchor="middle" font-size="10" font-weight="bold" fill="#000000">' + escapeHtml(headLines[hl]) + '</text>';
    }

    function drawCategoryZone(def, isTop) {
        var yOut = isTop ? 34 : 446;
        var ySpine = 240;
        svg += '<line x1="' + def.xOut + '" y1="' + yOut + '" x2="' + def.xEnd + '" y2="' + ySpine + '" stroke="#000000" stroke-width="2"/>';
        var hdrY = isTop ? 8 : 448;
        svg += '<rect x="' + (def.xOut - 65) + '" y="' + hdrY + '" width="130" height="24" rx="3" fill="#e9ecef" stroke="#000000" stroke-width="1.2"/>';
        svg += '<text x="' + def.xOut + '" y="' + (hdrY + 15.5) + '" text-anchor="middle" font-size="9.2" font-weight="bold" fill="#000000">' + escapeHtml(def.label) + '</text>';

        var catBranches = (byCat[def.key] || []).slice(0, 2);
        if (catBranches.length === 0) {
            var emptyY = isTop ? 136 : 346;
            svg += '<text x="' + (def.xOut - 18) + '" y="' + emptyY + '" text-anchor="end" font-size="8.2" font-style="italic" fill="#64748b">(Belum ada cabang)</text>';
            return;
        }

        var colLeft = def.xEnd - 252;
        var zoneYStart = isTop ? 42 : 250;
        var zoneHeight = 188;

        for (var bi = 0; bi < catBranches.length; bi++) {
            var br = catBranches[bi];
            var chain = getBranchWhyChain(br);
            var deep = getBranchDeepestWhy(br);
            var subH = zoneHeight / catBranches.length;
            var bandTop = zoneYStart + bi * subH;

            var yMed = bandTop + (catBranches.length === 1 ? 22 : 16);
            var xJoinAt = function (y) { return def.xOut + ((y - yOut) / (ySpine - yOut)) * (def.xEnd - def.xOut); };
            var xJoin = xJoinAt(yMed);

            svg += '<line x1="' + (colLeft + 6) + '" y1="' + yMed + '" x2="' + xJoin.toFixed(1) + '" y2="' + yMed + '" stroke="#000000" stroke-width="1.3"/>';
            var w1Txt = chain.length > 0 ? ('W1: ' + chain[0].text) : ('W1: ' + (br.faktor || '-'));
            var w1Lines = wrapSvgLines(w1Txt, 31, 2);
            for (var l1 = 0; l1 < w1Lines.length; l1++) {
                svg += '<text x="' + (xJoin - 6).toFixed(1) + '" y="' + (yMed - 4 - (w1Lines.length - 1 - l1) * 9.5) + '" text-anchor="end" font-size="7.8" fill="#000000">' + escapeHtml(w1Lines[l1]) + '</text>';
            }

            var yPrev = yMed;
            var xAnchor = colLeft + 24;
            if (catBranches.length === 1 && chain.length >= 3) {
                var midSteps = chain.slice(1, chain.length - 1).slice(0, 3);
                var stepDy = Math.min(27, Math.floor((subH - 72) / Math.max(1, midSteps.length)));
                for (var ms = 0; ms < midSteps.length; ms++) {
                    var yStep = yMed + (ms + 1) * stepDy;
                    var xStep = xJoinAt(yStep);
                    svg += '<polyline points="' + (xAnchor + 12) + ',' + yPrev + ' ' + xAnchor + ',' + yStep + ' ' + (xStep - 7).toFixed(1) + ',' + yStep + '" fill="none" stroke="#334155" stroke-width="0.95"/>';
                    var midTxt = 'W' + midSteps[ms].level + ': ' + midSteps[ms].text;
                    svg += '<text x="' + (xStep - 9).toFixed(1) + '" y="' + (yStep - 3) + '" text-anchor="end" font-size="7.5" fill="#111111">' + escapeHtml(wrapSvgLines(midTxt, 30, 1)[0]) + '</text>';
                    yPrev = yStep;
                }
            } else if (catBranches.length === 2 && chain.length >= 3) {
                var midC = chain[Math.floor((chain.length - 1) / 2)];
                var yComp = yMed + 16;
                var xComp = xJoinAt(yComp);
                svg += '<line x1="' + (xAnchor + 10) + '" y1="' + yMed + '" x2="' + xAnchor + '" y2="' + yComp + '" stroke="#475569" stroke-width="0.9"/>';
                svg += '<text x="' + (xComp - 8).toFixed(1) + '" y="' + (yComp + 1) + '" text-anchor="end" font-size="7.2" fill="#333333">' + escapeHtml(wrapSvgLines('W' + midC.level + ': ' + midC.text, 30, 1)[0]) + '</text>';
                yPrev = yComp;
            }

            var boxH = catBranches.length === 1 ? 44 : 34;
            var boxY = bandTop + subH - boxH - 4;
            var boxX = colLeft + 4;
            var boxW = Math.max(150, Math.floor(xJoinAt(boxY) - colLeft - 12));

            svg += '<polyline points="' + (xAnchor + 5) + ',' + yPrev + ' ' + (boxX + boxW + 6) + ',' + (boxY + boxH / 2) + ' ' + (boxX + boxW) + ',' + (boxY + boxH / 2) + '" fill="none" stroke="#000000" stroke-width="1.2" stroke-dasharray="3,2"/>';
            svg += '<rect x="' + boxX + '" y="' + boxY + '" width="' + boxW + '" height="' + boxH + '" rx="3" fill="#f3f4f6" stroke="#000000" stroke-width="1.35"/>';

            var leafTag = '[' + (br.kode || 'A') + ' | W' + (deep.level || 1) + '] ';
            var leafLines = wrapSvgLines(leafTag + (deep.text || '-'), 29, catBranches.length === 1 ? 3 : 2);
            for (var ll = 0; ll < leafLines.length; ll++) {
                svg += '<text x="' + (boxX + 5) + '" y="' + (boxY + 12 + ll * 11) + '" text-anchor="start" font-size="7.7" font-weight="bold" fill="#000000">' + escapeHtml(leafLines[ll]) + '</text>';
            }
        }
    }

    topDefs.forEach(function (z) { drawCategoryZone(z, true); });
    botDefs.forEach(function (z) { drawCategoryZone(z, false); });

    svg += '</svg>';
    return '<div class="fishbone-svg-wrap">' + svg +
        '<div class="fishbone-legend"><strong>Hierarki Fishbone 5M+1E + 5 Whys:</strong> Duri Besar = Kategori 5M+1E &amp; Why 1 (acuan <em>Why</em> di 5W+2H) &rarr; Duri Menengah = W2–W4 &rarr; <strong>Kotak Tebal [Kode | W-terdalam] = Duri Terkecil (Akar Diduga Dominan &amp; acuan <em>What</em> di 5W+2H)</strong>.</div>' +
    '</div>';
}

// POHON MASALAH / RCA 5 WHYS
function buildTreeOrRcaDiagramHtml(akarObj) {
    var isTree = (akarObj.method === 'tree');
    var branches = akarObj.branches || [];
    var html = '<div class="tree-rca-box">';

    if (isTree) {
        var dampakArr = String(akarObj.treeDampak || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        if (dampakArr.length === 0) dampakArr = ['(Dampak / Akibat Masalah)'];
        html += '<div class="tree-level"><div class="tree-level-label">1. DAMPAK / AKIBAT (TAJUK POHON MASALAH)</div><div class="tree-nodes-row">' +
            dampakArr.map(function (d) { return '<div class="tree-node" style="text-align:center;">' + escapeHtml(d) + '</div>'; }).join('') +
        '</div></div><div class="tree-arrow-down">&#8593; &nbsp; &#8593; &nbsp; &#8593;</div>';
    }

    html += '<div class="tree-level"><div class="tree-level-label">' + (isTree ? '2. MASALAH INTI (BATANG POHON)' : '1. KEJADIAN / MASALAH INTI (RCA)') + '</div>' +
        '<div class="tree-nodes-row"><div class="tree-node is-core">' + escapeHtml(akarObj.head || '(Masalah Prioritas #1)') + '</div></div></div>' +
        '<div class="tree-arrow-down">&#8593; &nbsp; &#8593; &nbsp; &#8593;</div>';

    html += '<div class="tree-level"><div class="tree-level-label">' + (isTree ? '3. PENELUSURAN AKAR BERJENJANG 5 WHYS HINGGA AKAR TERDALAM' : '2. FAKTOR KONTRIBUTOR &amp; PENDALAMAN 5 WHYS HINGGA ROOT CAUSE') + '</div><div class="tree-nodes-row">';
    if (branches.length === 0) {
        html += '<div class="tree-node">(Belum ada cabang analisis 5 Whys)</div>';
    } else {
        branches.forEach(function (br, i) {
            var chain = getBranchWhyChain(br);
            var deep = getBranchDeepestWhy(br);
            var stepsHtml = chain.map(function (step, idx) {
                var isLast = (idx === chain.length - 1);
                return '<div style="margin-top:2px;' + (isLast ? 'font-weight:bold;background:#e9ecef;padding:2px 4px;border:0.6pt solid #000;' : '') + '">' +
                    (isLast ? ('[' + escapeHtml(br.kode || ('A' + (i + 1))) + ' | W' + step.level + ' — Diduga Dominan]: ') : ('W' + step.level + ': ')) +
                    escapeHtml(step.text) +
                '</div>';
            }).join('');
            html += '<div class="tree-node is-root-leaf">' +
                '<div style="font-weight:bold;border-bottom:0.6pt solid #444;padding-bottom:2px;margin-bottom:2px;">' +
                    escapeHtml(br.kode || ('A' + (i + 1))) + ' — ' + escapeHtml(br.faktor || br.kategori || '-') +
                '</div>' + (stepsHtml || '<div>' + escapeHtml(deep.text || '-') + '</div>') +
            '</div>';
        });
    }
    html += '</div></div></div>';
    return html;
}

// ==========================================================================
// 2. PIE CHART PROPORSI 100% AKAR PENYEBAB TERBUKTI DOMINAN
// ==========================================================================

function buildDominanPieChartSvgHtml(verifRows) {
    var pd = getDominanProporsiData(verifRows);
    var slices = pd.slices || [];
    if (slices.length === 0) {
        return buildBlankChartSvgHtml('PIE CHART PROPORSI AKAR PENYEBAB DOMINAN (100%)', 'Centang akar terbukti dominan & isi proporsi (%) untuk menampilkan Pie Chart');
    }

    var palette = ['#2563eb', '#0f766e', '#d97706', '#7c3aed', '#dc2626', '#0284c7', '#4f46e5', '#059669'];
    var cx = 144, cy = 124, r = 90;
    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 760 248" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="760" height="248" fill="#ffffff"/>';
    svg += '<text x="380" y="18" text-anchor="middle" font-size="11.2" font-weight="bold" fill="#000000">PROPORSI KONTRIBUSI AKAR PENYEBAB TERBUKTI DOMINAN (TOTAL = 100%)</text>';

    if (slices.length === 1) {
        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + palette[0] + '" stroke="#ffffff" stroke-width="1.5"/>';
        svg += '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#ffffff">' + escapeHtml(slices[0].kode) + ' (100%)</text>';
    } else {
        var cumAngle = -Math.PI / 2;
        slices.forEach(function (sl, i) {
            var frac = Math.max(0.001, sl.pct / 100);
            var angle = frac * Math.PI * 2;
            var endAngle = cumAngle + angle;
            var x1 = cx + r * Math.cos(cumAngle), y1 = cy + r * Math.sin(cumAngle);
            var x2 = cx + r * Math.cos(endAngle), y2 = cy + r * Math.sin(endAngle);
            var largeArc = angle > Math.PI ? 1 : 0;
            var col = palette[i % palette.length];
            var dPath = 'M ' + cx + ' ' + cy + ' L ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2) + ' Z';
            svg += '<path d="' + dPath + '" fill="' + col + '" stroke="#ffffff" stroke-width="1.6"/>';
            if (sl.pct >= 7) {
                var mid = cumAngle + angle / 2;
                var lx = cx + (r * 0.62) * Math.cos(mid), ly = cy + (r * 0.62) * Math.sin(mid);
                svg += '<text x="' + lx.toFixed(1) + '" y="' + (ly - 2).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="bold" fill="#ffffff">' + escapeHtml(sl.kode) + '</text>';
                svg += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 10).toFixed(1) + '" text-anchor="middle" font-size="8.6" font-weight="bold" fill="#ffffff">' + formatNumberID(sl.pct) + '%</text>';
            }
            cumAngle = endAngle;
        });
    }

    var legX = 272, legY = 44;
    svg += '<text x="' + legX + '" y="36" font-size="9.5" font-weight="bold" fill="#000000">RINCIAN AKAR PENYEBAB DOMINAN:</text>';
    var stepY = Math.min(36, Math.floor(182 / Math.max(1, slices.length)));
    slices.forEach(function (sj, j) {
        var col = palette[j % palette.length];
        var rowY = legY + j * stepY;
        svg += '<rect x="' + legX + '" y="' + (rowY + 2) + '" width="12" height="12" rx="2" fill="' + col + '" stroke="#000000" stroke-width="0.6"/>';
        svg += '<text x="' + (legX + 18) + '" y="' + (rowY + 11.5) + '" font-size="9" font-weight="bold" fill="#000000">' + escapeHtml('[' + sj.kode + ' — ' + sj.kategori + '] ' + formatNumberID(sj.pct) + '%') + '</text>';
        svg += '<text x="' + (legX + 18) + '" y="' + (rowY + 23) + '" font-size="8.3" fill="#222222">' + escapeHtml(wrapSvgLines(sj.penyebab, 70, 1)[0]) + '</text>';
    });

    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg +
        '<div class="tqm-chart-note"><strong>Catatan Pie Chart:</strong> Seluruh akar penyebab terbukti dominan dinormalisasi terhadap total 100% kontribusi guna memetakan bobot prioritas intervensi.</div>' +
    '</div>';
}

// ==========================================================================
// 3. PARETO UNIVERSAL (USG/F, IMPP 3H+1P, HVA, FMEA RPN, ICRA)
// ==========================================================================

function buildGenericParetoSvgHtml(items, title, subtitle, unit) {
    var list = (items || []).filter(function (x) { return (parseFloat(x.val) || 0) > 0; }).slice();
    if (list.length === 0) return buildBlankChartSvgHtml(title || 'BAR CHART PARETO');

    list.sort(function (a, b) { return b.val - a.val; });
    list = list.slice(0, 8);
    var total = list.reduce(function (a, x) { return a + (+x.val || 0); }, 0) || 1;
    var maxBar = Math.max.apply(null, list.map(function (x) { return +x.val || 0; })) * 1.15;
    if (unit === '%' && maxBar <= 100) maxBar = 100;

    var L = 62, R = 740, T = 44, B = 190, W = R - L, H = B - T;
    function yVal(v) { return B - (Math.max(0, v) / maxBar) * H; }
    function yPct(p) { return B - (Math.min(100, Math.max(0, p)) / 100) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 246" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="246" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">' + escapeHtml((title || 'BAR CHART PARETO').toUpperCase()) + '</text>';
    if (subtitle) svg += '<text x="410" y="32" text-anchor="middle" font-size="8.6" fill="#333333">' + escapeHtml(subtitle) + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = (maxBar / 4) * g, gy = yVal(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit || '') + '</text>';
        svg += '<text x="' + (R + 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="start" font-size="8.2" fill="#b45309">' + (g * 25) + '%</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + R + '" y1="' + T + '" x2="' + R + '" y2="' + B + '" stroke="#b45309" stroke-width="1"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    var slotW = W / list.length, barW = Math.min(54, Math.max(22, slotW * 0.52)), cum = 0, pts = [];
    list.forEach(function (it, i) {
        var cx = L + slotW * i + slotW / 2, y = yVal(it.val);
        svg += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, B - y).toFixed(1) + '" fill="#2563eb" stroke="#000000" stroke-width="0.8"/>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="8.4" font-weight="bold" fill="#000000">' + formatNumberID(it.val) + escapeHtml(unit || '') + '</text>';
        var lblLines = wrapSvgLines(it.lbl, Math.max(12, Math.floor(slotW / 5.4)), 2);
        lblLines.forEach(function (ln, li) {
            svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 13 + li * 11) + '" text-anchor="middle" font-size="7.7" font-weight="' + (li === 0 ? 'bold' : 'normal') + '" fill="#000000">' + escapeHtml(ln) + '</text>';
        });
        cum += (+it.val || 0);
        var pct = Math.round((cum / total) * 100);
        pts.push({ x: cx, y: yPct(pct), pct: pct });
    });

    svg += '<polyline points="' + pts.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ') + '" fill="none" stroke="#d97706" stroke-width="2"/>';
    pts.forEach(function (c) {
        svg += '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.5" fill="#d97706" stroke="#ffffff" stroke-width="1"/>';
        svg += '<text x="' + c.x.toFixed(1) + '" y="' + (c.y - 7).toFixed(1) + '" text-anchor="middle" font-size="7.9" font-weight="bold" fill="#92400e">' + c.pct + '%</text>';
    });
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 4. BAR CHART INITIAL GOAL (BASELINE VS TARGET) & BAR KOMPARASI UMUM
// ==========================================================================

function buildInitialGoalBarChartSvgHtml(ig) {
    ig = ig || {};
    var baseVal = parseFloat(ig.baselineNum) || 0;
    var tgtVal = parseFloat(ig.targetNum) || 0;
    if (baseVal === 0 && tgtVal === 0) {
        return buildBlankChartSvgHtml('KOMPARASI INITIAL GOAL: BASELINE VS TARGET');
    }
    var unit = ig.unit || '';
    var diff = tgtVal - baseVal;
    var maxVal = Math.max(10, baseVal, tgtVal) * 1.18;
    if (unit === '%' && maxVal > 100 && baseVal <= 100 && tgtVal <= 100) maxVal = 100;

    var L = 85, R = 640, T = 44, B = 182, H = B - T;
    function yPos(v) { return B - (Math.max(0, v) / maxVal) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 720 222" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="720" height="222" fill="#ffffff"/>';
    svg += '<text x="360" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">KOMPARASI INITIAL GOAL: CAPAIAN SAAT INI VS RENCANA TARGET</text>';
    svg += '<text x="360" y="32" text-anchor="middle" font-size="9" fill="#333333">' + escapeHtml(ig.labelIndikator || 'Indikator Masalah Utama') + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = (maxVal / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#d1d5db" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 8) + '" y="' + (gy + 3.5).toFixed(1) + '" text-anchor="end" font-size="8.5" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit) + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.3"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.3"/>';

    var b1X = 185, b2X = 425, bW = 115, y1 = yPos(baseVal), y2 = yPos(tgtVal);
    svg += '<rect x="' + b1X + '" y="' + y1.toFixed(1) + '" width="' + bW + '" height="' + Math.max(2, B - y1).toFixed(1) + '" fill="#94a3b8" stroke="#000000"/>';
    svg += '<text x="' + (b1X + bW / 2) + '" y="' + (y1 - 6).toFixed(1) + '" text-anchor="middle" font-size="10.2" font-weight="bold" fill="#000000">' + formatNumberID(baseVal) + escapeHtml(unit) + '</text>';
    svg += '<text x="' + (b1X + bW / 2) + '" y="' + (B + 16) + '" text-anchor="middle" font-size="9.2" font-weight="bold" fill="#000000">Capaian Saat Ini (Baseline)</text>';

    svg += '<rect x="' + b2X + '" y="' + y2.toFixed(1) + '" width="' + bW + '" height="' + Math.max(2, B - y2).toFixed(1) + '" fill="#2563eb" stroke="#000000"/>';
    svg += '<text x="' + (b2X + bW / 2) + '" y="' + (y2 - 6).toFixed(1) + '" text-anchor="middle" font-size="10.2" font-weight="bold" fill="#1e3a8a">' + formatNumberID(tgtVal) + escapeHtml(unit) + '</text>';
    svg += '<text x="' + (b2X + bW / 2) + '" y="' + (B + 16) + '" text-anchor="middle" font-size="9.2" font-weight="bold" fill="#000000">Rencana Target (Initial Goal)</text>';

    var midX = (b1X + bW + b2X) / 2, midY = Math.min(y1, y2) + 26;
    svg += '<line x1="' + (b1X + bW + 10) + '" y1="' + midY.toFixed(1) + '" x2="' + (b2X - 12) + '" y2="' + midY.toFixed(1) + '" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="4,2"/>';
    svg += '<polygon points="' + (b2X - 14) + ',' + (midY - 4).toFixed(1) + ' ' + (b2X - 6) + ',' + midY.toFixed(1) + ' ' + (b2X - 14) + ',' + (midY + 4).toFixed(1) + '" fill="#0f766e"/>';
    svg += '<rect x="' + (midX - 44) + '" y="' + (midY - 22).toFixed(1) + '" width="88" height="17" rx="3" fill="#ecfdf5" stroke="#0f766e" stroke-width="0.9"/>';
    svg += '<text x="' + midX + '" y="' + (midY - 10).toFixed(1) + '" text-anchor="middle" font-size="8.6" font-weight="bold" fill="#065f46">Target: ' + escapeHtml((diff >= 0 ? '+' : '') + formatNumberID(diff) + unit) + '</text>';
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

function buildComparisonBarSvgHtml(title, subtitle, bars, unit) {
    var hasVal = (bars || []).some(function (b) { return (parseFloat(b.val) || 0) > 0; });
    if (!hasVal) return buildBlankChartSvgHtml(title || 'GRAFIK KOMPARASI');

    var maxVal = Math.max(10, Math.max.apply(null, bars.map(function (b) { return parseFloat(b.val) || 0; }))) * 1.15;
    if (unit === '%' && maxVal > 100 && bars.every(function (b) { return (parseFloat(b.val) || 0) <= 100; })) maxVal = 100;

    var L = 66, R = 755, T = 44, B = 186, H = B - T;
    var slotW = (R - L) / bars.length, barW = Math.min(54, Math.max(18, slotW * 0.56));
    function yPos(v) { return B - (Math.max(0, v) / maxVal) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 800 232" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="800" height="232" fill="#ffffff"/>';
    svg += '<text x="400" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK KOMPARASI').toUpperCase()) + '</text>';
    if (subtitle) svg += '<text x="400" y="32" text-anchor="middle" font-size="8.8" fill="#333333">' + escapeHtml(subtitle) + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = (maxVal / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit || '') + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    bars.forEach(function (b, i) {
        var v = parseFloat(b.val) || 0, cx = L + slotW * i + slotW / 2, y = yPos(v);
        svg += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, B - y).toFixed(1) + '" fill="' + (b.col || '#2563eb') + '" stroke="#000000" stroke-width="0.8"/>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="8.2" font-weight="bold" fill="#000000">' + formatNumberID(v) + escapeHtml(unit || '') + '</text>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 14) + '" text-anchor="middle" font-size="7.8" font-weight="bold" fill="#000000">' + escapeHtml(wrapSvgLines(b.lbl, 11, 1)[0]) + '</text>';
    });
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 5. RUN CHART / CONTROL CHART MONITORING (OTOMATIS DARI TREN BULANAN)
// ==========================================================================

function buildMonitoringChartSvgHtml(mon) {
    var mRows = (mon && mon.monthlyRows) ? mon.monthlyRows : [];
    var r0 = mRows[0] || null;
    var pts = [];
    if (r0 && Array.isArray(r0.months)) {
        r0.months.forEach(function (v, idx) {
            if (v !== '' && v !== null && v !== undefined && !isNaN(parseFloat(v))) {
                pts.push({ label: MONTH_SHORT[idx], nilai: parseFloat(v), target: parseFloat(r0.target) || 0 });
            }
        });
    }
    var isControl = (!mon || mon.chartType !== 'run');
    var title = (mon && mon.chartTitle) || (r0 && r0.nama ? (isControl ? 'CONTROL CHART: ' : 'RUN CHART: ') + r0.nama : 'CONTROL CHART MONITORING BULANAN');
    if (pts.length === 0) return buildBlankChartSvgHtml(title, 'Isi angka capaian bulanan (Jan–Des) untuk menampilkan Run / Control Chart');

    var unit = (r0 && r0.unit !== undefined) ? r0.unit : ((mon && mon.chartUnit) || '%');
    var vals = pts.map(function (p) { return p.nilai; });
    var tgts = pts.map(function (p) { return p.target; });

    var mean = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    var sorted = vals.slice().sort(function (a, b) { return a - b; });
    var median = sorted.length % 2 === 1 ? sorted[Math.floor(sorted.length / 2)] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;

    var mrSum = 0;
    for (var m = 1; m < vals.length; m++) mrSum += Math.abs(vals[m] - vals[m - 1]);
    var mrBar = vals.length > 1 ? (mrSum / (vals.length - 1)) : 0;
    var ucl = mean + 2.66 * mrBar;
    var lcl = mean - 2.66 * mrBar;
    if (unit === '%') { ucl = Math.min(100, ucl); lcl = Math.max(0, lcl); }

    var allNums = vals.concat(tgts).concat(isControl ? [ucl, lcl] : [median]);
    var minY = Math.min.apply(null, allNums), maxY = Math.max.apply(null, allNums);
    var pad = Math.max(4, (maxY - minY) * 0.22);
    var yLo = Math.max(0, Math.floor((minY - pad) / 5) * 5);
    var yHi = Math.ceil((maxY + pad) / 5) * 5;
    if (unit === '%' && maxY <= 100) yHi = Math.min(100, Math.max(yHi, 100));
    if (yHi <= yLo) yHi = yLo + 10;

    var L = 66, R = 735, T = 40, B = 192, W = R - L, H = B - T;
    function yPos(v) { return B - ((v - yLo) / (yHi - yLo)) * H; }
    function xPos(idx) { return pts.length === 1 ? (L + W / 2) : (L + (idx / (pts.length - 1)) * W); }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 238" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="238" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">' + escapeHtml(title.toUpperCase()) + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = yLo + ((yHi - yLo) / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit) + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    var lastTgt = tgts[tgts.length - 1] || 0;
    if (lastTgt > 0) {
        var yTgt = yPos(lastTgt);
        svg += '<line x1="' + L + '" y1="' + yTgt.toFixed(1) + '" x2="' + R + '" y2="' + yTgt.toFixed(1) + '" stroke="#059669" stroke-width="1.4" stroke-dasharray="6,3"/>';
        svg += '<text x="' + (R + 5) + '" y="' + (yTgt + 3).toFixed(1) + '" font-size="8.1" font-weight="bold" fill="#065f46">Target: ' + formatNumberID(lastTgt) + '</text>';
    }

    if (isControl) {
        [[ucl, '#dc2626', 'UCL', '3,3'], [mean, '#475569', 'CL', '4,2'], [lcl, '#dc2626', 'LCL', '3,3']].forEach(function (ln) {
            var yL = yPos(ln[0]);
            svg += '<line x1="' + L + '" y1="' + yL.toFixed(1) + '" x2="' + R + '" y2="' + yL.toFixed(1) + '" stroke="' + ln[1] + '" stroke-width="1" stroke-dasharray="' + ln[3] + '"/>';
            svg += '<text x="' + (R + 5) + '" y="' + (yL + 3).toFixed(1) + '" font-size="7.9" fill="' + ln[1] + '">' + ln[2] + ': ' + formatNumberID(ln[0]) + '</text>';
        });
    } else {
        var yMed = yPos(median);
        svg += '<line x1="' + L + '" y1="' + yMed.toFixed(1) + '" x2="' + R + '" y2="' + yMed.toFixed(1) + '" stroke="#d97706" stroke-width="1.2" stroke-dasharray="4,2"/>';
        svg += '<text x="' + (R + 5) + '" y="' + (yMed + 3).toFixed(1) + '" font-size="8.1" fill="#92400e">Median: ' + formatNumberID(median) + '</text>';
    }

    svg += '<polyline points="' + pts.map(function (p, i) { return xPos(i).toFixed(1) + ',' + yPos(vals[i]).toFixed(1); }).join(' ') + '" fill="none" stroke="#2563eb" stroke-width="2.2"/>';
    pts.forEach(function (p, j) {
        var px = xPos(j), py = yPos(vals[j]);
        svg += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.8" fill="#2563eb" stroke="#ffffff" stroke-width="1.2"/>';
        svg += '<text x="' + px.toFixed(1) + '" y="' + (py - 8).toFixed(1) + '" text-anchor="middle" font-size="8.2" font-weight="bold" fill="#000000">' + formatNumberID(vals[j]) + '</text>';
        svg += '<text x="' + px.toFixed(1) + '" y="' + (B + 14) + '" text-anchor="middle" font-size="8.4" font-weight="bold" fill="#000000">' + escapeHtml(p.label) + '</text>';
    });

    svg += '<text x="410" y="228" text-anchor="middle" font-size="8.2" fill="#333333">' +
        'Biru: Capaian Aktual  |  Hijau Putus: Target (' + formatNumberID(lastTgt) + escapeHtml(unit) + ')  |  ' +
        (isControl ? ('CL: ' + formatNumberID(mean) + '  |  UCL: ' + formatNumberID(ucl) + '  |  LCL: ' + formatNumberID(lcl)) : ('Median: ' + formatNumberID(median))) +
    '</text></svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 6. PARETO INTERMEDIATE TARGET & KOMPARASI EVALUASI INITIAL GOAL
// ==========================================================================

function buildParetoIntermediateSvgHtml(interRows) {
    var list = (interRows || []).map(function (r) {
        var seb = parseFloat(r.sebelum) || 0, tgt = parseFloat(r.target) || 0, ses = parseFloat(r.sesudah) || 0;
        return { kode: r.kodeAkar || '-', nama: r.namaAkar || '-', sebelum: seb, target: tgt, sesudah: ses, satuan: r.satuan || '%', gain: Math.max(0, ses - seb) };
    }).filter(function (x) { return x.sebelum > 0 || x.sesudah > 0 || x.target > 0; });

    if (list.length === 0) return buildBlankChartSvgHtml('BAR CHART PARETO INTERMEDIATE TARGET: SEBELUM VS SESUDAH');
    list.sort(function (a, b) { return b.gain - a.gain; });

    var totalGain = list.reduce(function (a, x) { return a + x.gain; }, 0);
    var maxBar = Math.max(10, Math.max.apply(null, list.map(function (x) { return Math.max(x.sebelum, x.target, x.sesudah); })));
    var u0 = list[0].satuan || '%';
    maxBar = (u0 === '%' && maxBar <= 100) ? 100 : (maxBar * 1.15);

    var L = 62, R = 740, T = 44, B = 190, W = R - L, H = B - T;
    function yVal(v) { return B - (Math.max(0, v) / maxBar) * H; }
    function yPct(p) { return B - (Math.min(100, Math.max(0, p)) / 100) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 248" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="248" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="10.8" font-weight="bold" fill="#000000">BAR CHART PARETO KOMPARASI INTERMEDIATE TARGET: SEBELUM VS SESUDAH</text>';
    svg += '<text x="410" y="32" text-anchor="middle" font-size="8.4" fill="#333333">(Diurutkan dari Peningkatan Terbesar ke Terkecil + Kurva Kumulatif Kontribusi Perbaikan)</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = (maxBar / 4) * g, gy = yVal(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.1" fill="#333333">' + formatNumberID(gv) + escapeHtml(u0) + '</text>';
        svg += '<text x="' + (R + 6) + '" y="' + (gy + 3).toFixed(1) + '" font-size="8.1" fill="#b45309">' + (g * 25) + '%</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + R + '" y1="' + T + '" x2="' + R + '" y2="' + B + '" stroke="#b45309" stroke-width="1"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    var slotW = W / list.length, barW = Math.min(36, Math.max(16, (slotW - 22) / 2)), cumGain = 0, cumPts = [];
    list.forEach(function (item, i) {
        var cx = L + slotW * i + slotW / 2, xSeb = cx - barW - 2, xSes = cx + 2;
        var ySeb = yVal(item.sebelum), ySes = yVal(item.sesudah);
        svg += '<rect x="' + xSeb.toFixed(1) + '" y="' + ySeb.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, B - ySeb).toFixed(1) + '" fill="#94a3b8" stroke="#000000" stroke-width="0.8"/>';
        svg += '<text x="' + (xSeb + barW / 2).toFixed(1) + '" y="' + (ySeb - 4).toFixed(1) + '" text-anchor="middle" font-size="7.8" fill="#333333">' + formatNumberID(item.sebelum) + '</text>';
        svg += '<rect x="' + xSes.toFixed(1) + '" y="' + ySes.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, B - ySes).toFixed(1) + '" fill="#0f766e" stroke="#000000" stroke-width="0.8"/>';
        svg += '<text x="' + (xSes + barW / 2).toFixed(1) + '" y="' + (ySes - 4).toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="bold" fill="#065f46">' + formatNumberID(item.sesudah) + '</text>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 13) + '" text-anchor="middle" font-size="8.4" font-weight="bold" fill="#000000">[' + escapeHtml(item.kode) + '] (+' + formatNumberID(item.gain) + ')</text>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 25) + '" text-anchor="middle" font-size="7.5" fill="#333333">' + escapeHtml(wrapSvgLines(item.nama, Math.max(15, Math.floor(slotW / 5.4)), 1)[0]) + '</text>';
        cumGain += item.gain;
        var pct = totalGain > 0 ? (cumGain / totalGain) * 100 : ((i + 1) / list.length) * 100;
        cumPts.push({ x: cx, y: yPct(pct), pct: Math.round(pct) });
    });

    svg += '<polyline points="' + cumPts.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ') + '" fill="none" stroke="#d97706" stroke-width="2"/>';
    cumPts.forEach(function (c) {
        svg += '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.4" fill="#d97706" stroke="#ffffff"/>';
        svg += '<text x="' + c.x.toFixed(1) + '" y="' + (c.y - 7).toFixed(1) + '" text-anchor="middle" font-size="7.8" font-weight="bold" fill="#92400e">' + c.pct + '%</text>';
    });
    svg += '<rect x="175" y="232" width="10" height="9" fill="#94a3b8" stroke="#000"/><text x="189" y="240" font-size="8.2">Sebelum</text>';
    svg += '<rect x="275" y="232" width="10" height="9" fill="#0f766e" stroke="#000"/><text x="289" y="240" font-size="8.2">Sesudah</text>';
    svg += '<line x1="385" y1="236.5" x2="406" y2="236.5" stroke="#d97706" stroke-width="2"/><text x="411" y="240" font-size="8.2" fill="#92400e">Kurva Pareto Kumulatif (%)</text>';
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

function buildParetoInitialGoalSvgHtml(eg) {
    eg = eg || {};
    var seb = parseFloat(eg.sebelum) || 0, tgt = parseFloat(eg.target) || 0, ses = parseFloat(eg.sesudah) || 0;
    if (seb === 0 && tgt === 0 && ses === 0) {
        return buildBlankChartSvgHtml('EVALUASI INITIAL GOAL: SEBELUM VS TARGET VS SESUDAH');
    }
    var unit = eg.satuan || '', diff = ses - seb;
    var maxVal = Math.max(10, seb, tgt, ses) * 1.16;
    if (unit === '%' && seb <= 100 && tgt <= 100 && ses <= 100) maxVal = 100;

    var L = 80, R = 670, T = 44, B = 184, H = B - T;
    function yPos(v) { return B - (Math.max(0, v) / maxVal) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 750 228" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="750" height="228" fill="#ffffff"/>';
    svg += '<text x="375" y="18" text-anchor="middle" font-size="10.8" font-weight="bold" fill="#000000">BAR CHART EVALUASI INITIAL GOAL: SEBELUM VS TARGET VS SESUDAH</text>';
    svg += '<text x="375" y="32" text-anchor="middle" font-size="8.8" fill="#333333">' + escapeHtml(eg.uraian || 'Indikator Utama') + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = (maxVal / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.3" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit) + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    var bars = [
        { x: 140, val: seb, col: '#94a3b8', lbl: 'Sebelum Perbaikan' },
        { x: 325, val: tgt, col: '#2563eb', lbl: 'Target Initial Goal' },
        { x: 510, val: ses, col: (ses >= tgt ? '#059669' : '#dc2626'), lbl: 'Sesudah Perbaikan' }
    ];
    bars.forEach(function (b) {
        var y = yPos(b.val);
        svg += '<rect x="' + b.x + '" y="' + y.toFixed(1) + '" width="105" height="' + Math.max(2, B - y).toFixed(1) + '" fill="' + b.col + '" stroke="#000000"/>';
        svg += '<text x="' + (b.x + 52.5) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="bold" fill="#000000">' + formatNumberID(b.val) + escapeHtml(unit) + '</text>';
        svg += '<text x="' + (b.x + 52.5) + '" y="' + (B + 15) + '" text-anchor="middle" font-size="9" font-weight="bold" fill="#000000">' + b.lbl + '</text>';
    });
    var yT = yPos(tgt);
    svg += '<line x1="' + L + '" y1="' + yT.toFixed(1) + '" x2="' + R + '" y2="' + yT.toFixed(1) + '" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="5,3"/>';
    var stTxt = 'Perubahan Capaian: ' + (diff >= 0 ? '+' : '') + formatNumberID(diff) + unit + '  |  Status: ' + (ses >= tgt ? 'TERCAPAI / MELAMPAUI TARGET' : 'BELUM MENCAPAI TARGET');
    svg += '<text x="375" y="219" text-anchor="middle" font-size="8.9" font-weight="bold" fill="' + (ses >= tgt ? '#065f46' : '#991b1b') + '">' + escapeHtml(stTxt) + '</text>';
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 7. DIAGRAM PROTOTYPE IMPROVEMENT (4 KOLOM + UMPAN BALIK SDCA) & TIME LINE
// ==========================================================================

function buildPrototypeImprovementSvgHtml(proto) {
    proto = proto || {};
    var inputs = (proto.inputKondisi || []).filter(Boolean).slice(0, 4);
    var steps = (proto.langkahInovasi || []).filter(function (s) { return s && (s.judul || s.uraian); }).slice(0, 4);
    var outputs = (proto.outputMutu || []).filter(Boolean).slice(0, 4);
    var outcomes = (proto.outcomeDampak || []).filter(Boolean).slice(0, 4);
    if (!inputs.length) inputs = ['(Input / Kondisi Awal Masalah)'];
    if (!steps.length) steps = [{ judul: '1. Proses Inovasi Utama', uraian: '(Langkah perbaikan 5W+2H)' }];
    if (!outputs.length) outputs = ['(Output Peningkatan Mutu & Kinerja)'];
    if (!outcomes.length) outcomes = ['(Outcome / Dampak & Standar Baru SDCA)'];

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 980 370" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="980" height="370" fill="#ffffff"/>';
    svg += '<rect x="10" y="8" width="960" height="30" rx="4" fill="#0f172a"/>';
    svg += '<text x="490" y="27" text-anchor="middle" font-size="11" font-weight="bold" fill="#ffffff">' +
        escapeHtml((proto.judul || 'DIAGRAM PROTOTYPE IMPROVEMENT — ALUR INOVASI & DAMPAK').toUpperCase().slice(0, 96)) + '</text>';

    var cols = [
        { x: 12,  w: 205, title: '1. INPUT (KONDISI AWAL)',       hdrBg: '#475569', boxBg: '#f8fafc', brd: '#64748b' },
        { x: 245, w: 265, title: '2. PROSES INOVASI (PROTOTYPE)', hdrBg: '#1d4ed8', boxBg: '#eff6ff', brd: '#2563eb' },
        { x: 538, w: 205, title: '3. OUTPUT (MUTU & KINERJA)',    hdrBg: '#0f766e', boxBg: '#f0fdfa', brd: '#0d9488' },
        { x: 771, w: 197, title: '4. OUTCOME (DAMPAK & SDCA)',    hdrBg: '#065f46', boxBg: '#ecfdf5', brd: '#059669' }
    ];
    var topY = 50, bodyH = 282;

    [219, 512, 745].forEach(function (ax) {
        var ay = topY + bodyH / 2 + 6;
        svg += '<line x1="' + ax + '" y1="' + ay + '" x2="' + (ax + 18) + '" y2="' + ay + '" stroke="#0f172a" stroke-width="2.4"/>';
        svg += '<polygon points="' + (ax + 16) + ',' + (ay - 6) + ' ' + (ax + 25) + ',' + ay + ' ' + (ax + 16) + ',' + (ay + 6) + '" fill="#0f172a"/>';
    });

    cols.forEach(function (c) {
        svg += '<rect x="' + c.x + '" y="' + topY + '" width="' + c.w + '" height="' + bodyH + '" rx="5" fill="' + c.boxBg + '" stroke="' + c.brd + '" stroke-width="1.4"/>';
        svg += '<rect x="' + c.x + '" y="' + topY + '" width="' + c.w + '" height="26" rx="4" fill="' + c.hdrBg + '"/>';
        svg += '<text x="' + (c.x + c.w / 2) + '" y="' + (topY + 17) + '" text-anchor="middle" font-size="9.2" font-weight="bold" fill="#ffffff">' + escapeHtml(c.title) + '</text>';
    });

    function drawCards(col, items, maxChars) {
        var padTop = topY + 34, gap = 7;
        var cardH = Math.min(72, Math.floor((bodyH - 42 - gap * (items.length - 1)) / items.length));
        items.forEach(function (txt, i) {
            var cy = padTop + i * (cardH + gap);
            svg += '<rect x="' + (col.x + 7) + '" y="' + cy + '" width="' + (col.w - 14) + '" height="' + cardH + '" rx="4" fill="#ffffff" stroke="' + col.brd + '" stroke-width="0.9"/>';
            var lines = wrapSvgLines(txt, maxChars, cardH >= 58 ? 4 : 3);
            var y0 = cy + Math.max(13, Math.floor((cardH - lines.length * 11.5) / 2) + 9);
            lines.forEach(function (l, li) { svg += '<text x="' + (col.x + 13) + '" y="' + (y0 + li * 11.5) + '" font-size="8.3" fill="#0f172a">' + escapeHtml(l) + '</text>'; });
        });
    }
    drawCards(cols[0], inputs, 27);
    drawCards(cols[2], outputs, 27);
    drawCards(cols[3], outcomes, 26);

    var pCol = cols[1], pTop = topY + 34, pGap = 9;
    var pCardH = Math.min(60, Math.floor((bodyH - 42 - pGap * (steps.length - 1)) / steps.length));
    steps.forEach(function (st, s) {
        var sy = pTop + s * (pCardH + pGap);
        svg += '<rect x="' + (pCol.x + 8) + '" y="' + sy + '" width="' + (pCol.w - 16) + '" height="' + pCardH + '" rx="4" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>';
        svg += '<text x="' + (pCol.x + 14) + '" y="' + (sy + 14) + '" font-size="8.7" font-weight="bold" fill="#1e3a8a">' + escapeHtml(wrapSvgLines(st.judul || ('Langkah ' + (s + 1)), 35, 1)[0]) + '</text>';
        wrapSvgLines(st.uraian || '', 38, pCardH >= 52 ? 3 : 2).forEach(function (dl, di) {
            svg += '<text x="' + (pCol.x + 14) + '" y="' + (sy + 26 + di * 10.5) + '" font-size="7.9" fill="#1e293b">' + escapeHtml(dl) + '</text>';
        });
        if (s < steps.length - 1) {
            var midX = pCol.x + pCol.w / 2, ay1 = sy + pCardH + 1, ay2 = sy + pCardH + pGap - 1;
            svg += '<line x1="' + midX + '" y1="' + ay1 + '" x2="' + midX + '" y2="' + ay2 + '" stroke="#2563eb" stroke-width="1.5"/>';
            svg += '<polygon points="' + (midX - 4) + ',' + (ay2 - 3) + ' ' + midX + ',' + ay2 + ' ' + (midX + 4) + ',' + (ay2 - 3) + '" fill="#2563eb"/>';
        }
    });

    svg += '<path d="M 869 332 L 869 354 L 377 354 L 377 336" fill="none" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="5,3"/>';
    svg += '<polygon points="373,339 377,332 381,339" fill="#0f766e"/>';
    svg += '<rect x="518" y="344" width="228" height="17" rx="3" fill="#f0fdfa" stroke="#0f766e" stroke-width="0.8"/>';
    svg += '<text x="632" y="355.5" text-anchor="middle" font-size="8.1" font-weight="bold" fill="#115e59">SIKLUS SDCA: STANDARDISASI &amp; REVISI SOP</text>';
    svg += '</svg>';

    return '<div class="tqm-chart-wrap">' + svg +
        ((proto.narasi || '').trim() ? ('<div class="tqm-chart-note"><strong>Penjelasan Alur Prototype Improvement:</strong> ' + escapeHtml(proto.narasi) + '</div>') : '') +
    '</div>';
}

function buildTimelineDocBlocks(tlObj, mode, orient, tableTitle, anchorId) {
    var periods = (tlObj && tlObj.periodLabels && tlObj.periodLabels.length) ? tlObj.periodLabels : MONTH_SHORT;
    var rows = (tlObj && tlObj.rows) || [];
    var isReal = (mode === 'realisasi');

    var cols = ['No', 'Bab', 'Tahapan Penyelesaian Perbaikan', 'PJ'].concat(periods).concat(isReal ? ['Status', 'Catatan Realisasi'] : ['Catatan Rencana']);
    var tRows = rows.map(function (r, idx) {
        var lastPlanIdx = -1;
        for (var lp = 0; lp < periods.length; lp++) if (r.planSlots && r.planSlots[lp]) lastPlanIdx = lp;
        var cells = [
            { text: String(idx + 1), className: 'center-cell' },
            { text: r.bab || '-', className: 'center-cell', style: 'font-weight:bold;white-space:nowrap;' },
            { text: r.tahapan || '-' },
            { text: r.pj || '-' }
        ];
        for (var p = 0; p < periods.length; p++) {
            var isP = !!(r.planSlots && r.planSlots[p]);
            var isA = !!(r.actualSlots && r.actualSlots[p]);
            if (!isReal) {
                cells.push({ rawHtml: isP ? '<span class="tl-bar-plan">R</span>' : '', className: 'tl-cell' });
            } else {
                var inner = '';
                if (isP || isA) {
                    var isDelay = isA && !isP && (lastPlanIdx >= 0 && p > lastPlanIdx);
                    inner = '<div class="tl-dual-stack">' +
                        (isP ? '<span class="tl-bar-plan">R</span>' : '') +
                        (isA ? ('<span class="' + (isDelay ? 'tl-bar-delay' : 'tl-bar-actual') + '">A</span>') : '') +
                    '</div>';
                }
                cells.push({ rawHtml: inner, className: 'tl-cell' });
            }
        }
        if (isReal) {
            cells.push({ text: r.status || '-', className: 'center-cell', style: 'font-weight:bold;' });
            cells.push({ text: r.catatanRealisasi || '-' });
        } else {
            cells.push({ text: r.catatan || '-' });
        }
        return { cells: cells };
    });

    var legendHtml = '<div class="tl-legend-row">' +
        '<span class="tl-legend-item"><span class="tl-swatch is-plan"></span> R = Jadwal Rencana</span>' +
        (isReal
            ? ('<span class="tl-legend-item"><span class="tl-swatch is-actual"></span> A = Realisasi Tepat / Lebih Cepat</span>' +
               '<span class="tl-legend-item"><span class="tl-swatch is-delay"></span> A = Realisasi Bergeser / Perpanjangan</span>')
            : '') +
    '</div>';

    return [
        { anchorId: anchorId || '', isTable: true, orientation: orient, tableClass: 'doc-timeline-table', tableTitle: tableTitle, cols: cols, rows: tRows },
        { orientation: orient, isLegend: true, html: legendHtml }
    ];
}
