/* Lógica del portafolio. No hace falta tocar este archivo para cambiar videos: usa videos.js */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lim = (n, a, b) => Math.min(b, Math.max(a, n));
  const mix = (a, b, p) => a + (b - a) * p;
  const suave = (p) => { p = lim(p, 0, 1); return p * p * (3 - 2 * p); };
  const reloj = (t) => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`; };
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raton = matchMedia("(hover: hover) and (pointer: fine)");
  const ahorro = calma || !!(navigator.connection && navigator.connection.saveData);
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

  const IC = {
    play: '<svg class="lleno-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z"/></svg>',
    pausa: '<svg class="lleno-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>',
    otra: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500"/></svg>',
    son: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.300 4.300 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>',
    mudo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>',
    pleno: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    chico: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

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
  const usados = new Set();
  function slugDe(v) { // nombre para el enlace directo: #ver-llados-la-semilla
    const limpia = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const archivo = (v.fuente.match(/([^/]+)\.(?:mp4|webm|mov|m4v)(?:\?|$)/i) || [])[1];
    const base = limpia(archivo || v.titulo) || "video"; let s = base, n = 2;
    while (usados.has(s)) s = `${base}-${n++}`;
    usados.add(s); return s;
  }
  const todos = (window.VIDEOS || [])
    .filter((v) => v && !v.oculto && v.titulo && v.fuente)
    .map((v, i) => {
      const a = analizar(v.fuente);
      if (a.tipo === "desconocido")
        console.warn(`[Portafolio] No reconozco el enlace de «${v.titulo}». Usa YouTube, Vimeo, Google Drive o un archivo .mp4.`);
      return { ...v, i, ...a, slug: slugDe(v), vertical: v.formato === "vertical", mini: v.miniatura || a.mini };
    })
    .filter((v) => v.tipo !== "desconocido");

  const categorias = (window.CATEGORIAS || []).map((c) => (typeof c === "string" ? { nombre: c } : c));
  todos.forEach((v) => {
    if (v.categoria && !categorias.some((c) => c.nombre === v.categoria)) categorias.push({ nombre: v.categoria });
  });
  const destacado = todos.find((v) => v.destacado) || null, reels = todos.filter((v) => v !== destacado);
  const usadas = categorias.filter((c) => reels.some((v) => v.categoria === c.nombre)); // los filtros son del arco
  let filtro = "Todos";
  let lista = []; // lo que se recorre al ver un video, en el orden de la página: el destacado y luego los reels del arco

  /* ============================================================
     El destacado y el arco
     ------------------------------------------------------------
     El destacado va solo y en grande; debajo, el arco: una fila que se pasa de un lado a otro.
     Todo sale de tres números: por dónde va el arco (D), por dónde va el recorrido cuando se ve
     un video (E: destacado, primer reel, segundo…) y cuánto está abierta la pieza (ap: 0 en su
     sitio, 1 viéndose). El sitio, el giro, el tamaño y la luz de cada pieza son una función
     continua de ellos, así que nada salta. La pieza que se abre es la misma que estaba en la
     página: solo crece, y al cerrar hace el camino inverso.
     ============================================================ */
  const arco = $("#arco"), caja = $("#arco-caja"), dar = $("#dar"), pieArco = $("#pie-arco"), marcas = $("#marcas"), nav = $("#nav"), penumbra = $("#penumbra");
  const seccion = $("#trabajos"), abanico = $("#abanico"), destCaja = $("#dest-caja"), darD = $("#dar-d"), pieD = $("#dest-pie");
  const V916 = 9 / 16, mod = (a, n) => ((a % n) + n) % n;
  function bezier(x1, y1, x2, y2) {
    const f = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
    return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, t = x; for (let i = 0; i < 22; i++) { f(t, x1, x2) < x ? (a = t) : (b = t); t = (a + b) / 2; } return f(t, y1, y2); };
  }
  const crece = bezier(0.34, 0, 0.13, 1), sale = bezier(0.22, 1, 0.36, 1);

  const P = { n: 0, m: 0, H: 400, per: 1200 }; // medidas. m y n: reels del arco
  let D = 0, vD = 0, dest = 0, ap = 0, cambio = 1, letra = 1, raw = 0; // dest: sitio del arco al que va
  let E = 0, vE = 0, dv = 0, VN = 0, mundo = "a"; // dv: número del recorrido al que va; mundo: de dónde es lo que se ve ("d" destacado, "a" arco)
  let viendo = false, cerrando = false, act = null, g = null;
  // pantalla completa. fp: cuánto ha crecido de su cuadro a toda la pantalla; eje: hacia dónde se pasa (en vertical si el video va acostado)
  let lleno = false, fp = 0, eje = "x", cc = 0; const corr = { x: 0, y: 0, k: 0 }; // corr·cc: lo que falta por alcanzar cuando el navegador cambia la ventana a mitad

  // Un valor que va de un punto a otro en un tiempo dado
  const tramos = {};
  function tramo(k, de, a, ms, curva, pon, fin) { if (calma) { delete tramos[k]; pon(a); if (fin) fin(); return; } tramos[k] = { de, a, ms, curva, pon, fin, t: 0 }; pide(); }
  function pasaTramos(dt) {
    let vivo = false;
    for (const k in tramos) { const o = tramos[k]; o.t += dt * 1000; const p = lim(o.t / o.ms, 0, 1); o.pon(mix(o.de, o.a, o.curva(p))); vivo = true; if (p >= 1) { delete tramos[k]; if (o.fin) o.fin(); } }
    return vivo;
  }

  /* ----- Piezas ----- */
  const fotoHTML = (v) => v.mini
    ? `<img src="${esc(v.mini)}" alt="" decoding="async" draggable="false" referrerpolicy="no-referrer" onerror="this.remove()">`
    : v.tipo === "archivo" ? `<video src="${esc(v.src)}#t=0.5" muted playsinline preload="metadata"></video>` : "";
  const piezas = [];
  function crear(v, padre) {
    const el = document.createElement("button");
    el.type = "button"; el.className = `pieza ${v.vertical ? "v" : "h"}`; el.draggable = false; el.tabIndex = -1;
    // base: miniatura y clip. lleno: el video entero, encima
    el.innerHTML = `<span class="cara"><span class="base"><span class="ph" aria-hidden="true">A</span>${fotoHTML(v)}</span><span class="lleno"></span></span><span class="luz"></span><span class="sombra"></span>`;
    el.style.display = "none"; padre === arco ? arco.appendChild(el) : padre.prepend(el);
    const q = { v, el, base: $(".base", el), lleno: $(".lleno", el), luz: $(".luz", el), sombra: $(".sombra", el), en: calma || raw > 1 ? 1 : 0, ver: false, grande: padre !== arco, j: -1 };
    piezas.push(q); return q;
  }
  const qd = destacado ? crear(destacado, destCaja) : null;
  const bolsa = new Map(), ranura = (v) => { if (!bolsa.has(v)) bolsa.set(v, crear(v, arco)); return bolsa.get(v); };
  let fila = []; // los sitios del arco, en orden

  const cima = (el) => el.getBoundingClientRect().top, base = (el) => el.getBoundingClientRect().bottom;
  function colocar(nueva) {
    const va = viendo && !nueva && P.O ? deO(E) : dv; // por dónde iba el recorrido, para seguir desde ahí con las medidas nuevas
    const vs = reels.filter((v) => filtro === "Todos" || v.categoria === filtro), m = vs.length;
    lista = (destacado ? [destacado] : []).concat(vs); VN = lista.length;
    $("#vacio").hidden = todos.length > 0; $("#filtros").hidden = usadas.length < 2; $("#destacado").hidden = !destacado; abanico.hidden = !m;
    medir(); P.m = m; P.bucle = m >= 5; P.grupo = m > 0 && m < 5; // cada video es una sola pieza: con pocos no da la vuelta y se colocan como grupo
    const era = fila.length ? fila[mod(dest, fila.length)].v : null;
    fila = vs.map(ranura);
    P.n = fila.length; const n = P.n;
    if (!VN) return;
    if (nueva) { dest = vs.includes(era) ? vs.indexOf(era) : m === 3 ? 1 : 0; vD = 0; } // la que estaba en el medio sigue siendo la activa

    // el destacado: todo el ancho del contenido, mientras quepa con su título y su texto
    if (destacado) {
      const ar = destacado.vertical ? V916 : 1 / V916, ancho = P.vw - 2 * P.pad; let w = Math.min(ancho, P.vh);
      $("#d-cat").textContent = ["Trabajo destacado", destacado.duracion ? reloj(destacado.duracion) : ""].filter(Boolean).join("  ·  ");
      $("#d-nom").textContent = destacado.titulo; $("#d-desc").textContent = destacado.descripcion || "";
      for (let i = 0; i < 3; i++) {
        seccion.style.setProperty("--dw", `${w}px`); destCaja.style.height = `${w / ar}px`;
        const alto = P.vh - P.nav - (cima(destCaja) - cima(seccion)) - (base(pieD) - base(destCaja)) - (P.vw < 760 ? 14 : 24);
        w = Math.floor(Math.min(ancho, Math.max(alto, Math.min(240, P.vh * 0.62)) * ar));
      }
      seccion.style.setProperty("--dw", `${w}px`); P.dh = Math.round(w / ar); destCaja.style.height = `${P.dh}px`; qd.aw = w;
      qd.el.setAttribute("aria-label", `Reproducir: ${destacado.titulo}. Trabajo destacado${destacado.duracion ? `. Dura ${reloj(destacado.duracion)}` : ""}`); qd.el.tabIndex = 0;
    } else seccion.style.removeProperty("--dw");

    if (n) {
      const lado = abanico.classList.contains("al-lado"); abanico.classList.remove("al-lado"); // se mide sin desplazar; el texto de antes sigue en su sitio hasta apagarse
      const alto = P.vh - P.nav - (cima(caja) - cima(destacado ? abanico : seccion)) - (base(marcas) - base(caja)) - (P.vw < 760 ? 10 : 20); abanico.classList.toggle("al-lado", lado);
      P.H = Math.round(lim(alto, 220, Math.min(760, P.vw * 1.25))); caja.style.height = `${P.H}px`;
    }
    medir(); const H = P.H; P.per = Math.max(1000, H * 2.5); P.ga = lim(P.vw * 0.022, 14, 36);
    fila.forEach((q) => { q.aw = q.v.vertical ? H * V916 : Math.min((H * 0.8) / V916, P.vw * (P.vw < 760 ? 0.8 : P.vw < 1000 && P.vh > P.vw ? 0.74 : 0.54)); });
    encuadrar();
    if (n) {
      P.A = sitios(fila, (q) => q.aw, P.ga);
      // del recorrido a la pantalla: cuanto más lejos del medio, más atrás, más girada y más junta
      const paso = H / 80; P.paso = paso; P.X = [0];
      for (let i = 1; i < 900; i++) { const c = curvaEn((i - 0.5) * paso); P.X.push(P.X[i - 1] + paso * c.s * Math.cos(c.r * G)); }
      D = enD(dest); fijos();
      if (letra >= 0.3) letrero();
    }
    piezas.forEach((q) => { if (q !== qd && !q.va && !fila.includes(q)) { q.el.style.display = "none"; q.ver = false; pararClip(q); } });
    if (viendo) { hondo = false; mapa(); if (!g) E = enO(va); }
    textoDe = -1; pide();
  }
  // El tamaño de cada pieza abierta. En la página es la misma pieza, más pequeña: por eso siempre está nítida
  function encuadrar() {
    const fs = lista.map(frente);
    piezas.forEach((q) => {
      const i = lista.indexOf(q.v); if (i < 0 || !q.aw) return;
      q.f = fs[i]; q.F = frenteLleno(q.v); q.w = q.f.w; q.h = q.f.h; q.ra = q.aw / q.w;
      q.el.style.width = `${q.w}px`; q.el.style.height = `${q.h}px`; q.r0 = (P.vw < 760 ? 12 : 14) / q.ra; q.el.style.setProperty("--r", `${q.r0}px`); q.el.style.setProperty("--b", `${Math.max(1, 1 / q.ra).toFixed(2)}px`); q.fz = -1;
    });
    P.O = sitios(fs, (f) => f.w, Math.max(24, P.vw * 0.05));
  }
  // sitios sobre la fila extendida, según el ancho real de cada pieza
  function sitios(l, an, gap) { const c = [0], n = l.length; for (let i = 0; i < n; i++) c.push(c[i] + (an(l[i]) + an(l[(i + 1) % n])) / 2 + gap); return c; }
  const G = Math.PI / 180;
  function curvaEn(t) { const v = Math.abs(t) / P.H, w = Math.sqrt(v * v + 0.03) - 0.1732; return { s: 1 / (1 + 0.5 * w), r: (38 * v) / Math.sqrt(v * v + 0.3), o: 1 - 1 / (1 + 1.25 * w) }; }
  function enX(t) { const p = Math.min(Math.abs(t) / P.paso, P.X.length - 2), i = Math.floor(p); return Math.sign(t) * mix(P.X[i], P.X[i + 1], p - i); }
  // de número de pieza (con decimales) a recorrido, y al revés. C: sitios; n: cuántos; b: da la vuelta
  function aD(s, C, n, b) {
    if (n < 2) return s * 300;
    const j = b ? Math.floor(s) : lim(Math.floor(s), 0, n - 2), k = b ? Math.floor(j / n) : 0, i = j - k * n;
    return k * C[n] + mix(C[i], C[i + 1], s - j);
  }
  function aS(d, C, n, b) {
    if (n < 2) return d / 300;
    const k = b ? Math.floor(d / C[n]) : 0, r = d - k * C[n], u = b ? n - 1 : n - 2;
    let i = 0; while (i < u && r >= C[i + 1]) i++;
    return k * n + i + (r - C[i]) / (C[i + 1] - C[i]);
  }
  const enD = (s) => aD(s, P.A, P.n, P.bucle), enS = (d) => aS(d, P.A, P.n, P.bucle); // en el arco
  const enO = (s) => aD(s, P.O, VN, true), deO = (d) => aS(d, P.O, VN, true); // viendo: siempre da la vuelta
  function medir() {
    const c = getComputedStyle($("#sonda")), px = (k) => parseFloat(c[k]) || 0, vv = window.visualViewport;
    P.sa = { t: px("paddingTop"), r: px("paddingRight"), b: px("paddingBottom"), l: px("paddingLeft") };
    P.vw = document.documentElement.clientWidth; P.vh = innerHeight; P.nav = nav.offsetHeight; P.pad = parseFloat(getComputedStyle(seccion).paddingLeft) || 20;
    P.alto = vv && Math.abs(vv.scale - 1) < 0.02 ? Math.min(innerHeight, Math.round(vv.height)) : innerHeight; // lo que de verdad se ve
    P.top = cima(caja) + scrollY; P.topD = cima(destCaja) + scrollY;
    document.documentElement.style.setProperty("--nav", `${P.nav}px`);
    const f = $("#filtros"), a = f.getBoundingClientRect(), b = $(".nav-links").getBoundingClientRect(), g = $(".brand").getBoundingClientRect();
    P.fTop = cima(f) + scrollY; P.fTecho = b.bottom; P.choca = a.width > 0 && a.right > b.left - 8 && a.left < b.right + 8 || a.width > 0 && a.left < g.right + 8; // en pantallas estrechas, los filtros pasan justo por debajo del menú
  }
  // Los filtros se apagan al acercarse al menú y ya no están cuando llegarían a tocarlo. Van con el dedo, sin tiempos
  function velaFiltros() {
    const f = $("#filtros"), e = P.choca ? suave(lim((P.fTop - scrollY - P.fTecho - 3) / 21, 0, 1)) : 1; if (e === P.fe) return; P.fe = e;
    f.style.opacity = e === 1 ? "" : e.toFixed(3); f.style.scale = e === 1 ? "" : mix(0.96, 1, e).toFixed(4); f.style.visibility = e ? "" : "hidden";
  }

  // La separación que se ve es siempre la misma, aunque cada pieza tenga otro ancho, otro giro y otra distancia
  function arrimar() {
    const o = [...fila].sort((a, b) => a.u - b.u), m = lim(o.findIndex((q) => q.u > 0), 0, o.length), der = m === 0 && o[o.length - 1].u <= 0 ? o.length : m;
    const borde = (q, dir, filo) => { // dir: a qué lado crece la fila. Devuelve el centro (en pantalla) y el filo de fuera
      const w = q.aw / 2, a = -Math.sign(q.t) * q.c.r * G, z = P.per * (1 - 1 / q.c.s), cz = Math.cos(a) * w, sz = Math.sin(a) * w;
      const pr = (l, x) => (x + l * cz) / (1 - (z - l * sz) / P.per);
      const x = filo === null ? enX(q.t) / q.c.s : filo * (1 - (z + dir * sz) / P.per) + dir * cz;
      return { x: x * q.c.s, fuera: pr(dir, x), dentro: pr(-dir, x) };
    };
    const desde = (k) => { // coloca todas a partir de la pieza k
      const xs = [], b = borde(o[k], 1, null); xs[k] = b.x; let f = b.fuera;
      for (let i = k + 1; i < o.length; i++) { const c = borde(o[i], 1, f + P.ga * (o[i].c.s + 0.1)); xs[i] = c.x; f = c.fuera; }
      f = b.dentro;
      for (let i = k - 1; i >= 0; i--) { const c = borde(o[i], -1, f - P.ga * (o[i].c.s + 0.1)); xs[i] = c.x; f = c.fuera; }
      return xs;
    };
    const izq = der - 1;
    if (izq < 0 || der >= o.length) { const k = izq < 0 ? 0 : o.length - 1, a = desde(k); o.forEach((q, i) => (q.x0 = a[i])); return; }
    const a = desde(izq), b = desde(der), p = suave(-o[izq].u / (o[der].u - o[izq].u)); // entre dos, se reparte: así nada salta al cambiar de medio
    o.forEach((q, i) => (q.x0 = mix(a[i], b[i], p)));
  }

  // Dónde está cada pieza del arco cuando se va por el número s. ex: lo que se ha tirado de más en un extremo
  function reparte(s, d, ex) {
    const n = P.n;
    // primero, la distancia de cada una al medio, siempre por el lado más corto; luego se arriman según lo que ocupan ya giradas
    fila.forEach((q, i) => {
      let u = i - s, k = 0; if (P.bucle) { k = -Math.round(u / n); u += k * n; }
      q.u = u; q.t = P.A[i] + k * P.A[n] - d; q.c = curvaEn(q.t);
    });
    arrimar();
    fila.forEach((q) => { q.r = -Math.sign(q.t) * q.c.r; if (P.bucle) q.x0 *= P.abre; });
    if (P.grupo) agrupa(s, ex);
  }
  // Un grupo (menos de cinco): se ve entero, sin dar la vuelta. En computadora, el nombre va en grande a la izquierda
  // y las piezas ocupan el resto y todo el alto; en celular, la activa y su vecina, centradas bajo los filtros
  function agrupa(s, ex) {
    const W = P.vw, k = P.lado ? 1 + 84 / P.H : 1; let a = 1e9, b = -1e9, m = 0;
    fila.forEach((q) => { const h = (q.aw * q.c.s * Math.cos(q.c.r * G)) / 2; a = Math.min(a, (q.x0 - h) * k); b = Math.max(b, (q.x0 + h) * k); m = Math.max(m, q.aw); });
    P.ancho = b - a; P.aum = k; P.dy = P.lado ? 42 : 0;
    // cuánto se corre el grupo entero. Se sabe para cada activa y, entre una y otra, se reparte por igual: el paso es un solo movimiento
    let x = 0; const izq = P.pad + W * 0.35 - W / 2, der = W / 2 - P.pad, i = Math.min(Math.floor(s), P.n - 2);
    if (P.C) x = P.n > 1 ? mix(P.C[i], P.C[i + 1], s - i) : P.C[0];
    else if (P.lado) x = b - a <= der - izq ? (izq + der - a - b) / 2 : Math.max(izq + (m * k) / 2, der - b); // si no caben todas, la activa va junto al nombre y las demás siguen a la derecha
    else { const tope = Math.max(0, W / 2 - (W < 760 ? 20 : P.pad + 60) - m / 2); x = lim(-(a + b) / 2, -tope, tope); }
    P.x = x; x += ex; // más allá de la última cede un poco, hacia donde tira el dedo
    fila.forEach((q) => { q.x0 = q.x0 * k + x; q.tapa = P.lado ? suave((q.x0 - (q.aw * q.c.s * k) / 2 - izq + 170) / 160) : 1; }); // al lado, nunca encima del nombre
  }
  // El centro de cada pieza cuando es la activa: ahí va el botón de reproducir
  function fijos() {
    P.abre = P.aum = 1; P.dy = 0; P.lado = P.grupo && P.n > 1 && P.vw >= 900 && P.vh < P.vw;
    if (P.bucle && P.vw >= 900) { // el arco se abre lo justo para llenar el ancho
      reparte(0, 0, 0); const b = Math.max(...fila.filter((q) => Math.abs(q.u) < 2.1).map((q) => Math.abs(q.x0) + (q.aw * q.c.s * Math.cos(q.c.r * G)) / 2)); P.abre = lim((P.vw / 2 - 8) / b, 1, 1.16);
    }
    P.C = null; if (P.grupo) P.C = fila.map((q, i) => { reparte(i, enD(i), 0); return P.x; });
    // el grupo se corre en contra del dedo: esto lo compensa, para que la pieza lo siga uno a uno como en «Todos»
    P.dedo = P.grupo && P.n > 1 ? lim(P.A[P.n - 1] / Math.max(1, P.A[P.n - 1] - (P.C[P.n - 1] - P.C[0])), 1, 2.4) : 1;
    P.fijo = fila.map((q, i) => { if (!P.grupo) return 0; reparte(i, enD(i), 0); return q.x0; });
    P.fl = Math.min(P.vw / 2 - P.pad - 11, (P.ancho || 0) / 2 + 92);
  }

  /* ----- El cambio de filtro -----
     Nada viaja de lado. Lo que se va se retira en su propio sitio, hacia el fondo; lo que llega ya está
     colocado y viene de un poco más atrás, primero la del medio y luego sus vecinas, mientras lo otro aún se va. */
  const CAMBIO = { ms: 660, entra: 430, sale: 320, lejos: 0.85, fondo: 0.9, cede: 80, turno: 70 };
  function retirada(q, casa, t) { const f = q.de, p = lim(t / q.dura, 0, 1); Object.assign(casa, f, { s: f.s * mix(1, CAMBIO.lejos, suave(p) * f.op), op: f.op * (1 - suave(p * 1.12 - 0.12)) }); }
  function llegada(q, casa, t) {
    q.yendo = false;
    if (q.queda) { // está en las dos vistas y en el mismo sitio: ni se mueve
      const p = lim(t / 420, 0, 1), k = sale(p); for (const j in casa) casa[j] = mix(q.de[j], casa[j], k); q.asienta = suave((p - 0.35) / 0.4); return;
    }
    if (t < q.t0) { q.asienta = 0; q.yendo = true; if (q.de) { retirada(q, casa, t); const p = lim(t / q.dura, 0, 1); casa.op = q.de.op * (1 - Math.pow(p, 1.6)); } else casa.op = 0; return; } // también estaba antes, pero en otro sitio: se retira allí y aparece aquí
    const p = lim((t - q.t0) / CAMBIO.entra, 0, 1); casa.s *= mix(CAMBIO.fondo, 1, sale(p)); casa.op *= q.de ? 1 - Math.pow(1 - lim(p / 0.5, 0, 1), 2) : suave(p / 0.54); /* la que vuelve de otro sitio no se hace esperar: casi no llega a faltar */ q.asienta = suave((p - 0.35) / 0.4);
  }

  /* ----- Pintar un instante ----- */
  let presencia = { b: 1, t: 1 };
  let textoDe = -1;
  const n2 = (n) => n.toFixed(2);
  const vuelta = (d, n) => d - Math.round(d / n) * n;
  // Dónde está una pieza en el recorrido de ver: cuántas la separan de la que se ve y a cuántos píxeles
  function lugar(q, sv) { if (q.j < 0) return null; const u = VN > 1 ? vuelta(q.j - sv, VN) : -sv; return { u, a: Math.abs(u), x: VN > 1 ? enO(Math.round(u + sv)) - E : -E }; }
  // El cuadro de la pieza que se ve, entre su sitio y la pantalla completa
  const luzDe = (a) => 1 - suave(a / 0.9); // las que se alejan se apagan sobre el negro
  function marco(q) { return { x: mix(q.f.x, q.F.x, fp) + corr.x * cc, y: mix(q.f.y, q.F.y, fp) + corr.y * cc, w: mix(q.f.w, q.F.w, fp) * Math.exp(corr.k * cc) }; }
  const tramoLleno = () => (eje === "y" ? P.alto : P.vw) + 24;
  // casa: su sitio en la página. e: cuánto ha ido de ahí a verse en grande. top: dónde está su caja en la pantalla
  function poner3D(q, casa, l, e, top, plano) { // con plano solo devuelve la cuenta (true: sin giro en profundidad)
    const z = fp, m = marco(q), av = l ? l.u * tramoLleno() : 0; // a pantalla completa cada pieza ocupa una pantalla entera
    const vx = l ? mix(l.x, eje === "x" ? av : 0, z) + m.x - P.vw / 2 : casa.x * 1.6, vy = m.y + (eje === "y" ? av * z : 0), k = m.w / q.w, rz = q.F.gira ? 90 * z * e : 0;
    const a = l ? l.a : 9, so = mix(1 - 0.16 * suave(a), 1, z), x = mix(casa.x, vx, e), y = mix(casa.y, vy - top, e);
    const prof = mix(casa.s, so, e), tam = mix(q.ra * (casa.m || 1), k, e), giro = mix(casa.r, l ? -lim(l.u, -1, 1) * 16 * (1 - z) : casa.r, e), quieto = e === 1 && a < 0.0005;
    const fz = lleno ? 1 : 0; // a pantalla completa, sin esquinas ni filo: cambia una sola vez, al salir disparada
    if (q.fz !== fz) { q.fz = fz; q.el.style.setProperty("--r", `${(q.r0 * (1 - fz)).toFixed(2)}px`); q.el.style.setProperty("--bo", 1 - fz); }
    const c0 = `translate(${n2(-q.w / 2)}px,${n2(-q.h / 2)}px)`;
    const tr = quieto && !z && !cc
      ? `translate(${n2(q.f.x - q.w / 2)}px,${n2(y - q.h / 2)}px)`
      : quieto || plano ? `translate(${n2(m.x)}px,${n2(y)}px) rotate(${n2(rz)}deg) scale(${tam.toFixed(5)}) ${c0}`
      : `translate(${n2(P.vw / 2)}px,${n2(y)}px) perspective(${P.per.toFixed(0)}px) translate3d(${n2(x / prof)}px,0,${n2(P.per * (1 - 1 / prof))}px) rotateY(${n2(giro)}deg)${rz ? ` rotate(${n2(rz)}deg)` : ""} scale(${tam.toFixed(4)}) ${c0}`;
    if (plano !== undefined) return tr;
    if (q.tr !== tr) q.el.style.transform = q.tr = tr;
    pon(q.luz, "opacity", (1 - e).toFixed(3)); pon(q.sombra, "opacity", mix(casa.o, suave(a / 0.9), e).toFixed(3));
  }
  function seVe(q, ver) { if (ver === q.ver) return; q.ver = ver; q.el.style.display = ver ? "" : "none"; if (!ver) { pararClip(q); if (q !== act) limpiar(q); } }
  // Con el video delante y todo a oscuras, en cada cuadro solo se tocan el sitio y la luz de lo que se ve: la pieza que
  // sale, la que entra y los botones que las acompañan. La página de atrás ni se calcula ni se dibuja
  let hondo = false, abriendo = false; // abriendo: la pieza crece quieta y su botón de reproducir viaja con ella
  const pon = (el, k, v) => { const m = el.pu || (el.pu = {}); if (m[k] !== v) { m[k] = v; el.style[k] = v; } };
  const topDe = (q) => (q === qd ? P.topD : P.top) - scrollY;
  function pintaViendo(vuelan) {
    const sv = deO(E), zD = destCaja.classList.contains("encima");
    piezas.forEach((q) => { // las dos de al lado esperan ya puestas, apagadas: al pasar no hay nada que preparar
      const l = lugar(q, sv), ver = !!l && lista.includes(q.v) && (l.a < 1.001 || (!!vuelan && vuelan.has(q))); seVe(q, ver); if (!ver) return;
      poner3D(q, q.casa || CASA0, l, 1, topDe(q)); pon(q.sombra, "opacity", "0"); q.el.style.opacity = luzDe(l.a).toFixed(3); if (q !== qd) q.el.style.zIndex = 500 - Math.round(l.a * 10);
      if (q === qd && !zD) destCaja.classList.add("encima");
    });
    clava(sv);
  }
  const CASA0 = { x: 0, y: 0, s: 1, r: 0, o: 0 };
  function pintar() {
    if (vuelo) return; // ya va solo
    if (hondo !== (viendo && !cerrando && ap > 0.999)) { hondo = !hondo; if (!hondo) $("#pagina").classList.remove("tapada"), nav.classList.remove("plana"); }
    else if (hondo) return pintaViendo();
    pintaTodo(); if (viendo) clava(deO(E)); if (hondo) { $("#pagina").classList.add("tapada"); nav.classList.add("plana"); }
  }
  function pintaTodo() {
    const e = ap, sv = viendo ? deO(E) : 0, abierto = e > 0.999;
    // Las del mismo sitio que la que se ve la acompañan; las del otro esperan en su sitio, bajo la penumbra,
    // y solo salen al recorrido cuando ya está todo a oscuras
    const modo = (q, l) => (!viendo || mundo === (q.grande ? "d" : "a") ? "suya" : l && (abierto || (q.sobra && cerrando && e > 0.75)) ? "viene" : "espera");
    if (qd) {
      const l = viendo ? lugar(qd, sv) : null, m = modo(qd, l), en = sale(lim(qd.en, 0, 1)), k = m === "suya" ? e : m === "viene" ? 1 : 0;
      const casa = { x: 0, y: P.dh / 2 + (1 - en) * P.vh * 0.07, s: mix(0.86, 1, en), r: 0, o: 0 }, ver = m === "viene" || (m === "suya" && abierto) ? l.a < 1 : en > 0.004;
      seVe(qd, ver); destCaja.classList.toggle("encima", viendo && k > 0);
      if (ver) { poner3D(qd, casa, l, k, P.topD - scrollY); qd.el.style.opacity = m === "viene" ? lim((e - 0.75) * 4, 0, 1).toFixed(3) : lim(en * 1.6, 0, 1).toFixed(3); }
      velo(darD, (abriendo && mundo === "d" ? 0 : lim(1 - e * 5, 0, 1)) * lim(en * 1.4 - 0.4, 0, 1), tenue.d);
      pieD.style.opacity = (lim(1 - e * 3.2, 0, 1) * en).toFixed(3);
    }
    if (P.n) {
      const s0 = enS(D), n = P.n, s = P.grupo ? lim(s0, 0, n - 1) : s0, d = P.grupo ? enD(s) : D, ex = d - D, top = P.top - scrollY, cerca = Math.round(s), fr = Math.max(Math.abs(s - cerca), Math.min(0.5, Math.abs(ex) / 160));
      reparte(s, d, ex);
      const c = cambio;
      fila.forEach((q) => {
        // al dar la vuelta, cada pieza se apaga del todo antes de cambiar de lado: nunca se la ve en los dos
        const a = Math.abs(q.u), en = sale(lim(q.en, 0, 1)), orilla = P.bucle ? suave((n / 2 - 0.1 - a) / 0.8)  : q.tapa;
        const l = viendo ? lugar(q, sv) : null, m = modo(q, l), k = m === "suya" ? e : m === "viene" ? 1 : 0;
        const casa = { x: q.x0 * (1 + (1 - en) * 0.3), y: P.H / 2 + P.dy + (1 - en) * P.vh * 0.1, s: q.c.s * mix(0.66, 1, en), m: P.aum, r: q.r, o: mix(1, q.c.o, orilla), op: orilla * lim(en * 1.6, 0, 1) };
        if (c < 1) llegada(q, casa, c * CAMBIO.ms);
        q.casa = casa;
        const ver = m === "viene" || (m === "suya" && abierto) ? !!l && l.a < 1 : casa.op > 0.004 && Math.abs(casa.x) < P.vw * 0.5 + q.aw * 0.6;
        seVe(q, ver); if (!ver) return;
        poner3D(q, casa, l, k, top);
        q.el.style.opacity = (m === "viene" ? lim((e - 0.75) * 4, 0, 1) : mix(casa.op, 1, k)).toFixed(3);
        q.el.style.zIndex = (m === "viene" ? 500 : c < 1 && q.yendo ? 100 : 200) - Math.round(a * 10);
      });
      piezas.forEach((q) => { // las que salen se retiran en su propio sitio, por detrás de las que llegan
        if (!q.va) return; retirada(q, q.casa, c * CAMBIO.ms); if (c >= 1 || q.casa.op < 0.004) { q.va = false; return seVe(q, false); }
        poner3D(q, q.casa, null, 0, top); q.el.style.opacity = q.casa.op.toFixed(3); q.el.style.zIndex = 100;
      });
      const enL = letra < 0.3 ? 1 - letra / 0.3 : lim((letra - 0.32) / 0.68, 0, 1), enM = sale(lim(fila[mod(cerca, n)].en, 0, 1)) * enL;
      if (letra >= 0.3) presencia = { b: lim(1 - fr * 3.4, 0, 1) * (c < 1 ? fila[mod(cerca, n)].asienta : 1), t: lim(1 - fr * 2.7, 0, 1) }; // al apagarse por un filtro, parten de como se les veía
      if (letra >= 0.3) dar.style.left = `calc(50% + ${n2(P.fijo[mod(cerca, n)])}px)`, dar.style.top = `calc(50% + ${P.dy}px)`; // clavado en el centro de la activa: cambia de sitio solo apagado
      velo(dar, presencia.b * (abriendo && mundo === "a" ? 0 : lim(1 - e * 5, 0, 1)) * (letra < 0.3 ? enM * enL : sale(lim(fila[mod(cerca, n)].en, 0, 1))), tenue.a); // se apaga antes que la pieza y vuelve con ella, cuando ya casi ha llegado
      pieArco.style.opacity = (presencia.t * lim(1 - e * 3.2, 0, 1) * enM).toFixed(3);
      const fl = lim(1 - e * 4, 0, 1) * enM, hay = (k) => (P.bucle ? 1 : lim(k * 1.8, P.lado ? 0.3 : 0, 1)); marcas.style.opacity = fl.toFixed(3);
      if (letra >= 0.3) [["#fl-izq", s], ["#fl-der", n - 1 - s]].forEach(([k, q]) => { const b = $(k), h = hay(q), o = fl * h; b.h = h; b.style.opacity = o.toFixed(3); b.style.visibility = o > 0.004 ? "" : "hidden"; });
      else ["#fl-izq", "#fl-der"].forEach((k) => ($(k).style.opacity = (fl * ($(k).h ?? 1)).toFixed(3)));
      if (letra < 0.3) textoDe = -1; else { if (textoDe === -1) letrero(); if (cerca !== textoDe) { textoDe = cerca; poneTexto(mod(cerca, n)); } }
      if (letra >= 0.3) [...marcas.children].forEach((x, i) => { const a = Math.abs(fila[i].u); x.style.opacity = (0.26 + 0.74 * lim(1 - a, 0, 1)).toFixed(3); });
    }
    penumbra.style.opacity = e.toFixed(3); penumbra.style.visibility = e > 0 ? "visible" : "hidden"; penumbra.style.zIndex = viendo && mundo === "d" ? 300 : 0;
    velaNav();
  }
  // las rayitas y las flechas del grupo que toca
  function letrero() {
    if (marcas.children.length !== P.m) marcas.innerHTML = fila.map(() => "<i></i>").join("");
    marcas.style.visibility = P.m < 2 ? "hidden" : ""; $("#fl-izq").hidden = $("#fl-der").hidden = P.m < 2;
    abanico.classList.toggle("en-grupo", P.grupo); caja.style.setProperty("--fl", `${Math.round(P.fl || 0)}px`); abanico.classList.toggle("al-lado", !!P.lado); abanico.style.setProperty("--H", `${P.H}px`);
  }
  // lo que pasa bajo la cabecera se apaga; aparece con la página y se va al abrir un video, que ya está sobre negro
  function velaNav() { velaFiltros(); nav.style.setProperty("--vn", (suave((scrollY - 4) / 80) * (1 - suave(ap * 1.5))).toFixed(3)); }
  function poneTexto(k) {
    const v = fila[k].v, i = k % P.m;
    $("#a-cat").textContent = [v.categoria, v.duracion ? reloj(v.duracion) : ""].filter(Boolean).join("  ·  ");
    $("#a-nom").textContent = v.titulo; $("#a-desc").textContent = v.descripcion || "";
    fila.forEach((q, x) => { q.el.tabIndex = x === k ? 0 : -1; q.el.setAttribute("aria-label", `${x === k ? "Reproducir" : "Traer al medio"}: ${q.v.titulo}${q.v.categoria ? `. ${q.v.categoria}` : ""}${q.v.duracion ? `. Dura ${reloj(q.v.duracion)}` : ""}`); q.el.classList.toggle("medio", x === k); });
    $("#fl-izq").disabled = !P.bucle && i === 0; $("#fl-der").disabled = !P.bucle && i === P.m - 1;
  }

  /* ----- El latido: solo corre mientras algo se mueve ----- */
  let corre = 0, antes = 0, calmado = 0, enCasa = true;
  // con el clip corriendo se atenúa el cristal, no el triángulo: así sigue blanco
  function velo(b, o, t) { b.style.visibility = o > 0.002 ? "" : "hidden"; b.firstElementChild.style.opacity = (o * (1 - 0.36 * t)).toFixed(3); b.lastElementChild.style.opacity = (o * (1 - 0.05 * t)).toFixed(3); }
  const cercaDe = { a: 0, d: 0 }, tenue = { a: 0, d: 0 }; // cuánto se ve de cada bloque; presencia del botón cuando corre el clip
  function pide() { calmado = 0; if (!corre) { antes = performance.now(); corre = requestAnimationFrame(cuadro); } }
  function muelle(x, v, m, dt) { for (let i = 0; i < 4; i++) { const h = dt / 4; v += ((m - x) * 92 - v * 19.2) * h; x += v * h; } return Math.abs(m - x) < 0.35 && Math.abs(v) < 6 ? [m, 0] : [x, v]; }
  function cuadro(t) {
    const dt = lim((t - antes) / 1000, 0.001, 0.034); antes = t; let vivo = pasaTramos(dt);
    if (quiere) { vivo = true; if (cambio >= 0.5 && !g && !viendo) filtrar(quiere); } // con el dedo puesto en el arco, espera a que lo suelte
    if (!VN) { corre = 0; return; }
    const lleva = g && g.eje; // el dedo manda; al soltar, hacia su sitio con inercia y sin pasarse
    if (P.n && !(lleva && !g.abierto)) { const m = enD(dest); if (calma) { D = m; vD = 0; } [D, vD] = muelle(D, vD, m, dt); enCasa = D === m && !vD; if (!enCasa) vivo = true; } else enCasa = false;
    if (viendo && !vuelo && !(lleva && g.abierto)) {
      const m = enO(dv); if (calma || (hondo && Math.abs(E - m) < 0.5)) { E = m; vE = 0; }
      if (E !== m && hondo) { relevo(null, false); aSuSitio(); } // con el video ya abierto, el navegador lleva la pieza a su sitio
      else { [E, vE] = muelle(E, vE, m, dt); if (E !== m) vivo = true; }
      if (tras && ap === 1) { const f = tras; tras = null; f(); }
    }
    if (!viendo) raw = Math.max(raw, (P.vh - (P.top - scrollY)) / (P.vh * 0.62));
    const entra = (q, meta) => { const d = meta - q.en; if (d > 0.002) { q.en += d * (1 - Math.exp(-dt * 6)); vivo = true; } else if (d > 0) q.en = meta; };
    fila.forEach((q) => entra(q, calma || viendo ? 1 : lim(raw * 1.35 - Math.abs(q.u || 0) * 0.13, 0, 1)));
    if (qd) entra(qd, calma || viendo ? 1 : lim(((P.vh - (P.topD - scrollY)) / Math.min(P.vh * 0.6, P.dh * 0.9)) * 1.1 - 0.1, 0, 1));
    ["a", "d"].forEach((k) => { const d = (anda[k] && anda[k].clip && anda[k].clip.classList.contains("corre") ? 1 : 0) - tenue[k]; if (Math.abs(d) > 0.004) { tenue[k] += d * (1 - Math.exp(-dt * 5)); vivo = true; } else tenue[k] += d; });
    pintar();
    if (viendo && !cerrando && !g && !vuelo && ap > 0.93 && !escena.classList.contains("llego") && Math.abs(enO(dv) - E) < 0.12 * P.vw) llegar();
    if (viendo && !cerrando && !vid.paused && !parado) { vivo = true; if (!enLinea && !vid.seeking) pintarTiempo(vid.currentTime); }
    clips();
    if (vivo) calmado = 0;
    corre = ++calmado < 4 ? requestAnimationFrame(cuadro) : 0;
  }

  /* ----- Pasar de una pieza a otra en el arco ----- */
  const tope = (i) => (P.bucle ? i : lim(i, 0, P.n - 1));
  function ir(i) { const era = dest; dest = tope(i); if (dest !== era) pide(); return dest !== era; }
  $("#fl-izq").onclick = () => ir(dest - 1); $("#fl-der").onclick = () => ir(dest + 1);

  /* ----- Muestras en movimiento: apagadas -----
     Nada se mueve hasta que la persona le da a reproducir: las piezas enseñan su portada quieta. Con true, el destacado
     y la pieza del medio vuelven a mover su clip mudo cuando están a la vista. */
  const MUESTRAS = false;
  const anda = { a: null, d: null }, espera = { a: null, d: null }, tClip = { a: 0, d: 0 };
  function clipDe(q) {
    if (!q.v.clip || ahorro) return null;
    if (!q.clip) {
      const c = document.createElement("video");
      c.className = "clip"; c.muted = true; c.defaultMuted = true; c.loop = true; c.playsInline = true;
      c.setAttribute("playsinline", ""); c.setAttribute("muted", ""); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1;
      c.preload = "auto"; c.src = q.v.clip;
      c.addEventListener("playing", () => { if (q.sigue) { c.classList.add("corre"); pide(); } });
      c.addEventListener("error", () => { if (q.clip !== c) return; c.remove(); q.clip = null; q.v.clip = ""; pide(); });
      q.base.appendChild(c); q.clip = c;
    }
    return q.clip;
  }
  function pararClip(q) {
    ["a", "d"].forEach((k) => { if (anda[k] === q) anda[k] = null; });
    if (!q.clip || !q.sigue) return;
    q.sigue = false; q.clip.classList.remove("corre"); setTimeout(() => { if (!q.sigue && q.clip) { q.clip.pause(); guarda(q); } }, 480);
  }
  // se conservan los tres últimos clips; los demás se sueltan y se vuelven a crear si hacen falta
  const recientes = [];
  function guarda(q) {
    const i = recientes.indexOf(q); if (i >= 0) recientes.splice(i, 1); recientes.push(q);
    while (recientes.length > 3) { const o = recientes.shift(), c = o.clip; if (!c || o.sigue) continue; o.clip = null; c.remove(); c.removeAttribute("src"); c.load(); }
  }
  function vive(k, q, bien, seFue) {
    if (anda[k] && (anda[k] !== q || seFue)) pararClip(anda[k]);
    if (!bien) { clearTimeout(tClip[k]); espera[k] = null; return; }
    if (anda[k] === q || espera[k] === q) return;
    clearTimeout(tClip[k]); espera[k] = q;
    tClip[k] = setTimeout(() => {
      espera[k] = null; if (viendo) return;
      const c = clipDe(q); if (!c) return;
      anda[k] = q; q.sigue = true; if (!c.paused) c.classList.add("corre");
      const p = c.play(); if (p) p.catch(() => {}); pide();
    }, 140);
  }
  function clips() {
    if (!MUESTRAS) return;
    if (viendo) { ["a", "d"].forEach((k) => { clearTimeout(tClip[k]); espera[k] = null; }); return; } // al abrir, el clip sigue debajo hasta que entra el video
    const oculta = document.hidden;
    if (cambio < 1 && anda.a && anda.a.ver) return; // al cambiar de filtro, el que se va se retira con su clip en marcha
    if (qd) vive("d", qd, cercaDe.d > 0.35 && !oculta && qd.en > 0.9, cercaDe.d < 0.2 || oculta);
    if (P.n) { const s = Math.round(enS(D)), q = fila[mod(s, P.n)]; vive("a", q, cercaDe.a > 0.35 && !oculta && enCasa && q.en > 0.9 && cambio === 1, cercaDe.a < 0.2 || oculta || Math.abs(D - enD(s)) > q.aw * 0.12); }
  }

  /* ----- Filtros ----- */
  // El indicador de vidrio que se desliza al elegido: el mismo en la cabecera y en los filtros
  function indica(grupo, b) {
    const i = $(".ind", grupo); if (!i) return;
    if (!b) { i.classList.remove("esta"); return; }
    i.style.width = `${b.offsetWidth}px`; i.style.transform = `translateX(${b.offsetLeft}px)`;
    if (!i.classList.contains("esta")) { i.style.transition = "opacity .4s"; i.classList.add("esta"); requestAnimationFrame(() => requestAnimationFrame(() => (i.style.transition = ""))); }
  }
  function pintarFiltros() {
    const cont = $("#filtros"), nombres = ["Todos", ...usadas.map((c) => c.nombre)];
    cont.innerHTML = `<div class="filters-fila"><span class="ind" aria-hidden="true"></span>${nombres.map((n) => `<button type="button" aria-pressed="${n === filtro}" data-cat="${esc(n)}">${esc(n)}</button>`).join("")}</div>`;
    cont.onclick = (e) => { const b = e.target.closest("button[data-cat]"); if (!b) return;
      const n = b.dataset.cat; if (cerrando) { marcaFiltro(n); alLlegar(() => n !== filtro && filtrar(n), true); } else if (cambio < 0.5) { marcaFiltro(n); quiere = n !== filtro ? n : null; } else if (n !== filtro) filtrar(n); };
    $(".filters-fila").addEventListener("scroll", orillas, { passive: true });
    pildora();
  }
  function orillas() { const f = $(".filters-fila"); if (!f) return; f.classList.toggle("mas-izq", f.scrollLeft > 4); f.classList.toggle("mas-der", f.scrollLeft < f.scrollWidth - f.clientWidth - 4); }
  function pildora() {
    const f = $(".filters-fila"), b = f && $('[aria-pressed="true"]', f); if (!b) return;
    indica(f, b); orillas();
    if (f.scrollWidth > f.clientWidth) f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: calma ? "auto" : "smooth" });
  }
  function marcaFiltro(n) { $$("#filtros button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.cat === n)); pildora(); }
  // Si se pulsa otro filtro cuando el cambio acaba de empezar, la píldora responde ya, pero el abanico espera a que haya algo
  // a la vista (medio cambio): así pulsar varios seguidos nunca lo deja a oscuras. Manda la última pulsación
  let quiere = null;
  function anulaFiltro() { if (quiere) { quiere = null; marcaFiltro(filtro); } }
  function filtrar(n, ya) {
    quiere = null; filtro = n; marcaFiltro(n);
    if (ya || calma) { delete tramos.cambio; delete tramos.letra; cambio = letra = 1; piezas.forEach((q) => (q.va = false)); colocar(true); return; }
    piezas.forEach((q) => { if (q === qd) return; q.va = q.ver; q.de = q.casa && q.ver ? { ...q.casa } : null; }); // cada una parte de como se la ve ahora
    delete tramos.cambio; cambio = 0; if (letra >= 1) letra = 0; else if (letra >= 0.3) { const x = lim((letra - 0.32) / 0.68, 0, 1); letra = 0.3 * (1 - x); presencia.b /= Math.max(0.05, x) ** 2; } // el texto de antes acaba de irse; luego entra el nuevo
    colocar(true);
    if (P.n) reparte(dest, D, 0);
    const luz = Math.max(0, ...piezas.map((q) => (q !== qd && q.de ? q.de.op : 0))); // si se pide otro filtro a medio cambio y queda poca luz, lo nuevo no espera
    piezas.forEach((q) => {
      if (q === qd) return; const esta = fila.includes(q), k = esta ? Math.min(2, Math.abs(q.u)) : 0;
      if (q.de) q.dura = Math.max(50, (!esta ? CAMBIO.sale : k < 0.5 ? 140 : 150) * q.de.op);
      if (!esta) return q.el.classList.remove("medio");
      q.va = false; q.en = 1; q.queda = !!q.de && Math.abs(q.de.x - q.x0) < 5; // el mismo sitio, con un pelo de margen: nada se desliza
      q.t0 = Math.max(CAMBIO.cede * luz + CAMBIO.turno * k, q.de ? q.dura : 0);
    });
    // si todo lo que había tiene que cambiar de sitio, las vecinas nuevas llegan ya mientras aquello se retira: nunca queda a oscuras
    if (P.n && !fila.some((q) => q.queda) && !piezas.some((q) => q !== qd && q.va)) fila.forEach((q) => { if (q.de) q.t0 = q.dura = Math.max(50, (Math.abs(q.u) < 0.5 ? 140 : 180) * q.de.op); else q.t0 = 35 * Math.max(0, Math.min(2, Math.abs(q.u)) - 1); });
    tramo("cambio", 0, 1, CAMBIO.ms, (x) => x, (x) => (cambio = x)); tramo("letra", letra, 1, 560, (x) => x, (x) => (letra = x));
  }

  /* ============================================================
     Ver un video: la pieza del medio crece en su sitio
     ============================================================ */
  const escena = $("#escena"), viva = $("#viva"), incr = $("#incrustado");
  const linea = $("#linea"), visto = $("#visto"), cargado = $("#cargado"), previa = $("#previa");
  let mudo = false, duracion = 0, enLinea = false, tQuieto = 0, tEspera = 0, velocidad = 1;
  /* ----- Un solo <video> -----
     Al pasar no se toca: la pieza llega con su portada y el botón de reproducir, y el video se pone al pulsarlo.
     El siguiente se empieza a cargar solo cuando ya no se mueve nada. */
  const vid = $("#video"), oye = (n, f) => vid.addEventListener(n, f), darV = $("#dar-v");
  let parado = false, quiereVer = false, tras = null; // parado: la pieza que se ve espera a que la reproduzcan
  const tiene = () => !!act && vid.parentNode === act.lleno && vid.classList.contains("listo"); // el video de esta pieza ya está a la vista
  function vacia() { vid.de = null; vid.classList.remove("listo"); vid.pause(); if (vid.getAttribute("src")) { vid.removeAttribute("src"); vid.load(); } }
  const enPleno = () => document.fullscreenElement || document.webkitFullscreenElement;

  // Cuánto ocupa de verdad el texto que va bajo el video, con sus renglones
  const regla = $("#regla");
  function altoTexto(v, clases, ancho) {
    regla.className = `escena regla ${clases}`; regla.style.setProperty("--fw", `${ancho}px`); regla.style.setProperty("--fx", `${(P.vw - ancho) / 2}px`);
    $(".cat", regla).textContent = v.categoria || ""; $("h3", regla).textContent = v.titulo; $(".desc", regla).textContent = v.descripcion || "";
    return Math.ceil($(".nombre", regla).offsetHeight);
  }
  // Dónde queda la pieza cuando se ve en grande. Primero se reserva el sitio del texto entero; el video usa el resto
  function frente(v) {
    const W = P.vw, H = P.alto, sa = P.sa;
    const alta = v.vertical, ar = alta ? V916 : 1 / V916, movil = W < 900 || H < 480, acostado = movil && W > H;
    let x, y, w, h, tx = 0, renglones = 0;
    {
      const arriba = acostado ? 12 + sa.t : P.nav + (movil ? 6 : 16), max = movil ? W - Math.max(20, 2 * Math.max(sa.l, sa.r)) : alta ? W : Math.min(W * 0.92, W - 240);
      const cabe = (abajo) => { const alto = H - arriba - abajo; w = Math.min(max, alto * ar); h = w / ar; return alto; };
      let alto;
      if (movil && !(acostado && alta)) {
        tx = altoTexto(v, `movil ${alta ? "v" : "h"}${acostado ? " acostado" : ""}`, 300);
        const tope = H - arriba - 39 - sa.b - Math.max(150, H * 0.36); // un texto larguísimo no puede dejar el video sin sitio
        if (tx > tope) { const l = parseFloat(getComputedStyle($(".desc", regla)).lineHeight) || 20; renglones = Math.max(1, Math.round($(".desc", regla).offsetHeight / l) - Math.ceil((tx - tope) / l)); tx = tope; }
        alto = cabe(27 + Math.max(44, tx) + 12 + sa.b);
      } else if (alta) alto = cabe(acostado ? 22 + sa.b : 74);
      else { cabe(140); for (let i = 0; i < 2; i++) alto = cabe(28 + altoTexto(v, "h", w) + 18); tx = 0; }
      x = (W - w) / 2; y = arriba + (alto - h) * (movil && !alta ? 0.42 : 0.5);
    }
    w = Math.round(w); h = Math.round(h); x = Math.round(x); y = Math.round(y);
    return { x: x + w / 2, y: y + h / 2, w, h, tx, renglones, movil, acostado, alta, v, izq: x, top: y };
  }
  // Y a pantalla completa: entera, sin recortar. En un celular de pie, la horizontal va acostada (girada 90°)
  function frenteLleno(v) {
    const W = P.vw, H = P.alto, ar = v.vertical ? V916 : 1 / V916, gira = !v.vertical && !raton.matches && W < 600 && H > W, L = gira ? H : W, A = gira ? W : H;
    const w = Math.round(Math.min(L, A * ar)), h = Math.round(w / ar);
    const a = P.sa, zt = gira ? a.r : a.t, zr = gira ? a.b : a.r; // la X, dentro del video y fuera del borde del teléfono
    return { x: W / 2, y: H / 2, w, h, X: [-22 - Math.max(10, zr + 4 - (L - w) / 2), 22 + Math.max(10, zt + 4 - (A - h) / 2)], izq: (L - w) / 2, top: (A - h) / 2, tx: 0, renglones: 0, alta: v.vertical, pleno: true, gira, chica: Math.min(W, H) < 600, v };
  }
  const cuadroDe = (q) => (lleno ? q.F : q.f);
  // Los botones de pasar no se apagan al pasar de video: van con la pieza, a la vez. Su sitio sale del cuadro del video
  // (el mismo que da el CSS); entre dos videos de distinto formato, se reparte según lo que se ha avanzado.
  // La X es de cada video: se desvanece en la esquina del que se va y aparece en la del que llega, ya puesta al asentar
  const equis = $("#cerrar"), pildoraV = $("#pasar"); let puesto = null, asida = null; // puesto: el cuadro con el que el CSS los tiene colocados
  const sitioP = (f) => (f.alta ? [f.izq + f.w + 22, f.top + f.h - 40] : [f.izq + f.w - P.anchoP, f.top + f.h + 36]);
  // La X va clavada a la esquina de arriba a la derecha de la pieza, también mientras crece, encoge o gira
  function esquina(q) {
    const m = marco(q), n = q.f.movil ? [-32, 32] : [42, 22], x = m.w / 2 + mix(n[0], q.F.X[0], fp), y = (-m.w * q.h) / q.w / 2 + mix(n[1], q.F.X[1], fp), t = q.F.gira ? 90 * G * fp : 0;
    return [m.x + x * Math.cos(t) - y * Math.sin(t), m.y + x * Math.sin(t) + y * Math.cos(t)];
  }
  const puntoDe = (q, x, y) => { const p = new DOMMatrix(q.tr).transformPoint(new DOMPoint(x, y)); return [p.x / p.w, p.y / p.w + topDe(q)]; }, medioDe = (q) => puntoDe(q, q.w / 2, q.h / 2);
  const enCamino = () => ap < 1 && act && act.tr; // crece o encoge: el botón y la X van pegados a ella hasta el último cuadro. Si se soltaran antes de que acabe, darían un salto
  const centro = (q) => { const m = marco(q); return [m.x, m.y]; };
  const enEscena = (p) => { const [x, y] = puesto && puesto.gira ? [p[1], P.vw - p[0]] : p; return `translate(${n2(x)}px,${n2(y)}px)`; }; // de la pantalla a la escena, que puede estar girada
  const entreDos = (sv, f) => { const i = Math.floor(sv), p = sv - i, u = f(vista[mod(i, VN)]); if (p < 1e-5) return u; const v = f(vista[mod(i + 1, VN)]); return [mix(u[0], v[0], p), mix(u[1], v[1], p)]; };
  const punta = (q, l) => { const p = new DOMMatrix(poner3D(q, CASA0, l, 1, topDe(q), false)).transformPoint(new DOMPoint(q.w, 0)); return [p.x / p.w, p.y / p.w]; }; // la esquina de la pieza, con su giro y su fondo
  const suX = (sv) => { // pegada a su pieza también mientras se desliza
    const q = vista[mod(Math.round(sv), VN)], e = esquina(q), l = lugar(q, sv); if (!l || l.a < 0.0005 || l.a > 0.4) return e;
    const a = punta(q, l), b = punta(q, { u: 0, a: 0, x: 0 }); return [e[0] + a[0] - b[0], e[1] + a[1] - b[1]];
  };
  const luzX = (sv) => { const d = lim((Math.abs(sv - Math.round(sv)) - 0.03) / 0.3, 0, 1); return 1 - d * d * (3 - 2 * d); };
  const baseX = () => (escena.classList.contains("llego") ? parseFloat(getComputedStyle(equis).getPropertyValue("--o")) || 0 : 0); let antesX = null; // su presencia en reposo
  const sitioDePildora = (sv) => {
    if (lleno || fp > 0 || !puesto || puesto.pleno || puesto.movil) return "";
    let [x, y] = entreDos(sv, (q) => sitioP(q.f)); const o = sitioP(puesto); if (asida) { x = mix(x, asida.x, asida.k); y = mix(y, asida.y, asida.k); }
    x -= o[0]; y -= o[1]; return Math.abs(x) + Math.abs(y) < 0.05 ? "" : `translate(${n2(x)}px,${n2(y)}px)`;
  };
  function clava(sv) {
    if (!vista.length) return;
    const k = luzX(sv), va = enCamino(); let x = suX(sv);
    if (va) { const m = medioDe(act), c = puntoDe(act, act.w, 0), e = esquina(act), f = marco(act), t = act.F.gira ? 90 * G * fp : 0, w = f.w / 2, h = (w * act.h) / act.w; x = [c[0] + e[0] - f.x - w * Math.cos(t) - h * Math.sin(t), c[1] + e[1] - f.y - w * Math.sin(t) + h * Math.cos(t)]; pon(darV, "transform", enEscena(m)); } else pon(darV, "transform", enEscena(entreDos(sv, centro)));
    pon(equis, "transform", enEscena(x)); pon(equis, "opacity", k > 0.999 ? "" : `calc(var(--o) * ${n2(k)})`); pon(pildoraV, "transform", sitioDePildora(sv));
  }
  // Pulsada con el ratón, la píldora se queda donde está hasta que el ratón se aparta: se puede pulsar seguido sin perseguirla
  function ase() { if (lleno || !puesto || puesto.movil) return; const c = pildoraV.getBoundingClientRect(); delete tramos.suelta; asida = { x: c.left, y: c.top, k: 1, c }; }
  function sueltaP() { if (!asida || asida.va) return; if (vuelo) { asida.luego = true; return; } asida.va = true; tramo("suelta", asida.k, 0, 320, sale, (x) => { if (asida) asida.k = x; }, () => { asida = null; escena.classList.remove("asida"); pide(); }); }
  // Coloca lo que acompaña al video
  function acompanar(cuadro) {
    const { v, tx, renglones, alta, movil, acostado, pleno, gira, chica, izq: x, top: y, w, h } = cuadro;
    puesto = cuadro; if (asida) { const l = sitioP(cuadro); escena.classList.toggle("asida", Math.hypot(asida.x - l[0], asida.y - l[1]) > 30); }
    const c = { movil: !!movil, acostado: !!acostado, v: alta, h: !alta, pleno: !!pleno, girado: !!gira, chica: !!chica, recorta: renglones > 0 };
    if (pleno) { // las zonas seguras, vistas desde el video
      const a = P.sa, z = gira ? [a.r, a.b, a.l, a.t] : [a.t, a.r, a.b, a.l];
      ["t", "r", "b", "l"].forEach((k, i) => escena.style.setProperty(`--z${k}`, `${z[i]}px`));
      escena.style.setProperty("--ew", `${P.alto}px`); escena.style.setProperty("--eh", `${P.vw}px`);
    }
    for (const k in c) escena.classList.toggle(k, c[k]);
    [["x", x], ["y", y], ["w", w], ["h", h], ["t", tx]].forEach(([k, n]) => escena.style.setProperty(`--f${k}`, `${n}px`));
    escena.style.setProperty("--renglones", renglones || "none");
    const i = lista.indexOf(v), sig = lista[(i + 1) % VN];
    $("#n-cat").textContent = v.categoria || ""; $("#n-titulo").textContent = v.titulo; $("#n-desc").textContent = v.descripcion || "";
    $("#cuenta").textContent = `${i + 1} / ${VN}`;
    $("#pasar").hidden = $("#seguir").hidden = VN < 2; if (!P.anchoP) P.anchoP = pildoraV.offsetWidth;
    $("#seguir").innerHTML = `<span>Siguiente: ${esc(sig.titulo)}</span>${IC.flecha}`;
  }

  function limpiar(q) { $$("canvas", q.lleno).forEach((c) => c.remove()); q.lleno.classList.remove("esta", "fuera"); }
  // Copia el último cuadro: solo al cerrar
  function congelar(q) {
    if (vid.parentNode !== q.lleno || !vid.classList.contains("listo") || vid.readyState < 2) return;
    const c = document.createElement("canvas"); c.width = q.v.vertical ? 720 : 1280; c.height = q.v.vertical ? 1280 : 720;
    const r = Math.min(c.width / vid.videoWidth, c.height / vid.videoHeight), w = vid.videoWidth * r, h = vid.videoHeight * r;
    try { c.getContext("2d").drawImage(vid, (c.width - w) / 2, (c.height - h) / 2, w, h); $$("canvas", q.lleno).forEach((x) => x.remove()); q.lleno.appendChild(c); } catch (e) {}
  }

  // El que se va: el sonido baja sin chasquido y se detiene en el cuadro en que esté (iPhone no deja bajar el volumen: se detiene ya)
  let tBaja = 0;
  function calla() {
    clearInterval(tBaja); clearInterval(tVol); if (vid.paused) return;
    const v0 = vid.volume; vid.volume = v0 * 0.6; if (!v0 || vid.volume === v0) return vid.pause();
    let n = 0; tBaja = setInterval(() => { vid.volume = v0 * Math.max(0, 0.6 - ++n * 0.12); if (n >= 5) { clearInterval(tBaja); vid.pause(); } }, 16);
  }

  let turno = 0;
  function poner(q, sigue, quieta) { // quieta: se abre sin arrancar, con su botón (enlace directo, adelante del navegador)
    act = q; parado = !!quieta; quiereVer = false; clearTimeout(tReposa);
    escena.classList.remove("llego", "quieto", "espera", "parado"); clearTimeout(tEspera); clearInterval(tVol); incr.innerHTML = ""; sueltaLinea();
    if (sigue) q.lleno.classList.remove("fuera"); else limpiar(q); // si se reabre a medio cerrar, el último cuadro se queda debajo hasta que entra el video
    escena.setAttribute("aria-label", `Video: ${q.v.titulo}`); duracion = q.v.duracion || 0; tira = null;
    if (quieta) { calla(); turno++; } else if (q.v.tipo === "archivo") arranca(sigue && tiene()); else vacia();
    pintarBotones(); pide();
  }
  function arranca(vuelve) {
    const q = act, v = q.v, t = ++turno;
    q.lleno.classList.add("esta"); if (!vuelve) vid.classList.remove("listo");
    if (vid.parentNode !== q.lleno || vid.nextSibling) q.lleno.appendChild(vid);
    // sin ningún toque todavía (enlace directo) el navegador solo deja arrancar en silencio: sale «Activar sonido»
    const sinToque = !!navigator.userActivation && !navigator.userActivation.hasBeenActive;
    vid.muted = mudo || sinToque; vid.volume = 0; vid.preload = "auto";
    if (vid.de !== v || vid.error) { vid.de = v; vid.src = v.src; } else if (!vuelve && vid.currentTime > 0.05) vid.currentTime = 0;
    vid.defaultPlaybackRate = vid.playbackRate = velocidad;
    const pintado = () => { if (t === turno && !cerrando && !parado && vid.readyState >= 2) aparece(); };
    if (vid.requestVideoFrameCallback) vid.requestVideoFrameCallback(pintado);
    else vid.addEventListener("playing", () => requestAnimationFrame(() => requestAnimationFrame(pintado)), { once: true });
    toca(true); if (vid.readyState < 3) esperar(); $("#activar").hidden = !(vid.muted && !mudo);
  }
  // Reproducir la pieza a la que se ha pasado: solo si la persona lo pide. Si aún está llegando, en cuanto llegue
  function ver() {
    if (!viendo || cerrando || !parado) return;
    if (vuelo || (g && g.eje) || !escena.classList.contains("llego")) { quiereVer = true; return; }
    const seguir = tiene(); clearTimeout(tReposa); parado = quiereVer = false; escena.classList.remove("parado");
    if (act.v.tipo === "archivo") { arranca(seguir); if (!tira) preparaTira(act.v); } else incrusta();
    pintarBotones(); despierta(1500); pide();
  }
  function incrusta() { const v = act.v; incr.innerHTML = `<iframe src="${esc(v.embed)}" title="${esc(v.titulo)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; }
  // El video entero se funde sobre lo que ya se veía, solo cuando su primer cuadro está pintado
  function aparece() {
    if (!viendo || vid.classList.contains("listo")) return;
    vid.classList.add("listo"); const q = act;
    setTimeout(() => { if (act === q && viendo) { pararClip(q); $$("canvas", q.lleno).forEach((c) => c.remove()); } }, 340); // el clip, tapado, ya no hace falta
  }
  let tVol = 0;
  function subeVolumen() { clearInterval(tVol); clearInterval(tBaja); const x = vid, t0 = performance.now(); tVol = setInterval(() => { const p = lim((performance.now() - t0) / 420, 0, 1); x.volume = p * p; if (p >= 1) clearInterval(tVol); }, 30); }

  // Deja puesto todo lo que acompaña a la pieza que se ve
  function viste() {
    const v = act.v; $("#final").hidden = $("#aviso").hidden = true;
    escena.classList.remove("acabado", "con-tira", "espera", "quieto", "cambia"); escena.classList.toggle("incrusta", v.tipo !== "archivo"); escena.classList.toggle("parado", parado); escena.classList.add("llego"); abriendo = false; escena.classList.remove("abre");
    acompanar(cuadroDe(act)); ultimoSeg = -1; cargado.style.transform = "scaleX(0)"; pintarTiempo(!parado || tiene() ? vid.currentTime || 0 : 0);
    $("#activar").hidden = !(!parado && v.tipo === "archivo" && vid.muted && !mudo); pintarBotones();
  }
  function llegar() {
    const v = act.v; viste(); clava(deO(E)); reposa();
    if (!parado) { if (v.tipo !== "archivo") { if (!incr.firstChild) incrusta(); } else if (vid.error && vid.getAttribute("src")) $("#aviso").hidden = false; else if (vid.ended) acabo(); }
    despierta(1500);
    let ya = false; try { ya = sessionStorage.gesto; sessionStorage.gesto = 1; } catch (e) {}
    if (!ya && VN > 1 && !raton.matches && !lleno) { $("#pista").classList.add("va"); setTimeout(quitaPista, 3700); }
    if (quiereVer) ver();
  }
  // Lo que cuesta se hace un rato después de que todo se haya parado: la ruta, la tira de la línea y la carga del video
  let tReposa = 0;
  function reposa() {
    clearTimeout(tReposa); tReposa = setTimeout(() => {
      if (!viendo || cerrando) return; if (vuelo || g || ap < 1 || tSale) return reposa();
      const st = history.state || {}, v = act.v, h = `#ver-${v.slug}`;
      try { if (lleno && !st.lleno) history.pushState({ pieza: 1, lleno: 1 }, "", h); else if (!lleno && st.lleno) { history.back(); return reposa(); } else if (location.hash !== h) history.replaceState(history.state, "", h); } catch (e) {}
      if (v.tipo === "archivo" && !tira) preparaTira(v);
      piezas.forEach((q) => { if (q !== act) limpiar(q); });
      if (VN > 1) [1, -1].forEach((d) => { const im = $(".base img", vista[mod(dv + d, VN)].el); if (im && im.decode) { im.decoding = "sync"; im.decode().catch(() => {}); } });
      if (!parado || tiene()) return;
      vid.pause(); vid.classList.remove("listo"); if (v.tipo !== "archivo" || ahorro) return vacia();
      act.lleno.classList.add("esta"); act.lleno.appendChild(vid); if (vid.de !== v) { vid.de = v; vid.preload = "auto"; vid.src = v.src; }
    }, 320);
  }

  /* ----- El vuelo -----
     Con el video delante, los viajes (a la pieza siguiente, a la pantalla completa y de vuelta) se calculan enteros al
     empezar y se entregan al navegador: solo cambian transform y opacity, y los mueve él. Aunque la página esté ocupada,
     no se frenan. Lo que queda escrito debajo es ya el final, así que al acabar no cambia nada. */
  let vuelo = null, ctl = []; // ctl: lo que se funde en este viaje
  const crecePleno = bezier(0.3, 0, 0.2, 1), frena = (n) => (p) => 1 - Math.pow(1 - p, n);
  const matriz = (t) => new DOMMatrix(t).toString(), luzEl = (el) => +getComputedStyle(el).opacity;
  const anima = (el, k, T, x) => el.animate(k, { duration: T, easing: "linear", ...x });
  // Cambia lo que acompaña al video sin que se vea: lo de antes se queda un instante en una copia que se apaga; lo nuevo entra ya en su sitio
  function relevo(cambia, hueco, pleno) {
    antesX = baseX();
    const els = () => [...($("#final").hidden && $("#aviso").hidden ? [] : [viva]), linea, $("#nombre"), $("#mandos"), ...(pleno ? [pildoraV] : [...darV.children])];
    const a = els(), o = a.map(luzEl);
    if (cambia && Math.max(...o) > 0.02) {
      const f = document.createElement("div"), j = document.createElement("div"); f.className = `${escena.className} fantasma${pleno ? " fondo" : ""}`; f.style.cssText = escena.style.cssText; f.inert = true; f.setAttribute("aria-hidden", "true"); j.className = "junto";
      a.forEach((el, i) => { if (o[i] < 0.02) return; const c = el.cloneNode(true); c.style.opacity = o[i]; if (el.parentNode === darV) { const d = darV.cloneNode(false); d.append(c); f.append(d); } else (el === viva ? f : j).append(c); });
      f.append(j); $$("[id]", f).forEach((x) => x.removeAttribute("id")); escena.after(f);
      anima(f, [{ opacity: 1 }, { opacity: 0 }], 130, { fill: "forwards" }).onfinish = () => f.remove(); setTimeout(() => f.remove(), 400);
    }
    a.forEach((el) => { if (el.apaga) { el.apaga.cancel(); el.apaga = null; } });
    escena.classList.add("vuela"); escena.classList.remove("aparta"); if (cambia) cambia();
    ctl = els().map((el) => ({ el, de: hueco || !a.includes(el) ? 0 : o[a.indexOf(el)], a: luzEl(el), hueco }));
    ctl.fondo = pleno;
  }
  function vuela(meta, T, curva, fin) {
    const de = { E, fp, cc }, N = Math.round(T / 12), plano = Math.abs(meta.E - E) < 0.5, crece = de.fp !== meta.fp || !!de.cc, an = [], cand = [...new Set(vista)], ks = cand.map(() => []), vuelan = new Set(), xs = [], ds = [], ps = [];
    const bX = baseX(), aX = antesX === null ? bX : antesX, nX = Math.round(deO(de.E)); antesX = null;
    for (let i = 0; i <= N; i++) {
      const s = i === N ? 1 : curva(i / N); E = mix(de.E, meta.E, s); fp = mix(de.fp, meta.fp, s); cc = mix(de.cc, meta.cc, s);
      const sv = deO(E);
      cand.forEach((q, k) => { const l = lugar(q, sv); if (l.a < 0.999) vuelan.add(q); ks[k].push({ transform: matriz(poner3D(q, CASA0, l, 1, topDe(q), plano)), opacity: luzDe(l.a) }); });
      xs.push({ transform: enEscena(suX(sv)), opacity: luzX(sv) * (Math.round(sv) !== nX ? bX : nX === Math.round(deO(meta.E)) ? mix(aX, bX, s) : aX) }); ds.push({ transform: enEscena(entreDos(sv, centro)) }); ps.push({ transform: sitioDePildora(sv) || "translate(0px,0px)" });
    }
    const X0 = equis.getBoundingClientRect(); // dónde estaba la X: quien toca ahí mientras se mueve también quiere cerrar
    pintaViendo(vuelan);
    cand.forEach((q, k) => { if (vuelan.has(q)) an[q === act ? "unshift" : "push"](anima(q.el, ks[k], T)); });
    an.push(anima(equis, xs, T)); if (crece) an.push(anima(darV, ds, T)); else if (!lleno && puesto && !puesto.movil) an.push(anima(pildoraV, ps, T));
    ctl.forEach((c) => an.push(anima(c.el, [{ opacity: c.de }, ...(c.hueco ? [{ opacity: 0, offset: 0.32 }] : []), { opacity: c.a }], T)));
    if (ctl.fondo && lleno) try { an.push(anima($("#junto"), [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], T, { pseudoElement: "::before" })); } catch (e) {}
    const v = (vuelo = { X0, de, a: meta, T, curva, an, ctl, fin }); ctl = [];
    an[0].onfinish = () => asienta(v); v.t = setTimeout(() => asienta(v), T + 300);
  }
  function asienta(v) {
    if (!v || vuelo !== v) return; vuelo = null; clearTimeout(v.t); v.an.forEach((x) => { x.onfinish = null; x.cancel(); });
    escena.classList.remove("vuela"); if (!viendo || cerrando) return;
    if (v.fin) v.fin(); if (asida && asida.luego) sueltaP(); if (quiereVer) ver(); reposa(); pide();
  }
  // Se interrumpe: todo se queda exactamente donde se lo está viendo
  function paraVuelo() {
    const v = vuelo; if (!v) return; vuelo = null; clearTimeout(v.t);
    const p = lim((v.an[0].currentTime || 0) / v.T, 0, 1), s = v.curva(p), h = 0.01;
    E = mix(v.de.E, v.a.E, s); fp = mix(v.de.fp, v.a.fp, s); cc = mix(v.de.cc, v.a.cc, s); vE = ((v.a.E - v.de.E) * (v.curva(Math.min(1, p + h)) - s)) / h / (v.T / 1000);
    const o = v.ctl.map((c) => luzEl(c.el)); v.an.forEach((x) => { x.onfinish = null; x.cancel(); }); escena.classList.remove("vuela");
    v.ctl.forEach((c, i) => { const x = (c.el.apaga = anima(c.el, [{ opacity: o[i] }, { opacity: 0 }], 170)); x.onfinish = () => (c.el.apaga = null); });
    pintaViendo();
  }
  // A su sitio, desde donde esté y a la velocidad que traiga: corto, frenando siempre y sin cola
  function aSuSitio(fin) {
    const m = { E: enO(dv), fp: lleno ? 1 : 0, cc: 0 }, d = m.E - E, f = Math.min(1, Math.abs(dv - deO(E))), v = Math.max(0, vE * Math.sign(d)); vE = 0;
    if (Math.abs(fp - m.fp) > 0.001 || cc) return vuela(m, 430, crecePleno, fin);
    const T = lim(360 + 80 * f - 50 * Math.min(1, v / 2600), 360, 440); vuela(m, T, frena(lim((v * T) / 1000 / Math.max(1, Math.abs(d)), 2.3, 3.4)), fin);
  }

  function quitaPista() { // se va fundida, nunca de golpe
    const p = $("#pista"); if (!p.classList.contains("va")) return;
    const o = getComputedStyle(p).opacity; p.classList.remove("va"); if (o > 0 && p.animate) p.animate([{ opacity: o }, { opacity: 0 }], { duration: 160 });
  }
  const ruta = () => location.pathname + location.search;
  // Qué sitio del arco representa a cada video del recorrido (si está repetido, el que cae más cerca)
  let vista = [];
  function mapa() {
    const hoy = mod(dv, VN); piezas.forEach((q) => (q.j = -1));
    vista = lista.map((v, j) => {
      let b = qd; if (v !== destacado) { const u = mundo === "a" ? vuelta(j - hoy, VN) : 0; let bd = 1e9; fila.forEach((q, i) => { if (q.v !== v) return; const d = Math.abs(hasta(i) - u); if (d < bd) { b = q; bd = d; } }); }
      b.j = j; return b;
    });
  }
  const hasta = (i) => { const d = i - mod(dest, P.n); return P.bucle ? vuelta(d, P.n) : d; }; // del sitio de ahora al i, por el camino corto
  function abrir(q, sinRuta, quieta = true) { // se abre quieta: cargar y arrancar el video mientras crece la frenaba. Se reproduce al tocarla
    if (viendo && !cerrando) return;
    let desde = 0;
    if (cerrando) { // la misma pieza vuelve a crecer desde donde iba; otra espera a que esta llegue a su sitio
      if (q !== act) { alLlegar(() => abrir(q, sinRuta, quieta)); return; }
      desde = ap; alLlegar(null); finCierre();
    }
    if (!q || !lista.includes(q.v)) return;
    anulaFiltro(); clearTimeout(tLimpia); medir(); encuadrar(); // el alto visible puede haber cambiado con la barra del navegador
    mundo = q.grande ? "d" : "a"; dv = lista.indexOf(q.v); mapa(); vE = 0;
    E = enO(dv + (q.grande ? 0 : lim(enS(D) - dest, -0.4, 0.4)));
    escena.hidden = false; viendo = true;
    document.documentElement.classList.add("viendo");
    if (!sinRuta) try { history.scrollRestoration = "manual"; history.pushState({ pieza: 1 }, "", `#ver-${q.v.slug}`); } catch (e) {}
    const otra = anda[q.grande ? "a" : "d"]; if (otra && otra.clip) otra.clip.pause(); // el clip del otro bloque se queda quieto bajo la penumbra
    ap = desde; acompanar(q.f); poner(q, desde > 0, quieta); abriendo = quieta && !desde;
    if (abriendo) escena.classList.add("abre"); if (!act.tr) pintaTodo(); clava(deO(E)); // ya en su sitio antes de que se vea
    alPie().forEach((f) => (f.inert = true));
    escena.focus({ preventScroll: true });
    tramo("ap", ap, 1, 680, crece, (x) => (ap = x));
  }
  let cruzo = false;
  function pasar(d) {
    if (!viendo || cerrando || VN < 2 || tSale) return false;
    const q = vista[mod(dv + d, VN)], cruza = mundo !== (q.grande ? "d" : "a");
    if (ap < 1 && (cruza || ap > 0.985)) { if (ap < 0.97) return false; delete tramos.ap; ap = 1; }
    paraVuelo(); if (ap === 1 && !hondo) pintar();
    if (Math.abs(E - enO(dv)) < 2) eje = ejeDe(); // si aún viene moviéndose, sigue por donde iba
    calla(); turno++; clearTimeout(tReposa); clearTimeout(tEspera); sueltaLinea(); if (incr.firstChild) incr.innerHTML = "";
    dv += d; mundo = q.grande ? "d" : "a"; act = q; parado = true; quiereVer = false; duracion = q.v.duracion || 0; tira = null; // nada se reproduce hasta que lo pidan
    if (cruza) cruzo = true; // la página de atrás se coloca al cerrar: moverla ahora frenaría el paso
    if (!q.grande) { dest += hasta(fila.indexOf(q)); if (ap === 1) { D = enD(dest); vD = 0; } }
    mapa(); quitaPista(); escena.setAttribute("aria-label", `Video: ${q.v.titulo}`);
    if (hondo && !calma) { relevo(viste, true); aSuSitio(); } else { escena.classList.remove("llego", "aparta"); pide(); }
    return true;
  }
  function llevaPagina(q, laxo) { // laxo: basta con que más de media pieza siga a la vista
    const c = q.grande ? destCaja : caja;
    if (laxo && Math.min(base(c), P.vh) - Math.max(cima(c), P.nav) > c.offsetHeight * 0.5) return;
    const ref = q.grande || !destacado ? seccion : abanico;
    if (cima(q.grande ? seccion : ref) >= P.nav - 4 && base(q.grande ? pieD : marcas) <= P.vh) return;
    scrollTo({ top: Math.round(cima(ref) + scrollY - P.nav + 1), behavior: "instant" }); medir();
  }

  let tVolver = 0, alFin = null, porFiltro = false; // alFin: lo que toca hacer cuando la pieza llegue a su sitio
  function alLlegar(f, filtra) { if (porFiltro && !filtra) marcaFiltro(filtro); alFin = f; porFiltro = !!filtra; } // manda lo último que se pidió
  const pideCerrar = () => {
    if (lleno) return salir(); // primero se sale de la pantalla completa; luego, del video
    if (performance.now() - tSalio < 450) return; // un segundo toque seguido no debe cerrar también el video
    if (!viendo || cerrando || tVolver) return; // el aviso de «atrás» tarda: un segundo toque no debe retroceder otra página
    if (history.state && history.state.pieza) {
      tVolver = setTimeout(() => { tVolver = 0; if (viendo && !cerrando) { try { history.replaceState(null, "", ruta()); } catch (e) {} cerrar(); } }, 400);
      history.back();
    } else { try { history.replaceState(null, "", ruta()); } catch (e) {} cerrar(); }
  };
  const alPie = () => [$("#pagina"), $("#pie"), $(".skip")];
  function sueltaLinea() { enLinea = false; pend = null; seguia = false; linea.classList.remove("activa"); }
  function cerrar() {
    if (!viendo || cerrando) return;
    paraVuelo(); tras = null; quiereVer = false; clearTimeout(tReposa);
    clearTimeout(tVolver); tVolver = 0; sueltaLinea(); quitaPista(); clearTimeout(tToque);
    cerrando = true;
    if (lleno || fp > 0) { lleno = false; clearTimeout(tSale); tSale = 0; document.documentElement.classList.remove("a-pleno"); tramo("fp", fp, 0, 620, crece, (x) => (fp = x)); }
    salirNativo();
    if (ap > 0.99) { llevaPagina(act, !cruzo); pintar(); } // si la página se movió por detrás, su sitio vuelve a la pantalla mientras todo está a oscuras
    alPie().forEach((f) => (f.inert = false));
    abriendo = false; escena.classList.add("sale"); escena.classList.remove("abre", "llego", "espera", "cambia", "aparta", "asida"); pulso = null; cruzo = false; asida = null;
    piezas.forEach((q) => { if (q !== act && (!q.ver || +q.el.style.opacity < 0.01)) { limpiar(q); seVe(q, false); } }); // las de al lado vuelven a su portada antes de que se las vea
    clearTimeout(tQuieto); clearTimeout(tEspera); clearInterval(tVol); vid.pause(); incr.innerHTML = "";
    if (!tiene()) act.lleno.classList.remove("esta");
    piezas.forEach((q) => (q.sobra = q !== act && q.ver)); // si aún salía otra, se apaga antes de volver a su sitio
    tramo("ap", ap, 0, 620, crece, (x) => (ap = x), finCierre);
  }
  let tLimpia = 0, teclado = false; // teclado: si se está usando para moverse, al volver se enseña el foco
  addEventListener("keydown", (e) => { if (e.key === "Tab" || e.key === "Enter") teclado = true; }, true); addEventListener("pointerdown", () => (teclado = false), true);
  function finCierre() {
    if (!viendo) return;
    delete tramos.ap; delete tramos.fp; delete tramos.cc; ap = fp = cc = 0; lleno = false; eje = "x"; viendo = cerrando = false; const q = act; act = null; turno++;
    escena.hidden = true; escena.classList.remove("sale", "acabado", "con-tira", "quieto", "llego", "incrusta", "parado"); parado = false;
    anda.a = anda.d = null; piezas.forEach((o) => (o.sobra = false));
    $("#final").hidden = $("#aviso").hidden = $("#activar").hidden = true; incr.innerHTML = "";
    document.documentElement.classList.remove("viendo");
    // el último cuadro se funde con la miniatura de siempre
    congelar(q); vacia();
    piezas.forEach((o) => { if (o !== q) limpiar(o); });
    q.lleno.classList.add("fuera"); tLimpia = setTimeout(() => { if (act !== q) limpiar(q); }, 520);
    try { history.scrollRestoration = "auto"; } catch (e) {}
    q.el.focus({ preventScroll: true, focusVisible: teclado }); pide();
    if (alFin) { const f = alFin; alFin = null; porFiltro = false; f(); }
  }
  // Si el navegador ya ha enseñado la transición (gesto de volver en iPhone), la nuestra no se repite: se va directo al final
  function remata() {
    if (tSale) return; // la ventana aún está saliendo de la pantalla completa del navegador
    ["cc", "fp", "ap"].forEach((k) => { const o = tramos[k]; if (!o) return; delete tramos[k]; o.pon(o.a); if (o.fin) o.fin(); });
    asienta(vuelo);
    pintar(); pide();
  }
  addEventListener("popstate", (e) => { atras(); if (e.hasUAVisualTransition) remata(); });
  function atras() {
    const st = history.state || {};
    if (viendo && !cerrando && st.pieza && tVolver) { try { history.replaceState(null, "", ruta()); } catch (e) {} return cerrar(); } // se pidió cerrar y detrás aún había otra entrada del video
    if (viendo && !cerrando && st.pieza) { // atrás y adelante entran y salen de la pantalla completa sin cerrar el video
      if (lleno && !st.lleno) salir(); else if (!lleno && st.lleno && !tSale) entrar(true);
      try { history.replaceState(st, "", `#ver-${act.v.slug}`); } catch (e) {}
      return;
    }
    const v = deRuta();
    if (viendo && !cerrando) { if (!v) cerrar(); } else if (v) {
      if (st.lleno) try { history.replaceState({ pieza: 1 }, "", location.href); } catch (e) {} // se abre en pequeño: que la entrada lo diga
      if (cerrando && act.v === v) return abrir(act, true);
      const va = () => { const q = alMedio(v); llevaPagina(q); abrir(q, true); };
      if (cerrando) alLlegar(va); else va();
    }
  }
  function alMedio(v) { if (v === destacado) return qd; const i = fila.map((q, k) => k).filter((k) => fila[k].v === v).sort((a, b) => Math.abs(hasta(a)) - Math.abs(hasta(b)))[0]; dest += hasta(i); D = enD(dest); vD = 0; return fila[i]; }
  function deRuta() {
    const s = (location.hash.match(/^#ver-(.+)$/) || [])[1]; if (!s) return null;
    let v; try { v = todos.find((x) => x.slug === decodeURIComponent(s)); } catch (e) {} if (!v) return null;
    if (!lista.includes(v)) filtrar("Todos", true);
    return v;
  }
  arco.addEventListener("click", (e) => {
    const el = e.target.closest(".pieza"); if (!el || viendo && !cerrando) return;
    const q = fila.find((o) => o.el === el); if (!q) return; // si no está en la fila, se está yendo
    const u = Math.round(q.u + enS(D) - dest);
    if (u === 0 && Math.abs(q.u) < 0.3) abrir(q); else ir(dest + u);
  });
  if (qd) qd.el.addEventListener("click", () => { if (!viendo || cerrando) abrir(qd); });
  // al tocar la pieza, el botón de cristal se hunde un instante
  [[caja, dar], [destCaja, darD]].forEach(([c, b]) => c.addEventListener("pointerdown", (e) => { const p = e.target.closest(".pieza"); if (e.button || !p || (c === caja && !p.classList.contains("medio"))) return; b.classList.add("hunde"); }));
  ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, () => setTimeout(() => { dar.classList.remove("hunde"); darD.classList.remove("hunde"); darV.classList.remove("hunde"); }, 150)));
  nav.addEventListener("click", (e) => { // la cabecera sigue viva: si se usa, el video se cierra
    const a = e.target.closest('a[href^="#"]'); if (!a || !viendo) return;
    e.preventDefault(); // se encoge como siempre y, al llegar a su sitio, la página va a donde se pidió
    alLlegar(() => { try { history.replaceState(null, "", a.hash); } catch (_) {} $(a.hash).scrollIntoView({ behavior: calma ? "auto" : "smooth" }); }); cerrar();
  });

  /* ----- Estado del video ----- */
  function toca(primera) {
    if (parado) return; clearInterval(tBaja); if (primera) vid.volume = 0;
    const x = vid, t = turno, p = x.play();
    if (p) p.then(() => { if (t === turno && !parado && (primera || (vid.volume === 0 && !vid.muted))) subeVolumen(); }).catch((e) => {
      if (e.name !== "NotAllowedError" || !viendo || t !== turno || parado) return;
      if (primera && !vid.muted) { vid.muted = true; $("#activar").hidden = false; vid.play().catch(pintarBotones); }
      pintarBotones();
    });
  }
  const total = () => (!parado && isFinite(vid.duration) && vid.duration > 0 ? vid.duration : duracion);
  let ultimoSeg = -1;
  function pintarTiempo(t) {
    const T = total(), p = T ? lim(t / T, 0, 1) : 0;
    visto.style.transform = `scaleX(${p.toFixed(5)})`;
    const seg = Math.floor(t) + T / 1e5; if (seg === ultimoSeg) return; ultimoSeg = seg;
    $("#t-actual").textContent = reloj(t); $("#t-total").textContent = T ? reloj(T) : "";
    linea.setAttribute("aria-valuenow", Math.round(p * 100)); linea.setAttribute("aria-valuetext", `${reloj(t)} de ${reloj(T)}`);
  }
  function pintarBotones() {
    const b = $("#b-play"), quieta = vid.paused || parado, fin = vid.ended && !parado;
    b.innerHTML = fin ? IC.otra : quieta ? IC.play : IC.pausa; b.setAttribute("aria-label", fin ? "Ver de nuevo" : quieta ? "Reproducir" : "Pausar");
    const callado = vid.muted;
    $("#b-mudo").innerHTML = callado ? IC.mudo : IC.son; $("#b-mudo").setAttribute("aria-label", callado ? "Activar sonido" : "Silenciar");
    const pl = lleno; $("#cerrar").setAttribute("aria-label", pl ? "Salir de pantalla completa" : "Volver a los trabajos"); $("#b-pleno").innerHTML = pl ? IC.chico : IC.pleno; $("#b-pleno").setAttribute("aria-label", pl ? "Salir de pantalla completa" : "Pantalla completa");
  }
  oye("playing", () => {
    if (parado) return vid.pause(); if (!viendo || cerrando) return; clearTimeout(tEspera); escena.classList.remove("espera");
    if (escena.classList.contains("llego")) { escena.classList.remove("acabado"); $("#final").hidden = $("#aviso").hidden = true; }
    const t = turno; setTimeout(() => { if (t === turno && vid.readyState >= 2) aparece(); }, 180); // respaldo, por si el navegador no avisa del primer cuadro
    pintarBotones(); if (escena.classList.contains("llego")) despierta(); pide();
  });
  ["pause", "play"].forEach((n) => oye(n, () => { if (viendo && !cerrando && !g && !parado) { pintarBotones(); if (escena.classList.contains("llego")) despierta(); } }));
  oye("volumechange", pintarBotones);
  const esperar = () => { clearTimeout(tEspera); tEspera = setTimeout(() => { if (viendo && !cerrando && !parado && vid.readyState < 3 && !vid.error && !vid.paused) escena.classList.add("espera"); }, 500); };
  oye("waiting", esperar); oye("loadstart", esperar);
  ["canplay", "seeked"].forEach((n) => oye(n, () => { clearTimeout(tEspera); escena.classList.remove("espera"); }));
  oye("loadedmetadata", () => { if (viendo && !parado) pintarTiempo(vid.currentTime); });
  oye("progress", () => { if (parado) return; const b = vid.buffered, T = total(); if (b.length && T) cargado.style.transform = `scaleX(${lim(b.end(b.length - 1) / T, 0, 1)})`; });
  oye("error", () => { if (!viendo || cerrando || parado || !vid.getAttribute("src")) return; clearTimeout(tEspera); escena.classList.remove("espera"); $("#aviso").hidden = false; despierta(); });
  function acabo() { pintarTiempo(total()); escena.classList.add("acabado"); $("#final").hidden = false; pintarBotones(); despierta(); }
  oye("ended", () => { if (vid.webkitDisplayingFullscreen) try { vid.webkitExitFullscreen(); } catch (e) {} if (viendo && !cerrando && !parado && escena.classList.contains("llego")) acabo(); });
  $("#reintentar").onclick = () => { $("#aviso").hidden = true; vid.load(); toca(true); };
  $("#otra-vez").onclick = () => { vid.currentTime = 0; toca(); };
  $("#seguir").onclick = () => pasar(1);

  // Lo mínimo aparece al mover el ratón o tocar, y se va solo
  function despierta(ms) {
    escena.classList.remove("quieto"); clearTimeout(tQuieto);
    if (!viendo || vid.paused || parado || enLinea) return;
    tQuieto = setTimeout(() => {
      if (vid.paused || enLinea || asida || g) return;
      const f = document.activeElement; if (f && f !== escena && escena.contains(f) && f.matches(":focus-visible")) return;
      escena.classList.add("quieto");
    }, ms || 2200);
  }
  escena.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY)) despierta(); });
  escena.addEventListener("focusin", (e) => { if (e.target !== escena && e.target.matches(":focus-visible")) despierta(); }); // solo con el teclado: un toque no debe contar dos veces

  const marca = (el, an) => { if (!calma && el.animate) el.animate(an, { duration: 620, easing: EASE }); };
  function alternar(pulso) {
    if (parado) return ver();
    if (act.v.tipo !== "archivo" || !$("#aviso").hidden) return;
    if (vid.ended) { vid.currentTime = 0; toca(); return; }
    if (vid.paused) toca(); else vid.pause();
    if (pulso) { $("#pulso").innerHTML = vid.paused ? IC.pausa : IC.play; marca($("#pulso"), [{ opacity: 1, transform: "scale(.85)" }, { opacity: 0, transform: "scale(1.25)" }]); }
  }
  function saltar(s, ver) {
    if (parado) return; if (!total()) return;
    const estaba = vid.ended; vid.currentTime = lim(vid.currentTime + s, 0, total() - 0.05); pintarTiempo(vid.currentTime); despierta();
    if (estaba) toca();
    if (ver) marca($(s < 0 ? "#salto-izq" : "#salto-der"), [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }]);
  }
  function sonido(si) { mudo = !si; clearInterval(tVol); vid.volume = 1; vid.muted = mudo; $("#activar").hidden = true; pintarBotones(); }
  $("#b-play").onclick = () => alternar();
  $("#b-mudo").onclick = () => sonido(vid.muted);
  $("#activar").onclick = () => { sonido(true); if (!parado && vid.paused && !vid.ended) toca(); };

  /* ----- Pantalla completa -----
     La misma pieza sigue creciendo desde su cuadro hasta llenar la pantalla, y al salir vuelve por el mismo camino.
     Todo pasa dentro de la página (en iPhone, siempre). Donde el navegador tiene su pantalla completa se pide a la vez:
     cuando la ventana cambia de tamaño, la pieza sigue desde el punto exacto en que se la está viendo. */
  const raiz = document.documentElement;
  let nativo = false, tNativo = -1e9, tSalio = -1e9, tSale = 0, pideNat = false, origen = null, medLlena = "", anchoLleno = 0;
  const talla = () => `${innerWidth}x${innerHeight}`, ejeDe = () => (lleno && act && act.F.gira ? "y" : "x");
  const enOrigen = () => ({ x: screenX + (outerWidth - innerWidth) / 2, y: screenY + outerHeight - innerHeight }); // dónde empieza la página en el monitor
  function salirNativo() { if (enPleno()) { const f = document.exitFullscreen || document.webkitExitFullscreen; try { const p = f.call(document); if (p) p.catch(() => {}); return true; } catch (e) {} } return false; }
  function entrar(sinRuta) {
    if (!viendo || cerrando || lleno || tSale) return;
    if (ap < 1) { tras = () => entrar(sinRuta); return; }
    if (!hondo) pintar(); paraVuelo(); quitaPista(); sueltaLinea(); clearTimeout(tReposa);
    lleno = true; if (Math.abs(E - enO(dv)) < 2) eje = ejeDe(); pideNat = !sinRuta; origen = enOrigen(); anchoLleno = innerWidth;
    const pone = () => { raiz.classList.add("a-pleno"); acompanar(act.F); pintarBotones(); };
    if (calma) { fp = 1; pone(); pintar(); reposa(); return nativa(); }
    relevo(pone, true, true); aSuSitio(() => { nativa(); despierta(2600); });
  }
  // La pantalla completa del navegador se pide cuando la pieza ya llena la ventana: en Mac, pedirla antes congela la animación
  function nativa() {
    if (!pideNat || !lleno) return; pideNat = false; origen = enOrigen(); anchoLleno = innerWidth;
    const f = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
    if (f && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) try { tNativo = performance.now(); const p = f.call(raiz, { navigationUI: "hide" }); if (p) p.catch(() => (tNativo = -1e9)); } catch (e) {}
  }
  // Si el navegador estaba a pantalla completa, primero sale él (la pieza sigue llenando la ventana) y luego se encoge
  function salir() {
    if (!lleno || tSale || cerrando) return; tras = null; pideNat = false;
    if (enPleno()) { escena.classList.add("cambia"); tSale = setTimeout(encoge, 900); salirNativo(); } else encoge();
  }
  function encoge() {
    clearTimeout(tSale); tSale = 0; if (!lleno || !viendo) return;
    lleno = false; nativo = false; tNativo = -1e9; tSalio = performance.now(); raiz.classList.remove("a-pleno");
    if (cerrando) return;
    if (!hondo) pintar(); paraVuelo(); if (Math.abs(E - enO(dv)) < 2) eje = act.F.gira ? "y" : "x";
    delete tramos.cc; cruzo = true; sueltaLinea(); clearTimeout(tReposa);
    const pone = () => { escena.classList.remove("cambia"); acompanar(act.f); pintarBotones(); };
    if (calma) { fp = cc = 0; pone(); pintar(); return reposa(); }
    relevo(pone, true, true); aSuSitio(() => despierta(2600));
  }
  const pleno = () => (lleno ? salir() : entrar());
  const alNativo = () => {
    if (enPleno()) {
      if (!lleno || !viendo || cerrando) { salirNativo(); return; } // llegó tarde: ya se había pedido salir
      nativo = true; medLlena = talla(); return ajusta();
    }
    if (!nativo && !tSale) return;
    nativo = false; tNativo = -1e9; let n = 0; // la ventana puede tardar un instante en volver a su tamaño
    const mira = () => { if (viendo && !cerrando && talla() === medLlena && n++ < 16) return requestAnimationFrame(mira); ajusta(); if (lleno) encoge(); };
    mira();
  };
  // La ventana ha cambiado con un video delante. Si es el navegador entrando a pantalla completa, la pieza no salta: continúa
  function ajusta() {
    if (!act || cerrando || !lleno) return reencuadra();
    paraVuelo();
    const nav0 = enPleno() || performance.now() - tNativo < 2500, barra = !nav0 && innerWidth === anchoLleno; // barra: solo cambia el alto, porque la del teléfono aparece o se va
    const sigue = !tSale && (nav0 || barra) && origen, m0 = marco(act), o0 = origen; anchoLleno = innerWidth;
    if (enPleno()) medLlena = talla();
    delete tramos.cc; cc = 0; reencuadra(); origen = enOrigen();
    if (sigue && !calma) {
      const m1 = marco(act), dx = barra ? 0 : lim(o0.x - origen.x, -400, 400), dy = barra ? 0 : lim(o0.y - origen.y, -400, 400);
      corr.x = m0.x + dx - m1.x; corr.y = m0.y + dy - m1.y; corr.k = Math.log(m0.w / m1.w);
      if (Math.abs(corr.x) + Math.abs(corr.y) + Math.abs(corr.k) * 500 > 1) cc = 1;
    }
    pintar(); if (cc && hondo) { relevo(null, false); vuela({ E, fp: 1, cc: 0 }, 420, frena(2.6), nativa); } else { cc = 0; nativa(); }
    pide();
  }
  const reencuadra = () => { paraVuelo(); colocar(); if (!act) return; acompanar(cuadroDe(act)); if (!cerrando && !lleno) { llevaPagina(act); pide(); } pintarBotones(); if (act.v.tipo === "archivo") preparaTira(act.v); ultimoSeg = -1; pintarTiempo(!parado || tiene() ? vid.currentTime || 0 : 0); };
  ["fullscreenchange", "webkitfullscreenchange"].forEach((n) => document.addEventListener(n, alNativo));
  $("#b-pleno").onclick = pleno;
  // iPhone pausa el video al salir de su propia pantalla completa: si iba andando, sigue
  let iba = false;
  oye("webkitbeginfullscreen", () => (iba = !vid.paused));
  oye("webkitendfullscreen", () => { pintarBotones(); if (iba && viendo && !cerrando && !parado && !vid.ended) setTimeout(() => { if (viendo && !cerrando && !parado && vid.paused && !vid.ended) toca(); }, 300); });

  /* ----- La línea de avance ----- */
  let tira = null;
  function preparaTira(v) {
    tira = null; if (!v.tira) return;
    const im = new Image();
    const puesta = () => {
      if (!viendo || !act || act.v !== v) return;
      const w = im.naturalWidth / 10, h = (w * (v.vertical ? 16 : 9)) / (v.vertical ? 9 : 16), filas = Math.max(1, Math.round(im.naturalHeight / h)), e = (v.vertical ? 96 : 184) / w, hh = im.naturalHeight / filas;
      tira = { n: filas * 10, w: w * e, h: hh * e };
      $("#previa-cuadro").style.cssText = `width:${tira.w}px;height:${tira.h}px;background-image:url("${im.src}");background-size:${tira.w * 10}px ${tira.h * filas}px`;
      escena.classList.add("con-tira");
    };
    im.decoding = "async"; im.src = v.tira; im.decode ? im.decode().then(puesta, () => {}) : (im.onload = puesta); // ya descodificada: al ponerla no se nota
  }
  function verPrevia(p) {
    $("#previa-hora").textContent = reloj(p * total());
    if (tira) { const f = Math.min(tira.n - 1, Math.floor(p * tira.n)); $("#previa-cuadro").style.backgroundPosition = `${-(f % 10) * tira.w}px ${-Math.floor(f / 10) * tira.h}px`; }
    const w = previa.offsetWidth, W = linea.clientWidth; previa.style.transform = `translateX(${lim(p * W - w / 2, 0, Math.max(0, W - w))}px)`;
  }
  const girado = () => escena.classList.contains("girado"); // el video va acostado: lo ancho de él es lo alto de la pantalla
  const enAncho = (el, e) => { const r = el.getBoundingClientRect(); return girado() ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; };
  const enBarra = (e) => lim(enAncho(linea, e), 0, 1);
  let pend = null, seguia = false;
  const buscar = (p) => { const T = total(); if (!T) return; pend = Math.min(p * T, T - 0.05); pintarTiempo(pend); if (!vid.seeking) { vid.currentTime = pend; pend = null; } };
  oye("seeked", () => { if (pend !== null) { const t = pend; pend = null; vid.currentTime = t; } else if (viendo && !enLinea && !parado) pintarTiempo(vid.currentTime); });
  linea.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !parado) linea.classList.add("activa"); });
  linea.addEventListener("pointerleave", () => { if (!enLinea) linea.classList.remove("activa"); });
  linea.addEventListener("pointerdown", (e) => {
    if (e.button || parado) return; // aún no hay nada que buscar
    e.stopPropagation(); quitaPista(); enLinea = true; seguia = !vid.paused || vid.ended; if (!vid.ended) vid.pause();
    linea.setPointerCapture(e.pointerId); linea.classList.add("activa");
    const p = enBarra(e); verPrevia(p); buscar(p); despierta();
  });
  linea.addEventListener("pointermove", (e) => { if (parado) return; const p = enBarra(e); if (enLinea) buscar(p); verPrevia(p); });
  const finBarra = (e) => {
    if (!enLinea) return; enLinea = false;
    if (e.type === "pointerup") buscar(enBarra(e));
    if (e.pointerType !== "mouse" || !linea.matches(":hover")) linea.classList.remove("activa");
    if (seguia) toca(); despierta();
  };
  linea.addEventListener("pointerup", finBarra); linea.addEventListener("pointercancel", finBarra);
  linea.addEventListener("mousedown", (e) => e.preventDefault()); // sin robar el foco: los atajos siguen valiendo

  /* ----- El gesto de pasar: el mismo en el arco y viendo un video ----- */
  let tToque = 0, uToque = 0, arrastro = false, pulso = null; // pulso: dónde se pulsó por última vez el botón de pasar
  const enPulso = (e) => !!pulso && viendo && !cerrando && Math.hypot(e.clientX - pulso.x, e.clientY - pulso.y) <= 26;
  // los mandos, se vean o no, y en el celular todo lo que queda debajo del video
  const zonaMandos = (e) => (act.f.movil && !act.f.acostado && e.clientY > act.f.top + act.f.h) || ["#mandos", "#pasar"].some((s) => { const r = $(s).getBoundingClientRect(); return r.width > 0 && e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14; });
  const aLo = (e, gira) => (gira ? e.clientY : e.clientX); // por dónde va el dedo a lo largo del video
  const empieza = (e, abierto) => {
    if (e.button || cerrando || (e.target.closest && e.target.closest("#linea"))) return;
    if (abierto !== viendo) return;
    arrastro = false;
    const cae = (c) => Math.hypot(e.clientX - c.left - c.width / 2, e.clientY - c.top - c.height / 2) < 46, enX = !!vuelo && abierto && (!!e.target.closest("#cerrar") || cae(equis.getBoundingClientRect()) || cae(vuelo.X0));
    const f = abierto && act.f, gira = abierto && ejeDe() === "y", dentro = !!f && lleno || !!f && e.clientX > f.izq && e.clientX < f.izq + f.w && e.clientY > f.top && e.clientY < f.top + f.h;
    g = { id: e.pointerId, enX, gira, x: aLo(e, gira), y: gira ? -e.clientX : e.clientY, ux: aLo(e, gira), tr: [[e.timeStamp, aLo(e, gira)]], eje: "", tipo: e.pointerType, abierto, boton: abierto && (enPulso(e) || !!e.target.closest("button, a")), dentro, dormido: escena.classList.contains("quieto"), E0: E, junto: abierto && zonaMandos(e) };
  };
  caja.addEventListener("pointerdown", (e) => empieza(e, false));
  escena.addEventListener("pointerdown", (e) => empieza(e, true));
  addEventListener("pointermove", (e) => {
    if (!g || e.pointerId !== g.id) return;
    const px = aLo(e, g.gira), dx = px - g.x, dy = (g.gira ? -e.clientX : e.clientY) - g.y;
    if (!g.eje) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) { arrastro = g.abierto; g = null; if (arrastro) setTimeout(() => (arrastro = false), 400); return; }
      if ((g.abierto ? VN : P.m) < 2) { g = null; return; }
      if (g.abierto) { paraVuelo(); g.E0 = E; } g.eje = "x"; g.ux = px; if (g.abierto && Math.abs(E - enO(dv)) < 2) eje = g.gira ? "y" : "x"; arrastro = true; if (g.abierto) { vE = 0; escena.classList.add("aparta"); clearTimeout(tReposa); if (!vid.paused && !parado) { g.iba = true; calla(); } } else vD = 0; quitaPista(); caja.classList.add("coge");
      try { (g.abierto ? escena : caja).setPointerCapture(g.id); } catch (_) {}
    }
    let mov = px - g.ux; g.ux = px; // la pieza sigue al dedo, uno a uno
    if (g.abierto && fp > 0) { const d = Math.sign(E - enO(dv)) || -Math.sign(mov) || 1; mov *= g.k = mix(1, Math.abs(enO(dv + d) - enO(dv)) / tramoLleno(), fp); }
    if (g.abierto) E = lim(E - mov, enO(dv - 1) + 1, enO(dv + 1) - 1);
    else { const s = enS(D); D -= mov * (!P.bucle && (s < 0 || s > P.n - 1) ? 0.35 : P.dedo); }
    g.tr.push([e.timeStamp, px]); if (g.tr.length > 6) g.tr.shift();
    pide();
  });
  // Se cierra al levantar el dedo: el «click» que el navegador manda después no debe caer en la página y abrir otra pieza
  let traga = 0; const cierraYa = () => { traga = performance.now() + 350; pideCerrar(); };
  addEventListener("click", (e) => { if (!e.detail || performance.now() > traga) return; traga = 0; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  const suelta = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const era = g; g = null; caja.classList.remove("coge");
    if (era.eje) {
      setTimeout(() => (arrastro = false), 40);
      const a = era.tr[0], b = era.tr[era.tr.length - 1], v = e.type === "pointercancel" || e.timeStamp - b[0] > 90 ? 0 : ((b[1] - a[1]) / Math.max(8, b[0] - a[0])) * 1000;
      const im = lim(-v, -2600, 2600); if (era.abierto) vE = im * (era.k || 1); else vD = im * P.dedo;
      if (era.abierto) {
        if (!viendo || cerrando) return;
        // cuenta lo que movió el dedo, no dónde iba la pieza: así un gesto que empieza antes de que asiente la anterior no se pierde
        const d = deO(E) - dv, mov = Math.sign(E - era.E0), rapido = Math.abs(v) > 380, sentido = rapido ? -Math.sign(v) : Math.abs(d) > 0.18 ? Math.sign(d) : 0;
        const pasa = sentido && mov === sentido && pasar(sentido), otraVez = () => { if (era.iba && !vid.ended && !parado) toca(true); }; // si no se llega a pasar, el mismo video sigue
        if (!pasa) { if (hondo && !calma && Math.abs(E - enO(dv)) > 0.5) { relevo(null, false); aSuSitio(otraVez); } else { escena.classList.remove("aparta"); otraVez(); reposa(); } }
      } else {
        let i = Math.round(enS(D + vD * 0.17)); if (i === dest && Math.abs(v) > 320 && Math.sign(-v) === Math.sign(enS(D) - dest)) i += Math.sign(-v);
        dest = tope(i); if (P.grupo) { const f = enD(dest) - D; vD = Math.sign(f) * lim(vD * Math.sign(f), 0, Math.abs(f) * 9.4); } // llega frenando: ni se pasa ni vuelve
      }
      pide(); return;
    }
    if (era.enX && e.type !== "pointercancel" && viendo && !cerrando) return cierraYa(); // la X no se escapa aunque se esté moviendo
    if (!era.abierto || e.type === "pointercancel" || era.boton || !viendo || cerrando) return;
    if (!era.dentro) return era.junto ? despierta() : cierraYa(); // para cerrar: la X, los lados o la parte de arriba
    if (parado) return ver();
    if (!escena.classList.contains("llego") || !$("#final").hidden || !$("#aviso").hidden || act.v.tipo !== "archivo") return;
    if (era.tipo === "mouse") return alternar(true);
    // con el dedo: el primer toque enseña los mandos, el siguiente pausa; dos seguidos a un lado saltan 10 s
    const k = enAncho(viva, e), izq = k < 0.36, der = k > 0.64;
    if (e.timeStamp - uToque < 300 && (izq || der)) { clearTimeout(tToque); uToque = e.timeStamp; return saltar(izq ? -10 : 10, true); }
    uToque = e.timeStamp; clearTimeout(tToque);
    if (era.dormido) return despierta();
    if (izq || der) tToque = setTimeout(() => viendo && alternar(true), 260); else alternar(true);
  };
  escena.addEventListener("pointerdown", () => { if (parado && g && g.dentro && !g.boton) darV.classList.add("hunde"); }); // se hunde como el del abanico
  addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta);
  const trasArrastre = (e) => { if (arrastro) { e.preventDefault(); e.stopPropagation(); arrastro = false; return true; } };
  caja.addEventListener("click", trasArrastre, true);
  escena.addEventListener("click", (e) => { if (!trasArrastre(e) && e.detail && e.target.closest("button")) escena.focus({ preventScroll: true }); }, true);
  [escena, caja].forEach((x) => x.addEventListener("dragstart", (e) => e.preventDefault()));
  viva.addEventListener("dblclick", (e) => { if (raton.matches && !e.target.closest("button, a")) pleno(); });
  // con un video delante, la página de atrás no se mueve
  [escena, nav].forEach((x) => x.addEventListener("touchmove", (e) => { if (viendo && e.cancelable) e.preventDefault(); }, { passive: false }));
  // rueda o panel táctil, solo de lado: la vertical nunca cambia de video
  let acum = 0, uRueda = 0, bloqueo = 0, uDelta = 0;
  document.addEventListener("wheel", (e) => {
    const lado = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (viendo) e.preventDefault(); else if (!lado || !e.target.closest || !e.target.closest("#arco-caja, #pie-arco")) return; else e.preventDefault();
    if (cerrando || !lado) return;
    const t = e.timeStamp, d = e.deltaX * (e.deltaMode ? 30 : 1);
    if (t - uRueda > 160) { acum = 0; bloqueo = 0; } // gesto nuevo
    const empuje = Math.abs(d) > Math.abs(uDelta) * 1.6 && Math.abs(d) > 40 && t > bloqueo;
    uRueda = t; uDelta = d;
    if (bloqueo && !empuje) return; // la inercia del panel táctil no pasa dos
    if (empuje && bloqueo) { bloqueo = 0; acum = 0; }
    acum += d;
    if (Math.abs(acum) > 46) { const s = Math.sign(acum); viendo ? pasar(s) : ir(dest + s); acum = 0; bloqueo = t + (viendo ? 620 : 380); }
  }, { passive: false });
  // Respaldo de lo anterior (por ejemplo, a pantalla completa). Mientras el ratón no se mueva de donde pulsó,
  // volver a pulsar ahí sigue pasando, haya lo que haya debajo
  const pasaBoton = (d) => (e) => { if (e.detail && raton.matches) { pulso = { x: e.clientX, y: e.clientY, d }; if (!asida || asida.va) ase(); } pasar(d); };
  addEventListener("pointermove", (e) => { if (pulso && Math.hypot(e.clientX - pulso.x, e.clientY - pulso.y) > 26) pulso = null; const c = asida && asida.c; if (c && (e.clientX < c.left - 10 || e.clientX > c.right + 10 || e.clientY < c.top - 10 || e.clientY > c.bottom + 10)) sueltaP(); }, true);
  escena.addEventListener("click", (e) => { if (!enPulso(e) || e.target.closest("#pasar")) return; e.preventDefault(); e.stopImmediatePropagation(); pasar(pulso.d); }, true);
  $("#ant").onclick = pasaBoton(-1); $("#sig").onclick = pasaBoton(1); $("#cerrar").onclick = pideCerrar;

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!viendo) { // en el arco, las flechas pasan de pieza
      const f = document.activeElement, dentro = f && caja.contains(f);
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && cercaDe.a > 0.35 && (dentro || !f || f === document.body) && P.n) {
        e.preventDefault(); ir(dest + (e.key === "ArrowRight" ? 1 : -1)); if (dentro && f.classList.contains("pieza")) fila[mod(dest, P.n)].el.focus({ preventScroll: true });
      }
      return;
    }
    const k = e.key, kk = k.toLowerCase(), archivo = act && act.v.tipo === "archivo", enBoton = e.target.closest && e.target.closest("button, a");
    if (k === "Escape") { e.preventDefault(); pideCerrar(); return; }
    if (cerrando) return;
    if (k === "Tab") { // el foco no se escapa a lo de atrás
      const fs = $$("button, a[href], [tabindex='0']", escena).filter((x) => x.offsetParent !== null && getComputedStyle(x).pointerEvents !== "none"), i = fs.indexOf(document.activeElement);
      e.preventDefault(); if (fs.length) fs[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + fs.length) % fs.length].focus();
      return;
    }
    if ((k === " " || k === "Enter") && enBoton) return;
    const s = document.activeElement === linea && archivo;
    if (s && (k === "ArrowRight" || k === "ArrowLeft")) saltar(k === "ArrowRight" ? 5 : -5);
    else if (k === "ArrowRight" || k === "ArrowLeft") { sueltaP(); const d = k === "ArrowRight" ? 1 : -1; if (!e.repeat) pasar(d); }
    else if (k === " " || kk === "k") { if (!e.repeat) alternar(true); }
    else if (["Home", "End", "ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(k)) { /* que no mueva la página */ }
    else if (kk === "l" || kk === "j") saltar(kk === "l" ? 10 : -10, true);
    else if (kk === "m") sonido(vid.muted);
    else if (kk === "f") pleno();
    else if (k === ">" || k === "<") vid.playbackRate = vid.defaultPlaybackRate = velocidad = lim(velocidad + (k === ">" ? 0.25 : -0.25), 0.5, 2);
    else if (kk === "p" && document.pictureInPictureEnabled) (document.pictureInPictureElement ? document.exitPictureInPicture() : vid.requestPictureInPicture()).catch(() => {});
    else return;
    e.preventDefault(); despierta();
  });

  /* ---------- Página ---------- */
  function letras() { // el título entra letra a letra; para quien usa lector de pantalla sigue siendo un texto
    const h = $("#titulo"); if (calma || !h) return;
    h.setAttribute("aria-label", h.textContent.trim());
    let n = 0;
    const parte = (nodo) => [...nodo.childNodes].forEach((c) => {
      if (c.nodeType !== 3) return parte(c);
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((t) => {
        if (!t.trim()) return f.append(t);
        const p = document.createElement("span"); p.style.whiteSpace = "nowrap"; p.setAttribute("aria-hidden", "true");
        [...t].forEach((l) => { const s = document.createElement("span"); s.className = "l"; s.style.setProperty("--n", n++); s.textContent = l; p.append(s); });
        f.append(p);
      });
      c.replaceWith(f);
    });
    parte(h);
  }
  // El nombre de la portada llena el ancho sea cual sea la letra que se vea: se mide con ella, aparte, y el CSS hace el resto
  const nombre = $("#titulo");
  function mideNombre() {
    if (!nombre) return; const c = nombre.cloneNode(true), em = $("em", c); c.removeAttribute("id"); c.setAttribute("aria-hidden", "true"); c.classList.add("medida", "lista"); document.body.appendChild(c);
    [["--uno", "inline"], ["--dos", "block"]].forEach(([k, d]) => { if (em) em.style.display = d; const n = c.getBoundingClientRect().width / 200; if (n > 0.5) nombre.style.setProperty(k, (n * 1.006).toFixed(3)); });
    c.remove();
  }
  function sacaNombre() { // espera un momento a la letra buena; si tarda, entra con la de respaldo, que ocupa lo mismo
    if (!nombre) return; let ya = false; const va = () => { if (ya) return; ya = true; mideNombre(); nombre.classList.add("lista"); };
    const f = document.fonts; if (!f || !f.load) return va();
    setTimeout(va, 700); Promise.all(["", "italic "].map((i) => f.load(`${i}40px "Instrument Serif"`, "Amezquita Media"))).then(va, va);
    if (f.addEventListener) f.addEventListener("loadingdone", mideNombre); f.ready.then(mideNombre);
  }
  const enlaces = $$(".nav-links a"), partes = ["trabajos", "estudio", "contacto"].map((id) => $("#" + id));
  let marcado = null;
  const alScroll = () => {
    velaNav();
    const linde = innerHeight * 0.5; let aqui = null; // la sección que cruza el centro de la pantalla
    partes.forEach((p) => { if (p.getBoundingClientRect().top <= linde) aqui = p; });
    let el = null; enlaces.forEach((a) => { if (aqui && a.hash === "#" + aqui.id) { a.setAttribute("aria-current", "true"); el = a; } else a.removeAttribute("aria-current"); });
    if (el !== marcado) { marcado = el; indica($("#secciones"), el); const f = $(".nav-fila"); if (f.scrollWidth > f.clientWidth) f.scrollTo({ left: el ? el.offsetLeft - (f.clientWidth - el.offsetWidth) / 2 : 0, behavior: calma ? "auto" : "smooth" }); }
  };
  addEventListener("scroll", () => { alScroll(); if (cercaDe.a || cercaDe.d || viendo) pide(); }, { passive: true });
  $("#anio").textContent = new Date().getFullYear();
  if ("IntersectionObserver" in window) {
    const ojo = (k, el) => new IntersectionObserver((e) => { cercaDe[k] = e[e.length - 1].isIntersecting ? Math.max(0.01, e[e.length - 1].intersectionRatio) : 0; medir(); pide(); }, { threshold: [0, 0.1, 0.2, 0.36, 0.6] }).observe(el);
    ojo("a", caja); ojo("d", destCaja);
  } else cercaDe.a = cercaDe.d = 1;
  let tMed = 0, anchoAntes = innerWidth;
  const alCambiar = () => { clearTimeout(tMed); tMed = setTimeout(() => {
    // en el celular, la barra del navegador cambia el alto al bajar: eso no debe recolocar el arco
    if (innerWidth !== anchoAntes || raton.matches || viendo) { anchoAntes = innerWidth; reencuadra(); pildora(); indica($("#secciones"), marcado); } else medir();
    pide();
  }, 80); };
  addEventListener("resize", () => { if (viendo && !cerrando && (lleno || fp > 0)) { anchoAntes = innerWidth; ajusta(); pildora(); indica($("#secciones"), marcado); } else alCambiar(); });
  if (window.visualViewport) visualViewport.addEventListener("resize", () => { if (viendo && !cerrando && lleno) ajusta(); else if (viendo) alCambiar(); }); // la barra del navegador aparece o se va con un video abierto
  // el reflejo de los botones de vidrio sigue al ratón
  if (raton.matches && !calma) document.addEventListener("pointermove", (e) => {
    const b = e.target.closest && e.target.closest(".vidrio"); if (!b) return;
    const r = b.getBoundingClientRect(); b.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`); b.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
  }, { passive: true });
  document.addEventListener("touchstart", () => {}, { passive: true }); // sin esto, iPhone no aplica :active
  document.addEventListener("visibilitychange", () => { pide(); if (document.hidden && viendo) { vid.pause(); asienta(vuelo); } });
  addEventListener("load", () => { medir(); pide(); });

  letras(); sacaNombre(); alScroll();
  pintarFiltros(); colocar(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { pildora(); indica($("#secciones"), marcado); if (viendo) reencuadra(); else colocar(); });
  const directo = deRuta();
  if (directo) { // enlace directo a un trabajo
    try { history.replaceState(null, "", ruta()); } catch (e) {}
    raw = 2; piezas.forEach((o) => (o.en = 1)); const q = alMedio(directo);
    scrollTo({ top: Math.round(cima(q.grande || !destacado ? seccion : abanico) + scrollY - P.nav + 1), behavior: "instant" }); medir(); abrir(q);
  }
})();
