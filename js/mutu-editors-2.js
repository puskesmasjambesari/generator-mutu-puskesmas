// ==========================================================================
// GENERATOR MUTU PUSKESMAS PRO v3.0 by Anwar Hidayat
// FILE 5/9 JS: js/mutu-editors-2.js
// Berisi: Editor Sub-Tab III (Tema, Profil Indikator Mutu, PQCDSME, 5 Whys,
//         NGT, Verifikasi Pie 100%, CARL, 5W+2H & Goal), Sub-Tab IV (Impl.,
//         Bulanan, Laporan Rutin Mandatori & Evaluasi TW I–IV), Sub-Tab V
//         (Evaluasi, SDCA, Prototype & Lampiran Instrumen), serta Tab 13
//         Laporan Induk Ketua Tim Mutu (IMPP 3H+1P & Kumulatif 6 INM)
// ==========================================================================

// ==========================================================================
// 1. SUB-TAB III: TEMA, KELAHIRAN PROFIL INDIKATOR MUTU, 5 WHYS, CARL & 5W+2H
// ==========================================================================

function syncProfilIndikatorFromTema() {
    var d = state.tabs[currentTabId];
    if (!d) return;
    var judul = (d.initialGoal && d.initialGoal.labelIndikator) || d.perumusan.temaPerbaikan || 'Indikator Mutu Prioritas';
    var tgt = d.initialGoal ? ('>= ' + formatNumberID(d.initialGoal.targetNum) + (d.initialGoal.unit || '%')) : '100%';
    d.profilIndikator = [{
        id: nextUid('pm'), klaster: KLASTER_ILP[0], judul: judul, dimensi: 'Keselamatan',
        tujuan: 'Mengukur efektivitas penyelesaian tema "' + (d.perumusan.temaPerbaikan || '-') + '"',
        do: 'Persentase pelaksanaan ' + judul + ' sesuai SOP dan standar mutu yang ditetapkan.',
        num: 'Jumlah layanan/unit sesuai standar', den: 'Total sasaran/observasi periode berjalan',
        target: tgt, frek: 'Bulanan / Register & Audit Tim', pj: d.pj
    }];
    renderActiveTabEditor();
    triggerPreviewRefresh('profil-mutu');
}

function buildSubtabAnalisisHtml(t, d) {
    var uMeta = getUsgRankedMeta(d.usg);
    var rank1Txt = uMeta.topIdx >= 0 ? d.usg.rows[uMeta.topIdx].masalah : 'Belum ada Peringkat #1 di Sub-Tab II';
    var isTim = (d.executionMode === 'tim');
    var pd = getDominanProporsiData(d.verifikasi.rows);
    var cov = getSolusiCoverageSummary(d.verifikasi.rows, d.solusi);
    var carlMeta = getCarlRankedMeta(d.solusi);

    var pqHtml = (d.pqcdsme.items || []).map(function (it, i) {
        var def = PQCDSME_DEFS[i] || { kode: it.kode, nama: it.kode };
        var rOpts = PQCDSME_RELEVANSI_OPTS.map(function (o) {
            return '<option value="' + o + '"' + (it.relevansi === o ? ' selected' : '') + '>' + o + '</option>';
        }).join('');
        return '<div class="pq-card" data-anc="tqm-pqcdsme"><div class="builder-item-header" style="margin-bottom:3px;"><span><span class="pq-badge">' + def.kode + '</span> ' + escapeHtml(def.nama) + '</span>' +
            '<select style="width:auto;padding:2px 4px;font-size:0.65rem;" onchange="updPqField(' + i + ',\'relevansi\',this.value,true)">' + rOpts + '</select></div>' +
            '<div class="form-row"><textarea rows="2" placeholder="Kondisi saat ini..." oninput="updPqField(' + i + ',\'kondisiSaatIni\',this.value,false)">' + escapeHtml(it.kondisiSaatIni) + '</textarea>' +
            '<textarea rows="2" placeholder="Target kontribusi..." oninput="updPqField(' + i + ',\'targetKontribusi\',this.value,false)">' + escapeHtml(it.targetKontribusi) + '</textarea></div></div>';
    }).join('');

    var tlPlanHtml = (d.timeline.rows || []).map(function (r, i) {
        var pills = (d.timeline.periodLabels || MONTH_SHORT).map(function (lb, p) {
            var chk = !!(r.planSlots && r.planSlots[p]);
            return '<label class="tl-slot-pill' + (chk ? ' is-plan' : '') + '"><input type="checkbox" data-anc="tqm-tl-plan"' + (chk ? ' checked' : '') + ' onchange="toggleTlSlot(' + i + ',' + p + ',false,this.checked)">' + escapeHtml(lb) + '</label>';
        }).join('');
        return '<div class="builder-item-white" style="padding:5px;" data-anc="tqm-tl-plan"><div class="builder-item-header" style="margin-bottom:2px;"><span><span class="status-chip is-code">' + escapeHtml(r.bab) + '</span> ' + escapeHtml(r.tahapan) + '</span></div><div class="tl-slot-grid">' + pills + '</div></div>';
    }).join('');

    var akarM = d.akar.method || 'fishbone';
    var akarHtml = (d.akar.branches || []).map(function (br, i) {
        var deep = getBranchDeepestWhy(br), anc = 'tqm-akar-' + i;
        var catHtml = akarM === 'fishbone'
            ? '<select data-anc="' + anc + '" onchange="updAkarBranch(' + i + ',\'kategori\',this.value,true)">' + FISHBONE_CATS.map(function (c) { return '<option value="' + c + '"' + (br.kategori === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>'
            : '<input type="text" data-anc="' + anc + '" value="' + escapeHtml(br.faktor || br.kategori || '') + '" oninput="updAkarBranch(' + i + ',\'faktor\',this.value,false)">';
        var whys = [1, 2, 3, 4, 5].map(function (w) {
            return '<div class="why-step-row"><div class="why-step-lbl' + (deep.level === w ? ' is-deepest' : '') + '">Why ' + w + '</div><input type="text" data-anc="' + anc + '" value="' + escapeHtml(br['w' + w] || '') + '" oninput="updAkarBranch(' + i + ',\'w' + w + '\',this.value,false)"></div>';
        }).join('');
        return '<div class="akar-branch-card" data-anc="' + anc + '"><div class="builder-item-header"><span><span class="status-chip is-code">' + escapeHtml(br.kode) + '</span> Cabang 5 Whys #' + (i + 1) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeAkarBranch(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row" style="margin-bottom:4px;">' + catHtml + '<input type="text" data-anc="' + anc + '" value="' + escapeHtml(br.kode) + '" oninput="updAkarBranch(' + i + ',\'kode\',this.value,false)"></div>' +
            whys + '<div class="duri-terkecil-preview"><strong>Duri Terkecil (W' + (deep.level || '-') + '):</strong> ' + escapeHtml(deep.text || '-') + '</div></div>';
    }).join('');

    var ngtBlock = '';
    if (isTim) {
        var nMeta = computeNgtRanking(d.ngt, d.team);
        var nTbl = (d.ngt.rows || []).length ? '<div class="ngt-editor-scroll"><table class="ngt-editor-table"><thead><tr><th>Kd</th><th>Akar</th>' +
            nMeta.voters.map(function (v) { return '<th>' + escapeHtml(v.nama.split(' ')[0]) + '</th>'; }).join('') + '<th>Tot</th><th>Hasil</th></tr></thead><tbody>' +
            d.ngt.rows.map(function (r, idx) {
                var win = !!nMeta.selectedByIdx[idx];
                return '<tr class="' + (win ? 'is-ngt-win' : '') + '"><td>' + escapeHtml(r.kode) + '</td><td>' + escapeHtml((r.penyebab || '').slice(0, 40)) + '</td>' +
                    nMeta.voters.map(function (v) { return '<td><input type="number" min="0" max="20" value="' + ((r.scores && r.scores[v.id]) || 0) + '" onchange="updNgtScore(' + idx + ',\'' + escapeHtml(v.id) + '\',this.value)"></td>'; }).join('') +
                    '<td style="text-align:center;font-weight:700;">' + (nMeta.totalByIdx[idx] || 0) + '</td><td>' + (win ? 'Pilih' : '-') + '</td></tr>';
            }).join('') + '</tbody></table></div>' : '';
        ngtBlock = '<div class="builder-item" style="background:#fffbeb;border-color:#fcd34d;" data-anc="tqm-ngt"><div class="section-head-inline"><label class="section-label" style="color:#92400e;">Voting NGT Tim</label><div class="builder-actions">' +
            secControlsHtml(d, 'tqm_ngt', 'portrait', 'tqm-ngt', true, 'bab3') + '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_ngt_ai\',\'ngt\')">AI</button></div></div>' +
            '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox"' + (d.ngt.enabled ? ' checked' : '') + ' onchange="setTabField(\'ngt.enabled\',this.checked,\'tqm-ngt\',true)"><span>Aktifkan Voting NGT</span></label>' +
            (d.ngt.enabled ? ('<div class="form-row" style="margin-bottom:4px;"><button type="button" class="btn btn-xs btn-outline" onclick="syncNgtFromAkar()">Tarik</button><button type="button" class="btn btn-xs btn-primary" onclick="applyNgtWinnersToVerifikasi()">Ke Verifikasi</button></div>' + nTbl) : '') + '</div>';
    }

    var vOpts = VERIF_KESIMPULAN_OPTS[d.verifikasi.method || 'lapangan'];
    var verifHtml = (d.verifikasi.rows || []).map(function (r, i) {
        var anc = 'tqm-verif-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '"><div class="builder-item-header"><span><span class="status-chip is-code">' + escapeHtml(r.kode) + '</span> ' + escapeHtml(r.kategori) + '</span><span class="status-chip ' + (r.terbuktiDominan ? 'is-final' : 'is-tunda') + '">' + (r.terbuktiDominan ? 'Dominan' : 'Bukan') + '</span></div>' +
            '<textarea rows="2" style="margin-bottom:4px;" data-anc="' + anc + '" oninput="updVerifRow(' + i + ',\'penyebabDiduga\',this.value,false)">' + escapeHtml(r.penyebabDiduga) + '</textarea>' +
            '<div class="form-row" style="margin-bottom:4px;"><select data-anc="' + anc + '" onchange="onVerifKesimpulanChange(' + i + ',this.value)">' + vOpts.map(function (o) { return '<option value="' + o + '"' + (r.kesimpulan === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>' +
            '<input type="number" min="0" max="100" data-anc="tqm-pie"' + (!r.terbuktiDominan ? ' disabled' : '') + ' value="' + (r.terbuktiDominan ? (r.proporsi || 0) : 0) + '" onchange="updVerifRow(' + i + ',\'proporsi\',parseFloat(this.value)||0,true)"></div>' +
            '<textarea rows="2" data-anc="' + anc + '" placeholder="Fakta lapangan / gap..." oninput="updVerifRow(' + i + ',\'faktaGap\',this.value,false)">' + escapeHtml(r.faktaGap) + '</textarea></div>';
    }).join('');

    var covHtml = cov.length ? '<div class="rank1-info-banner" style="background:#f8fafc;border-color:#cbd5e1;border-left-color:#2563eb;color:#0f172a;">' +
        cov.map(function (c) { return '<div style="display:flex;justify-content:space-between;gap:4px;"><span>' + escapeHtml(c.penyebab.slice(0, 42)) + ' (' + c.kode + ')</span><span class="status-chip ' + (c.ok ? 'is-final' : 'is-draft') + '">' + c.altCount + ' Alt, ' + c.selectedCount + ' Pilih</span></div>'; }).join('') + '</div>' : '';

    var solHtml = (d.solusi || []).map(function (r, i) {
        var anc = 'tqm-sol-' + i;
        return '<div class="builder-item-white" style="' + (r.terpilih ? 'border-left:3px solid #10b981;' : '') + '" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>Alt #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><div class="builder-actions"><span class="score-total-pill' + (carlMeta.rankByIdx[i] === 1 ? ' is-top' : '') + '">CARL: ' + carlMeta.scoreByIdx[i] + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'solusi\',' + i + ',\'tqm-sol\')"><i class="fa-solid fa-trash"></i></button></div></div>' +
            '<input type="text" style="margin-bottom:4px;" data-anc="' + anc + '" value="' + escapeHtml(r.akarRef || '') + '" placeholder="Akar dominan..." oninput="updTqmArr(\'solusi\',' + i + ',\'akarRef\',this.value,\'' + anc + '\',false)">' +
            '<textarea rows="2" style="margin-bottom:4px;" data-anc="' + anc + '" oninput="updTqmArr(\'solusi\',' + i + ',\'alternatif\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.alternatif) + '</textarea>' +
            '<div class="score-grid-4" style="margin-bottom:4px;">' + ['c', 'a', 'r', 'l'].map(function (k) { return '<div class="score-box"><label>' + k.toUpperCase() + '</label><input type="number" min="1" max="5" data-anc="' + anc + '" value="' + clampScore(r[k]) + '" onchange="updTqmArr(\'solusi\',' + i + ',\'' + k + '\',clampScore(this.value),\'' + anc + '\',true)"></div>'; }).join('') + '</div>' +
            '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (r.terpilih ? ' checked' : '') + ' onchange="updTqmArr(\'solusi\',' + i + ',\'terpilih\',this.checked,\'' + anc + '\',true)"><span><strong>Tetapkan Solusi Terpilih</strong></span></label></div>';
    }).join('');

    var p5Html = (d.plan5w2h || []).map(function (r, i) {
        var anc = 'tqm-5w2h-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '"><div class="builder-item-header"><span>5W+2H #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTqmRow(\'plan5w2h\',' + i + ',\'tqm-5w2h\')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>What</label><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'what\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.what) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Why (Duri Besar)</label><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.why) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'why\',this.value,\'' + anc + '\',false)"></div>' +
            '<div class="form-row" style="margin-bottom:4px;"><input type="text" data-anc="' + anc + '" placeholder="Who" value="' + escapeHtml(r.who) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'who\',this.value,\'' + anc + '\',false)"><input type="text" data-anc="' + anc + '" placeholder="When" value="' + escapeHtml(r.when) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'when\',this.value,\'' + anc + '\',false)"></div>' +
            '<div class="form-row" style="margin-bottom:4px;"><input type="text" data-anc="' + anc + '" placeholder="Where" value="' + escapeHtml(r.where) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'where\',this.value,\'' + anc + '\',false)"><input type="text" data-anc="' + anc + '" placeholder="How Much (Biaya)" value="' + escapeHtml(r.howMuch) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'howMuch\',this.value,\'' + anc + '\',false)"></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>How</label><textarea rows="2" data-anc="' + anc + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'how\',this.value,\'' + anc + '\',false)">' + escapeHtml(r.how) + '</textarea></div>' +
            '<div class="inter-target-box"><input type="text" style="margin-bottom:4px;" data-anc="' + anc + '" placeholder="Intermediate Target..." value="' + escapeHtml(r.intermediateTarget) + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'intermediateTarget\',this.value,\'' + anc + '\',false)">' +
                '<div class="form-row-3"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.interSebelum || 0) + '" onchange="updTqmArr(\'plan5w2h\',' + i + ',\'interSebelum\',parseFloat(this.value)||0,\'' + anc + '\',false)"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.interTarget || 100) + '" onchange="updTqmArr(\'plan5w2h\',' + i + ',\'interTarget\',parseFloat(this.value)||0,\'' + anc + '\',false)"><input type="text" data-anc="' + anc + '" value="' + escapeHtml(r.interSatuan || '%') + '" oninput="updTqmArr(\'plan5w2h\',' + i + ',\'interSatuan\',this.value,\'' + anc + '\',false)"></div></div></div>';
    }).join('');

    var ig = d.initialGoal || { smart: {} };

    return babHeaderBarHtml(d, 'bab3', '<i class="fa-solid fa-bullseye"></i> BAB III: Tema, Profil Indikator Mutu &amp; Akar 5 Whys', 'portrait', 'bab3') +
        '<div class="builder-item" data-anc="tqm-rumusan">' +
            '<div class="section-head-inline"><label class="section-label">1. Rumusan Masalah (#1), Tema &amp; Judul</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_rumusan', 'portrait', 'tqm-rumusan', true, 'bab3') +
                '<button type="button" class="btn btn-xs btn-outline" onclick="pullTopUsgToPerumusan()">Tarik #1</button>' +
                '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'perumusan_smart\',\'rum\')">AI</button></div></div>' +
            '<div class="rank1-info-banner"><strong>Peringkat #1:</strong> ' + escapeHtml(rank1Txt) + '</div>' +
            '<div class="form-group"><label>Rumusan Masalah (4W+1H)</label><textarea rows="2" data-anc="tqm-rumusan" oninput="setTabField(\'perumusan.rumusanMasalah\',this.value,\'tqm-rumusan\')">' + escapeHtml(d.perumusan.rumusanMasalah) + '</textarea></div>' +
            '<div class="form-group"><label>Tema Perbaikan</label><input type="text" data-anc="tqm-rumusan" value="' + escapeHtml(d.perumusan.temaPerbaikan) + '" oninput="setTabField(\'perumusan.temaPerbaikan\',this.value,\'tqm-rumusan\')"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Judul Proyek Perbaikan</label><input type="text" data-anc="tqm-rumusan" value="' + escapeHtml(d.perumusan.judulPerbaikan) + '" oninput="setTabField(\'perumusan.judulPerbaikan\',this.value,\'tqm-rumusan\')"></div>' +
        '</div>' +

        // KELAHIRAN PROFIL INDIKATOR MUTU DI BAB III (BERBASIS TEMA PRIORITAS)
        buildSchemaBucketEditorHtml(d, 'profilIndikator', 'profil_mutu', 'bab3', '<button type="button" class="btn btn-xs btn-outline" onclick="syncProfilIndikatorFromTema()">Dari Tema</button>', '2. Profil Indikator Mutu (Ditetapkan dari Tema Prioritas)') +

        '<div class="builder-item" style="background:#f5f3ff;border-color:#ddd6fe;" data-anc="tqm-pqcdsme">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#5b21b6;">3. Analisis PQCDSME</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_pqcdsme', 'portrait', 'tqm-pqcdsme', true, 'bab3') + '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_pqcdsme_ai\',\'pq\')">AI</button></div></div>' +
            '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox"' + (d.pqcdsme.show ? ' checked' : '') + ' onchange="setTabField(\'pqcdsme.show\',this.checked,\'tqm-pqcdsme\',true)"><span>Tampilkan Tabel PQCDSME</span></label>' +
            (d.pqcdsme.show ? pqHtml : '') +
        '</div>' +

        '<div class="builder-item" style="background:#f0fdf4;border-color:#bbf7d0;" data-anc="tqm-tl-plan">' +
            '<div class="section-head-inline"><label class="section-label" style="color:#166534;">4. Time Line Rencana (Bab I–VIII)</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_tl_plan', 'landscape', 'tqm-tl-plan', true, 'bab3') + '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_timeline_rencana_ai\',\'tlp\')">AI</button></div></div>' +
            '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox"' + (d.timeline.showPlan ? ' checked' : '') + ' onchange="setTabField(\'timeline.showPlan\',this.checked,\'tqm-tl-plan\',true)"><span>Tampilkan Time Line Rencana</span></label>' +
            (d.timeline.showPlan ? tlPlanHtml : '') +
        '</div>' +

        '<div class="builder-item" data-anc="tqm-akar">' +
            '<div class="section-head-inline"><label class="section-label">5. Akar Penyebab (Diagram + Tabel 5 Whys)</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_akar', 'landscape', 'tqm-akar', true, 'bab3') + '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'akar_penyebab\',\'akar\')">AI 5 Whys</button>' +
                '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addAkarBranch()"><i class="fa-solid fa-plus"></i></button></div></div>' +
            '<div class="form-row" style="margin-bottom:4px;"><select data-anc="tqm-akar" onchange="setTabField(\'akar.method\',this.value,\'tqm-akar\',true)"><option value="fishbone"' + (akarM === 'fishbone' ? ' selected' : '') + '>Fishbone 5M+1E</option><option value="tree"' + (akarM === 'tree' ? ' selected' : '') + '>Pohon Masalah</option><option value="rca"' + (akarM === 'rca' ? ' selected' : '') + '>RCA 5 Whys</option></select>' +
            '<input type="text" data-anc="tqm-akar" placeholder="Kepala Ikan / Masalah Inti" value="' + escapeHtml(d.akar.head) + '" oninput="setTabField(\'akar.head\',this.value,\'tqm-akar\')"></div>' + akarHtml +
        '</div>' + ngtBlock +

        '<div class="builder-item" data-anc="tqm-verif">' +
            '<div class="section-head-inline"><label class="section-label">6. Verifikasi &amp; Pie Chart (100%)</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_verif', 'portrait', 'tqm-verif', true, 'bab3') + '<button type="button" class="btn btn-xs btn-outline" onclick="syncVerifikasiFromAkar()">Tarik</button><button type="button" class="btn btn-xs btn-ghost" onclick="normalizeDominanProporsi()">100%</button><button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'verifikasi_akar\',\'verif\')">AI</button></div></div>' +
            '<div class="section-head-inline" style="margin-bottom:4px;"><span class="status-chip ' + (Math.abs(pd.rawSum - 100) < 0.2 ? 'is-final' : 'is-draft') + '">Proporsi: ' + formatNumberID(pd.rawSum) + '%</span>' +
                '<select style="width:auto;padding:2px 4px;font-size:0.65rem;" onchange="setVerifMethod(this.value)"><option value="lapangan"' + (d.verifikasi.method !== 'korelasi' ? ' selected' : '') + '>Uji Lapangan</option><option value="korelasi"' + (d.verifikasi.method === 'korelasi' ? ' selected' : '') + '>Uji Korelasi</option></select></div>' +
            verifHtml + '<textarea rows="2" data-anc="tqm-verif" placeholder="Kesimpulan akar dominan..." oninput="setTabField(\'verifikasi.kesimpulan\',this.value,\'tqm-verif\')">' + escapeHtml(d.verifikasi.kesimpulan) + '</textarea>' +
        '</div>' +

        babHeaderBarHtml(d, 'bab4', '<i class="fa-solid fa-lightbulb"></i> BAB IV: Solusi CARL, 5W+2H &amp; Initial Goal', 'portrait', 'bab4') +
        '<div class="builder-item" data-anc="tqm-sol">' +
            '<div class="section-head-inline"><label class="section-label">1. Solusi CARL (&ge;2 / Akar Dominan)</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_sol', 'portrait', 'tqm-sol', true, 'bab4') + '<button type="button" class="btn btn-xs btn-outline" onclick="syncSolusiFromDominan()">Tarik</button><button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'solusi_carl\',\'sol\')">AI</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addSolusiRow()"><i class="fa-solid fa-plus"></i></button></div></div>' + covHtml + solHtml +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-5w2h">' +
            '<div class="section-head-inline"><label class="section-label">2. Matriks Rencana 5W+2H &amp; Intermediate Target</label><div class="builder-actions">' +
                secControlsHtml(d, 'tqm_5w2h', 'landscape', 'tqm-5w2h', true, 'bab4') + '<button type="button" class="btn btn-xs btn-outline" onclick="sync5W2HFromSolusi()">Tarik</button><button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'rencana_5w2h\',\'p5\')">AI</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="add5W2HRow()"><i class="fa-solid fa-plus"></i></button></div></div>' + p5Html +
        '</div>' +
        '<div class="builder-item" data-anc="tqm-goal">' +
            '<div class="section-head-inline"><label class="section-label">3. Initial Goal (SMART) &amp; Diagram (1 Halaman)</label><div class="builder-actions">' + secControlsHtml(d, 'tqm_goal', 'portrait', 'tqm-goal', true, 'bab4') + '</div></div>' +
            '<div class="form-row-3" style="margin-bottom:4px;">' +
                '<div><label style="font-size:0.65rem;">Baseline</label><input type="number" step="any" data-anc="tqm-goal" value="' + (ig.baselineNum || 0) + '" onchange="setTabField(\'initialGoal.baselineNum\',parseFloat(this.value)||0,\'tqm-goal\')"></div>' +
                '<div><label style="font-size:0.65rem;">Target</label><input type="number" step="any" data-anc="tqm-goal" value="' + (ig.targetNum || 0) + '" onchange="setTabField(\'initialGoal.targetNum\',parseFloat(this.value)||0,\'tqm-goal\')"></div>' +
                '<div><label style="font-size:0.65rem;">Satuan</label><input type="text" data-anc="tqm-goal" value="' + escapeHtml(ig.unit || '') + '" oninput="setTabField(\'initialGoal.unit\',this.value,\'tqm-goal\')"></div>' +
            '</div>' +
            '<input type="text" style="margin-bottom:4px;" data-anc="tqm-goal" placeholder="Indikator Utama" value="' + escapeHtml(ig.labelIndikator || '') + '" oninput="setTabField(\'initialGoal.labelIndikator\',this.value,\'tqm-goal\')">' +
            '<textarea rows="2" data-anc="tqm-goal" placeholder="Pernyataan SMART..." oninput="setTabField(\'initialGoal.smartNarasi\',this.value,\'tqm-goal\')">' + escapeHtml(ig.smartNarasi || '') + '</textarea>' +
        '</div>';
}

// ==========================================================================
// 2. SUB-TAB IV: IMPLEMENTASI, CAPAIAN BULANAN, LAPORAN RUTIN & EVALUASI TW I–IV
// ==========================================================================

function buildSubtabMonevHtml(t, d) {
    var totBiaya = (d.implementasi.rows || []).reduce(function (a, r) { return a + (parseFloat(r.realisasiBiaya) || 0); }, 0);
    var implHtml = (d.implementasi.rows || []).map(function (r, i) {
        var anc = 'impl-row-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '"><div class="builder-item-header"><span>Impl #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeImplRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<textarea rows="2" style="margin-bottom:4px;" data-anc="' + anc + '" oninput="updImplRow(' + i + ',\'what\',this.value,false)">' + escapeHtml(r.what) + '</textarea>' +
            '<div class="form-row" style="margin-bottom:4px;"><input type="text" data-anc="' + anc + '" placeholder="Waktu" value="' + escapeHtml(r.when) + '" oninput="updImplRow(' + i + ',\'when\',this.value,false)"><input type="number" min="0" step="500" data-anc="' + anc + '" value="' + (r.realisasiBiaya || 0) + '" onchange="updImplRow(' + i + ',\'realisasiBiaya\',parseFloat(this.value)||0,true)"></div>' +
            '<textarea rows="2" data-anc="' + anc + '" placeholder="Hasil nyata..." oninput="updImplRow(' + i + ',\'hasilPelaksanaan\',this.value,false)">' + escapeHtml(r.hasilPelaksanaan) + '</textarea></div>';
    }).join('');

    var mvHtml = (d.monitoring.monthlyRows || []).map(function (r, i) {
        var tw = calcMonevTriwulan(r), anc = 'monev-row-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '"><div class="builder-item-header"><span>Ind #' + (i + 1) + (r.inmCode ? ' <span class="inm-pill">' + r.inmCode + '</span>' : '') + ' <span class="status-chip is-final">TW1:' + fmtOptVal(tw.tw1) + '|TW2:' + fmtOptVal(tw.tw2) + '|TW3:' + fmtOptVal(tw.tw3) + '|TW4:' + fmtOptVal(tw.tw4) + '</span></span>' +
            '<button type="button" class="btn btn-xs btn-danger" onclick="removeMonevRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row-3" style="margin-bottom:4px;"><input style="grid-column:span 2;" type="text" data-anc="' + anc + '" value="' + escapeHtml(r.nama) + '" oninput="updMonevRowMeta(' + i + ',\'nama\',this.value)"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.target || 0) + '" onchange="updMonevRowMeta(' + i + ',\'target\',parseFloat(this.value)||0,true)"></div>' +
            '<div class="month-grid-12">' + MONTH_SHORT.map(function (lb, m) { return '<div><label style="font-size:0.6rem;text-align:center;">' + lb + '</label><input type="number" step="any" data-anc="' + anc + '" value="' + escapeHtml(r.months[m]) + '" onchange="updMonevMonth(' + i + ',' + m + ',this.value)"></div>'; }).join('') + '</div></div>';
    }).join('');

    var rutinHtml = (t.rutinSecs || []).map(function (secKey) {
        return buildSchemaBucketEditorHtml(d, 'rutin', secKey, 'bab6', '');
    }).join('');

    var twList = (d.monitoring.triwulanEval && d.monitoring.triwulanEval.length === 4) ? d.monitoring.triwulanEval : (d.monitoring.triwulanEval = createDefaultTriwulanEval());
    var r0 = (d.monitoring.monthlyRows || [])[0], tw0 = r0 ? calcMonevTriwulan(r0) : {};
    var twKeys = ['tw1', 'tw2', 'tw3', 'tw4'];
    var twEvalHtml = twList.map(function (ev, i) {
        var anc = 'monev-tw-' + i, avgVal = fmtOptVal(tw0[twKeys[i]]);
        return '<div class="tw-eval-card" data-anc="' + anc + '">' +
            '<div class="builder-item-header"><span>' + escapeHtml(ev.periode) + '</span><span class="status-chip is-final">Rata-rata ' + ev.tw + ': ' + avgVal + (r0 && r0.unit ? r0.unit : '') + '</span></div>' +
            '<div class="monev-check-grid" style="margin-bottom:5px;">' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatWaktu ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatWaktu\',this.checked,true)"><span>Tepat Waktu</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatMetode ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatMetode\',this.checked,true)"><span>Tepat Metode</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatSasaran ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatSasaran\',this.checked,true)"><span>Tepat Sasaran</span></label>' +
                '<label class="check-option"><input type="checkbox" data-anc="' + anc + '"' + (ev.tepatTempat ? ' checked' : '') + ' onchange="updTwEval(' + i + ',\'tepatTempat\',this.checked,true)"><span>Tepat Tempat</span></label>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Kesimpulan Hasil Monitoring ' + ev.tw + '</label><textarea rows="2" data-anc="' + anc + '" oninput="updTwEval(' + i + ',\'kesimpulan\',this.value,false)">' + escapeHtml(ev.kesimpulan) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:4px;"><label>Hambatan / Halangan Lapangan</label><textarea rows="2" data-anc="' + anc + '" oninput="updTwEval(' + i + ',\'hambatan\',this.value,false)">' + escapeHtml(ev.hambatan) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Cara Mengatasi Hambatan (RTL Progresif ke TW Berikutnya)</label><textarea rows="2" data-anc="' + anc + '" oninput="updTwEval(' + i + ',\'caraMengatasi\',this.value,false)">' + escapeHtml(ev.caraMengatasi) + '</textarea></div>' +
        '</div>';
    }).join('');

    return babHeaderBarHtml(d, 'bab5', '<i class="fa-solid fa-play"></i> BAB V: Implementasi Perbaikan &amp; Mitigasi', 'portrait', 'bab5') +
        aiStageBoxHtml('tqm_implementasi_ai', 'impl', 'AI Penyusun Laporan Implementasi (Do)', 'Ceritakan pelaksanaan nyata atau unggah bukti (.xlsx/.pdf)...', true) +
        '<div class="builder-item" data-anc="bab5"><div class="section-head-inline"><label class="section-label">Daftar Implementasi (' + d.implementasi.rows.length + ') &bull; ' + formatRupiah(totBiaya) + '</label><div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="syncImplFrom5W2H()">Tarik 5W+2H</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addImplRow()"><i class="fa-solid fa-plus"></i></button></div></div>' +
            '<textarea rows="2" style="margin-bottom:5px;" data-anc="bab5" oninput="setTabField(\'implementasi.ringkasan\',this.value,\'bab5\')">' + escapeHtml(d.implementasi.ringkasan) + '</textarea>' + implHtml + '</div>' +

        babHeaderBarHtml(d, 'bab6', '<i class="fa-solid fa-chart-line"></i> BAB VI: Monev Bulanan, Laporan Rutin &amp; Evaluasi TW I–IV', 'portrait', 'bab6') +
        aiStageBoxHtml('tqm_monitoring_ai', 'monev', 'AI Penyusun Capaian Bulanan, Evaluasi TW I–IV & RTL', 'Masukkan kendala lapangan atau unggah Excel capaian bulanan (.xlsx/.csv)...', true) +
        '<div class="builder-item" data-anc="monev-monthly"><div class="section-head-inline"><label class="section-label">1. Capaian Indikator Bulanan (Jan–Des &rarr; TW I–IV)</label><div class="builder-actions">' +
            secControlsHtml(d, 'monev_monthly', 'landscape', 'monev-monthly', true, 'bab6') + '<button type="button" class="btn btn-xs btn-outline" onclick="syncMonevFromProfil()">Tarik</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addMonevRow()"><i class="fa-solid fa-plus"></i></button></div></div>' + mvHtml + '</div>' +

        '<div class="rank1-info-banner" style="background:#eff6ff;border-color:#93c5fd;border-left-color:#2563eb;color:#1e3a8a;"><strong>2. Laporan Rutin Mandatori Melekat pada ' + escapeHtml(t.short) + ' (' + (t.rutinSecs || []).length + ' jenis):</strong> Kesimpulan laporan bulanan/triwulanan wajib tim akreditasi.</div>' +
        rutinHtml +

        '<div class="builder-item" style="background:#f0fdfa;border-color:#99f6e4;" data-anc="monev-tw"><div class="section-head-inline"><label class="section-label" style="color:#115e59;">3. Evaluasi &amp; Pengendalian Hambatan Per Triwulan (TW I–IV)</label><div class="builder-actions">' +
            secControlsHtml(d, 'monev_tw', 'portrait', 'monev-tw', true, 'bab6') + '</div></div>' + twEvalHtml + '</div>' +

        '<div class="builder-item" data-anc="monev-chart"><div class="section-head-inline"><label class="section-label">4. Run/Control Chart + Kesimpulan &amp; RTL (1 Halaman)</label><div class="builder-actions">' +
            secControlsHtml(d, 'monev_chart', 'portrait', 'monev-chart', true, 'bab6') + '</div></div>' +
            '<div class="form-row" style="margin-bottom:5px;"><label class="check-option"><input type="checkbox" data-anc="monev-chart"' + (d.monitoring.showChart !== false ? ' checked' : '') + ' onchange="setTabField(\'monitoring.showChart\',this.checked,\'monev-chart\',true)"><span>Tampilkan Grafik Tren</span></label>' +
            '<select data-anc="monev-chart" onchange="setTabField(\'monitoring.chartType\',this.value,\'monev-chart\',true)"><option value="control"' + (d.monitoring.chartType !== 'run' ? ' selected' : '') + '>Control Chart</option><option value="run"' + (d.monitoring.chartType === 'run' ? ' selected' : '') + '>Run Chart</option></select></div>' +
            '<div class="form-group"><label>Kesimpulan Agregat Monitoring</label><textarea rows="2" data-anc="monev-rtl" oninput="setTabField(\'monitoring.kesimpulan\',this.value,\'monev-rtl\')">' + escapeHtml(d.monitoring.kesimpulan) + '</textarea></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>RTL Pengendalian Lintas Triwulan</label><textarea rows="2" data-anc="monev-rtl" oninput="setTabField(\'monitoring.rtl\',this.value,\'monev-rtl\')">' + escapeHtml(d.monitoring.rtl) + '</textarea></div></div>';
}

// ==========================================================================
// 3. SUB-TAB V: EVALUASI, SDCA, PROTOTYPE, PENUTUP & LAMPIRAN INSTRUMEN
// ==========================================================================

function resetTeamInstrLampirans() {
    var t = getTabDef(currentTabId);
    if (!confirm('Muat ulang seluruh Lampiran Instrumen Pengukuran Akreditasi baku untuk ' + t.short + '?')) return;
    getActiveDocObj().lampirans = buildTeamInstrumentLampirans(currentTabId, state.cfg.tahun);
    renderActiveTabEditor();
    triggerPreviewRefresh(currentTabId === 'induk' ? 'ilamp-0' : 'lamp-0');
}

function buildSubtabEvaluasiHtml(t, d) {
    var ev = d.evaluasi, eg = ev.initialGoal || {}, sdca = d.standarBaru, pr = d.prototype, isTim = (d.executionMode === 'tim');
    var allCov = (d.implementasi.rows.length > 0 && sdca.rows.length >= d.implementasi.rows.length);

    var interHtml = (ev.intermediate || []).map(function (r, i) {
        var anc = 'eval-inter-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '"><div class="builder-item-header"><span>Target #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeEvalInter(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<input type="text" style="margin-bottom:4px;" data-anc="' + anc + '" value="' + escapeHtml(r.namaAkar) + '" oninput="updEvalInter(' + i + ',\'namaAkar\',this.value,false)">' +
            '<div class="form-row-3"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.sebelum || 0) + '" onchange="updEvalInter(' + i + ',\'sebelum\',parseFloat(this.value)||0,true)"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.target || 0) + '" onchange="updEvalInter(' + i + ',\'target\',parseFloat(this.value)||0,true)"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.sesudah || 0) + '" onchange="updEvalInter(' + i + ',\'sesudah\',parseFloat(this.value)||0,true)"></div></div>';
    }).join('');

    var sdcaHtml = (sdca.rows || []).map(function (r, i) {
        var anc = 'sdca-row-' + i;
        return '<div class="sdca-card" data-anc="' + anc + '"><div class="builder-item-header"><span>Standar #' + (i + 1) + ' (' + escapeHtml(r.kodeAkar || '-') + ')</span><button type="button" class="btn btn-xs btn-danger" onclick="removeSdcaRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<input type="text" style="margin-bottom:4px;" data-anc="' + anc + '" placeholder="Rencana berhasil" value="' + escapeHtml(r.rencanaBerhasil) + '" oninput="updSdcaRow(' + i + ',\'rencanaBerhasil\',this.value,false)">' +
            '<div class="form-row" style="margin-bottom:4px;"><select data-anc="' + anc + '" onchange="updSdcaRow(' + i + ',\'jenisDokumen\',this.value,true)">' + SDCA_DOC_TYPES.map(function (j) { return '<option value="' + j + '"' + (r.jenisDokumen === j ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select>' +
            '<select data-anc="' + anc + '" onchange="updSdcaRow(' + i + ',\'status\',this.value,true)">' + SDCA_STATUS_OPTS.map(function (s) { return '<option value="' + s + '"' + (r.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
            '<input type="text" style="margin-bottom:4px;" data-anc="' + anc + '" placeholder="Judul SK/SOP Standar Baru" value="' + escapeHtml(r.namaDokumen) + '" oninput="updSdcaRow(' + i + ',\'namaDokumen\',this.value,false)">' +
            '<textarea rows="2" data-anc="' + anc + '" placeholder="Ringkasan ketentuan standar..." oninput="updSdcaRow(' + i + ',\'ringkasanStandar\',this.value,false)">' + escapeHtml(r.ringkasanStandar) + '</textarea></div>';
    }).join('');

    var protoStepsHtml = (pr.langkahInovasi || []).map(function (st, i) {
        return '<div class="proto-step-card" data-anc="proto-sec"><div class="builder-item-header" style="margin-bottom:3px;"><span>Langkah #' + (i + 1) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeProtoStep(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<input type="text" style="margin-bottom:3px;" value="' + escapeHtml(st.judul) + '" oninput="updProtoStep(' + i + ',\'judul\',this.value)"><textarea rows="2" oninput="updProtoStep(' + i + ',\'uraian\',this.value)">' + escapeHtml(st.uraian) + '</textarea></div>';
    }).join('');

    var tlRealHtml = (d.timeline.rows || []).map(function (r, i) {
        return '<div class="builder-item-white" style="padding:5px;" data-anc="lamp-tl"><div class="builder-item-header" style="margin-bottom:2px;"><span><span class="status-chip is-code">' + escapeHtml(r.bab) + '</span> ' + escapeHtml(r.tahapan) + '</span></div>' +
            '<div class="tl-slot-grid">' + (d.timeline.periodLabels || MONTH_SHORT).map(function (lb, p) {
                var chk = !!(r.actualSlots && r.actualSlots[p]);
                return '<label class="tl-slot-pill' + (chk ? ' is-actual' : '') + '"><input type="checkbox" data-anc="lamp-tl"' + (chk ? ' checked' : '') + ' onchange="toggleTlSlot(' + i + ',' + p + ',true,this.checked)">' + escapeHtml(lb) + '</label>';
            }).join('') + '</div></div>';
    }).join('');

    var mtgBlock = isTim ? '<div class="builder-item" style="background:#eff6ff;border-color:#93c5fd;" data-anc="lamp-mtg"><div class="section-head-inline"><label class="section-label" style="color:#1e3a8a;">Lampiran Pertemuan Tim (' + (d.teamMeetings.rows || []).length + ')</label><div class="builder-actions">' +
        secControlsHtml(d, 'meetings', 'landscape', 'lamp-mtg', false) + '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_rapat_tim_ai\',\'mtg\')">AI</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addTeamMeetingRow()"><i class="fa-solid fa-plus"></i></button></div></div>' +
        '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox"' + (d.teamMeetings.show !== false ? ' checked' : '') + ' onchange="setTabField(\'teamMeetings.show\',this.checked,\'lamp-mtg\',true)"><span>Tampilkan Lampiran Pertemuan Tim</span></label>' +
        (d.teamMeetings.rows || []).map(function (r, i) {
            return '<div class="builder-item-white"><div class="builder-item-header"><span>' + escapeHtml(r.pertemuanKe) + '</span><button type="button" class="btn btn-xs btn-danger" onclick="removeTeamMeetingRow(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
                '<div class="form-row" style="margin-bottom:3px;"><input type="text" value="' + escapeHtml(r.tahapan) + '" oninput="updMeetingRow(' + i + ',\'tahapan\',this.value)"><input type="text" value="' + escapeHtml(r.realisasiTanggal) + '" oninput="updMeetingRow(' + i + ',\'realisasiTanggal\',this.value)"></div>' +
                '<textarea rows="2" oninput="updMeetingRow(' + i + ',\'kesimpulanHasil\',this.value)">' + escapeHtml(r.kesimpulanHasil) + '</textarea></div>';
        }).join('') + '</div>' : '';

    return babHeaderBarHtml(d, 'bab7', '<i class="fa-solid fa-chart-bar"></i> BAB VII: Evaluasi Tahunan (Pareto &amp; Dampak)', 'portrait', 'bab7') +
        aiStageBoxHtml('tqm_evaluasi_ai', 'eval', 'AI Penyusun Evaluasi Tahunan, Pareto & Dampak', 'Masukkan capaian akhir & dampak yang muncul...', true) +
        '<div class="builder-item" data-anc="eval-inter"><div class="section-head-inline"><label class="section-label">1. Evaluasi Intermediate Target (Pareto)</label><div class="builder-actions">' +
            secControlsHtml(d, 'eval_inter', 'portrait', 'eval-inter', true, 'bab7') + '<button type="button" class="btn btn-xs btn-outline" onclick="syncEvalFromPlanImpl()">Tarik</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addEvalInter()"><i class="fa-solid fa-plus"></i></button></div></div>' + interHtml + '</div>' +
        '<div class="builder-item" data-anc="eval-goal"><div class="section-head-inline"><label class="section-label">2. Evaluasi Initial Goal + Kesimpulan &amp; Dampak (1 Halaman)</label><div class="builder-actions">' +
            secControlsHtml(d, 'eval_goal', 'portrait', 'eval-goal', true, 'bab7') + '</div></div>' +
            '<div class="form-row-3" style="margin-bottom:4px;"><input type="number" step="any" data-anc="eval-goal" value="' + (eg.sebelum || 0) + '" onchange="setTabField(\'evaluasi.initialGoal.sebelum\',parseFloat(this.value)||0,\'eval-goal\')"><input type="number" step="any" data-anc="eval-goal" value="' + (eg.target || 0) + '" onchange="setTabField(\'evaluasi.initialGoal.target\',parseFloat(this.value)||0,\'eval-goal\')"><input type="number" step="any" data-anc="eval-goal" value="' + (eg.sesudah || 0) + '" onchange="setTabField(\'evaluasi.initialGoal.sesudah\',parseFloat(this.value)||0,\'eval-goal\')"></div>' +
            '<div class="form-group"><select data-anc="eval-app" onchange="setTabField(\'evaluasi.statusBerhasil\',this.value===\'berhasil\',\'eval-app\',true)"><option value="berhasil"' + (ev.statusBerhasil !== false ? ' selected' : '') + '>BERHASIL (Lanjut SDCA)</option><option value="belum"' + (ev.statusBerhasil === false ? ' selected' : '') + '>BELUM TERATASI (PDSA Ulang)</option></select></div>' +
            '<textarea rows="2" style="margin-bottom:4px;" data-anc="eval-goal" placeholder="Kesimpulan Evaluasi" oninput="setTabField(\'evaluasi.kesimpulan\',this.value,\'eval-goal\')">' + escapeHtml(ev.kesimpulan) + '</textarea>' +
            '<div class="form-row" style="margin-bottom:4px;"><textarea rows="2" data-anc="eval-goal" placeholder="Dampak Positif" oninput="setTabField(\'evaluasi.dampakPositif\',this.value,\'eval-goal\')">' + escapeHtml(ev.dampakPositif) + '</textarea><textarea rows="2" data-anc="eval-goal" placeholder="Peluang Pengembangan" oninput="setTabField(\'evaluasi.peluangPengembangan\',this.value,\'eval-goal\')">' + escapeHtml(ev.peluangPengembangan) + '</textarea></div>' +
            '<div class="form-row"><textarea rows="2" data-anc="eval-goal" placeholder="Dampak Negatif" oninput="setTabField(\'evaluasi.dampakNegatif\',this.value,\'eval-goal\')">' + escapeHtml(ev.dampakNegatif) + '</textarea><textarea rows="2" data-anc="eval-goal" placeholder="Mitigasi Negatif" oninput="setTabField(\'evaluasi.upayaMitigasi\',this.value,\'eval-goal\')">' + escapeHtml(ev.upayaMitigasi) + '</textarea></div></div>' +

        babHeaderBarHtml(d, 'bab8', '<i class="fa-solid fa-award"></i> BAB VIII: Penetapan Standar Baru (SDCA)', 'portrait', 'bab8') +
        '<div class="builder-item" data-anc="bab8"><div class="section-head-inline"><label class="section-label">Standar Baru SK/SOP (' + sdca.rows.length + ')</label><div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="syncSdcaFromImpl()">Tarik</button><button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_standar_baru_ai\',\'sdca\')">AI</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addSdcaRow()"><i class="fa-solid fa-plus"></i></button></div></div>' +
            '<div class="rank1-info-banner" style="background:' + (allCov ? '#ecfdf5' : '#fffbeb') + ';border-color:' + (allCov ? '#86efac' : '#fcd34d') + ';border-left-color:' + (allCov ? '#10b981' : '#d97706') + ';color:' + (allCov ? '#065f46' : '#78350f') + ';"><strong>SDCA:</strong> ' + sdca.rows.length + '/' + d.implementasi.rows.length + ' rencana berhasil dibakukan ke SK/SOP.</div>' +
            '<textarea rows="2" style="margin-bottom:5px;" data-anc="bab8" oninput="setTabField(\'standarBaru.pernyataan\',this.value,\'bab8\')">' + escapeHtml(sdca.pernyataan) + '</textarea>' + sdcaHtml + '</div>' +

        '<div class="builder-item" style="background:#f0f9ff;border-color:#bae6fd;" data-anc="proto-sec"><div class="section-head-inline"><label class="section-label" style="color:#0369a1;">Diagram Prototype Improvement</label><div class="builder-actions">' +
            secControlsHtml(d, 'prototype', 'landscape', 'proto-sec', false) + '<button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_prototype_ai\',\'proto\')">AI</button><button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addProtoStep()"><i class="fa-solid fa-plus"></i></button></div></div>' +
            '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox"' + (pr.show !== false ? ' checked' : '') + ' onchange="setTabField(\'prototype.show\',this.checked,\'proto-sec\',true)"><span>Tampilkan Diagram Prototype</span></label>' +
            (pr.show !== false ? ('<input type="text" style="margin-bottom:4px;" data-anc="proto-sec" value="' + escapeHtml(pr.judul) + '" oninput="setTabField(\'prototype.judul\',this.value,\'proto-sec\')">' +
                '<textarea rows="2" style="margin-bottom:4px;" data-anc="proto-sec" placeholder="Input kondisi awal (1/baris)" oninput="updProtoLines(\'inputKondisi\',this.value)">' + escapeHtml((pr.inputKondisi || []).join('\n')) + '</textarea>' + protoStepsHtml +
                '<div class="form-row" style="margin-bottom:4px;"><textarea rows="2" data-anc="proto-sec" placeholder="Output mutu" oninput="updProtoLines(\'outputMutu\',this.value)">' + escapeHtml((pr.outputMutu || []).join('\n')) + '</textarea><textarea rows="2" data-anc="proto-sec" placeholder="Outcome & SDCA" oninput="updProtoLines(\'outcomeDampak\',this.value)">' + escapeHtml((pr.outcomeDampak || []).join('\n')) + '</textarea></div>' +
                '<textarea rows="2" data-anc="proto-sec" placeholder="Narasi Prototype" oninput="setTabField(\'prototype.narasi\',this.value,\'proto-sec\')">' + escapeHtml(pr.narasi) + '</textarea>') : '') + '</div>' +

        '<div class="builder-item" style="background:#f0fdf4;border-color:#86efac;" data-anc="lamp-tl"><div class="section-head-inline"><label class="section-label" style="color:#166534;">Lampiran Time Line Rencana &amp; Realisasi</label><div class="builder-actions">' +
            secControlsHtml(d, 'timeline', 'landscape', 'lamp-tl', false) + '<button type="button" class="btn btn-xs btn-outline" onclick="syncTlRealFromPlan()">Salin</button><button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'tqm_timeline_realisasi_ai\',\'tlr\')">AI</button></div></div>' +
            '<label class="check-option" style="margin-bottom:4px !important;"><input type="checkbox"' + (d.timeline.showRealisasi !== false ? ' checked' : '') + ' onchange="setTabField(\'timeline.showRealisasi\',this.checked,\'lamp-tl\',true)"><span>Tampilkan Lampiran Time Line</span></label>' + (d.timeline.showRealisasi !== false ? tlRealHtml : '') + '</div>' + mtgBlock +

        babHeaderBarHtml(d, 'bab9', '<i class="fa-solid fa-flag-checkered"></i> BAB IX: Penutup (Menyatu dengan TTD)', 'portrait', 'bab9') +
        '<div class="form-group"><textarea rows="3" data-anc="bab9" oninput="setTabField(\'penutup\',this.value,\'bab9\')">' + escapeHtml(d.penutup) + '</textarea></div>' +
        buildLampiransEditorHtml(d, 'lamp');
}

// ==========================================================================
// 4. TAB 13: LAPORAN INDUK KETUA TIM MUTU (IMPP 3H+1P + KUMULATIF 6 INM)
// ==========================================================================

function buildIndukEditorHtml() {
    var d = state.induk, o = d.opts || {}, inms = collectCumulativeInmRows();
    var inmLiveHtml = '<div class="builder-item" style="background:#fffbeb;border-color:#fcd34d;" data-anc="ind-i2"><label class="section-label" style="color:#92400e;">Rekap Kumulatif Otomatis 6 INM (Ditarik dari Tim Pemilik)</label>' +
        inms.map(function (x) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.68rem;padding:2px 0;border-bottom:1px dashed #fde68a;"><span><strong>' + x.code + '</strong> (' + x.tim + '): ' + escapeHtml(x.nama.slice(0, 34)) + '</span><span class="status-chip ' + (x.status === 'Tercapai' ? 'is-final' : 'is-draft') + '">' + fmtOptVal(x.thn) + x.unit + ' / ' + formatNumberID(x.target) + x.unit + '</span></div>';
        }).join('') + '</div>';

    var imppMvHtml = (d.imppMonthly || []).map(function (r, i) {
        var tw = calcMonevTriwulan(r), anc = 'ind-impp-mv-' + i;
        return '<div class="builder-item-white" data-anc="' + anc + '"><div class="builder-item-header"><span>Monev IMPP <span class="status-chip is-final">TW1:' + fmtOptVal(tw.tw1) + '|TW2:' + fmtOptVal(tw.tw2) + '|TW3:' + fmtOptVal(tw.tw3) + '|TW4:' + fmtOptVal(tw.tw4) + '</span></span>' +
            '<button type="button" class="btn btn-xs btn-danger" onclick="removeIndukImppMv(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>' +
            '<div class="form-row-3" style="margin-bottom:4px;"><input style="grid-column:span 2;" type="text" data-anc="' + anc + '" value="' + escapeHtml(r.nama) + '" oninput="updIndukImppMvMeta(' + i + ',\'nama\',this.value)"><input type="number" step="any" data-anc="' + anc + '" value="' + (r.target || 0) + '" onchange="updIndukImppMvMeta(' + i + ',\'target\',parseFloat(this.value)||0,true)"></div>' +
            '<div class="month-grid-12">' + MONTH_SHORT.map(function (lb, m) { return '<div><label style="font-size:0.6rem;text-align:center;">' + lb + '</label><input type="number" step="any" data-anc="' + anc + '" value="' + escapeHtml(r.months[m]) + '" onchange="updIndukImppMvMonth(' + i + ',' + m + ',this.value)"></div>'; }).join('') + '</div></div>';
    }).join('');

    return '<div class="card"><div class="card-header"><i class="fa-solid fa-layer-group"></i> 13. Laporan Induk Ketua Tim Mutu (IMPP &amp; Kumulatif 6 INM)</div><div class="card-body">' +
        '<div class="pdca-notice"><i class="fa-solid fa-diagram-project"></i><span>Menyatukan <strong>12 Tim Mutu</strong>, mengelola <strong>Penetapan &amp; Monitoring IMPP</strong> (kesepakatan semua tim), dan menghimpun <strong>Kumulatif 6 INM</strong> secara otomatis dari Tim K2, K4, PPI, KP &amp; SKM.</span></div>' +
        aiStageBoxHtml('induk_consolidate', 'induk', 'AI Konsolidasi 12 Tim Mutu Menjadi Laporan Induk', 'Opsional: tuliskan penekanan untuk RTM / Kepala Dinas...', false) +
        '<div class="form-group"><label>Judul Laporan Induk</label><textarea rows="2" data-anc="anchor-kop" oninput="setTabField(\'judul\',this.value,\'anchor-kop\')">' + escapeHtml(d.judul) + '</textarea></div>' +
        '<div class="form-group"><label>Subjudul</label><input type="text" data-anc="anchor-kop" value="' + escapeHtml(d.subjudul) + '" oninput="setTabField(\'subjudul\',this.value,\'anchor-kop\')"></div>' +
        '<div class="form-row"><div class="form-group"><label>Tanggal</label><input type="date" data-anc="anchor-ttd" value="' + escapeHtml(d.tanggal) + '" oninput="setTabField(\'tanggal\',this.value,\'anchor-ttd\')"></div><div class="form-group"><label>Penyusun</label><input type="text" data-anc="anchor-cover" value="' + escapeHtml(d.penyusun) + '" oninput="setTabField(\'penyusun\',this.value,\'anchor-cover\')"></div></div>' +
        '<div class="builder-item" style="background:#f0fdf4;border-color:#86efac;" data-anc="anchor-ringkasan"><div class="section-head-inline"><label class="section-label" style="color:#065f46;">Ringkasan Eksekutif Induk (Hal. 1 Menyatu Kop)</label><div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="setTabField(\'ringkasanNarasi\',\'\',\'anchor-ringkasan\',true)">Auto</button><button type="button" class="btn btn-xs btn-ai" onclick="runAiStageTask(\'ringkasan\',\'exec\')">AI Susun</button></div></div>' +
            '<textarea rows="3" data-anc="anchor-ringkasan" placeholder="Kosongkan untuk narasi otomatis dari 12 tim..." oninput="setTabField(\'ringkasanNarasi\',this.value,\'anchor-ringkasan\')">' + escapeHtml(d.ringkasanNarasi || '') + '</textarea></div>' +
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

        babHeaderBarHtml(d, 'i1', 'Bab I. Status Kelengkapan 12 Tim Mutu', 'portrait', 'ind-i1') +
        babHeaderBarHtml(d, 'i2', 'Bab II. Rekap Kumulatif 6 INM Nasional (Otomatis)', 'landscape', 'ind-i2') + inmLiveHtml +
        babHeaderBarHtml(d, 'i3', 'Bab III. Penetapan &amp; Monev IMPP (Kesepakatan Semua Tim)', 'portrait', 'ind-i3') +
        buildSchemaBucketEditorHtml(d, 'induk:imppSel', 'impp_sel', 'i3', '') +
        buildSchemaBucketEditorHtml(d, 'induk:imppProfil', 'profil_mutu', 'i3', '', 'Profil Indikator IMPP Terpilih') +
        '<div class="builder-item" data-anc="ind-impp-mv"><div class="section-head-inline"><label class="section-label">Capaian Bulanan IMPP (Jan–Des &rarr; TW I–IV)</label><div class="builder-actions">' +
            secControlsHtml(d, 'i_impp_mv', 'landscape', 'ind-impp-mv', true, 'i3') + '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addIndukImppMv()"><i class="fa-solid fa-plus"></i></button></div></div>' + imppMvHtml + '</div>' +
        babHeaderBarHtml(d, 'i4', 'Bab IV. Rekap Risiko, FMEA, HVA, HRA, ICRA, IKP, SKM &amp; Audit', 'portrait', 'ind-i4') +
        babHeaderBarHtml(d, 'i5', 'Bab V. Analisis ILP, Evaluasi Tahunan &amp; Kompilasi SDCA', 'portrait', 'ind-i5') +
        '<div class="form-group"><label>Analisis Lintas Klaster ILP</label><textarea rows="3" data-anc="ind-i5" oninput="setTabField(\'analisisIlp\',this.value,\'ind-i5\')">' + escapeHtml(d.analisisIlp) + '</textarea></div>' +
        '<div class="form-group"><label>Evaluasi Tahunan Keseluruhan</label><textarea rows="3" data-anc="ind-i5" oninput="setTabField(\'evaluasiTahunan\',this.value,\'ind-i5\')">' + escapeHtml(d.evaluasiTahunan) + '</textarea></div>' +
        babHeaderBarHtml(d, 'i6', 'Bab VI. Rekomendasi RTM &amp; Penutup', 'portrait', 'ind-i6') +
        '<div class="form-group"><label>Rekomendasi &amp; RTL (RTM)</label><textarea rows="3" data-anc="ind-i6" oninput="setTabField(\'rekomendasiRtl\',this.value,\'ind-i6\')">' + escapeHtml(d.rekomendasiRtl) + '</textarea></div>' +
        '<div class="form-group"><label>Penutup</label><textarea rows="2" data-anc="ind-i6" oninput="setTabField(\'penutup\',this.value,\'ind-i6\')">' + escapeHtml(d.penutup) + '</textarea></div>' +
        buildLampiransEditorHtml(d, 'ilamp') +
        '<button type="button" class="btn btn-success" onclick="printDocument()"><i class="fa-solid fa-print"></i> Cetak / Ekspor PDF (Laporan Induk)</button></div></div>';
}

function buildLampiransEditorHtml(docObj, anchorPfx) {
    var lamps = docObj.lampirans || [];
    var html = '<hr class="divider"><div class="section-head-inline"><label class="section-label"><i class="fa-solid fa-paperclip"></i> Lampiran Instrumen Pengukuran (' + lamps.length + ')</label>' +
        '<div class="builder-actions"><button type="button" class="btn btn-xs btn-outline" onclick="resetTeamInstrLampirans()">Instrumen Baku</button>' +
        '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addLampiranItem()"><i class="fa-solid fa-plus"></i> Lampiran</button></div></div>';

    lamps.forEach(function (lp, i) {
        var or = normalizeOrientation(lp.orientation), anc = anchorPfx + '-' + i;
        html += '<div class="builder-item" data-anc="' + anc + '"><div class="builder-item-header"><span>LAMPIRAN ' + (lamps.length === 1 ? '' : getRoman(i)) + '</span><div class="builder-actions">' +
            joinToggleHtml(docObj, anc, anc) +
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
            '<textarea rows="2" style="margin-top:4px;" data-anc="' + anc + '" placeholder="Catatan penutup / rumus (menyatu dengan tabel)..." oninput="updLampField(' + i + ',\'outro\',this.value,false)">' + escapeHtml(lp.outro) + '</textarea></div>';
    });
    return html;
}

// ==========================================================================
// 5. AKSI CRUD & SINKRONISASI SUB-TAB III, IV, V & INDUK
// ==========================================================================

function pullTopUsgToPerumusan() {
    var d = state.tabs[currentTabId], m = getUsgRankedMeta(d.usg);
    if (m.topIdx < 0) { alert('Matriks USG/USGF kosong.'); return; }
    var top = d.usg.rows[m.topIdx];
    d.perumusan.usgTopId = top.id; d.perumusan.rumusanMasalah = top.masalah; d.akar.head = top.masalah.slice(0, 90);
    renderActiveTabEditor(); triggerPreviewRefresh('tqm-rumusan');
}
function updPqField(i, k, v, re) { state.tabs[currentTabId].pqcdsme.items[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-pqcdsme'); } else schedulePreviewUpdate('tqm-pqcdsme'); }
function toggleTlSlot(ri, si, isAct, ck) { var r = state.tabs[currentTabId].timeline.rows[ri]; if (r) { r[isAct ? 'actualSlots' : 'planSlots'][si] = !!ck; renderActiveTabEditor(); triggerPreviewRefresh(isAct ? 'lamp-tl' : 'tqm-tl-plan'); } }
function syncTlRealFromPlan() { state.tabs[currentTabId].timeline.rows.forEach(function (r) { r.actualSlots = r.planSlots.slice(); r.status = 'Tepat Waktu'; }); renderActiveTabEditor(); triggerPreviewRefresh('lamp-tl'); }
function addAkarBranch() { var d = state.tabs[currentTabId], m = d.akar.method || 'fishbone', c = m === 'fishbone' ? 'Method' : 'Faktor'; d.akar.branches.push({ id: nextUid('br'), kode: assignAutoBranchCode(d.akar.branches, m, c), kategori: c, faktor: '', w1: '', w2: '', w3: '', w4: '', w5: '' }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-akar-' + (d.akar.branches.length - 1)); }
function removeAkarBranch(i) { state.tabs[currentTabId].akar.branches.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('tqm-akar'); }
function updAkarBranch(i, k, v, re) { state.tabs[currentTabId].akar.branches[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-akar-' + i); } else schedulePreviewUpdate('tqm-akar-' + i); }
function syncNgtFromAkar() { var d = state.tabs[currentTabId], vs = (d.team.members || []).filter(function (m) { return m.ikutVoting !== false; }); d.ngt.rows = d.akar.branches.map(function (b, i) { var sc = {}; vs.forEach(function (v) { sc[v.id] = Math.max(1, d.akar.branches.length - i); }); return { id: nextUid('ngt'), branchId: b.id, kode: b.kode, kategori: b.kategori, penyebab: getBranchDeepestWhy(b).text, scores: sc }; }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-ngt'); }
function updNgtScore(ri, mid, v) { var r = state.tabs[currentTabId].ngt.rows[ri]; if (r) { if (!r.scores) r.scores = {}; r.scores[mid] = Math.max(0, parseInt(v, 10) || 0); renderActiveTabEditor(); triggerPreviewRefresh('tqm-ngt'); } }
function applyNgtWinnersToVerifikasi() { var d = state.tabs[currentTabId], mt = computeNgtRanking(d.ngt, d.team), ws = d.ngt.rows.filter(function (_, i) { return !!mt.selectedByIdx[i]; }); if (!ws.length) return; var dp = VERIF_KESIMPULAN_OPTS[d.verifikasi.method || 'lapangan'][0]; d.verifikasi.rows = ws.map(function (w) { return { id: nextUid('vf'), branchId: w.branchId, kode: w.kode, kategori: w.kategori, penyebabDiduga: w.penyebab, kesimpulan: dp, faktaGap: '', terbuktiDominan: true, proporsi: Math.round(100 / ws.length) }; }); normalizeDominanProporsi(); }
function syncVerifikasiFromAkar() { var d = state.tabs[currentTabId], dp = VERIF_KESIMPULAN_OPTS[d.verifikasi.method || 'lapangan'][0]; if (!d.akar.branches.length) return; d.verifikasi.rows = d.akar.branches.map(function (b) { return { id: nextUid('vf'), branchId: b.id, kode: b.kode, kategori: b.kategori, penyebabDiduga: getBranchDeepestWhy(b).text, kesimpulan: dp, faktaGap: '', terbuktiDominan: true, proporsi: Math.round(100 / d.akar.branches.length) }; }); normalizeDominanProporsi(); }
function setVerifMethod(m) { var d = state.tabs[currentTabId], opts = VERIF_KESIMPULAN_OPTS[m === 'korelasi' ? 'korelasi' : 'lapangan']; d.verifikasi.method = m === 'korelasi' ? 'korelasi' : 'lapangan'; d.verifikasi.rows.forEach(function (r) { r.kesimpulan = r.terbuktiDominan ? opts[0] : opts[1]; }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-verif'); }
function onVerifKesimpulanChange(i, v) { var r = state.tabs[currentTabId].verifikasi.rows[i]; if (!r) return; r.kesimpulan = v; r.terbuktiDominan = (v === 'Terbukti di Lapangan' || v === 'Ada Korelasi'); if (!r.terbuktiDominan) r.proporsi = 0; else if (!r.proporsi) r.proporsi = 25; renderActiveTabEditor(); triggerPreviewRefresh('tqm-verif-' + i); }
function updVerifRow(i, k, v, re) { state.tabs[currentTabId].verifikasi.rows[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('tqm-verif-' + i); } else schedulePreviewUpdate('tqm-verif-' + i); }
function normalizeDominanProporsi() { var d = state.tabs[currentTabId], doms = d.verifikasi.rows.filter(function (r) { return !!r.terbuktiDominan; }); if (!doms.length) return; var sum = doms.reduce(function (a, r) { return a + Math.max(0, parseFloat(r.proporsi) || 0); }, 0), acc = 0; doms.forEach(function (r, i) { r.proporsi = i === doms.length - 1 ? Math.max(0, Math.round((100 - acc) * 10) / 10) : Math.round(((sum > 0 ? (r.proporsi / sum) : (1 / doms.length)) * 100) * 10) / 10; acc += r.proporsi; }); d.verifikasi.rows.forEach(function (r) { if (!r.terbuktiDominan) r.proporsi = 0; }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-pie'); }
function syncSolusiFromDominan() { var d = state.tabs[currentTabId], doms = d.verifikasi.rows.filter(function (r) { return r.terbuktiDominan; }); if (!doms.length) return; d.solusi = []; doms.forEach(function (dm) { d.solusi.push({ id: nextUid('sol'), verifId: dm.id, kodeAkar: dm.kode, akarRef: dm.penyebabDiduga, alternatif: 'Alternatif 1 mengatasi ' + dm.penyebabDiduga, c: 5, a: 4, r: 5, l: 5, terpilih: true, alasan: 'Aplikatif & efisien' }, { id: nextUid('sol'), verifId: dm.id, kodeAkar: dm.kode, akarRef: dm.penyebabDiduga, alternatif: 'Alternatif 2 (Pembanding)', c: 3, a: 3, r: 3, l: 4, terpilih: false, alasan: 'Pembanding' }); }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-sol'); }
function addSolusiRow() { var d = state.tabs[currentTabId]; d.solusi.push({ id: nextUid('sol'), verifId: '', kodeAkar: '', akarRef: '', alternatif: '', c: 4, a: 4, r: 4, l: 4, terpilih: false, alasan: '' }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-sol-' + (d.solusi.length - 1)); }
function sync5W2HFromSolusi() { var d = state.tabs[currentTabId], ch = d.solusi.filter(function (s) { return s.terpilih; }); if (!ch.length) return; d.plan5w2h = ch.map(function (s) { var br = findBranchByKodeOrId(d.akar.branches, '', s.kodeAkar); return { id: nextUid('p5'), solusiId: s.id, kodeAkar: s.kodeAkar, akarRef: s.akarRef, what: s.alternatif, why: br ? getBranchBigBoneSummary(br, d.akar.method) : s.akarRef, who: d.pj, when: 'Jan–Des ' + state.cfg.tahun, where: state.cfg.puskesmas, how: 'Sesuai SOP & Lokmin', howMuch: 'Rp 0 (Swadaya)', intermediateTarget: '100% tuntas', interSebelum: 40, interTarget: 100, interSatuan: '%', estimasiBiaya: 0, sumberDana: 'Swadaya' }; }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-5w2h'); }
function add5W2HRow() { var d = state.tabs[currentTabId]; d.plan5w2h.push({ id: nextUid('p5'), solusiId: '', kodeAkar: '', akarRef: '', what: '', why: '', who: d.pj, when: '', where: '', how: '', howMuch: 'Rp 0', intermediateTarget: '', interSebelum: 0, interTarget: 100, interSatuan: '%', estimasiBiaya: 0, sumberDana: 'BLUD' }); renderActiveTabEditor(); triggerPreviewRefresh('tqm-5w2h-' + (d.plan5w2h.length - 1)); }
function syncImplFrom5W2H() { var d = state.tabs[currentTabId]; d.implementasi.rows = buildDerivedImplementasiRows(d.plan5w2h, d); renderActiveTabEditor(); triggerPreviewRefresh('bab5'); }
function addImplRow() { var d = state.tabs[currentTabId]; d.implementasi.rows.push({ id: nextUid('imp'), planId: '', kodeAkar: '', akarRef: '', what: '', why: '', when: '', where: '', who: d.pj, how: '', frekuensi: '1 Kali', realisasiBiaya: 0, sumberDana: 'Swadaya', hasilPelaksanaan: '', capaianAngka: 100, capaianSatuan: '%', capaianUraian: '' }); renderActiveTabEditor(); triggerPreviewRefresh('impl-row-' + (d.implementasi.rows.length - 1)); }
function removeImplRow(i) { state.tabs[currentTabId].implementasi.rows.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('bab5'); }
function updImplRow(i, k, v, re) { state.tabs[currentTabId].implementasi.rows[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('impl-row-' + i); } else schedulePreviewUpdate('impl-row-' + i); }
function syncMonevFromProfil() { var d = state.tabs[currentTabId], src = (d.profilIndikator || []).concat(d.specs.inm_tim || []); if (!src.length) return; d.monitoring.monthlyRows = src.map(function (x) { return { id: nextUid('mv'), inmCode: x.kode || '', nama: x.judul || '', target: parseNumericVal(String(x.target || '').replace(/[^\d.,]/g, '')) || 100, unit: '%', months: new Array(12).fill('') }; }); renderActiveTabEditor(); triggerPreviewRefresh('monev-monthly'); }
function addMonevRow() { var d = state.tabs[currentTabId]; d.monitoring.monthlyRows.push({ id: nextUid('mv'), nama: '', target: 100, unit: '%', months: new Array(12).fill('') }); renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + (d.monitoring.monthlyRows.length - 1)); }
function removeMonevRow(i) { state.tabs[currentTabId].monitoring.monthlyRows.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('monev-monthly'); }
function updMonevRowMeta(i, k, v, re) { state.tabs[currentTabId].monitoring.monthlyRows[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + i); } else schedulePreviewUpdate('monev-row-' + i); }
function updMonevMonth(ri, mi, v) { state.tabs[currentTabId].monitoring.monthlyRows[ri].months[mi] = v === '' ? '' : (parseFloat(v) || 0); renderActiveTabEditor(); triggerPreviewRefresh('monev-row-' + ri); }
function updTwEval(i, k, v, re) { state.tabs[currentTabId].monitoring.triwulanEval[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('monev-tw-' + i); } else schedulePreviewUpdate('monev-tw-' + i); }
function syncEvalFromPlanImpl() { var d = state.tabs[currentTabId]; d.evaluasi.intermediate = buildDerivedEvaluasiIntermediate(d.plan5w2h, d.implementasi.rows); var mv = computeMonevStats(d), ig = d.initialGoal; d.evaluasi.initialGoal = { uraian: ig.labelIndikator, sebelum: ig.baselineNum, target: ig.targetNum, sesudah: parseNumericVal(mv.avg) || ig.targetNum, satuan: ig.unit, tercapai: true }; renderActiveTabEditor(); triggerPreviewRefresh('eval-inter'); }
function addEvalInter() { var d = state.tabs[currentTabId]; d.evaluasi.intermediate.push({ id: nextUid('evi'), planId: '', kodeAkar: '', akarRef: '', namaAkar: '', sebelum: 50, target: 100, sesudah: 100, satuan: '%', tercapai: true, keterangan: '' }); renderActiveTabEditor(); triggerPreviewRefresh('eval-inter-' + (d.evaluasi.intermediate.length - 1)); }
function removeEvalInter(i) { state.tabs[currentTabId].evaluasi.intermediate.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('eval-inter'); }
function updEvalInter(i, k, v, re) { var r = state.tabs[currentTabId].evaluasi.intermediate[i]; r[k] = v; r.tercapai = (parseFloat(r.sesudah) || 0) >= (parseFloat(r.target) || 0); if (re) { renderActiveTabEditor(); triggerPreviewRefresh('eval-inter-' + i); } else schedulePreviewUpdate('eval-inter-' + i); }
function syncSdcaFromImpl() { var d = state.tabs[currentTabId]; d.standarBaru.rows = buildDerivedSdcaRows(d.implementasi.rows, d.evaluasi); renderActiveTabEditor(); triggerPreviewRefresh('bab8'); }
function addSdcaRow() { var d = state.tabs[currentTabId]; d.standarBaru.rows.push({ id: nextUid('sdca'), implId: '', kodeAkar: '', akarRef: '', rencanaBerhasil: '', jenisDokumen: 'SK & SOP Baru', namaDokumen: 'SK dan SOP ', ringkasanStandar: '', pj: d.pj, jadwalMonevSdca: 'Bulanan', status: 'Ditetapkan' }); renderActiveTabEditor(); triggerPreviewRefresh('sdca-row-' + (d.standarBaru.rows.length - 1)); }
function removeSdcaRow(i) { state.tabs[currentTabId].standarBaru.rows.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('bab8'); }
function updSdcaRow(i, k, v, re) { state.tabs[currentTabId].standarBaru.rows[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('sdca-row-' + i); } else schedulePreviewUpdate('sdca-row-' + i); }
function addProtoStep() { var pr = state.tabs[currentTabId].prototype; pr.langkahInovasi.push({ judul: (pr.langkahInovasi.length + 1) + '. Langkah Baru', uraian: '' }); renderActiveTabEditor(); triggerPreviewRefresh('proto-sec'); }
function removeProtoStep(i) { state.tabs[currentTabId].prototype.langkahInovasi.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('proto-sec'); }
function updProtoStep(i, k, v) { state.tabs[currentTabId].prototype.langkahInovasi[i][k] = v; schedulePreviewUpdate('proto-sec'); }
function updProtoLines(f, v) { state.tabs[currentTabId].prototype[f] = String(v || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean); schedulePreviewUpdate('proto-sec'); }
function addTeamMeetingRow() { var d = state.tabs[currentTabId], n = d.teamMeetings.rows.length + 1; d.teamMeetings.rows.push({ id: nextUid('mtg'), pertemuanKe: 'Pertemuan ' + n, tahapan: '', jadwalRencana: '', realisasiTanggal: '', tempat: 'Ruang Mutu', pesertaHadir: '', agenda: '', kesimpulanHasil: '' }); renderActiveTabEditor(); triggerPreviewRefresh('lamp-mtg'); }
function removeTeamMeetingRow(i) { state.tabs[currentTabId].teamMeetings.rows.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('lamp-mtg'); }
function updMeetingRow(i, k, v) { state.tabs[currentTabId].teamMeetings.rows[i][k] = v; schedulePreviewUpdate('lamp-mtg'); }
function addIndukImppMv() { state.induk.imppMonthly.push({ id: nextUid('mv'), nama: 'IMPP', target: 95, unit: '%', months: new Array(12).fill('') }); renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv'); }
function removeIndukImppMv(i) { state.induk.imppMonthly.splice(i, 1); renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv'); }
function updIndukImppMvMeta(i, k, v, re) { state.induk.imppMonthly[i][k] = v; if (re) { renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv-' + i); } else schedulePreviewUpdate('ind-impp-mv-' + i); }
function updIndukImppMvMonth(ri, mi, v) { state.induk.imppMonthly[ri].months[mi] = v === '' ? '' : (parseFloat(v) || 0); renderActiveTabEditor(); triggerPreviewRefresh('ind-impp-mv-' + ri); }
function addLampiranItem() { var o = getActiveDocObj(); if (!o.lampirans) o.lampirans = []; o.lampirans.push({ judul: 'LAMPIRAN ' + (o.lampirans.length + 1), intro: '', outro: '', orientation: 'portrait', tables: [] }); renderActiveTabEditor(); triggerPreviewRefresh((currentTabId === 'induk' ? 'ilamp-' : 'lamp-') + (o.lampirans.length - 1)); }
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
