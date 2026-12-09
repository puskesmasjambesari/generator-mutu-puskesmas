// ==========================================================================
// GENERATOR MUTU AKREDITASI PUSKESMAS PRO v4.1 by Anwar Hidayat
// FILE 7/8 JS: js/mutu-ai-csv.js
// Fitur v4.1:
// - Paket Konteks Lintas-Tab Cerdas untuk AI Gemini (membaca 12 Tim, 6 INM,
//   IMPP, Audit SOP & data tab aktif sendiri agar 100% koheren antar bab)
// - Tugas AI baru: rtm_induk_ai (RTM I Awal Tahun & RTM TW II–IV)
// - Migrasi mulus saat Upload CSV dari v3.0 / v4.0 (termasuk KP & SKM)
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
    if (autoHideMs && autoHideMs > 0) _aiToastTimer = setTimeout(function () { box.style.display = 'none'; }, autoHideMs);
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

    var totalEntries = dv.getUint16(eocdOffset + 10, true), ptr = dv.getUint32(eocdOffset + 16, true);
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
                if (tp === 's') { var vEl = cell.getElementsByTagName('v')[0]; val = sharedStrings[vEl ? parseInt(vEl.textContent, 10) : -1] || ''; }
                else if (tp === 'inlineStr') { val = Array.from(cell.getElementsByTagName('t')).map(function (t) { return t.textContent || ''; }).join(''); }
                else { var vEl2 = cell.getElementsByTagName('v')[0]; val = vEl2 ? (vEl2.textContent || '') : ''; }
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
        if (file.size > MAX_AI_FILE_BYTES) { reject(new Error('File "' + file.name + '" (' + formatFileSizeID(file.size) + ') melebihi batas 4 MB.')); return; }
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
                        wb.SheetNames.forEach(function (sn) { var csvTxt = XLSX.utils.sheet_to_csv(wb.Sheets[sn], { blankrows: false }); if (csvTxt && csvTxt.trim()) out.push('[SHEET: ' + sn + ']\n' + csvTxt); });
                        resolve({ name: file.name, mimeType: 'text/plain', textContent: out.join('\n\n') });
                        return;
                    } catch (ex) { if (!isXlsx) { reject(new Error('Gagal membaca file Excel: ' + ex.message)); return; } }
                }
                if (isXlsx) {
                    try { resolve({ name: file.name, mimeType: 'text/plain', textContent: await parseXlsxNative(ev.target.result) }); }
                    catch (err) { reject(new Error('Gagal membaca .xlsx "' + file.name + '": ' + err.message)); }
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
    var inp = $(inputId), infoEl = $(infoId); if (!inp) return true;
    var files = inp.files ? Array.from(inp.files) : [];
    if (!files.length) { if (infoEl) { infoEl.textContent = ''; infoEl.className = 'file-info-text'; } return true; }
    if (files.length > 3) { alert('Maksimal 3 file sekaligus.'); inp.value = ''; if (infoEl) { infoEl.textContent = 'Ditolak: maksimal 3 file.'; infoEl.className = 'file-info-text is-error'; } return false; }
    var bad = [], ok = [];
    files.forEach(function (f) { if (f.size > MAX_AI_FILE_BYTES) bad.push(f.name + ' (' + formatFileSizeID(f.size) + ')'); else ok.push(f.name + ' (' + formatFileSizeID(f.size) + ')'); });
    if (bad.length) { alert('Upload ditolak (> 4 MB):\n- ' + bad.join('\n- ')); inp.value = ''; if (infoEl) { infoEl.textContent = 'Ditolak (> 4 MB): ' + bad.join(', '); infoEl.className = 'file-info-text is-error'; } return false; }
    if (infoEl) { infoEl.textContent = 'Siap diproses AI: ' + ok.join(' | '); infoEl.className = 'file-info-text is-valid'; }
    return true;
}

function resetAiFileInput(inputId, infoId) {
    if ($(inputId)) $(inputId).value = '';
    if ($(infoId)) { $(infoId).textContent = ''; $(infoId).className = 'file-info-text'; }
}

async function callMutuAiWorker(task, payload, fileInputId, loadingMsg) {
    showAiToast(loadingMsg || 'AI Gemini sedang menganalisis data lintas-tab...', 'loading');
    try {
        var files = [], inp = fileInputId ? $(fileInputId) : null;
        if (inp && inp.files && inp.files.length) files = await Promise.all(Array.from(inp.files).slice(0, 3).map(readSingleFileForAi));
        var resp = await fetch(AI_INTERNAL_CONFIG.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-App-Token': AI_INTERNAL_CONFIG.token },
            body: JSON.stringify({ task: task, payload: payload, files: files })
        });
        var rawText = await resp.text(), json = {};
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
    var sc = SPEC_SCHEMAS[secKey]; if (!sc) return '';
    return sc.fields.filter(function (f) { return f.t !== 'ro'; }).map(function (f) {
        return f.k + ' (' + f.l + (f.opts ? '; pilihan: ' + f.opts.join('/') : '') + (f.min !== undefined ? '; angka ' + f.min + '-' + f.max : '') + ')';
    }).join(', ');
}

// SNAPSHOT LINTAS-TAB RINGKAS AGAR AI MEMAHAMI KONTEKS PUSKESMAS SECARA MENYELURUH
function buildCrossTabSnapshot(periodKey) {
    var pm = getPeriodMeta(periodKey || currentPeriod);
    var imppWin = (state.induk.imppSel || []).find(function (x) { return x.sepakat; }) || (state.induk.imppSel || [])[0];
    return {
        periodeAktif: pm.label,
        periodeShort: pm.short,
        kumulatif6Inm: collectCumulativeInmRows(pm.key).map(function (x) {
            return { kode: x.code, tim: x.tim, nama: x.nama, target: x.target, capaianPeriode: x.activeVal, status: x.status };
        }),
        imppTerpilih: imppWin ? { kandidat: imppWin.kandidat, klaster: imppWin.klaster, sop: imppWin.sop, skor: imppWin.skor } : null,
        imppCapaian: (state.induk.imppMonthly || []).map(function (r) { var tw = calcMonevTriwulan(r, pm.key); return { nama: r.nama, target: r.target, tw1: tw.tw1, tw2: tw.tw2, tw3: tw.tw3, tw4: tw.tw4 }; }),
        ringkasan12Tim: MUTU_TABS.filter(function (x) { return !x.isInduk; }).map(function (x) {
            var td = state.tabs[x.id], st = computePeriodStats(td.monthlyRows, pm.key);
            var ev = (td.triwulanEval && td.triwulanEval[pm.twCount - 1]) || {};
            return {
                tabId: x.id, tim: x.short, pj: td.pj,
                indikator: (td.monthlyRows || []).map(function (r) { var tw = calcMonevTriwulan(r, pm.key); return { cat: inferIndicatorCategory(r, x.id), nama: r.nama, target: r.target, capaian: tw.activeVal }; }),
                rataPeriode: st.avg, tercapai: st.met + '/' + st.measured,
                hambatanPeriode: ev.hambatan || '', rtlPeriode: ev.caraMengatasi || ''
            };
        }),
        temuanAuditSop: ((state.tabs.audit && state.tabs.audit.specs && state.tabs.audit.specs.aud_tem) || []).map(function (x) {
            return { unit: x.unit, kat: x.kat, temuan: x.tem, rtl: x.rtl, verifikasi: x.ver };
        })
    };
}

// ==========================================================================
// 2. DISPATCHER AI v4.1 (CERDAS LINTAS-TAB & SINKRON ANTAR BAB)
// ==========================================================================

async function runAiStageTask(task, boxId) {
    var c = state.cfg, t = getTabDef(currentTabId), d = state.tabs[currentTabId], pm = getPeriodMeta();
    var narasiEl = $('aiNarasi_' + boxId), narasi = narasiEl ? narasiEl.value.trim() : '';
    var fileId = $('aiFile_' + boxId) ? ('aiFile_' + boxId) : null;

    var baseCtx = {
        instansi: c.puskesmas + ' (' + c.pemda + ')',
        tahun: c.tahun, tahunData: c.tahunData,
        periodeAktif: pm.label, periodeShort: pm.short, periodeKode: pm.key,
        tabId: currentTabId, tabNama: t.nama, regulasi: t.reg,
        pj: (d && d.pj) || t.pj, catatanUser: narasi
    };

    // 1. RINGKASAN EKSEKUTIF (TAB 1–13)
    if (task === 'ringkasan') {
        var ex = buildAutoExecSummaryData(currentTabId, pm.key);
        var rExec = await callMutuAiWorker('ringkasan', Object.assign(baseCtx, { metrikOtomatis: ex.rows, narasiSaatIni: ex.autoText, lintasTab: currentTabId === 'induk' ? buildCrossTabSnapshot(pm.key) : undefined }), null, 'AI menyusun Ringkasan Eksekutif ' + t.short + ' (' + pm.short + ')...');
        if (rExec && rExec.ringkasanNarasi) {
            getActiveDocObj().ringkasanNarasi = rExec.ringkasanNarasi;
            renderActiveTabEditor(); triggerPreviewRefresh('anchor-ringkasan');
        }
        return;
    }

    // 2. KONSOLIDASI LAPORAN INDUK (TAB 13 — MEMBACA PENUH 12 TAB)
    if (task === 'induk_consolidate') {
        var rInd = await callMutuAiWorker('induk_consolidate', Object.assign(baseCtx, { snapshotPuskesmas: buildCrossTabSnapshot(pm.key) }), fileId, 'AI mengonsolidasikan 12 Tim, 6 INM, IMPP & RTM (' + pm.short + ')...');
        if (!rInd) return;
        ['ringkasanNarasi', 'analisisIlp', 'evaluasiPeriode', 'rekomendasiRtm', 'penutup'].forEach(function (k) { if (rInd[k]) state.induk[k] = rInd[k]; });
        renderActiveTabEditor(); triggerPreviewRefresh('anchor-ringkasan');
        return;
    }

    // 3. GENERATE / PERTAJAM LAMPIRAN HASIL RTM I–IV OTOMATIS DARI 12 TAB
    if (task === 'rtm_induk_ai') {
        var rRtm = await callMutuAiWorker('rtm_induk_ai', Object.assign(baseCtx, {
            snapshotPuskesmas: buildCrossTabSnapshot(pm.key),
            rtmSaatIni: (state.induk.rtmRecords || buildAutoRtmRecordsFromTabs()).slice(0, pm.twCount)
        }), null, 'AI menyusun Hasil RTM Lengkap (' + pm.short + ') dari data 12 Tim...');
        if (rRtm && Array.isArray(rRtm.rtmRecords) && rRtm.rtmRecords.length) {
            var baseRecs = state.induk.rtmRecords && state.induk.rtmRecords.length === 4 ? state.induk.rtmRecords : buildAutoRtmRecordsFromTabs();
            rRtm.rtmRecords.forEach(function (src, i) {
                if (!baseRecs[i]) return;
                if (src.fokus) baseRecs[i].fokus = src.fokus;
                if (src.tanggal) baseRecs[i].tanggal = src.tanggal;
                if (Array.isArray(src.items) && src.items.length) baseRecs[i].items = src.items;
            });
            state.induk.rtmRecords = baseRecs;
            renderActiveTabEditor(); triggerPreviewRefresh('ind-rtm-lamp');
        }
        return;
    }

    // 4. IMPP DI TAB 13 INDUK
    if (task === 'induk_impp_sel' || task === 'induk_impp_prof') {
        var isSel = (task === 'induk_impp_sel'), sKey = isSel ? 'impp_sel' : 'profil_mutu';
        var rImpp = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: SPEC_SCHEMAS[sKey].title, spesifikasiKolom: _schemaColDesc(sKey),
            kandidatSaatIni: state.induk.imppSel, snapshotPuskesmas: buildCrossTabSnapshot(pm.key),
            instruksiKhusus: isSel ? 'Usulkan 4 kandidat IMPP realistis dari indikator lintas 12 tim (beri skor 3H+1P, tandai 1 sepakat=true).' : 'Susun Profil Indikator Mutu untuk IMPP terpilih (kat="IMPP").'
        }), null, 'AI menyusun ' + (isSel ? 'Seleksi IMPP 3H+1P' : 'Profil Indikator IMPP') + '...');
        if (rImpp && Array.isArray(rImpp.items) && rImpp.items.length) {
            if (isSel) { state.induk.imppSel = rImpp.items.map(function (it) { it.id = nextUid('ip'); return it; }); applySpecSchemaCalc('impp_sel', state.induk.imppSel); }
            else { state.induk.imppProfil = rImpp.items.map(function (it) { it.id = nextUid('pm'); it.kat = 'IMPP'; return it; }); }
            renderActiveTabEditor(); triggerPreviewRefresh(isSel ? 'ind-impp-sel' : 'ind-impp-prof');
        }
        return;
    }

    if (!d) return;

    // 5. BAB I PENDAHULUAN (MEMBACA PROFIL & DATA TAB AKTIF)
    if (task === 'bab1') {
        var r1 = await callMutuAiWorker('pendahuluan_bab1', Object.assign(baseCtx, {
            judulDokumen: d.judul, profilIndikator: d.profilIndikator, mandatoriTim: Object.keys(d.specs || {})
        }), fileId, 'AI menyusun BAB I Pendahuluan ' + t.short + '...');
        if (!r1) return;
        ['latarBelakang', 'tujuan', 'dasarHukum'].forEach(function (k) { if (r1[k]) d.pendahuluan[k] = r1[k]; });
        renderActiveTabEditor(); triggerPreviewRefresh('bab1');
        return;
    }

    // 6. PROFIL INDIKATOR MUTU TIM
    if (task === 'profil_mutu') {
        var rPrf = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: SPEC_SCHEMAS.profil_mutu.title, spesifikasiKolom: _schemaColDesc('profil_mutu'),
            inmMelekat: d.specs.inm_tim || [], imppPuskesmas: (state.induk.imppSel || []).find(function (x) { return x.sepakat; }),
            dataSaatIni: (d.profilIndikator || []).slice(0, 4),
            instruksiKhusus: 'Susun 2-3 Profil Indikator Mutu yang tepat (setel kat="INM" untuk INM melekat, "IMPP" untuk IMPP, "IMPEL" untuk indikator klaster ILP, "TEKNIS" untuk indikator teknis).'
        }), null, 'AI menyusun Profil Indikator Mutu ' + t.short + '...');
        if (rPrf && Array.isArray(rPrf.items) && rPrf.items.length) {
            d.profilIndikator = rPrf.items.map(function (it) { it.id = nextUid('pm'); return it; });
            renderActiveTabEditor(); triggerPreviewRefresh('profil-mutu');
        }
        return;
    }

    // 7. INSTRUMEN MANDATORI / PROFIL BAB II (TERMASUK AUDIT LINTAS 12 TAB: INM, IMPP & IMPEL)
    if (task.indexOf('spec:') === 0) {
        var secKey = task.slice(5), sc = SPEC_SCHEMAS[secKey]; if (!sc) return;
        var extraCtx = { judulTabel: sc.title, spesifikasiKolom: _schemaColDesc(secKey), profilIndikator: d.profilIndikator, dataSaatIni: (d.specs[secKey] || []).slice(0, 5) };
        if (currentTabId === 'audit') {
            extraCtx.snapshotPuskesmas = buildCrossTabSnapshot(pm.key);
            if (secKey === 'aud_rnc') {
                extraCtx.objekWajibDanPrioritas = buildAutoAuditPlanFromTabs();
                extraCtx.instruksiKhusus = 'Susun Rencana Audit SOP mencakup Wajib (6 INM, IMPP, PPI) DAN Prioritas (IMPEL 5 Klaster ILP & program teknis) sesuai data aktual di snapshotPuskesmas.';
            } else if (secKey === 'aud_til') {
                extraCtx.rencanaAuditSop = d.specs.aud_rnc || [];
                extraCtx.instruksiKhusus = 'Pecah Judul SOP dari rencanaAuditSop (mencakup INM, IMPP & IMPEL) menjadi langkah kritis prosedural yang dapat diobservasi langsung di lapangan beserta tingkat kepatuhan.';
            } else if (secKey === 'aud_tem') {
                extraCtx.daftarTilik = d.specs.aud_til || [];
            } else if (secKey === 'aud_rtm') {
                extraCtx.temuanAudit = d.specs.aud_tem || [];
            }
        }
        if (currentTabId === 'kp' || currentTabId === 'skm') {
            extraCtx.instruksiKhusus = 'Tabel ini berada di BAB II sehingga isinya WAJIB berupa PROFIL & TARGET STANDAR (bukan laporan hasil/capaian aktual, karena capaian aktual berada di BAB III).';
        }
        var rSp = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, extraCtx), fileId, 'AI menyusun ' + sc.title + '...');
        if (rSp && Array.isArray(rSp.items) && rSp.items.length) {
            d.specs[secKey] = rSp.items.map(function (it) { it.id = nextUid('sp'); return it; });
            applySpecSchemaCalc(secKey, d.specs[secKey]);
            renderActiveTabEditor(); triggerPreviewRefresh('sec-' + secKey);
        }
        return;
    }

    // 8. CAPAIAN & LAPORAN RUTIN AKTUAL BAB III (MEMBACA PROFIL BAB II + CAPAIAN BULANAN)
    if (task.indexOf('rutin:') === 0) {
        var rKey = task.slice(6), rSc = SPEC_SCHEMAS[rKey]; if (!rSc) return;
        var rRt = await callMutuAiWorker('spec_rows', Object.assign(baseCtx, {
            judulTabel: rSc.title, spesifikasiKolom: _schemaColDesc(rKey),
            profilDanTargetBab2: d.specs, capaianBulanan: d.monthlyRows, dataSaatIni: (d.rutin[rKey] || []).slice(0, 5),
            instruksiKhusus: 'Tabel ini berada di BAB III sehingga isinya WAJIB berupa CAPAIAN / KEGIATAN AKTUAL yang selaras 100% dengan profilDanTargetBab2 dan capaianBulanan.'
        }), fileId, 'AI menyusun ' + rSc.title + '...');
        if (rRt && Array.isArray(rRt.items) && rRt.items.length) {
            d.rutin[rKey] = rRt.items.map(function (it) { it.id = nextUid('rt'); return it; });
            applySpecSchemaCalc(rKey, d.rutin[rKey]);
            renderActiveTabEditor(); triggerPreviewRefresh('rutin-' + rKey);
        }
        return;
    }

    // 9. CAPAIAN BULANAN (LANGKAH 2 — SUPPORT UPLOAD EXCEL/CSV/PDF)
    if (task === 'monitoring_bulanan') {
        var rMn = await callMutuAiWorker('monitoring_bulanan', Object.assign(baseCtx, {
            profilIndikator: d.profilIndikator, monthlyRowsSaatIni: d.monthlyRows
        }), fileId, 'AI mengekstrak Capaian Bulanan ' + t.short + '...');
        if (rMn && Array.isArray(rMn.monthlyRows) && rMn.monthlyRows.length) {
            d.monthlyRows = rMn.monthlyRows.map(function (r, idx) {
                var prev = d.monthlyRows[idx];
                return {
                    id: nextUid('mv'),
                    cat: r.cat || (prev && prev.cat) || inferIndicatorCategory(r, currentTabId),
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

    // 10. EVALUASI MONITORING, HAMBATAN, KESIMPULAN, RTL & REKOMENDASI SOP (LANGKAH 3)
    if (task === 'analisis_pdsa') {
        var rPd = await callMutuAiWorker('analisis_pdsa', Object.assign(baseCtx, {
            profilIndikator: d.profilIndikator,
            capaianBulanan: d.monthlyRows,
            laporanRutinAktual: d.rutin,
            instrumenBab2: d.specs
        }), fileId, 'AI menyusun Evaluasi ' + pm.short + ', Hambatan, Kesimpulan & RTL...');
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
                return { id: nextUid('pd'), periode: p.periode || pm.short, indikator: p.indikator || '', capaianVsTarget: p.capaianVsTarget || '', penyebab: p.penyebab || '', rtl: p.rtl || '', pj: p.pj || d.pj, evaluasi: p.evaluasi || '', status: p.status || 'Proses' };
            });
        }
        if (rPd.rekomendasiSop) d.rekomendasiSop = rPd.rekomendasiSop;
        renderActiveTabEditor(); triggerPreviewRefresh('bab4');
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
        csvRow(['APP', 'GENERATOR_MUTU_V41', mode, target]),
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
    var fname = sanitizeFilename('GeneratorMutuV41_' + label + '_' + currentPeriod.toUpperCase() + '_' + (state.cfg.tahun || '2027') + '_' + pusk) + '.csv';

    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = fname; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showAiToast('CSV tersimpan: ' + fname, 'success', 3000);
}

function uploadFromCSV(event) {
    var file = event.target.files && event.target.files[0]; if (!file) return;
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
                        if (c[2] === 'evaluasiTahunan') state.induk.evaluasiPeriode = vInd;
                        else if (c[2] === 'rekomendasiRtl') state.induk.rekomendasiRtm = vInd;
                        else if (state.induk.hasOwnProperty(c[2])) state.induk[c[2]] = vInd;
                        importedCount++;
                    } catch (ex1) {}
                } else if (tp === 'TAB' && c[1] && state.tabs[c[1]] && c[2] && mode !== 'INDUK_ONLY') {
                    try {
                        var vTab = JSON.parse(c[3]), td = state.tabs[c[1]];
                        if (c[2] === 'monitoring' && vTab && typeof vTab === 'object') {
                            if (Array.isArray(vTab.monthlyRows)) td.monthlyRows = vTab.monthlyRows;
                            if (Array.isArray(vTab.triwulanEval) && vTab.triwulanEval.length) td.triwulanEval = vTab.triwulanEval;
                        } else if (c[2] === 'specs' && vTab && typeof vTab === 'object') {
                            // Migrasi mulus KP & SKM dari CSV versi lama (v3/v4.0) ke struktur Bab II vs Bab III v4.1
                            if (c[1] === 'kp') {
                                if (Array.isArray(vTab.kp_std) && !vTab.kp_std_prof) td.rutin.rutin_kp_std = vTab.kp_std;
                                if (Array.isArray(vTab.kp_ikp) && !vTab.kp_ikp_prof) td.rutin.rutin_kp_ikp = vTab.kp_ikp;
                            } else if (c[1] === 'skm') {
                                if (Array.isArray(vTab.skm_9) && !vTab.skm_prof) td.rutin.rutin_skm_9 = vTab.skm_9;
                                if (Array.isArray(vTab.keluhan) && !vTab.keluhan_prof) td.rutin.rutin_keluhan = vTab.keluhan;
                            }
                            Object.keys(vTab).forEach(function (sk) { if (td.specs.hasOwnProperty(sk)) td.specs[sk] = vTab[sk]; });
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
                Object.keys(td.rutin || {}).forEach(function (rk) { applySpecSchemaCalc(rk, td.rutin[rk]); });
            });
            if (state.induk && Array.isArray(state.induk.imppSel)) applySpecSchemaCalc('impp_sel', state.induk.imppSel);
            if (state.induk && (!Array.isArray(state.induk.rtmRecords) || !state.induk.rtmRecords.length)) state.induk.rtmRecords = buildAutoRtmRecordsFromTabs();

            applyPaperSizeStyles(currentPaperSize); applyFontStyles(); applyLineSpacingStyles(currentLineSpacing);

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
