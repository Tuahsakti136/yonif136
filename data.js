// ====== Data situs dibaca dari folder konten/ (diubah lewat panel /admin) ======
const KATEGORI = ["Operasi", "Kegiatan", "Bakti Sosial", "Latihan", "Pendidikan", "Olahraga", "Pengumuman"];
let SITE, BERITA, VIDEO, PROFIL, DOKUMEN;

const ambilJSON = f => fetch(`konten/${f}.json`, { cache: "no-cache" }).then(r => r.json());
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

async function muatData() {
  const [situs, berita, video, profil, dokumen] = await Promise.all(
    ["situs", "berita", "video", "profil", "dokumen"].map(ambilJSON));
  SITE = situs;
  PROFIL = profil;
  VIDEO = video.video || [];
  DOKUMEN = dokumen.dokumen || [];
  BERITA = (berita.berita || [])
    .map(b => ({ ...b, id: String(b.id || slug(b.judul)), tanggal: String(b.tanggal).slice(0, 10), gambar: rapikanGambar(b.gambar) }))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}

// CMS bisa menyimpan "/img/x.webp" atau "img/x.webp"; dua-duanya dibuat relatif.
const rapikanGambar = g => String(g || "logo.webp").replace(/^\//, "");

function formatTanggal(s) {
  return new Date(s + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
