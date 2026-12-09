// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 8/9 JS: js/mutu-ai-csv.js
// Berisi: Toast AI, Pembaca Excel .xlsx (SheetJS + Native Fallback),
//         Klien Cloudflare Worker (Tersembunyi), Dispatcher AI 26 Tugas
//         (Mandatori, Rutin, SOP Audit, TW I–IV, IMPP & 6 INM Induk),
//         serta 3 Jenis CSV (Tab / Induk / Semua) & Upload Smart-Merge
// ==========================================================================

var MAX_AI_FILE_BYTES = 4 * 1024 * 1024;
var _aiToastTimer = null;

function showAiToast(message, mode, autoHideMs) {
    var box = $('aiToast'), icon = $('aiToastIcon'), txt = $('aiToastText');
    if (!box || !txt) return;
    if (_aiToastTimer) clearTimeout(_aiToastTimer);
    box.className = 'ai-toast no-print' + (mode === 'success' ? ' is-success' : (mode === 'error' ? ' is-error' : ''));
    if (icon) {
        icon.className = mode === 'success'
            ? 'fa-solid fa-circle-check'
            : (mode === 'error' ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-spinner fa-spin');
    }
    txt.textContent = message;
    box.style.display = 'flex';
    if (autoHideMs && autoHideMs > 0) {
        _aiToastTimer = setTimeout(function () { box.style.display = 'none'; }, autoHideMs);
    }
}

function formatFileSizeID(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2).replace('.', ',') + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
}

// ==========================================================================
// 1. PEMBACA FILE AI (.XLSX SHEETJS + NATIVE JS FALLBACK, PDF, GAMBAR, CSV)
// ==========================================================================

function _colLettersToIndex(letters) {
    var col = 0;
    for (var i = 0; i < letters.length; i++) col = col * 26 + (letters.charCodeAt(i) - 64);
    return Math.max(0, col - 1);
}

async function _inflateRawToText(bytes) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Browser tidak mendukung dekompresi bawaan untuk .xlsx.');
    var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return await new Response(stream).text();
}

async function parseXlsxNative(arrayBuffer) {
    var bytes = new Uint8Array(arrayBuffer), dv = new DataView(arrayBuffer);
    var eocdOffset = -1, minOff = Math.max(0, bytes.length - 65557);
    for (var p = bytes.length - 22; p >= minOff; p--) {
        if (dv.getUint32(p, true) === 0x06054b50) { eocdOffset = p; break; }
    }
    if (eocdOffset < 0) throw new Error('Format file bukan arsip .xlsx yang valid.');

    var totalEntries = dv.getUint16(eocdOffset + 10, true);
    var ptr = dv.getUint32(eocdOffset + 16, true);
    var decoder = new TextDecoder('utf-8'), entries = {};

    for (var i = 0; i < totalEntries; i++) {
        if (dv.getUint32(ptr, true) !== 0x02014b50) break;
        var nameLen = dv.getUint16(ptr + 28, true), extraLen = dv.getUint16(ptr + 30, true), commentLen = dv.getUint16(ptr + 32, true);
        var name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
        entries[name] = { method: dv.getUint16(ptr + 10, true), compSize: dv.getUint32(ptr + 20, true), localOff: dv.getUint32(ptr + 42, true) };
        ptr += 46 + nameLen + extraLen + commentLen;
    }

    async function readEntry(name) {
        var meta = entries[name]; if (!meta) return '';
        var lo = meta.localOff;
        var start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
        var slice = bytes.subarray(start, start + meta.compSize);
        if (meta.method === 0) return decoder.decode(slice);
        if (meta.method === 8) return await _inflateRawToText(slice);
        return '';
    }

    var xp = new DOMParser(), sharedStrings = [], sheetNames = [];
    if (entries['xl/sharedStrings.xml']) {
        var ssDoc = xp.parseFromString(await readEntry('xl/sharedStrings.xml'), 'application/xml');
        Array.from(ssDoc.getElementsByTagName('si')).forEach(function (si) {
            sharedStrings.push(Array.from(si.getElementsByTagName('t')).map(function (t) { return t.textContent || ''; }).join(''));
        });
    }
    if (entries['xl/workbook.xml']) {
        var wbDoc = xp.parseFromString(await readEntry('xl/workbook.xml'), 'application/xml');
        Array.from(wbDoc.getElementsByTagName('sheet')).forEach(function (sn, idx) {
            sheetNames.push(sn.getAttribute('name') || ('Sheet' + (idx + 1)));
        });
    }

    var sheetKeys = Object.keys(entries).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/i.test(k); }).sort(function (a, b) {
        return (parseInt(a.replace(/\D+/g, ''), 10) || 0) - (parseInt(b.replace(/\D+/g, ''), 10) || 0);
    });

    var chunks = [];
    for (var sk = 0; sk < sheetKeys.length; sk++) {
        var doc = xp.parseFromString(await readEntry(sheetKeys[sk]), 'application/xml'), lines = [];
        Array.from(doc.getElementsByTagName('row')).forEach(function (rw) {
            var rowArr = [];
            Array.from(rw.getElementsByTagName('c')).forEach(function (cell, cIdx) {
                var m = (cell.getAttribute('r') || '').match(/^([A-Z]+)/i);
                var colIdx = m ? _colLettersToIndex(m[1].toUpperCase()) : cIdx;
                var tp = cell.getAttribute('t') || '', val = '';
                if (tp === 's') {
                    var vEl = cell.getElementsByTagName('v')[0];
                    val = sharedStrings[vEl ? parseInt(vEl.textContent, 10) : -1] || '';
                } else if (tp === 'inlineStr') {
                    val = Array.from(cell.getElementsByTagName('t')).map(function (t) { return t.textContent || ''; }).join('');
                } else {
                    var vEl2 = cell.getElementsByTagName('v')[0];
                    val = vEl2 ? (vEl2.textContent || '') : '';
                }
                rowArr[colIdx] = val;
            });
            if (rowArr.some(function (x) { return x && String(x).trim() !== ''; })) {
                for (var fi = 0; fi < rowArr.length; fi++) if (rowArr[fi] === undefined) rowArr[fi] = '';
                lines.push(rowArr.map(csvEscape).join(','));
            }
        });
        if (lines.length) chunks.push('[SHEET: ' + (sheetNames[sk] || ('Sheet' + (sk + 1))) + ']\n' + lines.join('\n'));
    }
    if (!chunks.length) throw new Error('Tidak ditemukan data tabel pada file Excel .xlsx.');
    return chunks.join('\n\n');
}

function readSingleFileForAi(file) {
    return new Promise(function (resolve, reject) {
        if (file.size > MAX_AI_FILE_BYTES) {
            reject(new Error('File "' + file.name + '" (' + formatFileSizeID(file.size) + ') melebihi batas maksimal 4 MB.'));
            return;
        }
        var lower = String(file.name || '').toLowerCase();
        var isXlsx = /\.xlsx$/.test(lower), isXlsOld = /\.xls$/.test(lower), isExcel = isXlsx || isXlsOld;
        var isText = (file.type === 'text/plain' || file.type === 'text/csv' || /\.(txt|csv)$/.test(lower));
        var reader = new FileReader();

        reader.onload = async function (ev) {
            if (isExcel) {
                if (typeof XLSX !== 'undefined') {
                    try {
                        var wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
                        var out = [];
                        wb.SheetNames.forEach(function (sn) {
                            var csvTxt = XLSX.utils.sheet_to_csv(wb.Sheets[sn], { blankrows: false });
                            if (csvTxt && csvTxt.trim()) out.push('[SHEET: ' + sn + ']\n' + csvTxt);
                        });
                        resolve({ name: file.name, mimeType: 'text/plain', textContent: out.join('\n\n') });
                        return;
                    } catch (ex) {
                        if (!isXlsx) { reject(new Error('Gagal membaca file Excel: ' + ex.message)); return; }
                    }
                }
                if (isXlsx) {
                    try {
                        var nativeTxt = await parseXlsxNative(ev.target.result);
                        resolve({ name: file.name, mimeType: 'text/plain', textContent: nativeTxt });
                    } catch (err) { reject(new Error('Gagal membaca .xlsx "' + file.name + '": ' + err.message)); }
                    return;
                }
                reject(new Error('Format lama .xls membutuhkan simpan ulang menjadi .xlsx atau .csv.'));
            } else if (isText) {
                resolve({ name: file.name, mimeType: 'text/plain', textContent: String(ev.target.result || '') });
            } else {
                var dataUrl = String(ev.target.result || '');
                resolve({ name: file.name, mimeType: file.type || 'application/pdf', base64: dataUrl.indexOf(',') >= 0 ? dataUrl.split(',')[1] : dataUrl });
            }
        };
        reader.onerror = function () { reject(new Error('Gagal membaca file ' + file.name)); };

        if (isExcel) reader.readAsArrayBuffer(file);
        else if (isText) reader.readAsText(file, 'UTF-8');
        else reader.readAsDataURL(file);
    });
}

function validateAiFileInput(inputId, infoId) {
    var inp = $(inputId), infoEl = $(infoId);
    if (!inp) return true;
    var files = inp.files ? Array.from(inp.files) : [];
    if (!files.length) { if (infoEl) { infoEl.textContent = ''; infoEl.className = 'file-info-text'; } return true; }
    if (files.length > 3) {
        alert('Maksimal 3 file sekaligus agar pemrosesan AI stabil.');
        inp.value = '';
        if (infoEl) { infoEl.textContent = 'Ditolak: maksimal 3 file sekaligus.'; infoEl.className = 'file-info-text is-error'; }
        return false;
    }
    var bad = [], ok = [];
    files.forEach(function (f) {
        if (f.size > MAX_AI_FILE_BYTES) bad.push(f.name + ' (' + formatFileSizeID(f.size) + ')');
        else ok.push(f.name + ' (' + formatFileSizeID(f.size) + ')');
    });
    if (bad.length) {
        alert('Upload ditolak (> 4 MB):\n- ' + bad.join('\n- '));
        inp.value = '';
        if (infoEl) { infoEl.textContent = 'Ditolak (> 4 MB): ' + bad.join(', '); infoEl.className = 'file-info-text is-error'; }
        return false;
    }
    if (infoEl) { infoEl.textContent = 'Siap diproses AI: ' + ok.join(' | '); infoEl.className = 'file-info-text is-valid'; }
    return true;
}

function resetAiFileInput(inputId, infoId) {
    if ($(inputId)) $(inputId).value = '';
    if ($(infoId)) { $(infoId).textContent = ''; $(infoId).className = 'file-info-text'; }
}

async function callMutuAiWorker(task, payload, fileInputId, loadingMsg) {
    showAiToast(loadingMsg || 'AI Gemini sedang menganalisis data...', 'loading');
    try {
        var files = [];
        var inp = fileInputId ? $(fileInputId) : null;
        if (inp && inp.files && inp.files.length) {
            files = await Promise.all(Array.from(inp.files).slice(0, 3).map(readSingleFileForAi));
        }
        var resp = await fetch(AI_INTERNAL_CONFIG.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-App-Token': AI_INTERNAL_CONFIG.token },
            body: JSON.stringify({ task: task, payload: payload, files: files })
        });
        var rawText = await resp.text();
        var json = {};
        try { json = JSON.parse(rawText); } catch (e) { throw new Error('Respons server tidak valid (HTTP ' + resp.status + ')'); }
        if (!resp.ok || !json.ok) throw new Error((json && json.error) || ('HTTP ' + resp.status));
        showAiToast('AI Gemini (' + (json.model || '3.5-flash-lite') + ') selesai memproses!', 'success', 2800);
        return json.data;
    } catch (err) {
        showAiToast('Gagal AI: ' + err.message, 'error', 4800);
        alert('Gagal memproses AI Gemini:\n' + err.message);
        return null;
    }
}

function _schemaColDesc(secKey) {
    var sc = SPEC_SCHEMAS[secKey];
    if (!sc) return '';
    return sc.fields.filter(function (f) { return f.t !== 'ro'; }).map(function (f) {
        return f.k + ' (' + f.l + (f.opts ? '; pilihan: ' + f.opts.join('/') : '') + (f.min !== undefined ? '; angka ' + f.min + '-' + f.max : '') + ')';
    }).join(', ');
}

// ==========================================================================
// 2. DISPATCHER AI KONTEKSTUAL v3.0 (13 TAB, MANDATORI, RUTIN, SOP & TW I–IV)
// ==========================================================================

async function runAiStageTask(task, boxId) {
    var c = state.cfg, t = getTabDef(currentTabId), d = state.tabs[currentTabId];
    var narasiEl = $('aiNarasi_' + boxId), narasi = narasiEl ? narasiEl.value.trim() : '';
    var fileId = $('aiFile_' + boxId) ? ('aiFile_' + boxId) : null;

    var baseCtx = {
        instansi: c.puskesmas + ' (' + c.pemda + ')',
        tahun: c.tahun, tahunData: c.tahunData,
        tabId: currentTabId, tabNama: t.nama, regulasi: t.reg,
        pj: (d && d.pj) || t.pj, catatanUser: narasi
    };

    // 1. RINGKASAN EKSEKUTIF (TAB 1–13)
    if (task === 'ringkasan') {
        var ex = buildAutoExecSummaryData(currentTabId);
        var rExec = await callMutuAiWorker('ringkasan', Object.assign(baseCtx, { metrikOtomatis: ex.rows, narasiSaatIni: ex.autoText }), null, 'AI menyusun Ringkasan Eksekutif ' + t.short + '...');
        if (rExec && rExec.ringkasanNarasi) {
            getActiveDocObj().ringkasanNarasi = rExec.ringkasanNarasi;
            renderActiveTabEditor(); triggerPreviewRefresh('anchor-ringkasan');
        }
        return;
    }

    // 2. KONSOLIDASI LAPORAN INDUK KETUA TIM MUTU (TAB 13)
    if (task === 'induk_consolidate') {
        baseCtx.kumulatif6Inm = collectCumulativeInmRows();
        baseCtx.imppTerpilih = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || null;
        baseCtx.rekap12Tim = MUTU_TABS.filter(function (x) { return !x.isInduk; }).map(function (x) {
            var td = state.tabs[x.id], mv = computeMonevStats(td);
            return { tim: x.nama, terisi: isTabFilled(x.id), rataCapaian: mv.avg, tema: td.perumusan.temaPerbaikan, evaluasi: td.evaluasi.kesimpulan, jumlahSdca: (td.standarBaru.rows || []).length };
        });
        var rInd = await callMutuAiWorker('induk_consolidate', baseCtx, fileId, 'AI mengonsolidasikan 12 Tim Mutu, 6 INM & IMPP...');
        if (!rInd) return;
        ['ringkasanNarasi', 'analisisIlp', 'evaluasiTahunan', 'rekomendasiRtl', 'penutup'].forEach(function (k) {
            if (rInd[k]) state.induk[k] = rInd[k];
        });
        renderActiveTabEditor(); triggerPreviewRefresh('anchor-ringkasan');
        return;
    }

    // 3. IMPP DI TAB 13 LAPORAN INDUK
    if (task === 'induk_impp_sel' || task === 'induk_impp_prof') {
        var isSel = (task === 'induk_impp_sel');
        var sKey = isSel ? 'impp_sel' : 'profil_mutu';
        var ctxImpp = Object.assign(baseCtx, {
            judulTabel: SPEC_SCHEMAS[sKey].title,
            spesifikasiKolom: _schemaColDesc(sKey),
            kandidatSaatIni: state.induk.imppSel,
            masalahLintasTim: MUTU_TABS.filter(function (x) { return !x.isInduk; }).map(function (x) { return x.short + ': ' + (state.tabs[x.id].perumusan.temaPerbaikan || '-'); })
        });
        var rImpp = await callMutuAiWorker('spec_rows', ctxImpp, null, 'AI menyusun ' + (isSel ? 'Seleksi IMPP 3H+1P' : 'Profil Indikator IMPP') + '...');
        if (rImpp && Array.isArray(rImpp.items) && rImpp.items.length) {
            if (isSel) {
                state.induk.imppSel = rImpp.items.map(function (it) { it.id = nextUid('ip'); return it; });
                applySpecSchemaCalc('impp_sel', state.induk.imppSel);
            } else {
                state.induk.imppProfil = rImpp.items.map(function (it) { it.id = nextUid('pm'); return it; });
            }
            renderActiveTabEditor(); triggerPreviewRefresh(isSel ? 'ind-impp-sel' : 'ind-impp-prof');
        }
        return;
    }

    if (!d) return;

    // 4. BAB I PENDAHULUAN
    if (task === 'bab1') {
        var r1 = await callMutuAiWorker('pendahuluan_bab1', Object.assign(baseCtx, { judulDokumen: d.judul }), fileId, 'AI menyusun BAB I Pendahuluan ' + t.short + '...');
        if (!r1) return;
        ['latarBelakang', 'tujuan', 'manfaat', 'dasarHukum'].forEach(function (k) { if (r1[k]) d.pendahuluan[k] = r1[k]; });
        renderActiveTabEditor(); triggerPreviewRefresh('bab1');
        return;
    }

    // 5. INSTRUMEN MANDATORI TIM (TERMASUK AUDIT SOP)
    if (task.indexOf('spec:') === 0) {
        var secKey = task.slice(5), sc = SPEC_SCHEMAS[secKey];
        if (!sc) return;
        var extraCtx = { judulTabel: sc.title, spesifikasiKolom: _schemaColDesc(secKey), dataSaatIni: (d.specs[secKey] || []).slice(0, 5) };
        if (secKey === 'aud_rnc') extraCtx.objekWajibDanPrioritas = buildAutoAuditPlanFromTabs();
        if (secKey === 'aud_til') {
            extraCtx.rencanaAuditSop = d.specs.aud_rnc || [];
            extraCtx.instruksiKhusus = 'Pecah Judul SOP dari rencanaAuditSop menjadi kriteria langkah kritis prosedural yang dapat diobservasi langsung di lapangan beserta tingkat kepatuhannya.';
        }
        if (secKey === 'aud_tem') extraCtx.daftarTilik = d.specs.aud_til || [];
        var rSp = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, extraCtx), fileId, 'AI menyusun ' + sc.title + '...');
        if (rSp && Array.isArray(rSp.items) && rSp.items.length) {
            d.specs[secKey] = rSp.items.map(function (it) { it.id = nextUid('sp'); return it; });
            applySpecSchemaCalc(secKey, d.specs[secKey]);
            renderActiveTabEditor(); triggerPreviewRefresh('sec-' + secKey);
        }
        return;
    }

    // 6. LAPORAN RUTIN MANDATORI MELEKAT PADA TIM (BAB VI)
    if (task.indexOf('rutin:') === 0) {
        var rKey = task.slice(6), rSc = SPEC_SCHEMAS[rKey];
        if (!rSc) return;
        var rRt = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: rSc.title, spesifikasiKolom: _schemaColDesc(rKey),
            capaianBulanan: d.monitoring.monthlyRows, rencana5w2h: d.plan5w2h, dataSaatIni: (d.rutin[rKey] || []).slice(0, 5)
        }), fileId, 'AI menyusun ' + rSc.title + '...');
        if (rRt && Array.isArray(rRt.items) && rRt.items.length) {
            d.rutin[rKey] = rRt.items.map(function (it) { it.id = nextUid('rt'); return it; });
            renderActiveTabEditor(); triggerPreviewRefresh('rutin-' + rKey);
        }
        return;
    }

    // 7. PROFIL INDIKATOR MUTU (LAHIR DI BAB III BERDASARKAN TEMA PRIORITAS)
    if (task === 'profil_mutu') {
        var rPrf = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: SPEC_SCHEMAS.profil_mutu.title, spesifikasiKolom: _schemaColDesc('profil_mutu'),
            temaPrioritas: d.perumusan, initialGoal: d.initialGoal,
            instruksiKhusus: 'Susun 1-2 Profil Indikator Mutu yang lahir langsung sebagai alat ukur keberhasilan temaPrioritas & initialGoal.'
        }), null, 'AI menyusun Profil Indikator Mutu dari Tema Prioritas...');
        if (rPrf && Array.isArray(rPrf.items) && rPrf.items.length) {
            d.profilIndikator = rPrf.items.map(function (it) { it.id = nextUid('pm'); return it; });
            renderActiveTabEditor(); triggerPreviewRefresh('profil-mutu');
        }
        return;
    }

    // 8. MASALAH POTENSIAL
    if (task === 'masalah_potensial') {
        var rP = await callMutuAiWorker('masalah_potensial', Object.assign(baseCtx, { instrumenMandatoriTim: d.specs }), fileId, 'AI mengekstrak Masalah Potensial dari 2 sumber...');
        if (rP && Array.isArray(rP.items) && rP.items.length) {
            d.potensial = rP.items.map(function (it) { return { id: nextUid('mp'), sumber: it.sumber || SUMBER_MASALAH_OPTS[0], klaster: it.klaster || '', uraian: it.uraian || '', target: it.target || '-', capaian: it.capaian || '-', gap: it.gap || '-', masukIdentifikasi: it.masukIdentifikasi !== false }; });
            renderActiveTabEditor(); triggerPreviewRefresh('tqm-pot');
        }
        return;
    }

    // 9. IDENTIFIKASI & PRIORITAS USGF
    if (task === 'identifikasi_usg') {
        var rIu = await callMutuAiWorker('identifikasi_usg', Object.assign(baseCtx, { usgMethod: d.usg.method, potensialTerpilih: d.potensial.filter(function (p) { return p.masukIdentifikasi; }) }), null, 'AI menyusun Identifikasi & Prioritas ' + d.usg.method.toUpperCase() + '...');
        if (!rIu) return;
        if (Array.isArray(rIu.identifikasi) && rIu.identifikasi.length) d.identifikasi = rIu.identifikasi.map(function (im) { return { id: nextUid('im'), potensialId: '', sumber: im.sumber || '', klaster: im.klaster || '', masalah: im.masalah || '', target: im.target || '-', capaian: im.capaian || '-', gap: im.gap || '-', dampak: im.dampak || '' }; });
        if (Array.isArray(rIu.usg) && rIu.usg.length) d.usg.rows = rIu.usg.map(function (u) { return { id: nextUid('usg'), identId: '', klaster: u.klaster || '', masalah: u.masalah || '', u: clampScore(u.u), s: clampScore(u.s), g: clampScore(u.g), f: clampScore(u.f), keterangan: u.keterangan || '' }; });
        renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg');
        return;
    }

    if (task === 'usg_score') {
        var rUs = await callMutuAiWorker('usg_score', Object.assign(baseCtx, { usgMethod: d.usg.method, rows: d.usg.rows.map(function (r, idx) { return { index: idx, klaster: r.klaster, masalah: r.masalah }; }) }), null, 'AI menghitung skor prioritas...');
        if (rUs && Array.isArray(rUs.rows)) {
            rUs.rows.forEach(function (it, i) { var r = d.usg.rows[typeof it.index === 'number' ? it.index : i]; if (!r) return; r.u = clampScore(it.u); r.s = clampScore(it.s); r.g = clampScore(it.g); r.f = clampScore(it.f); if (it.keterangan) r.keterangan = it.keterangan; });
            renderActiveTabEditor(); triggerPreviewRefresh('tqm-usg');
        }
        return;
    }

    // 10. PERUMUSAN TEMA, SMART & OTOMATIS SINKRON PROFIL INDIKATOR
    if (task === 'perumusan_smart') {
        var um = getUsgRankedMeta(d.usg), top = um.topIdx >= 0 ? d.usg.rows[um.topIdx] : { masalah: d.perumusan.rumusanMasalah };
        var rRs = await callMutuAiWorker('perumusan_smart', Object.assign(baseCtx, { masalahPrioritas1: top }), null, 'AI menyusun Tema, Judul & Initial Goal SMART...');
        if (!rRs) return;
        if (rRs.rumusanMasalah) d.perumusan.rumusanMasalah = rRs.rumusanMasalah;
        if (rRs.temaPerbaikan) d.perumusan.temaPerbaikan = rRs.temaPerbaikan;
        if (rRs.judulPerbaikan) d.perumusan.judulPerbaikan = rRs.judulPerbaikan;
        if (top.masalah) d.akar.head = top.masalah.slice(0, 90);
        if (rRs.smart) Object.assign(d.initialGoal.smart, rRs.smart);
        if (rRs.smartNarasi) d.initialGoal.smartNarasi = rRs.smartNarasi;
        if (rRs.baselineNum !== undefined) d.initialGoal.baselineNum = parseFloat(rRs.baselineNum) || 0;
        if (rRs.targetNum !== undefined) d.initialGoal.targetNum = parseFloat(rRs.targetNum) || 0;
        if (rRs.unit !== undefined) d.initialGoal.unit = rRs.unit;
        renderActiveTabEditor(); triggerPreviewRefresh('tqm-rumusan');
        return;
    }

    if (task === 'tqm_pqcdsme_ai') {
        var rPq = await callMutuAiWorker('tqm_pqcdsme_ai', Object.assign(baseCtx, { rumusan: d.perumusan }), null, 'AI menganalisis 7 unsur PQCDSME...');
        if (!rPq) return;
        if (rPq.ringkasan) d.pqcdsme.ringkasan = rPq.ringkasan;
        if (Array.isArray(rPq.items)) {
            var mp = {}; rPq.items.forEach(function (x) { if (x.kode) mp[String(x.kode).toUpperCase()] = x; });
            d.pqcdsme.items.forEach(function (cur) { var f = mp[cur.kode]; if (f) { if (PQCDSME_RELEVANSI_OPTS.indexOf(f.relevansi) >= 0) cur.relevansi = f.relevansi; if (f.kondisiSaatIni) cur.kondisiSaatIni = f.kondisiSaatIni; if (f.targetKontribusi) cur.targetKontribusi = f.targetKontribusi; } });
        }
        renderActiveTabEditor(); triggerPreviewRefresh('tqm-pqcdsme');
        return;
    }

    if (task === 'tqm_timeline_rencana_ai' || task === 'tqm_timeline_realisasi_ai') {
        var isReal = (task === 'tqm_timeline_realisasi_ai');
        var rTl = await callMutuAiWorker(task, Object.assign(baseCtx, { periodLabels: d.timeline.periodLabels, rows: d.timeline.rows, tema: d.perumusan.temaPerbaikan }), null, 'AI menyusun Time Line ' + (isReal ? 'Realisasi' : 'Rencana') + '...');
        if (!rTl) return;
        if (isReal && rTl.ringkasan) d.timeline.ringkasanRealisasi = rTl.ringkasan;
        var pLen = d.timeline.periodLabels.length;
        if (Array.isArray(rTl.items)) {
            d.timeline.rows.forEach(function (rw, idx) {
                var it = rTl.items[idx]; if (!it) return;
                if (!isReal && Array.isArray(it.planSlots)) rw.planSlots = normalizeBoolSlots(it.planSlots, pLen);
                if (isReal && Array.isArray(it.actualSlots)) rw.actualSlots = normalizeBoolSlots(it.actualSlots, pLen);
                if (it.status) rw.status = it.status; if (it.catatan) rw.catatan = it.catatan; if (it.catatanRealisasi) rw.catatanRealisasi = it.catatanRealisasi;
            });
        }
        renderActiveTabEditor(); triggerPreviewRefresh(isReal ? 'lamp-tl' : 'tqm-tl-plan');
        return;
    }

    if (task === 'akar_penyebab') {
        var rAk = await callMutuAiWorker('akar_penyebab', Object.assign(baseCtx, { method: d.akar.method, rumusanMasalah: d.perumusan.rumusanMasalah, tema: d.perumusan.temaPerbaikan }), null, 'AI menggali 5 Whys (' + d.akar.method.toUpperCase() + ')...');
        if (rAk && Array.isArray(rAk.branches) && rAk.branches.length) {
            if (rAk.head) d.akar.head = rAk.head;
            if (Array.isArray(rAk.dampak)) d.akar.treeDampak = rAk.dampak.join('\n');
            d.akar.branches = rAk.branches.map(function (b, i) { var cat = d.akar.method === 'fishbone' ? (FISHBONE_CATS.indexOf(b.kategori) >= 0 ? b.kategori : 'Method') : (b.kategori || 'Faktor'); return { id: nextUid('br'), kode: b.kode || assignAutoBranchCode([], d.akar.method, cat) + i, kategori: cat, faktor: b.faktor || b.w1 || '', w1: b.w1 || '', w2: b.w2 || '', w3: b.w3 || '', w4: b.w4 || '', w5: b.w5 || '' }; });
            renderActiveTabEditor(); triggerPreviewRefresh('tqm-akar');
        }
        return;
    }

    if (task === 'tqm_ngt_ai') {
        var nMeta = computeNgtRanking(d.ngt, d.team);
        var rNg = await callMutuAiWorker('tqm_ngt_ai', Object.assign(baseCtx, { voters: nMeta.voters, kandidat: d.ngt.rows }), null, 'AI membantu skor Voting NGT Tim...');
        if (!rNg) return;
        if (rNg.catatanKesepakatan) d.ngt.catatan = rNg.catatanKesepakatan;
        if (Array.isArray(rNg.rows)) d.ngt.rows.forEach(function (tgt, idx) { var m = rNg.rows[idx]; if (!m || !Array.isArray(m.scores)) return; tgt.scores = {}; nMeta.voters.forEach(function (v, vi) { tgt.scores[v.id] = parseInt(m.scores[vi], 10) || 1; }); });
        renderActiveTabEditor(); triggerPreviewRefresh('tqm-ngt');
        return;
    }

    if (task === 'verifikasi_akar') {
        if (!d.verifikasi.rows.length) syncVerifikasiFromAkar();
        var rVf = await callMutuAiWorker('verifikasi_akar', Object.assign(baseCtx, { verifMethod: d.verifikasi.method, penyebabDidugaDominan: d.verifikasi.rows }), null, 'AI menyusun Verifikasi & Pie 100%...');
        if (!rVf) return;
        if (Array.isArray(rVf.rows)) {
            var opts = VERIF_KESIMPULAN_OPTS[d.verifikasi.method || 'lapangan'];
            d.verifikasi.rows.forEach(function (rw, i) { var it = rVf.rows[i]; if (!it) return; rw.terbuktiDominan = it.terbuktiDominan !== false; rw.kesimpulan = it.kesimpulan || (rw.terbuktiDominan ? opts[0] : opts[1]); if (it.faktaGap) rw.faktaGap = it.faktaGap; rw.proporsi = rw.terbuktiDominan ? (parseFloat(it.proporsi) || 25) : 0; });
        }
        if (rVf.ringkasanDominan) d.verifikasi.kesimpulan = rVf.ringkasanDominan;
        normalizeDominanProporsi();
        return;
    }

    if (task === 'solusi_carl') {
        var doms = d.verifikasi.rows.filter(function (r) { return r.terbuktiDominan; });
        var rSl = await callMutuAiWorker('solusi_carl', Object.assign(baseCtx, { akarTerbuktiDominan: doms }), null, 'AI menyusun solusi CARL (>=2/akar)...');
        if (rSl && Array.isArray(rSl.items) && rSl.items.length) {
            var dMap = {}; doms.forEach(function (dm) { dMap[String(dm.kode).toUpperCase()] = dm; });
            d.solusi = rSl.items.map(function (it) { var dm = dMap[String(it.kodeAkar || '').toUpperCase()]; return { id: nextUid('sol'), verifId: dm ? dm.id : '', kodeAkar: it.kodeAkar || (dm ? dm.kode : ''), akarRef: it.akarRef || (dm ? dm.penyebabDiduga : ''), alternatif: it.alternatif || '', c: clampScore(it.c), a: clampScore(it.a), r: clampScore(it.r), l: clampScore(it.l), terpilih: !!it.terpilih, alasan: it.alasan || '' }; });
            renderActiveTabEditor(); triggerPreviewRefresh('tqm-sol');
        }
        return;
    }

    if (task === 'rencana_5w2h') {
        var rP5 = await callMutuAiWorker('rencana_5w2h', Object.assign(baseCtx, { solusiTerpilih: d.solusi.filter(function (s) { return s.terpilih; }) }), null, 'AI menyusun Matriks 5W+2H...');
        if (rP5 && Array.isArray(rP5.items) && rP5.items.length) {
            d.plan5w2h = rP5.items.map(function (it) { return { id: nextUid('p5'), solusiId: '', kodeAkar: it.kodeAkar || '', akarRef: it.akarRef || '', what: it.what || '', why: it.why || '', who: it.who || d.pj, when: it.when || '', where: it.where || c.puskesmas, how: it.how || '', howMuch: it.howMuch || 'Rp 0', intermediateTarget: it.intermediateTarget || '', interSebelum: parseFloat(it.interSebelum) || 0, interTarget: parseFloat(it.interTarget) || 100, interSatuan: it.interSatuan || '%', estimasiBiaya: parseFloat(it.estimasiBiaya) || 0, sumberDana: it.sumberDana || 'BLUD' }; });
            renderActiveTabEditor(); triggerPreviewRefresh('tqm-5w2h');
        }
        return;
    }

    if (task === 'tqm_implementasi_ai') {
        var rIm = await callMutuAiWorker('tqm_implementasi_ai', Object.assign(baseCtx, { rencana5w2h: d.plan5w2h }), fileId, 'AI menyusun Laporan Implementasi...');
        if (!rIm) return;
        if (rIm.ringkasanPelaksanaan) d.implementasi.ringkasan = rIm.ringkasanPelaksanaan;
        if (Array.isArray(rIm.items) && rIm.items.length) d.implementasi.rows = rIm.items.map(function (it) { return { id: nextUid('imp'), planId: '', kodeAkar: it.kodeAkar || '', akarRef: it.akarRef || '', what: it.what || '', why: it.why || '', when: it.when || '', where: it.where || '', who: it.who || d.pj, how: it.how || '', frekuensi: it.frekuensi || '1 Kali', realisasiBiaya: parseFloat(it.realisasiBiaya) || 0, sumberDana: it.sumberDana || 'BLUD', hasilPelaksanaan: it.hasilPelaksanaan || '', capaianAngka: parseFloat(it.capaianAngka) || 100, capaianSatuan: it.capaianSatuan || '%', capaianUraian: it.capaianUraian || '' }; });
        renderActiveTabEditor(); triggerPreviewRefresh('bab5');
        return;
    }

    // 11. MONITORING BULANAN + EVALUASI TRIWULANAN TW I–IV (KETEPATAN, HAMBATAN & CARA MENGATASI)
    if (task === 'tqm_monitoring_ai') {
        var rMn = await callMutuAiWorker('tqm_monitoring_ai', Object.assign(baseCtx, { implementasi: d.implementasi.rows, monthlyRows: d.monitoring.monthlyRows, laporanRutin: d.rutin }), fileId, 'AI menyusun Capaian Bulanan, Evaluasi TW I–IV & RTL...');
        if (!rMn) return;
        if (Array.isArray(rMn.monthlyRows) && rMn.monthlyRows.length) {
            d.monitoring.monthlyRows = rMn.monthlyRows.map(function (r, idx) {
                var prev = d.monitoring.monthlyRows[idx];
                return { id: nextUid('mv'), inmCode: (prev && prev.inmCode) || r.inmCode || '', nama: r.nama || '', target: parseFloat(r.target) || 100, unit: r.unit !== undefined ? r.unit : '%', months: Array.isArray(r.months) && r.months.length === 12 ? r.months : new Array(12).fill('') };
            });
        }
        if (Array.isArray(rMn.triwulanEval) && rMn.triwulanEval.length) {
            var baseTw = createDefaultTriwulanEval();
            d.monitoring.triwulanEval = baseTw.map(function (def, i) {
                var src = rMn.triwulanEval[i] || {};
                return {
                    tw: def.tw, periode: src.periode || def.periode,
                    tepatWaktu: src.tepatWaktu !== false, tepatMetode: src.tepatMetode !== false,
                    tepatSasaran: src.tepatSasaran !== false, tepatTempat: src.tepatTempat !== false,
                    kesimpulan: src.kesimpulan || '', hambatan: src.hambatan || '', caraMengatasi: src.caraMengatasi || ''
                };
            });
        }
        if (rMn.kesimpulan) d.monitoring.kesimpulan = rMn.kesimpulan;
        if (rMn.rtl) d.monitoring.rtl = rMn.rtl;
        renderActiveTabEditor(); triggerPreviewRefresh('bab6');
        return;
    }

    if (task === 'tqm_evaluasi_ai') {
        var rEv = await callMutuAiWorker('tqm_evaluasi_ai', Object.assign(baseCtx, { initialGoal: d.initialGoal, rencana5w2h: d.plan5w2h, monitoring: d.monitoring }), fileId, 'AI menyusun Evaluasi Tahunan, Pareto & Dampak...');
        if (!rEv) return;
        if (Array.isArray(rEv.intermediate) && rEv.intermediate.length) d.evaluasi.intermediate = rEv.intermediate.map(function (e) { return { id: nextUid('evi'), planId: '', kodeAkar: e.kodeAkar || '', akarRef: e.akarRef || '', namaAkar: e.namaAkar || '', sebelum: parseFloat(e.sebelum) || 0, target: parseFloat(e.target) || 100, sesudah: parseFloat(e.sesudah) || 0, satuan: e.satuan || '%', tercapai: e.tercapai !== false, keterangan: e.keterangan || '' }; });
        if (rEv.initialGoal) Object.assign(d.evaluasi.initialGoal, rEv.initialGoal);
        if (rEv.statusBerhasil !== undefined) d.evaluasi.statusBerhasil = !!rEv.statusBerhasil;
        ['kesimpulan', 'dampakPositif', 'peluangPengembangan', 'dampakNegatif', 'upayaMitigasi'].forEach(function (k) { if (rEv[k]) d.evaluasi[k] = rEv[k]; });
        renderActiveTabEditor(); triggerPreviewRefresh('bab7');
        return;
    }

    if (task === 'tqm_standar_baru_ai') {
        var rSd = await callMutuAiWorker('tqm_standar_baru_ai', Object.assign(baseCtx, { implementasi: d.implementasi.rows, evaluasi: d.evaluasi }), null, 'AI menyusun Standar Baru SK/SOP (SDCA)...');
        if (!rSd) return;
        if (rSd.pernyataan) d.standarBaru.pernyataan = rSd.pernyataan;
        if (Array.isArray(rSd.items) && rSd.items.length) d.standarBaru.rows = rSd.items.map(function (it) { return { id: nextUid('sdca'), implId: '', kodeAkar: it.kodeAkar || '', akarRef: it.akarRef || '', rencanaBerhasil: it.rencanaBerhasil || '', jenisDokumen: SDCA_DOC_TYPES.indexOf(it.jenisDokumen) >= 0 ? it.jenisDokumen : 'SK & SOP Baru', namaDokumen: it.namaDokumen || '', ringkasanStandar: it.ringkasanStandar || '', pj: it.pj || d.pj, jadwalMonevSdca: it.jadwalMonevSdca || 'Bulanan', status: it.status || 'Ditetapkan' }; });
        renderActiveTabEditor(); triggerPreviewRefresh('bab8');
        return;
    }

    if (task === 'tqm_prototype_ai') {
        var rPr = await callMutuAiWorker('tqm_prototype_ai', Object.assign(baseCtx, { tema: d.perumusan.temaPerbaikan, plan5w2h: d.plan5w2h, evaluasi: d.evaluasi, sdca: d.standarBaru.rows }), null, 'AI merancang Diagram Prototype...');
        if (!rPr) return;
        ['judul', 'inputKondisi', 'langkahInovasi', 'outputMutu', 'outcomeDampak', 'narasi'].forEach(function (k) { if (rPr[k]) d.prototype[k] = rPr[k]; });
        renderActiveTabEditor(); triggerPreviewRefresh('proto-sec');
        return;
    }

    if (task === 'tqm_rapat_tim_ai') {
        var rMt = await callMutuAiWorker('tqm_rapat_tim_ai', Object.assign(baseCtx, { team: d.team, timeline: d.timeline }), null, 'AI menyusun Rekap Pertemuan Tim...');
        if (!rMt) return;
        if (rMt.catatan) d.teamMeetings.catatan = rMt.catatan;
        if (Array.isArray(rMt.items) && rMt.items.length) d.teamMeetings.rows = rMt.items.map(function (it, i) { return { id: nextUid('mtg'), pertemuanKe: it.pertemuanKe || ('Pertemuan ' + (i + 1)), tahapan: it.tahapan || '', jadwalRencana: it.jadwalRencana || '', realisasiTanggal: it.realisasiTanggal || '', tempat: it.tempat || 'Ruang Mutu', pesertaHadir: it.pesertaHadir || '', agenda: it.agenda || '', kesimpulanHasil: it.kesimpulanHasil || '' }; });
        renderActiveTabEditor(); triggerPreviewRefresh('lamp-mtg');
    }
}

// ==========================================================================
// 3. SIMPAN 3 JENIS CSV (PER TAB / INDUK SAJA / KESELURUHAN) & SMART-MERGE
// ==========================================================================

function csvEscape(val) {
    var s = String(val === undefined || val === null ? '' : val);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function csvRow(cols) { return cols.map(csvEscape).join(','); }

function parseCSV(text) {
    if (!text) return [];
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    var rows = [], row = [], cur = '', inQ = false;
    for (var i = 0; i < text.length; i++) {
        var ch = text[i], nx = text[i + 1];
        if (inQ) {
            if (ch === '"' && nx === '"') { cur += '"'; i++; }
            else if (ch === '"') inQ = false;
            else cur += ch;
        } else {
            if (ch === '"') inQ = true;
            else if (ch === ',') { row.push(cur); cur = ''; }
            else if (ch === '\r' && nx === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; i++; }
            else if (ch === '\n' || ch === '\r') { row.push(cur); rows.push(row); row = []; cur = ''; }
            else cur += ch;
        }
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows;
}

function sanitizeFilename(name) {
    return String(name || 'GeneratorMutu').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, '_').trim().slice(0, 110);
}

function saveToCSV(scope) {
    var mode = 'ALL', target = 'all';
    if (scope === 'tab') {
        if (currentTabId === 'induk') { mode = 'INDUK_ONLY'; target = 'induk'; }
        else { mode = 'TAB'; target = currentTabId; }
    } else if (scope === 'induk_only') {
        mode = 'INDUK_ONLY'; target = 'induk';
    }

    var lines = [
        csvRow(['TYPE', 'TAB_ID', 'KEY', 'VALUE']),
        csvRow(['APP', 'GENERATOR_MUTU_V3', mode, target]),
        csvRow(['UI', '', 'paperSize', currentPaperSize]),
        csvRow(['UI', '', 'fontFamily', currentFontFamily]),
        csvRow(['UI', '', 'fontSize', String(currentFontSize)]),
        csvRow(['UI', '', 'lineSpacing', currentLineSpacing])
    ];

    Object.keys(state.cfg).forEach(function (k) { lines.push(csvRow(['CFG', '', k, state.cfg[k]])); });

    if (mode === 'INDUK_ONLY' || mode === 'ALL') {
        Object.keys(state.induk).forEach(function (k) { lines.push(csvRow(['INDUK', 'induk', k, JSON.stringify(state.induk[k])])); });
    }
    if (mode === 'ALL') {
        Object.keys(state.tabs).forEach(function (tid) {
            Object.keys(state.tabs[tid]).forEach(function (k) { lines.push(csvRow(['TAB', tid, k, JSON.stringify(state.tabs[tid][k])])); });
        });
    } else if (mode === 'TAB' && state.tabs[target]) {
        Object.keys(state.tabs[target]).forEach(function (k) { lines.push(csvRow(['TAB', target, k, JSON.stringify(state.tabs[target][k])])); });
    }

    var pusk = (state.cfg.puskesmas || 'Puskesmas').replace(/\s+/g, '_');
    var label = mode === 'ALL' ? 'Keseluruhan_13Tab' : (mode === 'INDUK_ONLY' ? 'Induk_Saja' : 'Tab_' + target.toUpperCase());
    var fname = sanitizeFilename('GeneratorMutu_' + label + '_' + (state.cfg.tahun || '2027') + '_' + pusk) + '.csv';

    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = fname; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showAiToast('CSV tersimpan: ' + fname, 'success', 3000);
}

function uploadFromCSV(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
        try {
            var rows = parseCSV(e.target.result);
            if (!rows || rows.length < 2) throw new Error('Berkas CSV kosong atau tidak valid.');
            var mode = 'ALL', target = '', importedCount = 0, touchedTabs = {};

            rows.forEach(function (c) {
                var tp = String(c[0] || '').trim().toUpperCase();
                if (tp === 'APP' && /^GENERATOR_MUTU_V/i.test(c[1] || '')) {
                    mode = c[2] || 'ALL'; target = c[3] || '';
                } else if (tp === 'UI' && c[2] && mode === 'ALL') {
                    if (c[2] === 'paperSize' && PAPER_SIZES[c[3]]) currentPaperSize = c[3];
                    if (c[2] === 'fontFamily' && FONT_FAMILIES[c[3]]) currentFontFamily = c[3];
                    if (c[2] === 'fontSize') currentFontSize = parseInt(c[3], 10) || 11;
                    if (c[2] === 'lineSpacing' && LINE_SPACINGS[c[3]]) currentLineSpacing = c[3];
                } else if (tp === 'CFG' && c[2] && mode !== 'TAB') {
                    state.cfg[c[2]] = c[3] !== undefined ? c[3] : '';
                } else if (tp === 'INDUK' && c[2] && mode !== 'TAB') {
                    try { state.induk[c[2]] = JSON.parse(c[3]); importedCount++; } catch (ex1) {}
                } else if (tp === 'TAB' && c[1] && state.tabs[c[1]] && c[2] && mode !== 'INDUK_ONLY') {
                    try { state.tabs[c[1]][c[2]] = JSON.parse(c[3]); touchedTabs[c[1]] = 1; importedCount++; } catch (ex2) {}
                }
            });

            if (!importedCount) throw new Error('Format berkas bukan CSV ekspor Generator Mutu.');

            Object.keys(touchedTabs).forEach(function (tid) {
                var td = state.tabs[tid];
                if (!td.joins) td.joins = {};
                if (!td.rutin) td.rutin = buildMandatoryRoutineReports(tid, state.cfg.tahun);
                if (!td.monitoring.triwulanEval || !td.monitoring.triwulanEval.length) td.monitoring.triwulanEval = createDefaultTriwulanEval();
                Object.keys(td.specs || {}).forEach(function (sk) { applySpecSchemaCalc(sk, td.specs[sk]); });
            });
            if (state.induk && Array.isArray(state.induk.imppSel)) applySpecSchemaCalc('impp_sel', state.induk.imppSel);

            applyPaperSizeStyles(currentPaperSize);
            applyFontStyles();
            applyLineSpacingStyles(currentLineSpacing);

            if (mode === 'TAB' && state.tabs[target]) currentTabId = target;
            else if (mode === 'INDUK_ONLY') currentTabId = 'induk';

            renderNavbar(); renderTabBar(); renderSidebar(); triggerPreviewRefresh('anchor-kop');
            var msg = mode === 'TAB'
                ? ('Smart-Merge berhasil ke Tab ' + getTabDef(target).short + ' (tab lain tetap utuh).')
                : (mode === 'INDUK_ONLY' ? 'CSV Laporan Induk Saja berhasil dimuat.' : ('CSV Keseluruhan (' + Object.keys(touchedTabs).length + ' Tim + Induk) berhasil dimuat.'));
            showAiToast(msg, 'success', 3600);
        } catch (err) {
            alert('Gagal membaca CSV:\n' + err.message);
        }
    };
    reader.readAsText(file, 'UTF-8');
    event.target.value = '';
}
