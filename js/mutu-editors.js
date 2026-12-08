// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v2.0 by Anwar Hidayat
// FILE 4/7 JS: js/mutu-editors.js
// Berisi: Renderer Navbar, Tab Bar 15 Modul, Sidebar Identitas & Kolaborasi,
//         Editor Lengkap 5 Sub-Tab TQM + Instrumen Khusus Mutu + Monev 12 Bln
//         + SDCA + Prototype + Multi-Lampiran Tabel Dinamis + Tab 15 Induk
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
// 1. NAVBAR ATAS, TAB BAR 15 MODUL & TOOLBAR PREVIEW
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
                '<span class="brand-title">Generator Mutu Puskesmas Pro v2.0 by Anwar Hidayat</span>' +
                '<span class="brand-sub">15 Modul Terintegrasi: INM &bull; IMPP &bull; IMPEL 5 Klaster ILP &bull; PPI/ICRA &bull; KP &bull; MFK/HVA &bull; K3/HRA &bull; ManRisk/FMEA &bull; SKM &bull; Audit Internal &bull; Induk</span>' +
            '</div>' +
        '</div>' +
        '<div class="navbar-controls">' +
            '<div class="paper-switcher" title="Ukuran Kertas">' +
                '<span class="switcher-label"><i class="fa-solid fa-file-lines"></i></span>' + paperBtns +
            '</div>' +
            '<div class="paper-switcher" title="Jenis & Ukuran Huruf">' +
                '<select class="nav-font-select" onchange="setFontFamily(this.value)">' + fontOpts + '</select>' + sizeBtns +
            '</div>' +
            '<div class="paper-switcher" title="Spasi Baris">' +
                '<span class="switcher-label"><i class="fa-solid fa-arrows-up-down"></i></span>' + spaceBtns +
            '</div>' +
            '<div class="nav-file-actions">' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'tab\')" title="Simpan CSV khusus Tab aktif"><i class="fa-solid fa-file-csv"></i> CSV Tab</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'induk_only\')" title="Simpan CSV khusus Laporan Induk"><i class="fa-solid fa-file-lines"></i> CSV Induk</button>' +
                '<button type="button" class="btn btn-outline btn-nav-action" onclick="saveToCSV(\'all\')" title="Simpan CSV Keseluruhan (15 Tab)"><i class="fa-solid fa-floppy-disk"></i> CSV Semua</button>' +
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
        return '<button type="button" class="mod-tab' + (currentTabId === t.id ? ' active' : '') + (t.isInduk ? ' is-induk' : '') + '" onclick="switchTab(\'' + t.id + '\')" title="' + escapeHtml(t.nama) + '">' +
            '<span class="step-pill">' + t.no + '</span>' + escapeHtml(t.short) + dot +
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
// 2. SIDEBAR MASTER (KOLABORASI CSV, IDENTITAS INSTANSI & WADAH EDITOR TAB)
//    Catatan: Kartu URL & Token Cloudflare Worker sengaja tidak ditampilkan.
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
    if (!confirm('Hapus semua tulisan pada Tab "' + t.short + '"?\n(Struktur Bab, kerangka tabel & template diagram tetap dipertahankan)')) return;
    clearTabTextPreserveStructure(currentTabId);
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-kop');
    showAiToast('Tulisan Tab ' + t.short + ' dikosongkan; tabel & diagram tetap tampil.', 'success', 2800);
}

function onClearAllTabsText() {
    if (!confirm('Hapus semua tulisan di SELURUH 15 Tab?\n(Kerangka tabel, judul Bab & template diagram tetap dipertahankan agar mudah diisi tim)')) return;
    clearAllTextPreserveStructure();
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-kop');
    showAiToast('Semua tulisan 15 Tab dikosongkan; kerangka tabel & diagram tetap tampil.', 'success', 3200);
}

function onReloadFullPresets() {
    if (!confirm('Muat ulang Preset Lengkap untuk seluruh 15 Tab Mutu sesuai regulasi?')) return;
    loadFullMutuPresets();
    renderActiveTabEditor();
    triggerPreviewRefresh('anchor-kop');
    showAiToast('Preset lengkap 15 Tab Mutu berhasil dimuat ulang.', 'success', 2800);
}

function updatePipelineStatus() {
    var box = $('pipelineStatusBox');
    if (!box) return;
    box.innerHTML = MUTU_TABS.map(function (t) {
        var st = t.isInduk ? 'Induk' : (isTabFilled(t.id) ? ((state.tabs[t.id].standarBaru.rows || []).length + ' SDCA') : 'Kosong');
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
        // KARTU 1: KOLABORASI CSV 3 JENIS, PIPELINE 15 MODUL & PRESET/KOSONGKAN
        '<div class="card">' +
            '<div class="card-header"><i class="fa-solid fa-database"></i> Kolaborasi CSV Tim Mutu &amp; Status 15 Modul</div>' +
            '<div class="card-body" style="padding:0.75rem 0.9rem;">' +
                '<div class="form-row-4" style="margin-bottom:5px;">' +
                    '<button type="button" class="btn btn-primary btn-xs" onclick="saveToCSV(\'tab\')"><i class="fa-solid fa-file-csv"></i> CSV Tab</button>' +
                    '<button type="button" class="btn btn-outline btn-xs" onclick="saveToCSV(\'induk_only\')"><i class="fa-solid fa-file-lines"></i> CSV Induk</button>' +
                    '<button type="button" class="btn btn-outline btn-xs" onclick="saveToCSV(\'all\')"><i class="fa-solid fa-floppy-disk"></i> CSV Semua</button>' +
                    '<button type="button" class="btn btn-ghost btn-xs" onclick="$(\'inpUploadCSV\').click()"><i class="fa-solid fa-upload"></i> Upload</button>' +
                '</div>' +
                '<small class="help-text" style="margin-bottom:6px;">PJ Klaster/Program simpan <strong>CSV Tab</strong> &rarr; Ketua Tim Mutu gabungkan via <strong>Upload (Smart-Merge)</strong> tanpa menimpa tab tim lain.</small>' +
                '<div class="pipeline-status-box" id="pipelineStatusBox"></div>' +
                '<div class="form-row-3" style="margin-top:7px;">' +
                    '<button type="button" class="btn btn-xs btn-outline" onclick="onReloadFullPresets()"><i class="fa-solid fa-rotate"></i> Preset 15 Tab</button>' +
                    '<button type="button" class="btn btn-xs btn-ghost" onclick="onClearActiveTabText()"><i class="fa-solid fa-eraser"></i> Kosongkan Tab</button>' +
                    '<button type="button" class="btn btn-xs btn-danger" onclick="onClearAllTabsText()"><i class="fa-solid fa-trash-can"></i> Hapus Semua</button>' +
                '</div>' +
            '</div>' +
        '</div>' +

        // KARTU 2: IDENTITAS INSTANSI & PEJABAT PENGESAH DINAMIS (COLLAPSIBLE)
        '<div class="card">' +
            '<div class="card-header collapsible-header is-collapsed" onclick="toggleCardBody(\'cardIdentityBody\', this)">' +
                '<span><i class="fa-solid fa-building-columns"></i> Identitas Instansi, Logo &amp; Pejabat Pengesah</span>' +
                '<i class="fa-solid fa-chevron-down toggle-icon"></i>' +
            '</div>' +
            '<div class="card-body" id="cardIdentityBody" style="display:none;">' +
                '<div class="form-group"><label>Logo Daerah / Instansi (Opsional Ganti)</label><input type="file" accept="image/*" data-anc="anchor-kop" onchange="handleLogoUpload(event)"><small class="help-text">Default otomatis menggunakan <code>Lambang_Bondowoso.jpg</code>.</small></div>' +
                '<div class="form-group"><label>Pemerintah Daerah / Induk Organisasi</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.pemda) + '" oninput="setCfgField(\'pemda\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Dinas / Unit Pembina</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.dinas) + '" oninput="setCfgField(\'dinas\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Nama Puskesmas / Instansi</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.puskesmas) + '" oninput="setCfgField(\'puskesmas\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Alamat Kop Surat (Baris 1)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.alamat1) + '" oninput="setCfgField(\'alamat1\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-group"><label>Kontak Kop Surat (Baris 2)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.alamat2) + '" oninput="setCfgField(\'alamat2\',this.value,\'anchor-kop\')"></div>' +
                '<div class="form-row-3">' +
                    '<div class="form-group"><label>Kota</label><input type="text" data-anc="anchor-ttd" value="' + escapeHtml(c.kota) + '" oninput="setCfgField(\'kota\',this.value,\'anchor-ttd\')"></div>' +
                    '<div class="form-group"><label>Tahun (N)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.tahun) + '" oninput="setCfgField(\'tahun\',this.value,\'anchor-kop\')"></div>' +
                    '<div class="form-group"><label>Thn Data (N-1)</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(c.tahunData) + '" oninput="setCfgField(\'tahunData\',this.value,\'anchor-kop\')"></div>' +
                '</div>' +
                '<hr class="divider">' +
                '<label class="section-label">Pejabat Pimpinan &amp; Ketua Tim Mutu</label>' +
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

        // WADAH EDITOR TAB AKTIF
        '<div id="activeTabEditorWrap"></div>';

    updatePipelineStatus();
    renderActiveTabEditor();
}

// ==========================================================================
// 3. HELPER FORM, ORIENTASI PORTRAIT/LANDSCAPE & KOTAK AI PER TAHAP
// ==========================================================================

function setTabField(path, val, anchorId, rerender) {
    var obj = getActiveDocObj();
    if (!obj) return;
    var ks = path.split('.');
    var ref = obj;
    while (ks.length > 1) {
        var k = ks.shift();
        if (!ref[k]) ref[k] = {};
        ref = ref[k];
    }
    ref[ks[0]] = val;
    if (rerender) {
        renderActiveTabEditor();
        triggerPreviewRefresh(anchorId);
    } else {
        schedulePreviewUpdate(anchorId);
    }
}

function setTabOrient(key, val, anchorId) {
    var obj = getActiveDocObj();
    if (!obj) return;
    if (!obj.orientasi) obj.orientasi = {};
    obj.orientasi[key] = normalizeOrientation(val);
    renderActiveTabEditor();
    triggerPreviewRefresh(anchorId || key);
}

function orientSelectHtml(docObj, key, fallback, anchorId, isSub, babKey) {
    var cur = isSub ? getSubOrient(docObj, key, babKey, fallback) : getSectionOrient(docObj, key, fallback);
    var anc = anchorId || key;
    return '<select class="orient-select' + (cur === 'landscape' ? ' is-land' : '') + '" data-anc="' + escapeHtml(anc) + '" title="Orientasi Halaman (Portrait / Landscape)" onchange="setTabOrient(\'' + escapeHtml(key) + '\',this.value,\'' + escapeHtml(anc) + '\')">' +
        '<option value="portrait"' + (cur === 'portrait' ? ' selected' : '') + '>Portrait</option>' +
        '<option value="landscape"' + (cur === 'landscape' ? ' selected' : '') + '>Landscape</option>' +
    '</select>';
}

function babHeaderBarHtml(docObj, key, title, fallback, anchorId) {
    return '<div class="section-head-inline" style="margin:6px 0 6px; padding:4px 7px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px;" data-anc="' + escapeHtml(anchorId || key) + '">' +
        '<label class="section-label" style="color:#1e3a8a;">' + title + '</label>' +
        orientSelectHtml(docObj, key, fallback || 'landscape', anchorId || key, false) +
    '</div>';
}

function aiStageBoxHtml(task, boxId, title, placeholder, allowFile) {
    var fileHtml = allowFile
        ? '<div class="form-group" style="margin-bottom:5px;">' +
              '<label style="font-size:0.68rem;">Unggah File Pendukung (.xlsx, .pdf, .csv, .txt, Gambar — Maks 4 MB/file)</label>' +
              '<div class="file-upload-row">' +
                  '<input type="file" id="aiFile_' + boxId + '" accept=".xlsx,.xls,.pdf,.txt,.csv,image/*" multiple onchange="validateAiFileInput(\'aiFile_' + boxId + '\',\'aiInfo_' + boxId + '\')">' +
                  '<button type="button" class="btn btn-xs btn-danger btn-file-reset" onclick="resetAiFileInput(\'aiFile_' + boxId + '\',\'aiInfo_' + boxId + '\')"><i class="fa-solid fa-xmark"></i> Reset</button>' +
              '</div>' +
              '<div id="aiInfo_' + boxId + '" class="file-info-text"></div>' +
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
// 4. DISPATCHER EDITOR TAB AKTIF (TAB 1–14: 5 SUB-TAB | TAB 15: INDUK)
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
                '<div class="pdca-notice"><i class="fa-solid fa-arrows-spin"></i><span><strong>Regulasi Acuan:</strong> ' + escapeHtml(t.reg) + '. Alur penuh: Instrumen Khusus &rarr; USG/F &rarr; PQCDSME &amp; 5 Whys &rarr; CARL &amp; 5W+2H &rarr; Implementasi &rarr; Monev Bulanan/TW &rarr; Evaluasi Pareto &rarr; SDCA &amp; Prototype.</span></div>' +
                subBar + bodyHtml +
                '<button type="button" class="btn btn-success" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / Ekspor PDF (' + escapeHtml(t.short) + ')</button>' +
            '</div>' +
        '</div>';
}

// ==========================================================================
// SUB-TAB I: UMUM, RINGKASAN EKSEKUTIF, MODE TIM, OPSI, CHECKPOINT & BAB I
// ==========================================================================

function buildSubtabUmumHtml(t, d) {
    var o = d.opts || {};
    var app = d.approvals || {};
    var isTim = (d.executionMode === 'tim');

    var teamHtml = isTim
        ? '<div class="form-group" style="margin-bottom:5px;"><label>Nama Tim Perbaikan (Tim Mutu Klaster / QCC)</label><input type="text" data-anc="b1-team" value="' + escapeHtml(d.team.namaTim || '') + '" oninput="setTabField(\'team.namaTim\',this.value,\'b1-team\')"></div>' +
          '<div class="section-head-inline"><label style="font-size:0.7rem;font-weight:700;color:#1e3a8a;">Anggota Tim &amp; Jabatan:</label><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addTeamMember()"><i class="fa-solid fa-plus"></i> Anggota</button></div>' +
          (d.team.members || []).map(function (m, idx) {
              return '<div class="team-member-row" data-anc="b1-team">' +
                  '<input type="text" value="' + escapeHtml(m.nama) + '" placeholder="Nama..." oninput="updateTeamMember(' + idx + ',\'nama\',this.value)">' +
                  '<input type="text" value="' + escapeHtml(m.jabatan) + '" placeholder="Peran..." oninput="updateTeamMember(' + idx + ',\'jabatan\',this.value)">' +
                  '<button type="button" class="btn btn-xs btn-danger" onclick="removeTeamMember(' + idx + ')"><i class="fa-solid fa-trash"></i></button>' +
              '</div>';
          }).join('')
        : '';

    return '' +
        '<div class="form-group"><label>Judul Dokumen Program &amp; Laporan Mutu</label><textarea rows="2" data-anc="anchor-kop" oninput="setTabField(\'judul\',this.value,\'anchor-kop\')">' + escapeHtml(d.judul) + '</textarea></div>' +
        '<div class="form-group"><label>Subjudul / Dasar Regulasi</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.subjudul) + '" oninput="setTabField(\'subjudul\',this.value,\'anchor-kop\')"></div>' +
        '<div class="form-row">' +
            '<div class="form-group"><label>Penanggung Jawab Klaster / Program</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.pj) + '" oninput="setTabField(\'pj\',this.value,\'anchor-kop\')"></div>' +
            '<div class="form-group"><label>Tanggal Penetapan</label><input type="date" data-anc="anchor-ttd" value="' + escapeHtml(d.tanggal) + '" oninput="setTabField(\'tanggal\',this.value,\'anchor-ttd\')"></div>' +
        '</div>' +
        '<div class="form-group"><label>Penyusun (Tampil di Cover)</label><input type="text" data-anc="anchor-cover" value="' + escapeHtml(d.penyusun) + '" oninput="setTabField(\'penyusun\',this.value,\'anchor-cover\')"></div>' +

        // RINGKASAN EKSEKUTIF (HALAMAN 1 MENYATU KOP & JUDUL)
        '<div class="builder-item" style="background:#f0fdf4; border-color:#86efac;" data-anc="anchor-ringkasan">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#065f46;"><i class="fa-solid fa-bolt"></i> Ringkasan Eksekutif (Hal. 1 Menyatu Kop)</label>' +
                '<div class="builder-actions">' +
                    '<button type="button" class="btn btn-xs btn-outline" onclick="setTabField(\'ringkasanNarasi\',\'\',\'anchor-ringkasan\',true)">Auto</button>' +
                    '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'ringkasan\',\'exec\')"><i class="fa-solid fa-sparkles"></i> AI Susun</button>' +
                '</div></div>' +
            '<textarea rows="3" data-anc="anchor-ringkasan" placeholder="Kosongkan agar narasi terisi otomatis dari data tab, atau klik AI Susun / tulis manual..." oninput="setTabField(\'ringkasanNarasi\',this.value,\'anchor-ringkasan\')">' + escapeHtml(d.ringkasanNarasi || '') + '</textarea>' +
            '<small class="help-text">Tabel metrik Ringkasan Eksekutif di atas narasi selalu terhitung otomatis mengikuti perubahan angka pada tab ini.</small>' +
        '</div>' +

        // MODE PELAKSANA (INDIVIDU / TIM)
        '<div class="builder-item" style="background:#eff6ff; border-color:#bfdbfe;">' +
            '<label class="section-label" style="color:#1e3a8a;"><i class="fa-solid fa-users-gear"></i> Bentuk Pelaksana (Individu / Tim)</label>' +
            '<div class="form-group" style="margin-bottom:6px;"><select data-anc="b1-team" onchange="setExecutionMode(this.value)">' +
                '<option value="individu"' + (!isTim ? ' selected' : '') + '>Kinerja Sendiri — PJ Klaster / Koordinator Program (Default)</option>' +
                '<option value="tim"' + (isTim ? ' selected' : '') + '>Kinerja Tim Perbaikan (Aktifkan Anggota Tim, Voting NGT &amp; Rapat Tim)</option>' +
            '</select></div>' + teamHtml +
        '</div>' +

        '<label class="section-label">Opsi Tata Letak Dokumen</label>' +
        '<div class="checkbox-stack">' +
            '<label class="check-option"><input type="checkbox"' + (o.showCover ? ' checked' : '') + ' onchange="setTabField(\'opts.showCover\',this.checked,\'anchor-cover\',true)"><span>Tampilkan Halaman Cover Resmi</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showKop ? ' checked' : '') + ' onchange="setTabField(\'opts.showKop\',this.checked,\'anchor-kop\',true)"><span>Tampilkan Kop Surat Resmi di Awal Naskah</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showPengesahan ? ' checked' : '') + ' onchange="setTabField(\'opts.showPengesahan\',this.checked,\'anchor-pengesahan\',true)"><span>Tampilkan Lembar Pengesahan Terpisah</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showDaftarIsi ? ' checked' : '') + ' onchange="setTabField(\'opts.showDaftarIsi\',this.checked,\'anchor-toc\',true)"><span>Tampilkan Daftar Isi Otomatis</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showRingkasan !== false ? ' checked' : '') + ' onchange="setTabField(\'opts.showRingkasan\',this.checked,\'anchor-ringkasan\',true)"><span><strong>Tampilkan Ringkasan Eksekutif (Hal. 1 Menyatu Kop)</strong></span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdAkhir ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdAkhir\',this.checked,\'anchor-ttd\',true)"><span>Tampilkan Blok Tanda Tangan Akhir</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showTtdDinkes ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdDinkes\',this.checked,\'anchor-ttd\',true)"><span>Sertakan Kolom Mengetahui Kepala Dinas (Opsional)</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (o.showFooter ? ' checked' : '') + ' onchange="setTabField(\'opts.showFooter\',this.checked,\'\',true)"><span>Tampilkan Footer Judul &amp; Nomor Halaman</span></label>' +
        '</div>' +

        '<label class="section-label"><i class="fa-solid fa-stamp"></i> Opsi 5 Lembar Persetujuan Manajemen</label>' +
        '<div class="checkbox-stack">' +
            '<label class="check-option"><input type="checkbox"' + (app.tema !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.tema\',this.checked,\'tqm-app-tema\',true)"><span>1. Persetujuan Penetapan Tema &amp; Time Line</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.akar !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.akar\',this.checked,\'tqm-app-akar\',true)"><span>2. Persetujuan Penetapan Akar Penyebab Dominan</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.planning !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.planning\',this.checked,\'tqm-app-plan\',true)"><span>3. Persetujuan Perencanaan 5W+2H &amp; Initial Goal</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.evaluasi !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.evaluasi\',this.checked,\'eval-app\',true)"><span>4. Persetujuan Evaluasi Tahunan (Pernyataan Berhasil)</span></label>' +
            '<label class="check-option"><input type="checkbox"' + (app.sdca !== false ? ' checked' : '') + ' onchange="setTabField(\'approvals.sdca\',this.checked,\'sdca-app\',true)"><span>5. Persetujuan Penetapan Standar Baru (SDCA)</span></label>' +
        '</div>' +

        babHeaderBarHtml(d, 'bab1', '<i class="fa-solid fa-book-open"></i> BAB I: Pendahuluan (Utuh Tanpa Pisah Sub-Bab)', 'portrait', 'bab1') +
        aiStageBoxHtml('bab1', 'bab1', 'AI Penyusun BAB I Pendahuluan (Latar Belakang, Tujuan, Manfaat & Dasar Hukum)', 'Tuliskan fokus masalah, capaian singkat, atau unggah dokumen profil/laporan (.xlsx/.pdf)...', true) +
        '<div class="form-group"><label>A. Latar Belakang</label><textarea rows="3" data-anc="b1-latar" oninput="setTabField(\'pendahuluan.latarBelakang\',this.value,\'b1-latar\')">' + escapeHtml(d.pendahuluan.latarBelakang) + '</textarea></div>' +
        '<div class="form-group"><label>B. Tujuan Umum &amp; Khusus</label><textarea rows="3" data-anc="b1-tujuan" oninput="setTabField(\'pendahuluan.tujuan\',this.value,\'b1-tujuan\')">' + escapeHtml(d.pendahuluan.tujuan) + '</textarea></div>' +
        '<div class="form-group"><label>C. Manfaat</label><textarea rows="3" data-anc="b1-manfaat" oninput="setTabField(\'pendahuluan.manfaat\',this.value,\'b1-manfaat\')">' + escapeHtml(d.pendahuluan.manfaat) + '</textarea></div>' +
        '<div class="form-group" style="margin-bottom:0;"><label>D. Dasar Hukum &amp; Regulasi</label><textarea rows="3" data-anc="b1-dasar" oninput="setTabField(\'pendahuluan.dasarHukum\',this.value,\'b1-dasar\')">' + escapeHtml(d.pendahuluan.dasarHukum) + '</textarea></div>';
}

function setExecutionMode(mode) {
    var d = state.tabs[currentTabId];
    if (!d) return;
    d.executionMode = (mode === 'tim') ? 'tim' : 'individu';
    renderActiveTabEditor();
    triggerPreviewRefresh(d.executionMode === 'tim' ? 'b1-team' : 'bab1');
}

function addTeamMember() {
    var d = state.tabs[currentTabId];
    d.team.members.push({ id: nextUid('tm'), nama: 'Anggota ' + (d.team.members.length + 1), jabatan: 'Anggota', ikutVoting: true });
    renderActiveTabEditor();
    triggerPreviewRefresh('b1-team');
}

function removeTeamMember(idx) {
    state.tabs[currentTabId].team.members.splice(idx, 1);
    renderActiveTabEditor();
    triggerPreviewRefresh('b1-team');
}

function updateTeamMember(idx, key, val) {
    var m = state.tabs[currentTabId].team.members[idx];
    if (m) m[key] = val;
    schedulePreviewUpdate('b1-team');
}

// ==========================================================================
// SUB-TAB II: INSTRUMEN KHUSUS MUTU + MASALAH POTENSIAL + IDENTIFIKASI + USG/F
// ==========================================================================

function buildSpecSchemaEditorHtml(d, secKey) {
    var sc = SPEC_SCHEMAS[secKey];
    if (!sc) return '';
    var rows = d.specs[secKey] || (d.specs[secKey] = []);
    applySpecSchemaCalc(secKey, rows);
    var anc = 'sec-' + secKey;

    var html = '<div class="builder-item" data-anc="' + anc + '">' +
        '<div class="section-head-inline">' +
            '<label class="section-label"><i class="fa-solid fa-table-list"></i> ' + escapeHtml(sc.title) + ' (' + rows.length + ')</label>' +
            '<div class="builder-actions">' +
                orientSelectHtml(d, 'sec_' + secKey, sc.orient, anc, true, 'bab2') +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'spec:' + secKey + '\',\'spec_' + secKey + '\')" title="Isi otomatis dengan AI"><i class="fa-solid fa-wand-magic-sparkles"></i> AI</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addSpecRow(\'' + secKey + '\')"><i class="fa-solid fa-plus"></i></button>' +
            '</div>' +
        '</div>';

    if (rows.length === 0) {
        return html + '<small class="help-text" style="font-style:italic;">Belum ada baris. Klik + atau tombol AI.</small></div>';
    }

    rows.forEach(function (r, idx) {
        var rAnc = anc + '-' + idx;
        html += '<div class="builder-item-white" data-anc="' + rAnc + '">' +
            '<div class="builder-item-header"><span>Baris #' + (idx + 1) + '</span><div class="builder-actions">';
        if (idx > 0) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveSpecRow(\'' + secKey + '\',' + idx + ',-1)"><i class="fa-solid fa-arrow-up"></i></button>';
        if (idx < rows.length - 1) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveSpecRow(\'' + secKey + '\',' + idx + ',1)"><i class="fa-solid fa-arrow-down"></i></button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeSpecRow(\'' + secKey + '\',' + idx + ')"><i class="fa-solid fa-trash"></i></button></div></div>';

        var numGroup = [];
        function flushNums() {
            if (!numGroup.length) return;
            html += '<div class="' + (numGroup.length >= 4 ? 'score-grid-4' : (numGroup.length === 3 ? 'form-row-3' : 'form-row')) + '" style="margin-bottom:5px;">' + numGroup.join('') + '</div>';
            numGroup = [];
        }

        sc.fields.forEach(function (f) {
            var val = r[f.k] !== undefined && r[f.k] !== null ? r[f.k] : '';
            if (f.t === 'num') {
                numGroup.push('<div class="score-box"><label>' + escapeHtml(f.l) + '</label>' +
                    '<input type="number" step="any"' + (f.min !== undefined ? ' min="' + f.min + '"' : '') + (f.max !== undefined ? ' max="' + f.max + '"' : '') +
                    ' data-anc="' + rAnc + '" value="' + escapeHtml(val) + '" onchange="updateSpecField(\'' + secKey + '\',' + idx + ',\'' + f.k + '\',this.value,true)"></div>');
                return;
            }
            flushNums();
            if (f.t === 'chk') {
                html += '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox" data-anc="' + rAnc + '"' + (val ? ' checked' : '') + ' onchange="updateSpecField(\'' + secKey + '\',' + idx + ',\'' + f.k + '\',this.checked,true)"><span>' + escapeHtml(f.l) + '</span></label>';
            } else if (f.t === 'ro') {
                html += '<div class="form-group" style="margin-bottom:5px;"><label>' + escapeHtml(f.l) + '</label><input type="text" readonly class="money-display" data-anc="' + rAnc + '" value="' + escapeHtml(val) + '"></div>';
            } else if (f.t === 'sel') {
                var opts = (f.opts || []).map(function (o) {
                    return '<option value="' + escapeHtml(o) + '"' + (val === o ? ' selected' : '') + '>' + escapeHtml(o) + '</option>';
                }).join('');
                html += '<div class="form-group" style="margin-bottom:5px;"><label>' + escapeHtml(f.l) + '</label><select data-anc="' + rAnc + '" onchange="updateSpecField(\'' + secKey + '\',' + idx + ',\'' + f.k + '\',this.value,true)">' + opts + '</select></div>';
            } else if (f.t === 'ta') {
                html += '<div class="form-group" style="margin-bottom:5px;"><label>' + escapeHtml(f.l) + '</label><textarea rows="2" data-anc="' + rAnc + '" oninput="updateSpecField(\'' + secKey + '\',' + idx + ',\'' + f.k + '\',this.value,false)">' + escapeHtml(val) + '</textarea></div>';
            } else {
                html += '<div class="form-group" style="margin-bottom:5px;"><label>' + escapeHtml(f.l) + '</label><input type="text" data-anc="' + rAnc + '" value="' + escapeHtml(val) + '" oninput="updateSpecField(\'' + secKey + '\',' + idx + ',\'' + f.k + '\',this.value,false)"></div>';
            }
        });
        flushNums();
        html += '</div>';
    });
    return html + '</div>';
}

function addSpecRow(secKey) {
    var d = state.tabs[currentTabId], sc = SPEC_SCHEMAS[secKey];
    if (!d || !sc) return;
    var row = { id: nextUid('sp') };
    sc.fields.forEach(function (f) {
        row[f.k] = f.t === 'chk' ? false : (f.t === 'sel' ? (f.opts[0] || '') : (f.t === 'num' ? (f.min || 0) : ''));
    });
    d.specs[secKey].push(row);
    applySpecSchemaCalc(secKey, d.specs[secKey]);
    renderActiveTabEditor();
    triggerPreviewRefresh('sec-' + secKey + '-' + (d.specs[secKey].length - 1));
}

function removeSpecRow(secKey, idx) {
    var d = state.tabs[currentTabId];
    d.specs[secKey].splice(idx, 1);
    applySpecSchemaCalc(secKey, d.specs[secKey]);
    renderActiveTabEditor();
    triggerPreviewRefresh('sec-' + secKey);
}

function moveSpecRow(secKey, idx, delta) {
    var arr = state.tabs[currentTabId].specs[secKey], t = idx + delta;
    if (t < 0 || t >= arr.length) return;
    var tmp = arr[idx]; arr[idx] = arr[t]; arr[t] = tmp;
    renderActiveTabEditor();
    triggerPreviewRefresh('sec-' + secKey + '-' + t);
}

function updateSpecField(secKey, idx, key, val, rerender) {
    var arr = state.tabs[currentTabId].specs[secKey];
    if (!arr || !arr[idx]) return;
    arr[idx][key] = val;
    applySpecSchemaCalc(secKey, arr);
    var anc = 'sec-' + secKey + '-' + idx;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anc); }
    else schedulePreviewUpdate(anc);
}

function buildSubtabInstrumenHtml(t, d) {
    var specHtml = (t.secs || []).map(function (k) { return buildSpecSchemaEditorHtml(d, k); }).join('');
    var uMeta = getUsgRankedMeta(d.usg);
    var isUsgf = (d.usg.method === 'usgf');

    var potHtml = (d.potensial || []).map(function (r, i) {
        var anc = 'tqm-pot-' + i;
        var sOpts = SUMBER_MASALAH_OPTS.map(function (o) {
            return '<option value="' + escapeHtml(o) + '"' + (r.sumber === o ? ' selected' : '') + '>' + escapeHtml(o) + '</option>';
        }).join('');
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Potensial #' + (i + 1) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'potensial\',' + i + ',\'tqm-pot\')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row" style="margin-bottom:5px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Sumber Data</label><select data-anc="' + anc + '" onchange="updTqmArr(\'potensial\',' + i + ',\'sumber\',this.value,\'' + anc + '\',false)">' + sOpts + '</select></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Klaster / Unit</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.klaster) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'klaster\',this.value,\'' + anc + '\',false)"></div>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:5px;"><label>Uraian Masalah Potensial</label><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'potensial\',' + i + ',\'uraian\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.uraian) + '</textarea></div>' +
            '<div class="form-row-3" style="margin-bottom:5px;">' +
                '<div><label style="font-size:0.65rem;font-weight:600;">Target</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.target) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'target\',this.value,\'' + anc + '\',false)"></div>' +
                '<div><label style="font-size:0.65rem;font-weight:600;">Capaian</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.capaian) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'capaian\',this.value,\'' + anc + '\',false)"></div>' +
                '<div><label style="font-size:0.65rem;font-weight:600;">Gap</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.gap) + '" oninput="updTqmArr(\'potensial\',' + i + ',\'gap\',this.value,\'' + anc + '\',false)"></div>' +
            '</div>' +
            '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (r.masukIdentifikasi ? ' checked' : '') + ' onchange="updTqmArr(\'potensial\',' + i + ',\'masukIdentifikasi\',this.checked,\'' + anc + '\',true)"><span>Masuk Tahap Identifikasi &amp; Prioritas USG/USGF</span></label>' +
        '</div>';
    }).join('');

    var identHtml = (d.identifikasi || []).map(function (r, i) {
        var anc = 'tqm-ident-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Identifikasi #' + (i + 1) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'identifikasi\',' + i + ',\'tqm-ident\')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row" style="margin-bottom:5px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Sumber</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.sumber) + '" oninput="updTqmArr(\'identifikasi\',' + i + ',\'sumber\',this.value,\'' + anc + '\',false)"></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Klaster / Unit</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.klaster) + '" oninput="updTqmArr(\'identifikasi\',' + i + ',\'klaster\',this.value,\'' + anc + '\',false)"></div>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:5px;"><label>Pernyataan Masalah</label><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'identifikasi\',' + i + ',\'masalah\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.masalah) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Dampak Jika Tidak Ditangani</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.dampak) + '" oninput="updTqmArr(\'identifikasi\',' + i + ',\'dampak\',this.value,\'' + anc + '\',false)"></div>' +
        '</div>';
    }).join('');

    var usgHtml = (d.usg.rows || []).map(function (r, i) {
        var rk = uMeta.rankByIdx[i], sc = uMeta.scoreByIdx[i], anc = 'tqm-usg-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Masalah #' + (i + 1) + '</span><div class="builder-actions">' +
                '<span class="score-total-pill' + (rk === 1 ? ' is-top' : '') + '">Skor: ' + sc + ' | Rank #' + rk + '</span>' +
                '<button type="button" class="btn btn-xs btn-danger" onclick="removeUsgRow(' + i + ')"><i class="fa-solid fa-trash"></i></button>' +
            '</div></div>' +
            '<div class="form-group" style="margin-bottom:5px;"><label>Uraian Masalah</label><textarea rows="2" data-anc="' + anc + '" oninput="updUsgRow(' + i + ',\'masalah\',this.value,false)">' + escapeHtml(r.masalah) + '</textarea></div>' +
            '<div class="' + (isUsgf ? 'score-grid-4' : 'form-row-3') + '" style="margin-bottom:5px;">' +
                '<div class="score-box"><label>U (1-5)</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.u) + '" onchange="updUsgRow(' + i + ',\'u\',this.value,true)"></div>' +
                '<div class="score-box"><label>S (1-5)</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.s) + '" onchange="updUsgRow(' + i + ',\'s\',this.value,true)"></div>' +
                '<div class="score-box"><label>G (1-5)</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.g) + '" onchange="updUsgRow(' + i + ',\'g\',this.value,true)"></div>' +
                (isUsgf ? '<div class="score-box"><label>F (1-5)</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r.f) + '" onchange="updUsgRow(' + i + ',\'f\',this.value,true)"></div>' : '') +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Justifikasi Skoring</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.keterangan) + '" oninput="updUsgRow(' + i + ',\'keterangan\',this.value,false)"></div>' +
        '</div>';
    }).join('');

    return babHeaderBarHtml(d, 'bab2', '<i class="fa-solid fa-magnifying-glass-chart"></i> BAB II: Instrumen Khusus &amp; Prioritas Masalah', 'landscape', 'bab2') +
        specHtml +
        aiStageBoxHtml('masalah_potensial', 'pot', 'AI Ekstrak Masalah Potensial (Dari Instrumen / Upload Excel & PDF)', 'Tempel data capaian, hasil audit, SKM, atau unggah file .xlsx/.pdf...', true) +
        '<div class="builder-item" data-anc="tqm-pot">' +
            '<div class="section-head-inline"><label class="section-label">1. Daftar Masalah Potensial (' + d.potensial.length + ')</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_pot', 'landscape', 'tqm-pot', true, 'bab2') +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addMasalahPotensial()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' + (potHtml || '<small class="help-text">Belum ada data.</small>') +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-ident">' +
            '<div class="section-head-inline"><label class="section-label">2. Identifikasi Masalah (' + d.identifikasi.length + ')</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_ident', 'landscape', 'tqm-ident', true, 'bab2') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncIdentifikasiFromPotensial()">Tarik Potensial</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'identifikasi_usg\',\'ident\')">AI</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addIdentifikasiMasalah()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' + (identHtml || '<small class="help-text">Klik Tarik Potensial.</small>') +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-usg">' +
            '<div class="section-head-inline"><label class="section-label">3. Prioritas Masalah (USG / USGF)</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_usg', 'landscape', 'tqm-usg', true, 'bab2') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncUsgFromIdentifikasi()">Tarik</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'usg_score\',\'usg\')">AI Skor</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addUsgRow()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' +
            '<div class="form-row" style="margin-bottom:6px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Metode</label><select data-anc="tqm-usg" onchange="setTabField(\'usg.method\',this.value,\'tqm-usg\',true)"><option value="usgf"' + (isUsgf ? ' selected' : '') + '>USGF (+Feasibility)</option><option value="usg"' + (!isUsgf ? ' selected' : '') + '>USG</option></select></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Rumus</label><select data-anc="tqm-usg" onchange="setTabField(\'usg.formula\',this.value,\'tqm-usg\',true)"><option value="sum"' + (d.usg.formula !== 'mul' ? ' selected' : '') + '>Penjumlahan (+)</option><option value="mul"' + (d.usg.formula === 'mul' ? ' selected' : '') + '>Perkalian (&times;)</option></select></div>' +
            '</div>' + (usgHtml || '<small class="help-text">Klik Tarik dari Identifikasi.</small>') +
        '</div>';
}

// ==========================================================================
// SUB-TAB III: TEMA, PQCDSME, TIME LINE PLAN, AKAR 5 WHYS, NGT, PIE, CARL, 5W+2H & GOAL
// ==========================================================================

function buildSubtabAnalisisHtml(t, d) {
    var uMeta = getUsgRankedMeta(d.usg);
    var rank1Txt = uMeta.topIdx >= 0 ? d.usg.rows[uMeta.topIdx].masalah : 'Belum ada Peringkat #1 di Sub-Tab II';
    var isTim = (d.executionMode === 'tim');
    var pd = getDominanProporsiData(d.verifikasi.rows);
    var cov = getSolusiCoverageSummary(d.verifikasi.rows, d.solusi);
    var carlMeta = getCarlRankedMeta(d.solusi);

    // PQCDSME
    var pqHtml = (d.pqcdsme.items || []).map(function (it, i) {
        var def = PQCDSME_DEFS[i] || { kode: it.kode, nama: it.kode };
        var rOpts = PQCDSME_RELEVANSI_OPTS.map(function (o) { return '<option value="' + o + '"' + (it.relevansi === o ? ' selected' : '') + '>' + o + '</option>'; }).join('');
        return '<div class="pq-card" data-anc="tqm-pqcdsme">' +
            '<div class="builder-item-header" style="margin-bottom:4px;"><span><span class="pq-badge">' + escapeHtml(def.kode) + '</span> ' + escapeHtml(def.nama) + '</span>' +
                '<select style="width:auto;padding:2px 5px;font-size:0.66rem;" onchange="updPqField(' + i + ',\'relevansi\',this.value,true)">' + rOpts + '</select></div>' +
            '<div class="form-row">' +
                '<textarea rows="2" placeholder="Kondisi saat ini..." oninput="updPqField(' + i + ',\'kondisiSaatIni\',this.value,false)">' + escapeHtml(it.kondisiSaatIni) + '</textarea>' +
                '<textarea rows="2" placeholder="Target kontribusi tema..." oninput="updPqField(' + i + ',\'targetKontribusi\',this.value,false)">' + escapeHtml(it.targetKontribusi) + '</textarea>' +
            '</div></div>';
    }).join('');

    // TIME LINE RENCANA
    var tlPlanHtml = (d.timeline.rows || []).map(function (r, i) {
        var pills = (d.timeline.periodLabels || MONTH_SHORT).map(function (lb, p) {
            var chk = !!(r.planSlots && r.planSlots[p]);
            return '<label class="tl-slot-pill' + (chk ? ' is-plan' : '') + '"><input type="checkbox" data-anc="tqm-tl-plan"' + (chk ? ' checked' : '') + ' onchange="toggleTlSlot(' + i + ',' + p + ',false,this.checked)">' + escapeHtml(lb) + '</label>';
        }).join('');
        return '<div class="builder-item-white" style="padding:6px;" data-anc="tqm-tl-plan"><div class="builder-item-header" style="margin-bottom:3px;"><span><span class="status-chip is-code">' + escapeHtml(r.bab) + '</span> ' + escapeHtml(r.tahapan) + '</span></div><div class="tl-slot-grid">' + pills + '</div></div>';
    }).join('');

    // AKAR 5 WHYS
    var akarMethod = d.akar.method || 'fishbone';
    var akarHtml = (d.akar.branches || []).map(function (br, i) {
        var deep = getBranchDeepestWhy(br), anc = 'tqm-akar-' + i;
        var catHtml = akarMethod === 'fishbone'
            ? '<select data-anc="' + anc + '" onchange="updAkarBranch(' + i + ',\'kategori\',this.value,true)">' + FISHBONE_CATS.map(function (c) { return '<option value="' + c + '"' + (br.kategori === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>'
            : '<input type="text" data-anc="' + anc + '" value="' + escapeHtml(br.faktor || br.kategori || '') + '" oninput="updAkarBranch(' + i + ',\'faktor\',this.value,false)">';
        var whys = [1, 2, 3, 4, 5].map(function (w) {
            return '<div class="why-step-row"><div class="why-step-lbl' + (deep.level === w ? ' is-deepest' : '') + '">Why ' + w + '</div>' +
                '<input type="text" data-anc="' + anc + '" value="' + escapeHtml(br['w' + w] || '') + '" placeholder="Mengapa ke-' + w + '..." oninput="updAkarBranch(' + i + ',\'w' + w + '\',this.value,false)"></div>';
        }).join('');
        return '<div class="akar-branch-card" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span><span class="status-chip is-code">' + escapeHtml(br.kode || ('A' + (i + 1))) + '</span> Cabang 5 Whys #' + (i + 1) + '</span>' +
                '<button type="button" class="btn btn-xs btn-danger" onclick="removeAkarBranch(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row" style="margin-bottom:5px;"><div class="form-group" style="margin-bottom:0;"><label>Kategori / Faktor</label>' + catHtml + '</div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Kode</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(br.kode) + '" oninput="updAkarBranch(' + i + ',\'kode\',this.value,false)"></div></div>' +
            whys + '<div class="duri-terkecil-preview"><strong>Duri Terkecil (W' + (deep.level || '-') + '):</strong> ' + escapeHtml(deep.text || '-') + '</div>' +
        '</div>';
    }).join('');

    // NGT KHUSUS MODE TIM
    var ngtBlock = '';
    if (isTim) {
        var ngtMeta = computeNgtRanking(d.ngt, d.team);
        var ngtTbl = (d.ngt.rows || []).length ? '<div class="ngt-editor-scroll"><table class="ngt-editor-table"><thead><tr><th>Kode</th><th>Akar Diduga</th>' +
            ngtMeta.voters.map(function (v) { return '<th>' + escapeHtml(v.nama.split(' ')[0]) + '</th>'; }).join('') + '<th>Tot</th><th>Hasil</th></tr></thead><tbody>' +
            d.ngt.rows.map(function (r, idx) {
                var win = !!ngtMeta.selectedByIdx[idx];
                return '<tr class="' + (win ? 'is-ngt-win' : '') + '"><td style="text-align:center;font-weight:700;">' + escapeHtml(r.kode) + '</td><td>' + escapeHtml((r.penyebab || '').slice(0, 46)) + '</td>' +
                    ngtMeta.voters.map(function (v) { return '<td><input type="number" min="0" max="20" value="' + ((r.scores && r.scores[v.id]) || 0) + '" onchange="updNgtScore(' + idx + ',\'' + escapeHtml(v.id) + '\',this.value)"></td>'; }).join('') +
                    '<td style="text-align:center;font-weight:700;">' + (ngtMeta.totalByIdx[idx] || 0) + '</td><td>' + (win ? 'Terpilih' : '-') + '</td></tr>';
            }).join('') + '</tbody></table></div>' : '';
        ngtBlock = '<div class="builder-item" style="background:#fffbeb; border-color:#fcd34d;" data-anc="tqm-ngt">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#92400e;">Voting NGT Tim (Khusus Mode Tim)</label>' +
                '<div class="builder-actions">' + orientSelectHtml(d, 'tqm_ngt', 'landscape', 'tqm-ngt', true, 'bab3') + '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_ngt_ai\',\'ngt\')">AI NGT</button></div></div>' +
            '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox"' + (d.ngt.enabled ? ' checked' : '') + ' onchange="setTabField(\'ngt.enabled\',this.checked,\'tqm-ngt\',true)"><span>Gunakan Voting NGT untuk menyaring penyebab dominan</span></label>' +
            (d.ngt.enabled ? ('<div class="form-row" style="margin-bottom:5px;"><button type="button" class="btn btn-xs btn-outline" onclick="syncNgtFromAkar()">Tarik Duri Terkecil</button><button type="button" class="btn btn-xs btn-primary" onclick="applyNgtWinnersToVerifikasi()">Terapkan ke Verifikasi</button></div>' + ngtTbl) : '') +
        '</div>';
    }

    // VERIFIKASI & PIE 100%
    var vOpts = VERIF_KESIMPULAN_OPTS[d.verifikasi.method || 'lapangan'];
    var verifHtml = (d.verifikasi.rows || []).map(function (r, i) {
        var anc = 'tqm-verif-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span><span class="status-chip is-code">' + escapeHtml(r.kode) + '</span> ' + escapeHtml(r.kategori) + '</span><span class="status-chip ' + (r.terbuktiDominan ? 'is-final' : 'is-tunda') + '">' + (r.terbuktiDominan ? 'Dominan' : 'Bukan') + '</span></div>' +
            '<div class="form-group" style="margin-bottom:5px;"><label>Akar Penyebab Diduga Dominan</label><textarea rows="2" data-anc="' + anc + '" oninput="updVerifRow(' + i + ',\'penyebabDiduga\',this.value,false)">' + escapeHtml(r.penyebabDiduga) + '</textarea></div>' +
            '<div class="form-row" style="margin-bottom:5px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Kesimpulan</label><select data-anc="' + anc + '" onchange="onVerifKesimpulanChange(' + i + ',this.value)">' + vOpts.map(function (o) { return '<option value="' + o + '"' + (r.kesimpulan === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Proporsi Pie (%)</label><input type="number" min="0" max="100" data-anc="tqm-pie"' + (!r.terbuktiDominan ? ' disabled' : '') + ' value="' + (r.terbuktiDominan ? (r.proporsi || 0) : 0) + '" onchange="updVerifRow(' + i + ',\'proporsi\',parseFloat(this.value)||0,true)"></div>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Fakta Lapangan / Besaran Gap</label><textarea rows="2" data-anc="' + anc + '" oninput="updVerifRow(' + i + ',\'faktaGap\',this.value,false)">' + escapeHtml(r.faktaGap) + '</textarea></div>' +
        '</div>';
    }).join('');

    // COVERAGE SOLUSI CARL
    var covHtml = cov.length ? '<div class="rank1-info-banner" style="background:#f8fafc;border-color:#cbd5e1;border-left-color:#2563eb;color:#0f172a;">' +
        '<div style="font-weight:700;margin-bottom:3px;">Cakupan Solusi per Akar Dominan (Wajib &ge;2 Alt &amp; &ge;1 Terpilih):</div>' +
        cov.map(function (c) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:2px;"><span>' + escapeHtml(c.penyebab.slice(0, 44)) + ' (' + escapeHtml(c.kode) + ')</span><span class="status-chip ' + (c.ok ? 'is-final' : 'is-draft') + '">' + c.altCount + ' Alt, ' + c.selectedCount + ' Pilih</span></div>';
        }).join('') + '</div>' : '';

    var solHtml = (d.solusi || []).map(function (r, i) {
        var anc = 'tqm-sol-' + i, sc = carlMeta.scoreByIdx[i], rk = carlMeta.rankByIdx[i];
        return '<div class="builder-item-white" style="' + (r.terpilih ? 'border-left:3px solid #10b981;' : '') + '" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Alt #' + (i + 1) + ' <span class="status-chip ' + (r.terpilih ? 'is-final' : 'is-draft') + '">' + (r.terpilih ? 'TERPILIH' : 'Pembanding') + '</span></span>' +
                '<div class="builder-actions"><span class="score-total-pill' + (rk === 1 ? ' is-top' : '') + '">CARL: ' + sc + ' | #' + rk + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'solusi\',' + i + ',\'tqm-sol\')"><i class="fa-solid fa-trash"></i></button></div></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Akar Penyebab Dominan (' + escapeHtml(r.kodeAkar || '-') + ')</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.akarRef || '') + '" oninput="updTqmArr(\'solusi\',' + i + ',\'akarRef\',this.value,\'' + anc + '\',false)"></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Alternatif Solusi</label><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'solusi\',' + i + ',\'alternatif\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.alternatif) + '</textarea></div>' +
            '<div class="score-grid-4" style="margin-bottom:4px;">' +
                ['c', 'a', 'r', 'l'].map(function (k) { return '<div class="score-box"><label>' + k.toUpperCase() + '</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r[k]) + '" onchange="updTqmArr(\'solusi\',' + i + ',\'' + k + '\',clampScore(this.value),\'' + anc + '\',true)"></div>'; }).join('') +
            '</div>' +
            '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (r.terpilih ? ' checked' : '') + ' onchange="updTqmArr(\'solusi\',' + i + ',\'terpilih\',this.checked,\'' + anc + '\',true)"><span><strong>Tetapkan sebagai Solusi Terpilih</strong></span></label>' +
        '</div>';
    }).join('');

    // RENCANA 5W+2H
    var p5Html = (d.plan5w2h || []).map(function (r, i) {
        var anc = 'tqm-5w2h-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>5W+2H #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'plan5w2h\',' + i + ',\'tqm-5w2h\')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>What (Perbaikan Akar Dominan)</label><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'what\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.what) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Why (Mengacu Duri Besar / Pangkal)</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.why) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'why\',this.value,\'' + anc + '\',false)"></div>' +
            '<div class="form-row" style="margin-bottom:4px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Who</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.who) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'who\',this.value,\'' + anc + '\',false)"></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>When</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.when) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'when\',this.value,\'' + anc + '\',false)"></div>' +
            '</div>' +
            '<div class="form-row" style="margin-bottom:4px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Where</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.where) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'where\',this.value,\'' + anc + '\',false)"></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>How Much (Biaya)</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.howMuch) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'howMuch\',this.value,\'' + anc + '\',false)"></div>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>How (Metode Pelaksanaan)</label><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'how\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.how) + '</textarea></div>' +
            '<div class="inter-target-box">' +
                '<div class="form-group" style="margin-bottom:4px;"><label style="color:#065f46;">Intermediate Target</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.intermediateTarget) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'intermediateTarget\',this.value,\'' + anc + '\',false)"></div>' +
                '<div class="form-row-3">' +
                    '<div><label style="font-size:0.64rem;">Base</label><input type="number" step="any" data-anc="' + anc + '" value="' + (r.interSebelum || 0) + '" onchange="updTqmArr(\'plan5w2h\',' + i + ',\'interSebelum\',parseFloat(this.value)||0,\'' + anc + '\',false)"></div>' +
                    '<div><label style="font-size:0.64rem;">Target</label><input type="number" step="any" data-anc="' + anc + '" value="' + (r.interTarget || 100) + '" onchange="updTqmArr(\'plan5w2h\',' + i + ',\'interTarget\',parseFloat(this.value)||0,\'' + anc + '\',false)"></div>' +
                    '<div><label style="font-size:0.64rem;">Satuan</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.interSatuan || '%') + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'interSatuan\',this.value,\'' + anc + '\',false)"></div>' +
                '</div>' +
            '</div>' +
        '</div>';
    }).join('');

    var ig = d.initialGoal || { smart: {} };

    return babHeaderBarHtml(d, 'bab3', '<i class="fa-solid fa-fish-fins"></i> BAB III: Tema, PQCDSME, Akar 5 Whys &amp; Verifikasi', 'landscape', 'bab3') +
        '<div class="builder-item" data-anc="tqm-rumusan">' +
            '<div class="section-head-inline"><label class="section-label">1. Rumusan Masalah (#1), Tema &amp; Judul</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_rumusan', 'portrait', 'tqm-rumusan', true, 'bab3') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="pullTopUsgToPerumusan()">Tarik #1</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'perumusan_smart\',\'rum\')">AI</button>' +
            '</div></div>' +
            '<div class="rank1-info-banner"><strong>Peringkat #1:</strong> ' + escapeHtml(rank1Txt) + '</div>' +
            '<div class="form-group"><label>Rumusan Masalah (4W+1H)</label><textarea rows="2" data-anc="tqm-rumusan" oninput="setTabField(\'perumusan.rumusanMasalah\',this.value,\'tqm-rumusan\')">' + escapeHtml(d.perumusan.rumusanMasalah) + '</textarea></div>' +
            '<div class="form-group"><label>Tema Perbaikan (Tercetak di Persetujuan Manajemen)</label><input type="text" data-anc="tqm-rumusan" value="' + escapeHtml(d.perumusan.temaPerbaikan) + '" oninput="setTabField(\'perumusan.temaPerbaikan\',this.value,\'tqm-rumusan\')"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Judul Proyek Perbaikan</label><input type="text" data-anc="tqm-rumusan" value="' + escapeHtml(d.perumusan.judulPerbaikan) + '" oninput="setTabField(\'perumusan.judulPerbaikan\',this.value,\'tqm-rumusan\')"></div>' +
        '</div>' +

        // PQCDSME
        '<div class="builder-item" style="background:#f5f3ff;border-color:#ddd6fe;" data-anc="tqm-pqcdsme">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#5b21b6;">2. Analisis Unsur PQCDSME</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_pqcdsme', 'portrait', 'tqm-pqcdsme', true, 'bab3') +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_pqcdsme_ai\',\'pq\')">AI PQCDSME</button>' +
            '</div></div>' +
            '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox"' + (d.pqcdsme.show ? ' checked' : '') + ' onchange="setTabField(\'pqcdsme.show\',this.checked,\'tqm-pqcdsme\',true)"><span>Tampilkan Tabel PQCDSME</span></label>' +
            (d.pqcdsme.show ? '<textarea rows="2" style="margin-bottom:5px;" data-anc="tqm-pqcdsme" oninput="setTabField(\'pqcdsme.ringkasan\',this.value,\'tqm-pqcdsme\')">' + escapeHtml(d.pqcdsme.ringkasan) + '</textarea>' + pqHtml : '') +
        '</div>' +

        // TIME LINE RENCANA
        '<div class="builder-item" style="background:#f0fdf4;border-color:#bbf7d0;" data-anc="tqm-tl-plan">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#166534;">3. Time Line Rencana (Bab I–VIII)</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_tl_plan', 'landscape', 'tqm-tl-plan', true, 'bab3') +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_timeline_rencana_ai\',\'tlp\')">AI Time Line</button>' +
            '</div></div>' +
            '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox"' + (d.timeline.showPlan ? ' checked' : '') + ' onchange="setTabField(\'timeline.showPlan\',this.checked,\'tqm-tl-plan\',true)"><span>Tampilkan Time Line Rencana Berwarna</span></label>' +
            (d.timeline.showPlan ? tlPlanHtml : '') +
        '</div>' +

        // AKAR PENYEBAB (1 METODE + 5 WHYS)
        '<div class="builder-item" data-anc="tqm-akar">' +
            '<div class="section-head-inline"><label class="section-label">4. Analisis Akar Penyebab (Diagram + Tabel 5 Whys)</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_akar', 'landscape', 'tqm-akar', true, 'bab3') +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'akar_penyebab\',\'akar\')">AI 5 Whys</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addAkarBranch()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' +
            '<div class="form-group" style="margin-bottom:5px;"><label>Metode Analisis Akar</label><select data-anc="tqm-akar" onchange="setTabField(\'akar.method\',this.value,\'tqm-akar\',true)">' +
                '<option value="fishbone"' + (akarMethod === 'fishbone' ? ' selected' : '') + '>Fishbone 5M+1E (Menyatu 5 Whys)</option>' +
                '<option value="tree"' + (akarMethod === 'tree' ? ' selected' : '') + '>Pohon Masalah (Menyatu 5 Whys)</option>' +
                '<option value="rca"' + (akarMethod === 'rca' ? ' selected' : '') + '>Root Cause Analysis / RCA (Menyatu 5 Whys)</option>' +
            '</select></div>' +
            '<div class="form-group" style="margin-bottom:5px;"><label>Kepala Ikan / Masalah Inti</label><input type="text" data-anc="tqm-akar" value="' + escapeHtml(d.akar.head) + '" oninput="setTabField(\'akar.head\',this.value,\'tqm-akar\')"></div>' +
            (akarMethod === 'tree' ? '<div class="form-group" style="margin-bottom:5px;"><label>Dampak / Akibat (1 poin/baris)</label><textarea rows="2" data-anc="tqm-akar" oninput="setTabField(\'akar.treeDampak\',this.value,\'tqm-akar\')">' + escapeHtml(d.akar.treeDampak) + '</textarea></div>' : '') +
            akarHtml +
        '</div>' + ngtBlock +

        // VERIFIKASI & PIE CHART 100%
        '<div class="builder-item" data-anc="tqm-verif">' +
            '<div class="section-head-inline"><label class="section-label">5. Verifikasi Akar Dominan &amp; Pie Chart (100%)</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_verif', 'landscape', 'tqm-verif', true, 'bab3') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncVerifikasiFromAkar()">Tarik</button>' +
                '<button type="button" class="btn btn-xs btn-ghost" onclick="normalizeDominanProporsi()">100%</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'verifikasi_akar\',\'verif\')">AI Uji</button>' +
            '</div></div>' +
            '<div class="section-head-inline" style="margin-bottom:5px;"><span class="status-chip ' + (Math.abs(pd.rawSum - 100) < 0.2 ? 'is-final' : 'is-draft') + '">Total Proporsi: ' + formatNumberID(pd.rawSum) + '% (' + pd.slices.length + ' Akar)</span>' +
                '<select style="width:auto;padding:2px 5px;font-size:0.66rem;" onchange="setVerifMethod(this.value)"><option value="lapangan"' + (d.verifikasi.method !== 'korelasi' ? ' selected' : '') + '>Uji Fakta Lapangan</option><option value="korelasi"' + (d.verifikasi.method === 'korelasi' ? ' selected' : '') + '>Uji Korelasi</option></select></div>' +
            verifHtml +
            '<div class="form-group" style="margin-bottom:0;"><label>Kesimpulan Akar Penyebab Terbukti Dominan</label><textarea rows="2" data-anc="tqm-verif" oninput="setTabField(\'verifikasi.kesimpulan\',this.value,\'tqm-verif\')">' + escapeHtml(d.verifikasi.kesimpulan) + '</textarea></div>' +
        '</div>' +

        // BAB IV: SOLUSI CARL, 5W+2H & INITIAL GOAL SMART
        babHeaderBarHtml(d, 'bab4', '<i class="fa-solid fa-lightbulb"></i> BAB IV: Solusi CARL, Rencana 5W+2H &amp; Initial Goal', 'landscape', 'bab4') +
        '<div class="builder-item" data-anc="tqm-sol">' +
            '<div class="section-head-inline"><label class="section-label">1. Alternatif Solusi CARL (&ge;2 / Akar Dominan)</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_sol', 'landscape', 'tqm-sol', true, 'bab4') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncSolusiFromDominan()">Tarik</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'solusi_carl\',\'sol\')">AI CARL</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addSolusiRow()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' + covHtml + solHtml +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-5w2h">' +
            '<div class="section-head-inline"><label class="section-label">2. Rencana Perbaikan 5W+2H &amp; Intermediate Target</label><div class="builder-actions">' +
                orientSelectHtml(d, 'tqm_5w2h', 'landscape', 'tqm-5w2h', true, 'bab4') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="sync5W2HFromSolusi()">Tarik Solusi</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'rencana_5w2h\',\'p5\')">AI 5W+2H</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="add5W2HRow()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' + p5Html +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-goal">' +
            '<div class="section-head-inline"><label class="section-label">3. Initial Goal (SMART) &amp; Diagram (1 Halaman)</label>' + orientSelectHtml(d, 'tqm_goal', 'portrait', 'tqm-goal', true, 'bab4') + '</div>' +
            '<div class="form-row-3" style="margin-bottom:5px;">' +
                '<div><label style="font-size:0.66rem;">Baseline</label><input type="number" step="any" data-anc="tqm-goal" value="' + (ig.baselineNum || 0) + '" onchange="setTabField(\'initialGoal.baselineNum\',parseFloat(this.value)||0,\'tqm-goal\')"></div>' +
                '<div><label style="font-size:0.66rem;">Target</label><input type="number" step="any" data-anc="tqm-goal" value="' + (ig.targetNum || 0) + '" onchange="setTabField(\'initialGoal.targetNum\',parseFloat(this.value)||0,\'tqm-goal\')"></div>' +
                '<div><label style="font-size:0.66rem;">Satuan</label><input type="text" data-anc="tqm-goal" value="' + escapeHtml(ig.unit || '') + '" oninput="setTabField(\'initialGoal.unit\',this.value,\'tqm-goal\')"></div>' +
            '</div>' +
            '<div class="form-group"><label>Indikator Utama</label><input type="text" data-anc="tqm-goal" value="' + escapeHtml(ig.labelIndikator || '') + '" oninput="setTabField(\'initialGoal.labelIndikator\',this.value,\'tqm-goal\')"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Pernyataan SMART Ringkas</label><textarea rows="2" data-anc="tqm-goal" oninput="setTabField(\'initialGoal.smartNarasi\',this.value,\'tqm-goal\')">' + escapeHtml(ig.smartNarasi || '') + '</textarea></div>' +
        '</div>';
}

// ==========================================================================
// SUB-TAB IV: IMPLEMENTASI (BAB V) & MONEV BULANAN/TRIWULANAN (BAB VI)
// ==========================================================================

function buildSubtabMonevHtml(t, d) {
    var totalBiaya = (d.implementasi.rows || []).reduce(function (a, r) { return a + (parseFloat(r.realisasiBiaya) || 0); }, 0);

    var implHtml = (d.implementasi.rows || []).map(function (r, i) {
        var anc = 'impl-row-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Impl #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeImplRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>What (Pelaksanaan)</label><textarea rows="2" data-anc="' + anc + '" oninput="updImplRow(' + i + ',\'what\',this.value,false)">' + escapeHtml(r.what) + '</textarea></div>' +
            '<div class="form-row" style="margin-bottom:4px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>When</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.when) + '" oninput="updImplRow(' + i + ',\'when\',this.value,false)"></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Realisasi Biaya (Rp)</label><input type="number" min="0" step="500" data-anc="' + anc + '" value="' + (r.realisasiBiaya || 0) + '" onchange="updImplRow(' + i + ',\'realisasiBiaya\',parseFloat(this.value)||0,true)"></div>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Hasil &amp; Capaian Nyata</label><textarea rows="2" data-anc="' + anc + '" oninput="updImplRow(' + i + ',\'hasilPelaksanaan\',this.value,false)">' + escapeHtml(r.hasilPelaksanaan) + '</textarea></div>' +
        '</div>';
    }).join('');

    var mvHtml = (d.monitoring.monthlyRows || []).map(function (r, i) {
        var tw = calcMonevTriwulan(r), anc = 'monev-row-' + i;
        var cells12 = MONTH_SHORT.map(function (lb, m) {
            return '<div><label style="font-size:0.6rem;text-align:center;">' + lb + '</label><input type="number" step="any" data-anc="' + anc + '" value="' + escapeHtml(r.months[m]) + '" onchange="updMonevMonth(' + i + ',' + m + ',this.value)"></div>';
        }).join('');
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Indikator #' + (i + 1) + ' <span class="status-chip is-final">TW1:' + fmtOptVal(tw.tw1) + ' | TW2:' + fmtOptVal(tw.tw2) + ' | TW3:' + fmtOptVal(tw.tw3) + ' | TW4:' + fmtOptVal(tw.tw4) + '</span></span>' +
                '<button type="button" class="btn btn-xs btn-danger" onclick="removeMonevRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row-3" style="margin-bottom:4px;">' +
                '<div style="grid-column:span 2;"><label style="font-size:0.65rem;">Nama Indikator</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.nama) + '" oninput="updMonevRowMeta(' + i + ',\'nama\',this.value)"></div>' +
                '<div><label style="font-size:0.65rem;">Target</label><input type="number" step="any" data-anc="' + anc + '" value="' + (r.target || 0) + '" onchange="updMonevRowMeta(' + i + ',\'target\',parseFloat(this.value)||0,true)"></div>' +
            '</div><div class="month-grid-12">' + cells12 + '</div></div>';
    }).join('');

    var chkHtml = (d.monitoring.checklist || []).map(function (c, i) {
        var anc = 'monev-chk-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Checklist #' + (i + 1) + ' (' + escapeHtml(c.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeMonevChk(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><input type="text" data-anc="' + anc + '" value="' + escapeHtml(c.kegiatan) + '" oninput="updMonevChk(' + i + ',\'kegiatan\',this.value,false)"></div>' +
            '<div class="monev-check-grid">' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (c.tepatWaktu ? ' checked' : '') + ' onchange="updMonevChk(' + i + ',\'tepatWaktu\',this.checked,true)"><span>Tepat Waktu</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (c.tepatSasaran ? ' checked' : '') + ' onchange="updMonevChk(' + i + ',\'tepatSasaran\',this.checked,true)"><span>Tepat Sasaran</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (c.tepatTempat ? ' checked' : '') + ' onchange="updMonevChk(' + i + ',\'tepatTempat\',this.checked,true)"><span>Tepat Tempat</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (c.tepatMetode ? ' checked' : '') + ' onchange="updMonevChk(' + i + ',\'tepatMetode\',this.checked,true)"><span>Tepat Metode</span></label>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Hambatan Lapangan</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(c.hambatan) + '" oninput="updMonevChk(' + i + ',\'hambatan\',this.value,false)"></div>' +
        '</div>';
    }).join('');

    return babHeaderBarHtml(d, 'bab5', '<i class="fa-solid fa-play"></i> BAB V: Implementasi Perbaikan (Do)', 'landscape', 'bab5') +
        aiStageBoxHtml('tqm_implementasi_ai', 'impl', 'AI Penyusun Laporan Implementasi (Do)', 'Ceritakan pelaksanaan nyata, frekuensi, biaya terpakai, atau unggah dokumen bukti (.xlsx/.pdf)...', true) +
        '<div class="builder-item" data-anc="bab5">' +
            '<div class="section-head-inline"><label class="section-label">Daftar Implementasi (' + d.implementasi.rows.length + ') &bull; Biaya: ' + formatRupiah(totalBiaya) + '</label><div class="builder-actions">' +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncImplFrom5W2H()">Tarik 5W+2H</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addImplRow()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' +
            '<div class="form-group"><label>Ringkasan Umum Implementasi</label><textarea rows="2" data-anc="bab5" oninput="setTabField(\'implementasi.ringkasan\',this.value,\'bab5\')">' + escapeHtml(d.implementasi.ringkasan) + '</textarea></div>' + implHtml +
        '</div>' +

        babHeaderBarHtml(d, 'bab6', '<i class="fa-solid fa-chart-line"></i> BAB VI: Monitoring Bulanan &amp; Triwulanan (Check)', 'landscape', 'bab6') +
        aiStageBoxHtml('tqm_monitoring_ai', 'monev', 'AI Penyusun Data Bulanan, Checklist Monev & RTL', 'Masukkan catatan kendala triwulanan atau unggah file Excel rekap bulanan (.xlsx/.csv)...', true) +
        '<div class="builder-item" data-anc="monev-monthly">' +
            '<div class="section-head-inline"><label class="section-label">1. Capaian Bulanan (Jan–Des) &rarr; Rekap TW I–IV</label><div class="builder-actions">' +
                orientSelectHtml(d, 'monev_monthly', 'landscape', 'monev-monthly', true, 'bab6') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncMonevFromProfil()">Tarik Indikator</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addMonevRow()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' + mvHtml +
        '</div>' +
        '<div class="builder-item" data-anc="monev-chk">' +
            '<div class="section-head-inline"><label class="section-label">2. Checklist Ketepatan Pelaksanaan</label><div class="builder-actions">' +
                orientSelectHtml(d, 'monev_chk', 'landscape', 'monev-chk', true, 'bab6') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncMonevChkFromImpl()">Tarik Impl.</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addMonevChk()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' + chkHtml +
        '</div>' +
        '<div class="builder-item" data-anc="monev-chart">' +
            '<div class="section-head-inline"><label class="section-label">3. Grafik Run/Control Chart + Kesimpulan &amp; RTL (1 Halaman)</label>' + orientSelectHtml(d, 'monev_chart', 'landscape', 'monev-chart', true, 'bab6') + '</div>' +
            '<div class="form-row" style="margin-bottom:5px;">' +
                '<label class="check-option"><input type="checkbox" data-anc="monev-chart"' + (d.monitoring.showChart !== false ? ' checked' : '') + ' onchange="setTabField(\'monitoring.showChart\',this.checked,\'monev-chart\',true)"><span>Tampilkan Grafik Tren</span></label>' +
                '<select data-anc="monev-chart" onchange="setTabField(\'monitoring.chartType\',this.value,\'monev-chart\',true)"><option value="control"' + (d.monitoring.chartType !== 'run' ? ' selected' : '') + '>Control Chart (CL, UCL, LCL)</option><option value="run"' + (d.monitoring.chartType === 'run' ? ' selected' : '') + '>Run Chart (Median &amp; Target)</option></select>' +
            '</div>' +
            '<div class="form-group"><label>Kesimpulan Monitoring Triwulanan</label><textarea rows="2" data-anc="monev-rtl" oninput="setTabField(\'monitoring.kesimpulan\',this.value,\'monev-rtl\')">' + escapeHtml(d.monitoring.kesimpulan) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Rencana Tindak Lanjut (RTL) Monitoring</label><textarea rows="2" data-anc="monev-rtl" oninput="setTabField(\'monitoring.rtl\',this.value,\'monev-rtl\')">' + escapeHtml(d.monitoring.rtl) + '</textarea></div>' +
        '</div>';
}

// ==========================================================================
// SUB-TAB V: EVALUASI TAHUNAN (BAB VII), SDCA (BAB VIII), PROTOTYPE, TIME LINE & LAMPIRAN
// ==========================================================================

function buildSubtabEvaluasiHtml(t, d) {
    var ev = d.evaluasi, eg = ev.initialGoal || {}, sdca = d.standarBaru, pr = d.prototype;
    var isTim = (d.executionMode === 'tim');
    var allCovered = (d.implementasi.rows.length > 0 && sdca.rows.length >= d.implementasi.rows.length);

    var interHtml = (ev.intermediate || []).map(function (r, i) {
        var anc = 'eval-inter-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Target #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeEvalInter(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.namaAkar) + '" oninput="updEvalInter(' + i + ',\'namaAkar\',this.value,false)"></div>' +
            '<div class="form-row-3">' +
                '<div><label style="font-size:0.64rem;">Sebelum</label><input type="number" step="any" data-anc="' + anc + '" value="' + (r.sebelum || 0) + '" onchange="updEvalInter(' + i + ',\'sebelum\',parseFloat(this.value)||0,true)"></div>' +
                '<div><label style="font-size:0.64rem;">Target</label><input type="number" step="any" data-anc="' + anc + '" value="' + (r.target || 0) + '" onchange="updEvalInter(' + i + ',\'target\',parseFloat(this.value)||0,true)"></div>' +
                '<div><label style="font-size:0.64rem;">Sesudah</label><input type="number" step="any" data-anc="' + anc + '" value="' + (r.sesudah || 0) + '" onchange="updEvalInter(' + i + ',\'sesudah\',parseFloat(this.value)||0,true)"></div>' +
            '</div>' +
        '</div>';
    }).join('');

    var sdcaHtml = (sdca.rows || []).map(function (r, i) {
        var anc = 'sdca-row-' + i;
        var jOpts = SDCA_DOC_TYPES.map(function (j) { return '<option value="' + j + '"' + (r.jenisDokumen === j ? ' selected' : '') + '>' + j + '</option>'; }).join('');
        var sOpts = SDCA_STATUS_OPTS.map(function (s) { return '<option value="' + s + '"' + (r.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('');
        return '<div class="sdca-card" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Standar #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeSdcaRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Rencana Perbaikan Berhasil</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.rencanaBerhasil) + '" oninput="updSdcaRow(' + i + ',\'rencanaBerhasil\',this.value,false)"></div>' +
            '<div class="form-row" style="margin-bottom:4px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Jenis Regulasi</label><select data-anc="' + anc + '" onchange="updSdcaRow(' + i + ',\'jenisDokumen\',this.value,true)">' + jOpts + '</select></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Status</label><select data-anc="' + anc + '" onchange="updSdcaRow(' + i + ',\'status\',this.value,true)">' + sOpts + '</select></div>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Judul SK / SOP Standar Baru</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.namaDokumen) + '" oninput="updSdcaRow(' + i + ',\'namaDokumen\',this.value,false)"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Ketentuan Standar Baru</label><textarea rows="2" data-anc="' + anc + '" oninput="updSdcaRow(' + i + ',\'ringkasanStandar\',this.value,false)">' + escapeHtml(r.ringkasanStandar) + '</textarea></div>' +
        '</div>';
    }).join('');

    var protoStepsHtml = (pr.langkahInovasi || []).map(function (st, i) {
        return '<div class="proto-step-card" data-anc="proto-sec">' +
            '<div class="builder-item-header" style="margin-bottom:3px;"><span>Langkah #' + (i + 1) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeProtoStep(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<input type="text" style="margin-bottom:3px;" value="' + escapeHtml(st.judul) + '" placeholder="Judul langkah..." oninput="updProtoStep(' + i + ',\'judul\',this.value)">' +
            '<textarea rows="2" placeholder="Uraian cara kerja..." oninput="updProtoStep(' + i + ',\'uraian\',this.value)">' + escapeHtml(st.uraian) + '</textarea>' +
        '</div>';
    }).join('');

    var tlRealHtml = (d.timeline.rows || []).map(function (r, i) {
        var pills = (d.timeline.periodLabels || MONTH_SHORT).map(function (lb, p) {
            var chk = !!(r.actualSlots && r.actualSlots[p]);
            return '<label class="tl-slot-pill' + (chk ? ' is-actual' : '') + '"><input type="checkbox" data-anc="lamp-tl"' + (chk ? ' checked' : '') + ' onchange="toggleTlSlot(' + i + ',' + p + ',true,this.checked)">' + escapeHtml(lb) + '</label>';
        }).join('');
        return '<div class="builder-item-white" style="padding:5px;" data-anc="lamp-tl"><div class="builder-item-header" style="margin-bottom:2px;"><span><span class="status-chip is-code">' + escapeHtml(r.bab) + '</span> ' + escapeHtml(r.tahapan) + '</span></div><div class="tl-slot-grid">' + pills + '</div></div>';
    }).join('');

    var mtgBlock = isTim
        ? '<div class="builder-item" style="background:#eff6ff;border-color:#93c5fd;" data-anc="lamp-mtg">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#1e3a8a;">Lampiran Pertemuan Tim (' + (d.teamMeetings.rows || []).length + ')</label><div class="builder-actions">' +
                orientSelectHtml(d, 'meetings', 'landscape', 'lamp-mtg', false) +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_rapat_tim_ai\',\'mtg\')">AI Rapat</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addTeamMeetingRow()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' +
            '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox"' + (d.teamMeetings.show !== false ? ' checked' : '') + ' onchange="setTabField(\'teamMeetings.show\',this.checked,\'lamp-mtg\',true)"><span>Tampilkan Lampiran Pertemuan Tim</span></label>' +
            (d.teamMeetings.rows || []).map(function (r, i) {
                return '<div class="builder-item-white"><div class="builder-item-header"><span>' + escapeHtml(r.pertemuanKe) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTeamMeetingRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
                    '<div class="form-row" style="margin-bottom:4px;"><input type="text" value="' + escapeHtml(r.tahapan) + '" placeholder="Tahapan" oninput="updMeetingRow(' + i + ',\'tahapan\',this.value)"><input type="text" value="' + escapeHtml(r.realisasiTanggal) + '" placeholder="Tanggal" oninput="updMeetingRow(' + i + ',\'realisasiTanggal\',this.value)"></div>' +
                    '<textarea rows="2" placeholder="Kesimpulan hasil pertemuan..." oninput="updMeetingRow(' + i + ',\'kesimpulanHasil\',this.value)">' + escapeHtml(r.kesimpulanHasil) + '</textarea></div>';
            }).join('') +
          '</div>'
        : '';

    return babHeaderBarHtml(d, 'bab7', '<i class="fa-solid fa-chart-bar"></i> BAB VII: Evaluasi Tahunan (Pareto &amp; Dampak)', 'landscape', 'bab7') +
        aiStageBoxHtml('tqm_evaluasi_ai', 'eval', 'AI Penyusun Evaluasi Tahunan, Pareto & Analisis Dampak', 'Masukkan angka capaian akhir, hambatan bila ada, serta dampak positif/negatif...', true) +
        '<div class="builder-item" data-anc="eval-inter">' +
            '<div class="section-head-inline"><label class="section-label">1. Evaluasi Intermediate Target (Pareto)</label><div class="builder-actions">' +
                orientSelectHtml(d, 'eval_inter', 'landscape', 'eval-inter', true, 'bab7') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncEvalFromPlanImpl()">Tarik Target</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addEvalInter()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' + interHtml +
        '</div>' +
        '<div class="builder-item" data-anc="eval-goal">' +
            '<div class="section-head-inline"><label class="section-label">2. Evaluasi Initial Goal + Kesimpulan &amp; Dampak (1 Halaman)</label>' + orientSelectHtml(d, 'eval_goal', 'landscape', 'eval-goal', true, 'bab7') + '</div>' +
            '<div class="form-row-3" style="margin-bottom:5px;">' +
                '<div><label style="font-size:0.65rem;">Sebelum</label><input type="number" step="any" data-anc="eval-goal" value="' + (eg.sebelum || 0) + '" onchange="setTabField(\'evaluasi.initialGoal.sebelum\',parseFloat(this.value)||0,\'eval-goal\')"></div>' +
                '<div><label style="font-size:0.65rem;">Target</label><input type="number" step="any" data-anc="eval-goal" value="' + (eg.target || 0) + '" onchange="setTabField(\'evaluasi.initialGoal.target\',parseFloat(this.value)||0,\'eval-goal\')"></div>' +
                '<div><label style="font-size:0.65rem;">Sesudah</label><input type="number" step="any" data-anc="eval-goal" value="' + (eg.sesudah || 0) + '" onchange="setTabField(\'evaluasi.initialGoal.sesudah\',parseFloat(this.value)||0,\'eval-goal\')"></div>' +
            '</div>' +
            '<div class="form-group"><label>Status Pencapaian Akhir</label><select data-anc="eval-app" onchange="setTabField(\'evaluasi.statusBerhasil\',this.value===\'berhasil\',\'eval-app\',true)"><option value="berhasil"' + (ev.statusBerhasil !== false ? ' selected' : '') + '>BERHASIL — Masalah Teratasi (Lanjut SDCA)</option><option value="belum"' + (ev.statusBerhasil === false ? ' selected' : '') + '>BELUM TERATASI — Perlu Perpanjangan / Siklus PDSA Ulang</option></select></div>' +
            '<div class="form-group"><label>Kesimpulan Evaluasi</label><textarea rows="2" data-anc="eval-goal" oninput="setTabField(\'evaluasi.kesimpulan\',this.value,\'eval-goal\')">' + escapeHtml(ev.kesimpulan) + '</textarea></div>' +
            '<div class="form-row" style="margin-bottom:4px;">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Dampak Positif</label><textarea rows="2" data-anc="eval-goal" oninput="setTabField(\'evaluasi.dampakPositif\',this.value,\'eval-goal\')">' + escapeHtml(ev.dampakPositif) + '</textarea></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Peluang Pengembangan</label><textarea rows="2" data-anc="eval-goal" oninput="setTabField(\'evaluasi.peluangPengembangan\',this.value,\'eval-goal\')">' + escapeHtml(ev.peluangPengembangan) + '</textarea></div>' +
            '</div>' +
            '<div class="form-row">' +
                '<div class="form-group" style="margin-bottom:0;"><label>Dampak Negatif</label><textarea rows="2" data-anc="eval-goal" oninput="setTabField(\'evaluasi.dampakNegatif\',this.value,\'eval-goal\')">' + escapeHtml(ev.dampakNegatif) + '</textarea></div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Mitigasi Dampak Negatif</label><textarea rows="2" data-anc="eval-goal" oninput="setTabField(\'evaluasi.upayaMitigasi\',this.value,\'eval-goal\')">' + escapeHtml(ev.upayaMitigasi) + '</textarea></div>' +
            '</div>' +
        '</div>' +

        babHeaderBarHtml(d, 'bab8', '<i class="fa-solid fa-award"></i> BAB VIII: Penetapan Standar Baru (SDCA)', 'landscape', 'bab8') +
        '<div class="builder-item" data-anc="bab8">' +
            '<div class="section-head-inline"><label class="section-label">Standar Baru SK/SOP (' + sdca.rows.length + ')</label><div class="builder-actions">' +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncSdcaFromImpl()">Tarik Berhasil</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_standar_baru_ai\',\'sdca\')">AI SDCA</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addSdcaRow()"><i class="fa-solid fa-plus"></i></button>' +
            '</div></div>' +
            '<div class="rank1-info-banner" style="background:' + (allCovered ? '#ecfdf5' : '#fffbeb') + ';border-color:' + (allCovered ? '#86efac' : '#fcd34d') + ';border-left-color:' + (allCovered ? '#10b981' : '#d97706') + ';color:' + (allCovered ? '#065f46' : '#78350f') + ';"><strong>Prinsip SDCA:</strong> ' + sdca.rows.length + ' dari ' + d.implementasi.rows.length + ' rencana berhasil telah ditetapkan SK/SOP Standar Baru.</div>' +
            '<div class="form-group"><label>Pernyataan Resmi Standar Baru (SDCA)</label><textarea rows="2" data-anc="bab8" oninput="setTabField(\'standarBaru.pernyataan\',this.value,\'bab8\')">' + escapeHtml(sdca.pernyataan) + '</textarea></div>' + sdcaHtml +
        '</div>' +

        // DIAGRAM PROTOTYPE IMPROVEMENT
        '<div class="builder-item" style="background:#f0f9ff;border-color:#bae6fd;" data-anc="proto-sec">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#0369a1;"><i class="fa-solid fa-diagram-project"></i> Diagram Prototype Improvement</label><div class="builder-actions">' +
                orientSelectHtml(d, 'prototype', 'landscape', 'proto-sec', false) +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_prototype_ai\',\'proto\')">AI Prototype</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addProtoStep()"><i class="fa-solid fa-plus"></i> Langkah</button>' +
            '</div></div>' +
            '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox"' + (pr.show !== false ? ' checked' : '') + ' onchange="setTabField(\'prototype.show\',this.checked,\'proto-sec\',true)"><span>Tampilkan Diagram Prototype Improvement</span></label>' +
            (pr.show !== false ? (
                '<div class="form-group" style="margin-bottom:4px;"><label>Judul Prototype</label><input type="text" data-anc="proto-sec" value="' + escapeHtml(pr.judul) + '" oninput="setTabField(\'prototype.judul\',this.value,\'proto-sec\')"></div>' +
                '<div class="form-group" style="margin-bottom:4px;"><label>1. Input Kondisi Awal (1 poin/baris)</label><textarea rows="2" data-anc="proto-sec" oninput="updProtoLines(\'inputKondisi\',this.value)">' + escapeHtml((pr.inputKondisi || []).join('\n')) + '</textarea></div>' +
                protoStepsHtml +
                '<div class="form-row" style="margin-bottom:4px;">' +
                    '<div class="form-group" style="margin-bottom:0;"><label>3. Output Mutu (1/baris)</label><textarea rows="2" data-anc="proto-sec" oninput="updProtoLines(\'outputMutu\',this.value)">' + escapeHtml((pr.outputMutu || []).join('\n')) + '</textarea></div>' +
                    '<div class="form-group" style="margin-bottom:0;"><label>4. Outcome &amp; SDCA (1/baris)</label><textarea rows="2" data-anc="proto-sec" oninput="updProtoLines(\'outcomeDampak\',this.value)">' + escapeHtml((pr.outcomeDampak || []).join('\n')) + '</textarea></div>' +
                '</div>' +
                '<div class="form-group" style="margin-bottom:0;"><label>Narasi Alur Prototype</label><textarea rows="2" data-anc="proto-sec" oninput="setTabField(\'prototype.narasi\',this.value,\'proto-sec\')">' + escapeHtml(pr.narasi) + '</textarea></div>'
            ) : '') +
        '</div>' +

        // LAMPIRAN TIME LINE REALISASI
        '<div class="builder-item" style="background:#f0fdf4;border-color:#86efac;" data-anc="lamp-tl">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#166534;">Lampiran Time Line Rencana &amp; Realisasi</label><div class="builder-actions">' +
                orientSelectHtml(d, 'timeline', 'landscape', 'lamp-tl', false) +
                '<button type="button" class="btn btn-xs btn-outline" onclick="syncTlRealFromPlan()">Salin Rencana</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_timeline_realisasi_ai\',\'tlr\')">AI Realisasi</button>' +
            '</div></div>' +
            '<label class="check-option" style="margin-bottom:5px !important;"><input type="checkbox"' + (d.timeline.showRealisasi !== false ? ' checked' : '') + ' onchange="setTabField(\'timeline.showRealisasi\',this.checked,\'lamp-tl\',true)"><span>Tampilkan Lampiran Time Line Rencana &amp; Realisasi</span></label>' +
            (d.timeline.showRealisasi !== false ? '<textarea rows="2" style="margin-bottom:4px;" data-anc="lamp-tl" oninput="setTabField(\'timeline.ringkasanRealisasi\',this.value,\'lamp-tl\')">' + escapeHtml(d.timeline.ringkasanRealisasi) + '</textarea>' + tlRealHtml : '') +
        '</div>' + mtgBlock +

        babHeaderBarHtml(d, 'bab9', '<i class="fa-solid fa-flag-checkered"></i> BAB IX: Penutup', 'portrait', 'bab9') +
        '<div class="form-group"><textarea rows="3" data-anc="bab9" oninput="setTabField(\'penutup\',this.value,\'bab9\')">' + escapeHtml(d.penutup) + '</textarea></div>' +
        buildLampiransEditorHtml(d, 'lamp');
}

// ==========================================================================
// 5. EDITOR TAB 15: LAPORAN MUTU KESELURUHAN (INDUK) & MULTI-LAMPIRAN DINAMIS
// ==========================================================================

function buildIndukEditorHtml() {
    var d = state.induk, o = d.opts || {};
    return '<div class="card">' +
        '<div class="card-header"><i class="fa-solid fa-layer-group"></i> 15. Laporan Mutu Keseluruhan Puskesmas (Induk)</div>' +
        '<div class="card-body">' +
            '<div class="pdca-notice"><i class="fa-solid fa-diagram-project"></i><span>Menyatukan seluruh <strong>14 Tab Mutu</strong> (INM, IMPP, IMPEL 5 Klaster ILP, PPI/ICRA, KP, MFK/HVA, K3/HRA, ManRisk/FMEA, SKM &amp; Audit Internal) dalam satu laporan induk utuh.</span></div>' +
            aiStageBoxHtml('induk_consolidate', 'induk', 'AI Konsolidasi Seluruh 14 Tab Menjadi Laporan Induk Utuh', 'Opsional: tulis arahan penekanan untuk RTM atau Kepala Dinas Kesehatan...', false) +
            '<div class="form-group"><label>Judul Laporan Induk</label><textarea rows="2" data-anc="anchor-kop" oninput="setTabField(\'judul\',this.value,\'anchor-kop\')">' + escapeHtml(d.judul) + '</textarea></div>' +
            '<div class="form-group"><label>Subjudul</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.subjudul) + '" oninput="setTabField(\'subjudul\',this.value,\'anchor-kop\')"></div>' +
            '<div class="form-row">' +
                '<div class="form-group"><label>Tanggal Penetapan</label><input type="date" data-anc="anchor-ttd" value="' + escapeHtml(d.tanggal) + '" oninput="setTabField(\'tanggal\',this.value,\'anchor-ttd\')"></div>' +
                '<div class="form-group"><label>Penyusun (Cover)</label><input type="text" data-anc="anchor-cover" value="' + escapeHtml(d.penyusun) + '" oninput="setTabField(\'penyusun\',this.value,\'anchor-cover\')"></div>' +
            '</div>' +
            '<div class="builder-item" style="background:#f0fdf4;border-color:#86efac;" data-anc="anchor-ringkasan">' +
                '<div class="section-head-inline"><label class="section-label" style="color:#065f46;">Ringkasan Eksekutif Induk (Hal. 1 Menyatu Kop)</label>' +
                    '<div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="setTabField(\'ringkasanNarasi\',\'\',\'anchor-ringkasan\',true)">Auto</button>' +
                    '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'ringkasan\',\'exec\')">AI Susun</button></div></div>' +
                '<textarea rows="3" data-anc="anchor-ringkasan" placeholder="Kosongkan untuk narasi otomatis dari 14 tab..." oninput="setTabField(\'ringkasanNarasi\',this.value,\'anchor-ringkasan\')">' + escapeHtml(d.ringkasanNarasi || '') + '</textarea>' +
            '</div>' +
            '<div class="checkbox-stack">' +
                '<label class="check-option"><input type="checkbox"' + (o.showCover ? ' checked' : '') + ' onchange="setTabField(\'opts.showCover\',this.checked,\'anchor-cover\',true)"><span>Cover Resmi</span></label>' +
                '<label class="check-option"><input type="checkbox"' + (o.showKop ? ' checked' : '') + ' onchange="setTabField(\'opts.showKop\',this.checked,\'anchor-kop\',true)"><span>Kop Surat Resmi</span></label>' +
                '<label class="check-option"><input type="checkbox"' + (o.showPengesahan ? ' checked' : '') + ' onchange="setTabField(\'opts.showPengesahan\',this.checked,\'anchor-pengesahan\',true)"><span>Lembar Pengesahan</span></label>' +
                '<label class="check-option"><input type="checkbox"' + (o.showDaftarIsi ? ' checked' : '') + ' onchange="setTabField(\'opts.showDaftarIsi\',this.checked,\'anchor-toc\',true)"><span>Daftar Isi Otomatis</span></label>' +
                '<label class="check-option"><input type="checkbox"' + (o.showRingkasan !== false ? ' checked' : '') + ' onchange="setTabField(\'opts.showRingkasan\',this.checked,\'anchor-ringkasan\',true)"><span>Ringkasan Eksekutif (Hal. 1 Menyatu Kop)</span></label>' +
                '<label class="check-option"><input type="checkbox"' + (o.showTtdAkhir ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdAkhir\',this.checked,\'anchor-ttd\',true)"><span>Blok Tanda Tangan Akhir</span></label>' +
                '<label class="check-option"><input type="checkbox"' + (o.showTtdDinkes ? ' checked' : '') + ' onchange="setTabField(\'opts.showTtdDinkes\',this.checked,\'anchor-ttd\',true)"><span>Kolom Mengetahui Kepala Dinas</span></label>' +
                '<label class="check-option"><input type="checkbox"' + (o.showFooter ? ' checked' : '') + ' onchange="setTabField(\'opts.showFooter\',this.checked,\'\',true)"><span>Footer Halaman</span></label>' +
            '</div>' +
            babHeaderBarHtml(d, 'i1', 'Bab I. Status Kelengkapan 14 Program Mutu', 'landscape', 'ind-i1') +
            babHeaderBarHtml(d, 'i2', 'Bab II. Capaian 4 Kelompok Mutu (INM, IMPP, IMPEL, Khusus)', 'landscape', 'ind-i2') +
            babHeaderBarHtml(d, 'i3', 'Bab III. Rekap Risiko, FMEA, HVA, HRA, ICRA, IKP, SKM & Audit', 'portrait', 'ind-i3') +
            babHeaderBarHtml(d, 'i4', 'Bab IV. Analisis Lintas Klaster ILP, Evaluasi & SDCA', 'landscape', 'ind-i4') +
            '<div class="form-group"><label>Analisis Lintas Klaster ILP</label><textarea rows="3" data-anc="ind-i4" oninput="setTabField(\'analisisIlp\',this.value,\'ind-i4\')">' + escapeHtml(d.analisisIlp) + '</textarea></div>' +
            '<div class="form-group"><label>Evaluasi Tahunan Keseluruhan</label><textarea rows="3" data-anc="ind-i4" oninput="setTabField(\'evaluasiTahunan\',this.value,\'ind-i4\')">' + escapeHtml(d.evaluasiTahunan) + '</textarea></div>' +
            babHeaderBarHtml(d, 'i5', 'Bab V. Rekomendasi, RTL &amp; Penutup', 'portrait', 'ind-i5') +
            '<div class="form-group"><label>Rekomendasi &amp; Rencana Tindak Lanjut (RTM)</label><textarea rows="3" data-anc="ind-i5" oninput="setTabField(\'rekomendasiRtl\',this.value,\'ind-i5\')">' + escapeHtml(d.rekomendasiRtl) + '</textarea></div>' +
            '<div class="form-group"><label>Penutup</label><textarea rows="2" data-anc="ind-i5" oninput="setTabField(\'penutup\',this.value,\'ind-i5\')">' + escapeHtml(d.penutup) + '</textarea></div>' +
            buildLampiransEditorHtml(d, 'ilamp') +
            '<button type="button" class="btn btn-success" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / Ekspor PDF (Laporan Induk Mutu)</button>' +
        '</div>' +
    '</div>';
}

function buildLampiransEditorHtml(docObj, anchorPfx) {
    var lamps = docObj.lampirans || [];
    var html = '<hr class="divider"><div class="section-head-inline"><label class="section-label"><i class="fa-solid fa-paperclip"></i> Lampiran Tambahan (' + lamps.length + ')</label>' +
        '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addLampiranItem()"><i class="fa-solid fa-plus"></i> Lampiran</button></div>';

    lamps.forEach(function (lp, i) {
        var or = normalizeOrientation(lp.orientation), anc = anchorPfx + '-' + i;
        html += '<div class="builder-item" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>LAMPIRAN ' + (lamps.length === 1 ? '' : getRoman(i)) + '</span><div class="builder-actions">' +
                '<select class="orient-select' + (or === 'landscape' ? ' is-land' : '') + '" data-anc="' + anc + '" onchange="updLampField(' + i + ',\'orientation\',this.value,true)"><option value="portrait"' + (or === 'portrait' ? ' selected' : '') + '>Portrait</option><option value="landscape"' + (or === 'landscape' ? ' selected' : '') + '>Landscape</option></select>' +
                '<button type="button" class="btn btn-xs btn-danger" onclick="removeLampiranItem(' + i + ')"><i class="fa-solid fa-trash"></i></button>' +
            '</div></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Judul Lampiran</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(lp.judul) + '" oninput="updLampField(' + i + ',\'judul\',this.value,false)"></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Pengantar Lampiran</label><textarea rows="2" data-anc="' + anc + '" oninput="updLampField(' + i + ',\'intro\',this.value,false)">' + escapeHtml(lp.intro) + '</textarea></div>';

        (lp.tables || []).forEach(function (tb, tIdx) {
            html += '<div class="tbl-builder-card">' +
                '<div class="builder-item-header" style="margin-bottom:4px;"><span style="color:#0369a1;">Tabel #' + (tIdx + 1) + '</span><div class="builder-actions">' +
                    '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addLampTblCol(' + i + ',' + tIdx + ')">+ Kolom</button>' +
                    '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addLampTblRow(' + i + ',' + tIdx + ')">+ Baris</button>' +
                    '<button type="button" class="btn btn-xs btn-danger" onclick="removeLampTbl(' + i + ',' + tIdx + ')"><i class="fa-solid fa-trash"></i></button>' +
                '</div></div>' +
                '<input type="text" value="' + escapeHtml(tb.judul || '') + '" placeholder="Judul tabel..." oninput="updLampTblTitle(' + i + ',' + tIdx + ',this.value)">' +
                '<div class="tbl-builder-scroll"><table class="tbl-editor-grid"><thead><tr>' +
                (tb.cols || []).map(function (c, cIdx) {
                    return '<th><div class="tbl-col-head-wrap"><input type="text" value="' + escapeHtml(c) + '" oninput="updLampTblCol(' + i + ',' + tIdx + ',' + cIdx + ',this.value)">' +
                        '<button type="button" class="btn btn-xs btn-danger" onclick="removeLampTblCol(' + i + ',' + tIdx + ',' + cIdx + ')"><i class="fa-solid fa-xmark"></i></button></div></th>';
                }).join('') + '<th>Aksi</th></tr></thead><tbody>' +
                (tb.rows || []).map(function (rw, rIdx) {
                    return '<tr>' + (tb.cols || []).map(function (_, cIdx) {
                        return '<td><input type="text" value="' + escapeHtml(rw[cIdx] || '') + '" oninput="updLampTblCell(' + i + ',' + tIdx + ',' + rIdx + ',' + cIdx + ',this.value)"></td>';
                    }).join('') + '<td style="text-align:center;"><button type="button" class="btn btn-xs btn-danger" onclick="removeLampTblRow(' + i + ',' + tIdx + ',' + rIdx + ')"><i class="fa-solid fa-trash"></i></button></td></tr>';
                }).join('') + '</tbody></table></div></div>';
        });

        html += '<button type="button" class="btn btn-xs btn-outline" style="width:100%;margin-top:4px;" onclick="addLampTbl(' + i + ')"><i class="fa-solid fa-table"></i> + Tambah Tabel Lampiran</button>' +
            '<div class="form-group" style="margin-top:4px;margin-bottom:0;"><label>Penutup Lampiran</label><textarea rows="2" data-anc="' + anc + '" oninput="updLampField(' + i + ',\'outro\',this.value,false)">' + escapeHtml(lp.outro) + '</textarea></div>' +
        '</div>';
    });
    return html;
}

// ==========================================================================
// 6. AKSI CRUD & SINKRONISASI BERANTAI UNTUK SELURUH SUB-TAB
// ==========================================================================

function updTqmArr(prop, idx, key, val, anc, rerender) {
    var d = state.tabs[currentTabId];
    if (!d || !d[prop] || !d[prop][idx]) return;
    d[prop][idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anc); }
    else schedulePreviewUpdate(anc);
}
function removeTqmRow(prop, idx, anc) { state.tabs[currentTabId][prop].splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh(anc); }
function addMasalahPotensial() {
    var d = state.tabs[currentTabId];
    d.potensial.push({ id: nextUid('mp'), sumber: SUMBER_MASALAH_OPTS[0], klaster: '', uraian: '', target: '', capaian: '', gap: '', masukIdentifikasi: true });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-pot-' + (d.potensial.length - 1));
}
function syncIdentifikasiFromPotensial() {
    var d = state.tabs[currentTabId], sel = d.potensial.filter(function (p) { return p.masukIdentifikasi && (p.uraian || '').trim(); });
    if (!sel.length) { alert('Tidak ada masalah potensial yang dicentang masuk identifikasi.'); return; }
    d.identifikasi = sel.map(function (p) { return { id: nextUid('im'), potensialId: p.id, sumber: p.sumber, klaster: p.klaster, masalah: p.uraian, target: p.target, capaian: p.capaian, gap: p.gap, dampak: 'Berpotensi menurunkan mutu & keselamatan layanan' }; });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-ident');
}
function addIdentifikasiMasalah() {
    var d = state.tabs[currentTabId];
    d.identifikasi.push({ id: nextUid('im'), potensialId: '', sumber: '', klaster: '', masalah: '', target: '', capaian: '', gap: '', dampak: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-ident-' + (d.identifikasi.length - 1));
}
function syncUsgFromIdentifikasi() {
    var d = state.tabs[currentTabId];
    if (!d.identifikasi.length) { alert('Daftar Identifikasi Masalah masih kosong.'); return; }
    d.usg.rows = d.identifikasi.map(function (im) { return { id: nextUid('usg'), identId: im.id, klaster: im.klaster, masalah: im.masalah, u: 4, s: 4, g: 4, f: 4, keterangan: im.dampak }; });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg');
}
function addUsgRow() {
    var d = state.tabs[currentTabId];
    d.usg.rows.push({ id: nextUid('usg'), identId: '', klaster: '', masalah: '', u: 4, s: 4, g: 4, f: 4, keterangan: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg-' + (d.usg.rows.length - 1));
}
function removeUsgRow(idx) { state.tabs[currentTabId].usg.rows.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg'); }
function updUsgRow(idx, key, val, rerender) {
    var r = state.tabs[currentTabId].usg.rows[idx]; if (!r) return;
    r[key] = (key === 'u' || key === 's' || key === 'g' || key === 'f') ? clampScore(val) : val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg-' + idx); } else schedulePreviewUpdate('tqm-usg-' + idx);
}
function pullTopUsgToPerumusan() {
    var d = state.tabs[currentTabId], m = getUsgRankedMeta(d.usg);
    if (m.topIdx < 0) { alert('Matriks USG/USGF masih kosong.'); return; }
    var top = d.usg.rows[m.topIdx];
    d.perumusan.usgTopId = top.id;
    d.perumusan.rumusanMasalah = top.masalah;
    d.akar.head = top.masalah.slice(0, 90);
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-rumusan');
}
function updPqField(idx, key, val, rerender) {
    state.tabs[currentTabId].pqcdsme.items[idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-pqcdsme'); } else schedulePreviewUpdate('tqm-pqcdsme');
}
function toggleTlSlot(rowIdx, slotIdx, isAct, checked) {
    var r = state.tabs[currentTabId].timeline.rows[rowIdx]; if (!r) return;
    r[isAct ? 'actualSlots' : 'planSlots'][slotIdx] = !!checked;
    renderActiveTabEditor(); triggerPreviewRefresh(isAct ? 'lamp-tl' : 'tqm-tl-plan');
}
function syncTlRealFromPlan() {
    state.tabs[currentTabId].timeline.rows.forEach(function (r) { r.actualSlots = r.planSlots.slice(); r.status = 'Tepat Waktu'; });
    renderActiveTabEditor(); triggerPreviewRefresh('lamp-tl');
}
function addAkarBranch() {
    var d = state.tabs[currentTabId], m = d.akar.method || 'fishbone';
    var cat = m === 'fishbone' ? 'Method' : (m === 'tree' ? 'Penyebab Langsung' : 'Faktor Kontributor');
    d.akar.branches.push({ id: nextUid('br'), kode: assignAutoBranchCode(d.akar.branches, m, cat), kategori: cat, faktor: '', w1: '', w2: '', w3: '', w4: '', w5: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-akar-' + (d.akar.branches.length - 1));
}
function removeAkarBranch(idx) { state.tabs[currentTabId].akar.branches.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('tqm-akar'); }
function updAkarBranch(idx, key, val, rerender) {
    state.tabs[currentTabId].akar.branches[idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-akar-' + idx); } else schedulePreviewUpdate('tqm-akar-' + idx);
}
function syncNgtFromAkar() {
    var d = state.tabs[currentTabId], vtrs = (d.team.members || []).filter(function (m) { return m.ikutVoting !== false; });
    d.ngt.rows = d.akar.branches.map(function (b, idx) {
        var sc = {}; vtrs.forEach(function (v) { sc[v.id] = Math.max(1, d.akar.branches.length - idx); });
        return { id: nextUid('ngt'), branchId: b.id, kode: b.kode, kategori: b.kategori, penyebab: getBranchDeepestWhy(b).text, scores: sc };
    });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-ngt');
}
function updNgtScore(rowIdx, memberId, val) {
    var r = state.tabs[currentTabId].ngt.rows[rowIdx]; if (!r) return;
    if (!r.scores) r.scores = {}; r.scores[memberId] = Math.max(0, parseInt(val, 10) || 0);
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-ngt');
}
function applyNgtWinnersToVerifikasi() {
    var d = state.tabs[currentTabId], meta = computeNgtRanking(d.ngt, d.team);
    var wins = d.ngt.rows.filter(function (_, idx) { return !!meta.selectedByIdx[idx]; });
    if (!wins.length) return;
    var defPos = VERIF_KESIMPULAN_OPTS[d.verifikasi.method || 'lapangan'][0];
    d.verifikasi.rows = wins.map(function (w) {
        return { id: nextUid('vf'), branchId: w.branchId, kode: w.kode, kategori: w.kategori, penyebabDiduga: w.penyebab, kesimpulan: defPos, faktaGap: '', terbuktiDominan: true, proporsi: Math.round(100 / wins.length) };
    });
    normalizeDominanProporsi();
}
function syncVerifikasiFromAkar() {
    var d = state.tabs[currentTabId], defPos = VERIF_KESIMPULAN_OPTS[d.verifikasi.method || 'lapangan'][0];
    if (!d.akar.branches.length) { alert('Belum ada cabang 5 Whys.'); return; }
    d.verifikasi.rows = d.akar.branches.map(function (b) {
        return { id: nextUid('vf'), branchId: b.id, kode: b.kode, kategori: b.kategori, penyebabDiduga: getBranchDeepestWhy(b).text, kesimpulan: defPos, faktaGap: '', terbuktiDominan: true, proporsi: Math.round(100 / d.akar.branches.length) };
    });
    normalizeDominanProporsi();
}
function setVerifMethod(m) {
    var d = state.tabs[currentTabId], opts = VERIF_KESIMPULAN_OPTS[m === 'korelasi' ? 'korelasi' : 'lapangan'];
    d.verifikasi.method = m === 'korelasi' ? 'korelasi' : 'lapangan';
    d.verifikasi.rows.forEach(function (r) { r.kesimpulan = r.terbuktiDominan ? opts[0] : opts[1]; });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-verif');
}
function onVerifKesimpulanChange(idx, val) {
    var r = state.tabs[currentTabId].verifikasi.rows[idx]; if (!r) return;
    r.kesimpulan = val; r.terbuktiDominan = (val === 'Terbukti di Lapangan' || val === 'Ada Korelasi');
    if (!r.terbuktiDominan) r.proporsi = 0; else if (!r.proporsi) r.proporsi = 25;
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-verif-' + idx);
}
function updVerifRow(idx, key, val, rerender) {
    state.tabs[currentTabId].verifikasi.rows[idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-verif-' + idx); } else schedulePreviewUpdate('tqm-verif-' + idx);
}
function normalizeDominanProporsi() {
    var d = state.tabs[currentTabId], doms = d.verifikasi.rows.filter(function (r) { return !!r.terbuktiDominan; });
    if (!doms.length) return;
    var sum = doms.reduce(function (a, r) { return a + Math.max(0, parseFloat(r.proporsi) || 0); }, 0), acc = 0;
    doms.forEach(function (r, i) {
        r.proporsi = i === doms.length - 1 ? Math.max(0, Math.round((100 - acc) * 10) / 10) : Math.round(((sum > 0 ? (r.proporsi / sum) : (1 / doms.length)) * 100) * 10) / 10;
        acc += r.proporsi;
    });
    d.verifikasi.rows.forEach(function (r) { if (!r.terbuktiDominan) r.proporsi = 0; });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-pie');
}
function syncSolusiFromDominan() {
    var d = state.tabs[currentTabId], doms = d.verifikasi.rows.filter(function (r) { return r.terbuktiDominan; });
    if (!doms.length) { alert('Belum ada Akar Terbukti Dominan.'); return; }
    d.solusi = [];
    doms.forEach(function (dm) {
        d.solusi.push(
            { id: nextUid('sol'), verifId: dm.id, kodeAkar: dm.kode, akarRef: dm.penyebabDiduga, alternatif: 'Alternatif 1 (Prioritas) mengatasi ' + dm.penyebabDiduga, c: 5, a: 4, r: 5, l: 5, terpilih: true, alasan: 'Solusi paling aplikatif & efisien' },
            { id: nextUid('sol'), verifId: dm.id, kodeAkar: dm.kode, akarRef: dm.penyebabDiduga, alternatif: 'Alternatif 2 (Pembanding)', c: 3, a: 3, r: 3, l: 4, terpilih: false, alasan: 'Alternatif pembanding' }
        );
    });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-sol');
}
function addSolusiRow() {
    var d = state.tabs[currentTabId];
    d.solusi.push({ id: nextUid('sol'), verifId: '', kodeAkar: '', akarRef: '', alternatif: '', c: 4, a: 4, r: 4, l: 4, terpilih: false, alasan: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-sol-' + (d.solusi.length - 1));
}
function sync5W2HFromSolusi() {
    var d = state.tabs[currentTabId], chosen = d.solusi.filter(function (s) { return s.terpilih && (s.alternatif || '').trim(); });
    if (!chosen.length) { alert('Belum ada Solusi Terpilih.'); return; }
    d.plan5w2h = chosen.map(function (s) {
        var br = findBranchByKodeOrId(d.akar.branches, '', s.kodeAkar);
        return {
            id: nextUid('p5'), solusiId: s.id, kodeAkar: s.kodeAkar, akarRef: s.akarRef,
            duriBesarRef: br ? getBranchBigBoneSummary(br, d.akar.method) : '', solusiRef: s.alternatif,
            what: s.alternatif, why: br ? getBranchBigBoneSummary(br, d.akar.method) : s.akarRef,
            who: d.pj, when: 'Jan–Des ' + state.cfg.tahun, where: state.cfg.puskesmas,
            how: 'Pelaksanaan sesuai SOP & pemantauan berkala Lokmin', howMuch: 'Rp 0 (Swadaya)',
            intermediateTarget: '100% sasaran menuntaskan ' + s.alternatif.slice(0, 55),
            interSebelum: 40, interTarget: 100, interSatuan: '%', estimasiBiaya: 0, sumberDana: 'Swadaya'
        };
    });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-5w2h');
}
function add5W2HRow() {
    var d = state.tabs[currentTabId];
    d.plan5w2h.push({ id: nextUid('p5'), solusiId: '', kodeAkar: '', akarRef: '', what: '', why: '', who: d.pj, when: '', where: '', how: '', howMuch: 'Rp 0', intermediateTarget: '', interSebelum: 0, interTarget: 100, interSatuan: '%', estimasiBiaya: 0, sumberDana: 'BLUD' });
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-5w2h-' + (d.plan5w2h.length - 1));
}
function syncImplFrom5W2H() {
    var d = state.tabs[currentTabId];
    d.implementasi.rows = buildDerivedImplementasiRows(d.plan5w2h, d);
    renderActiveTabEditor(); triggerPreviewRefresh('bab5');
}
function addImplRow() {
    var d = state.tabs[currentTabId];
    d.implementasi.rows.push({ id: nextUid('imp'), planId: '', kodeAkar: '', akarRef: '', what: '', why: '', when: '', where: '', who: d.pj, how: '', frekuensi: '1 Kali', realisasiBiaya: 0, sumberDana: 'Swadaya', hasilPelaksanaan: '', capaianAngka: 100, capaianSatuan: '%', capaianUraian: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('impl-row-' + (d.implementasi.rows.length - 1));
}
function removeImplRow(idx) { state.tabs[currentTabId].implementasi.rows.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('bab5'); }
function updImplRow(idx, key, val, rerender) {
    state.tabs[currentTabId].implementasi.rows[idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('impl-row-' + idx); } else schedulePreviewUpdate('impl-row-' + idx);
}
function syncMonevFromProfil() {
    var d = state.tabs[currentTabId], src = d.specs.profil_mutu || d.specs.kp_skp || d.specs.ppi_ind || [];
    if (!src.length) { alert('Belum ada indikator di Sub-Tab II.'); return; }
    d.monitoring.monthlyRows = src.map(function (x) {
        return { id: nextUid('mv'), nama: x.judul || x.skp || x.elemen || '', target: parseNumericVal(String(x.target || '').replace(/[^\d.,]/g, '')) || 100, unit: '%', months: new Array(12).fill('') };
    });
    renderActiveTabEditor(); triggerPreviewRefresh('monev-monthly');
}
function addMonevRow() {
    var d = state.tabs[currentTabId];
    d.monitoring.monthlyRows.push({ id: nextUid('mv'), nama: '', target: 100, unit: '%', months: new Array(12).fill('') });
    renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + (d.monitoring.monthlyRows.length - 1));
}
function removeMonevRow(idx) { state.tabs[currentTabId].monitoring.monthlyRows.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('monev-monthly'); }
function updMonevRowMeta(idx, key, val, rerender) {
    state.tabs[currentTabId].monitoring.monthlyRows[idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + idx); } else schedulePreviewUpdate('monev-row-' + idx);
}
function updMonevMonth(rowIdx, mIdx, val) {
    state.tabs[currentTabId].monitoring.monthlyRows[rowIdx].months[mIdx] = val === '' ? '' : (parseFloat(val) || 0);
    renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + rowIdx);
}
function syncMonevChkFromImpl() {
    var d = state.tabs[currentTabId];
    d.monitoring.checklist = buildDerivedMonitoringChecklist(d.implementasi.rows);
    renderActiveTabEditor(); triggerPreviewRefresh('monev-chk');
}
function addMonevChk() {
    var d = state.tabs[currentTabId];
    d.monitoring.checklist.push({ id: nextUid('chk'), implId: '', kodeAkar: '', akarRef: '', kegiatan: '', tepatWaktu: true, tepatSasaran: true, tepatTempat: true, tepatMetode: true, hambatan: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('monev-chk-' + (d.monitoring.checklist.length - 1));
}
function removeMonevChk(idx) { state.tabs[currentTabId].monitoring.checklist.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('monev-chk'); }
function updMonevChk(idx, key, val, rerender) {
    state.tabs[currentTabId].monitoring.checklist[idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('monev-chk-' + idx); } else schedulePreviewUpdate('monev-chk-' + idx);
}
function syncEvalFromPlanImpl() {
    var d = state.tabs[currentTabId];
    d.evaluasi.intermediate = buildDerivedEvaluasiIntermediate(d.plan5w2h, d.implementasi.rows);
    var mv = computeMonevStats(d), ig = d.initialGoal;
    d.evaluasi.initialGoal = { uraian: ig.labelIndikator, sebelum: ig.baselineNum, target: ig.targetNum, sesudah: parseNumericVal(mv.avg) || ig.targetNum, satuan: ig.unit, tercapai: true };
    renderActiveTabEditor(); triggerPreviewRefresh('eval-inter');
}
function addEvalInter() {
    var d = state.tabs[currentTabId];
    d.evaluasi.intermediate.push({ id: nextUid('evi'), planId: '', kodeAkar: '', akarRef: '', namaAkar: '', sebelum: 50, target: 100, sesudah: 100, satuan: '%', tercapai: true, keterangan: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('eval-inter-' + (d.evaluasi.intermediate.length - 1));
}
function removeEvalInter(idx) { state.tabs[currentTabId].evaluasi.intermediate.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('eval-inter'); }
function updEvalInter(idx, key, val, rerender) {
    var r = state.tabs[currentTabId].evaluasi.intermediate[idx]; r[key] = val; r.tercapai = (parseFloat(r.sesudah) || 0) >= (parseFloat(r.target) || 0);
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('eval-inter-' + idx); } else schedulePreviewUpdate('eval-inter-' + idx);
}
function syncSdcaFromImpl() {
    var d = state.tabs[currentTabId];
    d.standarBaru.rows = buildDerivedSdcaRows(d.implementasi.rows, d.evaluasi);
    renderActiveTabEditor(); triggerPreviewRefresh('bab8');
}
function addSdcaRow() {
    var d = state.tabs[currentTabId];
    d.standarBaru.rows.push({ id: nextUid('sdca'), implId: '', kodeAkar: '', akarRef: '', rencanaBerhasil: '', jenisDokumen: 'SK & SOP Baru', namaDokumen: 'SK dan SOP ', ringkasanStandar: '', pj: d.pj, jadwalMonevSdca: 'Bulanan', status: 'Ditetapkan' });
    renderActiveTabEditor(); triggerPreviewRefresh('sdca-row-' + (d.standarBaru.rows.length - 1));
}
function removeSdcaRow(idx) { state.tabs[currentTabId].standarBaru.rows.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('bab8'); }
function updSdcaRow(idx, key, val, rerender) {
    state.tabs[currentTabId].standarBaru.rows[idx][key] = val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh('sdca-row-' + idx); } else schedulePreviewUpdate('sdca-row-' + idx);
}
function addProtoStep() {
    var pr = state.tabs[currentTabId].prototype;
    pr.langkahInovasi.push({ judul: (pr.langkahInovasi.length + 1) + '. Langkah Baru', uraian: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('proto-sec');
}
function removeProtoStep(idx) { state.tabs[currentTabId].prototype.langkahInovasi.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('proto-sec'); }
function updProtoStep(idx, key, val) { state.tabs[currentTabId].prototype.langkahInovasi[idx][key] = val; schedulePreviewUpdate('proto-sec'); }
function updProtoLines(field, val) { state.tabs[currentTabId].prototype[field] = String(val || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean); schedulePreviewUpdate('proto-sec'); }
function addTeamMeetingRow() {
    var d = state.tabs[currentTabId], n = d.teamMeetings.rows.length + 1;
    d.teamMeetings.rows.push({ id: nextUid('mtg'), pertemuanKe: 'Pertemuan ' + n, tahapan: '', jadwalRencana: '', realisasiTanggal: '', tempat: 'Ruang Mutu', pesertaHadir: '', agenda: '', kesimpulanHasil: '' });
    renderActiveTabEditor(); triggerPreviewRefresh('lamp-mtg');
}
function removeTeamMeetingRow(idx) { state.tabs[currentTabId].teamMeetings.rows.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh('lamp-mtg'); }
function updMeetingRow(idx, key, val) { state.tabs[currentTabId].teamMeetings.rows[idx][key] = val; schedulePreviewUpdate('lamp-mtg'); }

// MULTI-LAMPIRAN DINAMIS
function addLampiranItem() {
    var o = getActiveDocObj(); if (!o.lampirans) o.lampirans = [];
    o.lampirans.push({ judul: 'LAMPIRAN TAMBAHAN ' + (o.lampirans.length + 1), intro: '', outro: '', orientation: 'portrait', tables: [] });
    renderActiveTabEditor(); triggerPreviewRefresh((currentTabId === 'induk' ? 'ilamp-' : 'lamp-') + (o.lampirans.length - 1));
}
function removeLampiranItem(idx) { getActiveDocObj().lampirans.splice(idx, 1); renderActiveTabEditor(); triggerPreviewRefresh(); }
function updLampField(idx, key, val, rerender) {
    var anc = (currentTabId === 'induk' ? 'ilamp-' : 'lamp-') + idx;
    getActiveDocObj().lampirans[idx][key] = key === 'orientation' ? normalizeOrientation(val) : val;
    if (rerender) { renderActiveTabEditor(); triggerPreviewRefresh(anc); } else schedulePreviewUpdate(anc);
}
function addLampTbl(lpIdx) {
    var lp = getActiveDocObj().lampirans[lpIdx]; if (!lp.tables) lp.tables = [];
    lp.tables.push({ judul: '', cols: ['No', 'Uraian', 'Target', 'Keterangan'], rows: [['1', '', '', '']] });
    renderActiveTabEditor(); triggerPreviewRefresh((currentTabId === 'induk' ? 'ilamp-' : 'lamp-') + lpIdx);
}
function removeLampTbl(lpIdx, tIdx) { getActiveDocObj().lampirans[lpIdx].tables.splice(tIdx, 1); renderActiveTabEditor(); triggerPreviewRefresh(); }
function updLampTblTitle(lpIdx, tIdx, val) { getActiveDocObj().lampirans[lpIdx].tables[tIdx].judul = val; schedulePreviewUpdate((currentTabId === 'induk' ? 'ilamp-' : 'lamp-') + lpIdx); }
function addLampTblCol(lpIdx, tIdx) {
    var tb = getActiveDocObj().lampirans[lpIdx].tables[tIdx]; tb.cols.push('Kolom ' + (tb.cols.length + 1));
    tb.rows.forEach(function (r) { r.push(''); }); renderActiveTabEditor(); triggerPreviewRefresh();
}
function removeLampTblCol(lpIdx, tIdx, cIdx) {
    var tb = getActiveDocObj().lampirans[lpIdx].tables[tIdx]; if (tb.cols.length <= 1) return;
    tb.cols.splice(cIdx, 1); tb.rows.forEach(function (r) { r.splice(cIdx, 1); }); renderActiveTabEditor(); triggerPreviewRefresh();
}
function updLampTblCol(lpIdx, tIdx, cIdx, val) { getActiveDocObj().lampirans[lpIdx].tables[tIdx].cols[cIdx] = val; schedulePreviewUpdate(); }
function addLampTblRow(lpIdx, tIdx) {
    var tb = getActiveDocObj().lampirans[lpIdx].tables[tIdx];
    tb.rows.push(tb.cols.map(function (_, i) { return i === 0 ? String(tb.rows.length + 1) : ''; }));
    renderActiveTabEditor(); triggerPreviewRefresh();
}
function removeLampTblRow(lpIdx, tIdx, rIdx) { getActiveDocObj().lampirans[lpIdx].tables[tIdx].rows.splice(rIdx, 1); renderActiveTabEditor(); triggerPreviewRefresh(); }
function updLampTblCell(lpIdx, tIdx, rIdx, cIdx, val) { getActiveDocObj().lampirans[lpIdx].tables[tIdx].rows[rIdx][cIdx] = val; schedulePreviewUpdate(); }
