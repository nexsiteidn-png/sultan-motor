/* ============================================================================
   api.js — jaringan dan data. Halaman hanya memakai Q() untuk baca, T() untuk tulis.
   Data yang pernah dibuka tampil seketika dari ingatan, lalu disegarkan di latar.
   ============================================================================ */
'use strict';
var CFG = window.APP_CONFIG || {}, DEMO = !/^https:\/\/script\.google(usercontent)?\.com\//.test(CFG.GAS_API_URL || '') && !/^http:\/\/localhost/.test(CFG.GAS_API_URL || '');
var VERSI = '1.1.0';
function debounce(fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function muatSkrip(src) { muatSkrip.c = muatSkrip.c || {}; return muatSkrip.c[src] || (muatSkrip.c[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src + '?v=' + VERSI; s.async = false; s.onload = ok; s.onerror = function () { delete muatSkrip.c[src]; no(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); })); }
var simpanLokal = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
var simpanSesi = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

var BACA = {}; 'katalog.publik auth.boot dash.data unit.list booking.list tukar.list jual.list crm.list crm.detail notif.list tim.data dok.list dok.siapkan dok.lihat dok.verifikasi pengaturan.data blast.hitung sistem.monitor impor.cek mig.baca wa.perangkat peta.titik akun.data'.split(' ').forEach(function (a) { BACA[a] = 1; });
var BATCH_TIDAK = { 'dok.verifikasi': 1, 'sistem.monitor': 1, 'impor.cek': 1, 'mig.baca': 1, 'wa.perangkat': 1 };
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);

var Muat = { n: 0, mulai: function () { this.n++; var g = document.getElementById('garis'); clearTimeout(this.t); this.t = setTimeout(function () { g.className = 'on'; }, 120); }, selesai: function () { if (--this.n > 0) return; this.n = 0; clearTimeout(this.t); var g = document.getElementById('garis'); if (g.className === 'on') { g.className = 'usai'; setTimeout(function () { if (g.className === 'usai') g.className = ''; }, 400); } } };

var API = {
  token: '', lastMs: 0, versi: '', riwayat: [], putus: false,
  demo: function () { return muatSkrip('js/logika.js').then(function () { return muatSkrip('js/seed.js'); }).then(function () { return muatSkrip('js/demo.js'); }); },
  panggil: function (action, payload, o) {
    o = o || {}; var self = this, req = { action: action, token: this.token, payload: Object.assign({}, payload) }, t0 = performance.now(); if (o.sesudah) req.payload._sesudah = o.sesudah; if (!o.diam) Muat.mulai();
    return (DEMO ? this.demo().then(function () { return SM_DEMO.kirim(req); }) : this._kirim(req, o, 0)).then(function (res) {
      if (!o.diam) Muat.selesai(); self.riwayat.push({ a: action, ms: Math.round(performance.now() - t0), s: res.ms }); if (self.riwayat.length > 100) self.riwayat.shift();
      if (res.tokenBaru) Sesi.gantiToken(res.tokenBaru); self.lastMs = res.ms; self.versi = res.v; if (res.nq > 0 && Sesi.aku) kurasNotif();
      if (!res.ok) { var er = res.error || {}; if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); throw new ApiError(er.code, er.message, er.fields); }
      if (!BACA[action] && action !== 'batch' && action !== 'notif.kuras') Data.setelahTulis(o.sesudah, res.sesudah); return o.lengkap ? res : res.data;
    }, function (e) { if (!o.diam) Muat.selesai(); throw e instanceof ApiError ? e : new ApiError('JARINGAN', 'Tidak dapat terhubung. Periksa internet Anda.'); });
  },
  _kirim: function (req, o, coba) {
    var self = this, c = new AbortController(), batas = setTimeout(function () { c.abort(); }, o.batasMs || 45000), ulang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (t) { clearTimeout(batas); try { return JSON.parse(t); } catch (e) { throw new Error('bukan JSON'); } })
      .then(function (res) { self.putus = false; if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); }); return res; },
        function (e) { clearTimeout(batas); if (ulang && coba < 2 && navigator.onLine !== false) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); }); self.putus = true; throw new ApiError('JARINGAN', e.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : e.message === 'bukan JSON' ? 'Balasan server tidak dikenali. Periksa URL /exec dan akses "Siapa saja".' : 'Tidak dapat terhubung ke server. Periksa internet Anda.'); });
  },
  hangatkan: function () { if (DEMO) return; var t = simpanSesi.get('hangat') || 0; if (Date.now() - t < 240000) return; simpanSesi.set('hangat', Date.now()); fetch(CFG.GAS_API_URL + '?w=1', { mode: 'no-cors' }).catch(function () { }); }
};
var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).then(function (d) { if (d && d.kirim) Data.basikan('notif.list'); }).catch(function () { }); }, 900);

function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
var Data = {
  c: {}, terbang: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000, ketikaBerubah: function () { },
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  lihat: function (a, p) { var e = this.c[this.kunci(a, p)]; return e && !e.tulis ? e.d : undefined; },
  ambil: function (a, p, o) { o = o || {}; var k = this.kunci(a, p), e = this.c[k]; this.dipakai[k] = 1; if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > this.SEGAR) this._jaringan(a, p, k, true); return Promise.resolve(e.d); } return this._jaringan(a, o.paksa ? Object.assign({ _fresh: true }, p) : p, k, false); },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch; if (this.terbang[k]) return this.terbang[k];
    var pr = (BATCH_TIDAK[a] || (p && p._fresh) ? API.panggil(a, p, { diam: latar }) : this._antre(a, p, latar)).then(function (d) { delete self.terbang[k]; if (ep !== self.epoch && latar) return d; var l = self.c[k], h = hashData(d); self.c[k] = { d: d, t: Date.now(), h: h }; self.simpan(); if (latar && l && l.h !== h && self.dipakai[k]) self.ketikaBerubah(a); return d; }, function (e) { delete self.terbang[k]; if (latar) return null; throw e; });
    this.terbang[k] = pr; return pr;
  },
  _antre: function (a, p, diam) { var self = this; return new Promise(function (ok, no) { if (!self.antre) { self.antre = []; setTimeout(function () { self._kirim(); }, 0); } self.antre.push({ a: a, p: p, ok: ok, no: no, diam: diam }); }); },
  _kirim: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) (function (paket) {
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.no); return; }
      API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (h) { paket.forEach(function (j, i) { var r = h[i] || {}, e = r.error || {}; if (r.tokenBaru) Sesi.gantiToken(r.tokenBaru); if (r.ok) j.ok(r.data); else { if (e.code === 'AUTH_REQUIRED') Sesi.berakhir(e.message); j.no(new ApiError(e.code, e.message, e.fields)); } }); }, function (e) { paket.forEach(function (j) { j.no(e); }); });
    })(q.splice(0, 10));
  },
  setelahTulis: function (minta, hasil) { this.epoch++; var self = this; Object.keys(this.c).forEach(function (k) { self.c[k].basi = self.c[k].tulis = true; }); (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; }); this.simpan(); },
  basikan: function (a) { var self = this, kena = false; Object.keys(this.c).forEach(function (k) { if (k.indexOf(a + '|') === 0) { self.c[k].basi = true; kena = true; } }); if (kena) this.ketikaBerubah(a); },
  taruh: function (a, p, d) { this.c[this.kunci(a, p)] = { d: d, t: Date.now(), h: hashData(d) }; },
  prefetch: function (daftar, segera) { var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if ((!self.c[k] || self.c[k].tulis) && !self.terbang[k]) self._jaringan(x[0], x[1] || {}, k, true); }); }; if (segera) f(); else (window.requestIdleCallback || function (g) { setTimeout(g, 700); })(f, { timeout: 2000 }); },
  simpan: debounce(function () { if (!Sesi.aku) return; var o = {}; Object.keys(Data.c).filter(function (k) { return !Data.c[k].tulis; }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 24).forEach(function (k) { o[k] = Data.c[k]; }); simpanSesi.set('swr_' + Sesi.aku.id, o); }, 1200),
  pulihkan: function () { var o = simpanSesi.get('swr_' + Sesi.aku.id) || {}; Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); },
  kosongkan: function () { this.c = {}; this.terbang = {}; this.epoch++; }
};
function Q(a, p, o) { return Data.ambil(a, p || {}, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* Sesi admin: hanya di sessionStorage, hilang saat tab ditutup */
var Sesi = {
  aku: null, boot: null,
  gantiToken: function (t) { API.token = t; var s = simpanSesi.get('sesi') || {}; s.t = t; simpanSesi.set('sesi', s); },
  simpan: function (t, aku) { this.aku = aku; API.token = t; simpanSesi.set('sesi', { t: t, aku: aku }); },
  pulih: function () { var s = simpanSesi.get('sesi'); if (!s || !s.t || !s.aku) return false; this.aku = s.aku; API.token = s.t; this.boot = simpanSesi.get('boot'); Data.pulihkan(); return true; },
  terapkan: function (b) { this.boot = b; this.aku = b.aku; simpanSesi.set('boot', b); },
  hapus: function () { var id = this.aku && this.aku.id; this.aku = this.boot = null; API.token = ''; ['sesi', 'boot', 'swr_' + id].forEach(function (k) { simpanSesi.set(k, null); }); Data.kosongkan(); },
  berakhir: function (m) { if (!this.aku) return; this.hapus(); if (window.roti) roti(m || 'Sesi berakhir. Silakan masuk lagi.', true); location.hash = '#/masuk'; }
};
