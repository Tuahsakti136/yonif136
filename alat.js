// Tombol mengambang berisi menu cepat (pop up).
(() => {
  const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const baca = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  document.body.classList.toggle("kontras", baca("kontras") === "1");

  const alat = document.createElement("div");
  alat.className = "alat";
  alat.innerHTML = `
    <div class="alat-daftar" id="alatDaftar">
      <button type="button" data-a="cuaca">Cuaca &amp; Medan Batam<i>&#9925;</i></button>
      <button type="button" data-a="kontras">Mode Kontras Tinggi<i>&#128065;</i></button>
      <a href="#/kontak">Kirim Pengaduan<i>&#9993;</i></a>
      <a class="telp" data-a="telp">Telepon Markas<i>&#128222;</i></a>
      <button type="button" data-a="atas">Kembali ke Atas<i>&uarr;</i></button>
    </div>
    <button type="button" class="alat-tombol" aria-label="Menu cepat" aria-expanded="false">&#9776;</button>`;
  document.body.appendChild(alat);

  const tombol = alat.querySelector(".alat-tombol");
  const buka = ya => {
    alat.classList.toggle("buka", ya);
    tombol.setAttribute("aria-expanded", ya);
    tombol.innerHTML = ya ? "&#10005;" : "&#9776;";
    // Nomor diambil dari pengaturan situs (Admin).
    const telp = alat.querySelector(".telp");
    const no = typeof SITE !== "undefined" && SITE.telepon ? SITE.telepon.replace(/[^\d+]/g, "") : "";
    telp.hidden = !no;
    if (no) telp.href = "tel:" + no;
  };
  tombol.addEventListener("click", () => buka(!alat.classList.contains("buka")));
  document.addEventListener("click", e => { if (!alat.contains(e.target)) buka(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") buka(false); });
  alat.querySelector(".alat-daftar").addEventListener("click", e => {
    const item = e.target.closest("a, button");
    if (!item) return;
    if (item.dataset.a === "kontras") {
      const ya = document.body.classList.toggle("kontras");
      simpan("kontras", ya ? "1" : "0");
    }
    if (item.dataset.a === "cuaca") bukaCuaca();
    if (item.dataset.a === "atas") scrollTo({ top: 0, behavior: "smooth" });
    buka(false);
  });

  // ===== Cuaca Batam (data gratis dari open-meteo.com, tanpa akun) =====
  const ALAMAT = "https://api.open-meteo.com/v1/forecast?latitude=1.02&longitude=103.99&timezone=Asia%2FJakarta&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m";
  const jenis = k => k === 0 ? ["&#9728;&#65039;", "Cerah"] : k <= 2 ? ["&#9925;", "Cerah Berawan"] : k === 3 ? ["&#9729;&#65039;", "Berawan Tebal"]
    : k <= 48 ? ["&#127787;&#65039;", "Berkabut"] : k <= 57 ? ["&#127782;&#65039;", "Gerimis"] : k <= 82 ? ["&#127783;&#65039;", "Hujan"] : ["&#9928;&#65039;", "Hujan Petir"];
  const medan = c => c.weather_code >= 95 || c.precipitation >= 7.5 || c.wind_speed_10m >= 40
    ? ["waspada", "WASPADA", "Hujan lebat, petir, atau angin kencang. Batasi kegiatan di lapangan terbuka."]
    : c.precipitation > 0 || c.weather_code >= 51
      ? ["basah", "JALUR BASAH", "Sedang ada hujan. Hati-hati jalan licin saat bergerak."]
      : ["normal", "NORMAL", "Tidak ada hujan saat ini."];
  const kotak = document.createElement("div");
  kotak.className = "cuaca";
  kotak.innerHTML = `<div class="cuaca-isi" role="dialog" aria-modal="true" aria-label="Cuaca dan kondisi medan Batam">
      <button type="button" class="cuaca-x" aria-label="Tutup">&#10005;</button>
      <span class="cuaca-tag">Wilayah Batam &middot; WIB</span>
      <h3>Status Cuaca &amp; Kondisi Medan</h3>
      <p class="cuaca-lokasi">Tembesi, Sagulung, Kota Batam</p>
      <div class="cuaca-data"></div>
      <button type="button" class="cuaca-tutup">Tutup</button>
    </div>`;
  document.body.appendChild(kotak);
  const tutupCuaca = () => kotak.classList.remove("on");
  kotak.addEventListener("click", e => { if (e.target === kotak || e.target.closest(".cuaca-x, .cuaca-tutup")) tutupCuaca(); });
  addEventListener("keydown", e => { if (e.key === "Escape") tutupCuaca(); });
  async function bukaCuaca() {
    kotak.classList.add("on");
    const isi = kotak.querySelector(".cuaca-data");
    isi.innerHTML = "<p>Memuat data cuaca&hellip;</p>";
    try {
      const r = await fetch(ALAMAT);
      if (!r.ok) throw new Error(r.status);
      const c = (await r.json()).current;
      const [ikon, nama] = jenis(c.weather_code);
      const [kelas, status, pesan] = medan(c);
      isi.innerHTML = `
        <div class="cuaca-utama"><span class="cuaca-ikon">${ikon}</span>
          <div><b>${Math.round(c.temperature_2m)}&deg;C</b><em>${nama}</em></div>
          <small>Terasa <strong>${Math.round(c.apparent_temperature)}&deg;C</strong><br>Data pukul ${c.time.slice(11, 16)} WIB</small></div>
        <div class="cuaca-tiga">
          <div><small>Kelembapan</small><b>${Math.round(c.relative_humidity_2m)}%</b></div>
          <div><small>Angin</small><b>${Math.round(c.wind_speed_10m)} km/j</b></div>
          <div><small>Curah hujan</small><b>${c.precipitation} mm</b></div>
        </div>
        <div class="cuaca-medan ${kelas}"><b>Status medan: ${status}</b><p>${pesan}</p>
          <p class="cuaca-catatan">Perkiraan otomatis dari data cuaca (Open-Meteo.com), bukan laporan lapangan.</p></div>`;
    } catch (_) {
      isi.innerHTML = "<p>Data cuaca belum bisa dimuat. Periksa koneksi lalu coba lagi.</p>";
    }
  }
})();
