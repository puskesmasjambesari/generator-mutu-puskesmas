// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.0 by Anwar Hidayat
// FILE 7/8 JS: js/mutu-ai-csv.js
// Fokus: Toast AI, Pembaca Excel .xlsx (SheetJS + Native Fallback),
//        Klien Cloudflare Worker (6 Tugas Fokus Akreditasi & Periode),
//        Ekspor 3 Jenis CSV (Tab / Induk / Semua) & Upload Smart-Merge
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
// 1. PEMBACA FILE AI (.XLSX SHEETJS + NATIVE FALLBACK, PDF, GAMBAR, CSV, TXT)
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
        showAiToast('AI Gemini (' + (json.model || '3.5-flash-lite') + ') selesai memproses!', 'success', 2600);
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
// 2. DISPATCHER AI v4.0 (MURNI AKREDITASI & PERIODE TW I – TAHUNAN)
// ==========================================================================

async function runAiStageTask(task, boxId) {
    var c = state.cfg, t = getTabDef(currentTabId), d = state.tabs[currentTabId], pm = getPeriodMeta();
    var narasiEl = $('aiNarasi_' + boxId), narasi = narasiEl ? narasiEl.value.trim() : '';
    var fileId = $('aiFile_' + boxId) ? ('aiFile_' + boxId) : null;

    var baseCtx = {
        instansi: c.puskesmas + ' (' + c.pemda + ')',
        tahun: c.tahun, tahunData: c.tahunData,
        periodeAktif: pm.label, periodeKode: pm.key,
        tabId: currentTabId, tabNama: t.nama, regulasi: t.reg,
        pj: (d && d.pj) || t.pj, catatanUser: narasi
    };

    // 1. RINGKASAN EKSEKUTIF SESUAI PERIODE AKTIF (TAB 1–13)
    if (task === 'ringkasan') {
        var ex = buildAutoExecSummaryData(currentTabId, pm.key);
        var rExec = await callMutuAiWorker('ringkasan', Object.assign(baseCtx, { metrikOtomatis: ex.rows, narasiSaatIni: ex.autoText }), null, 'AI menyusun Ringkasan Eksekutif ' + t.short + ' (' + pm.short + ')...');
        if (rExec && rExec.ringkasanNarasi) {
            getActiveDocObj().ringkasanNarasi = rExec.ringkasanNarasi;
            renderActiveTabEditor(); triggerPreviewRefresh('anchor-ringkasan');
        }
        return;
    }

    // 2. KONSOLIDASI LAPORAN INDUK KETUA TIM MUTU (TAB 13)
    if (task === 'induk_consolidate') {
        baseCtx.kumulatif6Inm = collectCumulativeInmRows(pm.key);
        baseCtx.imppTerpilih = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || null;
        baseCtx.imppMonthly = state.induk.imppMonthly || [];
        baseCtx.rekap12Tim = MUTU_TABS.filter(function (x) { return !x.isInduk; }).map(function (x) {
            var td = state.tabs[x.id], st = computePeriodStats(td.monthlyRows, pm.key);
            return { tim: x.nama, terisi: isTabFilled(x.id), rataCapaian: st.avg, tercapai: st.met + '/' + st.measured, jumlahPdsa: (td.pdsaRows || []).length };
        });
        var rInd = await callMutuAiWorker('induk_consolidate', baseCtx, fileId, 'AI mengonsolidasikan 12 Tim, 6 INM & IMPP (' + pm.short + ')...');
        if (!rInd) return;
        ['ringkasanNarasi', 'analisisIlp', 'evaluasiPeriode', 'rekomendasiRtm', 'penutup'].forEach(function (k) {
            if (rInd[k]) state.induk[k] = rInd[k];
        });
        renderActiveTabEditor(); triggerPreviewRefresh('anchor-ringkasan');
        return;
    }

    // 3. IMPP DI TAB 13 LAPORAN INDUK
    if (task === 'induk_impp_sel' || task === 'induk_impp_prof') {
        var isSel = (task === 'induk_impp_sel'), sKey = isSel ? 'impp_sel' : 'profil_mutu';
        var rImpp = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: SPEC_SCHEMAS[sKey].title,
            spesifikasiKolom: _schemaColDesc(sKey),
            kandidatSaatIni: state.induk.imppSel,
            indikatorLintasTim: MUTU_TABS.filter(function (x) { return !x.isInduk; }).map(function (x) {
                var r0 = state.tabs[x.id].monthlyRows && state.tabs[x.id].monthlyRows[0];
                return x.short + ': ' + (r0 ? r0.nama : x.nama);
            })
        }), null, 'AI menyusun ' + (isSel ? 'Seleksi IMPP 3H+1P' : 'Profil Indikator IMPP') + '...');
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

    // 4. BAB I PENDAHULUAN RINGKAS (Latar Belakang, Tujuan, Dasar Hukum)
    if (task === 'bab1') {
        var r1 = await callMutuAiWorker('pendahuluan_bab1', Object.assign(baseCtx, { judulDokumen: d.judul }), fileId, 'AI menyusun BAB I Pendahuluan ' + t.short + '...');
        if (!r1) return;
        ['latarBelakang', 'tujuan', 'dasarHukum'].forEach(function (k) { if (r1[k]) d.pendahuluan[k] = r1[k]; });
        renderActiveTabEditor(); triggerPreviewRefresh('bab1');
        return;
    }

    // 5. PROFIL INDIKATOR MUTU TIM
    if (task === 'profil_mutu') {
        var rPrf = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: SPEC_SCHEMAS.profil_mutu.title,
            spesifikasiKolom: _schemaColDesc('profil_mutu'),
            inmMelekat: d.specs.inm_tim || [],
            dataSaatIni: (d.profilIndikator || []).slice(0, 4),
            instruksiKhusus: 'Susun 2-3 Profil Indikator Mutu akreditasi yang terukur, termasuk INM melekat bila ada pada tim ini.'
        }), null, 'AI menyusun Profil Indikator Mutu ' + t.short + '...');
        if (rPrf && Array.isArray(rPrf.items) && rPrf.items.length) {
            d.profilIndikator = rPrf.items.map(function (it) { it.id = nextUid('pm'); return it; });
            renderActiveTabEditor(); triggerPreviewRefresh('profil-mutu');
        }
        return;
    }

    // 6. INSTRUMEN MANDATORI TIM (ICRA, KP, HVA, HRA, MANRISK/FMEA, SKM, AUDIT SOP)
    if (task.indexOf('spec:') === 0) {
        var secKey = task.slice(5), sc = SPEC_SCHEMAS[secKey];
        if (!sc) return;
        var extraCtx = { judulTabel: sc.title, spesifikasiKolom: _schemaColDesc(secKey), dataSaatIni: (d.specs[secKey] || []).slice(0, 5) };
        if (secKey === 'aud_rnc') extraCtx.objekWajibDanPrioritas = buildAutoAuditPlanFromTabs();
        if (secKey === 'aud_til') {
            extraCtx.rencanaAuditSop = d.specs.aud_rnc || [];
            extraCtx.instruksiKhusus = 'Pecah Judul SOP dari rencanaAuditSop menjadi langkah kritis prosedural yang dapat diobservasi langsung di lapangan beserta tingkat kepatuhan.';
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

    // 7. LAPORAN RUTIN MANDATORI MELEKAT TIM
    if (task.indexOf('rutin:') === 0) {
        var rKey = task.slice(6), rSc = SPEC_SCHEMAS[rKey];
        if (!rSc) return;
        var rRt = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: rSc.title, spesifikasiKolom: _schemaColDesc(rKey),
            capaianBulanan: d.monthlyRows, dataSaatIni: (d.rutin[rKey] || []).slice(0, 5)
        }), fileId, 'AI menyusun ' + rSc.title + '...');
        if (rRt && Array.isArray(rRt.items) && rRt.items.length) {
            d.rutin[rKey] = rRt.items.map(function (it) { it.id = nextUid('rt'); return it; });
            renderActiveTabEditor(); triggerPreviewRefresh('rutin-' + rKey);
        }
        return;
    }

    // 8. CAPAIAN BULANAN (LANGKAH 2 — SUPPORT UPLOAD EXCEL/CSV/PDF)
    if (task === 'monitoring_bulanan') {
        var rMn = await callMutuAiWorker('monitoring_bulanan', Object.assign(baseCtx, {
            profilIndikator: d.profilIndikator, monthlyRowsSaatIni: d.monthlyRows
        }), fileId, 'AI mengekstrak Capaian Bulanan ' + t.short + '...');
        if (rMn && Array.isArray(rMn.monthlyRows) && rMn.monthlyRows.length) {
            d.monthlyRows = rMn.monthlyRows.map(function (r, idx) {
                var prev = d.monthlyRows[idx];
                return {
                    id: nextUid('mv'),
                    inmCode: (prev && prev.inmCode) || r.inmCode || '',
                    nama: r.nama || '',
                    target: parseFloat(r.target) || 100,
                    unit: r.unit !== undefined ? r.unit : '%',
                    months: Array.isArray(r.months) && r.months.length === 12 ? r.months : new Array(12).fill('')
                };
            });
            renderActiveTabEditor(); triggerPreviewRefresh('monev-monthly');
        }
        return;
    }

    // 9. EVALUASI TW I–IV, PDSA RINGKAS & REKOMENDASI SOP (LANGKAH 3)
    if (task === 'analisis_pdsa') {
        var rPd = await callMutuAiWorker('analisis_pdsa', Object.assign(baseCtx, {
            capaianBulanan: d.monthlyRows,
            laporanRutin: d.rutin,
            instrumenMandatori: d.specs
        }), fileId, 'AI menyusun Evaluasi ' + pm.short + ', PDSA Ringkas & Rekomendasi SOP...');
        if (!rPd) return;
        if (Array.isArray(rPd.triwulanEval) && rPd.triwulanEval.length) {
            var baseTw = createDefaultTriwulanEval(c.tahun);
            d.triwulanEval = baseTw.map(function (def, i) {
                var src = rPd.triwulanEval[i] || {};
                return {
                    tw: def.tw, periode: src.periode || def.periode,
                    tepatWaktu: src.tepatWaktu !== false, tepatMetode: src.tepatMetode !== false,
                    tepatSasaran: src.tepatSasaran !== false, tepatTempat: src.tepatTempat !== false,
                    kesimpulan: src.kesimpulan || '', hambatan: src.hambatan || '', caraMengatasi: src.caraMengatasi || ''
                };
            });
        }
        if (Array.isArray(rPd.pdsaRows) && rPd.pdsaRows.length) {
            d.pdsaRows = rPd.pdsaRows.map(function (p) {
                return {
                    id: nextUid('pd'), periode: p.periode || pm.short,
                    indikator: p.indikator || '', capaianVsTarget: p.capaianVsTarget || '',
                    penyebab: p.penyebab || '', rtl: p.rtl || '', pj: p.pj || d.pj,
                    evaluasi: p.evaluasi || '', status: p.status || 'Proses'
                };
            });
        }
        if (rPd.rekomendasiSop) d.rekomendasiSop = rPd.rekomendasiSop;
        renderActiveTabEditor(); triggerPreviewRefresh('bab4');
    }
}

// ==========================================================================
// 3. SIMPAN 3 JENIS CSV (PER TAB / INDUK SAJA / KESELURUHAN) & SMART-MERGE
//    + KOMPATIBILITAS MIGRASI OTOMATIS DARI CSV v3.0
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
        csvRow(['APP', 'GENERATOR_MUTU_V4', mode, target]),
        csvRow(['UI', '', 'period', currentPeriod]),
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
    var fname = sanitizeFilename('GeneratorMutuV4_' + label + '_' + currentPeriod.toUpperCase() + '_' + (state.cfg.tahun || '2027') + '_' + pusk) + '.csv';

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
                    if (c[2] === 'period' && REPORT_PERIODS[c[3]]) currentPeriod = c[3];
                    if (c[2] === 'paperSize' && PAPER_SIZES[c[3]]) currentPaperSize = c[3];
                    if (c[2] === 'fontFamily' && FONT_FAMILIES[c[3]]) currentFontFamily = c[3];
                    if (c[2] === 'fontSize') currentFontSize = parseInt(c[3], 10) || 11;
                    if (c[2] === 'lineSpacing' && LINE_SPACINGS[c[3]]) currentLineSpacing = c[3];
                } else if (tp === 'CFG' && c[2] && mode !== 'TAB') {
                    state.cfg[c[2]] = c[3] !== undefined ? c[3] : '';
                } else if (tp === 'INDUK' && c[2] && mode !== 'TAB') {
                    try {
                        var vInd = JSON.parse(c[3]);
                        // Migrasi mulus bila unggah CSV v3.0
                        if (c[2] === 'evaluasiTahunan') state.induk.evaluasiPeriode = vInd;
                        else if (c[2] === 'rekomendasiRtl') state.induk.rekomendasiRtm = vInd;
                        else if (state.induk.hasOwnProperty(c[2])) state.induk[c[2]] = vInd;
                        importedCount++;
                    } catch (ex1) {}
                } else if (tp === 'TAB' && c[1] && state.tabs[c[1]] && c[2] && mode !== 'INDUK_ONLY') {
                    try {
                        var vTab = JSON.parse(c[3]);
                        var td = state.tabs[c[1]];
                        // Migrasi mulus bila unggah CSV v3.0
                        if (c[2] === 'monitoring' && vTab && typeof vTab === 'object') {
                            if (Array.isArray(vTab.monthlyRows)) td.monthlyRows = vTab.monthlyRows;
                            if (Array.isArray(vTab.triwulanEval) && vTab.triwulanEval.length) td.triwulanEval = vTab.triwulanEval;
                        } else if (td.hasOwnProperty(c[2])) {
                            td[c[2]] = vTab;
                        }
                        touchedTabs[c[1]] = 1; importedCount++;
                    } catch (ex2) {}
                }
            });

            if (!importedCount) throw new Error('Format berkas bukan CSV ekspor Generator Mutu.');

            Object.keys(touchedTabs).forEach(function (tid) {
                var td = state.tabs[tid];
                if (!td.joins) td.joins = {};
                if (!td.rutin) td.rutin = buildMandatoryRoutineReports(tid, state.cfg.tahun);
                if (!Array.isArray(td.triwulanEval) || td.triwulanEval.length !== 4) td.triwulanEval = createDefaultTriwulanEval(state.cfg.tahun);
                if (!Array.isArray(td.pdsaRows)) td.pdsaRows = [];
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
