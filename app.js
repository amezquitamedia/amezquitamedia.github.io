/* Lógica del portafolio. No hace falta tocar este archivo para cambiar videos: usa videos.js */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Reconocer el tipo de enlace ---------- */
  function analizar(fuente = "") {
    const f = fuente.trim();
    let m;
    if ((m = f.match(/(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)))
      return {
        tipo: "youtube",
        embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
        mini: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`,
      };
    if ((m = f.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)))
      return {
        tipo: "vimeo",
        embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1&title=0&byline=0&portrait=0${m[2] ? "&h=" + m[2] : ""}`,
        mini: `https://vumbnail.com/${m[1]}.jpg`,
      };
    if ((m = f.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]{20,})/)))
      return {
        tipo: "drive",
        embed: `https://drive.google.com/file/d/${m[1]}/preview`,
        mini: `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`,
      };
    if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(f)) return { tipo: "archivo", src: f, mini: "" };
    return { tipo: "desconocido" };
  }

  /* ---------- Datos ---------- */
  const todos = (window.VIDEOS || [])
    .filter((v) => v && !v.oculto && v.titulo && v.fuente)
    .map((v, i) => {
      const a = analizar(v.fuente);
      if (a.tipo === "desconocido")
        console.warn(`[Portafolio] No reconozco el enlace de «${v.titulo}». Usa YouTube, Vimeo, Google Drive o un archivo .mp4.`);
      return { ...v, i, ...a, vertical: v.formato === "vertical", mini: v.miniatura || a.mini };
    })
    .filter((v) => v.tipo !== "desconocido");

  const categorias = (window.CATEGORIAS || []).map((c) => (typeof c === "string" ? { nombre: c } : c));
  // Categorías usadas que no estén declaradas se añaden al final
  todos.forEach((v) => {
    if (v.categoria && !categorias.some((c) => c.nombre === v.categoria)) categorias.push({ nombre: v.categoria });
  });
  const usadas = categorias.filter((c) => todos.some((v) => v.categoria === c.nombre));

  const destacado = todos.find((v) => v.destacado) || null;
  let filtro = "Todos";
  let lista = []; // lo que se puede recorrer en el reproductor

  /* ---------- Tarjetas ---------- */
  const iconoPlay = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';

  function miniatura(v) {
    if (v.mini) return `<img src="${esc(v.mini)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`;
    if (v.tipo === "archivo") return `<video src="${esc(v.src)}#t=0.5" muted playsinline preload="metadata"></video>`;
    return "";
  }

  function tarjeta(v, grande = false) {
    return `
      <button class="card ${v.vertical ? "vertical" : ""}" type="button" data-i="${v.i}" aria-label="Reproducir: ${esc(v.titulo)}">
        <div class="thumb">
          <span class="ph" aria-hidden="true">A</span>
          ${miniatura(v)}
          <span class="play">${iconoPlay}</span>
        </div>
        ${grande ? "" : metaHTML(v)}
      </button>`;
  }

  function metaHTML(v, badge = "") {
    return `<div class="meta">
        ${badge}
        ${v.categoria ? `<p class="cat">${esc(v.categoria)}</p>` : ""}
        <h3>${esc(v.titulo)}</h3>
        ${v.descripcion ? `<p class="desc">${esc(v.descripcion)}</p>` : ""}
      </div>`;
  }

  function pintar() {
    const grid = $("#grid");
    const dest = $("#destacado");
    const vacio = $("#vacio");

    const visibles = todos.filter((v) => filtro === "Todos" || v.categoria === filtro);
    const mostrarDestacado = destacado && filtro === "Todos";
    const resto = visibles.filter((v) => !(mostrarDestacado && v === destacado));

    dest.innerHTML = mostrarDestacado
      ? `<div class="featured ${destacado.vertical ? "vertical" : ""}">
           ${tarjeta(destacado, true)}
           ${metaHTML(destacado, '<span class="badge">Trabajo destacado</span>')}
         </div>`
      : "";

    grid.classList.toggle("solo-vertical", resto.length > 0 && resto.every((v) => v.vertical));
    grid.innerHTML = resto.map((v) => tarjeta(v)).join("");

    lista = mostrarDestacado ? [destacado, ...resto] : resto;
    vacio.hidden = todos.length > 0;
    $(".filters").hidden = usadas.length < 2;
  }

  function pintarFiltros() {
    const nombres = ["Todos", ...usadas.map((c) => c.nombre)];
    const cont = $("#filtros");
    cont.innerHTML = nombres
      .map((n) => `<button type="button" role="tab" aria-selected="${n === filtro}" data-cat="${esc(n)}">${esc(n)}</button>`)
      .join("");
    cont.onclick = (e) => {
      const b = e.target.closest("button[data-cat]");
      if (!b) return;
      filtro = b.dataset.cat;
      cont.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
      pintar();
    };
  }

  /* ---------- Reproductor ---------- */
  const player = $("#player");
  const frame = $("#player-frame");
  let actual = -1;
  let ultimoFoco = null;

  function abrir(pos) {
    const v = lista[pos];
    if (!v) return;
    actual = pos;
    player.classList.toggle("vertical", v.vertical);
    $("#player-titulo").textContent = v.titulo;
    $("#player-cat").textContent = v.categoria || "";
    $("#player-desc").textContent = v.descripcion || "";
    frame.innerHTML =
      v.tipo === "archivo"
        ? `<video src="${esc(v.src)}" controls autoplay playsinline ${v.miniatura ? `poster="${esc(v.miniatura)}"` : ""}></video>`
        : `<iframe src="${esc(v.embed)}" title="${esc(v.titulo)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    $("#prev").disabled = lista.length < 2;
    $("#next").disabled = lista.length < 2;
    if (player.hidden) {
      ultimoFoco = document.activeElement;
      player.hidden = false;
      document.body.classList.add("locked");
      $(".player-close").focus();
    }
  }

  function cerrar() {
    frame.innerHTML = ""; // detiene el video
    player.hidden = true;
    document.body.classList.remove("locked");
    if (ultimoFoco) ultimoFoco.focus();
  }

  const mover = (d) => abrir((actual + d + lista.length) % lista.length);

  document.addEventListener("click", (e) => {
    const card = e.target.closest(".card[data-i]");
    if (card) {
      const pos = lista.findIndex((v) => v.i === Number(card.dataset.i));
      abrir(pos);
    }
    if (e.target.closest("[data-cerrar]")) cerrar();
  });
  $("#prev").onclick = () => mover(-1);
  $("#next").onclick = () => mover(1);
  document.addEventListener("keydown", (e) => {
    if (player.hidden) return;
    if (e.key === "Escape") cerrar();
    if (e.key === "ArrowRight") mover(1);
    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "Tab") {
      // mantener el foco dentro del reproductor
      const f = [...player.querySelectorAll("button:not([disabled])")];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  // Deslizar a los lados en el celular
  let x0 = null;
  player.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  player.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 60 && !e.target.closest(".player-frame")) mover(dx < 0 ? 1 : -1);
    x0 = null;
  });

  /* ---------- Barra y animaciones ---------- */
  const nav = $("#nav");
  const alScroll = () => nav.classList.toggle("solid", window.scrollY > 40);
  window.addEventListener("scroll", alScroll, { passive: true });
  alScroll();
  requestAnimationFrame(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in")));
  $("#anio").textContent = new Date().getFullYear();

  pintarFiltros();
  pintar();
})();
