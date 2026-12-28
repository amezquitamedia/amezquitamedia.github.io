/* ============================================================
   VIDEOS DEL PORTAFOLIO — Amezquita Media
   ------------------------------------------------------------
   Este es el ÚNICO archivo que hay que tocar para agregar,
   quitar, reordenar o reemplazar trabajos.

   • El ORDEN de la lista es el orden en que salen en la página
     (el primero con  destacado: true  va arriba en grande).
   • Para quitar un video: borra su bloque { ... }, o ponle
     oculto: true  para guardarlo sin mostrarlo.

   Campos de cada video:
     titulo       Texto corto (obligatorio)
     descripcion  Una o dos frases (opcional)
     categoria    Debe coincidir con un nombre de CATEGORIAS
     formato      "vertical" (9:16, Reels/TikTok) o "horizontal" (16:9, YouTube)
     fuente       Uno de estos:
                    youtube:  "https://www.youtube.com/watch?v=XXXX" o "https://youtu.be/XXXX" o Shorts
                    vimeo:    "https://vimeo.com/123456789"
                    drive:    "https://drive.google.com/file/d/ID/view"  (compartido: "Cualquier persona con el enlace")
                    archivo:  "videos/mi-video.mp4"  (MP4 H.264 dentro de la carpeta videos/)
     miniatura    (opcional) "miniaturas/mi-video.jpg" o una URL.
                  YouTube, Vimeo y Drive la sacan solos si no pones nada.
     destacado    true para el trabajo principal (solo uno)
     oculto       true para no mostrarlo
   ============================================================ */

window.CATEGORIAS = [
  // Orden en que aparecen las pestañas de filtro.
  "Marca personal",
  "Divulgación",
  "Negocios",
  "YouTube",
];

window.VIDEOS = [
  {
    titulo: "Julián Diasa - Cliente",
    descripcion: "Video de ventas de alto impacto: más de 6 minutos en 16:9 pensados para retener y vender, con animaciones 3D, gráficas y diseño de sonido hechos a medida.",
    categoria: "Negocios",
    formato: "horizontal",
    fuente: "videos/julian-diasa-video-de-ventas.mp4",
    // Original 4K en Drive: https://drive.google.com/file/d/1qJPUjcZTzJQddoRhMEWoX4ObKVKTP8VF/view
    miniatura: "miniaturas/julian-diasa-video-de-ventas.jpg",
    destacado: true,
  },
  {
    titulo: "Llados - Cliente",
    descripcion: "Reel de marca personal en formato básico.",
    categoria: "Marca personal",
    formato: "vertical",
    fuente: "videos/llados-marca-personal.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1mLObBfC8V51-EJYU3i4eAb-0P8jrBCFE/view
    miniatura: "miniaturas/llados-marca-personal.jpg",
  },
  {
    titulo: "Julián Diasa - Cliente",
    descripcion: "Reel sobre antienvejecimiento en formato sencillo.",
    categoria: "Divulgación",
    formato: "vertical",
    fuente: "videos/julian-diasa-antienvejecimiento.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1N5pVpnGOE49S2IBZ1AGGAnmx-hR39ymM/view
    miniatura: "miniaturas/julian-diasa-antienvejecimiento.jpg",
  },
  {
    titulo: "Filo Magnus - Cliente",
    descripcion: "Reel de datos curiosos.",
    categoria: "Divulgación",
    formato: "vertical",
    fuente: "videos/filo-magnus-datos-curiosos.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1wVqdPlPfe5HGaJRdxdHiXzUi0RMfFQwc/view
    miniatura: "miniaturas/filo-magnus-datos-curiosos.jpg",
  },
  {
    titulo: "Stefy - Cliente",
    descripcion: "Reel de marca personal.",
    categoria: "Marca personal",
    formato: "vertical",
    fuente: "videos/stefy-marca-personal.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1oyoTq8Blg33JDU-mNRkB3UHe-spfgXlM/view
    miniatura: "miniaturas/stefy-marca-personal.jpg",
  },
  {
    titulo: "Jan - Cliente",
    descripcion: "Reel sobre embudos de venta (funnels).",
    categoria: "Negocios",
    formato: "vertical",
    fuente: "videos/jan-funnels.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1pX-_0c_EIear4NbNBDGTe65wjMjnnsFK/view
    miniatura: "miniaturas/jan-funnels.jpg",
  },
  {
    titulo: "Delia - Cliente",
    descripcion: "Reel para el sector inmobiliario.",
    categoria: "Negocios",
    formato: "vertical",
    fuente: "videos/delia-inmobiliaria.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1pfc6yhlwaSP2Vks8vd9ejWg-yFy1PtPJ/view
    miniatura: "miniaturas/delia-inmobiliaria.jpg",
  },

  // Para agregar otro, copia un bloque { ... } de arriba, pégalo aquí y cambia los datos.
];
