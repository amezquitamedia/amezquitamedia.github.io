/* ============================================================
   VIDEOS DEL PORTAFOLIO — Amezquita Media
   ------------------------------------------------------------
   Este es el ÚNICO archivo que hay que tocar para agregar,
   quitar, reordenar o reemplazar trabajos.

   • El ORDEN de la lista es el orden en que salen en la página
     (el que lleva  destacado: true  va aparte: solo y en
     grande, debajo del arco; los demás forman el arco).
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
     destacado    true para el trabajo principal (solo uno). Sin ninguno,
                  solo se ve el arco.
     rotulo       (opcional) lo que se lee encima del nombre del destacado
     oculto       true para no mostrarlo

   Extras opcionales (si faltan, la página funciona igual):
     clip         "clips/mi-video.mp4": trozo corto y mudo. Ahora no se usa: nada se mueve
                  hasta darle a reproducir (se enciende con MUESTRAS en app.js).
     tira         "tiras/mi-video.jpg": cuadros en 10 columnas; son la vista previa que
                  aparece al pasar por la línea de avance.
     duracion     en segundos (29.7). Se enseña bajo la pieza y antes de cargar el video.

   La fila se acomoda sola: da igual cuántos videos haya o en qué orden estén.
   Con cinco o más da la vuelta sin fin. Los filtros solo mandan sobre el arco.
   Cada trabajo tiene su enlace directo con el nombre del archivo de  fuente:
     videos/llados-la-semilla.mp4  →  …/#ver-llados-la-semilla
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
    clip: "clips/julian-diasa-video-de-ventas.mp4",
    tira: "tiras/julian-diasa-video-de-ventas.jpg",
    duracion: 381.3,
    destacado: true,
    rotulo: "Destacado · Video de ventas",
  },
  {
    titulo: "Directed by Owen",
    descripcion: "Reel de 60 segundos con gráficas animadas a medida, subtítulos en movimiento y diseño de sonido.",
    categoria: "Negocios",
    formato: "vertical",
    fuente: "videos/directed-by-owen.mp4",
    miniatura: "miniaturas/directed-by-owen.jpg",
    tira: "tiras/directed-by-owen.jpg",
    duracion: 60.5,
  },
  {
    titulo: "Llados - Cliente",
    descripcion: "Reel de marca personal con subtítulos animados y ritmo dinámico.",
    categoria: "Marca personal",
    formato: "vertical",
    fuente: "videos/llados-la-semilla.mp4",
    miniatura: "miniaturas/llados-la-semilla-completo.jpg",
    clip: "clips/llados-la-semilla-completo.mp4",
    tira: "tiras/llados-la-semilla.jpg",
    duracion: 29.7,
  },
  {
    titulo: "Julián Diasa - Cliente",
    descripcion: "Reel sobre antienvejecimiento en formato sencillo.",
    categoria: "Divulgación",
    formato: "vertical",
    fuente: "videos/julian-diasa-antienvejecimiento.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1N5pVpnGOE49S2IBZ1AGGAnmx-hR39ymM/view
    miniatura: "miniaturas/julian-diasa-antienvejecimiento.jpg",
    clip: "clips/julian-diasa-antienvejecimiento.mp4",
    tira: "tiras/julian-diasa-antienvejecimiento.jpg",
    duracion: 101.3,
  },
  {
    titulo: "Filo Magnus - Cliente",
    descripcion: "Reel de datos curiosos.",
    categoria: "Divulgación",
    formato: "vertical",
    fuente: "videos/filo-magnus-datos-curiosos.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1wVqdPlPfe5HGaJRdxdHiXzUi0RMfFQwc/view
    miniatura: "miniaturas/filo-magnus-datos-curiosos.jpg",
    clip: "clips/filo-magnus-datos-curiosos.mp4",
    tira: "tiras/filo-magnus-datos-curiosos.jpg",
    duracion: 49.4,
  },
  {
    titulo: "Stefy - Cliente",
    descripcion: "Reel de marca personal.",
    categoria: "Marca personal",
    formato: "vertical",
    fuente: "videos/stefy-marca-personal.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1oyoTq8Blg33JDU-mNRkB3UHe-spfgXlM/view
    miniatura: "miniaturas/stefy-dios.jpg",
    clip: "clips/stefy-marca-personal.mp4",
    tira: "tiras/stefy-marca-personal.jpg",
    duracion: 26.5,
  },
  {
    titulo: "Jan - Cliente",
    descripcion: "Reel sobre embudos de venta (funnels).",
    categoria: "Negocios",
    formato: "vertical",
    fuente: "videos/jan-funnels.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1pX-_0c_EIear4NbNBDGTe65wjMjnnsFK/view
    miniatura: "miniaturas/jan-producto-o-servicio.jpg",
    clip: "clips/jan-funnels.mp4",
    tira: "tiras/jan-funnels.jpg",
    duracion: 31.1,
  },
  {
    titulo: "Delia - Cliente",
    descripcion: "Reel para el sector inmobiliario.",
    categoria: "Negocios",
    formato: "vertical",
    fuente: "videos/delia-inmobiliaria.mp4",
    // Copia en Drive: https://drive.google.com/file/d/1pfc6yhlwaSP2Vks8vd9ejWg-yFy1PtPJ/view
    miniatura: "miniaturas/delia-buscas-duplex.jpg",
    clip: "clips/delia-inmobiliaria.mp4",
    tira: "tiras/delia-inmobiliaria.jpg",
    duracion: 25.9,
  },

  // Para agregar otro, copia un bloque { ... } de arriba, pégalo aquí y cambia los datos.
];
