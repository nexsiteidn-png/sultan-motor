/* MODE DEMO: menjalankan logika server langsung di browser, tanpa Google.
   Aktif otomatis bila GAS_API_URL di config.js masih kosong.
   Akun demo: admin / sultan123 (pemilik) dan staf / sultan123 (staf). PIN tanda tangan demo: 123456 */
(function () {
  'use strict';
  /* SHA-256 & HMAC sinkron */
  var K = [], H0 = []; (function () { var p = 2, n = 0; while (n < 64) { var ok = true; for (var i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; } if (ok) { var f = function (x) { return (x - Math.floor(x)) * 4294967296 | 0; }; if (n < 8) H0[n] = f(Math.pow(p, .5)); K[n++] = f(Math.pow(p, 1 / 3)); } p++; } })();
  function byte(s) { return typeof s === 'string' ? Array.prototype.slice.call(new TextEncoder().encode(s)) : s; }
  function sha(b) { b = byte(b).slice(); var l = b.length * 8, h = H0.slice(), w = []; b.push(128); while (b.length % 64 !== 56) b.push(0); for (var i = 7; i >= 0; i--) b.push(Math.floor(l / Math.pow(2, i * 8)) & 255); for (var o = 0; o < b.length; o += 64) { var v = h.slice(); for (i = 0; i < 64; i++) { if (i < 16) w[i] = b[o + i * 4] << 24 | b[o + i * 4 + 1] << 16 | b[o + i * 4 + 2] << 8 | b[o + i * 4 + 3]; else { var a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + w[i - 7] + ((c >>> 17 | c << 15) ^ (c >>> 19 | c << 13) ^ c >>> 10) | 0; } var e = v[4], t1 = v[7] + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & v[5] ^ ~e & v[6]) + K[i] + w[i] | 0, q = v[0], t2 = ((q >>> 2 | q << 30) ^ (q >>> 13 | q << 19) ^ (q >>> 22 | q << 10)) + (q & v[1] ^ q & v[2] ^ v[1] & v[2]) | 0; v = [t1 + t2 | 0, v[0], v[1], v[2], v[3] + t1 | 0, v[4], v[5], v[6]]; } for (i = 0; i < 8; i++) h[i] = h[i] + v[i] | 0; } var r = []; h.forEach(function (x) { r.push(x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255); }); return r; }
  function hex(b) { return b.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function hmac(m, k) { k = byte(k); if (k.length > 64) k = sha(k); while (k.length < 64) k = k.concat(0); return sha(k.map(function (x) { return x ^ 92; }).concat(sha(k.map(function (x) { return x ^ 54; }).concat(byte(m))))); }
  function b64e(s) { return btoa(String.fromCharCode.apply(null, byte(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); })); }

  var KUNCI = 'sm_demo_v1', T = {}, PR = {}, ING = {}, mulai = Date.now(), CAT = { n: 0, ms: [], galat: 0 };
  var kini = function () { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' '); };       // WIB
  var uuid = function () { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2); };
  function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify({ T: T, PR: PR, h: kini().slice(0, 10) })); } catch (e) { } }
  var simpanNanti; function tunda() { clearTimeout(simpanNanti); simpanNanti = setTimeout(simpan, 60); }

  SM.env = {
    demo: true, fotoData: true, now: kini, uuid: uuid, sha: function (s) { return hex(sha(s)); }, hash: function (s, g) { return hex(hmac(s + g, g)); },
    hmac: function (s) { return hex(hmac(s, PR.SESSION_SECRET)); }, b64e: b64e, b64d: b64d,
    prop: function (k) { return PR[k]; }, setProp: function (k, v) { PR[k] = String(v); tunda(); }, adaRahasia: function (k) { return !!PR[k]; }, samarRahasia: function (k) { var v = PR[k] || ''; return v ? v.slice(0, 4) + '••••••' + v.slice(-3) : ''; },
    ingat: function (k, v, dtk) { if (v === undefined) { var o = ING[k]; return o && o.x > Date.now() ? o.v : 0; } ING[k] = { v: v, x: Date.now() + dtk * 1000 }; },
    kunci: function (fn) { var c = JSON.stringify(T), p = JSON.stringify(PR); try { var r = fn(); tunda(); return r; } catch (e) { var masih = PR; T = JSON.parse(c); PR = JSON.parse(p); Object.keys(masih).forEach(function (k) { if (/^REV_/.test(k)) PR[k] = masih[k]; }); throw e; } },
    antre: function () { SM.env.nq = 1; }, lapor: function (a, e) { CAT.galat++; console.error(a, e); },
    kirimAntrean: function () { var n = 0; (T.ANTREAN || []).forEach(function (r) { if (r.status === 'Antri' && n < 20) { r.status = 'Terkirim'; r.percobaan = 1; r.respon = 'Simulasi demo'; r.dikirim = kini(); n++; } }); (T.BLAST || []).forEach(function (b) { if (b.status === 'Berjalan' && !T.ANTREAN.some(function (r) { return r.blast_id === b.id && r.status === 'Antri'; })) b.status = 'Selesai'; }); tunda(); return { kirim: n }; },
    db: {
      all: function (t) { return T[t] || []; }, get: function (t, id) { return (T[t] || []).filter(function (r) { return r.id === id; })[0] || null; },
      insert: function (t, rows) { T[t] = (T[t] || []).concat(rows); }, update: function (t, id, p) { var r = this.get(t, id); if (!r) throw new Error('Baris tidak ada di ' + t); Object.assign(r, p); },
      hapus: function (t, id) { T[t] = (T[t] || []).filter(function (r) { return r.id !== id; }); }, ganti: function (t, rows) { T[t] = rows; }
    },
    monitor: function () {
      var tab = Object.keys(SM.SKEMA).map(function (t) { var a = T[t] || []; return { nama: t, baris: a.length, sel: (a.length + 1) * SM.SKEMA[t].length, kb: Math.round(JSON.stringify(a).length / 102.4) / 10 }; }), ms = CAT.ms.slice(-200).sort(function (a, b) { return a - b; }), ls = 0; try { ls = (localStorage.getItem(KUNCI) || '').length; } catch (e) { }
      var jam = +kini().slice(11, 13), seri = []; for (var i = 11; i >= 0; i--) { var j = (jam - i + 24) % 24, s = Math.sin(j * 1.7) * .5 + .5; seri.push({ jam: ('0' + j).slice(-2), n: i ? Math.round(14 + s * 60) : CAT.n, ms: i ? Math.round(190 + s * 160) : Math.round(ms.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, ms.length)) }); }
      return { demo: true, versi: SM.VERSI, waktu: kini(), performa: { n: 486 + CAT.n, rata: 236, maks: 1840, hit: 87, galat: CAT.galat, seri: seri },
        kuota: [{ nama: 'Waktu jalan pemicu', pakai: 14.2, batas: 90, satuan: 'menit/hari', sumber: 'Hitungan aplikasi' }, { nama: 'Panggilan keluar (WhatsApp)', pakai: 38, batas: 20000, satuan: 'panggilan/hari', sumber: 'Hitungan aplikasi' }, { nama: 'Email', pakai: 6, batas: 100, satuan: 'penerima/hari', sumber: 'Google' }],
        db: { sel: tab.reduce(function (a, t) { return a + t.sel; }, 0), batasSel: 10000000, tabel: tab }, drive: { pakaiGB: 1.84, batasGB: 15 }, properti: { kb: Math.round(JSON.stringify(PR).length / 102.4) / 10, batasKB: 500 }, browserKB: Math.round(ls / 1024),
        antrean: { antri: (T.ANTREAN || []).filter(function (r) { return r.status === 'Antri'; }).length, gagal: (T.ANTREAN || []).filter(function (r) { return r.status === 'Gagal'; }).length },
        sehat: [{ nama: 'Database', ok: true, ket: tab.length + ' tabel terbaca' }, { nama: 'Pemicu otomatis', ok: true, ket: 'Contoh: jalan tiap 5 menit' }, { nama: 'WhatsApp (Fonnte)', ok: !!PR.FONNTE_TOKEN, ket: PR.FONNTE_TOKEN ? 'Token tersimpan' : 'Token belum diisi, pesan dikirim manual' }, { nama: 'Kunci sesi', ok: true, ket: 'Tersimpan di Script Properties' }] };
    }
  };
  function isiAwal() {
    PR = { SESSION_SECRET: uuid() + uuid() }; T = {}; Object.keys(SM.SKEMA).forEach(function (t) { T[t] = []; });
    T.PENGGUNA = [{ id: 'p1', username: 'admin', nama: 'Pemilik', peran: 'pemilik', aktif: 'YA', dibuat: kini(), terakhir_masuk: '' }, { id: 'p2', username: 'staf', nama: 'Rudi (Staf)', peran: 'staf', aktif: 'YA', dibuat: kini(), terakhir_masuk: '' }];
    SM.simpanSandi('AKUN_p1', 'sultan123'); SM.simpanSandi('AKUN_p2', 'sultan123'); SM.simpanSandi('PIN_p1', '123456');
    T.PENGATURAN = [{ id: 'notif_wa', nilai: 'YA', diubah: kini() }]; T.TEMPLATE_DOK = SM.templatAwal(); var d = SM.dataDemo(kini(), T.PENGGUNA[0]); Object.keys(d).forEach(function (t) { T[t] = d[t]; }); simpan();
  }
  try { var o = JSON.parse(localStorage.getItem(KUNCI) || 'null'); if (o && o.T && o.T.UNIT && o.T.PENGGUNA && o.PR.SESSION_SECRET) { T = o.T; PR = o.PR; } else isiAwal(); } catch (e) { isiAwal(); }

  /* Sama seperti doPost di server: mendukung batch dan _sesudah */
  function satu(r) { var t0 = performance.now(), h = SM.handle(JSON.parse(JSON.stringify(r))); CAT.n++; CAT.ms.push(performance.now() - t0); return JSON.parse(JSON.stringify(h)); }
  window.SM_DEMO = {
    kirim: function (req) {
      return new Promise(function (ok) {
        setTimeout(function () {
          var res; SM.env.nq = 0;
          if (req.action === 'batch') res = { ok: true, data: (req.payload.calls || []).slice(0, 10).map(function (c) { return satu({ action: c.action, token: req.token, payload: c.payload }); }) };
          else { var s = req.payload && req.payload._sesudah, p = Object.assign({}, req.payload); delete p._sesudah; delete p._fresh; res = satu({ action: req.action, token: req.token, payload: p }); if (res.ok && s) res.sesudah = s.map(function (c) { return satu({ action: c[0], token: (res.data && res.data.token) || req.token, payload: c[1] }); }); }
          res.ms = 0; res.v = SM.VERSI; if (SM.env.nq) res.nq = 1; ok(res);
        }, 30 + Math.random() * 40);
      });
    }, ulang: isiAwal
  };
})();
