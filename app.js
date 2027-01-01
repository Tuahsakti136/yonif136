// ====== Isi bagian tetap (header/footer) dari konfigurasi ======
const $ = s => document.querySelector(s);
const IKON = { instagram: "Instagram", youtube: "YouTube", facebook: "Facebook", x: "X", tiktok: "TikTok", whatsapp: "WhatsApp Channel" };

// Gambar latar header (samar) dari admin; lebih dari satu gambar akan berganti perlahan.
function pasangLatarHeader() {
  const list = (SITE.headerGambar || []).map(g => g && (g.gambar || g)).filter(Boolean);
  if (!list.length) return;
  const latar = document.createElement("div");
  latar.className = "header-latar";
  // Versi kecil gambar dibuat otomatis saat situs diterbitkan (folder kecil/); kalau belum ada, pakai gambar asli.
  const kecil = g => /^https?:/.test(g) ? g : `kecil/hdr-${g.split("/").pop().replace(/\.[^.]+$/, "")}.jpg`;
  latar.innerHTML = list.map((g, i) => { const asli = rapikanGambar(g); return `<img src="${esc(kecil(asli))}" onerror="this.onerror=null;this.src='${esc(asli)}'" alt="" class="${i === 0 ? "on" : ""}">`; }).join("");
  $("header.utama").prepend(latar);
  if (list.length > 1) {
    let i = 0;
    const imgs = latar.querySelectorAll("img");
    setInterval(() => { imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); }, 6000);
  }
}

// Tanggal & jam berjalan di bar atas, selalu waktu Batam (WIB).
function jalankanJam() {
  const zona = { timeZone: "Asia/Jakarta" };
  const tick = () => {
    const now = new Date();
    $("#hariIni").textContent = now.toLocaleDateString("id-ID", { ...zona, weekday: "long", day: "numeric", month: "long", year: "numeric" });
    $("#jam").textContent = now.toLocaleTimeString("id-ID", { ...zona, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).replace(/\./g, ":") + " WIB";
  };
  tick();
  setInterval(tick, 1000);
}

function isiBagianTetap() {
pasangLatarHeader();
$("#namaSitus").textContent = SITE.nama;
$("#taglineSitus").textContent = SITE.tagline;
$("#namaFooter").textContent = SITE.nama;
$("#namaCopy").textContent = SITE.nama;
$("#mottoFooter").textContent = SITE.motto;
$("#alamatFooter").textContent = SITE.alamat;
$("#kontakFooter").innerHTML = `Telp: ${esc(SITE.telepon)}<br>Email: ${esc(SITE.email)}`;
$("#tahun").textContent = new Date().getFullYear();
jalankanJam();
const sos = Object.entries(SITE.sosmed || {}).filter(([k, u]) => u && IKON[k]);
const ikonSos = ([k, u]) => `<a class="ik-${k}" href="${esc(u)}" target="_blank" rel="noopener" title="${IKON[k]}" aria-label="${IKON[k]}"><i class="fa-brands fa-${k === "x" ? "x-twitter" : k}"></i></a>`;
$("#sosmedAtas").innerHTML = sos.map(ikonSos).join("");
$("#sosmedFooter").innerHTML = sos.map(ikonSos).join("");
$("#katFooter").innerHTML = KATEGORI.map(k => `<li><a href="#/berita?kategori=${encodeURIComponent(k)}">${k}</a></li>`).join("");
$("#tickerIsi").innerHTML = BERITA.slice(0, 5).map(b => `<a href="/berita/${b.id}">◆ ${esc(b.judul)}</a>`).join("");
}

addEventListener("scroll", () => $("#keAtas").classList.toggle("on", scrollY > 500));

// ====== Komponen ======
const kartu = b => `
  <a class="kartu" href="/berita/${b.id}">
    <div class="gbr"><img src="${esc(b.gambar)}" alt="" loading="lazy"><span class="badge">${esc(b.kategori)}</span></div>
    <div class="isi">
      <span class="tgl">${formatTanggal(b.tanggal)}</span>
      <h3>${esc(b.judul)}</h3>
      <p>${esc(b.ringkasan)}</p>
    </div>
  </a>`;

const sidebar = () => `
  <aside>
    <div class="widget">
      <h3>Berita Populer</h3>
      ${BERITA.slice(0, 5).map(b => `
        <a class="mini" href="/berita/${b.id}">
          <img src="${esc(b.gambar)}" alt="" loading="lazy">
          <div><h4>${esc(b.judul)}</h4><span class="tgl">${formatTanggal(b.tanggal)}</span></div>
        </a>`).join("")}
    </div>
    <div class="widget">
      <h3>Kategori</h3>
      ${KATEGORI.map(k => `<a class="tag" href="#/berita?kategori=${encodeURIComponent(k)}">${k}</a>`).join("")}
    </div>
    <div class="widget" style="background:var(--hijau);color:#fff">
      <h3 style="color:var(--emas-2)">Layanan Pengaduan</h3>
      <p style="font-size:14px;margin-bottom:12px">Sampaikan aspirasi, saran, dan pengaduan Anda kepada kami.</p>
      <a class="btn emas" href="#/kontak">Kirim Pengaduan</a>
    </div>
  </aside>`;

const judulHalaman = (judul, crumb) => `
  <div class="halaman-judul"><div class="wrap">
    <div class="breadcrumb" style="color:#cfd3c4"><a href="#/" style="color:var(--emas-2)">Beranda</a> / ${crumb || judul}</div>
    <h1>${judul}</h1>
  </div></div>`;

// ====== Halaman ======
function halBeranda() {
  const slide = BERITA.slice(0, 4);
  return `
  <div class="hero" id="hero">
    ${slide.map((b, i) => `
      <div class="slide ${i === 0 ? "on" : ""}">
        <img src="${esc(b.gambar)}" alt="">
        <div class="cap"><div class="wrap">
          <span class="badge">${esc(b.kategori)}</span>
          <h2><a href="/berita/${b.id}">${esc(b.judul)}</a></h2>
          <span style="opacity:.8;font-size:14px">${formatTanggal(b.tanggal)}</span>
        </div></div>
      </div>`).join("")}
    <button class="panah kiri" onclick="geser(-1)" aria-label="Sebelumnya">‹</button>
    <button class="panah kanan" onclick="geser(1)" aria-label="Berikutnya">›</button>
    <div class="dots">${slide.map((_, i) => `<button class="${i === 0 ? "on" : ""}" onclick="keSlide(${i})" aria-label="Slide ${i + 1}"></button>`).join("")}</div>
  </div>

  <section><div class="wrap layout">
    <div>
      <div class="judul-seksi"><h2>Berita Terkini</h2><a href="#/berita">Lihat semua →</a></div>
      <div class="grid-berita">${BERITA.slice(0, 6).map(kartu).join("")}</div>
    </div>
    ${sidebar()}
  </div></section>

  <section class="pintasan"><div class="wrap">
    <div class="judul-seksi"><h2>Layanan & Informasi</h2></div>
    <div class="grid-pintas">
      <a class="pintas" href="#/informasi"><div class="ikon">📋</div><b>Informasi Publik</b><small>PPID</small></a>
      <a class="pintas" href="#/berita?kategori=Operasi"><div class="ikon">🎖️</div><b>Satgas</b><small>Kegiatan operasi</small></a>
      <a class="pintas" href="#/kontak"><div class="ikon">📨</div><b>Pengaduan</b><small>Aspirasi masyarakat</small></a>
      <a class="pintas" href="#/galeri"><div class="ikon">📷</div><b>Galeri Foto</b><small>Dokumentasi</small></a>
      <a class="pintas" href="#/video"><div class="ikon">🎬</div><b>Video</b><small>Kanal resmi</small></a>
    </div>
  </div></section>

  <section><div class="wrap">
    <div class="judul-seksi"><h2>Video</h2><a href="#/video">Lihat semua →</a></div>
    <div class="grid-video">${VIDEO.slice(0, 3).map(videoItem).join("")}</div>
  </div></section>

  <section style="padding-top:0"><div class="wrap">
    <div class="judul-seksi"><h2>Galeri Foto</h2><a href="#/galeri">Lihat semua →</a></div>
    <div class="grid-galeri">${BERITA.slice(0, 8).map(b => `<img src="${esc(b.gambar)}" alt="${esc(b.judul)}" loading="lazy" onclick="zoom(this.src)">`).join("")}</div>
  </div></section>`;
}

const kodeIG = u => {
  const m = String(u || "").match(/instagram\.com\/(?:[^/?#]+\/)?(reels?|p|tv)\/([A-Za-z0-9_-]+)/);
  return m ? { jenis: m[1] === "reels" ? "reel" : m[1], kode: m[2] } : null;
};
const videoItem = v => {
  const judul = esc(v.judul);
  if (v.youtubeId) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.youtubeId)}" title="${judul}" allowfullscreen loading="lazy"></iframe><p>${judul}</p></div>`;
  const ig = kodeIG(v.instagram);
  if (ig) return `<div class="video ig"><iframe src="https://www.instagram.com/${ig.jenis}/${ig.kode}/embed" title="${judul}" allowfullscreen loading="lazy" scrolling="no"></iframe><p>${judul}</p><a class="buka-ig" href="https://www.instagram.com/${ig.jenis}/${ig.kode}/" target="_blank" rel="noopener"><i class="fa-brands fa-instagram"></i> Buka di Instagram</a></div>`;
  return "";
};

function halDaftarBerita(params) {
  const kat = params.get("kategori");
  const q = (params.get("q") || "").toLowerCase();
  const hal = +params.get("hal") || 1;
  const PER = 6;
  let list = BERITA;
  if (kat) list = list.filter(b => b.kategori === kat);
  if (q) list = list.filter(b => (b.judul + " " + b.ringkasan + " " + b.isi).toLowerCase().includes(q));
  const total = Math.ceil(list.length / PER);
  const potong = list.slice((hal - 1) * PER, hal * PER);
  const judul = kat ? `Kategori: ${esc(kat)}` : q ? `Hasil pencarian "${esc(q)}"` : "Berita";
  const linkHal = n => { const p = new URLSearchParams(params); p.set("hal", n); return `#/berita?${p}`; };
  return `${judulHalaman(judul)}
  <section><div class="wrap layout">
    <div>
      ${potong.length ? `<div class="grid-berita">${potong.map(kartu).join("")}</div>` : `<div class="kosong">Berita tidak ditemukan.</div>`}
      ${total > 1 ? `<div class="paging">${Array.from({ length: total }, (_, i) => `<button class="${i + 1 === hal ? "on" : ""}" onclick="location.hash='${linkHal(i + 1)}'">${i + 1}</button>`).join("")}</div>` : ""}
    </div>
    ${sidebar()}
  </div></section>`;
}

function halDetail(id) {
  const b = BERITA.find(x => String(x.id) === id);
  if (!b) return `<div class="kosong">Berita tidak ditemukan. <a href="#/berita">Kembali</a></div>`;
  const terkait = BERITA.filter(x => x.kategori === b.kategori && x.id !== b.id).slice(0, 3);
  // Link khusus berita (/berita/id) — saat dibagikan, WhatsApp/Facebook menampilkan foto & ringkasan berita ini.
  const linkBerita = `${location.origin}/berita/${encodeURIComponent(b.id)}`;
  if (location.pathname !== `/berita/${encodeURIComponent(b.id)}`) history.replaceState(null, "", linkBerita);
  document.title = `${b.judul} - Yonif 136/Tuah Sakti`;
  const url = encodeURIComponent(linkBerita);
  return `
  <section><div class="wrap layout">
    <article class="detail">
      <div class="breadcrumb"><a href="#/">Beranda</a> / <a href="#/berita">Berita</a> / ${esc(b.kategori)}</div>
      <span class="badge">${esc(b.kategori)}</span>
      <h1>${esc(b.judul)}</h1>
      <span class="tgl">${formatTanggal(b.tanggal)} · Admin</span>
      <figure>
        <img class="hero-img" src="${esc(b.gambar)}" alt="${esc(b.keteranganFoto || b.judul)}">
        <figcaption>${esc(b.keteranganFoto || b.judul)}</figcaption>
      </figure>
      <div class="konten">${b.isi.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join("")}</div>
      <div class="bagikan" style="margin-top:20px">
        <b style="margin-right:8px">Bagikan:</b>
        <a href="https://wa.me/?text=${encodeURIComponent(b.judul + "\n" + linkBerita)}" target="_blank" rel="noopener">WhatsApp</a>
        <a href="https://www.facebook.com/sharer/sharer.php?u=${url}" target="_blank" rel="noopener">Facebook</a>
        <a href="https://x.com/intent/post?url=${url}" target="_blank" rel="noopener">X</a>
      </div>
      ${terkait.length ? `<div style="margin-top:36px"><div class="judul-seksi"><h2>Berita Terkait</h2></div><div class="grid-berita">${terkait.map(kartu).join("")}</div></div>` : ""}
    </article>
    ${sidebar()}
  </div></section>`;
}

// Susunan pejabat bertingkat: 1 Danyon, 2 Wadan, 3 Pasi, 4 Danki (dibaca otomatis dari kata awal jabatan).
const tingkatPejabat = j => {
  j = String(j || "").toLowerCase().trim();
  if (/^danyon/.test(j)) return 1;
  if (/^wadan/.test(j)) return 2;
  if (/^(pasi|kasi|kaur)/.test(j)) return 3;
  return 4;
};
const kartuPejabat = p => `<div class="pj"><div class="pj-bingkai">${p.foto
  ? `<img class="pj-foto" src="${esc(rapikanGambar(p.foto))}" alt="${esc(p.nama)}" loading="lazy" onclick="zoom(this.src)">`
  : `<div class="pj-foto kosong">👤</div>`}${p.logo
  ? `<img class="pj-logo" src="${esc(rapikanGambar(p.logo))}" alt="Logo ${esc(p.jabatan)}" loading="lazy">`
  : ""}</div><b>${esc(p.nama)}</b><small>${esc(p.jabatan)}</small></div>`;
function strukturPejabat(daftar) {
  const ukuran = { 1: "besar", 2: "sedang", 3: "kecil", 4: "kecil" };
  return [1, 2, 3, 4].map(t => {
    const l = daftar.filter(p => tingkatPejabat(p.jabatan) === t);
    return l.length ? `<div class="pj-baris ${ukuran[t]}">${l.map(kartuPejabat).join("")}</div>` : "";
  }).join("");
}
// Pindah ke bagian halaman Profil (Sejarah, Visi & Misi, Struktur, Komandan).
function keBagianProfil(id, cepat) {
  const el = id && document.getElementById("profil-" + id);
  if (el) el.scrollIntoView({ behavior: cepat ? "auto" : "smooth", block: "start" });
  else scrollTo({ top: 0 });
}

function halProfil() {
  const P = PROFIL, L = k => P[k] || [];
  return `${judulHalaman("Profil")}
  <section><div class="wrap" id="bagian-profil">
    <div class="sub-profil">
      <a href="#/profil/sejarah">Sejarah</a>
      <a href="#/profil/visi-misi">Visi &amp; Misi</a>
      <a href="#/profil/struktur">Struktur Organisasi</a>
      <a href="#/profil/komandan">Komandan Batalyon</a>
    </div>
    <div class="detail" style="margin-bottom:24px" id="profil-sejarah">
      <h2 style="color:var(--hijau);margin-bottom:10px">Sejarah Singkat</h2>
      <p style="margin-bottom:16px">${esc(P.pengantar)}</p>
      <table class="tabel-profil">${L("sejarah").map(s => `<tr><th>${esc(s.tahun)}</th><td>${esc(s.teks)}</td></tr>`).join("")}</table>
    </div>
    <div class="profil-grid" style="margin-bottom:24px">
      <div class="widget"><h3>Data Satuan</h3>
        <table class="tabel-profil">${L("fakta").map(f => `<tr><th>${esc(f.label)}</th><td>${esc(f.nilai)}</td></tr>`).join("")}</table>
      </div>
      <div class="widget"><h3>Penugasan Operasi</h3>
        ${L("operasi").map(o => `<div class="mini" style="display:block"><span class="badge">${esc(o.tahun)}</span><h4 style="margin-top:6px">${esc(o.nama)}</h4><span class="tgl">${esc(o.keterangan)}</span></div>`).join("")}
      </div>
    </div>
    <div class="profil-grid" id="profil-visi-misi">
      <div class="widget"><h3>Visi</h3><p>${esc(P.visi)}</p></div>
      <div class="widget"><h3>Misi</h3>
        <ol class="misi">${L("misi").map(m => `<li>${esc(m.teks)}</li>`).join("")}</ol>
      </div>
      <div class="widget"><h3>Motto</h3><p style="font-family:Oswald;font-size:22px;color:var(--hijau)">${esc(SITE.motto)}</p></div>
    </div>
    <div class="detail" style="margin-top:24px" id="profil-struktur">
      <h2 style="color:var(--hijau);margin-bottom:6px">Struktur Organisasi</h2>
      <p class="tgl" style="margin-bottom:18px">Daftar pejabat Yonif 136/Tuah Sakti</p>
      <div class="struktur">${strukturPejabat(L("pejabat"))}</div>
    </div>
    <div class="detail" style="margin-top:24px" id="profil-komandan">
      <h2 style="color:var(--hijau);margin-bottom:14px">Daftar Komandan Batalyon</h2>
      <table class="tabel-profil">${L("komandan").map((k, i) => `<tr><th>${i + 1}</th><td class="sel-foto">${k.foto ? `<img class="foto-kecil" src="${esc(rapikanGambar(k.foto))}" alt="${esc(k.nama)}" loading="lazy" onclick="zoom(this.src)">` : `<span class="foto-kecil kosong-foto">👤</span>`}</td><td>${esc(k.nama)}</td><td style="white-space:nowrap">${esc(k.periode)}</td>${L("komandan").some(x => x.bintang > 0) ? `<td class="sel-bintang">${k.bintang > 0 ? `<span title="Perwira Tinggi, bintang ${Math.min(4, k.bintang)}">${"\u2605".repeat(Math.min(4, k.bintang))}</span>` : ""}</td>` : ""}</tr>`).join("")}</table>    </div>
  </div></section>`;
}

function halGaleri() {
  return `${judulHalaman("Galeri Foto", "Galeri")}
  <section><div class="wrap">
    <div class="grid-galeri">${BERITA.map(b => `<img src="${esc(b.gambar)}" alt="${esc(b.judul)}" loading="lazy" onclick="zoom(this.src)">`).join("")}</div>
  </div></section>`;
}

function halVideo() {
  return `${judulHalaman("Video", "Galeri / Video")}
  <section><div class="wrap"><div class="grid-video">${VIDEO.map(videoItem).join("")}</div></div></section>`;
}

function halInformasi() {
  return `${judulHalaman("Informasi Publik")}
  <section><div class="wrap layout">
    <div class="detail">
      <p style="margin-bottom:18px">Sesuai prinsip keterbukaan informasi publik, masyarakat dapat memperoleh informasi mengenai kegiatan ${esc(SITE.nama)} melalui situs ini, media sosial resmi, maupun permohonan langsung kepada satuan.</p>
      <h2 style="color:var(--hijau);margin:8px 0 10px">Dokumen</h2>
      ${DOKUMEN.length
        ? DOKUMEN.map(d => `<div class="mini" style="align-items:center;justify-content:space-between"><span>📄 ${esc(d.judul)}</span><a class="btn" style="padding:6px 14px;font-size:13px" href="${esc(d.file)}" target="_blank" rel="noopener">Unduh</a></div>`).join("")
        : `<p class="tgl" style="margin-bottom:18px">Belum ada dokumen yang dipublikasikan.</p>`}
      <h2 style="color:var(--hijau);margin:18px 0 10px">Cara Mengajukan Permohonan Informasi</h2>
      <ol class="misi">
        <li>Isi formulir di halaman <a href="#/kontak" style="color:var(--hijau-3);font-weight:600">Kontak</a> dan pilih jenis "Permohonan Informasi".</li>
        <li>Sebutkan identitas, informasi yang dibutuhkan, dan tujuan penggunaannya.</li>
        <li>Permohonan juga dapat dikirim langsung ke ${esc(SITE.email)} atau melalui telepon ${esc(SITE.telepon)}.</li>
        <li>Tidak semua informasi dapat diberikan. Informasi yang menyangkut operasi dan keamanan satuan dikecualikan sesuai ketentuan yang berlaku.</li>
      </ol>
    </div>
    ${sidebar()}
  </div></section>`;
}

function halKontak() {
  return `${judulHalaman("Kontak & Pengaduan", "Kontak")}
  <section><div class="wrap layout">
    <div class="detail">
      <h2 style="color:var(--hijau);margin-bottom:14px">Kirim Pesan</h2>
      <form class="kontak" onsubmit="kirimPesan(event)">
        <input required name="nama" placeholder="Nama lengkap">
        <input required type="email" name="email" placeholder="Email">
        <select name="jenis"><option>Saran</option><option>Pengaduan</option><option>Permohonan Informasi</option></select>
        <textarea required name="pesan" rows="6" placeholder="Isi pesan"></textarea>
        <button class="btn" type="submit">Kirim lewat Email</button>
        <p id="pesanStatus" style="color:var(--hijau-3);font-weight:600"></p>
      </form>
    </div>
    <aside>
      <div class="widget"><h3>Alamat</h3><p>${esc(SITE.alamat)}</p></div>
      <div class="widget"><h3>Kontak</h3><p>Telp: ${esc(SITE.telepon)}<br>Email: ${esc(SITE.email)}</p></div>
    </aside>
  </div></section>`;
}

// ====== Router (hash) ======
function render() {
  // Alamat /berita/id (dari link yang dibagikan) dibaca sebagai halaman detail berita.
  const m = location.pathname.match(/^\/berita\/([^/]+)\/?$/);
  let hash = location.hash;
  if (hash && location.pathname !== "/") history.replaceState(null, "", "/" + hash);
  else if (!hash && m) hash = "#/berita/" + decodeURIComponent(m[1]);
  else if (!hash && location.pathname !== "/") history.replaceState(null, "", "/");
  document.title = "Yonif 136/Tuah Sakti";
  const [path, qs] = hash.replace(/^#\/?/, "").split("?");
  const params = new URLSearchParams(qs || "");
  const [seg, id] = path.split("/");
  // Sudah di halaman Profil: cukup pindah ke bagian yang dipilih (Sejarah, Visi & Misi, dst.)
  if (seg === "profil" && window._seg === "profil" && document.getElementById("bagian-profil")) {
    $("#navList").classList.remove("buka");
    keBagianProfil(id);
    return;
  }
  clearInterval(window._timer);
  posSlide = 0;
  let html;
  if (!seg) html = halBeranda();
  else if (seg === "berita" && id) html = halDetail(id);
  else if (seg === "berita") html = halDaftarBerita(params);
  else if (seg === "profil") html = halProfil();
  else if (seg === "galeri") html = halGaleri();
  else if (seg === "video") html = halVideo();
  else if (seg === "informasi") html = halInformasi();
  else if (seg === "kontak") html = halKontak();
  else html = `<div class="kosong">Halaman tidak ditemukan.</div>`;
  $("#app").innerHTML = html;
  document.body.classList.toggle("beranda", !seg);
  document.querySelectorAll("nav.menu a[data-r], .nav-bawah a").forEach(a => a.classList.toggle("aktif", a.dataset.r === (seg === "video" ? "galeri" : seg || "")));
  $("#navList").classList.remove("buka");
  window._seg = seg;
  if (seg === "profil" && id) {
    keBagianProfil(id, true);
    setTimeout(() => { if (window._seg === "profil" && location.hash.endsWith("/" + id)) keBagianProfil(id, true); }, 700); // foto yang baru dimuat bisa menggeser posisi
  } else scrollTo({ top: 0 });
  if (!seg) window._timer = setInterval(() => geser(1), 5000);
}
// Link berita berupa alamat asli (/berita/id) agar bisa disalin & dibagikan ke WhatsApp dengan foto.
// Klik biasa tetap berpindah halaman tanpa memuat ulang.
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest('a[href^="/berita/"]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
  e.preventDefault();
  history.pushState(null, "", a.getAttribute("href"));
  tampilkan();
});
// Tampilkan halaman sesuai alamat; lewati bila alamat sama dengan yang sudah tampil (hindari render ganda).
let alamatTampil = null;
function tampilkan() {
  const k = location.pathname + location.hash;
  if (k === alamatTampil) return;
  render();
  alamatTampil = location.pathname + location.hash;
}
muatData().then(() => {
  isiBagianTetap();
  addEventListener("hashchange", tampilkan);
  addEventListener("popstate", tampilkan);
  tampilkan();
}).catch(() => { $("#app").innerHTML = `<div class="kosong">Gagal memuat data. Muat ulang halaman.</div>`; });

// ====== Slider, lightbox, cari, kontak ======
var posSlide = 0;
function keSlide(i) {
  const s = document.querySelectorAll(".slide"), d = document.querySelectorAll(".dots button");
  if (!s.length) return;
  posSlide = (i + s.length) % s.length;
  s.forEach((el, k) => el.classList.toggle("on", k === posSlide));
  d.forEach((el, k) => el.classList.toggle("on", k === posSlide));
}
function geser(n) { keSlide(posSlide + n); }
function zoom(src) { const lb = $("#lightbox"); lb.querySelector("img").src = src; lb.classList.add("on"); }
function cari(e) { e.preventDefault(); const q = $("#qCari").value.trim(); if (q) location.hash = `#/berita?q=${encodeURIComponent(q)}`; }
function kirimPesan(e) {
  e.preventDefault();
  // Membuka aplikasi email pengunjung dengan pesan yang sudah terisi, ditujukan ke email satuan.
  const f = Object.fromEntries(new FormData(e.target));
  const subjek = `[${f.jenis}] dari ${f.nama}`;
  const isi = `Nama: ${f.nama}\nEmail: ${f.email}\nJenis: ${f.jenis}\n\n${f.pesan}`;
  location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subjek)}&body=${encodeURIComponent(isi)}`;
  $("#pesanStatus").textContent = `Aplikasi email Anda akan terbuka dengan pesan yang sudah terisi. Tekan "Kirim" di aplikasi email. Jika tidak terbuka, kirim langsung ke ${SITE.email}.`;
}
