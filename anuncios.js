(() => {
  const viewport = document.querySelector("[data-anuncios-container]");
  const dotsWrap = document.getElementById("anunciosDots");
  const prevBtn = document.getElementById("anuncioPrevBtn");
  const nextBtn = document.getElementById("anuncioNextBtn");
  const dbUrl = window.ICVS_FIREBASE?.databaseURL;
  const WHATSAPP_NUMBER = "18296415109";

  if (!viewport || !dbUrl) return;

  const escapeHtml = (str = "") =>
    String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  let anuncios = [];
  let photoIndices = [];
  let activeSlide = 0;
  let autoTimer = null;

  const buildUrl = (an) => {
    if (an.tipoEnlace === "whatsapp") {
      const msg = an.mensajeWhatsapp || `Hola, deseo información sobre: ${an.titulo || ""}`;
      return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
    return an.enlace || "#oracion";
  };

  const renderMedia = (anuncio, slideIdx) => {
    const fotos = Array.isArray(anuncio.imagenes) ? anuncio.imagenes.filter(Boolean) : [];
    if (!fotos.length) return "";
    const currentPhoto = fotos[photoIndices[slideIdx] % fotos.length];
    const controls =
      fotos.length > 1
        ? `
          <button class="anuncio-carousel-btn prev" type="button" data-photo-prev="${slideIdx}" aria-label="Foto anterior">‹</button>
          <button class="anuncio-carousel-btn next" type="button" data-photo-next="${slideIdx}" aria-label="Siguiente foto">›</button>
        `
        : "";
    return `
      <div class="anuncio-media">
        <img src="${escapeHtml(currentPhoto)}" alt="${escapeHtml(anuncio.titulo || "Anuncio")}" loading="lazy">
        ${controls}
      </div>
    `;
  };

  const updatePosition = () => {
    const track = document.getElementById("anunciosTrack");
    if (track) track.style.transform = `translateX(-${activeSlide * 100}%)`;
    dotsWrap?.querySelectorAll(".anuncio-dot").forEach((dot, i) => {
      dot.classList.toggle("is-active", i === activeSlide);
    });
  };

  const render = () => {
    if (!anuncios.length) {
      viewport.innerHTML = `<article class="anuncio-slide sin-fotos"><div class="anuncio-body"><p class="eti">Avisos</p><h3>Sin anuncios activos</h3><p>Pronto publicaremos nuevas actividades.</p></div></article>`;
      if (dotsWrap) dotsWrap.innerHTML = "";
      return;
    }

    const slidesHtml = anuncios
      .map((an, idx) => {
        const hasPhotos = Array.isArray(an.imagenes) && an.imagenes.filter(Boolean).length > 0;
        const url = buildUrl(an);
        const isExternal = url.startsWith("http");
        const ctaHtml = an.textoEnlace
          ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(url)}" ${isExternal ? 'target="_blank" rel="noopener"' : ""}>${escapeHtml(an.textoEnlace)}</a>`
          : "";
        return `
          <article class="anuncio-slide ${hasPhotos ? "" : "sin-fotos"}">
            ${renderMedia(an, idx)}
            <div class="anuncio-body">
              <p class="eti">${escapeHtml(an.etiqueta || "Anuncio")}</p>
              <h3>${escapeHtml(an.titulo || "")}</h3>
              <p>${escapeHtml(an.descripcion || "")}</p>
              ${ctaHtml}
            </div>
          </article>
        `;
      })
      .join("");

    viewport.innerHTML = `<div class="anuncios-track" id="anunciosTrack">${slidesHtml}</div>`;
    if (dotsWrap) {
      dotsWrap.innerHTML = anuncios
        .map(
          (_, i) =>
            `<button class="anuncio-dot ${i === activeSlide ? "is-active" : ""}" type="button" data-slide="${i}" aria-label="Ir al anuncio ${i + 1}"></button>`
        )
        .join("");
    }
    updatePosition();
  };

  const goToSlide = (idx) => {
    if (!anuncios.length) return;
    activeSlide = (idx + anuncios.length) % anuncios.length;
    updatePosition();
  };

  const startAuto = () => {
    clearInterval(autoTimer);
    if (anuncios.length > 1) {
      autoTimer = window.setInterval(() => goToSlide(activeSlide + 1), 6500);
    }
  };

  prevBtn?.addEventListener("click", () => { goToSlide(activeSlide - 1); startAuto(); });
  nextBtn?.addEventListener("click", () => { goToSlide(activeSlide + 1); startAuto(); });
  dotsWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-slide]");
    if (!btn) return;
    goToSlide(Number(btn.dataset.slide));
    startAuto();
  });

  viewport.addEventListener("click", (e) => {
    const prevPhoto = e.target.closest("[data-photo-prev]");
    const nextPhoto = e.target.closest("[data-photo-next]");
    if (!prevPhoto && !nextPhoto) return;
    const slideIdx = Number((prevPhoto || nextPhoto).dataset[prevPhoto ? "photoPrev" : "photoNext"]);
    const fotos = anuncios[slideIdx]?.imagenes || [];
    if (!fotos.length) return;
    photoIndices[slideIdx] = (photoIndices[slideIdx] + (prevPhoto ? -1 : 1) + fotos.length) % fotos.length;
    render();
    startAuto();
  });

  viewport.addEventListener("mouseenter", () => clearInterval(autoTimer));
  viewport.addEventListener("mouseleave", startAuto);

  fetch(`${dbUrl}/anuncios.json`)
    .then((r) => r.json())
    .then((data) => {
      anuncios = data ? Object.entries(data).map(([id, v]) => ({ id, ...v })) : [];
      photoIndices = anuncios.map(() => 0);
      activeSlide = 0;
      render();
      startAuto();
    })
    .catch(() => render());
})();