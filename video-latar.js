// Video latar di layar depan. Foto bergeser tetap ada di belakangnya sebagai cadangan.
(() => {
  const kepala = document.querySelector("header.utama");
  const c = navigator.connection || {};
  // pengunjung dengan mode hemat data, sinyal 2G, atau "kurangi gerakan" tetap melihat foto
  if (!kepala || c.saveData || /2g/.test(c.effectiveType || "") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const v = document.createElement("video");
  v.className = "video-latar";
  v.muted = v.loop = v.playsInline = true;
  v.setAttribute("aria-hidden", "true");
  v.addEventListener("playing", () => v.classList.add("on"));
  v.src = "latar.mp4";
  (kepala.querySelector(".header-latar") || kepala).prepend(v);
  // putar hanya saat layar depan terlihat
  new IntersectionObserver(([x]) => x.isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(kepala);
})();