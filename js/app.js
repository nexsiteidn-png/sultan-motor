/* ============================================================================
   app.js — alat tampilan, router, dan halaman showroom publik
   ============================================================================ */
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ikon(n, k) { return '<svg class="i ' + (k || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
function rp(n) { n = Math.round(Number(n) || 0); return (n < 0 ? '-' : '') + 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function ribu(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function rpPendek(n) { n = Number(n) || 0; var a = Math.abs(n), f = function (x) { return String(Math.round(x * 10) / 10).replace('.', ','); }; return (n < 0 ? '-' : '') + 'Rp ' + (a >= 1e9 ? f(a / 1e9 * 10) && String(Math.round(a / 1e7) / 100).replace('.', ',') + ' M' : a >= 1e6 ? f(a / 1e6) + ' Jt' : ribu(a)); }
function kmPendek(n) { return n >= 1000 ? String(Math.round(n / 100) / 10).replace('.', ',') + 'rb' : ribu(n); }
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function hariIni() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }
function tgl(s, jam) { var m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/); if (!m) return ''; var d = m[1] + '-' + m[2] + '-' + m[3], h = hariIni(), b = Math.round((Date.parse(h) - Date.parse(d)) / 864e5), t = b === 0 ? 'Hari ini' : b === 1 ? 'Kemarin' : b === -1 ? 'Besok' : +m[3] + ' ' + BLN[m[2] - 1] + (m[1] !== h.slice(0, 4) ? ' ' + m[1] : ''); return t + (jam && m[4] ? ', ' + m[4] : ''); }
function hp62(v) { v = String(v || '').replace(/\D/g, ''); return v[0] === '0' ? '62' + v.slice(1) : v; }
function kecilkan(u) { return /^img\/[\w-]+\.webp$/.test(u) && !/-s\.webp$/.test(u) && !/nmax-(lampu|samping|roda)/.test(u) ? u.replace('.webp', '-s.webp') : String(u).replace(/([?&]sz=)w\d+/, '$1w560'); }
function gambar(u, alt, o) { o = o || {}; if (!u) return '<span class="kosong-foto">' + ikon('two_wheeler') + 'Foto menyusul</span>'; return '<img src="' + esc(o.besar ? u : kecilkan(u)) + '" alt="' + esc(alt) + '" ' + (o.segera ? '' : 'loading="lazy" ') + 'decoding="async" data-foto>'; }
/* Foto gagal dimuat → diganti otomatis */
document.addEventListener('error', function (e) { var t = e.target; if (t.tagName === 'IMG' && t.hasAttribute('data-foto')) { var s = document.createElement('span'); s.className = 'kosong-foto'; s.innerHTML = ikon('two_wheeler') + (t.closest('.it,.gal,.ft') ? '' : 'Foto tidak dapat dimuat'); t.replaceWith(s); } }, true);

function roti(m, salah, aksi) { $$('.roti').forEach(function (x) { x.remove(); }); var d = document.createElement('div'); d.className = 'roti' + (salah ? ' salah' : ''); d.setAttribute('role', 'status'); d.textContent = m; if (aksi) { var b = document.createElement('button'); b.textContent = aksi[0]; b.onclick = function () { d.remove(); aksi[1](); }; d.appendChild(b); } ($('#dlg').open ? $('#dlg') : document.body).appendChild(d); setTimeout(function () { d.remove(); }, aksi ? 9000 : 3800); }

/* ---------- dialog & formulir ---------- */
var Dlg = {
  buka: function (o) { var d = $('#dlg'); this.o = o; d.innerHTML = '<div class="lembar ' + (o.besar ? 'besar ' : '') + (o.kelas || '') + '"><header><div class="isi"><h2 id="dlg-j">' + esc(o.judul) + '</h2>' + (o.sub ? '<p class="redup">' + esc(o.sub) + '</p>' : '') + '</div><button class="tbi kotak" data-aksi="tutup" aria-label="Tutup">' + ikon('close') + '</button></header><div class="badan">' + o.isi + '</div>' + (o.kaki ? '<footer>' + o.kaki + '</footer>' : '') + '</div>'; if (!d.open) { d.showModal(); document.documentElement.style.overflow = 'hidden'; } if (o.siap) o.siap(d); return d; },
  tutup: function () { var d = $('#dlg'); if (d.open) d.close(); }
};
$('#dlg').addEventListener('close', function () { if (this.open) return; document.documentElement.style.overflow = ''; var o = Dlg.o; Dlg.o = null; this.innerHTML = ''; if (o && o.tutup) o.tutup(); });
$('#dlg').addEventListener('mousedown', function (e) { if (e.target === this && !this.querySelector('form')) this.close(); });
/* bidang: {k:'nama',l:'Nama',t:'text|tel|uang|angka|tgl|area|pilih|cek|sandi',o:[pilihan],w:1(lebar),h:'bantuan',p:'contoh',r:0(opsional)} */
function bidang(f, v) {
  v = v == null ? '' : v; var a = ' name="' + f.k + '" id="f-' + f.k + '"' + (f.p ? ' placeholder="' + esc(f.p) + '"' : '') + (f.x || ''), i;
  if (f.t === 'cek') return '<label class="f cek ' + (f.w ? 'lebar' : '') + '" data-f="' + f.k + '"><input type="checkbox"' + a + (v === true || v === 'YA' ? ' checked' : '') + '><span>' + esc(f.l) + '</span></label>';
  if (f.t === 'pilih') i = '<select' + a + '>' + (f.kosong != null ? '<option value="">' + esc(f.kosong) + '</option>' : '') + f.o.map(function (o) { var n = Array.isArray(o) ? o : [o, o]; return '<option value="' + esc(n[0]) + '"' + (String(n[0]) === String(v) ? ' selected' : '') + '>' + esc(n[1]) + '</option>'; }).join('') + '</select>';
  else if (f.t === 'area') i = '<textarea rows="' + (f.b || 3) + '"' + a + '>' + esc(v) + '</textarea>';
  else if (f.t === 'uang') i = '<input inputmode="numeric" data-uang' + a + ' value="' + (v ? ribu(v) : '') + '">';
  else i = '<input type="' + ({ tel: 'tel', angka: 'text', tgl: 'date', sandi: 'password', email: 'email' }[f.t] || 'text') + '"' + (f.t === 'angka' ? ' inputmode="numeric"' : '') + a + ' value="' + esc(v) + '"' + (f.t === 'sandi' ? ' autocomplete="' + (f.ac || 'new-password') + '"' : '') + '>';
  return '<label class="f ' + (f.w ? 'lebar' : '') + '" data-f="' + f.k + '"><span>' + esc(f.l) + (f.r === 0 ? ' <i>(boleh kosong)</i>' : '') + '</span>' + i + (f.h ? '<small>' + esc(f.h) + '</small>' : '') + '</label>';
}
function formulir(b, v) { v = v || {}; return '<div class="fg">' + b.map(function (f) { return f.html || bidang(f, v[f.k] !== undefined ? v[f.k] : f.v); }).join('') + '</div>'; }
function nilaiForm(form) { var o = {}; $$('input[name],select[name],textarea[name]', form).forEach(function (e) { o[e.name] = e.type === 'checkbox' ? e.checked : e.hasAttribute('data-uang') ? e.value.replace(/\D/g, '') : e.value.trim(); }); return o; }
function tandaiSalah(form, er) { $$('.f.salah', form).forEach(function (f) { f.classList.remove('salah'); $$('.er', f).forEach(function (x) { x.remove(); }); }); var pertama; Object.keys(er.fields || {}).forEach(function (k) { var f = $('[data-f="' + k + '"]', form); if (!f) return; f.classList.add('salah'); f.insertAdjacentHTML('beforeend', '<small class="er">' + esc(er.fields[k]) + '</small>'); pertama = pertama || f; }); if (pertama) { var i = $('input,select,textarea', pertama); if (i) i.focus(); } roti(er.message, true); }
document.addEventListener('input', function (e) { var t = e.target; if (t.hasAttribute && t.hasAttribute('data-uang')) { var n = t.value.replace(/\D/g, '').slice(0, 12); t.value = n ? ribu(n) : ''; } });
function kirimForm(form, fn) { var b = $('[type=submit]', form) || $('[form="' + form.id + '"]'); if (b) b.classList.add('muat'); return Promise.resolve().then(function () { return fn(nilaiForm(form)); }).catch(function (e) { tandaiSalah(form, e); }).then(function (r) { if (b) b.classList.remove('muat'); return r; }); }

/* ---------- aksi klik (satu pendengar untuk seluruh halaman) ---------- */
var Aksi = { tutup: function () { Dlg.tutup(); } };
document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-aksi]'); if (!t || t.disabled) return; var f = Aksi[t.getAttribute('data-aksi')]; if (f) { if (t.tagName === 'A') e.preventDefault(); f(t, e); } });

/* ---------- katalog publik ---------- */
var K = { unit: [], s: {}, f: { chip: 'Semua Motor' }, siap: false };
/* Peta tertanam (tanpa kunci API): titik dari link Google Maps di Pengaturan, atau alamat showroom bila belum ada */
function urlPetaTanam(s) { if (/^https:\/\/www\.google\.com\/maps\/embed\?pb=[^\s"'<>]+$/.test(s.maps_embed || '')) return s.maps_embed; var q = s.maps_titik || s.alamat || 'Jl. Argopuro No.104, Rambipuji, Jember'; return 'https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=16&hl=id&output=embed'; }
var SUMBER = (function () { var q = new URLSearchParams(location.search).get('dari'), r = document.referrer, s = { ig: 'Instagram', instagram: 'Instagram', fb: 'Facebook', facebook: 'Facebook', wa: 'WhatsApp' }[q] || (/instagram/.test(r) ? 'Instagram' : /facebook|fb\./.test(r) ? 'Facebook' : simpanSesi.get('sumber') || 'Website'); simpanSesi.set('sumber', s); return s; })();
/* Instagram/Facebook tersimpan sebagai nama akun atau link lengkap (link Bagikan, profile.php) */
function linkSosmed(k, v) { v = String(v || ''); if (!v) return ''; if (/^https:\/\//.test(v)) return v; return (k === 'instagram' ? 'https://www.instagram.com/' : 'https://www.facebook.com/') + v; }
function waUrl(pesan, ke) { return 'https://wa.me/' + (ke ? hp62(ke) : K.s.wa || '') + '?text=' + encodeURIComponent(pesan); }
function pasangKontak() {
  var s = K.s, maps = s.maps_url || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Sultan Motor, ' + (s.alamat || 'Jl. Argopuro No.104, Rambigundam, Rambipuji, Jember'))), set = function (q, h) { $$(q).forEach(function (a) { a.href = h; a.target = '_blank'; a.rel = 'noopener'; }); };
  $$('[data-wa]').forEach(function (a) { a.href = waUrl(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; }); set('[data-ig]', linkSosmed('instagram', s.instagram)); set('[data-fb]', linkSosmed('facebook', s.facebook)); set('[data-peta]', maps);
  /* Toko online: tombol hanya tampil bila linknya sudah diisi di Pengaturan */
  ['shopee', 'tokopedia'].forEach(function (k) { $$('[data-' + k + ']').forEach(function (a) { a.style.display = s[k] ? '' : 'none'; if (s[k]) { a.href = s[k]; a.target = '_blank'; a.rel = 'noopener'; } }); });
  /* Instagram & Facebook: sembunyikan tombolnya bila akun dikosongkan di Pengaturan */
  [['ig', 'instagram'], ['fb', 'facebook']].forEach(function (x) { $$('[data-' + x[0] + ']').forEach(function (a) { a.style.display = s[x[1]] ? '' : 'none'; }); });
  $$('[data-peta-tanam]').forEach(function (f) { var u = urlPetaTanam(s); if (f.getAttribute('src') !== u) f.setAttribute('src', u); });
  $$('[data-ig-nama]').forEach(function (x) { x.textContent = s.instagram ? 'Instagram @' + s.instagram : 'Instagram'; }); $$('[data-wa-nomor]').forEach(function (x) { x.textContent = 'WhatsApp +' + String(s.wa).replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4'); }); $$('[data-alamat]').forEach(function (x) { x.textContent = s.alamat; }); $$('[data-jam]').forEach(function (x) { x.hidden = !s.jam_buka; x.textContent = 'Jam buka: ' + s.jam_buka; });
  $$('[data-fee]').forEach(function (x) { x.textContent = 'Rp ' + Math.round(s.booking_fee / 1000) + 'rb'; }); $$('[data-fee2]').forEach(function (x) { x.textContent = rp(s.booking_fee); });
}
/* Selama kontak masih contoh, tautan ditahan supaya tidak menghubungi orang yang tidak dikenal */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href*="wa.me/"],a[data-ig],a[data-fb]'); if (!a || K.s.kontak_contoh !== 'YA' || a.hasAttribute('data-langsung')) return; e.preventDefault(); var m = (a.href.split('?text=')[1] || '');
  var isi = '<div class="info awas">' + ikon('info') + '<div>Nomor WhatsApp, Instagram, dan Facebook masih contoh, jadi tautannya ditahan. Isi kontak asli di <b>Admin &gt; Pengaturan</b>, setelah itu tombol ini langsung aktif.</div></div>' + (m ? '<div class="f"><span>Pesan yang akan terkirim</span><div class="info pre">' + esc(decodeURIComponent(m)) + '</div></div>' : ''); if ($('#dlg').open) { $('#dlg .badan').innerHTML = isi; var f = $('#dlg footer'); if (f) f.remove(); } else Dlg.buka({ judul: 'Kontak masih contoh', isi: isi });
}, true);

var LC = { TERSEDIA: 'TERSEDIA', BOOKED: 'BOOKED', TERJUAL: 'TERJUAL' };
function kartuUnit(u, i) {
  var jual = u.status === 'TERJUAL';
  return '<article class="kartu" style="animation-delay:' + Math.min(i, 8) * 22 + 'ms"><button class="foto ' + (jual ? 'jual' : '') + '" data-aksi="detail" data-id="' + esc(u.id) + '" aria-label="Lihat ' + esc(u.nama) + '"><span class="lc ' + u.status + '">' + LC[u.status] + '</span>' + gambar(u.foto[0], u.nama + ' ' + u.tahun, { segera: i < 4 }) + '</button><div class="kolom isi" style="gap:4px"><h3 class="potong">' + esc(u.nama) + '</h3><div class="baris antara lipat" style="gap:2px 6px"><span class="harga angka">' + rp(u.harga) + '</span><span class="kecil tebal muda">CASH</span></div>' +
    '<div class="sp"><span>' + ikon('calendar_month') + u.tahun + '</span><span>' + ikon('speed') + kmPendek(u.km) + '</span><span>' + ikon('verified') + (u.pajak === 'Hidup' ? 'Hidup' : 'Mati') + '</span></div><div class="kond">' + ikon('check_circle') + '<span class="potong2">' + esc(u.surat) + (u.mesin ? ' • ' + esc(u.mesin) : '') + '</span></div></div><div class="baris" style="gap:6px"><button class="tb k isi" style="border-radius:99px;padding:0 6px" data-aksi="detail" data-id="' + esc(u.id) + '">Cek Detail</button>' + (u.status === 'TERSEDIA' ? '<button class="tb k utama isi bw" style="border-radius:99px;padding:0 6px" data-aksi="bukaBooking" data-id="' + esc(u.id) + '">Booking<span class="lebar-saja">&nbsp;WA</span></button>' : '') + '</div></article>';
}
function saringUnit() { var f = K.f, q = (f.q || '').toLowerCase().split(/\s+/).filter(Boolean), h = f.harga ? f.harga.split('-').map(Number) : null; return K.unit.filter(function (u) { var t = (u.nama + ' ' + u.merek + ' ' + u.kategori + ' ' + u.tahun + ' ' + u.warna).toLowerCase(); return (f.chip === 'Semua Motor' || u.kategori === f.chip || u.merek === f.chip) && q.every(function (w) { return t.indexOf(w) > -1; }) && (!f.tahun || String(u.tahun) === f.tahun) && (!f.pajak || u.pajak === f.pajak) && (!f.status || u.status === f.status) && (!h || (u.harga >= h[0] * 1e6 && u.harga <= h[1] * 1e6)); }); }
function gambarKatalog() { var a = saringUnit(); $('#jml').textContent = a.length + ' unit'; $('#grid').innerHTML = a.length ? a.map(kartuUnit).join('') : '<div class="kosong">Belum ada unit yang cocok dengan pilihan ini.<br><button class="tb k" style="margin-top:12px" data-aksi="resetSaring">Tampilkan semua unit</button></div>'; $$('#chip .ch').forEach(function (c) { c.classList.toggle('on', c.textContent === K.f.chip); c.setAttribute('aria-pressed', c.textContent === K.f.chip); }); }
Aksi.resetSaring = function () { K.f = { chip: 'Semua Motor' }; $('#q').value = ''; ['tahun', 'harga', 'pajak', 'status'].forEach(function (k) { $('#s-' + k).value = ''; }); gambarKatalog(); };
Aksi.chip = function (t) { K.f.chip = t.textContent; gambarKatalog(); };
Aksi.fokusCari = function () { $('#katalog').scrollIntoView(); setTimeout(function () { $('#q').focus({ preventScroll: true }); }, 350); };
function terapkanKatalog(d) {
  K.unit = d.unit; K.s = d.setelan; K.siap = true; pasangKontak(); var th = {}; K.unit.forEach(function (u) { th[u.tahun] = 1; }); var s = $('#s-tahun'), v = s.value; s.innerHTML = '<option value="">Semua Tahun</option>' + Object.keys(th).sort().reverse().map(function (t) { return '<option>' + t + '</option>'; }).join(''); s.value = v; gambarKatalog(); Panggung.isi(); simpanLokal.set('sm_katalog' + (DEMO ? '_demo' : ''), d);
}
function muatKatalog() { return Q('katalog.publik').then(function (d) { if (!K.siap || hashData(d) !== K.h) { K.h = hashData(d); terapkanKatalog(d); } }).catch(function (e) { if (!K.siap) $('#grid').innerHTML = '<div class="kosong">' + esc(e.message) + '<br><button class="tb k" style="margin-top:12px" data-aksi="muatUlangKatalog">Coba lagi</button></div>'; }); }
Aksi.muatUlangKatalog = function () { tulangKatalog(); muatKatalog(); };
function tulangKatalog() { $('#grid').innerHTML = Array(8).join('.').split('.').map(function () { return '<div class="kartu"><div class="foto tul"></div><div class="tul"></div><div class="tul" style="width:60%"></div><div class="tul" style="height:40px"></div></div>'; }).join(''); }
function unitById(id) { return K.unit.filter(function (u) { return u.id === id; })[0]; }

/* ---------- panggung video ---------- */
var Panggung = {
  a: [], i: 0, jalan: false, jeda: false, tampak: true, hemat: matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection && navigator.connection.saveData),
  isi: function () { var u = K.unit.filter(function (x) { return x.unggulan && x.status !== 'TERJUAL'; }).slice(0, 5); if (!u.length) u = K.unit.filter(function (x) { return x.status === 'TERSEDIA'; }).slice(0, 4); if (!u.length) return; var lama = this.a[this.i]; this.a = u; var i = lama ? u.findIndex(function (x) { return x.id === lama.id; }) : 0; $('#hd').innerHTML = u.map(function (x, j) { return '<button role="tab" data-aksi="slide" data-i="' + j + '" aria-label="' + esc(x.nama) + '"><i></i></button>'; }).join(''); this.ke(Math.max(0, i), !this.jalan); },
  ke: function (i, awal) {
    var u = this.a[i], f = $('#film'), p = $('#poster'), self = this; if (!u) return; this.i = i; this.jalan = true; clearTimeout(this.t);
    $('#hn').textContent = u.nama; $('#hm').textContent = 'Tahun ' + u.tahun + ' • KM ' + ribu(u.km) + ' • Pajak ' + u.pajak + ' • ' + u.surat; $('#hp').textContent = rp(u.harga); $('#hs').textContent = u.status; $('#hs').className = 'kaca ' + (u.status === 'BOOKED' ? 'kuning' : 'hijau'); $$('#hd button').forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); b.style.setProperty('--p', 0); });
    var ps = u.video && /^video\/.*\.mp4$/.test(u.video) ? u.video.replace('.mp4', '.webp') : u.foto[0] || 'img/nmax-merah.webp'; f.classList.remove('on'); p.classList.add('on'); if (p.getAttribute('src') !== ps) p.src = ps; p.alt = u.nama; p.classList.toggle('gerak', !u.video && !this.hemat);
    if (!u.video || (this.hemat && !this.paksa)) { this.mulai = Date.now(); this.dur = 7000; if (this.hemat) { this.tombol(true); return; } this.t = setTimeout(function () { self.lanjut(); }, 7000); this.maju(); return; }
    f.src = u.video; f.load(); if (!this.jeda && this.tampak) this.putar();
  },
  putar: function () { var f = $('#film'), self = this, p = f.play(); if (p) p.then(function () { f.classList.add('on'); self.tombol(false); self.maju(); }).catch(function () { self.tombol(true); }); },
  maju: function () { var self = this; cancelAnimationFrame(this.r); (function g() { var f = $('#film'), u = self.a[self.i], p = u && u.video && f.duration ? f.currentTime / f.duration : (Date.now() - self.mulai) / self.dur, b = $('#hd .on'); if (b) b.style.setProperty('--p', Math.min(1, p || 0)); if (!self.jeda && self.tampak) self.r = requestAnimationFrame(g); })(); },
  lanjut: function () { if (this.a.length > 1) this.ke((this.i + 1) % this.a.length); else { var f = $('#film'); f.currentTime = 0; this.putar(); } },
  tombol: function (diam) { $('#hj use').setAttribute('href', diam ? '#i-play_arrow' : '#i-pause'); $('#hj').setAttribute('aria-label', diam ? 'Putar video' : 'Jeda video'); },
  siap: function () {
    var self = this, f = $('#film'); f.addEventListener('ended', function () { self.lanjut(); }); f.addEventListener('error', function () { if (f.getAttribute('src')) f.classList.remove('on'); });
    $('#hj').onclick = function () { var u = self.a[self.i]; if (f.paused) { self.jeda = false; self.paksa = true; if (!f.getAttribute('src') && u) self.ke(self.i); else self.putar(); } else { self.jeda = true; f.pause(); self.tombol(true); } };
    var buka = function () { var u = self.a[self.i]; if (u) bukaDetail(u.id); }; $('#hb').onclick = buka; $('#hb').onkeydown = function (e) { if (e.key === 'Enter') buka(); };
    var cek = function (ya) { if (ya === self.tampak) return; self.tampak = ya; if (!ya) { f.pause(); clearTimeout(self.t); } else if (!self.jeda && self.a.length) { if (self.a[self.i].video && !self.hemat) self.putar(); else if (!self.hemat) self.ke(self.i); } };
    if (window.IntersectionObserver) new IntersectionObserver(function (x) { self.lihat = x[0].isIntersecting; cek(self.lihat && !document.hidden); }, { threshold: .2 }).observe($('#panggung')); document.addEventListener('visibilitychange', function () { cek(self.lihat !== false && !document.hidden); });
    var x0; $('#panggung').addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true }); $('#panggung').addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - x0, n = self.a.length; if (Math.abs(d) > 50 && n > 1) { self.jeda = false; self.ke((self.i + (d < 0 ? 1 : n - 1)) % n); } }, { passive: true });
  }
};
Aksi.slide = function (t) { Panggung.jeda = false; Panggung.ke(+t.getAttribute('data-i')); };
Aksi.detailUnggulan = function () { var u = Panggung.a[Panggung.i]; if (u) bukaDetail(u.id); };
Aksi.bookingUnggulan = function () { var u = Panggung.a[Panggung.i]; bukaBooking(u && u.status === 'TERSEDIA' ? u.id : ''); };

/* ---------- detail unit ---------- */
function bukaDetail(id) {
  var u = unitById(id); if (!u) { roti('Unit ini sudah tidak ada di katalog.', true); return; }
  var baris = [['Merek', u.merek], ['Kategori', u.kategori], ['Tahun', u.tahun], ['Kilometer', ribu(u.km) + ' km'], ['Warna', u.warna], ['Mesin', u.cc ? u.cc + ' cc' : ''], ['Pajak', u.pajak + (u.pajak_sampai ? (u.pajak === 'Hidup' ? ' s.d. ' : ' sejak ') + tglLengkap(u.pajak_sampai) : '')], ['Surat', u.surat]].filter(function (r) { return r[1]; }), media = u.foto.map(function (f) { return { f: f }; }); if (u.video) media.splice(1, 0, { v: u.video }); var link = location.href.split('#')[0] + '#/unit/' + u.id;
  var besar = function (m) { return !m ? gambar('') : m.v ? '<video src="' + esc(m.v) + '" autoplay muted loop playsinline controls style="width:100%;height:100%;object-fit:cover"></video>' : gambar(m.f, u.nama, { besar: 1, segera: 1 }); };
  Dlg.buka({ judul: u.nama, sub: 'Kode ' + u.kode, besar: 1, kelas: 'detail', isi: '<div class="dt2"><div><div class="foto" id="d-foto" style="flex:none"><span class="lc ' + u.status + '">' + u.status + '</span><div id="d-m" style="height:100%">' + besar(media[0]) + '</div></div>' + (media.length > 1 ? '<div class="gal" style="flex:none">' + media.map(function (m, i) { return '<button data-i="' + i + '" class="' + (i ? '' : 'on') + '" aria-label="Media ' + (i + 1) + '">' + (m.v ? '<img src="' + esc(m.v.replace('.mp4', '.webp')) + '" alt="" data-foto><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0006">' + ikon('play_arrow') + '</span>' : gambar(m.f, '')) + '</button>'; }).join('') + '</div>' : '') +
    '</div><div><div class="baris antara lipat"><span class="harga angka" style="font-size:26px;line-height:32px">' + rp(u.harga) + '</span><span class="cap">100% CASH ONLY</span></div><div class="spek">' + baris.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + (u.mesin ? '<div><span>Kondisi mesin</span><b>' + esc(u.mesin) + '</b></div>' : '') + (u.bodi ? '<div><span>Kondisi bodi</span><b>' + esc(u.bodi) + '</b></div>' : '') + '</div>' + (u.deskripsi ? '<p class="redup">' + esc(u.deskripsi) + '</p>' : '') + (u.status === 'BOOKED' ? '<div class="info awas">' + ikon('lock') + 'Unit ini sedang dibooking pembeli lain. Tanyakan ke kami bila ingin masuk daftar tunggu.</div>' : '') + '</div></div>',
    kaki: (u.status === 'TERSEDIA' ? '<button class="tb utama" data-aksi="bukaBooking" data-id="' + esc(u.id) + '">Booking Fee ' + rp(K.s.booking_fee) + '</button>' : '') + (u.status === 'TERJUAL' ? '<button class="tb" data-aksi="serupa" data-k="' + esc(u.kategori) + '">Lihat motor serupa</button>' : '<a class="tb wa" target="_blank" rel="noopener" href="' + esc(waUrl('Halo Sultan Motor, saya tertarik dengan ' + u.nama + ' ' + u.tahun + ' (' + u.kode + ') harga ' + rp(u.harga) + '. Apakah masih ada?\n' + link)) + '">' + ikon('chat') + 'Tanya via WhatsApp</a>') + '<button class="tb" style="flex:none" data-aksi="bagikan" data-u="' + esc(link) + '" data-j="' + esc(u.nama + ' ' + u.tahun + ' — ' + rp(u.harga)) + '" aria-label="Bagikan">' + ikon('link') + '</button>',
    siap: function (d) { $$('.gal button', d).forEach(function (b) { b.onclick = function () { $$('.gal .on', d).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); $('#d-m', d).innerHTML = besar(media[+b.getAttribute('data-i')]); }; }); }, tutup: function () { if (/^#\/unit\//.test(location.hash)) history.replaceState(null, '', '#/katalog'); } });
}
function tglLengkap(s) { var m = String(s).match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? +m[3] + ' ' + BLN[m[2] - 1] + ' ' + m[1] : s; }
Aksi.detail = function (t) { bukaDetail(t.getAttribute('data-id')); };
Aksi.serupa = function (t) { Dlg.tutup(); K.f = { chip: t.getAttribute('data-k'), status: 'TERSEDIA' }; $('#s-status').value = 'TERSEDIA'; gambarKatalog(); $('#katalog').scrollIntoView(); };
Aksi.bagikan = function (t) { var u = t.getAttribute('data-u'), j = t.getAttribute('data-j'); if (navigator.share) navigator.share({ title: j, text: j, url: u }).catch(function () { }); else salin(u, 'Tautan unit disalin'); };
function salin(x, m) { var ok = function () { roti(m || 'Disalin'); }; if (navigator.clipboard) navigator.clipboard.writeText(x).then(ok, function () { prompt('Salin teks ini:', x); }); else prompt('Salin teks ini:', x); }

/* ---------- booking fee & tukar tambah ---------- */
var ORANG = [{ k: 'nama', l: 'Nama lengkap', p: 'Contoh: Hendra Wijaya', x: ' autocomplete="name"', w: 1 }, { k: 'hp', l: 'No. WhatsApp', t: 'tel', p: '0812xxxxxxxx', x: ' autocomplete="tel"', w: 1 }], JEBAK = { html: '<input name="situs" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px">' };
function ringkas(judul, kode, baris, pesan, luring) {
  Dlg.buka({ judul: judul, isi: (luring ? '<div class="info awas">' + ikon('warning') + '<div>Server sedang tidak terjangkau, jadi data belum tersimpan. Kirim lewat WhatsApp supaya tetap kami proses.</div></div>' : '<div class="info baik">' + ikon('check_circle') + '<div>Data Anda sudah tercatat dengan kode <b class="mono">' + esc(kode) + '</b>. Kirim ringkasan ini ke WhatsApp agar lebih cepat diproses.</div></div>') + '<div class="spek" style="grid-template-columns:1fr">' + baris.filter(function (r) { return r[1]; }).map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>', kaki: '<button class="tb" data-aksi="tutup">Selesai</button><a class="tb utama wa" target="_blank" rel="noopener" href="' + esc(waUrl(pesan)) + '">' + ikon('chat') + 'Kirim ke WhatsApp</a>' });
}
function bukaBooking(id) {
  var ada = K.unit.filter(function (u) { return u.status === 'TERSEDIA'; }), fee = Number(K.s.booking_fee) || 500000; if (!ada.length) { roti('Belum ada unit yang bisa dibooking.', true); return; }
  Dlg.buka({ judul: 'Booking Fee Aman', sub: 'Tanda jadi ' + rp(fee) + '. Pelunasan 100% cash di showroom.', isi: '<form id="fbk" class="kolom" style="gap:12px" novalidate>' + formulir(ORANG.concat([{ k: 'unit_id', l: 'Unit pilihan', t: 'pilih', w: 1, kosong: id ? null : 'Pilih unit', o: ada.map(function (u) { return [u.id, u.nama + ' ' + u.tahun + ' — ' + rp(u.harga)]; }) }, { k: 'nominal', l: 'Nominal tanda jadi (Rp)', t: 'uang', w: 1, h: 'Minimal ' + rp(fee) }, { k: 'catatan', l: 'Catatan', t: 'area', b: 2, w: 1, r: 0, p: 'Contoh: mau cek unit hari Sabtu sore' }, JEBAK]), Object.assign({ nominal: fee, unit_id: id || '' }, simpanLokal.get('sm_saya'))) + '</form>' + (K.s.ketentuan_booking ? '<p class="kecil redup">' + esc(K.s.ketentuan_booking) + '</p>' : '<p class="kecil redup">Unit disimpan setelah admin mengonfirmasi. Tanyakan ketentuan pembatalan sebelum membayar tanda jadi.</p>'), kaki: '<button class="tb utama" type="submit" form="fbk">Lanjutkan Booking</button>',
    siap: function (d) { var f = $('#fbk', d); f.onsubmit = function (e) { e.preventDefault(); kirimForm(f, function (v) {
      v.sumber = SUMBER; simpanLokal.set('sm_saya', { nama: v.nama, hp: v.hp }); var u = unitById(v.unit_id) || {}, tampil = function (r, luring) { var h = r.harga || u.harga, unit = r.unit || u.nama + ' ' + u.tahun; ringkas('Booking tercatat', r.kode, [['Nama', r.nama || v.nama], ['No. WhatsApp', r.hp || v.hp], ['Unit', unit], ['Harga cash', rp(h)], ['Tanda jadi', rp(r.nominal || v.nominal)], ['Sisa pelunasan cash', rp(h - (r.nominal || v.nominal))], ['Catatan', v.catatan]], '*BOOKING UNIT — SULTAN MOTOR*\n' + (r.kode ? 'Kode: ' + r.kode + '\n' : '') + 'Nama: ' + (r.nama || v.nama) + '\nNo. HP: ' + (r.hp || v.hp) + '\nUnit: ' + unit + '\nHarga cash: ' + rp(h) + '\nTanda jadi: ' + rp(r.nominal || v.nominal) + (v.catatan ? '\nCatatan: ' + v.catatan : '') + '\n\nMohon konfirmasi booking saya. Terima kasih.', luring); };
      return T('booking.buat', v).then(function (r) { tampil(r); muatKatalog(); }, function (er) { if (er.code !== 'JARINGAN' || !v.nama || !v.hp || !u.id) throw er; tampil({}, true); });
    }); }; } });
}
Aksi.bukaBooking = function (t) { bukaBooking(t.getAttribute('data-id')); };
function bukaTukar(id) {
  var ada = K.unit.filter(function (u) { return u.status === 'TERSEDIA'; });
  Dlg.buka({ judul: 'Ajukan Tukar Tambah', sub: 'Isi data motor lama Anda untuk taksiran cepat.', isi: '<form id="ftt" class="kolom" style="gap:12px" novalidate>' + formulir(ORANG.concat([{ k: 'merek', l: 'Merek motor lama', t: 'pilih', kosong: 'Pilih merek', o: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'Lainnya'] }, { k: 'tipe', l: 'Tipe', p: 'Contoh: Vario 125' }, { k: 'tahun', l: 'Tahun', t: 'angka', p: '2018', x: ' maxlength="4"' }, { k: 'kondisi', l: 'Kondisi', t: 'pilih', o: ['Mulus Terawat', 'Normal Harian', 'Perlu Perbaikan'], v: 'Normal Harian' }, { k: 'surat', l: 'Kelengkapan surat', t: 'pilih', w: 1, o: ['STNK + BPKB, pajak hidup', 'STNK + BPKB, pajak mati', 'STNK saja', 'BPKB saja'] }, { k: 'estimasi', l: 'Harga yang Anda harapkan (Rp)', t: 'uang', r: 0, w: 1, p: '12.000.000' }, { k: 'unit_id', l: 'Motor yang diincar', t: 'pilih', w: 1, kosong: 'Belum tahu', o: ada.map(function (u) { return [u.id, u.nama + ' ' + u.tahun + ' — ' + rp(u.harga)]; }) }, { k: 'catatan', l: 'Catatan', t: 'area', b: 2, w: 1, r: 0 }, JEBAK]), Object.assign({ unit_id: id || '' }, simpanLokal.get('sm_saya'))) + '</form>', kaki: '<button class="tb utama" type="submit" form="ftt">Kirim Pengajuan</button>',
    siap: function (d) { var f = $('#ftt', d); f.onsubmit = function (e) { e.preventDefault(); kirimForm(f, function (v) {
      v.sumber = SUMBER; simpanLokal.set('sm_saya', { nama: v.nama, hp: v.hp }); var u = unitById(v.unit_id), tampil = function (r, luring) { var m = r.motor || v.merek + ' ' + v.tipe + ' ' + v.tahun, mn = r.unit_minat || (u ? u.nama + ' ' + u.tahun : ''); ringkas('Pengajuan tercatat', r.kode, [['Nama', v.nama], ['No. WhatsApp', r.hp || v.hp], ['Motor lama', m], ['Kondisi', v.kondisi], ['Surat', v.surat], ['Harga harapan', v.estimasi ? rp(v.estimasi) : ''], ['Motor yang diincar', mn]], '*TUKAR TAMBAH — SULTAN MOTOR*\n' + (r.kode ? 'Kode: ' + r.kode + '\n' : '') + 'Nama: ' + v.nama + '\nNo. HP: ' + (r.hp || v.hp) + '\nMotor lama: ' + m + '\nKondisi: ' + v.kondisi + '\nSurat: ' + v.surat + (v.estimasi ? '\nHarga harapan: ' + rp(v.estimasi) : '') + (mn ? '\nIncaran: ' + mn : '') + (v.catatan ? '\nCatatan: ' + v.catatan : '') + '\n\nMohon taksirannya. Foto motor saya kirim menyusul.', luring); };
      return T('tukar.buat', v).then(function (r) { tampil(r); }, function (er) { if (er.code !== 'JARINGAN' || !v.nama || !v.hp || !v.tipe) throw er; tampil({}, true); });
    }); }; } });
}
Aksi.bukaTukar = function () { bukaTukar(); };

/* ---------- verifikasi dokumen (dibuka dari QR) ---------- */
function verifikasi(kode) {
  Dlg.buka({ judul: 'Periksa keaslian dokumen', isi: '<div class="tul" style="height:120px"></div>', tutup: function () { if (/^#\/verifikasi/.test(location.hash)) history.replaceState(null, '', '#/beranda'); } });
  Q('dok.verifikasi', { kode: kode }, { paksa: true }).then(function (d) { var b = $('#dlg .badan'); if (!b) return; b.innerHTML = !d.ada ? '<div class="info awas">' + ikon('warning') + '<div><b>Dokumen tidak ditemukan.</b> Kode ini tidak terdaftar di Sultan Motor.</div></div>' : '<div class="info ' + (d.sah ? 'baik' : 'awas') + '">' + ikon(d.sah ? 'verified_user' : 'warning') + '<div><b>' + (d.sah ? 'Dokumen asli dan berlaku.' : 'Dokumen ini sudah ditarik dan tidak berlaku.') + '</b></div></div><div class="spek">' + [['Jenis', d.jenis], ['Nomor', d.nomor], ['Terbit', tgl(d.terbit, 1)], ['Pembeli', d.pembeli], ['Unit', d.unit], ['Penanda tangan', d.penandatangan]].map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div><p class="kecil redup">Cocokkan nomor dan unit di atas dengan dokumen yang Anda pegang. Nama disamarkan untuk menjaga privasi.</p>'; }).catch(function (e) { var b = $('#dlg .badan'); if (b) b.innerHTML = '<div class="info awas">' + ikon('warning') + esc(e.message) + '</div>'; });
}

/* ---------- router ---------- */
var BAG = ['beranda', 'katalog', 'tukar-tambah', 'booking', 'sosmed', 'lokasi'];
function modePublik(ya) { $('#publik').hidden = !ya; $('#admin').hidden = ya; document.body.classList.toggle('admin', !ya); if (!ya && Panggung.a.length) $('#film').pause(); }
function muatAdmin() { return muatSkrip('js/admin.js'); }
function rute() {
  var h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'), a = h[0] || 'beranda';
  if (a === 'masuk' || a === 'admin') { if (Dlg.o) Dlg.tutup(); return muatAdmin().then(function () { modePublik(false); if (a === 'masuk' && Sesi.aku) { location.replace('#/admin/progres'); return; } if (a === 'admin' && !Sesi.aku) { location.replace('#/masuk'); return; } if (a === 'masuk') Admin.masuk(); else Admin.tampil(h[1] || 'progres', h[2]); }).catch(function (e) { roti('Halaman admin gagal dimuat. Periksa internet Anda.', true); }); }
  var dari = !$('#admin').hidden; modePublik(true); if (dari) { muatKatalog(); if (!Panggung.jeda && Panggung.a.length) Panggung.ke(Panggung.i); }
  if (a === 'unit' && h[1]) { var id = decodeURIComponent(h[1]); if (K.siap) bukaDetail(id); else muatKatalog().then(function () { bukaDetail(id); }); return; } if (a === 'verifikasi') { verifikasi(h[1] || ''); return; }
  if (BAG.indexOf(a) < 0) a = 'beranda'; if (rute.sudah || a !== 'beranda') { if (a === 'beranda') scrollTo({ top: 0 }); else $('#' + a).scrollIntoView(); } rute.sudah = true;
}
addEventListener('hashchange', rute);
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash && a.closest('#publik')) { e.preventDefault(); rute(); } });
['mouseover', 'touchstart', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { var a = e.target.closest && e.target.closest('a[href="#/masuk"]'); if (a) { muatAdmin(); API.hangatkan(); } }, { passive: true }); });
if (window.IntersectionObserver) { var io = new IntersectionObserver(function (x) { x.forEach(function (r) { if (r.isIntersecting) { $$('.nav a,.bawah.pub a').forEach(function (a) { var h = a.getAttribute('href').slice(2), id = r.target.id; a.classList.toggle('on', h === id); }); } }); }, { rootMargin: '-40% 0px -55% 0px' }); BAG.forEach(function (b) { var s = $('#' + b); if (s && b !== 'booking') io.observe(s); }); }

/* ---------- mulai ---------- */
$('#pita-demo').hidden = !DEMO;
$('#chip').innerHTML = ['Semua Motor', 'Matic', 'Sport', 'Bebek', 'Yamaha', 'Honda', 'Kawasaki'].map(function (c) { return '<button class="ch" data-aksi="chip">' + c + '</button>'; }).join('');
$('#q').addEventListener('input', debounce(function () { K.f.q = $('#q').value; gambarKatalog(); }, 80));
['tahun', 'harga', 'pajak', 'status'].forEach(function (k) { $('#s-' + k).addEventListener('change', function () { K.f[k] = this.value; gambarKatalog(); }); });
Panggung.siap(); (function () { var c = simpanLokal.get('sm_katalog' + (DEMO ? '_demo' : '')); if (c && c.unit) { K.h = hashData(c); terapkanKatalog(c); } else tulangKatalog(); })();
if (Sesi.pulih()) muatAdmin(); rute(); muatKatalog(); Data.ketikaBerubah = function (a) { if (a === 'katalog.publik') { var d = Data.lihat(a, {}); if (d) { K.h = hashData(d); terapkanKatalog(d); } } if (window.Admin) Admin.segarkanDiam(a); };
var tawaran; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tawaran = e; $('#pasang').hidden = false; }); $('#pasang').onclick = function () { if (tawaran) { tawaran.prompt(); tawaran = null; this.hidden = true; } };
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', function () { try { navigator.serviceWorker.register('sw.js').then(function (r) { r.addEventListener('updatefound', function () { var w = r.installing; w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) roti('Versi baru tersedia.', false, ['Muat ulang', function () { location.reload(); }]); }); }); }).catch(function () { }); } catch (e) { } });
addEventListener('offline', function () { roti('Anda sedang offline. Data terakhir tetap bisa dilihat.', true); });
