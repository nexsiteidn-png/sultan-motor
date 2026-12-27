/* ============================================================================
   LOGIKA BISNIS SULTAN MOTOR
   Berkas ini dipakai di dua tempat dan isinya harus sama persis:
     - backend/Logika.gs      (server Google Apps Script)
     - frontend/js/logika.js  (mode demo di browser)
   Tidak ada panggilan Google atau browser di sini. Semua lewat SM.env.
   ============================================================================ */
var SM = (typeof SM === 'undefined' || !SM) ? {} : SM;
SM.VERSI = '1.1.0';
SM.env = SM.env || null;

/* ---------- Skema tabel (tab Google Sheets) ---------- */
SM.SKEMA = {
  UNIT: ['id', 'kode', 'nama', 'merek', 'tipe', 'kategori', 'tahun', 'km', 'warna', 'cc', 'pajak', 'pajak_sampai', 'surat', 'mesin', 'bodi', 'harga', 'harga_modal', 'status', 'foto', 'video', 'deskripsi', 'unggulan', 'nopol', 'no_rangka', 'no_mesin', 'tgl_masuk', 'tgl_terjual', 'dibuat', 'diubah'],
  BOOKING: ['id', 'kode', 'unit_id', 'unit_nama', 'nama', 'hp', 'nominal', 'catatan', 'sumber', 'status', 'dibuat', 'diubah', 'oleh'],
  TUKAR: ['id', 'kode', 'nama', 'hp', 'merek', 'tipe', 'tahun', 'kondisi', 'surat', 'estimasi', 'tawaran', 'unit_minat', 'catatan', 'sumber', 'status', 'dibuat', 'diubah', 'oleh'],
  PENJUALAN: ['id', 'kode', 'unit_id', 'unit_nama', 'merek', 'kategori', 'pembeli', 'hp', 'alamat', 'harga_jual', 'harga_modal', 'booking_nominal', 'tukar_ket', 'tukar_nilai', 'sumber', 'hari_laku', 'tgl', 'catatan', 'oleh', 'dibuat'],
  KONTAK: ['id', 'nama', 'hp', 'email', 'segmen', 'sumber', 'minat', 'tag', 'status_wa', 'optout', 'catatan', 'followup_tgl', 'followup_ket', 'terakhir', 'dibuat', 'diubah'],
  INTERAKSI: ['id', 'kontak_id', 'kanal', 'ringkasan', 'oleh', 'waktu'],
  TUGAS: ['id', 'judul', 'untuk', 'tenggat', 'status', 'catatan', 'oleh', 'dibuat', 'selesai'],
  ANTREAN: ['id', 'kanal', 'tujuan', 'nama', 'subjek', 'pesan', 'event', 'ref', 'blast_id', 'status', 'percobaan', 'respon', 'dibuat', 'dikirim'],
  BLAST: ['id', 'judul', 'pesan', 'sasaran', 'total', 'status', 'oleh', 'dibuat'],
  TEMPLATE_DOK: ['id', 'kode', 'nama', 'engine', 'file_id', 'isi', 'bidang', 'aktif', 'diubah'],
  DOKUMEN: ['id', 'template_id', 'kode_jenis', 'nama_jenis', 'nomor', 'status', 'judul', 'ref_jenis', 'ref_id', 'data', 'isi', 'penandatangan', 'kode_verifikasi', 'hash', 'url_pdf', 'alasan', 'oleh', 'dibuat', 'terbit'],
  PENGGUNA: ['id', 'username', 'nama', 'peran', 'aktif', 'dibuat', 'terakhir_masuk'],
  AKTIVITAS: ['id', 'waktu', 'oleh', 'jenis', 'ringkasan'],
  PENGATURAN: ['id', 'nilai', 'diubah']
};
SM.ANGKA = { tahun: 1, km: 1, cc: 1, harga: 1, harga_modal: 1, harga_jual: 1, nominal: 1, estimasi: 1, tawaran: 1, booking_nominal: 1, tukar_nilai: 1, hari_laku: 1, total: 1, percobaan: 1 };

/* ---------- Pilihan baku ---------- */
SM.KATEGORI = ['Matic', 'Sport', 'Bebek'];
SM.MEREK = ['Yamaha', 'Honda', 'Kawasaki', 'Suzuki', 'Lainnya'];
SM.STATUS_UNIT = ['TERSEDIA', 'BOOKED', 'TERJUAL'];
SM.STATUS_BOOKING = ['Baru', 'Dikonfirmasi', 'Selesai', 'Batal'];
SM.STATUS_TUKAR = ['Baru', 'Ditinjau', 'Ditawar', 'Deal', 'Batal'];
SM.SUMBER = ['WhatsApp', 'Instagram', 'Facebook', 'Datang langsung', 'Website'];
SM.SURAT = ['STNK + BPKB', 'STNK saja', 'BPKB saja'];
SM.KONDISI = ['Mulus Terawat', 'Normal Harian', 'Perlu Perbaikan'];

/* ---------- Pengaturan bawaan (bukan rahasia) ---------- */
SM.SETELAN = {
  nama: 'SULTAN MOTOR',
  subtitle: 'Showroom Motor Second • Rambipuji, Jember',
  alamat: 'Jl. Argopuro No.104, Krajan Lor, Rambigundam, Kec. Rambipuji, Kabupaten Jember, Jawa Timur 68152',
  wa: '6281234567890',
  instagram: 'sultanmotor.jember',
  facebook: 'sultanmotor.rambipuji',
  maps_url: '',
  maps_titik: '',
  maps_embed: '',
  shopee: '',
  tokopedia: '',
  jam_buka: '',
  booking_fee: '500000',
  target_bulanan: '18',
  ketentuan_booking: '',
  lama_garansi: '',
  ketentuan_garansi: '',
  kontak_contoh: 'YA',
  notif_wa: 'TIDAK',
  notif_email: 'TIDAK',
  wa_admin: '',
  email_admin: '',
  notif_matriks: '',
  blast_jeda: '5-10',
  blast_batch: '20',
  batas_mengendap: '45'
};
SM.SETELAN_PUBLIK = ['nama', 'subtitle', 'alamat', 'wa', 'instagram', 'facebook', 'maps_url', 'maps_titik', 'maps_embed', 'shopee', 'tokopedia', 'jam_buka', 'booking_fee', 'ketentuan_booking', 'lama_garansi', 'kontak_contoh'];

/* ---------- Kejadian notifikasi ---------- */
SM.EVENTS = {
  BOOKING_MASUK: { label: 'Booking diterima (ke pembeli)', wa: true, email: false, pesan: 'Halo {nama}, booking Anda untuk *{unit}* sudah kami terima dengan kode *{kode}*. Admin kami segera menghubungi Anda untuk konfirmasi tanda jadi {nominal}.\n— {showroom}' },
  BOOKING_ADMIN: { label: 'Booking baru (ke admin)', wa: true, email: true, admin: true, pesan: 'Booking baru *{kode}*\nNama: {nama}\nHP: {hp}\nUnit: {unit}\nSegera konfirmasi di halaman admin.' },
  BOOKING_KONFIRMASI: { label: 'Booking dikonfirmasi (ke pembeli)', wa: true, email: false, pesan: 'Halo {nama}, booking *{unit}* (kode {kode}) sudah *dikonfirmasi*. Unit kami simpan untuk Anda. Silakan datang ke showroom untuk cek fisik dan pelunasan cash.\n— {showroom}' },
  TUKAR_MASUK: { label: 'Tukar tambah diterima (ke pembeli)', wa: true, email: false, pesan: 'Halo {nama}, pengajuan tukar tambah *{unit}* sudah kami terima (kode {kode}). Kami tinjau dan kabari taksirannya.\n— {showroom}' },
  TUKAR_ADMIN: { label: 'Tukar tambah baru (ke admin)', wa: true, email: true, admin: true, pesan: 'Tukar tambah baru *{kode}*\nNama: {nama}\nHP: {hp}\nMotor lama: {unit}' },
  TUKAR_TAWARAN: { label: 'Tawaran tukar tambah (ke pembeli)', wa: true, email: false, pesan: 'Halo {nama}, taksiran kami untuk *{unit}* adalah *{nominal}*. Harga akhir ditentukan setelah cek fisik di showroom.\n— {showroom}' },
  TERJUAL: { label: 'Ucapan terima kasih (ke pembeli)', wa: true, email: false, pesan: 'Terima kasih {nama} sudah membeli *{unit}* di {showroom}. Semoga awet dan berkah. Simpan nomor ini bila perlu bantuan.' }
};

/* ---------- Template dokumen bawaan ---------- */
SM.TEMPLATE_BAWAAN = [
  { id: 'TPL-TTB', kode: 'TTB', nama: 'Tanda Terima Booking Fee', ref: 'booking', isi: '# TANDA TERIMA BOOKING FEE\nNomor: {{NOMOR}}\n\nSudah terima dari:\n| Nama | {{NAMA_PEMBELI}}\n| No. HP | {{HP_PEMBELI}}\n| Uang sejumlah | **{{NOMINAL|rupiah}}**\n| Terbilang | {{NOMINAL|terbilang}}\n| Untuk | Tanda jadi pemesanan unit {{UNIT}}\n| Harga cash unit | {{HARGA|rupiah}}\n\n?{{KETENTUAN_BOOKING}}\nPembayaran di {{SHOWROOM}} 100% CASH. Tidak menerima kredit atau cicilan.\n\n@ttd' },
  { id: 'TPL-KWT', kode: 'KWT', nama: 'Kwitansi Penjualan', ref: 'jual', isi: '# KWITANSI PENJUALAN\nNomor: {{NOMOR}}\n\nSudah terima dari:\n| Nama pembeli | {{NAMA_PEMBELI}}\n| Alamat | {{ALAMAT_PEMBELI}}\n| Unit | {{UNIT}}\n| Harga jual | {{HARGA|rupiah}}\n| Potongan booking fee | {{BOOKING|rupiah}}\n| Nilai tukar tambah | {{TUKAR|rupiah}}\n| Dibayar cash saat ini | **{{DIBAYAR|rupiah}}**\n| Terbilang | {{DIBAYAR|terbilang}}\n\nStatus pembayaran: **LUNAS (CASH)**.\n\n@ttd' },
  { id: 'TPL-BAST', kode: 'BAST', nama: 'Berita Acara Serah Terima Unit', ref: 'jual', isi: '# BERITA ACARA SERAH TERIMA UNIT\nNomor: {{NOMOR}}\n\nPada tanggal {{TANGGAL}} telah diserahkan satu unit sepeda motor dari {{SHOWROOM}} kepada:\n| Nama | {{NAMA_PEMBELI}}\n| No. HP | {{HP_PEMBELI}}\n| Alamat | {{ALAMAT_PEMBELI}}\n\nDengan rincian unit:\n| Unit | {{UNIT}}\n| Nomor polisi | {{NOPOL}}\n| Nomor rangka | {{NO_RANGKA}}\n| Nomor mesin | {{NO_MESIN}}\n| Kilometer | {{KM|ribuan}} km\n| Kelengkapan surat | {{SURAT}}\n| Kelengkapan lain | {{KELENGKAPAN}}\n\nPembeli sudah memeriksa kondisi fisik, mesin, dan surat-surat unit, lalu menerimanya dalam keadaan baik.\n\n@ttd2' },
  { id: 'TPL-GRS', kode: 'GRS', nama: 'Surat Garansi', ref: 'jual', isi: '# SURAT GARANSI\nNomor: {{NOMOR}}\n\n{{SHOWROOM}} memberikan garansi untuk unit berikut:\n| Pemilik | {{NAMA_PEMBELI}}\n| Unit | {{UNIT}}\n| Nomor rangka | {{NO_RANGKA}}\n| Tanggal beli | {{TANGGAL}}\n| Lama garansi | {{LAMA_GARANSI}}\n\n**Ketentuan garansi**\n{{KETENTUAN_GARANSI}}\n\n@ttd' }
];
SM.BIDANG_SISTEM = ['NOMOR', 'TANGGAL', 'SHOWROOM', 'ALAMAT_SHOWROOM', 'QR', 'KODE_VERIFIKASI', 'URL_VERIFIKASI', 'NAMA_PEJABAT'];

/* ============================================================ ALAT BANTU */
SM.galat = function (code, message, fields) { var e = new Error(message); e.code = code; e.fields = fields || null; return e; };
SM.rp = function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '-' : '') + 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
SM.ribuan = function (n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
SM.hp08 = function (v) { var s = String(v == null ? '' : v).replace(/\D/g, ''); if (!s) return ''; if (s.indexOf('62') === 0) s = '0' + s.slice(2); if (s.charAt(0) === '8') s = '0' + s; return s; };
SM.hp62 = function (v) { var s = SM.hp08(v); return s ? '62' + s.slice(1) : ''; };
SM.hpValid = function (v) { return /^08\d{8,11}$/.test(SM.hp08(v)); };
SM.hpDemo = function (v) { return SM.hp08(v).indexOf('081200000') === 0; };      // nomor contoh, tidak pernah dikirimi pesan
SM.BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
SM.tglPanjang = function (s) { s = String(s || ''); var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? (+m[3]) + ' ' + SM.BULAN[+m[2] - 1] + ' ' + m[1] : s; };
SM.hariKe = function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : NaN; };
SM.dariHari = function (n) { return new Date(n * 864e5).toISOString().slice(0, 10); };
SM.selisihHari = function (a, b) { return SM.hariKe(b) - SM.hariKe(a); };
SM.terbilang = function (n) {
  n = Math.floor(Math.abs(Number(n) || 0)); var s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  var f = function (x) {
    if (x < 12) return s[x]; if (x < 20) return f(x - 10) + ' belas'; if (x < 100) return f(Math.floor(x / 10)) + ' puluh ' + f(x % 10);
    if (x < 200) return 'seratus ' + f(x - 100); if (x < 1000) return f(Math.floor(x / 100)) + ' ratus ' + f(x % 100);
    if (x < 2000) return 'seribu ' + f(x - 1000); if (x < 1e6) return f(Math.floor(x / 1000)) + ' ribu ' + f(x % 1000);
    if (x < 1e9) return f(Math.floor(x / 1e6)) + ' juta ' + f(x % 1e6); return f(Math.floor(x / 1e9)) + ' miliar ' + f(x % 1e9);
  };
  return n === 0 ? 'nol' : f(n).replace(/\s+/g, ' ').trim();
};
SM.teks = function (v, maks) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, maks || 200); };
SM.angka = function (v) { var n = Number(String(v == null ? '' : v).replace(/[^\d-]/g, '')); return isFinite(n) ? n : 0; };
SM.pilih = function (v, daftar, bawaan) { return daftar.indexOf(v) > -1 ? v : bawaan; };
SM.json = function (s, bawaan) { try { return s ? (typeof s === 'string' ? JSON.parse(s) : s) : bawaan; } catch (e) { return bawaan; } };
SM.setelan = function () { var o = {}; Object.keys(SM.SETELAN).forEach(function (k) { o[k] = SM.SETELAN[k]; }); SM.env.db.all('PENGATURAN').forEach(function (r) { if (r.id in o) o[r.id] = String(r.nilai == null ? '' : r.nilai); }); return o; };
SM.matriks = function (s) { var m = SM.json(s.notif_matriks, {}), o = {}; Object.keys(SM.EVENTS).forEach(function (k) { var b = SM.EVENTS[k], x = m[k] || {}; o[k] = { label: b.label, admin: !!b.admin, wa: x.wa == null ? b.wa : !!x.wa, email: x.email == null ? b.email : !!x.email, pesan: x.pesan || b.pesan }; }); return o; };
SM.kodeBaru = function (awalan) { var h = SM.env.now().slice(2, 10).replace(/-/g, ''), k = 'URUT_' + awalan + '_' + h, n = (Number(SM.env.prop(k)) || 0) + 1; SM.env.setProp(k, n); return awalan + '-' + h + '-' + ('00' + n).slice(-3); };
SM.catat = function (ctx, jenis, ringkasan) { SM.env.db.insert('AKTIVITAS', [{ id: SM.env.uuid(), waktu: SM.env.now(), oleh: ctx.u ? ctx.u.nama : 'Pengunjung', jenis: jenis, ringkasan: ringkasan }]); };

/* ============================================================ SESI (HMAC, tanpa penyimpanan) */
SM.SESI_JAM = 12;
SM.buatToken = function (u) { var kini = Date.now(), b = SM.env.b64e(JSON.stringify({ i: u.id, n: u.nama, r: u.peran, t: kini, x: kini + SM.SESI_JAM * 36e5 })); return b + '.' + SM.env.hmac(b); };
SM.verifikasiToken = function (t, sesi) {
  try {
    var p = String(t || '').split('.'); if (p.length !== 2 || !SM.sama(SM.env.hmac(p[0]), p[1])) return null;
    var d = JSON.parse(SM.env.b64d(p[0])); if (!d.x || d.x < Date.now()) return null;
    if (d.t < (Number(SM.env.prop('REV_' + d.i)) || 0)) return null;            // sesi dicabut
    var u = { id: d.i, nama: d.n, peran: d.r };
    if (sesi && Date.now() - d.t > SM.SESI_JAM * 18e5) sesi.tokenBaru = SM.buatToken(u);
    return u;
  } catch (e) { return null; }
};
SM.sama = function (a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
/* Kata sandi / PIN login: minimal 6 karakter (boleh 6 angka), bukan pola yang mudah ditebak */
SM.SANDI_LEMAH = ['123456', '654321', '123123', '112233', '121212', '123321', '111222', '696969', '102030', 'sultan', 'sultan123', 'password', 'qwerty', 'admin123', 'abcdef'];
SM.cekSandiBaru = function (s) {
  s = String(s || ''); if (s.length < 6) return 'Minimal 6 karakter (boleh 6 angka).'; if (s.length > 64) return 'Maksimal 64 karakter.';
  if (/^(.)\1+$/.test(s) || SM.SANDI_LEMAH.indexOf(s.toLowerCase()) > -1) return 'Terlalu mudah ditebak. Pilih yang lain.';
  if (/^\d+$/.test(s)) { var naik = true, turun = true; for (var i = 1; i < s.length; i++) { if ((+s[i] - +s[i - 1] + 10) % 10 !== 1) naik = false; if ((+s[i - 1] - +s[i] + 10) % 10 !== 1) turun = false; } if (naik || turun) return 'Angka berurutan mudah ditebak. Pilih yang lain.'; }
  return '';
};
SM.simpanSandi = function (kunci, sandi) { var g = SM.env.uuid(); SM.env.setProp(kunci, JSON.stringify({ g: g, h: SM.env.hash(sandi, g) })); };
SM.cekSandi = function (kunci, sandi) { var o = SM.json(SM.env.prop(kunci), null); return !!o && SM.sama(o.h, SM.env.hash(sandi, o.g)); };
/* Batas percobaan: 5x salah = terkunci 15 menit */
SM.cobaan = function (kunci, fn, pesan) {
  var n = Number(SM.env.ingat('coba_' + kunci)) || 0; if (n >= 5) throw SM.galat('TERKUNCI', 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  if (!fn()) { SM.env.ingat('coba_' + kunci, n + 1, 900); throw SM.galat('SALAH', pesan + (n >= 2 ? ' Sisa percobaan: ' + (4 - n) + '.' : '')); }
  SM.env.ingat('coba_' + kunci, 0, 1);
};
SM.laju = function (kunci, maks, detik) { var n = Number(SM.env.ingat('laju_' + kunci)) || 0; if (n >= maks) throw SM.galat('TERLALU_SERING', 'Permintaan terlalu sering. Coba lagi beberapa menit lagi atau hubungi kami lewat WhatsApp.'); SM.env.ingat('laju_' + kunci, n + 1, detik); };

/* ============================================================ PINTU MASUK */
SM.A = {};
SM.aksi = function (nama, peran, tulis, fn) { SM.A[nama] = { peran: peran, publik: peran === '*', tulis: !!tulis, fn: fn }; };
var P_ = ['pemilik'], S_ = ['pemilik', 'staf'];
SM.handle = function (req) {
  var a = SM.A[req.action], sesi = {}, u = null;
  try {
    if (!a) throw SM.galat('TIDAK_DIKENAL', 'Aksi tidak dikenal: ' + SM.teks(req.action, 40));
    if (!a.publik) { u = SM.verifikasiToken(req.token, sesi); if (!u) throw SM.galat('AUTH_REQUIRED', 'Sesi berakhir. Silakan masuk lagi.'); if (a.peran.indexOf(u.peran) < 0) throw SM.galat('DILARANG', 'Menu ini hanya untuk pemilik.'); }
    var ctx = { u: u }, jalan = function () { return a.fn(ctx, req.payload || {}); };
    var d = a.tulis ? SM.env.kunci(jalan) : jalan();
    var r = { ok: true, data: d === undefined ? null : d }; if (sesi.tokenBaru) r.tokenBaru = sesi.tokenBaru; return r;
  } catch (e) {
    if (!e.code && SM.env.lapor) SM.env.lapor(req.action, e);
    return { ok: false, error: { code: e.code || 'SERVER', message: e.code ? e.message : 'Terjadi kesalahan di server: ' + e.message, fields: e.fields || null } };
  }
};

/* ============================================================ NOTIFIKASI */
SM.isi = function (t, v) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? '' : v[k]; }); };
SM.notif = function (event, tujuan, v, ref) {
  var s = SM.setelan(), m = SM.matriks(s)[event]; if (!m) return;
  v.showroom = s.nama; var rows = [], hp = m.admin ? s.wa_admin : tujuan.hp, em = m.admin ? s.email_admin : tujuan.email, nama = m.admin ? 'Admin' : tujuan.nama, isi = SM.isi(m.pesan, v);
  var baris = function (kanal, ke) { return { id: SM.env.uuid(), kanal: kanal, tujuan: ke, nama: nama, subjek: m.label.replace(/ \(.*/, ''), pesan: isi, event: event, ref: ref || '', blast_id: '', status: 'Antri', percobaan: 0, respon: '', dibuat: SM.env.now(), dikirim: '' }; };
  if (s.notif_wa === 'YA' && m.wa && SM.hpValid(hp)) rows.push(baris('WA', SM.hp08(hp)));
  if (s.notif_email === 'YA' && m.email && /^\S+@\S+\.\S+$/.test(em || '')) rows.push(baris('EMAIL', em));
  if (rows.length) { SM.env.db.insert('ANTREAN', rows); SM.env.antre(rows.length); }
};
/* Kontak CRM selalu ikut diperbarui dari booking, tukar tambah, dan penjualan */
SM.kontakOtomatis = function (d) {
  var hp = SM.hp08(d.hp); if (!SM.hpValid(hp)) return null;
  var urut = { Prospek: 0, 'Tukar tambah': 1, Booking: 2, Pembeli: 3 }, k = SM.env.db.all('KONTAK').filter(function (r) { return r.hp === hp; })[0], kini = SM.env.now();
  if (!k) { k = { id: SM.env.uuid(), nama: d.nama, hp: hp, email: '', segmen: d.segmen, sumber: d.sumber || 'Website', minat: d.minat || '', tag: '', status_wa: '', optout: '', catatan: '', followup_tgl: d.followup || '', followup_ket: d.followup ? 'Hubungi: ' + d.ringkas : '', terakhir: kini, dibuat: kini, diubah: kini }; SM.env.db.insert('KONTAK', [k]); }
  else { var p = { terakhir: kini, diubah: kini }; if ((urut[d.segmen] || 0) > (urut[k.segmen] || 0)) p.segmen = d.segmen; if (d.minat) p.minat = d.minat; if (d.followup && !k.followup_tgl) { p.followup_tgl = d.followup; p.followup_ket = 'Hubungi: ' + d.ringkas; } SM.env.db.update('KONTAK', k.id, p); }
  SM.env.db.insert('INTERAKSI', [{ id: SM.env.uuid(), kontak_id: k.id, kanal: d.kanal || 'Sistem', ringkasan: d.ringkas, oleh: d.oleh || 'Sistem', waktu: kini }]);
  return k.id;
};

/* ============================================================ PUBLIK */
SM.fotoList = function (u) { var f = SM.json(u.foto, null); return Array.isArray(f) ? f : (u.foto ? String(u.foto).split(/\s*[\n,]\s*/).filter(Boolean) : []); };
SM.unitPublik = function (u) { return { id: u.id, kode: u.kode, nama: u.nama, merek: u.merek, tipe: u.tipe, kategori: u.kategori, tahun: u.tahun, km: u.km, warna: u.warna, cc: u.cc, pajak: u.pajak, pajak_sampai: u.pajak_sampai, surat: u.surat, mesin: u.mesin, bodi: u.bodi, harga: u.harga, status: u.status, foto: SM.fotoList(u), video: u.video || '', deskripsi: u.deskripsi, unggulan: u.unggulan === 'YA', masuk: u.tgl_masuk }; };
SM.aksi('katalog.publik', '*', false, function () {
  var s = SM.setelan(), pub = {}, kini = SM.env.now().slice(0, 10), urut = { TERSEDIA: 0, BOOKED: 1, TERJUAL: 2 };
  SM.SETELAN_PUBLIK.forEach(function (k) { pub[k] = s[k]; });
  var unit = SM.env.db.all('UNIT').filter(function (u) { return u.status !== 'TERJUAL' || SM.selisihHari(u.tgl_terjual || kini, kini) <= 30; })
    .sort(function (a, b) { return urut[a.status] - urut[b.status] || (b.unggulan === 'YA') - (a.unggulan === 'YA') || (a.tgl_masuk < b.tgl_masuk ? 1 : -1); }).map(SM.unitPublik);
  return { setelan: pub, unit: unit };
});
SM.cekOrang = function (p) { var f = {}, nama = SM.teks(p.nama, 80), hp = SM.hp08(p.hp); if (nama.length < 2) f.nama = 'Isi nama Anda.'; if (!SM.hpValid(hp)) f.hp = 'Nomor WhatsApp belum benar. Contoh: 081234567890'; if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi isian Anda.', f); if (p.situs) throw SM.galat('ISIAN', 'Permintaan ditolak.'); return { nama: nama, hp: hp }; };
SM.aksi('booking.buat', '*', true, function (ctx, p) {
  var o = SM.cekOrang(p), u = SM.env.db.get('UNIT', p.unit_id), s = SM.setelan();
  if (!u) throw SM.galat('ISIAN', 'Unit tidak ditemukan.', { unit_id: 'Pilih unit dulu.' });
  if (u.status !== 'TERSEDIA') throw SM.galat('ISIAN', 'Maaf, ' + u.nama + ' sudah ' + (u.status === 'BOOKED' ? 'dibooking' : 'terjual') + '. Silakan pilih unit lain.');
  SM.laju('bk_' + o.hp, 3, 3600);
  var min = SM.angka(s.booking_fee), nominal = Math.max(min, SM.angka(p.nominal)); if (nominal > u.harga) throw SM.galat('ISIAN', 'Nominal melebihi harga unit.', { nominal: 'Maksimal ' + SM.rp(u.harga) });
  var b = { id: SM.env.uuid(), kode: SM.kodeBaru('BK'), unit_id: u.id, unit_nama: u.nama + ' ' + u.tahun, nama: o.nama, hp: o.hp, nominal: nominal, catatan: SM.teks(p.catatan, 300), sumber: SM.pilih(p.sumber, SM.SUMBER, 'Website'), status: 'Baru', dibuat: SM.env.now(), diubah: SM.env.now(), oleh: '' };
  SM.env.db.insert('BOOKING', [b]);
  SM.kontakOtomatis({ nama: b.nama, hp: b.hp, segmen: 'Booking', sumber: b.sumber, minat: b.unit_nama, ringkas: 'Booking ' + b.unit_nama + ' (' + b.kode + ')', followup: SM.env.now().slice(0, 10), kanal: 'Website' });
  SM.catat(ctx, 'booking', b.nama + ' booking ' + b.unit_nama + ' (' + b.kode + ')');
  var v = { nama: b.nama, hp: b.hp, unit: b.unit_nama, kode: b.kode, nominal: SM.rp(nominal) }; SM.notif('BOOKING_MASUK', b, v, b.id); SM.notif('BOOKING_ADMIN', b, v, b.id);
  return { kode: b.kode, unit: b.unit_nama, harga: u.harga, nominal: nominal, nama: b.nama, hp: b.hp, catatan: b.catatan };
});
SM.aksi('tukar.buat', '*', true, function (ctx, p) {
  var o = SM.cekOrang(p), f = {}, merek = SM.teks(p.merek, 40), tipe = SM.teks(p.tipe, 60), th = SM.angka(p.tahun), kini = +SM.env.now().slice(0, 4);
  if (!merek) f.merek = 'Pilih merek.'; if (!tipe) f.tipe = 'Isi tipe motor.'; if (th < 1990 || th > kini + 1) f.tahun = 'Tahun antara 1990 dan ' + kini + '.';
  if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi isian Anda.', f); SM.laju('tt_' + o.hp, 3, 3600);
  var minat = p.unit_id ? SM.env.db.get('UNIT', p.unit_id) : null;
  var t = { id: SM.env.uuid(), kode: SM.kodeBaru('TT'), nama: o.nama, hp: o.hp, merek: merek, tipe: tipe, tahun: th, kondisi: SM.pilih(p.kondisi, SM.KONDISI, 'Normal Harian'), surat: SM.teks(p.surat, 60), estimasi: SM.angka(p.estimasi), tawaran: 0, unit_minat: minat ? minat.nama + ' ' + minat.tahun : '', catatan: SM.teks(p.catatan, 300), sumber: SM.pilih(p.sumber, SM.SUMBER, 'Website'), status: 'Baru', dibuat: SM.env.now(), diubah: SM.env.now(), oleh: '' };
  SM.env.db.insert('TUKAR', [t]); var nm = merek + ' ' + tipe + ' ' + th;
  SM.kontakOtomatis({ nama: t.nama, hp: t.hp, segmen: 'Tukar tambah', sumber: t.sumber, minat: t.unit_minat, ringkas: 'Tukar tambah ' + nm + ' (' + t.kode + ')', followup: SM.env.now().slice(0, 10), kanal: 'Website' });
  SM.catat(ctx, 'tukar', t.nama + ' mengajukan tukar tambah ' + nm);
  var v = { nama: t.nama, hp: t.hp, unit: nm, kode: t.kode, nominal: SM.rp(t.estimasi) }; SM.notif('TUKAR_MASUK', t, v, t.id); SM.notif('TUKAR_ADMIN', t, v, t.id);
  return { kode: t.kode, nama: t.nama, hp: t.hp, motor: nm, kondisi: t.kondisi, surat: t.surat, estimasi: t.estimasi, unit_minat: t.unit_minat };
});
SM.samar = function (s) { return String(s || '').split(' ').map(function (w) { return w.length < 3 ? w : w.slice(0, 2) + '•••'; }).join(' '); };
SM.aksi('dok.verifikasi', '*', false, function (ctx, p) {
  var k = SM.teks(p.kode, 40).toUpperCase().replace(/[^A-Z0-9]/g, ''), d = k.length >= 12 && SM.env.db.all('DOKUMEN').filter(function (r) { return r.kode_verifikasi === k; })[0];
  if (!d) return { ada: false };
  var x = SM.json(d.data, {}); return { ada: true, sah: d.status === 'TERBIT', status: d.status, jenis: d.nama_jenis, nomor: d.nomor, terbit: d.terbit, pembeli: SM.samar(x.NAMA_PEMBELI), unit: x.UNIT || '', penandatangan: d.penandatangan, hash: String(d.hash).slice(0, 16) };
});

/* ============================================================ LOGIN & KERANGKA ADMIN */
SM.aksi('auth.login', '*', true, function (ctx, p) {
  var un = SM.teks(p.username, 40).toLowerCase(), u = SM.env.db.all('PENGGUNA').filter(function (r) { return String(r.username).toLowerCase() === un; })[0];
  SM.cobaan('login_' + un, function () { return u && u.aktif === 'YA' && SM.cekSandi('AKUN_' + u.id, String(p.sandi || '')); }, 'Username atau PIN / kata sandi salah.');
  SM.env.db.update('PENGGUNA', u.id, { terakhir_masuk: SM.env.now() }); SM.catat({ u: u }, 'masuk', u.nama + ' masuk ke halaman admin');
  return { token: SM.buatToken(u), aku: { id: u.id, nama: u.nama, peran: u.peran } };
});
SM.aksi('auth.boot', S_, false, function (ctx) {
  var db = SM.env.db, h = SM.env.now().slice(0, 10), s = SM.setelan(), pub = {}; SM.SETELAN_PUBLIK.concat(['target_bulanan', 'notif_wa', 'notif_email', 'batas_mengendap']).forEach(function (k) { pub[k] = s[k]; });
  return { aku: ctx.u, setelan: pub, tim: db.all('PENGGUNA').filter(function (r) { return r.aktif === 'YA'; }).map(function (r) { return { id: r.id, nama: r.nama, peran: r.peran }; }),
    lencana: { booking: db.all('BOOKING').filter(function (r) { return r.status === 'Baru'; }).length, tukar: db.all('TUKAR').filter(function (r) { return r.status === 'Baru'; }).length,
      pembeli: db.all('KONTAK').filter(function (r) { return r.followup_tgl && r.followup_tgl <= h; }).length, tim: db.all('TUGAS').filter(function (r) { return r.status !== 'Selesai' && r.untuk === ctx.u.id; }).length } };
});
SM.aksi('sandi.ganti', S_, true, function (ctx, p) {
  var baru = String(p.baru || ''), m = SM.cekSandiBaru(baru); if (m) throw SM.galat('ISIAN', m, { baru: m });
  if (p.ulang !== undefined && String(p.ulang) !== baru) throw SM.galat('ISIAN', 'Ulangi PIN / kata sandi baru dengan sama persis.', { ulang: 'Belum sama dengan yang baru.' });
  SM.cobaan('ganti_' + ctx.u.id, function () { return SM.cekSandi('AKUN_' + ctx.u.id, String(p.lama || '')); }, 'Kata sandi / PIN sekarang salah.');
  if (SM.cekSandi('AKUN_' + ctx.u.id, baru)) throw SM.galat('ISIAN', 'PIN / kata sandi baru sama dengan yang lama.', { baru: 'Sama dengan yang lama.' });
  SM.simpanSandi('AKUN_' + ctx.u.id, baru); SM.env.setProp('REV_' + ctx.u.id, Date.now()); SM.catat(ctx, 'akun', ctx.u.nama + ' mengganti PIN / kata sandi login');
  return { token: SM.buatToken(ctx.u) };
});
/* Akun Saya: setiap pengguna (pemilik & staf) bisa melihat dan mengganti username, nama, dan PIN login sendiri */
SM.aksi('akun.data', S_, false, function (ctx) { var u = SM.env.db.get('PENGGUNA', ctx.u.id) || {}; return { id: ctx.u.id, username: u.username || '', nama: u.nama || ctx.u.nama, peran: ctx.u.peran, terakhir: u.terakhir_masuk || '', adaPin: !!SM.env.prop('PIN_' + ctx.u.id) }; });
SM.aksi('akun.saya', S_, true, function (ctx, p) {
  var db = SM.env.db, u = db.get('PENGGUNA', ctx.u.id); if (!u) throw SM.galat('ISIAN', 'Akun tidak ditemukan.');
  var un = SM.teks(p.username, 30).toLowerCase().trim(), nama = SM.teks(p.nama, 60).trim(), f = {};
  if (!/^[a-z0-9._-]{3,30}$/.test(un)) f.username = '3–30 huruf kecil, angka, titik, garis bawah, atau strip. Tanpa spasi.';
  else if (db.all('PENGGUNA').some(function (r) { return r.username === un && r.id !== u.id; })) f.username = 'Username sudah dipakai akun lain.';
  if (nama.length < 2) f.nama = 'Isi nama yang tampil.'; if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi data akun.', f);
  SM.cobaan('ganti_' + u.id, function () { return SM.cekSandi('AKUN_' + u.id, String(p.sandi || '')); }, 'Kata sandi / PIN sekarang salah.');
  if (un === u.username && nama === u.nama) return { token: SM.buatToken(ctx.u), username: un, nama: nama, berubah: false };
  db.update('PENGGUNA', u.id, { username: un, nama: nama }); SM.catat(ctx, 'akun', ctx.u.nama + (un !== u.username ? ' mengganti username menjadi ' + un : ' mengganti nama menjadi ' + nama));
  return { token: SM.buatToken({ id: u.id, nama: nama, peran: ctx.u.peran }), username: un, nama: nama, berubah: true };
});

/* ============================================================ PROGRES USAHA */
SM.rentang = function (periode, hariIni) {
  var h = SM.hariKe(hariIni), y = +hariIni.slice(0, 4), m = +hariIni.slice(5, 7), d = +hariIni.slice(8, 10), H = function (a, b, c) { return Math.floor(Date.UTC(a, b, c) / 864e5); }, mulai, akhir, lalu, ember = [], i;
  if (periode === 'minggu') { mulai = h - ((h + 3) % 7); akhir = mulai + 6; lalu = mulai - 7; ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach(function (n, j) { ember.push([n, mulai + j, mulai + j]); }); }
  else if (periode === '3bulan') { mulai = H(y, m - 3, 1); akhir = H(y, m, 0); lalu = H(y, m - 6, 1); for (i = 3; i > 0; i--) { var a = H(y, m - i, 1), z = H(y, m - i + 1, 0), t = a + 14; ember.push(['1–15 ' + SM.BULAN[(m - i + 12) % 12].slice(0, 3), a, t]); ember.push(['16+ ' + SM.BULAN[(m - i + 12) % 12].slice(0, 3), t + 1, z]); } }
  else if (periode === 'tahun') { mulai = H(y, 0, 1); akhir = H(y, 12, 0); lalu = H(y - 1, 0, 1); for (i = 0; i < 12; i++) ember.push([SM.BULAN[i].slice(0, 3), H(y, i, 1), H(y, i + 1, 0)]); }
  else { mulai = H(y, m - 1, 1); akhir = H(y, m, 0); lalu = H(y, m - 2, 1); [[1, 7], [8, 14], [15, 21], [22, 28], [29, 31]].forEach(function (r) { var x = mulai + r[0] - 1, w = Math.min(akhir, mulai + r[1] - 1); if (x <= akhir) ember.push([r[0] + '–' + (w - mulai + 1), x, w]); }); }
  return { mulai: mulai, akhir: akhir, kini: h, lalu: lalu, laluAkhir: Math.min(lalu + (h - mulai), mulai - 1), ember: ember };
};
SM.aksi('dash.data', S_, false, function (ctx, p) {
  var db = SM.env.db, h = SM.env.now().slice(0, 10), r = SM.rentang(p.periode || 'bulan', h), s = SM.setelan(), bos = ctx.u.peran === 'pemilik';
  var di = function (t, a, b) { var x = SM.hariKe(t); return x >= a && x <= b; }, jual = db.all('PENJUALAN'), J = jual.filter(function (x) { return di(x.tgl, r.mulai, r.akhir); }), L = jual.filter(function (x) { return di(x.tgl, r.lalu, r.laluAkhir); });
  var sum = function (a, k) { return a.reduce(function (n, x) { return n + (Number(typeof k === 'function' ? k(x) : x[k]) || 0); }, 0); }, laba = function (x) { return x.harga_jual - x.harga_modal; }, pct = function (a, b) { return b ? Math.round((a - b) / b * 100) : null; };
  var unit = db.all('UNIT'), siap = unit.filter(function (x) { return x.status === 'TERSEDIA'; }), bk = unit.filter(function (x) { return x.status === 'BOOKED'; }), batas = SM.angka(s.batas_mengendap) || 45;
  var endap = siap.map(function (x) { return { id: x.id, nama: x.nama + ' ' + x.tahun, hari: SM.selisihHari(x.tgl_masuk, h) }; }).filter(function (x) { return x.hari > batas; }).sort(function (a, b) { return b.hari - a.hari; });
  var tb = SM.angka(s.target_bulanan), target = Math.max(1, Math.round({ minggu: tb / 4.345, bulan: tb, '3bulan': tb * 3, tahun: tb * 12 }[p.periode || 'bulan']));
  var hitung = function (a, k) { var o = {}; a.forEach(function (x) { var v = x[k] || 'Lainnya'; o[v] = (o[v] || 0) + 1; }); return Object.keys(o).map(function (v) { return { nama: v, n: o[v] }; }).sort(function (a, b) { return b.n - a.n; }); };
  var lead = db.all('KONTAK').filter(function (x) { return di(x.dibuat, r.mulai, r.akhir); }), book = db.all('BOOKING').filter(function (x) { return di(x.dibuat, r.mulai, r.akhir); }), jumlah = J.length, omz = sum(J, 'harga_jual'), omzL = sum(L, 'harga_jual');
  var o = { periode: p.periode || 'bulan', bos: bos, terjual: jumlah, terjualLalu: L.length, naikUnit: pct(jumlah, L.length), target: target, persen: Math.round(jumlah / target * 100), hariBerjalan: Math.min(1, (r.kini - r.mulai + 1) / (r.akhir - r.mulai + 1)),
    stok: siap.length, booked: bk.length, rataLaku: jumlah ? Math.round(sum(J, 'hari_laku') / jumlah * 10) / 10 : null, mengendap: endap.slice(0, 5), batasEndap: batas,
    seri: r.ember.map(function (e) { var a = J.filter(function (x) { return di(x.tgl, e[1], e[2]); }), q = { label: e[0], unit: a.length, nanti: e[1] > r.kini }; if (bos) { q.omzet = sum(a, 'harga_jual'); q.laba = sum(a, laba); } return q; }),
    sumber: hitung(J, 'sumber'), sumberLead: hitung(lead, 'sumber'), merek: hitung(J, 'merek'), corong: { lead: lead.length, booking: book.length, jual: jumlah },
    aktivitas: db.all('AKTIVITAS').slice(-8).reverse(),
    followup: db.all('KONTAK').filter(function (x) { return x.followup_tgl && x.followup_tgl <= h; }).slice(0, 5).map(function (x) { return { id: x.id, nama: x.nama, hp: x.hp, ket: x.followup_ket, tgl: x.followup_tgl }; }) };
  if (bos) { o.omzet = omz; o.omzetLalu = omzL; o.naikOmzet = pct(omz, omzL); o.laba = sum(J, laba); o.labaLalu = sum(L, laba); o.naikLaba = pct(o.laba, o.labaLalu); o.nilaiStok = sum(siap.concat(bk), 'harga'); o.modalStok = sum(siap.concat(bk), 'harga_modal'); o.rataHarga = jumlah ? Math.round(omz / jumlah) : 0; }
  /* Catatan otomatis: hanya dari angka di atas */
  var w = []; var sebut = { minggu: 'minggu lalu', bulan: 'bulan lalu', '3bulan': '3 bulan sebelumnya', tahun: 'tahun lalu' }[o.periode];
  if (o.naikUnit != null) w.push({ j: o.naikUnit >= 0 ? 'baik' : 'awas', t: 'Terjual ' + jumlah + ' unit, ' + (o.naikUnit === 0 ? 'sama dengan' : Math.abs(o.naikUnit) + '% ' + (o.naikUnit > 0 ? 'lebih banyak dari' : 'lebih sedikit dari')) + ' ' + sebut + ' di hari yang sama.' });
  var laju = o.persen / 100 / o.hariBerjalan; w.push(jumlah >= target ? { j: 'baik', t: 'Target ' + target + ' unit sudah tercapai.' } : { j: laju >= .95 ? 'baik' : 'awas', t: 'Kurang ' + (target - jumlah) + ' unit lagi untuk mencapai target ' + target + ' unit.' });
  if (endap.length) w.push({ j: 'awas', t: endap.length + ' unit sudah lebih dari ' + batas + ' hari belum laku. Paling lama ' + endap[0].nama + ' (' + endap[0].hari + ' hari).' });
  if (o.sumber.length) w.push({ j: 'info', t: 'Pembeli terbanyak datang dari ' + o.sumber[0].nama + ' (' + o.sumber[0].n + ' dari ' + jumlah + ').' });
  o.catatan = w; return o;
});

/* ============================================================ STOK UNIT */
SM.unitAdmin = function (u, bos) { var o = {}; SM.SKEMA.UNIT.forEach(function (k) { if (k !== 'harga_modal' || bos) o[k] = u[k]; }); o.foto = SM.fotoList(u); return o; };
SM.aksi('unit.list', S_, false, function (ctx) { var bos = ctx.u.peran === 'pemilik', h = SM.env.now().slice(0, 10); return SM.env.db.all('UNIT').map(function (u) { var o = SM.unitAdmin(u, bos); o.hari = SM.selisihHari(u.tgl_masuk, u.status === 'TERJUAL' && u.tgl_terjual ? u.tgl_terjual : h); return o; }).sort(function (a, b) { return SM.STATUS_UNIT.indexOf(a.status) - SM.STATUS_UNIT.indexOf(b.status) || (a.tgl_masuk < b.tgl_masuk ? 1 : -1); }); });
SM.aksi('unit.simpan', S_, true, function (ctx, p) {
  var db = SM.env.db, f = {}, nama = SM.teks(p.nama, 80), harga = SM.angka(p.harga), th = SM.angka(p.tahun), kini = SM.env.now();
  if (nama.length < 3) f.nama = 'Isi nama motor.'; if (harga < 500000) f.harga = 'Isi harga cash.'; if (th < 1980 || th > +kini.slice(0, 4) + 1) f.tahun = 'Tahun tidak wajar.'; if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi isian unit.', f);
  var foto = (Array.isArray(p.foto) ? p.foto : []).filter(function (x) { return typeof x === 'string' && x && (SM.env.fotoData || !/^data:/.test(x)); }).slice(0, 8);
  var d = { nama: nama, merek: SM.pilih(p.merek, SM.MEREK, 'Lainnya'), tipe: SM.teks(p.tipe, 60), kategori: SM.pilih(p.kategori, SM.KATEGORI, 'Matic'), tahun: th, km: SM.angka(p.km), warna: SM.teks(p.warna, 40), cc: SM.angka(p.cc), pajak: p.pajak === 'Mati' ? 'Mati' : 'Hidup', pajak_sampai: SM.teks(p.pajak_sampai, 10), surat: SM.teks(p.surat, 60) || SM.SURAT[0], mesin: SM.teks(p.mesin, 160), bodi: SM.teks(p.bodi, 160), harga: harga, foto: JSON.stringify(foto), video: SM.teks(p.video, 300), deskripsi: SM.teks(p.deskripsi, 800), unggulan: p.unggulan === true || p.unggulan === 'YA' ? 'YA' : '', nopol: SM.teks(p.nopol, 15).toUpperCase(), no_rangka: SM.teks(p.no_rangka, 40).toUpperCase(), no_mesin: SM.teks(p.no_mesin, 40).toUpperCase(), tgl_masuk: SM.teks(p.tgl_masuk, 10) || kini.slice(0, 10), diubah: kini };
  if (ctx.u.peran === 'pemilik' && p.harga_modal !== undefined) d.harga_modal = SM.angka(p.harga_modal);
  if (p.id) { var u = db.get('UNIT', p.id); if (!u) throw SM.galat('ISIAN', 'Unit sudah tidak ada.'); var ganti = Number(u.harga) !== harga ? ' (harga ' + SM.rp(u.harga) + ' → ' + SM.rp(harga) + ')' : ''; db.update('UNIT', p.id, d); SM.catat(ctx, 'stok', ctx.u.nama + ' mengubah ' + nama + ganti); return { id: p.id }; }
  d.id = SM.env.uuid(); d.kode = SM.kodeBaru('U'); d.status = 'TERSEDIA'; d.tgl_terjual = ''; d.dibuat = kini; if (d.harga_modal == null) d.harga_modal = 0; db.insert('UNIT', [d]); SM.catat(ctx, 'stok', ctx.u.nama + ' menambah ' + nama + ' ' + th); return { id: d.id };
});
SM.aksi('unit.status', S_, true, function (ctx, p) { var u = SM.env.db.get('UNIT', p.id), st = SM.pilih(p.status, SM.STATUS_UNIT, ''); if (!u || !st) throw SM.galat('ISIAN', 'Unit atau status tidak dikenal.'); if (st === 'TERJUAL') throw SM.galat('ISIAN', 'Untuk menandai terjual, pakai tombol Catat Penjualan.'); if (u.status === 'TERJUAL' && ctx.u.peran !== 'pemilik') throw SM.galat('DILARANG', 'Hanya pemilik yang bisa membuka lagi unit terjual.'); SM.env.db.update('UNIT', u.id, { status: st, tgl_terjual: '', diubah: SM.env.now() }); SM.catat(ctx, 'stok', ctx.u.nama + ' mengubah status ' + u.nama + ' menjadi ' + st); return { id: u.id, status: st }; });
SM.aksi('unit.hapus', S_, true, function (ctx, p) { var u = SM.env.db.get('UNIT', p.id); if (!u) return null; if (SM.env.db.all('BOOKING').some(function (b) { return b.unit_id === u.id && (b.status === 'Baru' || b.status === 'Dikonfirmasi'); })) throw SM.galat('ISIAN', 'Unit ini masih punya booking aktif. Selesaikan atau batalkan bookingnya dulu.'); SM.env.db.hapus('UNIT', u.id); SM.catat(ctx, 'stok', ctx.u.nama + ' menghapus ' + u.nama + ' ' + u.tahun); return null; });

/* ============================================================ BOOKING, TUKAR TAMBAH, PENJUALAN */
var terbaru_ = function (a, b) { return a.dibuat < b.dibuat ? 1 : a.dibuat > b.dibuat ? -1 : 0; };
SM.aksi('booking.list', S_, false, function () { return SM.env.db.all('BOOKING').slice().sort(terbaru_).slice(0, 300); });
SM.aksi('booking.status', S_, true, function (ctx, p) {
  var db = SM.env.db, b = db.get('BOOKING', p.id), st = SM.pilih(p.status, SM.STATUS_BOOKING, ''); if (!b || !st) throw SM.galat('ISIAN', 'Booking tidak ditemukan.');
  if (st === 'Selesai') throw SM.galat('ISIAN', 'Booking selesai otomatis saat penjualan dicatat.');
  var u = db.get('UNIT', b.unit_id), kini = SM.env.now();
  if (st === 'Dikonfirmasi') { if (!u || (u.status !== 'TERSEDIA' && !(u.status === 'BOOKED' && b.status === 'Dikonfirmasi'))) throw SM.galat('ISIAN', 'Unit ini sudah dibooking atau terjual ke orang lain.'); db.update('UNIT', u.id, { status: 'BOOKED', diubah: kini }); SM.notif('BOOKING_KONFIRMASI', b, { nama: b.nama, unit: b.unit_nama, kode: b.kode, nominal: SM.rp(b.nominal) }, b.id); }
  if (st !== 'Dikonfirmasi' && b.status === 'Dikonfirmasi' && u && u.status === 'BOOKED') db.update('UNIT', u.id, { status: 'TERSEDIA', diubah: kini });
  db.update('BOOKING', b.id, { status: st, diubah: kini, oleh: ctx.u.nama }); SM.catat(ctx, 'booking', ctx.u.nama + ': booking ' + b.kode + ' (' + b.nama + ') menjadi ' + st); return null;
});
SM.aksi('tukar.list', S_, false, function () { return SM.env.db.all('TUKAR').slice().sort(terbaru_).slice(0, 300); });
SM.aksi('tukar.status', S_, true, function (ctx, p) {
  var t = SM.env.db.get('TUKAR', p.id), st = SM.pilih(p.status, SM.STATUS_TUKAR, ''), tw = SM.angka(p.tawaran); if (!t || !st) throw SM.galat('ISIAN', 'Data tukar tambah tidak ditemukan.');
  if (st === 'Ditawar' && !tw) throw SM.galat('ISIAN', 'Isi nilai tawaran dulu.', { tawaran: 'Wajib diisi.' });
  var d = { status: st, diubah: SM.env.now(), oleh: ctx.u.nama }; if (tw) d.tawaran = tw; SM.env.db.update('TUKAR', t.id, d); var nm = t.merek + ' ' + t.tipe + ' ' + t.tahun;
  if (st === 'Ditawar') SM.notif('TUKAR_TAWARAN', t, { nama: t.nama, unit: nm, kode: t.kode, nominal: SM.rp(tw) }, t.id);
  SM.catat(ctx, 'tukar', ctx.u.nama + ': tukar tambah ' + nm + ' menjadi ' + st + (tw ? ' ' + SM.rp(tw) : '')); return null;
});
SM.aksi('jual.list', S_, false, function (ctx) { var bos = ctx.u.peran === 'pemilik'; return SM.env.db.all('PENJUALAN').slice().sort(function (a, b) { return a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : terbaru_(a, b); }).slice(0, 400).map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (bos || k !== 'harga_modal') o[k] = r[k]; }); return o; }); });
SM.aksi('jual.catat', S_, true, function (ctx, p) {
  var db = SM.env.db, u = db.get('UNIT', p.unit_id), f = {}, nama = SM.teks(p.pembeli, 80), hp = SM.hp08(p.hp), harga = SM.angka(p.harga_jual), tukar = SM.angka(p.tukar_nilai), kini = SM.env.now(), tgl = /^\d{4}-\d{2}-\d{2}$/.test(p.tgl || '') ? p.tgl : kini.slice(0, 10);
  if (!u) throw SM.galat('ISIAN', 'Pilih unit yang terjual.'); if (u.status === 'TERJUAL') throw SM.galat('ISIAN', 'Unit ini sudah tercatat terjual.');
  if (nama.length < 2) f.pembeli = 'Isi nama pembeli.'; if (!SM.hpValid(hp)) f.hp = 'Nomor HP belum benar.'; if (harga < 500000) f.harga_jual = 'Isi harga jual.'; if (tgl > kini.slice(0, 10)) f.tgl = 'Tanggal belum lewat.'; if (tukar > harga) f.tukar_nilai = 'Melebihi harga jual.';
  if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi isian penjualan.', f);
  var b = p.booking_id ? db.get('BOOKING', p.booking_id) : db.all('BOOKING').filter(function (x) { return x.unit_id === u.id && x.status === 'Dikonfirmasi' && x.hp === hp; })[0];
  var j = { id: SM.env.uuid(), kode: SM.kodeBaru('JL'), unit_id: u.id, unit_nama: u.nama + ' ' + u.tahun, merek: u.merek, kategori: u.kategori, pembeli: nama, hp: hp, alamat: SM.teks(p.alamat, 200), harga_jual: harga, harga_modal: Number(u.harga_modal) || 0, booking_nominal: b ? Number(b.nominal) || 0 : 0, tukar_ket: SM.teks(p.tukar_ket, 120), tukar_nilai: tukar, sumber: SM.pilih(p.sumber, SM.SUMBER, 'Datang langsung'), hari_laku: Math.max(0, SM.selisihHari(u.tgl_masuk, tgl) || 0), tgl: tgl, catatan: SM.teks(p.catatan, 300), oleh: ctx.u.nama, dibuat: kini };
  db.insert('PENJUALAN', [j]); db.update('UNIT', u.id, { status: 'TERJUAL', tgl_terjual: tgl, diubah: kini });
  db.all('BOOKING').forEach(function (x) { if (x.unit_id !== u.id || (x.status !== 'Baru' && x.status !== 'Dikonfirmasi')) return; db.update('BOOKING', x.id, { status: b && x.id === b.id ? 'Selesai' : 'Batal', diubah: kini, oleh: ctx.u.nama }); });
  SM.kontakOtomatis({ nama: nama, hp: hp, segmen: 'Pembeli', sumber: j.sumber, ringkas: 'Membeli ' + j.unit_nama + ' seharga ' + SM.rp(harga), kanal: 'Showroom', oleh: ctx.u.nama });
  SM.notif('TERJUAL', { nama: nama, hp: hp }, { nama: nama, unit: j.unit_nama }, j.id); SM.catat(ctx, 'jual', ctx.u.nama + ' mencatat penjualan ' + j.unit_nama + ' ke ' + nama); return { id: j.id, kode: j.kode };
});
SM.aksi('jual.batal', P_, true, function (ctx, p) { var db = SM.env.db, j = db.get('PENJUALAN', p.id); if (!j) return null; if (db.all('DOKUMEN').some(function (d) { return d.ref_id === j.id && d.status === 'TERBIT'; })) throw SM.galat('ISIAN', 'Sudah ada dokumen terbit untuk penjualan ini. Tarik dokumennya dulu di menu Dokumen.'); var u = db.get('UNIT', j.unit_id); if (u) db.update('UNIT', u.id, { status: 'TERSEDIA', tgl_terjual: '', diubah: SM.env.now() }); db.hapus('PENJUALAN', j.id); SM.catat(ctx, 'jual', ctx.u.nama + ' membatalkan penjualan ' + j.unit_nama + ' (' + j.pembeli + ')'); return null; });

/* ============================================================ CRM PEMBELI */
SM.aksi('crm.list', S_, false, function () { return SM.env.db.all('KONTAK').slice().sort(function (a, b) { return a.terakhir < b.terakhir ? 1 : -1; }).slice(0, 1000); });
SM.aksi('crm.detail', S_, false, function (ctx, p) { var k = SM.env.db.get('KONTAK', p.id); if (!k) throw SM.galat('ISIAN', 'Kontak tidak ditemukan.'); return { kontak: k, riwayat: SM.env.db.all('INTERAKSI').filter(function (r) { return r.kontak_id === k.id; }).reverse().slice(0, 60) }; });
SM.aksi('crm.simpan', S_, true, function (ctx, p) {
  var db = SM.env.db, o = SM.cekOrang(p), kini = SM.env.now(), sama = db.all('KONTAK').filter(function (r) { return r.hp === o.hp && r.id !== p.id; })[0]; if (sama) throw SM.galat('ISIAN', 'Nomor ini sudah tersimpan atas nama ' + sama.nama + '.', { hp: 'Nomor sudah ada.' });
  var d = { nama: o.nama, hp: o.hp, email: SM.teks(p.email, 80), segmen: SM.pilih(p.segmen, ['Prospek', 'Tukar tambah', 'Booking', 'Pembeli'], 'Prospek'), sumber: SM.pilih(p.sumber, SM.SUMBER, 'WhatsApp'), minat: SM.teks(p.minat, 120), tag: SM.teks(p.tag, 80), optout: p.optout ? 'YA' : '', catatan: SM.teks(p.catatan, 500), followup_tgl: SM.teks(p.followup_tgl, 10), followup_ket: SM.teks(p.followup_ket, 160), diubah: kini };
  if (p.id && db.get('KONTAK', p.id)) { db.update('KONTAK', p.id, d); return { id: p.id }; }
  d.id = SM.env.uuid(); d.status_wa = ''; d.terakhir = kini; d.dibuat = kini; db.insert('KONTAK', [d]); SM.catat(ctx, 'pembeli', ctx.u.nama + ' menambah kontak ' + d.nama); return { id: d.id };
});
SM.aksi('crm.interaksi', S_, true, function (ctx, p) { var db = SM.env.db, k = db.get('KONTAK', p.id), r = SM.teks(p.ringkasan, 300); if (!k) throw SM.galat('ISIAN', 'Kontak tidak ditemukan.'); if (!r) throw SM.galat('ISIAN', 'Tulis hasil percakapannya.', { ringkasan: 'Wajib diisi.' }); var kini = SM.env.now(); db.insert('INTERAKSI', [{ id: SM.env.uuid(), kontak_id: k.id, kanal: SM.teks(p.kanal, 20) || 'WhatsApp', ringkasan: r, oleh: ctx.u.nama, waktu: kini }]); db.update('KONTAK', k.id, { terakhir: kini, diubah: kini, followup_tgl: SM.teks(p.followup_tgl, 10), followup_ket: SM.teks(p.followup_ket, 160) }); return null; });
SM.aksi('crm.hapus', P_, true, function (ctx, p) { var k = SM.env.db.get('KONTAK', p.id); if (!k) return null; SM.env.db.all('INTERAKSI').filter(function (r) { return r.kontak_id === k.id; }).forEach(function (r) { SM.env.db.hapus('INTERAKSI', r.id); }); SM.env.db.hapus('KONTAK', k.id); SM.catat(ctx, 'pembeli', ctx.u.nama + ' menghapus kontak ' + k.nama); return null; });

/* ============================================================ PESAN WHATSAPP (antrean + siaran) */
SM.aksi('notif.list', S_, false, function () { var s = SM.setelan(); return { aktif: s.notif_wa === 'YA', email: s.notif_email === 'YA', siapWa: !!SM.env.adaRahasia('FONNTE_TOKEN'), antrean: SM.env.db.all('ANTREAN').slice(-150).reverse(), blast: SM.env.db.all('BLAST').slice(-30).reverse().map(function (b) { var q = SM.env.db.all('ANTREAN').filter(function (r) { return r.blast_id === b.id; }), n = function (st) { return q.filter(function (r) { return r.status === st; }).length; }; return { id: b.id, judul: b.judul, sasaran: b.sasaran, total: b.total, status: b.status, dibuat: b.dibuat, oleh: b.oleh, terkirim: n('Terkirim'), gagal: n('Gagal'), antri: n('Antri') + n('Proses') }; }) }; });
SM.sasaran = function (p) { return SM.env.db.all('KONTAK').filter(function (k) { return k.optout !== 'YA' && SM.hpValid(k.hp) && k.status_wa !== 'Tidak Terdaftar' && (!p.segmen || p.segmen === 'Semua' || k.segmen === p.segmen); }); };
SM.aksi('blast.hitung', S_, false, function (ctx, p) { return { n: SM.sasaran(p).length }; });
SM.aksi('blast.buat', P_, true, function (ctx, p) {
  var db = SM.env.db, judul = SM.teks(p.judul, 80), pesan = SM.teks(p.pesan, 1000), f = {}; if (!judul) f.judul = 'Isi judul.'; if (pesan.length < 10) f.pesan = 'Pesan terlalu pendek.'; if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi pesan siaran.', f);
  var ke = SM.sasaran(p); if (!ke.length) throw SM.galat('ISIAN', 'Tidak ada kontak yang cocok.'); if (ke.length > 500) throw SM.galat('ISIAN', 'Maksimal 500 kontak sekali siaran agar nomor WA aman.');
  var s = SM.setelan(), kini = SM.env.now(), b = { id: SM.env.uuid(), judul: judul, pesan: pesan, sasaran: p.segmen || 'Semua', total: ke.length, status: 'Berjalan', oleh: ctx.u.nama, dibuat: kini }; db.insert('BLAST', [b]);
  db.insert('ANTREAN', ke.map(function (k) { return { id: SM.env.uuid(), kanal: 'WA', tujuan: k.hp, nama: k.nama, subjek: judul, pesan: SM.isi(pesan, { nama: k.nama, showroom: s.nama, minat: k.minat }), event: 'SIARAN', ref: k.id, blast_id: b.id, status: 'Antri', percobaan: 0, respon: '', dibuat: kini, dikirim: '' }; }));
  SM.env.antre(ke.length); SM.catat(ctx, 'pesan', ctx.u.nama + ' memulai siaran "' + judul + '" ke ' + ke.length + ' kontak'); return { n: ke.length };
});
SM.aksi('blast.henti', P_, true, function (ctx, p) { var db = SM.env.db, b = db.get('BLAST', p.id); if (!b) return null; db.all('ANTREAN').forEach(function (r) { if (r.blast_id === b.id && r.status === 'Antri') db.update('ANTREAN', r.id, { status: 'Batal' }); }); db.update('BLAST', b.id, { status: 'Dihentikan' }); SM.catat(ctx, 'pesan', ctx.u.nama + ' menghentikan siaran "' + b.judul + '"'); return null; });
SM.aksi('notif.tandai', S_, true, function (ctx, p) { var r = SM.env.db.get('ANTREAN', p.id); if (r) SM.env.db.update('ANTREAN', r.id, { status: p.status === 'Antri' ? 'Antri' : 'Terkirim', percobaan: 0, respon: p.status === 'Antri' ? '' : 'Dikirim manual oleh ' + ctx.u.nama, dikirim: p.status === 'Antri' ? '' : SM.env.now() }); if (p.status === 'Antri') SM.env.antre(1); return null; });
SM.aksi('notif.kuras', S_, false, function () { return SM.env.kirimAntrean(); });

/* ============================================================ MODE COWORK: TIM & TUGAS */
SM.aksi('tim.data', S_, false, function (ctx) { var db = SM.env.db, nama = {}; db.all('PENGGUNA').forEach(function (u) { nama[u.id] = u.nama; }); return { tugas: db.all('TUGAS').slice().sort(function (a, b) { return (a.status === 'Selesai') - (b.status === 'Selesai') || (a.tenggat || '9') .localeCompare(b.tenggat || '9'); }).slice(0, 200).map(function (t) { var o = {}; Object.keys(t).forEach(function (k) { o[k] = t[k]; }); o.untuk_nama = nama[t.untuk] || 'Semua'; return o; }), aktivitas: db.all('AKTIVITAS').slice(-60).reverse(), anggota: db.all('PENGGUNA').map(function (u) { return { id: u.id, nama: u.nama, username: u.username, peran: u.peran, aktif: u.aktif, terakhir: u.terakhir_masuk }; }) }; });
SM.aksi('tugas.simpan', S_, true, function (ctx, p) { var db = SM.env.db, j = SM.teks(p.judul, 140); if (!j) throw SM.galat('ISIAN', 'Tulis tugasnya.', { judul: 'Wajib diisi.' }); var d = { judul: j, untuk: SM.teks(p.untuk, 60), tenggat: SM.teks(p.tenggat, 10), catatan: SM.teks(p.catatan, 300) }; if (p.id && db.get('TUGAS', p.id)) { db.update('TUGAS', p.id, d); return null; } d.id = SM.env.uuid(); d.status = 'Belum'; d.oleh = ctx.u.nama; d.dibuat = SM.env.now(); d.selesai = ''; db.insert('TUGAS', [d]); SM.catat(ctx, 'tugas', ctx.u.nama + ' membuat tugas "' + j + '"'); return null; });
SM.aksi('tugas.status', S_, true, function (ctx, p) { var t = SM.env.db.get('TUGAS', p.id); if (!t) return null; var st = SM.pilih(p.status, ['Belum', 'Dikerjakan', 'Selesai'], 'Belum'); SM.env.db.update('TUGAS', t.id, { status: st, selesai: st === 'Selesai' ? SM.env.now() : '' }); if (st === 'Selesai') SM.catat(ctx, 'tugas', ctx.u.nama + ' menyelesaikan "' + t.judul + '"'); return null; });
SM.aksi('tugas.hapus', S_, true, function (ctx, p) { SM.env.db.hapus('TUGAS', p.id); return null; });
SM.aksi('pengguna.simpan', P_, true, function (ctx, p) {
  var db = SM.env.db, un = SM.teks(p.username, 30).toLowerCase(), nama = SM.teks(p.nama, 60), f = {}; if (!/^[a-z0-9._-]{3,30}$/.test(un)) f.username = 'Huruf kecil/angka, minimal 3.'; if (nama.length < 2) f.nama = 'Isi nama.'; if (!p.id || p.sandi) { var ms = SM.cekSandiBaru(p.sandi); if (ms) f.sandi = ms; }
  if (db.all('PENGGUNA').some(function (u) { return u.username === un && u.id !== p.id; })) f.username = 'Username sudah dipakai.'; if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi data akun.', f);
  var peran = p.peran === 'pemilik' ? 'pemilik' : 'staf', aktif = p.aktif === false || p.aktif === '' ? '' : 'YA', id = p.id; if (id === ctx.u.id && (peran !== 'pemilik' || !aktif)) throw SM.galat('ISIAN', 'Anda tidak bisa menurunkan akses akun sendiri.');
  if (id) { if (!db.get('PENGGUNA', id)) throw SM.galat('ISIAN', 'Akun tidak ditemukan.'); db.update('PENGGUNA', id, { username: un, nama: nama, peran: peran, aktif: aktif }); if (id !== ctx.u.id) SM.env.setProp('REV_' + id, Date.now()); }
  else { id = SM.env.uuid(); db.insert('PENGGUNA', [{ id: id, username: un, nama: nama, peran: peran, aktif: aktif, dibuat: SM.env.now(), terakhir_masuk: '' }]); }
  if (p.sandi) SM.simpanSandi('AKUN_' + id, p.sandi); SM.catat(ctx, 'akun', ctx.u.nama + ' menyimpan akun ' + nama + ' (' + peran + ')'); return { id: id };
});

/* ============================================================ MESIN DOKUMEN */
SM.pindai = function (teks) { var o = {}, r = /\{\{\s*([A-Z0-9_]+)\s*(?:\|([^}]*))?\}\}/g, m; while ((m = r.exec(String(teks || '')))) { if (!o[m[1]]) o[m[1]] = { kunci: m[1], tipe: '' }; var x = (m[2] || '').trim(); if (/^(rupiah|ribuan|terbilang)/.test(x)) o[m[1]].tipe = 'angka'; if (/^tanggal/.test(x)) o[m[1]].tipe = 'tanggal'; if (/^bawaan:/.test(x)) o[m[1]].bawaan = x.slice(7); } return Object.keys(o).map(function (k) { var b = o[k]; if (!b.tipe) b.tipe = /TANGGAL|TGL/.test(k) ? 'tanggal' : /ALAMAT|KETENTUAN|KETERANGAN|ISI/.test(k) ? 'panjang' : 'teks'; b.label = k.toLowerCase().replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }).replace(/\bhp\b/i, 'HP').replace(/^No /, 'Nomor '); b.sistem = SM.BIDANG_SISTEM.indexOf(k) > -1; return b; }); };
SM.isiDok = function (teks, v) {
  return String(teks || '').replace(/\{\{\s*([A-Z0-9_]+)\s*(?:\|([^}]*))?\}\}/g, function (m, k, mod) {
    var x = v[k]; mod = (mod || '').trim(); if (x === '' || x == null) x = /^bawaan:/.test(mod) ? mod.slice(7) : (mod === 'rupiah' || mod === 'terbilang' || mod === 'ribuan') ? 0 : '-';
    if (mod === 'rupiah') return SM.rp(x); if (mod === 'ribuan') return SM.ribuan(x); if (/^terbilang/.test(mod)) return SM.terbilang(x) + ' rupiah'; if (mod === 'kapital') return String(x).toUpperCase(); if (/^tanggal/.test(mod)) return SM.tglPanjang(x); return String(x);
  });
};
SM.templat = function () { return SM.env.db.all('TEMPLATE_DOK').filter(function (t) { return t.aktif !== 'TIDAK'; }).map(function (t) { var b = SM.TEMPLATE_BAWAAN.filter(function (x) { return x.id === t.id; })[0]; return { id: t.id, kode: t.kode, nama: t.nama, engine: t.engine || 'bawaan', file_id: t.file_id, isi: t.isi, ref: b ? b.ref : 'jual', bidang: t.engine === 'docs' ? SM.json(t.bidang, []) : SM.pindai(t.isi) }; }); };
SM.aksi('dok.list', S_, false, function (ctx) { var d = SM.env.db.all('DOKUMEN').slice().reverse().slice(0, 300).map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== 'isi' && k !== 'data') o[k] = r[k]; }); return o; }), db = SM.env.db; return { dokumen: d, templat: SM.templat(), adaPin: !!SM.env.prop('PIN_' + ctx.u.id), rujukan: { jual: db.all('PENJUALAN').slice().sort(function (a, b) { return a.tgl < b.tgl ? 1 : -1; }).slice(0, 60).map(function (j) { return { id: j.id, label: j.unit_nama + ' — ' + j.pembeli + ' (' + SM.tglPanjang(j.tgl) + ')' }; }), booking: db.all('BOOKING').filter(function (b) { return b.status !== 'Batal'; }).slice().sort(terbaru_).slice(0, 60).map(function (b) { return { id: b.id, label: b.kode + ' — ' + b.nama + ' (' + b.unit_nama + ')' }; }) } }; });
SM.dataDok = function (t, refId) {
  var db = SM.env.db, s = SM.setelan(), v = { SHOWROOM: s.nama, ALAMAT_SHOWROOM: s.alamat, KETENTUAN_BOOKING: s.ketentuan_booking, LAMA_GARANSI: s.lama_garansi, KETENTUAN_GARANSI: s.ketentuan_garansi, TANGGAL: SM.env.now().slice(0, 10) };
  var r = refId && db.get(t.ref === 'booking' ? 'BOOKING' : 'PENJUALAN', refId); if (!r) return v;
  var u = db.get('UNIT', r.unit_id) || {}; v.UNIT = r.unit_nama; v.HP_PEMBELI = r.hp; v.NOPOL = u.nopol || ''; v.NO_RANGKA = u.no_rangka || ''; v.NO_MESIN = u.no_mesin || ''; v.KM = u.km || ''; v.SURAT = u.surat || '';
  if (t.ref === 'booking') { v.NAMA_PEMBELI = r.nama; v.NOMINAL = r.nominal; v.HARGA = u.harga || ''; }
  else { v.NAMA_PEMBELI = r.pembeli; v.ALAMAT_PEMBELI = r.alamat; v.HARGA = r.harga_jual; v.BOOKING = r.booking_nominal || 0; v.TUKAR = r.tukar_nilai || 0; v.DIBAYAR = r.harga_jual - (r.booking_nominal || 0) - (r.tukar_nilai || 0); v.TANGGAL = r.tgl; }
  return v;
};
SM.aksi('dok.siapkan', S_, false, function (ctx, p) { var t = SM.templat().filter(function (x) { return x.id === p.template_id; })[0]; if (!t) throw SM.galat('ISIAN', 'Template tidak ditemukan.'); return { templat: t, nilai: SM.dataDok(t, p.ref_id) }; });
SM.aksi('dok.buat', S_, true, function (ctx, p) {
  var t = SM.templat().filter(function (x) { return x.id === p.template_id; })[0]; if (!t) throw SM.galat('ISIAN', 'Template tidak ditemukan.');
  var v = SM.dataDok(t, p.ref_id), masuk = p.nilai || {}, kosong = {}; t.bidang.forEach(function (b) { if (b.sistem) return; if (masuk[b.kunci] !== undefined) v[b.kunci] = b.tipe === 'angka' ? SM.angka(masuk[b.kunci]) : SM.teks(masuk[b.kunci], 1500); });
  if (t.kode === 'GRS') ['LAMA_GARANSI', 'KETENTUAN_GARANSI'].forEach(function (k) { if (!v[k]) kosong[k] = 'Wajib diisi untuk surat garansi.'; }); if (!v.NAMA_PEMBELI && t.bidang.some(function (b) { return b.kunci === 'NAMA_PEMBELI'; })) kosong.NAMA_PEMBELI = 'Wajib diisi.'; if (Object.keys(kosong).length) throw SM.galat('ISIAN', 'Lengkapi isian dokumen dulu.', kosong);
  var d = { id: SM.env.uuid(), template_id: t.id, kode_jenis: t.kode, nama_jenis: t.nama, nomor: '', status: 'DRAF', judul: (v.NAMA_PEMBELI || '') + (v.UNIT ? ' — ' + v.UNIT : ''), ref_jenis: t.ref, ref_id: p.ref_id || '', data: JSON.stringify(v), isi: t.engine === 'docs' ? '' : t.isi, penandatangan: '', kode_verifikasi: '', hash: '', url_pdf: '', alasan: '', oleh: ctx.u.nama, dibuat: SM.env.now(), terbit: '' };
  SM.env.db.insert('DOKUMEN', [d]); SM.catat(ctx, 'dokumen', ctx.u.nama + ' membuat draf ' + t.nama + ' untuk ' + (v.NAMA_PEMBELI || '-')); return { id: d.id };
});
SM.aksi('dok.lihat', S_, false, function (ctx, p) { var d = SM.env.db.get('DOKUMEN', p.id); if (!d) throw SM.galat('ISIAN', 'Dokumen tidak ditemukan.'); var o = {}; Object.keys(d).forEach(function (k) { o[k] = d[k]; }); o.data = SM.json(d.data, {}); return o; });
SM.ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
SM.aksi('dok.terbit', P_, true, function (ctx, p) {
  var d = SM.env.db.get('DOKUMEN', p.id); if (!d || d.status !== 'DRAF') throw SM.galat('ISIAN', 'Hanya draf yang bisa diterbitkan.'); if (!SM.env.prop('PIN_' + ctx.u.id)) throw SM.galat('PIN_BELUM', 'Buat PIN tanda tangan dulu di menu Akun Saya.');
  SM.cobaan('pin_' + ctx.u.id, function () { return SM.cekSandi('PIN_' + ctx.u.id, String(p.pin || '')); }, 'PIN salah.');
  var kini = SM.env.now(), th = kini.slice(0, 4), k = 'NOMOR_' + d.kode_jenis + '_' + th, n = (Number(SM.env.prop(k)) || 0) + 1; SM.env.setProp(k, n);
  var nomor = ('00' + n).slice(-3) + '/' + d.kode_jenis + '/SM/' + SM.ROMAWI[+kini.slice(5, 7) - 1] + '/' + th, kode = SM.env.sha(SM.env.uuid() + d.id).toUpperCase().slice(0, 20), v = SM.json(d.data, {}); v.NOMOR = nomor; v.KODE_VERIFIKASI = kode; v.NAMA_PEJABAT = ctx.u.nama;
  var data = JSON.stringify(v); SM.env.db.update('DOKUMEN', d.id, { nomor: nomor, status: 'TERBIT', data: data, penandatangan: ctx.u.nama, kode_verifikasi: kode, hash: SM.env.sha(nomor + '|' + kode + '|' + data + '|' + d.isi), terbit: kini }); SM.catat(ctx, 'dokumen', ctx.u.nama + ' menerbitkan ' + d.nama_jenis + ' ' + nomor); return { nomor: nomor, kode: kode, docs: !d.isi };
});
SM.aksi('dok.tarik', P_, true, function (ctx, p) { var d = SM.env.db.get('DOKUMEN', p.id), a = SM.teks(p.alasan, 200); if (!d) return null; if (d.status === 'DRAF') { SM.env.db.hapus('DOKUMEN', d.id); return null; } if (!a) throw SM.galat('ISIAN', 'Tulis alasan penarikan.', { alasan: 'Wajib diisi.' }); SM.env.db.update('DOKUMEN', d.id, { status: 'DITARIK', alasan: a }); SM.catat(ctx, 'dokumen', ctx.u.nama + ' menarik ' + d.nomor + ': ' + a); return null; });
SM.aksi('dok.templatSimpan', P_, true, function (ctx, p) { var t = SM.env.db.get('TEMPLATE_DOK', p.id), b = SM.TEMPLATE_BAWAAN.filter(function (x) { return x.id === p.id; })[0]; if (!t) throw SM.galat('ISIAN', 'Template tidak ditemukan.'); var isi = p.reset && b ? b.isi : String(p.isi || '').slice(0, 8000); if (isi.length < 20) throw SM.galat('ISIAN', 'Isi template terlalu pendek.'); SM.env.db.update('TEMPLATE_DOK', t.id, { isi: isi, diubah: SM.env.now() }); SM.catat(ctx, 'dokumen', ctx.u.nama + ' mengubah template ' + t.nama); return null; });
SM.aksi('pin.simpan', P_, true, function (ctx, p) { if (!/^\d{6}$/.test(String(p.pin || ''))) throw SM.galat('ISIAN', 'PIN harus 6 angka.', { pin: 'Harus 6 angka.' }); SM.cobaan('ganti_' + ctx.u.id, function () { return SM.cekSandi('AKUN_' + ctx.u.id, String(p.sandi || '')); }, 'Kata sandi salah.'); SM.simpanSandi('PIN_' + ctx.u.id, String(p.pin)); SM.catat(ctx, 'akun', ctx.u.nama + ' mengganti PIN tanda tangan'); return null; });

/* ============================================================ PENGATURAN & SISTEM (pemilik saja) */
SM.RAHASIA_BOLEH = ['FONNTE_TOKEN'];
/* Titik peta dari link Google Maps: koordinat (lat,lng) atau nama tempat. Dipakai peta tertanam di bagian Lokasi. */
SM.titikPeta = function (u) {
  u = String(u || ''); var m = u.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/) || (function (e) { return e ? [e[0], e[2], e[1]] : null; })(u.match(/!2d(-?\d{1,3}\.\d+)!3d(-?\d{1,2}\.\d+)/)) || u.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/) || u.match(/[?&](?:q|query|ll|center|destination)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i);
  if (m) return (+m[1]).toFixed(6) + ',' + (+m[2]).toFixed(6);
  m = u.match(/\/maps\/place\/([^/@?]+)/) || u.match(/[?&](?:q|query)=([^&]+)/); if (!m) return '';
  try { return decodeURIComponent(m[1].replace(/\+/g, ' ')).replace(/[<>"]/g, '').trim().slice(0, 120); } catch (e) { return ''; }
};
SM.titikSah = function (t) { t = String(t || '').trim(); return /^-?\d{1,2}\.\d+,-?\d{1,3}\.\d+$/.test(t) || (t.length <= 120 && !/[<>"]/.test(t)) ? t : ''; };
SM.POLA_PETA = /^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|share\.google\/|g\.co\/kgs\/)/i;
SM.POLA_SEMAT = /^https:\/\/www\.google\.com\/maps\/embed\?pb=[^\s"'<>]+$/i;
/* Isian lokasi boleh berupa link Bagikan atau kode "Sematkan peta" (<iframe src="...">). Hasil: { url, semat } atau { salah }. */
SM.bacaPeta = function (v) {
  v = String(v == null ? '' : v).trim(); if (!v) return { url: '', semat: '' };
  var m = v.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i); if (m) v = m[1].replace(/&amp;/g, '&'); else if (/</.test(v)) return { salah: 'Kode sematan tidak dikenali. Salin ulang dari Google Maps > Bagikan > Sematkan peta.' };
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v; v = v.replace(/^http:/i, 'https:');
  if (SM.POLA_SEMAT.test(v)) { var t = SM.titikPeta(v); return { url: /^-?\d/.test(t) ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t) : '', semat: v.slice(0, 3000), titik: t }; }
  if (v.length > 1000 || !SM.POLA_PETA.test(v)) return { salah: 'Tempel link Google Maps (Bagikan > Salin link) atau kode Sematkan peta.' };
  return { url: v, semat: '' };
};
/* Akun media sosial: terima link apa pun dari tombol Bagikan / bilah alamat, atau nama akun. Simpan nama akun bila bisa, link lengkap bila perlu. */
SM.akunSosmed = function (k, v) {
  v = String(v == null ? '' : v).trim().replace(/^@/, ''); if (!v) return { nilai: '' };
  var ig = k === 'instagram', host = ig ? /^(https?:\/\/)?((www|m)\.)?(instagram\.com|instagr\.am)\//i : /^(https?:\/\/)?((www|m|web|mbasic|id-id)\.)?(facebook\.com|fb\.com)\//i;
  if (!ig && /^(https?:\/\/)?fb\.me\/[A-Za-z0-9._-]+/i.test(v)) return { nilai: 'https://fb.me/' + v.replace(/^(https?:\/\/)?fb\.me\//i, '').replace(/[?#].*$/, '') };
  if (host.test(v)) {
    var jalur = v.replace(host, ''), bag = jalur.replace(/[?#].*$/, '').split('/').filter(Boolean);
    if (ig) { if (!bag.length || /^(p|reel|reels|stories|explore|tv)$/i.test(bag[0])) return { salah: 'Tempel link profil Instagram, bukan link postingan.' }; v = bag[0]; }
    else {
      var pr = jalur.match(/^profile\.php\?(?:[^#]*&)?id=(\d+)/i); if (pr) return { nilai: 'profile.php?id=' + pr[1] };
      if (!bag.length) return { salah: 'Tempel link halaman Facebook showroom.' };
      if (/^(share|groups|people|pages|p|pg)$/i.test(bag[0])) return { nilai: 'https://www.facebook.com/' + bag.slice(0, 4).join('/') + '/' };
      v = bag[0];
    }
  } else if (/^https?:\/\//i.test(v) || /\.(com|id|net)\//i.test(v)) return { salah: ig ? 'Bukan link Instagram.' : 'Bukan link Facebook.' };
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(v)) return { salah: 'Tempel link profil atau nama akun saja (tanpa spasi).' };
  return { nilai: v };
};
SM.linkSosmed = function (k, v) { v = String(v || ''); if (!v) return ''; if (/^https:\/\//.test(v)) return v; return (k === 'instagram' ? 'https://www.instagram.com/' : 'https://www.facebook.com/') + v; };
/* Link pendek (maps.app.goo.gl) tidak memuat koordinat: server membuka alamat tujuannya. Dipanggil sebelum menyimpan, di luar kunci tulis. */
SM.aksi('peta.titik', P_, false, function (ctx, p) {
  var b = SM.bacaPeta(SM.teks(p.url, 4000)); if (b.salah) throw SM.galat('ISIAN', b.salah, { maps_url: b.salah }); if (b.semat) return { titik: b.titik || '' }; var u = b.url;
  var t = SM.titikPeta(u); if (!t && SM.env.ikutiLink) { try { t = SM.titikPeta(SM.env.ikutiLink(u)); } catch (e) { t = ''; } } return { titik: t };
});
SM.aksi('pengaturan.data', P_, false, function (ctx) { var s = SM.setelan(); return { setelan: s, matriks: SM.matriks(s), adaPin: !!SM.env.prop('PIN_' + ctx.u.id), rahasia: SM.RAHASIA_BOLEH.map(function (k) { return { kunci: k, ada: SM.env.adaRahasia(k), samar: SM.env.samarRahasia(k) }; }) }; });
SM.aksi('pengaturan.simpan', P_, true, function (ctx, p) {
  var db = SM.env.db, kini = SM.env.now(), d = p.setelan || {}, f = {}, berubah = []; if (d.wa !== undefined) { d.wa = SM.hp62(d.wa); if (!/^628\d{8,11}$/.test(d.wa)) f.wa = 'Nomor WhatsApp belum benar.'; } if (d.wa_admin) { d.wa_admin = SM.hp08(d.wa_admin); if (!SM.hpValid(d.wa_admin)) f.wa_admin = 'Nomor belum benar.'; }
  /* Akun media sosial: boleh tempel link profil atau nama akun. Simpan nama akunnya saja (profile.php?id= tetap utuh). */
  ['instagram', 'facebook'].forEach(function (k) { if (d[k] === undefined) return; var h = SM.akunSosmed(k, SM.teks(d[k], 300)); if (h.salah) f[k] = h.salah; else d[k] = h.nilai; });
  /* Tautan toko & peta: boleh tempel link lengkap. Kosong = tidak ditampilkan. */
  var pola = { shopee: /^https:\/\/(([a-z0-9-]+\.)?shopee\.(co\.id|com)|([a-z0-9-]+\.)?shp\.ee)\//i, tokopedia: /^https:\/\/([a-z0-9-]+\.)?tokopedia\.(com|link)\//i };
  var pesan = { shopee: 'Tempel link toko Shopee, mis. https://shopee.co.id/namatoko', tokopedia: 'Tempel link toko Tokopedia, mis. https://www.tokopedia.com/namatoko' };
  Object.keys(pola).forEach(function (k) { if (d[k] === undefined) return; var v = SM.teks(d[k], 500).trim(); if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v; if (v && !pola[k].test(v)) { f[k] = pesan[k]; return; } d[k] = v; }); ['booking_fee', 'target_bulanan', 'batas_mengendap'].forEach(function (k) { if (d[k] !== undefined) { d[k] = String(SM.angka(d[k])); if (d[k] === '0') f[k] = 'Isi angka lebih dari 0.'; } });
  if (d.maps_url !== undefined) { var pt = SM.bacaPeta(SM.teks(d.maps_url, 4000)); if (pt.salah) f.maps_url = pt.salah; else { d.maps_url = pt.url; d.maps_embed = pt.semat; d.maps_titik = pt.semat ? (pt.titik || '') : pt.url ? (SM.titikPeta(pt.url) || SM.titikSah(d.maps_titik)) : ''; } } else { delete d.maps_titik; delete d.maps_embed; }
  if (Object.keys(f).length) throw SM.galat('ISIAN', 'Periksa lagi pengaturan.', f); if (d.wa || d.instagram || d.facebook) d.kontak_contoh = '';
  Object.keys(d).forEach(function (k) { if (!(k in SM.SETELAN)) return; var v = SM.teks(typeof d[k] === 'object' ? JSON.stringify(d[k]) : d[k], 6000), r = db.get('PENGATURAN', k); if (r && String(r.nilai) === v) return; berubah.push(k); if (r) db.update('PENGATURAN', k, { nilai: v, diubah: kini }); else db.insert('PENGATURAN', [{ id: k, nilai: v, diubah: kini }]); });
  if (berubah.length) SM.catat(ctx, 'pengaturan', ctx.u.nama + ' mengubah pengaturan'); return { berubah: berubah.length };
});
SM.aksi('rahasia.simpan', P_, true, function (ctx, p) { if (SM.RAHASIA_BOLEH.indexOf(p.kunci) < 0) throw SM.galat('DILARANG', 'Kunci ini tidak boleh diubah dari sini.'); var v = String(p.nilai || '').trim(); if (!v) return null; SM.env.setProp(p.kunci, v === '__HAPUS__' ? '' : v); SM.catat(ctx, 'pengaturan', ctx.u.nama + ' memperbarui token WhatsApp'); return null; });
SM.aksi('sistem.monitor', P_, false, function () { return SM.env.monitor(); });
SM.TRANSAKSI = ['UNIT', 'BOOKING', 'TUKAR', 'PENJUALAN', 'KONTAK', 'INTERAKSI', 'TUGAS', 'ANTREAN', 'BLAST', 'DOKUMEN', 'AKTIVITAS'];
SM.aksi('sistem.kosongkan', P_, true, function (ctx, p) { if (p.yakin !== 'HAPUS') throw SM.galat('ISIAN', 'Ketik HAPUS untuk melanjutkan.', { yakin: 'Ketik HAPUS.' }); SM.TRANSAKSI.forEach(function (t) { SM.env.db.ganti(t, []); }); SM.catat(ctx, 'sistem', ctx.u.nama + ' mengosongkan data. Aplikasi siap dipakai.'); return null; });
SM.aksi('sistem.demo', P_, true, function (ctx, p) { if (p.yakin !== 'RESET') throw SM.galat('ISIAN', 'Ketik RESET untuk melanjutkan.', { yakin: 'Ketik RESET.' }); var d = SM.dataDemo(SM.env.now(), ctx.u); SM.TRANSAKSI.forEach(function (t) { SM.env.db.ganti(t, d[t] || []); }); SM.catat(ctx, 'sistem', ctx.u.nama + ' mengembalikan data demo'); return null; });

/* ============================================================ MIGRASI / IMPOR (upsert, aman diulang) */
SM.IMPOR = {
  UNIT: { label: 'Stok unit', kunci: function (r) { return [r.kode, r.nopol, [r.nama, r.tahun, r.km].join('|').toLowerCase()]; }, wajib: ['nama', 'harga'], ubah: ['harga', 'km', 'warna', 'pajak', 'surat', 'mesin', 'bodi', 'deskripsi', 'harga_modal', 'nopol'], kolom: ['nama', 'merek', 'tipe', 'kategori', 'tahun', 'km', 'warna', 'cc', 'pajak', 'surat', 'mesin', 'bodi', 'harga', 'harga_modal', 'status', 'nopol', 'no_rangka', 'no_mesin', 'tgl_masuk', 'deskripsi', 'kode'] },
  KONTAK: { label: 'Kontak pembeli', kunci: function (r) { return [SM.hp08(r.hp)]; }, wajib: ['nama', 'hp'], ubah: ['nama', 'email', 'minat', 'catatan'], kolom: ['nama', 'hp', 'email', 'segmen', 'sumber', 'minat', 'catatan', 'tag', 'dibuat'] },
  PENJUALAN: { label: 'Riwayat penjualan', kunci: function (r) { return [r.kode, [r.unit_nama, r.tgl, r.pembeli].join('|').toLowerCase()]; }, wajib: ['unit_nama', 'harga_jual', 'tgl'], ubah: [], kolom: ['unit_nama', 'merek', 'kategori', 'pembeli', 'hp', 'harga_jual', 'harga_modal', 'sumber', 'tgl', 'hari_laku', 'alamat', 'catatan', 'kode'] }
};
SM.SINONIM = { nama: 'nama motor|unit|motor|nama unit|nama lengkap|nama pembeli', unit_nama: 'unit|motor|nama motor|nama unit', pembeli: 'nama pembeli|nama|customer', hp: 'no hp|nomor hp|telepon|no telp|wa|whatsapp|no wa|nomor wa', harga: 'harga jual|harga cash|harga', harga_jual: 'harga jual|harga|harga cash|total', harga_modal: 'modal|harga beli|harga modal', km: 'kilometer|odometer|km', tgl: 'tanggal|tanggal jual|tgl jual', tgl_masuk: 'tanggal masuk|tgl beli', merek: 'merk|brand', nopol: 'plat|no polisi|nomor polisi', no_rangka: 'nomor rangka|norangka', no_mesin: 'nomor mesin|nomesin', surat: 'kelengkapan|surat surat', catatan: 'keterangan|note|catatan' };
SM.tebakPeta = function (target, header) { var n = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }, H = header.map(n), o = {}; SM.IMPOR[target].kolom.forEach(function (k) { var c = [n(k)].concat((SM.SINONIM[k] || '').split('|').filter(Boolean)), i = -1; for (var j = 0; j < c.length && i < 0; j++) i = H.indexOf(c[j]); o[k] = i > -1 ? header[i] : ''; }); return o; };
SM.tgl = function (v) { v = String(v || '').trim(); var m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2); m = v.match(/^(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{4})/); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; };
SM.impor = function (ctx, target, rows, peta, coba) {
  var I = SM.IMPOR[target], db = SM.env.db; if (!I) throw SM.galat('ISIAN', 'Tujuan impor tidak dikenal.'); if (rows.length > 5000) throw SM.galat('ISIAN', 'Maksimal 5.000 baris sekali impor.');
  var ada = {}, res = { baru: 0, ubah: 0, lewat: 0, galat: [] }, tambah = [], lihat = {}, kini = SM.env.now(); db.all(target).forEach(function (r) { I.kunci(r).forEach(function (k) { if (k) ada[k] = r; }); });
  rows.forEach(function (src, i) {
    var r = {}; I.kolom.forEach(function (k) { var v = peta[k] ? src[peta[k]] : ''; if (SM.ANGKA[k]) v = SM.angka(v); else if (k === 'hp') v = SM.hp08(v); else if (/^tgl|dibuat/.test(k)) v = SM.tgl(v); else v = SM.teks(v, 500); r[k] = v; });
    var kurang = I.wajib.filter(function (k) { return !r[k]; }); if (kurang.length) { res.lewat++; if (res.galat.length < 8) res.galat.push('Baris ' + (i + 2) + ': ' + kurang.join(', ') + ' kosong atau tidak terbaca'); return; }
    var kk = I.kunci(r).filter(Boolean); if (kk.some(function (k) { return lihat[k]; })) { res.lewat++; return; } kk.forEach(function (k) { lihat[k] = 1; }); var a = kk.map(function (k) { return ada[k]; }).filter(Boolean)[0];
    if (a) { var p = {}; I.ubah.forEach(function (f) { if (r[f] && String(a[f]) !== String(r[f])) p[f] = r[f]; }); if (Object.keys(p).length) { res.ubah++; if (!coba) db.update(target, a.id, p); } else res.lewat++; return; }
    res.baru++; if (coba) return; r.id = SM.env.uuid();
    if (target === 'UNIT') { r.kode = r.kode || SM.kodeBaru('U'); r.merek = SM.MEREK.filter(function (m) { return (r.merek + ' ' + r.nama).toLowerCase().indexOf(m.toLowerCase()) > -1; })[0] || 'Lainnya'; r.kategori = SM.pilih(r.kategori, SM.KATEGORI, 'Matic'); r.status = SM.pilih(r.status.toUpperCase(), SM.STATUS_UNIT, 'TERSEDIA'); r.pajak = /mati|off/i.test(r.pajak) ? 'Mati' : 'Hidup'; r.surat = r.surat || SM.SURAT[0]; r.foto = '[]'; r.tgl_masuk = r.tgl_masuk || kini.slice(0, 10); r.dibuat = r.diubah = kini; }
    if (target === 'KONTAK') { r.segmen = SM.pilih(r.segmen, ['Prospek', 'Tukar tambah', 'Booking', 'Pembeli'], 'Prospek'); r.sumber = SM.pilih(r.sumber, SM.SUMBER, 'WhatsApp'); r.dibuat = r.dibuat || kini; r.terakhir = r.diubah = kini; }
    if (target === 'PENJUALAN') { r.kode = r.kode || SM.kodeBaru('JL'); r.sumber = SM.pilih(r.sumber, SM.SUMBER, 'Datang langsung'); r.merek = r.merek || SM.MEREK.filter(function (m) { return r.unit_nama.toLowerCase().indexOf(m.toLowerCase()) > -1; })[0] || 'Lainnya'; r.dibuat = kini; r.oleh = 'Impor'; }
    tambah.push(r);
  });
  if (!coba) { if (tambah.length) db.insert(target, tambah); SM.catat(ctx, 'sistem', ctx.u.nama + ' mengimpor ' + I.label + ': ' + res.baru + ' baru, ' + res.ubah + ' diperbarui'); } return res;
};
SM.aksi('impor.cek', P_, false, function (ctx, p) { return SM.impor(ctx, p.target, p.baris || [], p.peta || {}, true); });
SM.aksi('impor.jalan', P_, true, function (ctx, p) { return SM.impor(ctx, p.target, p.baris || [], p.peta || {}, false); });

if (typeof module !== 'undefined') module.exports = SM;
