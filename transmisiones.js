(() => {
  const rail = document.querySelector("[data-transmisiones-rail]");
  const dbUrl = window.ICVS_FIREBASE?.databaseURL;
  if (!rail || !dbUrl) return;

  const escapeHtml = (str = "") =>
    String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const render = (items) => {
    if (!items.length) {
      rail.innerHTML = `<span class="stream-tag">Sin transmisiones programadas por ahora.</span>`;
      return;
    }

    rail.innerHTML = items
      .map((tx) => {
        const plataforma = tx.plataforma === "instagram" ? "Instagram" : "Facebook";
        const liveBadge = tx.enVivo ? `<span class="stream-live-badge">EN VIVO</span>` : "";
        return `
          <a class="stream-card" href="${escapeHtml(tx.url || "#")}" target="_blank" rel="noopener">
            <span class="stream-thumb-wrap">
              <img src="${escapeHtml(tx.miniatura || "circ.jpg")}" alt="Miniatura de ${escapeHtml(tx.titulo || "transmisión")}" loading="lazy">
              ${liveBadge}
            </span>
            <span class="stream-meta">
              <span class="stream-plat">${plataforma}</span>
              <span class="stream-title">${escapeHtml(tx.titulo || "Transmisión")}</span>
              <span class="stream-tag">${escapeHtml(tx.etiqueta || "")}</span>
            </span>
          </a>
        `;
      })
      .join("");
  };

  const load = async () => {
    try {
      const res = await fetch(`${dbUrl}/transmisiones.json`);
      const data = await res.json();
      const items = data ? Object.entries(data).map(([id, v]) => ({ id, ...v })) : [];
      render(items);
    } catch {
      render([]);
    }
  };

  load();
})();