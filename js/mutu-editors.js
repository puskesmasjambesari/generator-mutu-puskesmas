// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.2 by Anwar Hidayat
// FILE 5/8 JS: js/mutu-editors.js
// Pembaruan v4.2:
// - Tombol "Tarik Data TW Sebelumnya & Sinkronkan" (TW II tarik TW I,
//   TW III tarik TW I–II, Tahunan tarik TW I–III)
// - Tombol "Tarik Bab II (Profil & Mandatori)" di Bab III
// - Narasi Ringkasan Eksekutif & Bab V Induk tersimpan spesifik per Periode
// - Tombol "Sinkron Bab II–IV" & "AI Sesuaikan" pada SETIAP Lampiran
// - Tombol "Tarik & Sinkronkan 12 Tim" pada Audit Internal & Laporan Induk
// ==========================================================================

var _previewDebounceTimer = null;

function triggerPreviewRefresh(anchorId) {
    if (anchorId) lastFocusAnchor = anchorId;
    renderTabBar();
    updatePipelineStatus();
    if (typeof updatePreview === 'function') updatePreview(anchorId || lastFocusAnchor);
}

function schedulePreviewUpdate(anchorId) {
    if (anchorId) lastFocusAnchor = anchorId;
    if (_previewDebounceTimer) clearTimeout(_previewDebounceTimer);
    _previewDebounceTimer = setTimeout(function () {
        renderTabBar();
        updatePipelineStatus();
        if (typeof updatePreview === 'function') updatePreview(anchorId || lastFocusAnchor);
    }, 170);
}

function toggleCardBody(bodyId, headerEl) {
    var body = $(bodyId); if (!body) return;
    var isHidden = (body.style.display === 'none');
    body.style.display = isHidden ? 'block' : 'none';
    if (headerEl) headerEl.classList.toggle('is-collapsed', !isHidden);
}

// ==========================================================================
// 1. NAVBAR + SWITCHER 4 PERIODE (TW I, TW II, TW III, TAHUNAN) & TAB BAR
// ==========================================================================

function setReportPeriod(pKey) {
    if (!REPORT_PERIODS[pKey]) return;
    currentPeriod = pKey;
    renderNavbar();
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-kop');
    showAiToast('Periode dialihkan ke: ' + REPORT_PERIODS[pKey].label, 'success', 2200);
}

function renderNavbar() {
    var nav = $('appNavbar'); if (!nav) return;
    var periodBtns = ['tw1', 'tw2', 'tw3', 'tahunan'].map(function (pk) {
        var pm = REPORT_PERIODS[pk];
        return '<button type="button" class="period-btn' + (currentPeriod === pk ? ' active' : '') + '" onclick="setReportPeriod(\'' + pk + '\')" title="Laporan Lengkap ' + escapeHtml(pm.label) + '">' + escapeHtml(pm.short) + '</button>';
    }).join('');
    var paperBtns = ['a4', 'f4'].map(function (sz) { return '<button type="button" class="paper-btn' + (currentPaperSize === sz ? ' active' : '') + '" onclick="setPaperSize(\'' + sz + '\')">' + sz.toUpperCase() + '</button>'; }).join('');
    var fontOpts = ['arial', 'calibri', 'times'].map(function (f) { return '<option value="' + f + '"' + (currentFontFamily === f ? ' selected' : '') + '>' + FONT_FAMILIES[f].label + '</option>'; }).join('');
    var sizeBtns = [10, 11, 12].map(function (pt) { return '<button type="button" class="font-btn' + (currentFontSize === pt ? ' active' : '') + '" onclick="setFontSize(' + pt + ')">' + pt + '</button>'; }).join('');
    var spaceBtns = ['1', '1.15', '1.5'].map(function (sp) { return '<button type="button" class="font-btn' + (currentLineSpacing === sp ? ' active' : '') + '" onclick="setLineSpacing(\'' + sp + '\')">' + LINE_SPACINGS[sp].label + '</button>'; }).join('');

    nav.innerHTML =
        '<div class="brand"><i class="fa-solid fa-shield-heart"></i><div>' +
            '<span class="brand-title">Generator Mutu Akreditasi Puskesmas Pro v4.2 by Anwar Hidayat</span>' +
            '<span class="brand-sub">Sinkron Berjenjang TW I &rarr; TW II &rarr; TW III &rarr; Tahunan &bull; 12 Tim Mutu + Induk (IMPP, 6 INM &amp; RTM)</span>' +
        '</div></div>' +
        '<div class="navbar-controls">' +
            '<div class="paper-switcher period-switcher" title="Pilih Periode Laporan Lengkap (Cover s.d. Lampiran)">' +
                '<span class="switcher-label" style="color:#065f46;"><i class="fa-solid fa-calendar-check"></i> Periode:</span>' + periodBtns +
            '</div>' +
            '<div class="paper-switcher">' + paperBtns + '</div>' +
            '<div class="paper-switcher"><select class="nav-font-select" onchange="setFontFamily(this.value)">' + fontOpts + '</select>' + sizeBtns + '</div>' +
            '<div class="paper-switcher">' + spaceBtns + '</div>' +
            '<div class="nav-file-actions">' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'tab\')"><i class="fa-solid fa-file-csv"></i> CSV Tab</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'induk_only\')"><i class="fa-solid fa-file-lines"></i> CSV Induk</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'all\')"><i class="fa-solid fa-floppy-disk"></i> CSV Semua</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="$(\'inpUploadCSV\').click()"><i class="fa-solid fa-upload"></i> Upload</button>' +
                '<button type="button" class="btn btn-success btn-nav-print" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / PDF</button>' +
            '</div>' +
        '</div>';
}

function renderTabBar() {
    var bar = $('appTabBar'); if (!bar) return;
    bar.innerHTML = MUTU_TABS.map(function (t) {
        var dot = t.isInduk ? '' : '<span class="tab-dot' + (isTabFilled(t.id) ? ' is-filled' : '') + '"></span>';
        var inmTag = (t.inmCodes && t.inmCodes.length) ? ' <span class="inm-pill">' + t.inmCodes.length + ' INM</span>' : '';
        return '<button type="button" class="mod-tab' + (currentTabId === t.id ? ' active' : '') + (t.isInduk ? ' is-induk' : '') + '" onclick="switchTab(\'' + t.id + '\')" title="' + escapeHtml(t.nama) + '">' +
            '<span class="step-pill">' + t.no + '</span>' + escapeHtml(t.short) + inmTag + dot + '</button>';
    }).join('');
}

function renderPreviewToolbar() {
    var tb = $('previewToolbar'); if (!tb) return;
    var zHtml = [['fit', 'Fit Lebar'], ['0.75', '75%'], ['0.85', '85%'], ['1', '100%']].map(function (z) {
        return '<button type="button" class="font-btn zoom-btn' + (String(currentPreviewZoom) === z[0] ? ' active' : '') + '" data-zoom="' + z[0] + '" onclick="setPreviewZoom(\'' + z[0] + '\')">' + z[1] + '</button>';
    }).join('');
    tb.innerHTML = '<div class="preview-toolbar-left"><span class="badge" id="pageSummaryBadge"><i class="fa-solid fa-layer-group"></i> 1 Hal.</span><span class="preview-focus-hint" id="previewFocusHint"><i class="fa-solid fa-crosshairs"></i> Sorot otomatis ke bagian yang diubah</span></div>' +
        '<div class="preview-toolbar-right"><div class="paper-switcher"><span class="switcher-label"><i class="fa-solid fa-magnifying-glass"></i> Zoom:</span>' + zHtml + '</div></div>';
}

function switchTab(tabId) {
    currentTabId = tabId; currentStepId = 'step1'; lastFocusAnchor = '';
    renderTabBar(); renderActiveTabEditor(); updatePipelineStatus();
    var pArea = $('previewAreaContainer'); if (pArea) { pArea.scrollTop = 0; pArea.scrollLeft = 0; }
    triggerPreviewRefresh('anchor-kop');
}

function switchStep(stepId) {
    currentStepId = stepId; renderActiveTabEditor();
    var map = { step1: 'bab1', step2: 'bab3', step3: 'bab4' };
    if (map[stepId] && typeof focusPreviewAnchor === 'function') focusPreviewAnchor(map[stepId], true);
}

// ==========================================================================
// 2. AKSI SINKRONISASI BERJENJANG (TW I -> II -> III -> TAHUNAN & BAB II -> LAMPIRAN)
// ==========================================================================

function onSyncActiveTabFlow() {
    var pm = getPeriodMeta(), t = getTabDef(currentTabId);
    if (currentTabId === 'induk') { onSyncIndukAll(); return; }
    if (currentTabId === 'audit') {
        state.tabs.audit.specs.aud_rnc = buildAutoAuditPlanFromTabs(pm.key);
    }
    pullPreviousQuartersIntoPeriod(currentTabId, pm.key);
    renderActiveTabEditor();
    triggerPreviewRefresh(currentStepId === 'step2' ? 'bab3' : (currentStepId === 'step3' ? 'bab4' : 'bab2'));
    showAiToast('Berhasil menyinkronkan ' + t.short + ' (Bab II → III → IV → Lampiran' + (pm.prevLabel ? (' & menarik ' + pm.prevLabel) : '') + ').', 'success', 3200);
}

function onPullBab2ToBab3() {
    var added = syncBab2ToMonthly(currentTabId);
    syncRutinFromBab2AndMonthly(currentTabId);
    renderActiveTabEditor();
    triggerPreviewRefresh('monev-monthly');
    showAiToast('Bab III disinkronkan dari Profil & Mandatori Bab II' + (added ? (' (+' + added + ' indikator baru)') : '') + '.', 'success', 2800);
}

function onPullPrevQuartersActiveTab() {
    var pm = getPeriodMeta();
    pullPreviousQuartersIntoPeriod(currentTabId, pm.key);
    renderActiveTabEditor();
    triggerPreviewRefresh('bab4');
    showAiToast('Data ' + (pm.prevLabel || 'TW I') + ' berhasil ditarik & diselaraskan ke Evaluasi ' + pm.short + ' dan RTL.', 'success', 3000);
}

function onSyncLampiransFromBabs() {
    syncLampiranFromBab1to4(currentTabId);
    renderActiveTabEditor();
    triggerPreviewRefresh(currentTabId === 'induk' ? 'ind-rtm-lamp' : 'lamp-0');
    showAiToast('Isi Lampiran berhasil diselaraskan dengan Bab II–IV.', 'success', 2600);
}

function onSyncIndukAll() {
    var pm = getPeriodMeta();
    // Sinkronkan dulu seluruh 12 tim agar angka rutin, evaluasi TW & IMPP benar-benar selaras
    MUTU_TABS.filter(function (x) { return !x.isInduk; }).forEach(function (x) {
        syncBab2ToMonthly(x.id);
        syncRutinFromBab2AndMonthly(x.id);
    });
    syncIndukFrom12Tabs(pm.key);
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-ringkasan');
    showAiToast('Laporan Induk, 6 INM, IMPP, Audit & Hasil RTM berhasil ditarik dari 12 Tim (' + pm.short + ').', 'success', 3400);
}

// ==========================================================================
// 3. SIDEBAR MASTER (KOLABORASI CSV, IDENTITAS INSTANSI & PEJABAT)
// ==========================================================================

function setCfgField(key, val, anchorId) { state.cfg[key] = val; schedulePreviewUpdate(anchorId || 'anchor-kop'); }
function onPimpinanPresetChange(val) {
    if (val === '__custom__') { var inp = $('cfgPimpinanJabatan'); if (inp) { inp.focus(); inp.select(); } return; }
    state.cfg.pimpinanJabatan = val; if ($('cfgPimpinanJabatan')) $('cfgPimpinanJabatan').value = val; schedulePreviewUpdate('anchor-ttd');
}
function onPimpinanManualInput(val) {
    state.cfg.pimpinanJabatan = val;
    var sel = $('cfgPimpinanJabatanPreset'); if (sel) sel.value = PIMPINAN_JABATAN_PRESETS.indexOf(val.trim()) >= 0 ? val.trim() : '__custom__';
    schedulePreviewUpdate('anchor-ttd');
}
function onClearActiveTabText() {
    var t = getTabDef(currentTabId);
    if (!confirm('Hapus semua tulisan pada Tab "' + t.short + '"?\n(Struktur Bab, kerangka tabel & template grafik tetap dipertahankan)')) return;
    clearTabTextPreserveStructure(currentTabId); renderActiveTabEditor(); triggerPreviewRefresh('anchor-kop');
    showAiToast('Tulisan Tab ' + t.short + ' dikosongkan; struktur tetap utuh.', 'success', 2600);
}
function onClearAllTabsText() {
    if (!confirm('Hapus semua tulisan di SELURUH 13 Tab?\n(Struktur Bab, kerangka tabel & template grafik tetap dipertahankan)')) return;
    clearAllTextPreserveStructure(); renderActiveTabEditor(); triggerPreviewRefresh('anchor-kop');
    showAiToast('Semua tulisan 13 Tab dikosongkan; struktur tetap utuh.', 'success', 2800);
}
function onReloadFullPresets() {
    if (!confirm('Muat ulang Preset Lengkap 13 Tab yang tersinkron penuh antar-bab dan antar-triwulan?')) return;
    loadFullMutuPresets(); renderActiveTabEditor(); triggerPreviewRefresh('anchor-kop');
    showAiToast('Preset lengkap 13 Tab v4.2 berhasil dimuat ulang.', 'success', 2600);
}

function updatePipelineStatus() {
    var box = $('pipelineStatusBox'); if (!box) return;
    var pm = getPeriodMeta();
    box.innerHTML = MUTU_TABS.map(function (t) {
        var st = t.isInduk
            ? (collectCumulativeInmRows(pm.key).filter(function (x) { return x.status === 'Tercapai'; }).length + '/6 INM')
            : (isTabFilled(t.id) ? (computePeriodStats(state.tabs[t.id].monthlyRows, pm.key).avg + (t.id === 'skm' ? '' : '%')) : 'Kosong');
        return '<div class="pipeline-item' + (currentTabId === t.id ? ' is-active' : '') + '" onclick="switchTab(\'' + t.id + '\')" title="' + escapeHtml(t.nama) + '">' +
            '<span class="pipe-lbl">' + t.no + '. ' + escapeHtml(t.short) + '</span><strong>' + escapeHtml(st) + '</strong></div>';
    }).join('');
}

function renderSidebar() {
    var side = $('appSidebar'); if (!side) return;
    var c = state.cfg;
    var pPreset = PIMPINAN_JABATAN_PRESETS.indexOf((c.pimpinanJabatan || '').trim()) >= 0 ? c.pimpinanJabatan.trim() : '__custom__';
    var pOpts = PIMPINAN_JABATAN_PRESETS.map(function (p) { return '<option value="' + escapeHtml(p) + '"' + (pPreset === p ? ' selected' : '') + '>' + escapeHtml(p) + '</option>'; }).join('') + '<option value="__custom__"' + (pPreset === '__custom__' ? ' selected' : '') + '>Lainnya (Ketik Kustom)...</option>';

    side.innerHTML =
        '<div class="card">' +
            '<div class="card-header"><i class="fa-solid fa-database"></i> Kolaborasi CSV Tim Mutu &amp; Status 13 Tab</div>' +
            '<div class="card-body" style="padding:0.75rem 0.9rem;">' +
                '<div class="form-row-4" style="margin-bottom:5px;">' +
                    '<button type="button" class="btn btn-primary btn-xs" onclick="saveToCSV(\'tab\')"><i class="fa-solid fa-file-csv"></i> CSV Tab</button>' +
                    '<button type="button" class="btn btn-outline btn-xs" onclick="saveToCSV(\'induk_only\')"><i class="fa-solid fa-file-lines"></i> CSV Induk</button>' +
                    '<button type="button" class="btn btn-outline btn-xs" onclick="saveToCSV(\'all\')"><i class="fa-solid fa-floppy-disk"></i> CSV Semua</button>' +
                    '<button type="button" class="btn btn-ghost btn-xs" onclick="$(\'inpUploadCSV\').click()"><i class="fa-solid fa-upload"></i> Upload</button>' +
                '</div>' +
                '<small class="help-text" style="margin-bottom:6px;">Tiap Tim simpan <strong>CSV Tab</strong> &rarr; Ketua Tim Mutu gabung lewat <strong>Upload (Smart-Merge)</strong> lalu klik <strong>Tarik &amp; Sinkronkan 12 Tim</strong>.</small>' +
                '<div class="pipeline-status-box" id="pipelineStatusBox"></div>' +
                '<div class="form-row-3" style="margin-top:7px;">' +
                    '<button type="button" class="btn btn-xs btn-outline" onclick="onReloadFullPresets()"><i class="fa-solid fa-rotate"></i> Preset 13 Tab</button>' +
                    '<button type="button" class="btn btn-xs btn-ghost" onclick="onClearActiveTabText()"><i class="fa-solid fa-eraser"></i> Kosongkan Tab</button>' +
                    '<button type="button" class="btn btn-xs btn-danger" onclick="onClearAllTabsText()"><i class="fa-solid fa-trash-can"></i> Hapus Semua</button>' +
                '</div>' +
            '</div>' +
        '</div>' +

        '<div class="card">' +
            '<div class="card-header collapsible-header is-collapsed" onclick="toggleCardBody(\'cardIdentityBody\', this)">' +
                '<span><i class="fa-solid fa-building-columns"></i> Identitas Instansi, Logo &amp; Pejabat Pengesah</span>' +
                '<i class="fa-solid fa-chevron-down toggle-icon"></i>' +
            '</div>' +
            '<div class="card-body" id="cardIdentityBody" style="display:none;">' +
                '<div class="form-group"><label>Logo Daerah / Instansi (Opsional Ganti)</label><input type="file" accept="image/*" data-anc="anchor-kop" onchange="handleLogoUpload(event)"><small class="help-text">Default memakai <code>Lambang_Bondowoso.jpg</code>.</small></div>' +
                '<div class="form-group"><label>Pemerintah Daerah / Induk</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.pemda) + '" oninput="setCfgField(\'pemda\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Dinas / Pembina</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.dinas) + '" oninput="setCfgField(\'dinas\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Nama Puskesmas / Instansi</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.puskesmas) + '" oninput="setCfgField(\'puskesmas\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Alamat Kop (Baris 1)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.alamat1) + '" oninput="setCfgField(\'alamat1\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Kontak Kop (Baris 2)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.alamat2) + '" oninput="setCfgField(\'alamat2\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-row-3">' +
                    '<div class="form-group"><label>Kota</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.kota) + '" oninput="setCfgField(\'kota\',this.value,\'anchor-ttd\')"></div>' +
                    '<div class="form-group"><label>Tahun (N)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.tahun) + '" oninput="setCfgField(\'tahun\',this.value,\'anchor-kop\')"></div>' +
                    '<div class="form-group"><label>Data (N-1)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.tahunData) + '" oninput="setCfgField(\'tahunData\',this.value,\'anchor-kop\')"></div>' +
                '</div><hr class="divider">' +
                '<div class="form-row">' +
                    '<div class="form-group"><label>Preset Jabatan Pimpinan</label><select id="cfgPimpinanJabatanPreset" data-anc="anchor-ttd" onchange="onPimpinanPresetChange(this.value)">' + pOpts + '</select></div>' +
                    '<div class="form-group"><label>Sebutan Jabatan Pimpinan</label><input type="text" id="cfgPimpinanJabatan" data-anc="anchor-ttd" value="' + escapeHtml(c.pimpinanJabatan) + '" oninput="onPimpinanManualInput(this.value)"></div>' +
                '</div>' +
                '<div class="form-row">' +
                    '<div class="form-group"><label>Nama Pimpinan</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.kaPuskesmas) + '" oninput="setCfgField(\'kaPuskesmas\',this.value,\'anchor-ttd\')"></div>' +
                    '<div class="form-group"><label>NIP Pimpinan</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.nipKa) + '" oninput="setCfgField(\'nipKa\',this.value,\'anchor-ttd\')"></div>' +
                '</div>' +
                '<div class="form-row">' +
                    '<div class="form-group"><label>Jabatan Ketua Tim Mutu</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.pjJabatan) + '" oninput="setCfgField(\'pjJabatan\',this.value,\'anchor-ttd\')"></div>' +
                    '<div class="form-group"><label>Nama Ketua Tim Mutu</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.pjNama) + '" oninput="setCfgField(\'pjNama\',this.value,\'anchor-ttd\')"></div>' +
                '</div>' +
                '<div class="form-group"><label>NIP Ketua Tim Mutu</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.pjNip) + '" oninput="setCfgField(\'pjNip\',this.value,\'anchor-ttd\')"></div>' +
                '<div class="form-row">' +
                    '<div class="form-group" style="margin-bottom:0;"><label>Nama Kepala Dinas (Opsional)</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.kaDinkes) + '" placeholder="Kosong = titik-titik" oninput="setCfgField(\'kaDinkes\',this.value,\'anchor-ttd\')"></div>' +
                    '<div class="form-group" style="margin-bottom:0;"><label>NIP Kepala Dinas</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.nipKaDinkes) + '" placeholder="Kosong = titik-titik" oninput="setCfgField(\'nipKaDinkes\',this.value,\'anchor-ttd\')"></div>' +
                '</div>' +
            '</div>' +
        '</div><div id="activeTabEditorWrap"></div>';

    updatePipelineStatus();
    renderActiveTabEditor();
}

// ==========================================================================
// 4. HELPER KONTROL MENYATU/HAL. BARU, ORIENTASI, NARASI PERIODE & KOTAK AI
// ==========================================================================

function getPeriodRingkasan(docObj, pKey) {
    var pk = pKey || currentPeriod;
    if (docObj && docObj.ringkasanByPeriod && typeof docObj.ringkasanByPeriod[pk] === 'string') return docObj.ringkasanByPeriod[pk];
    return (docObj && docObj.ringkasanNarasi) || '';
}

function setPeriodRingkasan(val, rerender) {
    var docObj = getActiveDocObj(); if (!docObj) return;
    if (!docObj.ringkasanByPeriod) docObj.ringkasanByPeriod = { tw1: '', tw2: '', tw3: '', tahunan: '' };
    docObj.ringkasanByPeriod[currentPeriod] = val;
    docObj.ringkasanNarasi = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('anchor-ringkasan'); }
    else schedulePreviewUpdate('anchor-ringkasan');
}

function setIndukPeriodField(key, val, anchorId) {
    var narr = getIndukNarrForPeriod(currentPeriod);
    narr[key] = val;
    schedulePreviewUpdate(anchorId || 'ind-i5');
}

function shouldSeparateSection(docObj, key, defaultSeparate) {
    var v = docObj && docObj.joins && docObj.joins[key];
    if (v === 'break') return true;
    if (v === 'join' || v === true) return false;
    return !!defaultSeparate;
}
function toggleSectionBreak(key, defaultSeparate, anchorId) {
    var obj = getActiveDocObj(); if (!obj) return;
    if (!obj.joins) obj.joins = {};
    obj.joins[key] = shouldSeparateSection(obj, key, defaultSeparate) ? 'join' : 'break';
    renderActiveTabEditor(); triggerPreviewRefresh(anchorId || key);
}
function breakToggleHtml(docObj, key, defaultSeparate, anchorId) {
    var isSep = shouldSeparateSection(docObj, key, defaultSeparate), anc = anchorId || key;
    return '<button type="button" class="join-btn' + (!isSep ? ' is-joined' : '') + '" data-anc="' + escapeHtml(anc) + '" onclick="toggleSectionBreak(\'' + escapeHtml(key) + '\',' + (defaultSeparate ? 'true' : 'false') + ',\'' + escapeHtml(anc) + '\')">' +
        '<i class="fa-solid ' + (!isSep ? 'fa-link' : 'fa-file-circle-plus') + '"></i> ' + (!isSep ? 'Menyatu' : 'Hal. Baru') + '</button>';
}
function setTabField(path, val, anchorId, rerender) {
    var obj = getActiveDocObj(); if (!obj) return;
    var ks = path.split('.'), ref = obj;
    while (ks.length > 1) { var k = ks.shift(); if (!ref[k]) ref[k] = {}; ref = ref[k]; }
    ref[ks[0]] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anchorId); } else schedulePreviewUpdate(anchorId);
}
function setTabOrient(key, val, anchorId) {
    var obj = getActiveDocObj(); if (!obj) return;
    if (!obj.orientasi) obj.orientasi = {};
    obj.orientasi[key] = normalizeOrientation(val);
    renderActiveTabEditor(); triggerPreviewRefresh(anchorId || key);
}
function orientSelectHtml(docObj, key, fallback, anchorId, isSub, babKey) {
    var cur = isSub ? getSubOrient(docObj, key, babKey, fallback) : getSectionOrient(docObj, key, fallback), anc = anchorId || key;
    return '<select class="orient-select' + (cur === 'landscape' ? ' is-land' : '') + '" data-anc="' + escapeHtml(anc) + '" onchange="setTabOrient(\'' + escapeHtml(key) + '\',this.value,\'' + escapeHtml(anc) + '\')">' +
        '<option value="portrait"' + (cur === 'portrait' ? ' selected' : '') + '>Portrait</option><option value="landscape"' + (cur === 'landscape' ? ' selected' : '') + '>Landscape</option></select>';
}
function subSecCtrlHtml(docObj, key, fallback, anchorId, babKey) { return breakToggleHtml(docObj, key, false, anchorId) + orientSelectHtml(docObj, key, fallback || 'landscape', anchorId, true, babKey); }
function babHeaderBarHtml(docObj, key, title, fallback, anchorId, hideBreak) {
    var ctrls = (hideBreak ? '' : breakToggleHtml(docObj, key, true, anchorId)) + orientSelectHtml(docObj, key, fallback || 'landscape', anchorId || key, false);
    return '<div class="section-head-inline" style="margin:6px 0;padding:4px 7px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;" data-anc="' + escapeHtml(anchorId || key) + '">' +
        '<label class="section-label" style="color:#1e3a8a;">' + title + '</label><div class="builder-actions">' + ctrls + '</div></div>';
}
function aiStageBoxHtml(task, boxId, title, placeholder, allowFile) {
    var fileHtml = allowFile
        ? '<div class="form-group" style="margin-bottom:5px;"><label style="font-size:0.68rem;">Unggah File Pendukung (.xlsx, .pdf, .csv, .txt, Gambar — Maks 4 MB)</label>' +
          '<div class="file-upload-row"><input type="file" id="aiFile_' + boxId + '" accept=".xlsx,.xls,.pdf,.txt,.csv,image/*" multiple onchange="validateAiFileInput(\'aiFile_' + boxId + '\',\'aiInfo_' + boxId + '\')">' +
          '<button type="button" class="btn btn-xs btn-danger btn-file-reset" onclick="resetAiFileInput(\'aiFile_' + boxId + '\',\'aiInfo_' + boxId + '\')"><i class="fa-solid fa-xmark"></i> Reset</button></div><div id="aiInfo_' + boxId + '" class="file-info-text"></div></div>'
        : '';
    return '<div class="ai-assist-box"><div class="ai-assist-head"><span><i class="fa-solid fa-wand-magic-sparkles"></i> ' + escapeHtml(title) + '</span></div>' +
        '<div class="form-group" style="margin-bottom:5px;"><textarea id="aiNarasi_' + boxId + '" rows="2" placeholder="' + escapeHtml(placeholder) + '"></textarea></div>' + fileHtml +
        '<button type="button" class="btn btn-xs btn-ai" style="width:100%;" onclick="runAiStageTask(\'' + escapeHtml(task) + '\',\'' + escapeHtml(boxId) + '\')"><i class="fa-solid fa-sparkles"></i> Generate dengan AI Gemini</button></div>';
}

// ==========================================================================
// 5. BUILDER SKEMA UNIVERSAL
// ==========================================================================

function _resolveBucketInfo(docObj, bucket, secKey) {
    if (bucket === 'specs') { if (!docObj.specs) docObj.specs = {}; if (!Array.isArray(docObj.specs[secKey])) docObj.specs[secKey] = []; return { arr: docObj.specs[secKey], key: 'sec_' + secKey, anc: 'sec-' + secKey, aiTask: 'spec:' + secKey }; }
    if (bucket === 'rutin') { if (!docObj.rutin) docObj.rutin = {}; if (!Array.isArray(docObj.rutin[secKey])) docObj.rutin[secKey] = []; return { arr: docObj.rutin[secKey], key: 'rutin_' + secKey, anc: 'rutin-' + secKey, aiTask: 'rutin:' + secKey }; }
    if (bucket === 'profilIndikator') { if (!Array.isArray(docObj.profilIndikator)) docObj.profilIndikator = []; return { arr: docObj.profilIndikator, key: 'profil_mutu', anc: 'profil-mutu', aiTask: 'profil_mutu' }; }
    if (bucket === 'induk:imppSel') { if (!Array.isArray(state.induk.imppSel)) state.induk.imppSel = []; return { arr: state.induk.imppSel, key: 'i_impp_sel', anc: 'ind-impp-sel', aiTask: 'induk_impp_sel' }; }
    if (bucket === 'induk:imppProfil') { if (!Array.isArray(state.induk.imppProfil)) state.induk.imppProfil = []; return { arr: state.induk.imppProfil, key: 'i_impp_prof', anc: 'ind-impp-prof', aiTask: 'induk_impp_prof' }; }
    return { arr: [], key: secKey, anc: secKey, aiTask: '' };
}

function buildSchemaBucketEditorHtml(docObj, bucket, secKey, babKey, extraBtnsHtml, customTitle) {
    var sc = SPEC_SCHEMAS[secKey]; if (!sc) return '';
    var info = _resolveBucketInfo(docObj, bucket, secKey), rows = info.arr;
    applySpecSchemaCalc(secKey, rows);

    var html = '<div class="builder-item" data-anc="' + info.anc + '"><div class="section-head-inline"><label class="section-label"><i class="fa-solid fa-table-list"></i> ' + escapeHtml(customTitle || sc.title) + ' (' + rows.length + ')</label>' +
        '<div class="builder-actions">' + subSecCtrlHtml(docObj, info.key, sc.orient, info.anc, babKey) + (extraBtnsHtml || '') +
        (info.aiTask ? '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'' + escapeHtml(info.aiTask) + '\',\'' + escapeHtml(info.key) + '\')"><i class="fa-solid fa-wand-magic-sparkles"></i> AI</button>' : '') +
        '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\')"><i class="fa-solid fa-plus"></i></button></div></div>';

    if (!rows.length) return html + '<small class="help-text" style="font-style:italic;">Belum ada data. Klik + atau tombol AI.</small></div>';

    rows.forEach(function (r, idx) {
        var rAnc = info.anc + '-' + idx;
        html += '<div class="builder-item-white" data-anc="' + rAnc + '"><div class="builder-item-header"><span>Baris #' + (idx + 1) + '</span><div class="builder-actions">';
        if (idx > 0) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ',-1)"><i class="fa-solid fa-arrow-up"></i></button>';
        if (idx < rows.length - 1) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ',1)"><i class="fa-solid fa-arrow-down"></i></button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ')"><i class="fa-solid fa-trash"></i></button></div></div>';

        var numGroup = [];
        function flushNums() { if (!numGroup.length) return; html += '<div class="' + (numGroup.length >= 4 ? 'score-grid-4' : (numGroup.length === 3 ? 'form-row-3' : 'form-row')) + '" style="margin-bottom:4px;">' + numGroup.join('') + '</div>'; numGroup = []; }
        sc.fields.forEach(function (f) {
            var val = (r[f.k] !== undefined && r[f.k] !== null) ? r[f.k] : '';
            var evArgs = '\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ',\'' + escapeHtml(f.k) + '\'';
            if (f.t === 'num') { numGroup.push('<div class="score-box"><label>' + escapeHtml(f.l) + '</label><input type="number" step="any"' + (f.min !== undefined ? ' min="' + f.min + '"' : '') + (f.max !== undefined ? ' max="' + f.max + '"' : '') + ' data-anc="' + rAnc + '" value="' + escapeHtml(val) + '" onchange="updateBucketField(' + evArgs + ',this.value,true)"></div>'); return; }
            flushNums();
            if (f.t === 'chk') html += '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox" data-anc="' + rAnc + '"' + (val ? ' checked' : '') + ' onchange="updateBucketField(' + evArgs + ',this.checked,true)"><span>' + escapeHtml(f.l) + '</span></label>';
            else if (f.t === 'ro') html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><input type="text" readonly class="money-display" data-anc="' + rAnc + '" value="' + escapeHtml(val) + '"></div>';
            else if (f.t === 'sel') html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><select data-anc="' + rAnc + '" onchange="updateBucketField(' + evArgs + ',this.value,true)">' + (f.opts || []).map(function (o) { return '<option value="' + escapeHtml(o) + '"' + (val === o ? ' selected' : '') + '>' + escapeHtml(o) + '</option>'; }).join('') + '</select></div>';
            else if (f.t === 'ta') html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><textarea rows="2" data-anc="' + rAnc + '" oninput="updateBucketField(' + evArgs + ',this.value,false)">' + escapeHtml(val) + '</textarea></div>';
            else html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><input type="text" data-anc="' + rAnc + '" value="' + escapeHtml(val) + '" oninput="updateBucketField(' + evArgs + ',this.value,false)"></div>';
        });
        flushNums(); html += '</div>';
    });
    return html + '</div>';
}

function addBucketRow(bucket, secKey) {
    var docObj = getActiveDocObj(), sc = SPEC_SCHEMAS[secKey]; if (!docObj || !sc) return;
    var info = _resolveBucketInfo(docObj, bucket, secKey), row = { id: nextUid('rw') };
    sc.fields.forEach(function (f) { row[f.k] = f.t === 'chk' ? false : (f.t === 'sel' ? (f.opts[0] || '') : (f.t === 'num' ? (f.min || 0) : '')); });
    info.arr.push(row); applySpecSchemaCalc(secKey, info.arr);
    renderActiveTabEditor(); triggerPreviewRefresh(info.anc + '-' + (info.arr.length - 1));
}
function removeBucketRow(bucket, secKey, idx) { var info = _resolveBucketInfo(getActiveDocObj(), bucket, secKey); info.arr.splice(idx, 1); applySpecSchemaCalc(secKey, info.arr); renderActiveTabEditor(); triggerPreviewRefresh(info.anc); }
function moveBucketRow(bucket, secKey, idx, delta) { var info = _resolveBucketInfo(getActiveDocObj(), bucket, secKey), t = idx + delta; if (t < 0 || t >= info.arr.length) return; var tmp = info.arr[idx]; info.arr[idx] = info.arr[t]; info.arr[t] = tmp; renderActiveTabEditor(); triggerPreviewRefresh(info.anc + '-' + t); }
function updateBucketField(bucket, secKey, idx, key, val, rerender) {
    var info = _resolveBucketInfo(getActiveDocObj(), bucket, secKey); if (!info.arr[idx]) return;
    info.arr[idx][key] = val; applySpecSchemaCalc(secKey, info.arr);
    var anc = info.anc + '-' + idx; if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anc); } else schedulePreviewUpdate(anc);
}

// ==========================================================================
// 6. DISPATCHER EDITOR TAB AKTIF (TAB 1–12 & TAB 13 INDUK)
// ==========================================================================

function renderActiveTabEditor() {
    var wrap = $('activeTabEditorWrap'); if (!wrap) return;
    var t = getTabDef(currentTabId), pm = getPeriodMeta();
    if (t.isInduk) { wrap.innerHTML = buildIndukEditorHtml(t, pm); return; }

    var d = state.tabs[currentTabId];
    var syncLbl = pm.prevLabel ? ('Tarik ' + pm.prevLabel + ' & Sinkronkan Bab II–Lampiran') : 'Sinkronkan Bab II → III → IV → Lampiran';

    var guideHtml = '<div class="guide-card"><div><strong>Panduan Cepat (' + escapeHtml(pm.short) + '):</strong> ' + escapeHtml(t.guide) + '</div>' +
        '<div style="margin-top:6px;"><button type="button" class="btn btn-xs btn-primary" style="width:100%;" onclick="onSyncActiveTabFlow()"><i class="fa-solid fa-arrows-rotate"></i> ' + escapeHtml(syncLbl) + '</button></div></div>';

    var stepBar = '<div class="subtab-bar is-cols-3">' + MUTU_STEPS.map(function (st) {
        return '<button type="button" class="subtab-btn' + (currentStepId === st.id ? ' active' : '') + '" onclick="switchStep(\'' + st.id + '\')">' + escapeHtml(st.label) + '</button>';
    }).join('') + '</div>';

    var bodyHtml = currentStepId === 'step1' ? buildStep1ProfilMandatoriHtml(t, d, pm) : (currentStepId === 'step2' ? buildStep2BulananRutinHtml(t, d, pm) : buildStep3EvaluasiLampiranHtml(t, d, pm));

    wrap.innerHTML = '<div class="card"><div class="card-header"><i class="fa-solid fa-clipboard-check"></i> ' + t.no + '. ' + escapeHtml(t.nama) + '</div><div class="card-body">' +
        guideHtml + stepBar + bodyHtml +
        '<button type="button" class="btn btn-success" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / Ekspor PDF (' + escapeHtml(t.short) + ' — ' + escapeHtml(pm.short) + ')</button></div></div>';
}

function buildStep1ProfilMandatoriHtml(t, d, pm) {
    var o = d.opts || {};
    var mandHtml = (t.mandSecs || []).map(function (secKey) {
        var extra = '';
        if (t.id === 'audit' && secKey === 'aud_rnc') extra = '<button type="button" class="btn btn-xs btn-outline" onclick="pullAutoAuditPlan()">Tarik 12 Tim</button>';
        else if (t.id === 'audit' && secKey === 'aud_tem') extra = '<button type="button" class="btn btn-xs btn-outline" onclick="pullAuditTemuanFromTilik()">Tarik Tilik</button>';
        else if (t.id === 'audit' && secKey === 'aud_rtm') extra = '<button type="button" class="btn btn-xs btn-outline" onclick="pullAuditRtmFromTemuan()">Tarik Temuan</button>';
        return buildSchemaBucketEditorHtml(d, 'specs', secKey, 'bab2', extra);
    }).join('');

    return '' +
        '<div class="form-group"><label>Judul Laporan Tim</label><textarea rows="2" data-anc="anchor-kop" oninput="setTabField(\'judul\',this.value,\'anchor-kop\')">' + escapeHtml(d.judul) + '</textarea></div>' +
        '<div class="form-group"><label>Subjudul / Regulasi</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.subjudul) + '" oninput="setTabField(\'subjudul\',this.value,\'anchor-kop\')"></div>' +
        '<div class="form-row"><div class="form-group"><label>Penanggung Jawab Tim</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.pj) + '" oninput="setTabField(\'pj\',this.value,\'anchor-kop\')"></div>' +
            '<div class="form-group"><label>Tanggal Laporan</label><input type="date" data-anc="anchor-ttd" value="' + escapeHtml(d.tanggal) + '" oninput="setTabField(\'tanggal\',this.value,\'anchor-ttd\')"></div></div>' +
        '<div class="builder-item" style="background:#f0fdf4;border-color:#86efac;" data-anc="anchor-ringkasan">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#065f46;"><i class="fa-solid fa-bolt"></i> Ringkasan Eksekutif (' + escapeHtml(pm.short) + ')</label>' +
                '<div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="setPeriodRingkasan(\'\',true)">Auto</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'ringkasan\',\'exec\')"><i class="fa-solid fa-sparkles"></i> AI</button></div></div>' +
            '<textarea rows="2" data-anc="anchor-ringkasan" placeholder="Kosongkan agar otomatis mengikuti angka periode ' + escapeHtml(pm.short) + '..." oninput="setPeriodRingkasan(this.value,false)">' + escapeHtml(getPeriodRingkasan(d, pm.key)) + '</textarea>' +
        '</div>' +
        '<div class="checkbox-stack"><div class="form-row">' +
            '<label class="check-option"><input type="checkbox"' + (o.showCover ? ' checked' : '') + ' onchange="setTabField(\'opts.showCover\',this.checked,\'anchor-cover\',true)"><span>Cover (' + escapeHtml(pm.short) + ')</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showKop ? ' checked' : '') + ' onchange="setTabField(\'opts.showKop\',this.checked,\'anchor-kop\',true)"><span>Kop Surat</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showPengesahan ? ' checked' : '') + ' onchange="setTabField(\'opts.showPengesahan\',this.checked,\'anchor-pengesahan\',true)"><span>Pengesahan</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showDaftarIsi ? ' checked' : '') + ' onchange="setTabField(\'opts.showDaftarIsi\',this.checked,\'anchor-toc\',true)"><span>Daftar Isi</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showRingkasan !== false ? ' checked' : '') + ' onchange="setTabField(\'opts.showRingkasan\',this.checked,\'anchor-ringkasan\',true)"><span>Ringkasan Eksekutif</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdAkhir ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdAkhir\',this.checked,\'anchor-ttd\',true)"><span>TTD Akhir</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdDinkes ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdDinkes\',this.checked,\'anchor-ttd\',true)"><span>TTD Kadinkes</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showFooter ? ' checked' : '') + ' onchange="setTabField(\'opts.showFooter\',this.checked,\'\',true)"><span>Footer Halaman</span></label>' +
        '</div></div>' +

        babHeaderBarHtml(d, 'bab1', 'BAB I: Pendahuluan (Default Portrait)', 'portrait', 'bab1', true) +
        aiStageBoxHtml('bab1', 'bab1', 'AI Penyusun Pendahuluan (Latar Belakang, Tujuan & Dasar Hukum)', 'Tuliskan konteks singkat atau unggah file profil/laporan (.xlsx/.pdf)...', true) +
        '<div class="form-group"><label>A. Latar Belakang</label><textarea rows="3" data-anc="b1-latar" oninput="setTabField(\'pendahuluan.latarBelakang\',this.value,\'b1-latar\')">' + escapeHtml(d.pendahuluan.latarBelakang) + '</textarea></div>' +
        '<div class="form-group"><label>B. Tujuan</label><textarea rows="3" data-anc="b1-tujuan" oninput="setTabField(\'pendahuluan.tujuan\',this.value,\'b1-tujuan\')">' + escapeHtml(d.pendahuluan.tujuan) + '</textarea></div>' +
        '<div class="form-group"><label>C. Dasar Hukum &amp; Regulasi</label><textarea rows="2" data-anc="b1-dasar" oninput="setTabField(\'pendahuluan.dasarHukum\',this.value,\'b1-dasar\')">' + escapeHtml(d.pendahuluan.dasarHukum) + '</textarea></div>' +

        babHeaderBarHtml(d, 'bab2', 'BAB II: Profil, Target &amp; Mandatori Awal Tahun (Default Landscape)', 'landscape', 'bab2') +
        buildSchemaBucketEditorHtml(d, 'profilIndikator', 'profil_mutu', 'bab2', '') + mandHtml;
}

function buildStep2BulananRutinHtml(t, d, pm) {
    var catOpts = ['INM', 'IMPP', 'IMPEL', 'TEKNIS'];
    var mvHtml = (d.monthlyRows || []).map(function (r, i) {
        var tw = calcMonevTriwulan(r, pm.key), anc = 'monev-row-' + i, curCat = inferIndicatorCategory(r, t.id);
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Indikator #' + (i + 1) + ' <span class="inm-pill">' + curCat + '</span> <span class="status-chip is-final">' + pm.short + ': ' + fmtOptVal(tw.activeVal) + (r.unit || '') + '</span></span>' +
                '<button type="button" class="btn btn-xs btn-danger" onclick="removeMonevRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row-4" style="margin-bottom:4px;">' +
                '<select data-anc="' + anc + '" onchange="updMonevRowMeta(' + i + ',\'cat\',this.value,true)">' + catOpts.map(function (c) { return '<option value="' + c + '"' + (curCat === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
                '<input style="grid-column:span 2;" type="text" data-anc="' + anc + '" placeholder="Nama Indikator" value="' + escapeHtml(r.nama) + '" oninput="updMonevRowMeta(' + i + ',\'nama\',this.value)">' +
                '<input type="number" step="any" data-anc="' + anc + '" placeholder="Target" value="' + (r.target || 0) + '" onchange="updMonevRowMeta(' + i + ',\'target\',parseFloat(this.value)||0,true)">' +
            '</div>' +
            '<div class="month-grid-12">' + MONTH_SHORT.map(function (lb, m) {
                var inPer = pm.months.indexOf(m) >= 0;
                return '<div style="' + (inPer ? '' : 'opacity:0.55;') + '"><label style="font-size:0.6rem;text-align:center;">' + lb + '</label><input type="number" step="any" data-anc="' + anc + '" value="' + escapeHtml(r.months[m]) + '" onchange="updMonevMonth(' + i + ',' + m + ',this.value)"></div>';
            }).join('') + '</div></div>';
    }).join('');

    var rutinHtml = (t.rutinSecs || []).map(function (secKey) {
        return buildSchemaBucketEditorHtml(d, 'rutin', secKey, 'bab3', '');
    }).join('');

    return babHeaderBarHtml(d, 'bab3', 'BAB III: Capaian Bulanan, Rekap TW &amp; Laporan Rutin (' + escapeHtml(pm.short) + ')', 'landscape', 'bab3') +
        aiStageBoxHtml('monitoring_bulanan', 'monev', 'AI Ekstrak Capaian Bulanan Sesuai Profil & Mandatori Bab II (.xlsx/.csv/.pdf)', 'Tempel data bulanan atau unggah file Excel rekap capaian tim...', true) +
        '<div class="builder-item" data-anc="monev-monthly">' +
            '<div class="section-head-inline"><label class="section-label">1. Tabel Capaian Bulanan (Jan–Des) &mdash; Tabel TW Terpisah</label>' +
                '<div class="builder-actions">' + subSecCtrlHtml(d, 'monev_monthly', 'landscape', 'monev-monthly', 'bab3') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="onPullBab2ToBab3()" title="Tarik Profil Indikator & Mandatori Bab II (HVA/HRA/ICRA/FMEA/SKM) ke Bulanan & Rutin">Tarik Bab II</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addMonevRow()"><i class="fa-solid fa-plus"></i></button></div></div>' +
            (mvHtml || '<small class="help-text">Belum ada indikator bulanan. Klik Tarik Bab II atau +.</small>') +
            '<div class="form-row" style="margin-top:6px;">' +
                '<label class="check-option"><input type="checkbox" data-anc="monev-chart"' + (d.showChart !== false ? ' checked' : '') + ' onchange="setTabField(\'showChart\',this.checked,\'monev-chart\',true)"><span>Tampilkan Grafik Tren ' + escapeHtml(pm.short) + '</span></label>' +
                '<select data-anc="monev-chart" onchange="setTabField(\'chartType\',this.value,\'monev-chart\',true)"><option value="control"' + (d.chartType !== 'run' ? ' selected' : '') + '>Control Chart</option><option value="run"' + (d.chartType === 'run' ? ' selected' : '') + '>Run Chart</option></select>' +
            '</div>' +
        '</div>' +
        '<div class="builder-item" style="background:#f8fafc;" data-anc="monev-tw-recap"><div class="section-head-inline"><label class="section-label">2. Pengaturan Tabel Rekap Triwulanan (Terpisah dari Bulanan)</label><div class="builder-actions">' + subSecCtrlHtml(d, 'monev_tw_recap', 'landscape', 'monev-tw-recap', 'bab3') + '</div></div><small class="help-text">Nilai TW I–IV, Rata-rata Kumulatif &amp; Status terhitung otomatis dari angka bulanan.</small></div>' +
        '<div class="rank1-info-banner" style="background:#eff6ff;border-color:#93c5fd;border-left-color:#2563eb;color:#1e3a8a;"><strong>3. Capaian &amp; Laporan Rutin Aktual ' + escapeHtml(t.short) + ' (' + (t.rutinSecs || []).length + ' tabel):</strong> Selaras dengan Bab II &amp; periode aktif (' + escapeHtml(pm.short) + ').</div>' +
        rutinHtml;
}

function buildStep3EvaluasiLampiranHtml(t, d, pm) {
    var twList = (d.triwulanEval && d.triwulanEval.length === 4) ? d.triwulanEval : (d.triwulanEval = createDefaultTriwulanEval(state.cfg.tahun));
    var r0 = (d.monthlyRows || [])[0], tw0 = r0 ? calcMonevTriwulan(r0, 'tahunan') : {}, twKs = ['tw1', 'tw2', 'tw3', 'tw4'];

    var twHtml = twList.map(function (ev, i) {
        var anc = 'monev-tw-' + i, isActive = (i === pm.twCount - 1), inPeriod = (i < pm.twCount);
        return '<div class="tw-eval-card" style="' + (isActive ? 'border-left-color:#2563eb;background:#f8fafc;' : (!inPeriod ? 'opacity:0.6;' : '')) + '" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>' + escapeHtml(ev.periode) + (isActive ? ' <span class="inm-pill">Periode Aktif</span>' : '') + '</span><span class="status-chip is-final">' + ev.tw + ': ' + fmtOptVal(tw0[twKs[i]]) + (r0 && r0.unit ? r0.unit : '') + '</span></div>' +
            '<div class="monev-check-grid" style="margin-bottom:5px;">' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatWaktu ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatWaktu\',this.checked,true)"><span>Tepat Waktu</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatMetode ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatMetode\',this.checked,true)"><span>Tepat Metode</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatSasaran ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatSasaran\',this.checked,true)"><span>Tepat Sasaran</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatTempat ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatTempat\',this.checked,true)"><span>Tepat Tempat</span></label>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Hasil Monitoring &amp; Kesimpulan ' + ev.tw + '</label><textarea rows="2" data-anc="' + anc + '" oninput="updTwEval(' + i + ',\'kesimpulan\',this.value,false)">' + escapeHtml(ev.kesimpulan) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Hambatan / Halangan Lapangan</label><textarea rows="2" data-anc="' + anc + '" oninput="updTwEval(' + i + ',\'hambatan\',this.value,false)">' + escapeHtml(ev.hambatan) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Rencana Tindak Lanjut (RTL) / Cara Mengatasi</label><textarea rows="2" data-anc="' + anc + '" oninput="updTwEval(' + i + ',\'caraMengatasi\',this.value,false)">' + escapeHtml(ev.caraMengatasi) + '</textarea></div></div>';
    }).join('');

    var rtlHtml = (d.pdsaRows || []).map(function (r, i) {
        var anc = 'pdsa-row-' + i;
        return '<div class="pdsa-card" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Analisis &amp; RTL #' + (i + 1) + ' (' + escapeHtml(r.periode || 'TW') + ')</span><div class="builder-actions">' +
                '<select style="width:auto;padding:2px 4px;font-size:0.65rem;" onchange="updPdsaRow(' + i + ',\'status\',this.value,true)"><option value="Tercapai"' + (r.status === 'Tercapai' ? ' selected' : '') + '>Tercapai</option><option value="Proses"' + (r.status === 'Proses' ? ' selected' : '') + '>Proses</option><option value="Lanjut Siklus"' + (r.status === 'Lanjut Siklus' ? ' selected' : '') + '>Lanjut Siklus</option></select>' +
                '<button type="button" class="btn btn-xs btn-danger" onclick="removePdsaRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div></div>' +
            '<div class="form-row" style="margin-bottom:4px;"><input type="text" data-anc="' + anc + '" placeholder="Periode" value="' + escapeHtml(r.periode) + '" oninput="updPdsaRow(' + i + ',\'periode\',this.value,false)"><input type="text" data-anc="' + anc + '" placeholder="Capaian vs Target" value="' + escapeHtml(r.capaianVsTarget) + '" oninput="updPdsaRow(' + i + ',\'capaianVsTarget\',this.value,false)"></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Indikator / Temuan</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.indikator) + '" oninput="updPdsaRow(' + i + ',\'indikator\',this.value,false)"></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Penyebab &amp; Hambatan</label><textarea rows="2" data-anc="' + anc + '" oninput="updPdsaRow(' + i + ',\'penyebab\',this.value,false)">' + escapeHtml(r.penyebab) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Rencana Tindak Lanjut (RTL)</label><textarea rows="2" data-anc="' + anc + '" oninput="updPdsaRow(' + i + ',\'rtl\',this.value,false)">' + escapeHtml(r.rtl) + '</textarea></div>' +
            '<div class="form-row" style="margin-bottom:0;"><input type="text" data-anc="' + anc + '" placeholder="PJ" value="' + escapeHtml(r.pj) + '" oninput="updPdsaRow(' + i + ',\'pj\',this.value,false)"><input type="text" data-anc="' + anc + '" placeholder="Hasil Evaluasi" value="' + escapeHtml(r.evaluasi) + '" oninput="updPdsaRow(' + i + ',\'evaluasi\',this.value,false)"></div></div>';
    }).join('');

    var pullBtnLbl = pm.prevLabel ? ('Tarik ' + pm.prevLabel) : 'Sinkron TW I';

    return babHeaderBarHtml(d, 'bab4', 'BAB IV: Evaluasi Monitoring &amp; Tindak Lanjut (' + escapeHtml(pm.short) + ')', 'landscape', 'bab4') +
        aiStageBoxHtml('analisis_pdsa', 'pdsa', 'AI Penyusun Evaluasi Berjenjang (' + pm.short + '), Hambatan, Kesimpulan & RTL', 'Ceritakan hambatan spesifik di ' + pm.short + ' (AI otomatis menarik progres ' + (pm.prevLabel || 'TW I') + ')...', false) +
        '<div class="builder-item" style="background:#f0fdfa;border-color:#99f6e4;" data-anc="monev-tw"><div class="section-head-inline"><label class="section-label" style="color:#115e59;">1. Evaluasi Monitoring, Hambatan, Kesimpulan &amp; RTL (TW I–IV)</label><div class="builder-actions">' +
            '<button type="button" class="btn btn-xs btn-outline" onclick="onPullPrevQuartersActiveTab()">' + escapeHtml(pullBtnLbl) + '</button>' +
            subSecCtrlHtml(d, 'monev_tw', 'landscape', 'monev-tw', 'bab4') + '</div></div>' + twHtml + '</div>' +
        '<div class="builder-item" data-anc="pdsa-sec"><div class="section-head-inline"><label class="section-label">2. Matriks Analisis Kesenjangan &amp; RTL (' + (d.pdsaRows || []).length + ')</label><div class="builder-actions">' +
            subSecCtrlHtml(d, 'pdsa_sec', 'landscape', 'pdsa-sec', 'bab4') + '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addPdsaRow()"><i class="fa-solid fa-plus"></i> RTL</button></div></div>' + (rtlHtml || '<small class="help-text">Klik ' + escapeHtml(pullBtnLbl) + ' atau + RTL.</small>') + '</div>' +
        babHeaderBarHtml(d, 'bab5', 'BAB V: Rekomendasi &amp; Penutup (Default Portrait)', 'portrait', 'bab5') +
        '<div class="form-group"><label>A. Rekomendasi Perbaikan / Revisi SOP &amp; Usulan RTM</label><textarea rows="3" data-anc="bab5" oninput="setTabField(\'rekomendasiSop\',this.value,\'bab5\')">' + escapeHtml(d.rekomendasiSop) + '</textarea></div>' +
        '<div class="form-group"><label>B. Penutup</label><textarea rows="3" data-anc="bab5" oninput="setTabField(\'penutup\',this.value,\'bab5\')">' + escapeHtml(d.penutup) + '</textarea></div>' +
        buildLampiransEditorHtml(d, 'lamp');
}

// ==========================================================================
// 7. TAB 13: LAPORAN INDUK KETUA TIM MUTU (PERIODE SPESIFIK + TARIK 12 TIM)
// ==========================================================================

function pullAutoRtmRecords() {
    state.induk.rtmRecords = buildAutoRtmRecordsFromTabs();
    renderActiveTabEditor(); triggerPreviewRefresh('ind-rtm-lamp');
    showAiToast('Lampiran Hasil RTM I–IV berhasil ditarik otomatis dari 12 Tim Mutu.', 'success', 3000);
}
function addRtmItem(rIdx) { var rec = state.induk.rtmRecords && state.induk.rtmRecords[rIdx]; if (!rec) return; rec.items.push({ tim: '', agenda: '', hasil: '', rtl: '', pj: '', auditNext: 'Pantau Berkala' }); renderActiveTabEditor(); triggerPreviewRefresh('ind-rtm-' + rIdx); }
function removeRtmItem(rIdx, itIdx) { var rec = state.induk.rtmRecords && state.induk.rtmRecords[rIdx]; if (!rec) return; rec.items.splice(itIdx, 1); renderActiveTabEditor(); triggerPreviewRefresh('ind-rtm-' + rIdx); }
function updRtmMeta(rIdx, k, v) { var rec = state.induk.rtmRecords && state.induk.rtmRecords[rIdx]; if (rec) { rec[k] = v; schedulePreviewUpdate('ind-rtm-' + rIdx); } }
function updRtmItem(rIdx, itIdx, k, v) { var rec = state.induk.rtmRecords && state.induk.rtmRecords[rIdx]; if (rec && rec.items[itIdx]) { rec.items[itIdx][k] = v; schedulePreviewUpdate('ind-rtm-' + rIdx); } }

function buildIndukEditorHtml(t, pm) {
    var d = state.induk, o = d.opts || {}, inms = collectCumulativeInmRows(pm.key), pNarr = getIndukNarrForPeriod(pm.key);
    if (!Array.isArray(d.rtmRecords) || !d.rtmRecords.length) d.rtmRecords = buildAutoRtmRecordsFromTabs();

    var inmLiveHtml = '<div class="builder-item" style="background:#fffbeb;border-color:#fcd34d;" data-anc="ind-i2"><label class="section-label" style="color:#92400e;">Kumulatif Otomatis 6 [INM] — ' + escapeHtml(pm.short) + ' (PMK 30/2022)</label>' +
        inms.map(function (x) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.68rem;padding:2.5px 0;border-bottom:1px dashed #fde68a;"><span><strong>' + x.code + '</strong> (' + x.tim + '): ' + escapeHtml(x.nama.slice(0, 32)) + '</span><span class="status-chip ' + (x.status === 'Tercapai' ? 'is-final' : 'is-tunda') + '">' + fmtOptVal(x.activeVal) + x.unit + ' / &ge;' + formatNumberID(x.target) + x.unit + '</span></div>';
        }).join('') + '</div>';

    var imppMvHtml = (d.imppMonthly || []).map(function (r, i) {
        var tw = calcMonevTriwulan(r, pm.key), anc = 'ind-impp-mv-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '"><div class="builder-item-header"><span>[IMPP] <span class="status-chip is-final">' + pm.short + ': ' + fmtOptVal(tw.activeVal) + '%</span></span><button type="button" class="btn btn-xs btn-danger" onclick="removeIndukImppMv(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row-3" style="margin-bottom:4px;"><input style="grid-column:span 2;" type="text" data-anc="' + anc + '" value="' + escapeHtml(r.nama) + '" oninput="updIndukImppMvMeta(' + i + ',\'nama\',this.value)"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.target || 0) + '" onchange="updIndukImppMvMeta(' + i + ',\'target\',parseFloat(this.value)||0,true)"></div>' +
            '<div class="month-grid-12">' + MONTH_SHORT.map(function (lb, m) { var inPer = pm.months.indexOf(m) >= 0; return '<div style="' + (inPer ? '' : 'opacity:0.55;') + '"><label style="font-size:0.6rem;text-align:center;">' + lb + '</label><input type="number" step="any" data-anc="' + anc + '" value="' + escapeHtml(r.months[m]) + '" onchange="updIndukImppMvMonth(' + i + ',' + m + ',this.value)"></div>'; }).join('') + '</div></div>';
    }).join('');

    var rtmEditorHtml = '<div class="builder-item" style="background:#eff6ff;border-color:#93c5fd;" data-anc="ind-rtm-lamp">' +
        '<div class="section-head-inline"><label class="section-label" style="color:#1e3a8a;"><i class="fa-solid fa-gavel"></i> Lampiran Hasil RTM per Triwulan (Tarik 12 Tab)</label><div class="builder-actions">' +
            orientSelectHtml(d, 'rtm_lamp', 'landscape', 'ind-rtm-lamp', false) +
            '<button type="button" class="btn btn-xs btn-outline" onclick="pullAutoRtmRecords()">Tarik 12 Tab</button>' +
            '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'rtm_induk_ai\',\'rtm\')">AI RTM</button></div></div>' +
        '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox"' + (d.showRtmLampiran !== false ? ' checked' : '') + ' onchange="setTabField(\'showRtmLampiran\',this.checked,\'ind-rtm-lamp\',true)"><span>Tampilkan Lampiran Hasil RTM Lengkap sesuai Periode (' + escapeHtml(pm.short) + ')</span></label>' +
        (d.showRtmLampiran !== false ? d.rtmRecords.slice(0, pm.twCount).map(function (rec, rIdx) {
            return '<div class="builder-item-white" data-anc="ind-rtm-' + rIdx + '">' +
                '<div class="builder-item-header"><span>' + escapeHtml(rec.nomor) + ' (' + (rec.items || []).length + ' bahasan)</span><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addRtmItem(' + rIdx + ')"><i class="fa-solid fa-plus"></i> Bahasan</button></div>' +
                '<div class="form-row" style="margin-bottom:4px;"><input type="text" placeholder="Tanggal RTM" value="' + escapeHtml(rec.tanggal) + '" oninput="updRtmMeta(' + rIdx + ',\'tanggal\',this.value)"><input type="text" placeholder="Tempat" value="' + escapeHtml(rec.tempat) + '" oninput="updRtmMeta(' + rIdx + ',\'tempat\',this.value)"></div>' +
                '<textarea rows="2" style="margin-bottom:5px;" placeholder="Fokus RTM..." oninput="updRtmMeta(' + rIdx + ',\'fokus\',this.value)">' + escapeHtml(rec.fokus) + '</textarea>' +
                (rec.items || []).slice(0, 4).map(function (it, itIdx) {
                    return '<div style="border-top:1px dashed #cbd5e1;padding-top:4px;margin-top:4px;"><div class="builder-item-header" style="margin-bottom:2px;"><span>#' + (itIdx + 1) + ' ' + escapeHtml(it.tim || 'Tim') + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeRtmItem(' + rIdx + ',' + itIdx + ')"><i class="fa-solid fa-trash"></i></button></div>' +
                        '<input type="text" style="margin-bottom:3px;" placeholder="Agenda" value="' + escapeHtml(it.agenda) + '" oninput="updRtmItem(' + rIdx + ',' + itIdx + ',\'agenda\',this.value)">' +
                        '<input type="text" placeholder="Keputusan / RTL" value="' + escapeHtml(it.rtl) + '" oninput="updRtmItem(' + rIdx + ',' + itIdx + ',\'rtl\',this.value)"></div>';
                }).join('') +
                ((rec.items || []).length > 4 ? '<small class="help-text">+ ' + (rec.items.length - 4) + ' bahasan tim lainnya tampil penuh di pratinjau &amp; terbarui via "Tarik 12 Tab".</small>' : '') + '</div>';
        }).join('') : '') + '</div>';

    return '<div class="card"><div class="card-header"><i class="fa-solid fa-layer-group"></i> 13. Laporan Induk Ketua Tim Mutu (' + escapeHtml(pm.short) + ')</div><div class="card-body">' +
        '<div class="guide-card"><div><strong>Panduan Ketua Tim Mutu (' + escapeHtml(pm.short) + '):</strong> ' + escapeHtml(t.guide) + '</div>' +
            '<div style="margin-top:6px;"><button type="button" class="btn btn-xs btn-primary" style="width:100%;" onclick="onSyncIndukAll()"><i class="fa-solid fa-arrows-rotate"></i> Tarik &amp; Sinkronkan 12 Tim ke Laporan Induk (' + escapeHtml(pm.short) + (pm.prevLabel ? (' + ' + pm.prevLabel) : '') + ')</button></div></div>' +
        aiStageBoxHtml('induk_consolidate', 'induk', 'AI Konsolidasi 12 Tim, 6 INM, IMPP & RTM (' + pm.short + ')', 'Opsional: tuliskan arahan penekanan untuk RTM / Kepala Dinas...', false) +
        '<div class="form-group"><label>Judul Laporan Induk</label><textarea rows="2" data-anc="anchor-kop" oninput="setTabField(\'judul\',this.value,\'anchor-kop\')">' + escapeHtml(d.judul) + '</textarea></div>' +
        '<div class="form-group"><label>Subjudul</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.subjudul) + '" oninput="setTabField(\'subjudul\',this.value,\'anchor-kop\')"></div>' +
        '<div class="form-row"><div class="form-group"><label>Tanggal Laporan</label><input type="date" data-anc="anchor-ttd" value="' + escapeHtml(d.tanggal) + '" oninput="setTabField(\'tanggal\',this.value,\'anchor-ttd\')"></div><div class="form-group"><label>Penyusun</label><input type="text" data-anc="anchor-cover" value="' + escapeHtml(d.penyusun) + '" oninput="setTabField(\'penyusun\',this.value,\'anchor-cover\')"></div></div>' +
        '<div class="builder-item" style="background:#f0fdf4;border-color:#86efac;" data-anc="anchor-ringkasan"><div class="section-head-inline"><label class="section-label" style="color:#065f46;">Ringkasan Eksekutif (' + escapeHtml(pm.short) + ')</label><div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="setPeriodRingkasan(\'\',true)">Auto</button><button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'ringkasan\',\'exec\')">AI</button></div></div>' +
            '<textarea rows="2" data-anc="anchor-ringkasan" placeholder="Kosongkan untuk otomatis sesuai periode ' + escapeHtml(pm.short) + '..." oninput="setPeriodRingkasan(this.value,false)">' + escapeHtml(getPeriodRingkasan(d, pm.key)) + '</textarea></div>' +
        '<div class="checkbox-stack"><div class="form-row">' +
            '<label class="check-option"><input type="checkbox"' + (o.showCover ? ' checked' : '') + ' onchange="setTabField(\'opts.showCover\',this.checked,\'anchor-cover\',true)"><span>Cover (' + escapeHtml(pm.short) + ')</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showKop ? ' checked' : '') + ' onchange="setTabField(\'opts.showKop\',this.checked,\'anchor-kop\',true)"><span>Kop Surat</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showPengesahan ? ' checked' : '') + ' onchange="setTabField(\'opts.showPengesahan\',this.checked,\'anchor-pengesahan\',true)"><span>Pengesahan</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showDaftarIsi ? ' checked' : '') + ' onchange="setTabField(\'opts.showDaftarIsi\',this.checked,\'anchor-toc\',true)"><span>Daftar Isi</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showRingkasan !== false ? ' checked' : '') + ' onchange="setTabField(\'opts.showRingkasan\',this.checked,\'anchor-ringkasan\',true)"><span>Ringkasan Eksekutif</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdAkhir ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdAkhir\',this.checked,\'anchor-ttd\',true)"><span>TTD Akhir</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdDinkes ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdDinkes\',this.checked,\'anchor-ttd\',true)"><span>TTD Kadinkes</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showFooter ? ' checked' : '') + ' onchange="setTabField(\'opts.showFooter\',this.checked,\'\',true)"><span>Footer Halaman</span></label>' +
        '</div></div>' +

        babHeaderBarHtml(d, 'i1', 'Bab I. Status &amp; Capaian 12 Tim Mutu (Default Landscape)', 'landscape', 'ind-i1') +
        babHeaderBarHtml(d, 'i2', 'Bab II. Rekap Kumulatif 6 [INM] Nasional (' + escapeHtml(pm.short) + ')', 'landscape', 'ind-i2') + inmLiveHtml +
        babHeaderBarHtml(d, 'i3', 'Bab III. Penetapan &amp; Monev [IMPP] (Kesepakatan Tim)', 'landscape', 'ind-i3') +
        buildSchemaBucketEditorHtml(d, 'induk:imppSel', 'impp_sel', 'i3', '') +
        buildSchemaBucketEditorHtml(d, 'induk:imppProfil', 'profil_mutu', 'i3', '', 'Profil Indikator [IMPP] Terpilih') +
        '<div class="builder-item" data-anc="ind-impp-mv"><div class="section-head-inline"><label class="section-label">Capaian Bulanan &amp; TW [IMPP] (' + escapeHtml(pm.short) + ')</label><div class="builder-actions">' + subSecCtrlHtml(d, 'i_impp_mv', 'landscape', 'ind-impp-mv', 'i3') + '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addIndukImppMv()"><i class="fa-solid fa-plus"></i></button></div></div>' + imppMvHtml + '</div>' +
        babHeaderBarHtml(d, 'i4', 'Bab IV. Monitoring &amp; Evaluasi Terpisah 10 Kelompok Mutu', 'landscape', 'ind-i4') +
        babHeaderBarHtml(d, 'i5', 'Bab V. Analisis ILP, Rekomendasi RTM &amp; Penutup (' + escapeHtml(pm.short) + ')', 'portrait', 'ind-i5') +
        '<div class="form-group"><label>A. Analisis Lintas 5 Klaster ILP (' + escapeHtml(pm.short) + ')</label><textarea rows="3" data-anc="ind-i5" oninput="setIndukPeriodField(\'analisisIlp\',this.value,\'ind-i5\')">' + escapeHtml(pNarr.analisisIlp || '') + '</textarea></div>' +
        '<div class="form-group"><label>B. Evaluasi Periode (' + escapeHtml(pm.short) + ')</label><textarea rows="3" data-anc="ind-i5" oninput="setIndukPeriodField(\'evaluasiPeriode\',this.value,\'ind-i5\')">' + escapeHtml(pNarr.evaluasiPeriode || '') + '</textarea></div>' +
        '<div class="form-group"><label>C. Rekomendasi &amp; Tindak Lanjut RTM (' + escapeHtml(pm.short) + ')</label><textarea rows="3" data-anc="ind-i5" oninput="setIndukPeriodField(\'rekomendasiRtm\',this.value,\'ind-i5\')">' + escapeHtml(pNarr.rekomendasiRtm || '') + '</textarea></div>' +
        '<div class="form-group"><label>D. Penutup</label><textarea rows="2" data-anc="ind-i5" oninput="setTabField(\'penutup\',this.value,\'ind-i5\')">' + escapeHtml(d.penutup) + '</textarea></div>' +
        rtmEditorHtml + buildLampiransEditorHtml(d, 'ilamp') +
        '<button type="button" class="btn btn-success" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / Ekspor PDF (Laporan Induk — ' + escapeHtml(pm.short) + ')</button></div></div>';
}

// ==========================================================================
// 8. EDITOR MULTI-LAMPIRAN + TOMBOL SINKRON BAB II–IV & AI SESUAIKAN PER LAMPIRAN
// ==========================================================================

function resetTeamInstrLampirans() {
    var t = getTabDef(currentTabId);
    if (!confirm('Muat ulang seluruh Lampiran Instrumen Pengukuran Akreditasi baku untuk ' + t.short + ' dan sinkronkan dengan Bab II–IV?')) return;
    getActiveDocObj().lampirans = buildTeamInstrumentLampirans(currentTabId, state.cfg.tahun);
    syncLampiranFromBab1to4(currentTabId);
    renderActiveTabEditor(); triggerPreviewRefresh(currentTabId === 'induk' ? 'ilamp-0' : 'lamp-0');
}

function buildLampiransEditorHtml(docObj, anchorPfx) {
    var lamps = docObj.lampirans || [];
    var html = '<hr class="divider"><div class="section-head-inline"><label class="section-label"><i class="fa-solid fa-paperclip"></i> Lampiran Instrumen Pengukuran (' + lamps.length + ')</label>' +
        '<div class="builder-actions">' +
            '<button type="button" class="btn btn-xs btn-outline" onclick="onSyncLampiransFromBabs()" title="Tarik data aktual Bab II–IV ke dalam Lampiran">Tarik Bab II–IV</button>' +
            '<button type="button" class="btn btn-xs btn-ghost" onclick="resetTeamInstrLampirans()">Baku</button>' +
            '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addLampiranItem()"><i class="fa-solid fa-plus"></i></button>' +
        '</div></div>';

    lamps.forEach(function (lp, i) {
        var or = normalizeOrientation(lp.orientation || 'landscape'), anc = anchorPfx + '-' + i;
        html += '<div class="builder-item" data-anc="' + anc + '"><div class="builder-item-header"><span>LAMPIRAN ' + (lamps.length === 1 ? '' : getRoman(i)) + '</span><div class="builder-actions">' +
            '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'lampiran_sync:' + i + '\',\'lamp_' + i + '\')" title="AI menyesuaikan isi lampiran ini agar 100% sinkron dengan Bab II–IV & periode aktif"><i class="fa-solid fa-wand-magic-sparkles"></i> AI Sesuaikan</button>' +
            breakToggleHtml(docObj, anc, true, anc) +
            '<select class="orient-select' + (or === 'landscape' ? ' is-land' : '') + '" data-anc="' + anc + '" onchange="updLampField(' + i + ',\'orientation\',this.value,true)"><option value="portrait"' + (or === 'portrait' ? ' selected' : '') + '>Portrait</option><option value="landscape"' + (or === 'landscape' ? ' selected' : '') + '>Landscape</option></select>' +
            '<button type="button" class="btn btn-xs btn-danger" onclick="removeLampiranItem(' + i + ')"><i class="fa-solid fa-trash"></i></button></div></div>' +
            '<input type="text" style="margin-bottom:4px;" data-anc="' + anc + '" placeholder="Judul Lampiran" value="' + escapeHtml(lp.judul) + '" oninput="updLampField(' + i + ',\'judul\',this.value,false)">' +
            '<textarea rows="2" style="margin-bottom:4px;" data-anc="' + anc + '" placeholder="Pengantar..." oninput="updLampField(' + i + ',\'intro\',this.value,false)">' + escapeHtml(lp.intro) + '</textarea>';

        (lp.tables || []).forEach(function (tb, tIdx) {
            html += '<div class="tbl-builder-card"><div class="builder-item-header" style="margin-bottom:3px;"><span style="color:#0369a1;">Tabel #' + (tIdx + 1) + '</span><div class="builder-actions">' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addLampTblCol(' + i + ',' + tIdx + ')">+ Kol</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addLampTblRow(' + i + ',' + tIdx + ')">+ Brs</button>' +
                '<button type="button" class="btn btn-xs btn-danger" onclick="removeLampTbl(' + i + ',' + tIdx + ')"><i class="fa-solid fa-trash"></i></button></div></div>' +
                '<input type="text" value="' + escapeHtml(tb.judul || '') + '" placeholder="Judul tabel..." oninput="updLampTblTitle(' + i + ',' + tIdx + ',this.value)">' +
                '<div class="tbl-builder-scroll"><table class="tbl-editor-grid"><thead><tr>' +
                (tb.cols || []).map(function (c, cIdx) { return '<th><div class="tbl-col-head-wrap"><input type="text" value="' + escapeHtml(c) + '" oninput="updLampTblCol(' + i + ',' + tIdx + ',' + cIdx + ',this.value)"><button type="button" class="btn btn-xs btn-danger" onclick="removeLampTblCol(' + i + ',' + tIdx + ',' + cIdx + ')"><i class="fa-solid fa-xmark"></i></button></div></th>'; }).join('') +
                '<th>Aksi</th></tr></thead><tbody>' +
                (tb.rows || []).map(function (rw, rIdx) { return '<tr>' + (tb.cols || []).map(function (_, cIdx) { return '<td><input type="text" value="' + escapeHtml(rw[cIdx] || '') + '" oninput="updLampTblCell(' + i + ',' + tIdx + ',' + rIdx + ',' + cIdx + ',this.value)"></td>'; }).join('') + '<td style="text-align:center;"><button type="button" class="btn btn-xs btn-danger" onclick="removeLampTblRow(' + i + ',' + tIdx + ',' + rIdx + ')"><i class="fa-solid fa-trash"></i></button></td></tr>'; }).join('') +
                '</tbody></table></div></div>';
        });

        html += '<button type="button" class="btn btn-xs btn-outline" style="width:100%;margin-top:4px;" onclick="addLampTbl(' + i + ')"><i class="fa-solid fa-table"></i> + Tambah Tabel Instrumen</button>' +
            '<textarea rows="2" style="margin-top:4px;" data-anc="' + anc + '" placeholder="Rumus / catatan penutup (menyatu dengan tabel)..." oninput="updLampField(' + i + ',\'outro\',this.value,false)">' + escapeHtml(lp.outro) + '</textarea></div>';
    });
    return html;
}

// AKSI AUDIT INTERNAL & CRUD BULANAN/EVALUASI/LAMPIRAN
function pullAutoAuditPlan() {
    var d = state.tabs.audit, pm = getPeriodMeta(); if (!d) return;
    d.specs.aud_rnc = buildAutoAuditPlanFromTabs(pm.key);
    syncLampiranFromBab1to4('audit');
    renderActiveTabEditor(); triggerPreviewRefresh('sec-aud_rnc');
    showAiToast('Berhasil menarik ' + d.specs.aud_rnc.length + ' objek audit SOP dari 12 Tim sesuai ' + pm.short + ' & menyinkronkan Lampiran.', 'success', 3200);
}
function pullAuditTemuanFromTilik() {
    var d = state.tabs.audit; if (!d) return;
    var bad = (d.specs.aud_til || []).filter(function (x) { return x.st === 'Tidak Sesuai'; });
    if (!bad.length) { alert('Tidak ada butir Daftar Tilik berstatus "Tidak Sesuai".'); return; }
    d.specs.aud_tem = bad.map(function (x) {
        return { id: nextUid('am'), unit: (x.unit || '-') + ' (' + (x.sop || 'SOP') + ')', tem: (x.krt || '') + ' — Fakta: ' + (x.fkt || '') + ' (' + (x.patuh || '-') + ')', kat: 'Mayor', akr: 'Prosedur SOP belum dilaksanakan konsisten', rek: 'Supervisi kepatuhan SOP & perbaikan alur kerja', rtl: 'Perbaikan & audit ulang <= 30 hari', pj: x.unit || 'PJ Unit', ver: 'Open (Proses)' };
    });
    renderActiveTabEditor(); triggerPreviewRefresh('sec-aud_tem');
}
function pullAuditRtmFromTemuan() {
    var d = state.tabs.audit; if (!d || !(d.specs.aud_tem || []).length) { alert('Temuan Audit masih kosong.'); return; }
    var openCnt = d.specs.aud_tem.filter(function (x) { return /open/i.test(x.ver || ''); }).length;
    d.specs.aud_rtm.push({ id: nextUid('rm'), ag: 'Tindak Lanjut ' + d.specs.aud_tem.length + ' Temuan Audit SOP (' + openCnt + ' Open)', anl: d.specs.aud_tem.map(function (x, i) { return (i + 1) + '. [' + x.kat + '] ' + x.unit + ': ' + x.tem; }).join('\n').slice(0, 320), kep: 'Wajibkan penutupan seluruh LKS <= 30 hari & verifikasi kepatuhan SOP', pj: 'Ketua Tim Mutu & PJ Auditee', tgt: '30 Hari Kerja', st: 'Proses' });
    renderActiveTabEditor(); triggerPreviewRefresh('sec-aud_rtm');
}
function addMonevRow() { var d = state.tabs[currentTabId], defC = (currentTabId.indexOf('klaster') === 0 || currentTabId === 'lintas') ? 'IMPEL' : 'TEKNIS'; d.monthlyRows.push({ id: nextUid('mv'), cat: defC, nama: '', target: 100, unit: '%', months: new Array(12).fill('') }); renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + (d.monthlyRows.length - 1)); }
function removeMonevRow(i) { state.tabs[currentTabId].monthlyRows.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('monev-monthly'); }
function updMonevRowMeta(i, k, v, re) { state.tabs[currentTabId].monthlyRows[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + i); } else schedulePreviewUpdate('monev-row-' + i); }
function updMonevMonth(ri, mi, v) { state.tabs[currentTabId].monthlyRows[ri].months[mi] = v === '' ? '' : (parseFloat(v) || 0); syncRutinFromBab2AndMonthly(currentTabId); renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + ri); }
function updTwEval(i, k, v, re) { state.tabs[currentTabId].triwulanEval[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('monev-tw-' + i); } else schedulePreviewUpdate('monev-tw-' + i); }
function addPdsaRow() { var d = state.tabs[currentTabId], pm = getPeriodMeta(); d.pdsaRows.push({ id: nextUid('pd'), periode: pm.short, indikator: '', capaianVsTarget: '', penyebab: '', rtl: '', pj: d.pj, evaluasi: '', status: 'Proses' }); renderActiveTabEditor(); triggerPreviewRefresh('pdsa-row-' + (d.pdsaRows.length - 1)); }
function removePdsaRow(i) { state.tabs[currentTabId].pdsaRows.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('pdsa-sec'); }
function updPdsaRow(i, k, v, re) { state.tabs[currentTabId].pdsaRows[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('pdsa-row-' + i); } else schedulePreviewUpdate('pdsa-row-' + i); }
function addIndukImppMv() { state.induk.imppMonthly.push({ id: nextUid('mv'), cat: 'IMPP', nama: '[IMPP] ', target: 95, unit: '%', months: new Array(12).fill('') }); renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv'); }
function removeIndukImppMv(i) { state.induk.imppMonthly.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv'); }
function updIndukImppMvMeta(i, k, v, re) { state.induk.imppMonthly[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv-' + i); } else schedulePreviewUpdate('ind-impp-mv-' + i); }
function updIndukImppMvMonth(ri, mi, v) { state.induk.imppMonthly[ri].months[mi] = v === '' ? '' : (parseFloat(v) || 0); renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv-' + ri); }
function addLampiranItem() { var o = getActiveDocObj(); if (!o.lampirans) o.lampirans = []; o.lampirans.push({ judul: 'LAMPIRAN ' + (o.lampirans.length + 1), intro: '', outro: '', orientation: 'landscape', tables: [] }); renderActiveTabEditor(); triggerPreviewRefresh((currentTabId === 'induk' ? 'ilamp-' : 'lamp-') + (o.lampirans.length - 1)); }
function removeLampiranItem(i) { getActiveDocObj().lampirans.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh(); }
function updLampField(i, k, v, re) { var anc = (currentTabId === 'induk' ? 'ilamp-' : 'lamp-') + i; getActiveDocObj().lampirans[i][k] = k === 'orientation' ? normalizeOrientation(v) : v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh(anc); } else schedulePreviewUpdate(anc); }
function addLampTbl(li) { var lp = getActiveDocObj().lampirans[li]; if (!lp.tables) lp.tables = []; lp.tables.push({ judul: '', cols: ['No', 'Uraian', 'Hasil', 'Ket'], rows: [['1', '', '', '']] }); renderActiveTabEditor(); triggerPreviewRefresh(); }
function removeLampTbl(li, ti) { getActiveDocObj().lampirans[li].tables.splice(ti, 1); renderActiveTabEditor(); triggerPreviewRefresh(); }
function updLampTblTitle(li, ti, v) { getActiveDocObj().lampirans[li].tables[ti].judul = v; schedulePreviewUpdate(); }
function addLampTblCol(li, ti) { var tb = getActiveDocObj().lampirans[li].tables[ti]; tb.cols.push('Kol ' + (tb.cols.length + 1)); tb.rows.forEach(function (r) { r.push(''); }); renderActiveTabEditor(); triggerPreviewRefresh(); }
function removeLampTblCol(li, ti, ci) { var tb = getActiveDocObj().lampirans[li].tables[ti]; if (tb.cols.length <= 1) return; tb.cols.splice(ci, 1); tb.rows.forEach(function (r) { r.splice(ci, 1); }); renderActiveTabEditor(); triggerPreviewRefresh(); }
function updLampTblCol(li, ti, ci, v) { getActiveDocObj().lampirans[li].tables[ti].cols[ci] = v; schedulePreviewUpdate(); }
function addLampTblRow(li, ti) { var tb = getActiveDocObj().lampirans[li].tables[ti]; tb.rows.push(tb.cols.map(function (_, i) { return i === 0 ? String(tb.rows.length + 1) : ''; })); renderActiveTabEditor(); triggerPreviewRefresh(); }
function removeLampTblRow(li, ti, ri) { getActiveDocObj().lampirans[li].tables[ti].rows.splice(ri, 1); renderActiveTabEditor(); triggerPreviewRefresh(); }
function updLampTblCell(li, ti, ri, ci, v) { getActiveDocObj().lampirans[li].tables[ti].rows[ri][ci] = v; schedulePreviewUpdate(); }
