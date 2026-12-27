(() => {
  // Activa animaciones solo si JS cargó correctamente
  document.documentElement.classList.add("js-enabled");

  const WHATSAPP_NUMBER = "18296415109";

  // 1. Progreso de scroll + sección activa en el menú
  const progressBar = document.querySelector(".scroll-progress");
  const navLinks = [...document.querySelectorAll(".main-nav a")];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    if (progressBar && max > 0) {
      progressBar.style.width = `${(doc.scrollTop / max) * 100}%`;
    }

    const offset = window.scrollY + 130;
    let currentId = "";
    for (const sec of sections) {
      if (sec.offsetTop <= offset) currentId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${currentId}`);
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Menú móvil
  const navToggle = document.querySelector(".nav-toggle");
  const mainNav = document.getElementById("main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Tema claro/oscuro persistente
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const savedTheme = localStorage.getItem("icvs-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", theme);
    localStorage.setItem("icvs-theme", theme);
    if (themeIcon) themeIcon.textContent = isDark ? "☀" : "◐";
    if (themeLabel) themeLabel.textContent = isDark ? "Modo oscuro" : "Modo claro";
  };
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));
  themeBtn?.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // 4. Animaciones de aparición seguras
  const reveals = [...document.querySelectorAll(".reveal")];
  const showAll = () => reveals.forEach((el) => el.classList.add("is-visible"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const parent = entry.target.parentElement;
          if (parent?.classList.contains("stagger")) {
            const siblings = [...parent.querySelectorAll(".reveal")];
            const idx = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay = `${Math.min(idx * 70, 280)}ms`;
          }
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: "0px" }
    );
    reveals.forEach((el) => io.observe(el));

    // Respaldo de seguridad: nunca dejar elementos ocultos
    window.setTimeout(showAll, 1200);
  } else {
    showAll();
  }

  // 5. Controles de acordeón doctrinal
  const detailsList = [...document.querySelectorAll("#credoAccordion details")];
  document.getElementById("expandAllBtn")?.addEventListener("click", () => {
    detailsList.forEach((d) => { d.open = true; });
  });
  document.getElementById("collapseAllBtn")?.addEventListener("click", () => {
    detailsList.forEach((d) => { d.open = false; });
  });

  // 6. Formulario de oración directo a WhatsApp
  const prayerForm = document.getElementById("prayerForm");
  prayerForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("prayerName")?.value.trim();
    const text = document.getElementById("prayerText")?.value.trim();
    if (!text) return;

    const msg = name
      ? `Hola, soy ${name}. Quisiera pedir oración por: ${text}`
      : `Hola, quisiera pedir oración por: ${text}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    prayerForm.reset();
  });

  // 7. Preview interactivo de redes sociales
  const SOCIAL_DATA = {
    facebook: {
      title: "Facebook · Comunidad Visión Salvadora",
      desc: "Transmisiones en vivo, anuncios de cultos especiales y publicaciones de la congregación.",
      cta: "Abrir Facebook",
      url: "https://www.facebook.com/share/195m8aiZbx/"
    },
    instagram: {
      title: "Instagram · @vision_salvadora",
      desc: "Versículos, extractos de prédicas, cobertura de eventos y vida diaria de la iglesia.",
      cta: "Abrir Instagram",
      url: "https://www.instagram.com/vision_salvadora/"
    },
    tiktok: {
      title: "TikTok · @iglesia.vision.salvadora",
      desc: "Clips cortos, mensajes de ánimo y momentos de adoración para compartir.",
      cta: "Abrir TikTok",
      url: "https://www.tiktok.com/@iglesia.vision.salvadora"
    },
    youtube: {
      title: "YouTube · @iglesiacristianavisionsalvador",
      desc: "Transmisiones en vivo, videos grabados de las prédicas y clips cortos con mensajes de ánimo.",
      cta: "Abrir YouTube",
      url: "https://www.youtube.com/@iglesiacristianavisionsalvador"
    }
  };

  const socialPreview = document.getElementById("socialPreview");
  const tabButtons = [...document.querySelectorAll(".tab-btn")];
  const renderSocial = (key) => {
    const item = SOCIAL_DATA[key] || SOCIAL_DATA.facebook;
    if (!socialPreview) return;
    socialPreview.innerHTML = `
      <h3>${item.title}</h3>
      <p>${item.desc}</p>
      <a class="btn btn-primary btn-sm" href="${item.url}" target="_blank" rel="noopener">${item.cta}</a>
    `;
  };
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderSocial(btn.dataset.social);
    });
  });
  renderSocial("facebook");

  // 8. Copiar dirección / teléfono con notificación
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        showToast("Copiado al portapapeles");
      } catch {
        showToast("No se pudo copiar automáticamente");
      }
    });
  });
})();