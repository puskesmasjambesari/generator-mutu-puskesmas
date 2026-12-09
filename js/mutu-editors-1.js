// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 4/9 JS: js/mutu-editors-1.js
// Berisi: Navbar, Tab Bar 13 Tim, Toolbar Zoom, Sidebar Master, Kontrol
//         Orientasi & Tombol Sambung/Hal. Baru, Builder Skema Mandatori &
//         Rutin, Editor Sub-Tab I (Umum/Bab I) & Sub-Tab II (2 Sumber & USGF)
// ==========================================================================

var _previewDebounceTimer = null;

function triggerPreviewRefresh(anchorId) {
    if (anchorId) lastFocusAnchor = anchorId;
    renderTabBar();
    updatePipelineStatus();
    if (typeof updatePreview === 'function') {
        updatePreview(anchorId || lastFocusAnchor);
    }
}

function schedulePreviewUpdate(anchorId) {
    if (anchorId) lastFocusAnchor = anchorId;
    if (_previewDebounceTimer) clearTimeout(_previewDebounceTimer);
    _previewDebounceTimer = setTimeout(function () {
        renderTabBar();
        updatePipelineStatus();
        if (typeof updatePreview === 'function') {
            updatePreview(anchorId || lastFocusAnchor);
        }
    }, 170);
}

function toggleCardBody(bodyId, headerEl) {
    var body = $(bodyId);
    if (!body) return;
    var isHidden = (body.style.display === 'none');
    body.style.display = isHidden ? 'block' : 'none';
    if (headerEl) headerEl.classList.toggle('is-collapsed', !isHidden);
}

// ==========================================================================
// 1. NAVBAR ATAS, TAB BAR 13 TIM MUTU & TOOLBAR PREVIEW
// ==========================================================================

function renderNavbar() {
    var nav = $('appNavbar');
    if (!nav) return;

    var paperBtns = ['a4', 'f4'].map(function (sz) {
        return '<button type="button" class="paper-btn' + (currentPaperSize === sz ? ' active' : '') + '" onclick="setPaperSize(\'' + sz + '\')">' + sz.toUpperCase() + '</button>';
    }).join('');

    var fontOpts = ['arial', 'calibri', 'times'].map(function (f) {
        return '<option value="' + f + '"' + (currentFontFamily === f ? ' selected' : '') + '>' + FONT_FAMILIES[f].label + '</option>';
    }).join('');

    var sizeBtns = [10, 11, 12].map(function (pt) {
        return '<button type="button" class="font-btn' + (currentFontSize === pt ? ' active' : '') + '" onclick="setFontSize(' + pt + ')">' + pt + '</button>';
    }).join('');

    var spaceBtns = ['1', '1.15', '1.5'].map(function (sp) {
        return '<button type="button" class="font-btn' + (currentLineSpacing === sp ? ' active' : '') + '" onclick="setLineSpacing(\'' + sp + '\')">' + LINE_SPACINGS[sp].label + '</button>';
    }).join('');

    nav.innerHTML =
        '<div class="brand">' +
            '<i class="fa-solid fa-shield-heart"></i>' +
            '<div>' +
                '<span class="brand-title">Generator Mutu Puskesmas Pro v3.0 by Anwar Hidayat</span>' +
                '<span class="brand-sub">13 Tab Terpadu: 5 Tim Klaster ILP &bull; PPI &bull; KP &bull; MFK &bull; K3 &bull; ManRisk &bull; SKM &bull; Audit SOP &bull; Induk (IMPP &amp; 6 INM)</span>' +
            '</div>' +
        '</div>' +
        '<div class="navbar-controls">' +
            '<div class="paper-switcher" title="Ukuran Kertas"><span class="switcher-label"><i class="fa-solid fa-file-lines"></i></span>' + paperBtns + '</div>' +
            '<div class="paper-switcher" title="Jenis & Ukuran Huruf"><select class="nav-font-select" onchange="setFontFamily(this.value)">' + fontOpts + '</select>' + sizeBtns + '</div>' +
            '<div class="paper-switcher" title="Spasi Baris"><span class="switcher-label"><i class="fa-solid fa-arrows-up-down"></i></span>' + spaceBtns + '</div>' +
            '<div class="nav-file-actions">' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'tab\')" title="Simpan CSV khusus Tab aktif"><i class="fa-solid fa-file-csv"></i> CSV Tab</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'induk_only\')" title="Simpan CSV khusus Laporan Induk"><i class="fa-solid fa-file-lines"></i> CSV Induk</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'all\')" title="Simpan CSV Keseluruhan (13 Tab)"><i class="fa-solid fa-floppy-disk"></i> CSV Semua</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="$(\'inpUploadCSV\').click()" title="Upload / Gabungkan CSV (Smart-Merge)"><i class="fa-solid fa-upload"></i> Upload</button>' +
                '<button type="button" class="btn btn-success btn-nav-print" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / PDF</button>' +
            '</div>' +
        '</div>';
}

function renderTabBar() {
    var bar = $('appTabBar');
    if (!bar) return;
    bar.innerHTML = MUTU_TABS.map(function (t) {
        var dot = t.isInduk ? '' : '<span class="tab-dot' + (isTabFilled(t.id) ? ' is-filled' : '') + '"></span>';
        var inmTag = (t.inmCodes && t.inmCodes.length) ? ' <span class="inm-pill">' + t.inmCodes.length + ' INM</span>' : '';
        return '<button type="button" class="mod-tab' + (currentTabId === t.id ? ' active' : '') + (t.isInduk ? ' is-induk' : '') + '" onclick="switchTab(\'' + t.id + '\')" title="' + escapeHtml(t.nama) + '">' +
            '<span class="step-pill">' + t.no + '</span>' + escapeHtml(t.short) + inmTag + dot +
        '</button>';
    }).join('');
}

function renderPreviewToolbar() {
    var tb = $('previewToolbar');
    if (!tb) return;
    var zOpts = [['fit', 'Fit Lebar'], ['0.75', '75%'], ['0.85', '85%'], ['1', '100%']];
    var zHtml = zOpts.map(function (z) {
        return '<button type="button" class="font-btn zoom-btn' + (String(currentPreviewZoom) === z[0] ? ' active' : '') + '" data-zoom="' + z[0] + '" onclick="setPreviewZoom(\'' + z[0] + '\')">' + z[1] + '</button>';
    }).join('');
    tb.innerHTML =
        '<div class="preview-toolbar-left">' +
            '<span class="badge" id="pageSummaryBadge"><i class="fa-solid fa-layer-group"></i> 1 Hal.</span>' +
            '<span class="preview-focus-hint" id="previewFocusHint"><i class="fa-solid fa-crosshairs"></i> Sorot otomatis ke bagian yang diubah / dipilih</span>' +
        '</div>' +
        '<div class="preview-toolbar-right">' +
            '<div class="paper-switcher"><span class="switcher-label"><i class="fa-solid fa-magnifying-glass"></i> Zoom:</span>' + zHtml + '</div>' +
        '</div>';
}

function switchTab(tabId) {
    currentTabId = tabId;
    currentSubtabId = 'umum';
    lastFocusAnchor = '';
    renderTabBar();
    renderActiveTabEditor();
    updatePipelineStatus();
    var pArea = $('previewAreaContainer');
    if (pArea) { pArea.scrollTop = 0; pArea.scrollLeft = 0; }
    triggerPreviewRefresh('anchor-kop');
}

function switchSubtab(subId) {
    currentSubtabId = subId;
    renderActiveTabEditor();
    var map = { umum: 'bab1', instrumen: 'bab2', analisis: 'bab3', monev: 'bab5', evaluasi: 'bab7' };
    if (map[subId] && typeof focusPreviewAnchor === 'function') {
        focusPreviewAnchor(map[subId], true);
    }
}

// ==========================================================================
// 2. SIDEBAR MASTER (KOLABORASI CSV 3 JENIS, PIPELINE 13 TIM & IDENTITAS)
//    Catatan: Kartu URL & Token AI Worker sengaja tidak ditampilkan di layar.
// ==========================================================================

function setCfgField(key, val, anchorId) {
    state.cfg[key] = val;
    schedulePreviewUpdate(anchorId || 'anchor-kop');
}

function onPimpinanPresetChange(val) {
    if (val === '__custom__') {
        var inp = $('cfgPimpinanJabatan');
        if (inp) { inp.focus(); inp.select(); }
        return;
    }
    state.cfg.pimpinanJabatan = val;
    var inp2 = $('cfgPimpinanJabatan');
    if (inp2) inp2.value = val;
    schedulePreviewUpdate('anchor-ttd');
}

function onPimpinanManualInput(val) {
    state.cfg.pimpinanJabatan = val;
    var sel = $('cfgPimpinanJabatanPreset');
    if (sel) sel.value = PIMPINAN_JABATAN_PRESETS.indexOf(val.trim()) >= 0 ? val.trim() : '__custom__';
    schedulePreviewUpdate('anchor-ttd');
}

function onClearActiveTabText() {
    var t = getTabDef(currentTabId);
    if (!confirm('Hapus semua tulisan pada Tab "' + t.short + '"?\n(Kerangka tabel, judul Bab & template diagram tetap dipertahankan)')) return;
    clearTabTextPreserveStructure(currentTabId);
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-kop');
    showAiToast('Tulisan Tab ' + t.short + ' dikosongkan; tabel & diagram tetap tampil.', 'success', 2800);
}

function onClearAllTabsText() {
    if (!confirm('Hapus semua tulisan di SELURUH 13 Tab?\n(Kerangka tabel, judul Bab & template diagram tetap dipertahankan)')) return;
    clearAllTextPreserveStructure();
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-kop');
    showAiToast('Semua tulisan 13 Tab dikosongkan; tabel & diagram tetap tampil.', 'success', 3200);
}

function onReloadFullPresets() {
    if (!confirm('Muat ulang Preset Lengkap untuk seluruh 13 Tab Mutu sesuai regulasi?')) return;
    loadFullMutuPresets();
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-kop');
    showAiToast('Preset lengkap 13 Tab Mutu berhasil dimuat ulang.', 'success', 2800);
}

function updatePipelineStatus() {
    var box = $('pipelineStatusBox');
    if (!box) return;
    box.innerHTML = MUTU_TABS.map(function (t) {
        var st = t.isInduk ? 'IMPP+6INM' : (isTabFilled(t.id) ? ((state.tabs[t.id].standarBaru.rows || []).length + ' SDCA') : 'Kosong');
        return '<div class="pipeline-item' + (currentTabId === t.id ? ' is-active' : '') + '" onclick="switchTab(\'' + t.id + '\')" title="' + escapeHtml(t.nama) + '">' +
            '<span class="pipe-lbl">' + t.no + '. ' + escapeHtml(t.short) + '</span>' +
            '<strong>' + escapeHtml(st) + '</strong>' +
        '</div>';
    }).join('');
}

function renderSidebar() {
    var side = $('appSidebar');
    if (!side) return;
    var c = state.cfg;
    var pPreset = PIMPINAN_JABATAN_PRESETS.indexOf((c.pimpinanJabatan || '').trim()) >= 0 ? c.pimpinanJabatan.trim() : '__custom__';
    var pOpts = PIMPINAN_JABATAN_PRESETS.map(function (p) {
        return '<option value="' + escapeHtml(p) + '"' + (pPreset === p ? ' selected' : '') + '>' + escapeHtml(p) + '</option>';
    }).join('') + '<option value="__custom__"' + (pPreset === '__custom__' ? ' selected' : '') + '>Lainnya (Ketik Kustom)...</option>';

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
                '<small class="help-text" style="margin-bottom:6px;">Masing-masing Tim simpan <strong>CSV Tab</strong> &rarr; Ketua Tim Mutu gabungkan via <strong>Upload (Smart-Merge)</strong> ke Laporan Induk.</small>' +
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
                '<div class="form-group"><label>Logo Daerah / Instansi (Opsional Ganti)</label><input type="file" accept="image/*" data-anc="anchor-kop" onchange="handleLogoUpload(event)"><small class="help-text">Default otomatis memakai <code>Lambang_Bondowoso.jpg</code>.</small></div>' +
                '<div class="form-group"><label>Pemerintah Daerah / Induk</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.pemda) + '" oninput="setCfgField(\'pemda\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Dinas / Pembina</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.dinas) + '" oninput="setCfgField(\'dinas\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Nama Puskesmas / Instansi</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.puskesmas) + '" oninput="setCfgField(\'puskesmas\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Alamat Kop Surat (Baris 1)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.alamat1) + '" oninput="setCfgField(\'alamat1\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Kontak Kop Surat (Baris 2)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.alamat2) + '" oninput="setCfgField(\'alamat2\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-row-3">' +
                    '<div class="form-group"><label>Kota</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.kota) + '" oninput="setCfgField(\'kota\',this.value,\'anchor-ttd\')"></div>' +
                    '<div class="form-group"><label>Tahun (N)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.tahun) + '" oninput="setCfgField(\'tahun\',this.value,\'anchor-kop\')"></div>' +
                    '<div class="form-group"><label>Thn Data (N-1)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.tahunData) + '" oninput="setCfgField(\'tahunData\',this.value,\'anchor-kop\')"></div>' +
                '</div>' +
                '<hr class="divider">' +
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
                    '<div class="form-group" style="margin-bottom:0;"><label>Nama Kepala Dinas (Opsional)</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.kaDinkes) + '" placeholder="Kosongkan untuk titik-titik" oninput="setCfgField(\'kaDinkes\',this.value,\'anchor-ttd\')"></div>' +
                    '<div class="form-group" style="margin-bottom:0;"><label>NIP Kepala Dinas</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.nipKaDinkes) + '" placeholder="Kosongkan untuk titik-titik" oninput="setCfgField(\'nipKaDinkes\',this.value,\'anchor-ttd\')"></div>' +
                '</div>' +
            '</div>' +
        '</div>' +

        '<div id="activeTabEditorWrap"></div>';

    updatePipelineStatus();
    renderActiveTabEditor();
}

// ==========================================================================
// 3. HELPER FORM, ORIENTASI PORTRAIT/LANDSCAPE & TOMBOL SAMBUNG/HAL. BARU
// ==========================================================================

function setTabField(path, val, anchorId, rerender) {
    var obj = getActiveDocObj();
    if (!obj) return;
    var ks = path.split('.'), ref = obj;
    while (ks.length > 1) {
        var k = ks.shift();
        if (!ref[k]) ref[k] = {};
        ref = ref[k];
    }
    ref[ks[0]] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anchorId); }
    else schedulePreviewUpdate(anchorId);
}

function setTabOrient(key, val, anchorId) {
    var obj = getActiveDocObj();
    if (!obj) return;
    if (!obj.orientasi) obj.orientasi = {};
    obj.orientasi[key] = normalizeOrientation(val);
    renderActiveTabEditor();
    triggerPreviewRefresh(anchorId || key);
}

function toggleSectionJoin(key, anchorId) {
    var obj = getActiveDocObj();
    if (!obj) return;
    if (!obj.joins) obj.joins = {};
    obj.joins[key] = !obj.joins[key];
    renderActiveTabEditor();
    triggerPreviewRefresh(anchorId || key);
}

function joinToggleHtml(docObj, key, anchorId) {
    var joined = isSectionJoined(docObj, key);
    var anc = anchorId || key;
    return '<button type="button" class="join-btn' + (joined ? ' is-joined' : '') + '" data-anc="' + escapeHtml(anc) + '" title="' + (joined ? 'Sedang menyambung dengan bagian sebelumnya (klik untuk pisah halaman)' : 'Sedang terpisah halaman baru (klik untuk menyambung dengan bagian sebelumnya)') + '" onclick="toggleSectionJoin(\'' + escapeHtml(key) + '\',\'' + escapeHtml(anc) + '\')">' +
        '<i class="fa-solid ' + (joined ? 'fa-link' : 'fa-file-circle-plus') + '"></i> ' + (joined ? 'Sambung' : 'Hal. Baru') +
    '</button>';
}

function orientSelectHtml(docObj, key, fallback, anchorId, isSub, babKey) {
    var cur = isSub ? getSubOrient(docObj, key, babKey, fallback) : getSectionOrient(docObj, key, fallback);
    var anc = anchorId || key;
    return '<select class="orient-select' + (cur === 'landscape' ? ' is-land' : '') + '" data-anc="' + escapeHtml(anc) + '" title="Orientasi Halaman (Portrait / Landscape)" onchange="setTabOrient(\'' + escapeHtml(key) + '\',this.value,\'' + escapeHtml(anc) + '\')">' +
        '<option value="portrait"' + (cur === 'portrait' ? ' selected' : '') + '>Portrait</option>' +
        '<option value="landscape"' + (cur === 'landscape' ? ' selected' : '') + '>Landscape</option>' +
    '</select>';
}

function secControlsHtml(docObj, key, fallback, anchorId, isSub, babKey) {
    return joinToggleHtml(docObj, key, anchorId) + orientSelectHtml(docObj, key, fallback, anchorId, isSub, babKey);
}

function babHeaderBarHtml(docObj, key, title, fallback, anchorId, hideJoin) {
    var ctrls = (hideJoin ? '' : joinToggleHtml(docObj, key, anchorId)) + orientSelectHtml(docObj, key, fallback || 'portrait', anchorId || key, false);
    return '<div class="section-head-inline" style="margin:6px 0;padding:4px 7px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;" data-anc="' + escapeHtml(anchorId || key) + '">' +
        '<label class="section-label" style="color:#1e3a8a;">' + title + '</label>' +
        '<div class="builder-actions">' + ctrls + '</div>' +
    '</div>';
}

function aiStageBoxHtml(task, boxId, title, placeholder, allowFile) {
    var fileHtml = allowFile
        ? '<div class="form-group" style="margin-bottom:5px;">' +
              '<label style="font-size:0.68rem;">Unggah File Pendukung (.xlsx, .pdf, .csv, .txt, Gambar — Maks 4 MB/file)</label>' +
              '<div class="file-upload-row">' +
                  '<input type="file" id="aiFile_' + boxId + '" accept=".xlsx,.xls,.pdf,.txt,.csv,image/*" multiple onchange="validateAiFileInput(\'aiFile_' + boxId + '\',\'aiInfo_' + boxId + '\')">' +
                  '<button type="button" class="btn btn-xs btn-danger btn-file-reset" onclick="resetAiFileInput(\'aiFile_' + boxId + '\',\'aiInfo_' + boxId + '\')"><i class="fa-solid fa-xmark"></i> Reset</button>' +
              '</div><div id="aiInfo_' + boxId + '" class="file-info-text"></div>' +
          '</div>'
        : '';
    return '<div class="ai-assist-box">' +
        '<div class="ai-assist-head"><span><i class="fa-solid fa-wand-magic-sparkles"></i> ' + escapeHtml(title) + '</span></div>' +
        '<div class="form-group" style="margin-bottom:5px;"><textarea id="aiNarasi_' + boxId + '" rows="2" placeholder="' + escapeHtml(placeholder) + '"></textarea></div>' +
        fileHtml +
        '<button type="button" class="btn btn-xs btn-ai" style="width:100%;" onclick="runAiStageTask(\'' + escapeHtml(task) + '\',\'' + escapeHtml(boxId) + '\')">' +
            '<i class="fa-solid fa-sparkles"></i> Generate dengan AI Gemini' +
        '</button>' +
    '</div>';
}

// ==========================================================================
// 4. BUILDER SKEMA UNIVERSAL (MANDATORI, RUTIN, PROFIL MUTU & IMPP INDUK)
// ==========================================================================

function _resolveBucketInfo(docObj, bucket, secKey) {
    if (bucket === 'specs') {
        if (!docObj.specs) docObj.specs = {};
        if (!Array.isArray(docObj.specs[secKey])) docObj.specs[secKey] = [];
        return { arr: docObj.specs[secKey], key: 'sec_' + secKey, anc: 'sec-' + secKey, aiTask: 'spec:' + secKey };
    }
    if (bucket === 'rutin') {
        if (!docObj.rutin) docObj.rutin = {};
        if (!Array.isArray(docObj.rutin[secKey])) docObj.rutin[secKey] = [];
        return { arr: docObj.rutin[secKey], key: 'rutin_' + secKey, anc: 'rutin-' + secKey, aiTask: 'rutin:' + secKey };
    }
    if (bucket === 'profilIndikator') {
        if (!Array.isArray(docObj.profilIndikator)) docObj.profilIndikator = [];
        return { arr: docObj.profilIndikator, key: 'profil_mutu', anc: 'profil-mutu', aiTask: 'profil_mutu' };
    }
    if (bucket === 'induk:imppSel') {
        if (!Array.isArray(state.induk.imppSel)) state.induk.imppSel = [];
        return { arr: state.induk.imppSel, key: 'i_impp_sel', anc: 'ind-impp-sel', aiTask: 'induk_impp_sel' };
    }
    if (bucket === 'induk:imppProfil') {
        if (!Array.isArray(state.induk.imppProfil)) state.induk.imppProfil = [];
        return { arr: state.induk.imppProfil, key: 'i_impp_prof', anc: 'ind-impp-prof', aiTask: 'induk_impp_prof' };
    }
    return { arr: [], key: secKey, anc: secKey, aiTask: '' };
}

function buildSchemaBucketEditorHtml(docObj, bucket, secKey, babKey, extraBtnsHtml, customTitle) {
    var sc = SPEC_SCHEMAS[secKey];
    if (!sc) return '';
    var info = _resolveBucketInfo(docObj, bucket, secKey);
    var rows = info.arr;
    applySpecSchemaCalc(secKey, rows);

    var html = '<div class="builder-item" data-anc="' + info.anc + '">' +
        '<div class="section-head-inline">' +
            '<label class="section-label"><i class="fa-solid fa-table-list"></i> ' + escapeHtml(customTitle || sc.title) + ' (' + rows.length + ')</label>' +
            '<div class="builder-actions">' +
                secControlsHtml(docObj, info.key, sc.orient, info.anc, true, babKey) +
                (extraBtnsHtml || '') +
                (info.aiTask ? '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'' + escapeHtml(info.aiTask) + '\',\'' + escapeHtml(info.key) + '\')"><i class="fa-solid fa-wand-magic-sparkles"></i> AI</button>' : '') +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\')"><i class="fa-solid fa-plus"></i></button>' +
            '</div>' +
        '</div>';

    if (!rows.length) {
        return html + '<small class="help-text" style="font-style:italic;">Belum ada baris. Klik + atau tombol AI.</small></div>';
    }

    rows.forEach(function (r, idx) {
        var rAnc = info.anc + '-' + idx;
        html += '<div class="builder-item-white" data-anc="' + rAnc + '">' +
            '<div class="builder-item-header"><span>Baris #' + (idx + 1) + '</span><div class="builder-actions">';
        if (idx > 0) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ',-1)"><i class="fa-solid fa-arrow-up"></i></button>';
        if (idx < rows.length - 1) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ',1)"><i class="fa-solid fa-arrow-down"></i></button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeBucketRow(\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ')"><i class="fa-solid fa-trash"></i></button></div></div>';

        var numGroup = [];
        function flushNums() {
            if (!numGroup.length) return;
            html += '<div class="' + (numGroup.length >= 4 ? 'score-grid-4' : (numGroup.length === 3 ? 'form-row-3' : 'form-row')) + '" style="margin-bottom:4px;">' + numGroup.join('') + '</div>';
            numGroup = [];
        }

        sc.fields.forEach(function (f) {
            var val = (r[f.k] !== undefined && r[f.k] !== null) ? r[f.k] : '';
            var evArgs = '\'' + escapeHtml(bucket) + '\',\'' + escapeHtml(secKey) + '\',' + idx + ',\'' + escapeHtml(f.k) + '\'';
            if (f.t === 'num') {
                numGroup.push('<div class="score-box"><label>' + escapeHtml(f.l) + '</label>' +
                    '<input type="number" step="any"' + (f.min !== undefined ? ' min="' + f.min + '"' : '') + (f.max !== undefined ? ' max="' + f.max + '"' : '') +
                    ' data-anc="' + rAnc + '" value="' + escapeHtml(val) + '" onchange="updateBucketField(' + evArgs + ',this.value,true)"></div>');
                return;
            }
            flushNums();
            if (f.t === 'chk') {
                html += '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox" data-anc="' + rAnc + '"' + (val ? ' checked' : '') + ' onchange="updateBucketField(' + evArgs + ',this.checked,true)"><span>' + escapeHtml(f.l) + '</span></label>';
            } else if (f.t === 'ro') {
                html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><input type="text" readonly class="money-display" data-anc="' + rAnc + '" value="' + escapeHtml(val) + '"></div>';
            } else if (f.t === 'sel') {
                var opts = (f.opts || []).map(function (o) { return '<option value="' + escapeHtml(o) + '"' + (val === o ? ' selected' : '') + '>' + escapeHtml(o) + '</option>'; }).join('');
                html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><select data-anc="' + rAnc + '" onchange="updateBucketField(' + evArgs + ',this.value,true)">' + opts + '</select></div>';
            } else if (f.t === 'ta') {
                html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><textarea rows="2" data-anc="' + rAnc + '" oninput="updateBucketField(' + evArgs + ',this.value,false)">' + escapeHtml(val) + '</textarea></div>';
            } else {
                html += '<div class="form-group" style="margin-bottom:4px;"><label>' + escapeHtml(f.l) + '</label><input type="text" data-anc="' + rAnc + '" value="' + escapeHtml(val) + '" oninput="updateBucketField(' + evArgs + ',this.value,false)"></div>';
            }
        });
        flushNums();
        html += '</div>';
    });
    return html + '</div>';
}

function addBucketRow(bucket, secKey) {
    var docObj = getActiveDocObj(), sc = SPEC_SCHEMAS[secKey];
    if (!docObj || !sc) return;
    var info = _resolveBucketInfo(docObj, bucket, secKey);
    var row = { id: nextUid('rw') };
    sc.fields.forEach(function (f) {
        row[f.k] = f.t === 'chk' ? false : (f.t === 'sel' ? (f.opts[0] || '') : (f.t === 'num' ? (f.min || 0) : ''));
    });
    info.arr.push(row);
    applySpecSchemaCalc(secKey, info.arr);
    renderActiveTabEditor();
    triggerPreviewRefresh(info.anc + '-' + (info.arr.length - 1));
}

function removeBucketRow(bucket, secKey, idx) {
    var docObj = getActiveDocObj(), info = _resolveBucketInfo(docObj, bucket, secKey);
    info.arr.splice(idx, 1);
    applySpecSchemaCalc(secKey, info.arr);
    renderActiveTabEditor();
    triggerPreviewRefresh(info.anc);
}

function moveBucketRow(bucket, secKey, idx, delta) {
    var docObj = getActiveDocObj(), info = _resolveBucketInfo(docObj, bucket, secKey);
    var t = idx + delta;
    if (t < 0 || t >= info.arr.length) return;
    var tmp = info.arr[idx]; info.arr[idx] = info.arr[t]; info.arr[t] = tmp;
    renderActiveTabEditor();
    triggerPreviewRefresh(info.anc + '-' + t);
}

function updateBucketField(bucket, secKey, idx, key, val, rerender) {
    var docObj = getActiveDocObj(), info = _resolveBucketInfo(docObj, bucket, secKey);
    if (!info.arr[idx]) return;
    info.arr[idx][key] = val;
    applySpecSchemaCalc(secKey, info.arr);
    var anc = info.anc + '-' + idx;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anc); }
    else schedulePreviewUpdate(anc);
}

// ==========================================================================
// 5. DISPATCHER EDITOR TAB AKTIF & SUB-TAB I (UMUM, RINGKASAN, TIM & BAB I)
// ==========================================================================

function renderActiveTabEditor() {
    var wrap = $('activeTabEditorWrap');
    if (!wrap) return;
    var t = getTabDef(currentTabId);
    if (t.isInduk) {
        wrap.innerHTML = buildIndukEditorHtml();
        return;
    }

    var d = state.tabs[currentTabId];
    var subBar = '<div class="subtab-bar">' + MUTU_SUBTABS.map(function (st) {
        return '<button type="button" class="subtab-btn' + (currentSubtabId === st.id ? ' active' : '') + '" onclick="switchSubtab(\'' + st.id + '\')">' + escapeHtml(st.label) + '</button>';
    }).join('') + '</div>';

    var bodyHtml = '';
    if (currentSubtabId === 'umum') bodyHtml = buildSubtabUmumHtml(t, d);
    else if (currentSubtabId === 'instrumen') bodyHtml = buildSubtabInstrumenHtml(t, d);
    else if (currentSubtabId === 'analisis') bodyHtml = buildSubtabAnalisisHtml(t, d);
    else if (currentSubtabId === 'monev') bodyHtml = buildSubtabMonevHtml(t, d);
    else bodyHtml = buildSubtabEvaluasiHtml(t, d);

    wrap.innerHTML =
        '<div class="card">' +
            '<div class="card-header"><i class="fa-solid fa-clipboard-list"></i> ' + t.no + '. ' + escapeHtml(t.nama) + '</div>' +
            '<div class="card-body">' +
                '<div class="pdca-notice"><i class="fa-solid fa-arrows-spin"></i><span><strong>Alur Mutu:</strong> 2 Sumber Masalah (Mandatori Tim + Laporan) &rarr; Prioritas USGF &rarr; Tema &amp; <strong>Profil Indikator Mutu</strong> &rarr; 5 Whys &rarr; CARL &amp; 5W+2H &rarr; Implementasi &rarr; Laporan Rutin &amp; <strong>Evaluasi TW I–IV</strong> &rarr; SDCA &amp; Lampiran Instrumen.</span></div>' +
                subBar + bodyHtml +
                '<button type="button" class="btn btn-success" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / Ekspor PDF (' + escapeHtml(t.short) + ')</button>' +
            '</div>' +
        '</div>';
}

function buildSubtabUmumHtml(t, d) {
    var o = d.opts || {}, app = d.approvals || {}, isTim = (d.executionMode === 'tim');
    var teamHtml = isTim
        ? '<div class="form-group" style="margin-bottom:5px;"><label>Nama Tim Perbaikan</label><input type="text" data-anc="b1-team" value="' + escapeHtml(d.team.namaTim || '') + '" oninput="setTabField(\'team.namaTim\',this.value,\'b1-team\')"></div>' +
          '<div class="section-head-inline"><label style="font-size:0.7rem;font-weight:700;color:#1e3a8a;">Anggota Tim:</label><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addTeamMember()"><i class="fa-solid fa-plus"></i> Anggota</button></div>' +
          (d.team.members || []).map(function (m, idx) {
              return '<div class="team-member-row" data-anc="b1-team"><input type="text" value="' + escapeHtml(m.nama) + '" placeholder="Nama..." oninput="updateTeamMember(' + idx + ',\'nama\',this.value)"><input type="text" value="' + escapeHtml(m.jabatan) + '" placeholder="Peran..." oninput="updateTeamMember(' + idx + ',\'jabatan\',this.value)"><button type="button" class="btn btn-xs btn-danger" onclick="removeTeamMember(' + idx + ')"><i class="fa-solid fa-trash"></i></button></div>';
          }).join('')
        : '';

    return '' +
        '<div class="form-group"><label>Judul Dokumen Tim</label><textarea rows="2" data-anc="anchor-kop" oninput="setTabField(\'judul\',this.value,\'anchor-kop\')">' + escapeHtml(d.judul) + '</textarea></div>' +
        '<div class="form-group"><label>Subjudul / Dasar Regulasi</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.subjudul) + '" oninput="setTabField(\'subjudul\',this.value,\'anchor-kop\')"></div>' +
        '<div class="form-row">' +
            '<div class="form-group"><label>Penanggung Jawab Tim</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.pj) + '" oninput="setTabField(\'pj\',this.value,\'anchor-kop\')"></div>' +
            '<div class="form-group"><label>Tanggal Penetapan</label><input type="date" data-anc="anchor-ttd" value="' + escapeHtml(d.tanggal) + '" oninput="setTabField(\'tanggal\',this.value,\'anchor-ttd\')"></div>' +
        '</div>' +
        '<div class="form-group"><label>Penyusun (Cover)</label><input type="text" data-anc="anchor-cover" value="' + escapeHtml(d.penyusun) + '" oninput="setTabField(\'penyusun\',this.value,\'anchor-cover\')"></div>' +

        '<div class="builder-item" style="background:#f0fdf4;border-color:#86efac;" data-anc="anchor-ringkasan">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#065f46;"><i class="fa-solid fa-bolt"></i> Ringkasan Eksekutif (Hal. 1 Menyatu Kop)</label>' +
                '<div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="setTabField(\'ringkasanNarasi\',\'\',\'anchor-ringkasan\',true)">Auto</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'ringkasan\',\'exec\')"><i class="fa-solid fa-sparkles"></i> AI Susun</button></div></div>' +
            '<textarea rows="3" data-anc="anchor-ringkasan" placeholder="Kosongkan untuk narasi otomatis dari data tab, atau klik AI Susun..." oninput="setTabField(\'ringkasanNarasi\',this.value,\'anchor-ringkasan\')">' + escapeHtml(d.ringkasanNarasi || '') + '</textarea>' +
        '</div>' +

        '<div class="builder-item" style="background:#eff6ff;border-color:#bfdbfe;">' +
            '<label class="section-label" style="color:#1e3a8a;"><i class="fa-solid fa-users-gear"></i> Bentuk Pelaksana (Individu / Tim)</label>' +
            '<div class="form-group" style="margin-bottom:6px;"><select data-anc="b1-team" onchange="setExecutionMode(this.value)">' +
                '<option value="individu"' + (!isTim ? ' selected' : '') + '>Kinerja Sendiri — PJ / Koordinator Tim (Default)</option>' +
                '<option value="tim"' + (isTim ? ' selected' : '') + '>Kinerja Tim Perbaikan (Aktifkan Anggota Tim, Voting NGT &amp; Rapat Tim)</option>' +
            '</select></div>' + teamHtml +
        '</div>' +

        '<label class="section-label">Opsi Tata Letak Dokumen</label>' +
        '<div class="checkbox-stack">' +
            '<label class="check-option"><input type="checkbox"' + (o.showCover ? ' checked' : '') + ' onchange="setTabField(\'opts.showCover\',this.checked,\'anchor-cover\',true)"><span>Cover Resmi</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showKop ? ' checked' : '') + ' onchange="setTabField(\'opts.showKop\',this.checked,\'anchor-kop\',true)"><span>Kop Surat Resmi</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showPengesahan ? ' checked' : '') + ' onchange="setTabField(\'opts.showPengesahan\',this.checked,\'anchor-pengesahan\',true)"><span>Lembar Pengesahan</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showDaftarIsi ? ' checked' : '') + ' onchange="setTabField(\'opts.showDaftarIsi\',this.checked,\'anchor-toc\',true)"><span>Daftar Isi Otomatis</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showRingkasan !== false ? ' checked' : '') + ' onchange="setTabField(\'opts.showRingkasan\',this.checked,\'anchor-ringkasan\',true)"><span>Ringkasan Eksekutif (Hal. 1 Menyatu Kop)</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdAkhir ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdAkhir\',this.checked,\'anchor-ttd\',true)"><span>Blok Tanda Tangan Akhir</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdDinkes ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdDinkes\',this.checked,\'anchor-ttd\',true)"><span>Kolom Mengetahui Kepala Dinas (Opsional)</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showFooter ? ' checked' : '') + ' onchange="setTabField(\'opts.showFooter\',this.checked,\'\',true)"><span>Footer Judul &amp; Nomor Halaman</span></label>' +
        '</div>' +

        '<label class="section-label"><i class="fa-solid fa-stamp"></i> Opsi 5 Lembar Persetujuan Manajemen</label>' +
        '<div class="checkbox-stack">' +
            '<label class="check-option"><input type="checkbox"' + (app.tema !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.tema\',this.checked,\'tqm-app-tema\',true)"><span>1. Persetujuan Tema, Profil Indikator Mutu &amp; Time Line</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.akar !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.akar\',this.checked,\'tqm-app-akar\',true)"><span>2. Persetujuan Akar Penyebab Dominan</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.planning !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.planning\',this.checked,\'tqm-app-plan\',true)"><span>3. Persetujuan Rencana 5W+2H &amp; Initial Goal</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.evaluasi !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.evaluasi\',this.checked,\'eval-app\',true)"><span>4. Persetujuan Evaluasi Tahunan</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.sdca !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.sdca\',this.checked,\'sdca-app\',true)"><span>5. Persetujuan Standar Baru (SDCA)</span></label>' +
        '</div>' +

        babHeaderBarHtml(d, 'bab1', '<i class="fa-solid fa-book-open"></i> BAB I: Pendahuluan (Utuh Tanpa Pisah Sub-Bab)', 'portrait', 'bab1', true) +
        aiStageBoxHtml('bab1', 'bab1', 'AI Penyusun BAB I (Latar Belakang, Tujuan, Manfaat & Dasar Hukum)', 'Tuliskan konteks tim atau unggah file pendukung (.xlsx/.pdf)...', true) +
        '<div class="form-group"><label>A. Latar Belakang</label><textarea rows="3" data-anc="b1-latar" oninput="setTabField(\'pendahuluan.latarBelakang\',this.value,\'b1-latar\')">' + escapeHtml(d.pendahuluan.latarBelakang) + '</textarea></div>' +
        '<div class="form-group"><label>B. Tujuan Umum &amp; Khusus</label><textarea rows="3" data-anc="b1-tujuan" oninput="setTabField(\'pendahuluan.tujuan\',this.value,\'b1-tujuan\')">' + escapeHtml(d.pendahuluan.tujuan) + '</textarea></div>' +
        '<div class="form-group"><label>C. Manfaat</label><textarea rows="3" data-anc="b1-manfaat" oninput="setTabField(\'pendahuluan.manfaat\',this.value,\'b1-manfaat\')">' + escapeHtml(d.pendahuluan.manfaat) + '</textarea></div>' +
        '<div class="form-group" style="margin-bottom:0;"><label>D. Dasar Hukum &amp; Regulasi</label><textarea rows="3" data-anc="b1-dasar" oninput="setTabField(\'pendahuluan.dasarHukum\',this.value,\'b1-dasar\')">' + escapeHtml(d.pendahuluan.dasarHukum) + '</textarea></div>';
}

function setExecutionMode(mode) { var d = state.tabs[currentTabId]; if (d) { d.executionMode = (mode === 'tim') ? 'tim' : 'individu'; renderActiveTabEditor(); triggerPreviewRefresh(d.executionMode === 'tim' ? 'b1-team' : 'bab1'); } }
function addTeamMember() { var d = state.tabs[currentTabId]; d.team.members.push({ id: nextUid('tm'), nama: 'Anggota ' + (d.team.members.length + 1), jabatan: 'Anggota', ikutVoting: true }); renderActiveTabEditor(); triggerPreviewRefresh('b1-team'); }
function removeTeamMember(i) { state.tabs[currentTabId].team.members.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('b1-team'); }
function updateTeamMember(i, k, v) { state.tabs[currentTabId].team.members[i][k] = v; schedulePreviewUpdate('b1-team'); }

// ==========================================================================
// 6. SUB-TAB II: 2 SUMBER MASALAH (MANDATORI TIM + LAPORAN) -> PRIORITAS USGF
// ==========================================================================

function pullAutoAuditPlan() {
    var d = state.tabs.audit;
    if (!d) return;
    if (!confirm('Tarik otomatis Rencana Audit Internal dari seluruh Tim?\n(Wajib Audit: 6 INM, IMPP & PPI + Prioritas: IMPEL & indikator di bawah target periode lalu beserta SOP terkait)')) return;
    d.specs.aud_rnc = buildAutoAuditPlanFromTabs();
    renderActiveTabEditor();
    triggerPreviewRefresh('sec-aud_rnc');
    showAiToast('Berhasil menarik ' + d.specs.aud_rnc.length + ' objek audit berbasis indikator mutu & SOP.', 'success', 3200);
}

function pullAuditTemuanFromTilik() {
    var d = state.tabs.audit;
    if (!d) return;
    var bad = (d.specs.aud_til || []).filter(function (x) { return x.st === 'Tidak Sesuai'; });
    if (!bad.length) { alert('Tidak ada butir Daftar Tilik yang berstatus "Tidak Sesuai".'); return; }
    d.specs.aud_tem = bad.map(function (x) {
        return {
            id: nextUid('am'), unit: (x.unit || '-') + ' (' + (x.sop || 'SOP') + ')',
            tem: (x.krt || '') + ' — Fakta: ' + (x.fkt || '') + ' (Kepatuhan: ' + (x.patuh || '-') + ')',
            kat: 'Mayor', akr: 'Prosedur SOP belum dilaksanakan konsisten di lapangan',
            rek: 'Supervisi kepatuhan SOP & revisi alur kerja unit', rtl: 'Tindak lanjut perbaikan & audit ulang <= 30 hari',
            pj: x.unit || 'PJ Unit', ver: 'Open (Proses)'
        };
    });
    renderActiveTabEditor();
    triggerPreviewRefresh('sec-aud_tem');
}

function pullAuditRtmFromTemuan() {
    var d = state.tabs.audit;
    if (!d || !(d.specs.aud_tem || []).length) { alert('Daftar Temuan Audit (LKS) masih kosong.'); return; }
    var openCnt = d.specs.aud_tem.filter(function (x) { return /open/i.test(x.ver || ''); }).length;
    var summary = d.specs.aud_tem.map(function (x, i) { return (i + 1) + '. [' + x.kat + '] ' + x.unit + ': ' + x.tem; }).join('\n');
    d.specs.aud_rtm.push({
        id: nextUid('rm'),
        ag: 'Tindak Lanjut ' + d.specs.aud_tem.length + ' Temuan Audit SOP (' + openCnt + ' Open)',
        anl: summary.slice(0, 320),
        kep: 'Wajibkan penutupan seluruh LKS <= 30 hari & verifikasi ulang kepatuhan SOP',
        pj: 'Ketua Tim Mutu & Seluruh PJ Auditee', tgt: '30 Hari Kerja', st: 'Proses'
    });
    renderActiveTabEditor();
    triggerPreviewRefresh('sec-aud_rtm');
}

function buildSubtabInstrumenHtml(t, d) {
    var mandHtml = (t.mandSecs || []).map(function (secKey) {
        var extra = '';
        if (t.id === 'audit' && secKey === 'aud_rnc') {
            extra = '<button type="button" class="btn btn-xs btn-outline" onclick="pullAutoAuditPlan()" title="Tarik indikator Wajib (INM, IMPP, PPI) & Prioritas dari Tab 1–13">Tarik Indikator</button>';
        } else if (t.id === 'audit' && secKey === 'aud_tem') {
            extra = '<button type="button" class="btn btn-xs btn-outline" onclick="pullAuditTemuanFromTilik()">Tarik Tilik</button>';
        } else if (t.id === 'audit' && secKey === 'aud_rtm') {
            extra = '<button type="button" class="btn btn-xs btn-outline" onclick="pullAuditRtmFromTemuan()">Tarik Temuan</button>';
        }
        return buildSchemaBucketEditorHtml(d, 'specs', secKey, 'bab2', extra);
    }).join('');

    var uMeta = getUsgRankedMeta(d.usg), isUsgf = (d.usg.method === 'usgf');
    var potHtml = (d.potensial || []).map(function (r, i) {
        var anc = 'tqm-pot-' + i;
        var sOpts = SUMBER_MASALAH_OPTS.map(function (o) { return '<option value="' + escapeHtml(o) + '"' + (r.sumber === o ? ' selected' : '') + '>' + escapeHtml(o) + '</option>'; }).join('');
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Potensial #' + (i + 1) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'potensial\',' + i + ',\'tqm-pot\')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row" style="margin-bottom:4px;"><select data-anc="' + anc + '" onchange="updTqmArr(\'potensial\',' + i + ',\'sumber\',this.value,\'' + anc + '\',false)">' + sOpts + '</select><input type="text" data-anc="' + anc + '" placeholder="Klaster/Unit" value="' + escapeHtml(r.klaster) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'klaster\',this.value,\'' + anc + '\',false)"></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><textarea rows="2" data-anc="' + anc + '" placeholder="Uraian masalah..." oninput="updTqmArr(\'potensial\',' + i + ',\'uraian\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.uraian) + '</textarea></div>' +
            '<div class="form-row-3" style="margin-bottom:4px;">' +
                '<input type="text" data-anc="' + anc + '" placeholder="Target" value="' + escapeHtml(r.target) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'target\',this.value,\'' + anc + '\',false)">' +
                '<input type="text" data-anc="' + anc + '" placeholder="Capaian" value="' + escapeHtml(r.capaian) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'capaian\',this.value,\'' + anc + '\',false)">' +
                '<input type="text" data-anc="' + anc + '" placeholder="Gap" value="' + escapeHtml(r.gap) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'gap\',this.value,\'' + anc + '\',false)">' +
            '</div>' +
            '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (r.masukIdentifikasi ? ' checked' : '') + ' onchange="updTqmArr(\'potensial\',' + i + ',\'masukIdentifikasi\',this.checked,\'' + anc + '\',true)"><span>Masuk Identifikasi &amp; Prioritas USGF</span></label>' +
        '</div>';
    }).join('');

    var identHtml = (d.identifikasi || []).map(function (r, i) {
        var anc = 'tqm-ident-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Identifikasi #' + (i + 1) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'identifikasi\',' + i + ',\'tqm-ident\')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'identifikasi\',' + i + ',\'masalah\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.masalah) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:0;"><input type="text" data-anc="' + anc + '" placeholder="Dampak jika tidak ditangani..." value="' + escapeHtml(r.dampak) + '" oninput="updTqmArr(\'identifikasi\',' + i + ',\'dampak\',this.value,\'' + anc + '\',false)"></div>' +
        '</div>';
    }).join('');

    var usgHtml = (d.usg.rows || []).map(function (r, i) {
        var rk = uMeta.rankByIdx[i], sc = uMeta.scoreByIdx[i], anc = 'tqm-usg-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Masalah #' + (i + 1) + '</span><div class="builder-actions"><span class="score-total-pill' + (rk === 1 ? ' is-top' : '') + '">Skor: ' + sc + ' | #' + rk + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeUsgRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><textarea rows="2" data-anc="' + anc + '" oninput="updUsgRow(' + i + ',\'masalah\',this.value,false)">' + escapeHtml(r.masalah) + '</textarea></div>' +
            '<div class="' + (isUsgf ? 'score-grid-4' : 'form-row-3') + '" style="margin-bottom:4px;">' +
                '<div class="score-box"><label>U</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.u) + '" onchange="updUsgRow(' + i + ',\'u\',this.value,true)"></div>' +
                '<div class="score-box"><label>S</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.s) + '" onchange="updUsgRow(' + i + ',\'s\',this.value,true)"></div>' +
                '<div class="score-box"><label>G</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.g) + '" onchange="updUsgRow(' + i + ',\'g\',this.value,true)"></div>' +
                (isUsgf ? '<div class="score-box"><label>F</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.f) + '" onchange="updUsgRow(' + i + ',\'f\',this.value,true)"></div>' : '') +
            '</div>' +
            '<input type="text" data-anc="' + anc + '" placeholder="Justifikasi skoring..." value="' + escapeHtml(r.keterangan) + '" oninput="updUsgRow(' + i + ',\'keterangan\',this.value,false)">' +
        '</div>';
    }).join('');

    return babHeaderBarHtml(d, 'bab2', '<i class="fa-solid fa-magnifying-glass-chart"></i> BAB II: 2 Sumber Masalah &amp; Prioritas USGF', 'portrait', 'bab2') +
        '<div class="rank1-info-banner" style="background:#eff6ff;border-color:#93c5fd;border-left-color:#2563eb;color:#1e3a8a;"><strong>Sumber Masalah 1 (Mandatori Tim):</strong> Instrumen wajib yang melekat pada ' + escapeHtml(t.short) + ' menjadi bahan masukan utama analisis prioritas.</div>' +
        mandHtml +
        '<div class="rank1-info-banner" style="background:#f0fdf4;border-color:#86efac;border-left-color:#10b981;color:#065f46;"><strong>Sumber Masalah 2 (Temuan Laporan &amp; Prioritas):</strong> Kesenjangan dari laporan rutin &amp; mandatori tim diseleksi lewat USGF untuk melahirkan Tema &amp; Profil Indikator Mutu di Bab III.</div>' +
        aiStageBoxHtml('masalah_potensial', 'pot', 'AI Ekstrak Masalah Potensial (Dari Mandatori Tim / File .xlsx & .pdf)', 'Tempel catatan laporan atau unggah file rekap capaian...', true) +
        '<div class="builder-item" data-anc="tqm-pot">' +
            '<div class="section-head-inline"><label class="section-label">1. Masalah Potensial (' + d.potensial.length + ')</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_pot', 'portrait', 'tqm-pot', true, 'bab2') +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addMasalahPotensial()"><i class="fa-solid fa-plus"></i></button></div></div>' + (potHtml || '<small class="help-text">Kosong.</small>') +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-ident">' +
            '<div class="section-head-inline"><label class="section-label">2. Identifikasi Masalah (' + d.identifikasi.length + ')</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_ident', 'portrait', 'tqm-ident', true, 'bab2') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncIdentifikasiFromPotensial()">Tarik</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'identifikasi_usg\',\'ident\')">AI</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addIdentifikasiMasalah()"><i class="fa-solid fa-plus"></i></button></div></div>' + (identHtml || '<small class="help-text">Klik Tarik.</small>') +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-usg">' +
            '<div class="section-head-inline"><label class="section-label">3. Prioritas Masalah (USG / USGF)</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_usg', 'portrait', 'tqm-usg', true, 'bab2') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncUsgFromIdentifikasi()">Tarik</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'usg_score\',\'usg\')">AI</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addUsgRow()"><i class="fa-solid fa-plus"></i></button></div></div>' +
            '<div class="form-row" style="margin-bottom:5px;">' +
                '<select data-anc="tqm-usg" onchange="setTabField(\'usg.method\',this.value,\'tqm-usg\',true)"><option value="usgf"' + (isUsgf ? ' selected' : '') + '>USGF (+Feasibility)</option><option value="usg"' + (!isUsgf ? ' selected' : '') + '>USG</option></select>' +
                '<select data-anc="tqm-usg" onchange="setTabField(\'usg.formula\',this.value,\'tqm-usg\',true)"><option value="sum"' + (d.usg.formula !== 'mul' ? ' selected' : '') + '>Penjumlahan (+)</option><option value="mul"' + (d.usg.formula === 'mul' ? ' selected' : '') + '>Perkalian (&times;)</option></select>' +
            '</div>' + (usgHtml || '<small class="help-text">Klik Tarik.</small>') +
        '</div>';
}

function updTqmArr(prop, idx, key, val, anc, rerender) {
    var d = state.tabs[currentTabId]; if (!d || !d[prop] || !d[prop][idx]) return;
    d[prop][idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anc); } else schedulePreviewUpdate(anc);
}
function removeTqmRow(prop, idx, anc) { state.tabs[currentTabId][prop].splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh(anc); }
function addMasalahPotensial() { var d = state.tabs[currentTabId]; d.potensial.push({ id: nextUid('mp'), sumber: SUMBER_MASALAH_OPTS[0], klaster: '', uraian: '', target: '', capaian: '', gap: '', masukIdentifikasi: true }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-pot-' + (d.potensial.length - 1)); }
function syncIdentifikasiFromPotensial() {
    var d = state.tabs[currentTabId], sel = d.potensial.filter(function (p) { return p.masukIdentifikasi && (p.uraian || '').trim(); });
    if (!sel.length) { alert('Belum ada masalah potensial yang dicentang.'); return; }
    d.identifikasi = sel.map(function (p) { return { id: nextUid('im'), potensialId: p.id, sumber: p.sumber, klaster: p.klaster, masalah: p.uraian, target: p.target, capaian: p.capaian, gap: p.gap, dampak: 'Berpotensi menurunkan mutu & keselamatan' }; });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-ident');
}
function addIdentifikasiMasalah() { var d = state.tabs[currentTabId]; d.identifikasi.push({ id: nextUid('im'), potensialId: '', sumber: '', klaster: '', masalah: '', target: '', capaian: '', gap: '', dampak: '' }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-ident-' + (d.identifikasi.length - 1)); }
function syncUsgFromIdentifikasi() {
    var d = state.tabs[currentTabId]; if (!d.identifikasi.length) { alert('Daftar Identifikasi kosong.'); return; }
    d.usg.rows = d.identifikasi.map(function (im) { return { id: nextUid('usg'), identId: im.id, klaster: im.klaster, masalah: im.masalah, u: 4, s: 4, g: 4, f: 4, keterangan: im.dampak }; });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg');
}
function addUsgRow() { var d = state.tabs[currentTabId]; d.usg.rows.push({ id: nextUid('usg'), identId: '', klaster: '', masalah: '', u: 4, s: 4, g: 4, f: 4, keterangan: '' }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg-' + (d.usg.rows.length - 1)); }
function removeUsgRow(i) { state.tabs[currentTabId].usg.rows.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg'); }
function updUsgRow(i, k, v, re) { var r = state.tabs[currentTabId].usg.rows[i]; if (!r) return; r[k] = (k === 'u' || k === 's' || k === 'g' || k === 'f') ? clampScore(v) : v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg-' + i); } else schedulePreviewUpdate('tqm-usg-' + i); }
