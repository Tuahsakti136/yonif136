// Musik latar situs: lagu diputar berurutan lalu mengulang dari awal. Bisa dimatikan (mute) pengunjung.
// Daftar lagu diatur dari Admin (konten/musik.json). Tanpa lagu, pemutar tidak tampil.
(async function () {
  let cfg;
  try { cfg = await (await fetch("konten/musik.json", { cache: "no-cache" })).json(); } catch (e) { return; }
  const lagu = (cfg.lagu || []).filter(l => l && l.file).map(l => ({
    judul: l.judul || "Musik",
    src: String(l.file).replace(/^\//, "").split("/").map(encodeURIComponent).join("/")
  }));
  if (cfg.aktif === false || !lagu.length) return;

  const audio = new Audio();
  audio.preload = "auto";
  audio.volume = Math.min(1, Math.max(0.01, (Number(cfg.volume) || 40) / 100));
  audio.loop = lagu.length === 1;

  let idx = 0, lanjut = 0, menunggu = false, jedaOtomatis = false;
  let mati = false;
  try { mati = localStorage.getItem("musikMati") === "1"; } catch (e) {}
  // Setelah pindah halaman / muat ulang, lanjutkan dari lagu dan detik terakhir
  try {
    const s = JSON.parse(sessionStorage.getItem("musikPos") || "null");
    if (s && s.i >= 0 && s.i < lagu.length) { idx = s.i; lanjut = s.t || 0; }
  } catch (e) {}

  const ICON = {
    bunyi: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 10v4h4l5 4V6L7 10H3zm13.5 2a4.5 4.5 0 0 0-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12zM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z"/></svg>',
    mati: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>'
  };

  const box = document.createElement("div");
  box.className = "musik";
  box.innerHTML = `<button type="button" class="musik-btn" id="musikBtn"></button>
    <span class="musik-judul" id="musikJudul"></span>
    ${lagu.length > 1 ? `<button type="button" class="musik-next" id="musikNext" aria-label="Lagu berikutnya" title="Lagu berikutnya">${ICON.next}</button>` : ""}`;
  document.body.appendChild(box);
  const btn = box.querySelector("#musikBtn"), judul = box.querySelector("#musikJudul");

  function gambar() {
    const bunyi = !audio.paused;
    box.classList.toggle("mati", !bunyi && mati);
    box.classList.toggle("menunggu", !bunyi && !mati && menunggu);
    btn.innerHTML = bunyi ? ICON.bunyi : ICON.mati;
    const aksi = bunyi ? "Matikan musik (mute)" : "Nyalakan musik";
    btn.title = aksi; btn.setAttribute("aria-label", aksi);
    judul.textContent = bunyi ? "♪ " + lagu[idx].judul : (menunggu && !mati ? "Ketuk untuk musik" : "");
  }

  function muat(i, detik) {
    idx = (i + lagu.length) % lagu.length;
    audio.src = lagu[idx].src;
    if (detik) audio.addEventListener("loadedmetadata", () => { try { audio.currentTime = detik; } catch (e) {} }, { once: true });
  }

  async function putar() {
    try { await audio.play(); menunggu = false; }
    catch (e) { menunggu = true; }
    gambar();
    return !menunggu;
  }

  // Berikutnya (otomatis saat lagu selesai, atau tombol ⏭)
  function berikut() { muat(idx + 1); if (!mati) putar(); else gambar(); }
  audio.addEventListener("ended", berikut);
  audio.addEventListener("play", gambar);
  audio.addEventListener("pause", gambar);
  audio.addEventListener("error", () => { if (lagu.length > 1) setTimeout(berikut, 500); });

  btn.addEventListener("click", () => {
    if (!audio.paused) { mati = true; audio.pause(); }
    else { mati = false; putar(); }
    try { mati ? localStorage.setItem("musikMati", "1") : localStorage.removeItem("musikMati"); } catch (e) {}
    gambar();
  });
  const tombolNext = box.querySelector("#musikNext");
  if (tombolNext) tombolNext.addEventListener("click", () => { mati = false; try { localStorage.removeItem("musikMati"); } catch (e) {} muat(idx + 1); putar(); });

  // Browser melarang suara otomatis sebelum pengunjung menyentuh halaman → mulai pada sentuhan/klik pertama
  const pemicu = ["click", "touchend", "keydown"];
  async function mulaiDariSentuh(e) {
    if (box.contains(e.target) || mati) return;
    if (await putar()) pemicu.forEach(ev => removeEventListener(ev, mulaiDariSentuh));
  }
  pemicu.forEach(ev => addEventListener(ev, mulaiDariSentuh));

  // Jeda saat tab disembunyikan / layar HP dikunci, lanjut saat kembali
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (!audio.paused) { jedaOtomatis = true; audio.pause(); } }
    else if (jedaOtomatis) { jedaOtomatis = false; if (!mati) putar(); }
  });

  const simpan = () => { try { sessionStorage.setItem("musikPos", JSON.stringify({ i: idx, t: Math.floor(audio.currentTime) })); } catch (e) {} };
  setInterval(simpan, 2000);
  addEventListener("pagehide", simpan);

  muat(idx, lanjut);
  gambar();
  if (!mati) putar();
})();
