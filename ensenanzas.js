(() => {
  const viewport = document.querySelector("[data-ensenanzas-container]");
  const dotsWrap = document.getElementById("ensenanzasDots");
  const prevBtn = document.getElementById("ensenanzaPrevBtn");
  const nextBtn = document.getElementById("ensenanzaNextBtn");
  const dbUrl = window.ICVS_FIREBASE?.databaseURL;
  if (!viewport || !dbUrl) return;

  const escapeHtml = (str = "") =>
    String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const extractYouTubeId = (input = "") => {
    const trimmed = String(input).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:v=|\/shorts\/|\/live\/|youtu\.be\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : "";
  };

  let items = [];
  let activeSlide = 0;
  let playingSlide = null;
  let autoTimer = null;

  const updatePosition = () => {
    const track = document.getElementById("ensenanzasTrack");
    if (track) track.style.transform = `translateX(-${activeSlide * 100}%)`;
    dotsWrap?.querySelectorAll(".anuncio-dot").forEach((dot, i) => {
      dot.classList.toggle("is-active", i === activeSlide);
    });
  };

  const render = () => {
    if (!items.length) {
      viewport.innerHTML = `<article class="anuncio-slide sin-fotos"><div class="anuncio-body"><p class="eti">YouTube</p><h3>Sin enseñanzas publicadas</h3><p>Agregue videos desde ICVS WebControl.</p></div></article>`;
      if (dotsWrap) dotsWrap.innerHTML = "";
      return;
    }

    const slidesHtml = items
      .map((item, idx) => {
        const vid = extractYouTubeId(item.youtubeUrl || item.videoId || "");
        const thumb = vid ? `https://img.youtube.com/vi/${vid}/hqdefault.jpg` : "rect.png";
        const isPlaying = playingSlide === idx && vid;

        const mediaHtml = isPlaying
          ? `<div class="anuncio-media"><iframe src="https://www.youtube.com/embed/${vid}?autoplay=1" title="${escapeHtml(item.titulo || "Enseñanza")}" allow="autoplay; encrypted-media" allowfullscreen style="width:100%;height:100%;border:0"></iframe></div>`
          : `<div class="anuncio-media" style="cursor:pointer" data-play-video="${idx}">
               <img src="${thumb}" alt="${escapeHtml(item.titulo || "Enseñanza")}" loading="lazy" onerror="this.src='rect.png'">
             </div>`;

        return `
          <article class="anuncio-slide">
            ${mediaHtml}
            <div class="anuncio-body">
              <p class="eti">${escapeHtml(item.etiqueta || "Enseñanza")}</p>
              <h3>${escapeHtml(item.titulo || "")}</h3>
              <p>${escapeHtml(item.descripcion || "")}</p>
              <div class="btn-row">
                ${vid ? `<button class="btn btn-primary btn-sm" type="button" data-play-video="${idx}">Reproducir aquí</button>` : ""}
                <a class="btn btn-outline btn-sm" href="${vid ? `https://www.youtube.com/watch?v=${vid}` : "https://www.youtube.com/@iglesiacristianavisionsalvador"}" target="_blank" rel="noopener">Ver en YouTube</a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    viewport.innerHTML = `<div class="anuncio-track" id="ensenanzasTrack">${slidesHtml}</div>`;
    if (dotsWrap) {
      dotsWrap.innerHTML = items
        .map(
          (_, i) =>
            `<button class="anuncio-dot ${i === activeSlide ? "is-active" : ""}" type="button" data-eslide="${i}" aria-label="Ir a la enseñanza ${i + 1}"></button>`
        )
        .join("");
    }
    updatePosition();
  };

  const goToSlide = (idx) => {
    if (!items.length) return;
    playingSlide = null;
    activeSlide = (idx + items.length) % items.length;
    render();
  };

  const startAuto = () => {
    clearInterval(autoTimer);
    if (items.length > 1 && playingSlide === null) {
      autoTimer = window.setInterval(() => goToSlide(activeSlide + 1), 7000);
    }
  };

  prevBtn?.addEventListener("click", () => { goToSlide(activeSlide - 1); startAuto(); });
  nextBtn?.addEventListener("click", () => { goToSlide(activeSlide + 1); startAuto(); });
  dotsWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-eslide]");
    if (!btn) return;
    goToSlide(Number(btn.dataset.eslide));
    startAuto();
  });
  viewport.addEventListener("click", (e) => {
    const play = e.target.closest("[data-play-video]");
    if (!play) return;
    playingSlide = Number(play.dataset.playVideo);
    clearInterval(autoTimer);
    render();
  });

  fetch(`${dbUrl}/ensenanzas.json`)
    .then((r) => r.json())
    .then((data) => {
      items = data ? Object.entries(data).map(([id, v]) => ({ id, ...v })) : [];
      activeSlide = 0;
      render();
      startAuto();
    })
    .catch(() => render());
})();