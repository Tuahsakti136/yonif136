// Saat link /berita/<id> dibagikan (WhatsApp, Facebook, dll), isi pratinjau
// diganti dengan judul, ringkasan, dan foto berita tersebut.
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export default async (request, context) => {
  const res = await context.next();
  try {
    const url = new URL(request.url);
    const id = decodeURIComponent(url.pathname.split("/")[2] || "");
    const data = await (await fetch(new URL("/konten/berita.json", url))).json();
    const b = (data.berita || []).find(x => String(x.id || slug(x.judul)) === id);
    if (!b) return res;

    const gambar = String(b.gambar || "logo.webp").replace(/^\/+/, "");
    const foto = /^https?:/.test(gambar)
      ? gambar
      : `${url.origin}/.netlify/images?url=/${encodeURI(gambar)}&w=1200&h=630&fit=cover&fm=jpg&q=70`;
    const ringkas = String(b.ringkasan || b.isi || "").replace(/\s+/g, " ").slice(0, 200);
    const link = `${url.origin}/berita/${encodeURIComponent(id)}`;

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

    const html = (await res.text())
      .replace(/<!--og-->[\s\S]*?<!--\/og-->/, meta)
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(b.judul)} - Yonif 136/Tuah Sakti</title>`);
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    return new Response(html, { status: 200, headers });
  } catch (e) {
    return res;
  }
};

export const config = { path: "/berita/*" };
