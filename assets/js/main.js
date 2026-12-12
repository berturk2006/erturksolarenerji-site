/* ==========================================================================
   Ertürk Solar Enerji — ortak JavaScript
   - Mobil menü aç/kapa
   - Kaydırınca başlığa gölge
   - Görünüme girince bölüm animasyonu
   - Teklif formunu WhatsApp mesajına çevirir (arka uç gerekmez)
   - Footer yılı
   ========================================================================== */

// !!! BURAYI DÜZENLE: iletişim bilgilerin !!!
const SITE = {
  waNumber: "905516802390", // WhatsApp numarası: ülke kodu + numara, başında + YOK
  email: "erturksolarenerji@gmail.com",
};

document.addEventListener("DOMContentLoaded", () => {
  // 1) Mobil menü
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // 2) Kaydırma gölgesi
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // 3) Görünüm animasyonu
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 4) Teklif formu -> WhatsApp
  const form = document.querySelector("#teklif-formu");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const ad = (data.get("ad") || "").toString().trim();
      const tel = (data.get("telefon") || "").toString().trim();
      const hizmet = (data.get("hizmet") || "").toString().trim();
      const yer = (data.get("yer") || "").toString().trim();
      const mesaj = (data.get("mesaj") || "").toString().trim();

      if (!ad || !tel) {
        form.querySelector(".form-status").textContent =
          "Lütfen adınızı ve telefon numaranızı girin.";
        return;
      }

      const metin =
        `Merhaba, ücretsiz keşif/teklif almak istiyorum.%0A` +
        `Ad Soyad: ${ad}%0A` +
        `Telefon: ${tel}%0A` +
        `Hizmet: ${hizmet}%0A` +
        `Konum: ${yer}%0A` +
        `Not: ${mesaj}`;

      window.open(`https://wa.me/${SITE.waNumber}?text=${metin}`, "_blank");

      form.querySelector(".form-status").textContent =
        "Teşekkürler! WhatsApp'a yönlendiriliyorsunuz. Olmadıysa bizi arayın.";
      form.reset();
    });
  }

  // 5) Footer yılı
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});

/* ==========================================================================
   Medya: hero slider (gerçek kurulumlar), galeri lightbox, tek seferde tek video
   ========================================================================== */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1) Hero slider
  const slider = document.querySelector("[data-slider]");
  if (slider) {
    const slides = [...slider.querySelectorAll(".slide")];
    const dots = [...slider.querySelectorAll(".slider-dots button")];
    let i = 0, timer = null, paused = false, visible = true, started = false;

    const playVideo = (slide) => {
      const v = slide.querySelector("video[data-src]");
      if (!v) return;
      if (!v.src) v.src = v.dataset.src;
      if (!reduce) v.play().catch(() => {});
    };
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => {
        const on = k === i;
        s.classList.toggle("is-active", on);
        s.toggleAttribute("aria-hidden", !on);
        s.querySelectorAll("a").forEach((a) => (on ? a.removeAttribute("tabindex") : a.setAttribute("tabindex", "-1")));
        const v = s.querySelector("video");
        if (v && !on) v.pause();
      });
      dots.forEach((d, k) => d.setAttribute("aria-current", String(k === i)));
      playVideo(slides[i]);
      schedule();
    };
    const schedule = () => {
      clearTimeout(timer);
      if (reduce || paused || !visible || !started) return;
      timer = setTimeout(() => show(i + 1), slides[i].querySelector("video") ? 8500 : 5500);
    };
    slider.querySelector(".slider-btn--prev")?.addEventListener("click", () => show(i - 1));
    slider.querySelector(".slider-btn--next")?.addEventListener("click", () => show(i + 1));
    dots.forEach((d, k) => d.addEventListener("click", () => show(k)));
    slider.addEventListener("mouseenter", () => { paused = true; schedule(); });
    slider.addEventListener("mouseleave", () => { paused = false; schedule(); });
    slider.addEventListener("focusin", () => { paused = true; schedule(); });
    slider.addEventListener("focusout", () => { paused = false; schedule(); });
    slider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    let x0 = null;
    slider.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        const v = slides[i].querySelector("video");
        if (v) visible ? playVideo(slides[i]) : v.pause();
        schedule();
      }).observe(slider);
    }
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; schedule(); });
    // Otomatik geçiş sayfa yüklendikten sonra başlar (LCP'yi etkilemesin)
    const start = () => { started = true; schedule(); };
    document.readyState === "complete" ? start() : window.addEventListener("load", start);
  }

  // 2) Galeri lightbox (JS yoksa bağlantı büyük görseli açar)
  let box;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-lightbox]");
    if (!a || typeof HTMLDialogElement === "undefined") return;
    e.preventDefault();
    if (!box) {
      box = document.createElement("dialog");
      box.className = "lightbox";
      box.innerHTML = '<button type="button" aria-label="Kapat">✕</button><img alt=""><p></p>';
      box.addEventListener("click", (ev) => { if (ev.target === box || ev.target.tagName === "BUTTON") box.close(); });
      document.body.appendChild(box);
    }
    const img = box.querySelector("img");
    img.src = a.href;
    img.alt = a.querySelector("img")?.alt || "";
    box.querySelector("p").textContent = a.dataset.caption || "";
    box.showModal();
  });

  // 3) Bir video oynarken diğerlerini durdur
  document.addEventListener("play", (e) => {
    if (!(e.target instanceof HTMLVideoElement) || e.target.closest("[data-slider]")) return;
    document.querySelectorAll(".video-card video").forEach((v) => { if (v !== e.target) v.pause(); });
  }, true);
})();
