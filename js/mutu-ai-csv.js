// ==========================================================================
// CLOUDFLARE WORKER AI GEMINI — GENERATOR MUTU PUSKESMAS PRO v2.0
// Endpoint: https://puskesmas-mutu-ai.sip-puskesmas-jambesari.workers.dev
// Env Variables: GEMINI_API_KEY (Secret), APP_TOKEN (Jambesari2027!),
//                GEMINI_MODEL (default: gemini-3.5-flash-lite)
// ==========================================================================

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-App-Token'
};

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' }
  });
}

const TASK_PROMPTS = {
  ringkasan:
    'Susun Ringkasan Eksekutif formal, padat, dan objektif (maksimal 115 kata agar muat 1 halaman bersama Kop Surat & tabel metrik) berdasarkan payload.metrikOtomatis. JSON: {"ringkasanNarasi":""}',

  pendahuluan_bab1:
    'Susun BAB I Pendahuluan lengkap & formal akademis sesuai regulasi payload.regulasi (tanpa Gambaran Umum; gunakan urutan Latar Belakang, Tujuan, Manfaat, Dasar Hukum). JSON: {"latarBelakang":"","tujuan":"","manfaat":"","dasarHukum":""}',

  spec_rows:
    'Susun 4–6 baris realistis & lengkap untuk tabel instrumen mutu payload.judulTabel pada modul payload.tabNama. WAJIB gunakan exact key yang tercantum di payload.spesifikasiKolom dan patuhi rentang angka/pilihan. JSON: {"items":[{...}]}',

  masalah_potensial:
    'Ekstrak 4–5 masalah potensial terukur dari payload.instrumenKhusus, catatan pengguna, dan file terunggah. JSON: {"items":[{"sumber":"","klaster":"","uraian":"","target":"","capaian":"","gap":"","masukIdentifikasi":true}]}',

  identifikasi_usg:
    'Rumuskan Identifikasi Masalah beserta dampak dan beri skor prioritas 1-5 sesuai metode payload.usgMethod (USG/USGF). JSON: {"identifikasi":[{"sumber":"","klaster":"","masalah":"","target":"","capaian":"","gap":"","dampak":""}],"usg":[{"klaster":"","masalah":"","u":5,"s":5,"g":5,"f":5,"keterangan":""}]}',

  usg_score:
    'Hitung skor objektif 1-5 (U,S,G,F) dan justifikasi untuk setiap baris pada payload.rows. JSON: {"rows":[{"index":0,"u":5,"s":5,"g":5,"f":5,"keterangan":""}]}',

  perumusan_smart:
    'Dari masalah prioritas #1, susun rumusan masalah 4W+1H, tema, judul proyek, dan Initial Goal prinsip SMART beserta angka baselineNum, targetNum, unit. JSON: {"rumusanMasalah":"","temaPerbaikan":"","judulPerbaikan":"","baselineNum":75,"targetNum":95,"unit":"%","smart":{"s":"","m":"","a":"","r":"","t":""},"smartNarasi":""}',

  tqm_pqcdsme_ai:
    'Analisis keterkaitan tema terhadap 7 unsur PQCDSME (kode: P,Q,C,D,S,M,E; relevansi: "Fokus Utama"|"Terkait Langsung"|"Dampak Tidak Langsung"). JSON: {"ringkasan":"","items":[{"kode":"P","relevansi":"","kondisiSaatIni":"","targetKontribusi":""}]}',

  tqm_timeline_rencana_ai:
    'Susun jadwal rencana boolean (planSlots panjang sama dengan payload.periodLabels) untuk Bab I–VIII. JSON: {"items":[{"bab":"Bab I","planSlots":[true,false],"catatan":""}]}',

  tqm_timeline_realisasi_ai:
    'Susun jadwal realisasi boolean (actualSlots panjang sama dengan payload.periodLabels), status ("Tepat Waktu"|"Lebih Cepat"|"Bergeser / Mundur"), catatanRealisasi, dan ringkasan. JSON: {"ringkasan":"","items":[{"bab":"Bab I","actualSlots":[true,false],"status":"Tepat Waktu","catatanRealisasi":""}]}',

  akar_penyebab:
    'Gali 4–5 cabang pendalaman 5 Whys hingga duri terkecil (w5) sesuai payload.method (fishbone: Man/Method/Material/Machine/Money/Environment; tree; rca). JSON: {"head":"","dampak":[""],"branches":[{"kode":"MT1","kategori":"Method","faktor":"","w1":"","w2":"","w3":"","w4":"","w5":""}]}',

  tqm_ngt_ai:
    'Berikan simulasi skor voting NGT (skala 1-5 per anggota di payload.voters) untuk kandidat pada payload.kandidat. JSON: {"catatanKesepakatan":"","rows":[{"kode":"MT1","scores":[5,5,4,5]}]}',

  verifikasi_akar:
    'Evaluasi bukti fakta lapangan/korelasi tiap kandidat penyebab dan tetapkan proporsi (%) yang berjumlah tepat 100 untuk penyebab terbuktiDominan=true. JSON: {"ringkasanDominan":"","rows":[{"kode":"MT1","terbuktiDominan":true,"kesimpulan":"Terbukti di Lapangan","faktaGap":"","proporsi":35}]}',

  solusi_carl:
    'WAJIB susun minimal 2 alternatif solusi untuk SETIAP akar pada payload.akarTerbuktiDominan (1 terpilih=true skor CARL tertinggi, 1 pembanding terpilih=false). JSON: {"items":[{"kodeAkar":"MT1","akarRef":"","alternatif":"","c":5,"a":5,"r":5,"l":5,"terpilih":true,"alasan":""}]}',

  rencana_5w2h:
    'Jabarkan tiap solusi terpilih menjadi 5W+2H (What=perbaikan duri terkecil, Why=duri besar/pangkal, How Much + Intermediate Target terukur). JSON: {"items":[{"kodeAkar":"MT1","akarRef":"","what":"","why":"","who":"","when":"","where":"","how":"","howMuch":"","intermediateTarget":"","interSebelum":40,"interTarget":100,"interSatuan":"%","estimasiBiaya":0,"sumberDana":"BLUD"}]}',

  tqm_implementasi_ai:
    'Susun laporan pelaksanaan nyata Bab V Implementasi (Do) dari payload.rencana5w2h dan catatan/file pengguna. JSON: {"ringkasanPelaksanaan":"","items":[{"kodeAkar":"MT1","akarRef":"","what":"","why":"","when":"","where":"","who":"","how":"","frekuensi":"","realisasiBiaya":0,"sumberDana":"","hasilPelaksanaan":"","capaianAngka":100,"capaianSatuan":"%","capaianUraian":""}]}',

  tqm_monitoring_ai:
    'Susun tren angka 12 bulan (months:[12 angka]) untuk indikator mutu, checklist ketepatan pelaksanaan, kesimpulan & RTL triwulanan. JSON: {"monthlyRows":[{"nama":"","target":95,"unit":"%","months":[80,82,84,86,88,90,91,92,94,95,96,97]}],"checklist":[{"kodeAkar":"MT1","akarRef":"","kegiatan":"","tepatWaktu":true,"tepatSasaran":true,"tepatTempat":true,"tepatMetode":true,"hambatan":""}],"kesimpulan":"","rtl":""}',

  tqm_evaluasi_ai:
    'Susun Evaluasi Tahunan: evaluasi Intermediate Target (sebelum/target/sesudah), evaluasi Initial Goal, statusBerhasil, kesimpulan, dampak positif/peluang, dampak negatif/mitigasi. JSON: {"intermediate":[{"kodeAkar":"MT1","akarRef":"","namaAkar":"","sebelum":40,"target":100,"sesudah":100,"satuan":"%","tercapai":true,"keterangan":""}],"initialGoal":{"uraian":"","sebelum":76,"target":90,"sesudah":94,"satuan":"%","tercapai":true},"statusBerhasil":true,"kesimpulan":"","dampakPositif":"","peluangPengembangan":"","dampakNegatif":"","upayaMitigasi":""}',

  tqm_standar_baru_ai:
    'Bakukan 100% rencana berhasil menjadi SK/SOP Standar Baru (SDCA). jenisDokumen: "SK & SOP Baru"|"SOP Baru"|"Perubahan / Revisi SOP"|"SK Kebijakan & Panduan". JSON: {"pernyataan":"","items":[{"kodeAkar":"MT1","akarRef":"","rencanaBerhasil":"","jenisDokumen":"SK & SOP Baru","namaDokumen":"","ringkasanStandar":"","pj":"","jadwalMonevSdca":"Bulanan","status":"Ditetapkan"}]}',

  tqm_prototype_ai:
    'Rancang Diagram Prototype Improvement 4 kolom (Input, 3-4 Langkah Inovasi, Output, Outcome & SDCA). JSON: {"judul":"","inputKondisi":[""],"langkahInovasi":[{"judul":"","uraian":""}],"outputMutu":[""],"outcomeDampak":[""],"narasi":""}',

  tqm_rapat_tim_ai:
    'Susun 5-6 rekap pertemuan tim (Bab I–VIII) lengkap jadwal, realisasi, agenda & kesimpulan. JSON: {"catatan":"","items":[{"pertemuanKe":"Pertemuan 1","tahapan":"","jadwalRencana":"","realisasiTanggal":"","tempat":"","pesertaHadir":"","agenda":"","kesimpulanHasil":""}]}',

  induk_consolidate:
    'Konsolidasikan seluruh 14 modul pada payload.rekap14Modul menjadi narasi Laporan Mutu Keseluruhan Puskesmas (Ringkasan, Analisis ILP 5 Klaster, Evaluasi Tahunan, Rekomendasi RTM, Penutup). JSON: {"ringkasanNarasi":"","analisisIlp":"","evaluasiTahunan":"","rekomendasiRtl":"","penutup":""}'
};

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });

    const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    if (req.method === 'GET') {
      return jsonResponse({ ok: true, service: 'Generator Mutu Puskesmas Pro v2.0 AI', model, apiKeyConfigured: !!env.GEMINI_API_KEY });
    }
    if (req.method !== 'POST') return jsonResponse({ ok: false, error: 'Metode tidak didukung' }, 405);
    if (env.APP_TOKEN && req.headers.get('X-App-Token') !== env.APP_TOKEN) {
      return jsonResponse({ ok: false, error: 'Token akses tidak valid' }, 401);
    }
    if (!env.GEMINI_API_KEY) return jsonResponse({ ok: false, error: 'GEMINI_API_KEY belum terpasang di Cloudflare Worker' }, 500);

    try {
      const body = await req.json();
      const task = body.task || '';
      const payload = body.payload || {};
      const files = Array.isArray(body.files) ? body.files : [];

      const systemPrompt =
        'Anda adalah Konsultan Senior Manajemen Mutu, Keselamatan Pasien, dan Akreditasi Puskesmas Indonesia ' +
        '(menguasai PMK 19/2024 ILP 5 Klaster, PMK 30/2022 INM, PMK 34/2022 & KMK 165/2023 Akreditasi, PMK 27/2017 & Juknis PPI FKTP/ICRA, ' +
        'PMK 11/2017 Keselamatan Pasien, PMK 52/2018 K3/HRA, MFK/HVA Kaiser Permanente, PMK 25/2019 & ISO 31000 ManRisk/FMEA, ' +
        'PermenPANRB 14/2017 SKM 9 Unsur, Pedoman Audit Internal & RTM, serta siklus TQM PDCA–SDCA). ' +
        'Gunakan bahasa Indonesia baku, objektif, formal akademis tanpa hiperbola, spesifik mengikuti data/file yang diberikan. ' +
        'Balas HANYA JSON murni yang valid tanpa teks pengantar dan tanpa blok markdown.\n\n' +
        'INSTRUKSI TUGAS:\n' + (TASK_PROMPTS[task] || 'Balas JSON valid sesuai permintaan pada payload.');

      const parts = [{ text: systemPrompt + '\n\nDATA & KONTEKS:\n' + JSON.stringify(payload) }];
      for (const f of files) {
        if (f && f.textContent) {
          parts.push({ text: '[ISI FILE: ' + (f.name || 'lampiran') + ']\n' + String(f.textContent).slice(0, 28000) });
        } else if (f && f.base64) {
          parts.push({ inline_data: { mime_type: f.mimeType || 'application/pdf', data: f.base64 } });
        }
      }

      const geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + env.GEMINI_API_KEY;
      const gResp = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
        })
      });

      const rawTxt = await gResp.text();
      let gJson = {};
      try { gJson = JSON.parse(rawTxt); } catch {
        return jsonResponse({ ok: false, error: 'Respons upstream Gemini bukan JSON (HTTP ' + gResp.status + ')' }, 502);
      }
      if (!gResp.ok) return jsonResponse({ ok: false, error: gJson.error?.message || ('Gemini HTTP ' + gResp.status) }, gResp.status);

      const candidateText = (gJson.candidates?.[0]?.content?.parts?.[0]?.text || '{}')
        .replace(/^```json\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      return jsonResponse({ ok: true, model, data: JSON.parse(candidateText) });
    } catch (err) {
      return jsonResponse({ ok: false, error: err.message || 'Kesalahan internal Worker' }, 500);
    }
  }
};
