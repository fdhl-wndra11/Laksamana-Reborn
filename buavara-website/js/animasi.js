// Animasi halus saat halaman digulir (hanya tampilan, tidak menyentuh fitur).
// Hapus baris <script src="js/animasi.js"> di HTML kalau ingin mematikannya.
document.addEventListener("DOMContentLoaded", () => {
  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;

  const ELEMEN = [
    // Beranda
    ".landing-content > *",
    ".feature-strip > *",
    ".section-header",
    ".product-card",
    ".cta-banner",
    // Menu
    ".menu-hero > *",
    ".filter-bar",
    // About
    ".ab-hero-text > *",
    ".ab-shop",
    ".ab-story > *",
    ".ab-head",
    ".ab-vm-card",
    ".ab-value",
    ".ab-cta-text",
    ".ab-cta-btn",
    ".ab-cta-cup",
    // Pemesanan & Kontak
    ".hero-section .container > *",
    ".order-form-card",
    ".summary-card",
    ".info-box-note",
    ".contact-grid > *",
    // Footer
    ".ft-logo",
    ".ft-col",
    ".ft-copy",
    ".ft-product",
  ].join(",");

  const kurangiGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const daftar = [...document.querySelectorAll(ELEMEN)];
  daftar.forEach((el) => (el.style.opacity = "0"));

  const pengamat = new IntersectionObserver(
    (entries) => {
      let urutan = 0;
      entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
        const sudahLewat = boundingClientRect.bottom < 0;
        if (!isIntersecting && !sudahLewat) return;
        pengamat.unobserve(target);
        target.style.opacity = "";
        if (sudahLewat) return;

        const awal = { opacity: 0 };
        if (!kurangiGerak) {
          if (target.matches(".ft-product, .ab-cta-cup, .ab-shop")) {
            awal.scale = "0.95";
          } else {
            awal.translate = "0 22px";
          }
        }
        target.animate([awal, {}], {
          duration: 650,
          delay: Math.min(urutan++ * 80, 480),
          easing: "cubic-bezier(0.22, 0.7, 0.3, 1)",
          fill: "backwards",
        });
      });
    },
    { threshold: 0.1 },
  );
  daftar.forEach((el) => pengamat.observe(el));
});
