// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v2.0 by Anwar Hidayat
// FILE 7/7 JS: js/mutu-app.js
// Berisi: Kontrol Kertas A4/F4, Tipografi, Zoom Fit Lebar, Logo Kustom,
//         Cetak/PDF, Listener Auto-Highlight Sidebar -> Preview,
//         Ikon SVG Tombol Native & Inisialisasi DOMContentLoaded
// ==========================================================================

var _resizeZoomTimer = null;

function applyPaperSizeStyles(sizeKey) {
    var cfg = PAPER_SIZES[sizeKey] || PAPER_SIZES.a4;
    document.documentElement.style.setProperty('--page-w', cfg.w);
    document.documentElement.style.setProperty('--page-h', cfg.h);
    var st = $('dynamicPagePrintStyle');
    if (st) {
        st.textContent =
            '@page { size: ' + cfg.w + ' ' + cfg.h + '; margin: 0; }\n' +
            '@page portrait-page { size: ' + cfg.w + ' ' + cfg.h + '; margin: 0; }\n' +
            '@page landscape-page { size: ' + cfg.h + ' ' + cfg.w + '; margin: 0; }';
    }
}

function setPaperSize(sizeKey) {
    if (!PAPER_SIZES[sizeKey]) return;
    currentPaperSize = sizeKey;
    applyPaperSizeStyles(sizeKey);
    renderNavbar();
    updatePreview(lastFocusAnchor);
}

function applyFontStyles() {
    var fam = FONT_FAMILIES[currentFontFamily] || FONT_FAMILIES.arial;
    document.documentElement.style.setProperty('--doc-font-family', fam.css);
    document.documentElement.style.setProperty('--doc-font-size', currentFontSize + 'pt');
}

function setFontFamily(famKey) {
    if (!FONT_FAMILIES[famKey]) return;
    currentFontFamily = famKey;
    applyFontStyles();
    renderNavbar();
    updatePreview(lastFocusAnchor);
}

function setFontSize(ptVal) {
    if (ptVal !== 10 && ptVal !== 11 && ptVal !== 12) return;
    currentFontSize = ptVal;
    applyFontStyles();
    renderNavbar();
    updatePreview(lastFocusAnchor);
}

function applyLineSpacingStyles(val) {
    var sp = LINE_SPACINGS[val] || LINE_SPACINGS['1.15'];
    document.documentElement.style.setProperty('--doc-line-height', sp.css);
}

function setLineSpacing(val) {
    if (!LINE_SPACINGS[val]) return;
    currentLineSpacing = val;
    applyLineSpacingStyles(val);
    renderNavbar();
    updatePreview(lastFocusAnchor);
}

function setPreviewZoom(zoomVal) {
    var allowed = ['fit', '0.75', '0.85', '1'];
    currentPreviewZoom = allowed.indexOf(String(zoomVal)) >= 0 ? String(zoomVal) : 'fit';
    var prevBadge = $('pageSummaryBadge') ? $('pageSummaryBadge').innerHTML : '';
    renderPreviewToolbar();
    if ($('pageSummaryBadge') && prevBadge) $('pageSummaryBadge').innerHTML = prevBadge;
    applyPreviewZoom();
}

function handleLogoUpload(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
        customLogoDataUrl = e.target.result;
        triggerPreviewRefresh('anchor-kop');
    };
    reader.readAsDataURL(file);
}

function printDocument() {
    updatePreview();
    requestAnimationFrame(function () { window.print(); });
}

// SOROT OTOMATIS PREVIEW SAAT PENGGUNA MEMILIH / MENGKLIK INPUT DI SIDEBAR
document.addEventListener('focusin', function (ev) {
    var side = $('appSidebar');
    if (!side || !ev.target || !side.contains(ev.target)) return;
    var el = ev.target.closest ? ev.target.closest('[data-anc]') : null;
    if (el) {
        var anc = el.getAttribute('data-anc');
        if (anc) {
            lastFocusAnchor = anc;
            focusPreviewAnchor(anc, true);
        }
    }
});

// IKON SVG NATIVE UNTUK TOMBOL AKSI (PANAH URUTAN, HAPUS, RESET)
(function initNativeActionSvgIcons() {
    var SVG_MAP = {
        'fa-arrow-up': '<svg class="btn-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>',
        'fa-arrow-down': '<svg class="btn-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>',
        'fa-trash': '<svg class="btn-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
        'fa-xmark': '<svg class="btn-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>'
    };
    function upgrade(root) {
        if (!root || !root.querySelectorAll) return;
        root.querySelectorAll('button i.fa-arrow-up, button i.fa-arrow-down, button i.fa-trash, button i.fa-xmark').forEach(function (el) {
            Object.keys(SVG_MAP).some(function (cls) {
                if (el.classList.contains(cls)) {
                    var sp = document.createElement('span'); sp.innerHTML = SVG_MAP[cls];
                    if (el.parentNode && sp.firstChild) el.parentNode.replaceChild(sp.firstChild, el);
                    return true;
                }
                return false;
            });
        });
    }
    window.addEventListener('DOMContentLoaded', function () {
        var side = $('appSidebar');
        if (!side) return;
        upgrade(side);
        new MutationObserver(function () { upgrade(side); }).observe(side, { childList: true, subtree: true });
    });
})();

// INISIALISASI UTAMA APLIKASI
window.addEventListener('DOMContentLoaded', function () {
    applyPaperSizeStyles(currentPaperSize);
    applyFontStyles();
    applyLineSpacingStyles(currentLineSpacing);

    renderNavbar();
    renderTabBar();
    renderPreviewToolbar();
    renderSidebar();
    updatePreview();

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { updatePreview(); });
    }
});

window.addEventListener('resize', function () {
    if (_resizeZoomTimer) clearTimeout(_resizeZoomTimer);
    _resizeZoomTimer = setTimeout(function () { applyPreviewZoom(); }, 120);
});
