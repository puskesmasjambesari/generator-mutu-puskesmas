// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.0 by Anwar Hidayat
// FILE 4/8 JS: js/mutu-charts.js
// Fokus: Grafik SVG Akreditasi Presisi Cetak (Pareto Seleksi/Risiko,
//        Bar Komparasi 6 INM / SKM, Run & Control Chart Periode TW I–Tahunan)
//        Perbaikan: Sumbu Y Persen Maks 100%, Label X Tidak Terpotong,
//        Anti-Tabrakan Label Pareto & Anti-Tumpuk Label UCL/Target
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
    return lines;
}

// Skala sumbu Y bersih (kelipatan rapi; tidak pernah melebihi 100 untuk skala 0–100)
function _computeCleanAxisMax(rawMax, cap100) {
    var m = Math.max(4, Number(rawMax) || 10);
    if (cap100 && m <= 100) {
        if (m <= 20) return 20;
        if (m <= 40) return 40;
        if (m <= 60) return 60;
        if (m <= 80) return 80;
        return 100;
    }
    var step = Math.pow(10, Math.floor(Math.log10(m / 4)));
    var niceSteps = [1, 2, 2.5, 5, 10];
    var chosen = step;
    for (var i = 0; i < niceSteps.length; i++) {
        if (niceSteps[i] * step * 4 >= m * 1.08) { chosen = niceSteps[i] * step; break; }
    }
    return chosen * 4;
}

function buildBlankChartSvgHtml(title, noteText) {
    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 760 185" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="0" y="0" width="760" height="185" fill="#ffffff"/>' +
        '<text x="380" y="20" text-anchor="middle" font-size="10.8" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK CAPAIAN').toUpperCase()) + '</text>' +
        '<line x1="68" y1="36" x2="68" y2="148" stroke="#000000" stroke-width="1.2"/>' +
        '<line x1="68" y1="148" x2="704" y2="148" stroke="#000000" stroke-width="1.2"/>' +
        '<line x1="68" y1="64" x2="704" y2="64" stroke="#e5e7eb" stroke-dasharray="4,3"/>' +
        '<line x1="68" y1="92" x2="704" y2="92" stroke="#e5e7eb" stroke-dasharray="4,3"/>' +
        '<line x1="68" y1="120" x2="704" y2="120" stroke="#e5e7eb" stroke-dasharray="4,3"/>' +
        '<rect x="170" y="72" width="430" height="38" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="4,3"/>' +
        '<text x="385" y="95" text-anchor="middle" font-size="9.2" fill="#475569">' + escapeHtml(noteText || 'Template Grafik Kosong — Otomatis terisi saat data/angka diinput') + '</text>' +
    '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 1. PARETO UNIVERSAL (IMPP 3H+1P, HVA, FMEA RPN, ICRA) — ANTI-TABRAKAN
// ==========================================================================

function buildGenericParetoSvgHtml(items, title, subtitle, unit) {
    var list = (items || []).filter(function (x) { return (parseFloat(x.val) || 0) > 0; }).slice();
    if (!list.length) return buildBlankChartSvgHtml(title || 'GRAFIK PARETO');

    list.sort(function (a, b) { return b.val - a.val; });
    list = list.slice(0, 8);
    var total = list.reduce(function (a, x) { return a + (+x.val || 0); }, 0) || 1;
    var rawMax = Math.max.apply(null, list.map(function (x) { return +x.val || 0; }));
    var maxBar = _computeCleanAxisMax(rawMax, unit === '%');

    var L = 62, R = 744, T = 46, B = 186, W = R - L, H = B - T;
    function yVal(v) { return B - (Math.max(0, v) / maxBar) * H; }
    function yPct(p) { return B - (Math.min(100, Math.max(0, p)) / 100) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 242" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="242" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK PARETO').toUpperCase()) + '</text>';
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

    var slotW = W / list.length, barW = Math.min(58, Math.max(26, slotW * 0.48)), cum = 0, pts = [];
    list.forEach(function (it, i) {
        var cx = L + slotW * i + slotW / 2, y = yVal(it.val), barH = Math.max(2, B - y);
        svg += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + barH.toFixed(1) + '" fill="#2563eb" stroke="#000000" stroke-width="0.8"/>';
        // Tempatkan nilai batang di dalam bagian bawah batang bila cukup tinggi agar tidak bertabrakan dengan kurva kumulatif
        if (barH >= 24) {
            svg += '<text x="' + cx.toFixed(1) + '" y="' + (B - 7).toFixed(1) + '" text-anchor="middle" font-size="8.6" font-weight="bold" fill="#ffffff">' + formatNumberID(it.val) + escapeHtml(unit || '') + '</text>';
        } else {
            svg += '<text x="' + cx.toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" text-anchor="middle" font-size="8.2" font-weight="bold" fill="#000000">' + formatNumberID(it.val) + escapeHtml(unit || '') + '</text>';
        }
        var maxCh = Math.max(14, Math.floor(slotW / 5.2));
        wrapSvgLines(it.lbl, maxCh, 2).forEach(function (ln, li) {
            svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 14 + li * 11) + '" text-anchor="middle" font-size="7.8" font-weight="' + (li === 0 ? 'bold' : 'normal') + '" fill="#000000">' + escapeHtml(ln) + '</text>';
        });
        cum += (+it.val || 0);
        var pct = Math.round((cum / total) * 100);
        pts.push({ x: cx, y: yPct(pct), pct: pct });
    });

    svg += '<polyline points="' + pts.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ') + '" fill="none" stroke="#d97706" stroke-width="2.1"/>';
    pts.forEach(function (c) {
        svg += '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.6" fill="#d97706" stroke="#ffffff" stroke-width="1.1"/>';
        var lblY = c.y < (T + 14) ? (c.y + 13) : (c.y - 7);
        svg += '<rect x="' + (c.x - 16).toFixed(1) + '" y="' + (lblY - 8.5).toFixed(1) + '" width="32" height="11" rx="2" fill="#ffffff" fill-opacity="0.88"/>';
        svg += '<text x="' + c.x.toFixed(1) + '" y="' + lblY.toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="bold" fill="#92400e">' + c.pct + '%</text>';
    });
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 2. BAR KOMPARASI (6 INM NASIONAL & SKM 9 UNSUR) — SUMBU Y <= 100 & LABEL RAPI
// ==========================================================================

function buildComparisonBarSvgHtml(title, subtitle, bars, unit) {
    var hasVal = (bars || []).some(function (b) { return (parseFloat(b.val) || 0) > 0; });
    if (!hasVal) return buildBlankChartSvgHtml(title || 'GRAFIK KOMPARASI');

    var rawMax = Math.max.apply(null, bars.map(function (b) { return parseFloat(b.val) || 0; }));
    var maxVal = _computeCleanAxisMax(rawMax, true); // Skala 0–100 bersih (25, 50, 75, 100)

    var L = 60, R = 768, T = 44, B = 180, H = B - T;
    var slotW = (R - L) / bars.length, barW = Math.min(54, Math.max(20, slotW * 0.52));
    function yPos(v) { return B - (Math.max(0, Math.min(maxVal, v)) / maxVal) * H; }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 800 232" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="800" height="232" fill="#ffffff"/>';
    svg += '<text x="400" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#000000">' + escapeHtml((title || 'GRAFIK KOMPARASI').toUpperCase()) + '</text>';
    if (subtitle) svg += '<text x="400" y="32" text-anchor="middle" font-size="8.6" fill="#333333">' + escapeHtml(subtitle) + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = (maxVal / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit || '') + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    var maxCh = Math.max(10, Math.floor(slotW / 5.5));
    bars.forEach(function (b, i) {
        var v = parseFloat(b.val) || 0, cx = L + slotW * i + slotW / 2, y = yPos(v);
        svg += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, B - y).toFixed(1) + '" fill="' + (b.col || '#2563eb') + '" stroke="#000000" stroke-width="0.8"/>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + Math.max(T + 9, y - 5).toFixed(1) + '" text-anchor="middle" font-size="8.4" font-weight="bold" fill="#000000">' + formatNumberID(v) + escapeHtml(unit || '') + '</text>';
        // Label 2 baris rapi agar tidak terpotong
        var lblLines = b.sub ? [b.lbl, b.sub] : wrapSvgLines(b.lbl, maxCh, 2);
        lblLines.forEach(function (ln, li) {
            svg += '<text x="' + cx.toFixed(1) + '" y="' + (B + 14 + li * 11) + '" text-anchor="middle" font-size="' + (li === 0 ? '8.2' : '7.5') + '" font-weight="' + (li === 0 ? 'bold' : 'normal') + '" fill="' + (li === 0 ? '#000000' : '#475569') + '">' + escapeHtml(ln) + '</text>';
        });
    });
    svg += '</svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

// ==========================================================================
// 3. RUN CHART / CONTROL CHART SESUAI PERIODE AKTIF (TW I / II / III / TAHUNAN)
//    + ALGORITMA ANTI-TUMPUK LABEL KANAN (TARGET, UCL, CL, LCL)
// ==========================================================================

function buildMonitoringChartSvgHtml(mon, periodKey) {
    var pm = getPeriodMeta(periodKey || currentPeriod);
    var mRows = (mon && mon.monthlyRows) ? mon.monthlyRows : [];
    var r0 = mRows[0] || null;
    var pts = [];
    if (r0 && Array.isArray(r0.months)) {
        pm.months.forEach(function (idx) {
            var v = r0.months[idx];
            if (v !== '' && v !== null && v !== undefined && !isNaN(parseFloat(v))) {
                pts.push({ label: MONTH_SHORT[idx], nilai: parseFloat(v), target: parseFloat(r0.target) || 0 });
            }
        });
    }
    var isControl = (!mon || mon.chartType !== 'run') && pts.length >= 3;
    var baseTitle = (mon && mon.chartTitle) || (r0 && r0.nama ? ((isControl ? 'CONTROL CHART: ' : 'RUN CHART: ') + r0.nama + ' (' + pm.short + ')') : 'GRAFIK TREN CAPAIAN INDIKATOR');
    if (!pts.length) return buildBlankChartSvgHtml(baseTitle, 'Isi angka capaian bulanan pada ' + pm.label + ' untuk menampilkan grafik tren');

    var unit = (r0 && r0.unit !== undefined) ? r0.unit : ((mon && mon.chartUnit) || '');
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
    if (unit === '%' || maxOfArr(vals.concat(tgts)) <= 100) {
        ucl = Math.min(100, ucl);
        lcl = Math.max(0, lcl);
    }

    var allNums = vals.concat(tgts).concat(isControl ? [ucl, lcl] : [median]);
    var minY = Math.min.apply(null, allNums), maxY = Math.max.apply(null, allNums);
    var pad = Math.max(4, (maxY - minY) * 0.22);
    var yLo = Math.max(0, Math.floor((minY - pad) / 5) * 5);
    var yHi = Math.ceil((maxY + pad) / 5) * 5;
    if ((unit === '%' || maxY <= 100) && maxY <= 100) yHi = Math.min(100, Math.max(yHi, 100));
    if (yHi <= yLo) yHi = yLo + 10;

    var L = 62, R = 716, T = 40, B = 186, W = R - L, H = B - T;
    function yPos(v) { return B - ((v - yLo) / (yHi - yLo)) * H; }
    function xPos(idx) { return pts.length === 1 ? (L + W / 2) : (L + (idx / (pts.length - 1)) * W); }

    var svg = '<svg class="tqm-chart-svg" viewBox="0 0 820 236" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect x="0" y="0" width="820" height="236" fill="#ffffff"/>';
    svg += '<text x="410" y="18" text-anchor="middle" font-size="10.8" font-weight="bold" fill="#000000">' + escapeHtml(baseTitle.toUpperCase()) + '</text>';

    for (var g = 0; g <= 4; g++) {
        var gv = yLo + ((yHi - yLo) / 4) * g, gy = yPos(gv);
        svg += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + R + '" y2="' + gy.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.8"/>';
        svg += '<text x="' + (L - 6) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" fill="#333333">' + formatNumberID(gv) + escapeHtml(unit) + '</text>';
    }
    svg += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';
    svg += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#000000" stroke-width="1.2"/>';

    // Kumpulkan garis referensi & selesaikan potensi tabrakan label kanan
    var refLines = [];
    var lastTgt = tgts[tgts.length - 1] || 0;
    if (lastTgt > 0) refLines.push({ val: lastTgt, col: '#059669', dash: '6,3', w: 1.5, txt: 'Tgt: ' + formatNumberID(lastTgt), bold: true });
    if (isControl) {
        refLines.push({ val: ucl, col: '#dc2626', dash: '3,3', w: 1, txt: 'UCL: ' + formatNumberID(ucl) });
        refLines.push({ val: mean, col: '#475569', dash: '4,2', w: 1, txt: 'CL: ' + formatNumberID(mean) });
        refLines.push({ val: lcl, col: '#dc2626', dash: '3,3', w: 1, txt: 'LCL: ' + formatNumberID(lcl) });
    } else {
        refLines.push({ val: median, col: '#d97706', dash: '4,2', w: 1.2, txt: 'Med: ' + formatNumberID(median) });
    }

    refLines.forEach(function (rl) {
        rl.y = yPos(rl.val);
        rl.ly = rl.y + 3;
        svg += '<line x1="' + L + '" y1="' + rl.y.toFixed(1) + '" x2="' + R + '" y2="' + rl.y.toFixed(1) + '" stroke="' + rl.col + '" stroke-width="' + rl.w + '" stroke-dasharray="' + rl.dash + '"/>';
    });

    // Urutkan dari atas ke bawah & beri jarak vertikal minimal 12px agar tidak saling menimpa
    refLines.sort(function (a, b) { return a.ly - b.ly; });
    for (var rlIdx = 1; rlIdx < refLines.length; rlIdx++) {
        if (refLines[rlIdx].ly - refLines[rlIdx - 1].ly < 12) {
            refLines[rlIdx].ly = refLines[rlIdx - 1].ly + 12;
        }
    }
    refLines.forEach(function (rl) {
        var clampedLy = Math.min(B + 4, Math.max(T + 6, rl.ly));
        svg += '<text x="' + (R + 6) + '" y="' + clampedLy.toFixed(1) + '" font-size="8" ' + (rl.bold ? 'font-weight="bold" ' : '') + 'fill="' + rl.col + '">' + escapeHtml(rl.txt) + '</text>';
    });

    svg += '<polyline points="' + pts.map(function (p, i) { return xPos(i).toFixed(1) + ',' + yPos(vals[i]).toFixed(1); }).join(' ') + '" fill="none" stroke="#2563eb" stroke-width="2.2"/>';
    pts.forEach(function (p, j) {
        var px = xPos(j), py = yPos(vals[j]);
        svg += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.8" fill="#2563eb" stroke="#ffffff" stroke-width="1.2"/>';
        var valY = py < (T + 14) ? (py + 14) : (py - 8);
        svg += '<text x="' + px.toFixed(1) + '" y="' + valY.toFixed(1) + '" text-anchor="middle" font-size="8.2" font-weight="bold" fill="#000000">' + formatNumberID(vals[j]) + '</text>';
        svg += '<text x="' + px.toFixed(1) + '" y="' + (B + 15) + '" text-anchor="middle" font-size="8.5" font-weight="bold" fill="#000000">' + escapeHtml(p.label) + '</text>';
    });

    svg += '<text x="410" y="224" text-anchor="middle" font-size="8.2" fill="#333333">' +
        'Biru: Capaian Aktual (' + escapeHtml(pm.short) + ')  |  Hijau Putus: Target (' + formatNumberID(lastTgt) + escapeHtml(unit) + ')  |  ' +
        (isControl ? ('CL: ' + formatNumberID(mean) + '  |  UCL: ' + formatNumberID(ucl) + '  |  LCL: ' + formatNumberID(lcl)) : ('Median: ' + formatNumberID(median))) +
    '</text></svg>';
    return '<div class="tqm-chart-wrap">' + svg + '</div>';
}

function maxOfArr(arr) {
    return arr && arr.length ? Math.max.apply(null, arr) : 0;
}
