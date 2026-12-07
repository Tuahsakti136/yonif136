// Menyiapkan situs untuk GitHub Pages (dijalankan otomatis oleh GitHub setiap ada perubahan).
// - menyalin file situs ke folder _site
// - membuat halaman /berita/<id>/ supaya link berita yang dibagikan menampilkan foto & ringkasan
// - membuat versi kecil foto (pratinjau link & latar header) supaya cepat dimuat
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = "_site";
const LEWATI = new Set(["_site", "node_modules", "netlify", "netlify.toml", "build.mjs", "CNAME", "package.json", "package-lock.json"]);

const baca = async (f, def) => { try { return await fs.readFile(f, "utf8"); } catch { return def; } };
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const domain = (await baca("CNAME", "")).trim() || "yonif136tuahsakti.com";
const ASAL = `https://${domain}`;

// 1. Salin file situs
await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(path.join(OUT, "kecil"), { recursive: true });
for (const n of await fs.readdir(".")) {
  if (LEWATI.has(n) || n.startsWith(".")) continue;
  await fs.cp(n, path.join(OUT, n), { recursive: true });
}
await fs.writeFile(path.join(OUT, ".nojekyll"), "");

// 2. Versi kecil foto
async function kecilkan(g, awalan, w, h, q) {
  const src = String(g || "").replace(/^\/+/, "");
  if (!src || /^https?:/.test(src)) return null;
  const nama = path.basename(src).replace(/\.[^.]+$/, "");
  // nama file og dibuat tanpa spasi/karakter aneh supaya alamat fotonya terbaca WhatsApp
  const tujuan = `kecil/${awalan}-${awalan === "og" ? slug(nama) || "foto" : nama}.jpg`;
  try {
    await sharp(src).rotate().resize(w, h, { fit: "cover" }).jpeg({ quality: q, mozjpeg: true }).toFile(path.join(OUT, tujuan));
    return tujuan;
  } catch (e) {
    console.warn("Gagal mengecilkan", src, e.message);
    return null;
  }
}

const situs = JSON.parse(await baca("konten/situs.json", "{}"));
for (const h of situs.headerGambar || []) await kecilkan(h && (h.gambar || h), "hdr", 1600, 400, 55);

// 3. Halaman per berita (untuk pratinjau WhatsApp/Facebook)
const html = await fs.readFile("index.html", "utf8");
await fs.writeFile(path.join(OUT, "404.html"), html);
const berita = JSON.parse(await baca("konten/berita.json", "{}")).berita || [];
for (const b of berita) {
  const id = String(b.id || slug(b.judul));
  const og = await kecilkan(b.gambar, "og", 1200, 630, 70);
  const foto = og ? `${ASAL}/${og}` : `${ASAL}/logo.webp`;
  const ringkas = String(b.ringkasan || b.isi || "").replace(/\s+/g, " ").slice(0, 200);
  const link = `${ASAL}/berita/${id}`;
  const meta = `<!--og-->
  <meta name="description" content="${esc(ringkas)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Yonif 136/Tuah Sakti" />
  <meta property="og:title" content="${esc(b.judul)}" />
  <meta property="og:description" content="${esc(ringkas)}" />
  <meta property="og:url" content="${esc(link)}" />
  <meta property="og:image" content="${esc(foto)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <!--/og-->`;
  const hal = html
    .replace(/<!--og-->[\s\S]*?<!--\/og-->/, meta)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(b.judul)} - Yonif 136/Tuah Sakti</title>`);
  // berita/<id>.html → GitHub langsung melayani /berita/<id> tanpa dibelokkan (WhatsApp tidak mau mengikuti belokan)
  await fs.mkdir(path.join(OUT, "berita"), { recursive: true });
  await fs.writeFile(path.join(OUT, "berita", `${id}.html`), hal);
}
console.log(`Selesai: ${berita.length} halaman berita, domain ${domain}`);
