// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.0 by Anwar Hidayat
// FILE 4/8 JS: js/mutu-charts.js
// Berisi: Generator Grafik SVG Presisi Cetak (Pareto Seleksi IMPP/HVA/FMEA/ICRA,
//         Grafik Batang Komparasi SKM & 6 INM Nasional, dan Run/Control Chart
//         Periode TW I / TW II / TW III / Tahunan) — Bebas Tabrakan Label
// ==========================================================================

function wrapSvgLines(str, maxChars, maxLines) {
    var words = String(str || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return ['-'];
    var lines = [], cur = '';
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

function buildBlankChartSvgHtml(title, noteText) {
    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 760 175" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="0" y="0" width="760" height="175" fill="#ffffff"/>' +
        '<text x="380" y="20" text-anchor="middle" font-size="10.8" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK CAPAIAN').toUpperCase()) + '</text>' +
        '<line x1="68" y1="36" x2="68" y2="142" stroke="#000000" stroke-width="1.2"/>' +
        '<line x1="68" y1="142" x2="704" y2="142" stroke="#000000" stroke-width="1.2"/>' +
        '<rect x="175" y="70" width="420" height="36" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="4,3"/>' +
        '<text x="385" y="92" text-anchor="middle" font-size="9.2" fill="#475569">' + escapeHtml(noteText || 'Template Grafik — Otomatis terisi saat angka diinput di sidebar') + '</text>' +
    '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 1. PARETO UNIVERSAL (SELEKSI IMPP 3H+1P, HVA, FMEA RPN, ICRA) — ANTI TABRAKAN
// ==========================================================================

function buildGenericParetoSvgHtml(items, title, subtitle, unit) {
    var list = (items || []).filter(function (x) { return (parseFloat(x.val) || 0) > 0; }).slice();
    if (!list.length) return buildBlankChartSvgHtml(title || 'GRAFIK PARETO PRIORITAS');

    list.sort(function (a, b) { return b.val - a.val; });
    list = list.slice(0, 8);
    var total = list.reduce(function (a, x) { return a + (+x.val || 0); }, 0) || 1;
    var rawMax = Math.max.apply(null, list.map(function (x) { return +x.val || 0; }));
    var maxBar = (unit === '%' && rawMax <= 100) ? 100 : Math.ceil(rawMax * 1.18);

    var L = 66, R = 746, T = 46, B = 186, W = R - L, H = B - T;
    function yVal(v) { return B - (Math.max(0, v) / maxBar) * H; }
    function yPct(p) { return B - (Math.min(100, Math.max(0, p)) / 100) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 242" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="242" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK PARETO PRIORITAS').toUpperCase()) + '</text>';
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

    var slotW = W / list.length, barW = Math.min(54, Math.max(24, slotW * 0.48)), cum = 0, pts = [];
    list.forEach(function (it, i) {
        var cx = L + slotW * i + slotW / 2, y = yVal(it.val);
        svg += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, B - y).toFixed(1) + '" fill="#2563eb" stroke="#000000" stroke-width="0.8"/>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="8.5" font-weight="bold" fill="#000000">' + formatNumberID(it.val) + escapeHtml(unit || '') + '</text>';

        var lblLines = wrapSvgLines(it.lbl, Math.max(14, Math.floor(slotW / 5.2)), 2);
        lblLines.forEach(function (ln, li) {
            svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 13 + li * 11) + '" text-anchor="middle" font-size="7.8" font-weight="' + (li === 0 ? 'bold' : 'normal') + '" fill="#000000">' + escapeHtml(ln) + '</text>';
        });
        cum += (+it.val || 0);
        var pct = Math.round((cum / total) * 100);
        pts.push({ x: cx, y: yPct(pct), barY: y, pct: pct });
    });

    svg += '<polyline points="' + pts.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ') + '" fill="none" stroke="#d97706" stroke-width="2"/>';
    pts.forEach(function (c) {
        var lblY = Math.abs(c.y - c.barY) < 16 ? (c.y + 13) : (c.y - 7);
        svg += '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.6" fill="#d97706" stroke="#ffffff" stroke-width="1.1"/>';
        svg += '<text x="' + (c.x + 6).toFixed(1) + '" y="' + lblY.toFixed(1) + '" text-anchor="start" font-size="8" font-weight="bold" fill="#92400e" style="paint-order:stroke;stroke:#ffffff;stroke-width:3px;">' + c.pct + '%</text>';
    });
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 2. GRAFIK BATANG KOMPARASI (6 INM NASIONAL & SKM 9 UNSUR) — SKALA <= 100%
// ==========================================================================

function buildComparisonBarSvgHtml(title, subtitle, bars, unit) {
    var hasVal = (bars || []).some(function (b) { return (parseFloat(b.val) || 0) > 0; });
    if (!hasVal) return buildBlankChartSvgHtml(title || 'GRAFIK KOMPARASI CAPAIAN');

    var rawMax = Math.max.apply(null, bars.map(function (b) { return parseFloat(b.val) || 0; }));
    var allUnder100 = bars.every(function (b) { return (parseFloat(b.val) || 0) <= 100; });
    var maxVal = (unit === '%' || allUnder100) ? 100 : Math.ceil(Math.max(10, rawMax) * 1.15);

    var L = 66, R = 765, T = 44, B = 184, H = B - T;
    var slotW = (R - L) / bars.length, barW = Math.min(54, Math.max(20, slotW * 0.52));
    function yPos(v) { return B - (Math.max(0, v) / maxVal) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 236" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="236" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK KOMPARASI').toUpperCase()) + '</text>';
    if (subtitle) svg += '<text x="410" y="32" text-anchor="middle" font-size="8.8" fill="#333333">' + escapeHtml(subtitle) + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = (maxVal / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit || '') + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    bars.forEach(function (b, i) {
        var v = parseFloat(b.val) || 0, cx = L + slotW * i + slotW / 2, y = yPos(v);
        var bUnit = (b.unit !== undefined) ? b.unit : (unit || '');
        svg += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, B - y).toFixed(1) + '" fill="' + (b.col || '#2563eb') + '" stroke="#000000" stroke-width="0.8"/>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="8.4" font-weight="bold" fill="#000000">' + formatNumberID(v) + escapeHtml(bUnit) + '</text>';
        var lblLines = wrapSvgLines(b.lbl, Math.max(14, Math.floor(slotW / 5.4)), 2);
        lblLines.forEach(function (ln, li) {
            svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 13 + li * 11) + '" text-anchor="middle" font-size="7.9" font-weight="' + (li === 0 ? 'bold' : 'normal') + '" fill="#000000">' + escapeHtml(ln) + '</text>';
        });
    });
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 3. RUN / CONTROL CHART PERIODE (TW I / TW II / TW III / TAHUNAN)
//    Dilengkapi anti-tumpuk label kanan (Target vs UCL vs CL vs LCL)
// ==========================================================================

function buildMonitoringChartSvgHtml(mon, periodKey) {
    var pm = getPeriodMeta(periodKey || currentPeriod);
    var mRows = (mon && mon.monthlyRows) ? mon.monthlyRows : [];
    var r0 = mRows[0] || null;
    var pts = [];
    if (r0 && Array.isArray(r0.months)) {
        pm.months.forEach(function (mIdx) {
            var v = r0.months[mIdx];
            if (v !== '' && v !== null && v !== undefined && !isNaN(parseFloat(v))) {
                pts.push({ label: MONTH_SHORT[mIdx], nilai: parseFloat(v), target: parseFloat(r0.target) || 0 });
            }
        });
    }
    var isControl = (!mon || mon.chartType !== 'run');
    var baseTitle = (mon && mon.chartTitle) || (r0 && r0.nama ? (isControl ? 'CONTROL CHART: ' : 'RUN CHART: ') + r0.nama : 'GRAFIK TREN CAPAIAN INDIKATOR');
    var title = baseTitle + ' (' + pm.short.toUpperCase() + ')';
    if (!pts.length) return buildBlankChartSvgHtml(title, 'Isi angka capaian bulanan pada periode ' + pm.short + ' untuk menampilkan grafik');

    var unit = (r0 && r0.unit !== undefined) ? r0.unit : ((mon && mon.chartUnit) || '%');
    var vals = pts.map(function (p) { return p.nilai; }), tgts = pts.map(function (p) { return p.target; });
    var mean = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    var sorted = vals.slice().sort(function (a, b) { return a - b; });
    var median = sorted.length % 2 === 1 ? sorted[Math.floor(sorted.length / 2)] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;

    var mrSum = 0;
    for (var m = 1; m < vals.length; m++) mrSum += Math.abs(vals[m] - vals[m - 1]);
    var mrBar = vals.length > 1 ? (mrSum / (vals.length - 1)) : 0;
    var ucl = mean + 2.66 * mrBar, lcl = mean - 2.66 * mrBar;
    if (unit === '%') { ucl = Math.min(100, ucl); lcl = Math.max(0, lcl); }

    var allNums = vals.concat(tgts).concat(isControl ? [ucl, lcl] : [median]);
    var minY = Math.min.apply(null, allNums), maxY = Math.max.apply(null, allNums);
    var pad = Math.max(4, (maxY - minY) * 0.22);
    var yLo = Math.max(0, Math.floor((minY - pad) / 5) * 5);
    var yHi = Math.ceil((maxY + pad) / 5) * 5;
    if (unit === '%' && maxY <= 100) yHi = Math.min(100, Math.max(yHi, 100));
    if (yHi <= yLo) yHi = yLo + 10;

    var L = 66, R = 720, T = 40, B = 188, W = R - L, H = B - T;
    function yPos(v) { return B - ((v - yLo) / (yHi - yLo)) * H; }
    function xPos(idx) { return pts.length === 1 ? (L + W / 2) : (L + (idx / (pts.length - 1)) * W); }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 236" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="236" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="10.8" font-weight="bold" fill="#000000">' + escapeHtml(title.toUpperCase()) + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = yLo + ((yHi - yLo) / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit) + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    // Kumpulkan garis batas & hindari tabrakan teks di sisi kanan
    var lastTgt = tgts[tgts.length - 1] || 0;
    var refLines = [];
    if (lastTgt > 0) refLines.push({ val: lastTgt, col: '#059669', lbl: 'Target: ' + formatNumberID(lastTgt), dash: '6,3', bold: true });
    if (isControl) {
        refLines.push({ val: ucl, col: '#dc2626', lbl: 'UCL: ' + formatNumberID(ucl), dash: '3,3', bold: false });
        refLines.push({ val: mean, col: '#475569', lbl: 'CL: ' + formatNumberID(mean), dash: '4,2', bold: false });
        refLines.push({ val: lcl, col: '#dc2626', lbl: 'LCL: ' + formatNumberID(lcl), dash: '3,3', bold: false });
    } else {
        refLines.push({ val: median, col: '#d97706', lbl: 'Median: ' + formatNumberID(median), dash: '4,2', bold: false });
    }
    refLines.forEach(function (rl) { rl.lineY = yPos(rl.val); rl.txtY = rl.lineY + 3; });
    refLines.sort(function (a, b) { return a.txtY - b.txtY; });
    for (var k = 1; k < refLines.length; k++) {
        if (refLines[k].txtY - refLines[k - 1].txtY < 11) {
            refLines[k].txtY = refLines[k - 1].txtY + 11;
        }
    }
    refLines.forEach(function (rl) {
        svg += '<line x1="' + L + '" y1="' + rl.lineY.toFixed(1) + '" x2="' + R + '" y2="' + rl.lineY.toFixed(1) + '" stroke="' + rl.col + '" stroke-width="' + (rl.bold ? '1.4' : '1') + '" stroke-dasharray="' + rl.dash + '"/>';
        svg += '<text x="' + (R + 6) + '" y="' + rl.txtY.toFixed(1) + '" font-size="8" font-weight="' + (rl.bold ? 'bold' : 'normal') + '" fill="' + rl.col + '">' + escapeHtml(rl.lbl) + '</text>';
    });

    svg += '<polyline points="' + pts.map(function (p, i) { return xPos(i).toFixed(1) + ',' + yPos(vals[i]).toFixed(1); }).join(' ') + '" fill="none" stroke="#2563eb" stroke-width="2.2"/>';
    pts.forEach(function (p, j) {
        var px = xPos(j), py = yPos(vals[j]);
        svg += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.8" fill="#2563eb" stroke="#ffffff" stroke-width="1.2"/>';
        svg += '<text x="' + px.toFixed(1) + '" y="' + (py - 8).toFixed(1) + '" text-anchor="middle" font-size="8.2" font-weight="bold" fill="#000000" style="paint-order:stroke;stroke:#ffffff;stroke-width:2.5px;">' + formatNumberID(vals[j]) + '</text>';
        svg += '<text x="' + px.toFixed(1) + '" y="' + (B + 14) + '" text-anchor="middle" font-size="8.4" font-weight="bold" fill="#000000">' + escapeHtml(p.label) + '</text>';
    });

    svg += '<text x="410" y="226" text-anchor="middle" font-size="8.2" fill="#333333">' +
        'Biru: Capaian Aktual  |  Hijau Putus: Target (' + formatNumberID(lastTgt) + escapeHtml(unit) + ')  |  ' +
        (isControl ? ('CL: ' + formatNumberID(mean) + '  |  UCL: ' + formatNumberID(ucl) + '  |  LCL: ' + formatNumberID(lcl)) : ('Median: ' + formatNumberID(median))) +
    '</text></svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}
