/* MM.exe: menú del celular, contacto, avisos, intro "Bienvenido",
   sonido opcional, monitor de proyectos y ventanas de proyecto. Sin librerías. */
(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ===== Tus datos de contacto: llénalos antes de publicar =====
  // Lo que quede vacío no lleva a ningún lado: avisa "pendiente".
  const CONTACTO = {
    whatsapp: "",  // 10 dígitos, sin +52. Ejemplo: "2221234567"
    correo: "",    // Ejemplo: "hola@tudominio.com"
    github: "",    // Enlace completo. Ejemplo: "https://github.com/tuusuario"
    linkedin: ""   // Enlace completo. Ejemplo: "https://www.linkedin.com/in/tuusuario"
  };
  const NOMBRES = { whatsapp: "tu WhatsApp", correo: "tu correo", github: "tu GitHub", linkedin: "tu LinkedIn" };

  // ===== Datos extra de cada proyecto: llénalos cuando los tengas =====
  // capturas: fotos en la carpeta img/ (la primera sale también en el monitor).
  // demo y repo: enlaces completos. detalle: párrafos que salen en la ventana.
  // Lo que quede vacío no se muestra.
  const PROYECTOS = {
    1: { capturas: [], demo: "", repo: "", detalle: [] },  // Sistema de gestión CRUD
    2: { capturas: [], demo: "", repo: "", detalle: [] },  // Experiencia móvil
    3: { capturas: [], demo: "", repo: "", detalle: [] },  // Control e integración con OBS
    4: { capturas: [], demo: "", repo: "", detalle: [] }   // Control de acceso RFID
  };
  // Ejemplo: 1: { capturas: ["img/crud-1.jpg"], demo: "https://...", repo: "https://github.com/...", detalle: ["Qué hice.", "Qué aprendí."] }

  // ===== Aviso pequeño abajo =====
  const toast = document.getElementById("toast");
  let toastTimer;
  function avisar(texto) {
    if (!toast) return;
    toast.textContent = texto;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // Lee un color de la paleta en uso (variables de css/styles.css).
  function colorDe(nombre) {
    return getComputedStyle(document.documentElement).getPropertyValue("--" + nombre).trim();
  }
  function conAlfa(hex, a) {
    const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
    return m ? "rgba(" + parseInt(m[1], 16) + ", " + parseInt(m[2], 16) + ", " + parseInt(m[3], 16) + ", " + a + ")" : "rgba(6, 5, 10, " + a + ")";
  }

  // ===== Contacto =====
  function enlace(tipo, valor) {
    if (tipo === "whatsapp") {
      const digitos = valor.replace(/\D/g, "");
      return digitos ? "https://wa.me/" + (digitos.length === 10 ? "52" + digitos : digitos) : "";
    }
    if (tipo === "correo") return "mailto:" + valor + "?subject=" + encodeURIComponent("Proyecto nuevo");
    return /^https?:\/\//.test(valor) ? valor : "";
  }
  document.querySelectorAll("[data-contacto]").forEach((a) => {
    const tipo = a.dataset.contacto;
    const href = CONTACTO[tipo] ? enlace(tipo, CONTACTO[tipo].trim()) : "";
    if (href) {
      a.href = href;
      if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    } else {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        avisar("Falta " + NOMBRES[tipo] + ": ponlo en js/main.js");
      });
    }
  });
  document.querySelectorAll("[data-contacto-texto]").forEach((el) => {
    const valor = (CONTACTO[el.dataset.contactoTexto] || "").trim();
    if (valor) el.textContent = valor;
    else el.classList.add("pendiente");
  });

  // ===== Menú del celular =====
  const boton = document.getElementById("menuToggle");
  const menu = document.getElementById("navLinks");
  function abrirMenu(abrir) {
    if (!boton || !menu) return;
    menu.classList.toggle("open", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
    boton.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
  }
  if (boton && menu) {
    boton.addEventListener("click", () => abrirMenu(!menu.classList.contains("open")));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => abrirMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("open")) { abrirMenu(false); boton.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (menu.classList.contains("open") && !menu.contains(e.target) && !boton.contains(e.target)) abrirMenu(false);
    });
    matchMedia("(min-width: 651px)").addEventListener("change", (e) => { if (e.matches) abrirMenu(false); });
  }

  // ===== Año del pie =====
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // ===== Sonido: apagado al entrar, todo hecho con WebAudio (sin archivos) =====
  const Sonido = (() => {
    const CLAVE_S = "mmexe-sonido";
    let activo = false;
    try { activo = localStorage.getItem(CLAVE_S) === "1"; } catch (e) { /* sin almacenamiento */ }
    let ctx = null;
    function contexto() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) { try { ctx = new AC(); } catch (e) { return null; } }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    function tono(frec, desde, dura, tipo, vol, frecFin) {
      const c = contexto(); if (!c) return;
      const t = c.currentTime + desde;
      const o = c.createOscillator(), g = c.createGain();
      o.type = tipo || "square";
      o.frequency.setValueAtTime(frec, t);
      if (frecFin) o.frequency.exponentialRampToValueAtTime(frecFin, t + dura);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.04, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dura + 0.03);
    }
    function ruido(dura, vol) {
      const c = contexto(); if (!c) return;
      const n = Math.floor(c.sampleRate * dura), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
      s.buffer = buf; f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 0.6;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
    }
    const EFECTOS = {
      clic: () => tono(1250, 0, 0.045, "square", 0.025, 880),
      abre: () => { tono(523, 0, 0.07, "square", 0.035); tono(784, 0.07, 0.1, "square", 0.035); },
      cierra: () => { tono(784, 0, 0.07, "square", 0.035); tono(392, 0.07, 0.12, "square", 0.035); },
      canal: () => ruido(0.2, 0.05),
      campana: () => { tono(1047, 0, 0.5, "sine", 0.07); tono(1568, 0.09, 0.6, "sine", 0.05); }
    };
    // Cancioncita del CD: melodía propia de ocho notas, estilo consola vieja.
    function cancion() {
      const NOTAS = [[659, 0, 0.12], [784, 0.13, 0.12], [988, 0.26, 0.12], [1319, 0.39, 0.24], [1175, 0.65, 0.12], [988, 0.78, 0.12], [1047, 0.91, 0.3], [1319, 1.25, 0.45]];
      NOTAS.forEach(([f, t, d]) => { tono(f, t, d, "square", 0.03); tono(f / 2, t, d, "triangle", 0.045); });
    }
    return {
      get activo() { return activo; },
      poner(si) {
        activo = si;
        try { localStorage.setItem(CLAVE_S, si ? "1" : "0"); } catch (e) { /* no pasa nada */ }
        if (si) EFECTOS.campana();
      },
      play(nombre) { if (activo && EFECTOS[nombre]) EFECTOS[nombre](); },
      cancion
    };
  })();

  // Botones de sonido: el de arriba (PC), el de la barra de tareas y el del menú Inicio (celular).
  const botonesSonido = Array.from(document.querySelectorAll("[data-sonido-toggle], #miSonido"));
  const textoSonidoMenu = document.getElementById("miSonidoTexto");
  function pintarSonido() {
    botonesSonido.forEach((b) => {
      b.setAttribute("aria-pressed", String(Sonido.activo));
      b.title = Sonido.activo ? "Sonido: encendido" : "Sonido: apagado";
    });
    if (textoSonidoMenu) textoSonidoMenu.textContent = Sonido.activo ? "encendido" : "apagado";
  }
  pintarSonido();
  botonesSonido.forEach((b) => {
    b.setAttribute("data-sonido-propio", "");
    b.addEventListener("click", () => {
      Sonido.poner(!Sonido.activo);
      pintarSonido();
      avisar(Sonido.activo ? "Sonido encendido ♪" : "Sonido apagado");
    });
  });
  // Clic suave en enlaces y botones que no tienen su propio sonido.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a, button");
    if (!el || el.closest("[data-sonido-propio]")) return;
    Sonido.play("clic");
  });

  // El CD de la portada toca su cancioncita (es un botón: suena aunque el sonido general esté apagado).
  const cd = document.getElementById("cdJingle");
  if (cd) {
    cd.setAttribute("data-sonido-propio", "");
    let cdReloj;
    cd.addEventListener("click", () => {
      Sonido.cancion();
      cd.classList.remove("tocando"); void cd.offsetWidth; cd.classList.add("tocando");
      clearTimeout(cdReloj);
      cdReloj = setTimeout(() => cd.classList.remove("tocando"), 1800);
    });
  }

  // ===== Proyectos: monitor CRT con un canal por proyecto =====
  const tarjetas = Array.from(document.querySelectorAll(".project-card[data-proyecto]"));
  const tv = document.getElementById("tv");
  const pantalla = document.getElementById("tvPantalla");
  const canales = document.getElementById("tvCanales");
  const lienzo = document.getElementById("tvRuido");
  const osd = document.getElementById("tvOsd");
  const estado = document.getElementById("tvEstado");
  const dos = (n) => String(n).padStart(2, "0");
  let canal = 0, ultimoToque = 0, tvVisible = false;

  function extra(i) { return PROYECTOS[i + 1] || {}; }
  function capturas(i) { return (extra(i).capturas || []).filter(Boolean); }
  function textoDe(el) { return el ? el.textContent.trim() : ""; }

  // Esquinas del vidrio en el render (fracción del ancho y alto de img/monitor.webp), calculadas en Blender.
  // Orden: arriba izq., arriba der., abajo izq., abajo der.
  const VIDRIO = [[0.14429, 0.0989], [0.83662, 0.09294], [0.15043, 0.72699], [0.83133, 0.66541]];
  const PANT_W = 440, PANT_H = 373;
  function adjunta(m) {
    return [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
      m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
      m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
  }
  function porMatriz(a, b) {
    const c = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j];
    return c;
  }
  function base(p) {
    const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1], a = adjunta(m);
    const v = [a[0] * p[3][0] + a[1] * p[3][1] + a[2], a[3] * p[3][0] + a[4] * p[3][1] + a[5], a[6] * p[3][0] + a[7] * p[3][1] + a[8]];
    return porMatriz(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
  }
  // Perspectiva que lleva un rectángulo de w × h a cuatro esquinas.
  function perspectiva(w, h, p) {
    const t = porMatriz(base(p), adjunta(base([[0, 0], [w, 0], [0, h], [w, h]])));
    for (let i = 0; i < 9; i++) t[i] /= t[8];
    return "matrix3d(" + [t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, t[2], t[5], 0, 1].join(",") + ")";
  }
  function colocarPantalla() {
    if (!tv || !pantalla) return;
    const W = tv.clientWidth, H = tv.clientHeight;
    if (!W || !H) return;
    pantalla.style.transform = perspectiva(PANT_W, PANT_H, VIDRIO.map((q) => [q[0] * W, q[1] * H]));
    pantalla.classList.add("lista");
  }

  // Estática de cambio de canal: ruido gris en un lienzo chico, estirado.
  let ruidoHasta = 0, ruidoCuadro = 0;
  function estatica(ms) {
    if (!lienzo || !pantalla || quieto) return;
    const g = lienzo.getContext("2d"); if (!g) return;
    const img = g.createImageData(lienzo.width, lienzo.height), d = img.data;
    ruidoHasta = performance.now() + ms;
    pantalla.classList.add("cambiando");
    cancelAnimationFrame(ruidoCuadro);
    (function cuadro() {
      for (let i = 0; i < d.length; i += 4) { const v = (Math.random() * 230) | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      g.putImageData(img, 0, 0);
      if (performance.now() < ruidoHasta) ruidoCuadro = requestAnimationFrame(cuadro);
      else pantalla.classList.remove("cambiando");
    })();
  }

  function arteDe(i, conFotos) {
    const fotos = capturas(i);
    if (conFotos && fotos.length) {
      const caja = document.createElement("div");
      caja.className = "vp-fotos";
      fotos.forEach((src, n) => {
        const im = document.createElement("img");
        im.src = src; im.alt = "Captura " + (n + 1) + " de " + textoDe(tarjetas[i].querySelector("h3"));
        im.loading = "lazy"; im.decoding = "async";
        caja.appendChild(im);
      });
      return caja;
    }
    if (!conFotos && fotos.length) {
      const im = document.createElement("img");
      im.src = fotos[0]; im.alt = ""; im.decoding = "async";
      return im;
    }
    const dibujo = tarjetas[i].querySelector(".project-image");
    return dibujo ? dibujo.cloneNode(true) : document.createElement("div");
  }

  function mostrarCanal(i, comoUsuario) {
    if (!tarjetas.length) return;
    i = (i + tarjetas.length) % tarjetas.length;
    const cambia = i !== canal;
    canal = i;
    if (canales) canales.querySelectorAll(".tv-canal").forEach((c, n) => c.classList.toggle("on", n === i));
    tarjetas.forEach((t, n) => t.classList.toggle("en-pantalla", n === i));
    if (osd) osd.textContent = "CH " + dos(i + 1);
    if (estado) estado.textContent = "CANAL " + dos(i + 1);
    if (cambia) estatica(comoUsuario ? 320 : 220);
    if (comoUsuario) ultimoToque = performance.now();
  }

  if (tv && pantalla && canales && tarjetas.length) {
    tarjetas.forEach((t, i) => {
      const c = document.createElement("div");
      c.className = "tv-canal";
      c.appendChild(arteDe(i, false));
      canales.appendChild(c);
    });
    mostrarCanal(0, false);
    colocarPantalla();
    if ("ResizeObserver" in window) new ResizeObserver(colocarPantalla).observe(tv);
    else addEventListener("resize", colocarPantalla);
    const imgTv = tv.querySelector(".tv-cuerpo");
    if (imgTv && !imgTv.complete) imgTv.addEventListener("load", colocarPantalla);

    const cambiar = (paso) => { Sonido.play("canal"); mostrarCanal(canal + paso, true); };
    const ant = document.getElementById("tvAnterior"), sig = document.getElementById("tvSiguiente");
    [ant, sig].forEach((b) => b && b.setAttribute("data-sonido-propio", ""));
    if (ant) ant.addEventListener("click", () => cambiar(-1));
    if (sig) sig.addEventListener("click", () => cambiar(1));
    const abrirTv = document.getElementById("tvAbrir");
    if (abrirTv) { abrirTv.setAttribute("data-sonido-propio", ""); abrirTv.addEventListener("click", () => abrirVentana(canal)); }
    pantalla.addEventListener("click", () => abrirVentana(canal));

    // Pasar el ratón o el foco por una tarjeta la pone en el monitor; tocarla abre su ventana.
    tarjetas.forEach((t, i) => {
      const boton = t.querySelector(".project-abrir");
      if (boton) {
        boton.setAttribute("data-sonido-propio", "");
        boton.setAttribute("aria-label", "Abrir " + textoDe(t.querySelector("h3")));
      }
      t.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") mostrarCanal(i, true); });
      t.addEventListener("focusin", () => mostrarCanal(i, true));
      t.addEventListener("click", () => abrirVentana(i));
    });

    // Cambia de canal solo cada 4.5 s mientras se ve y nadie lo está usando.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((e) => { tvVisible = e[0].isIntersecting; }, { threshold: 0.35 }).observe(tv);
    }
    if (!quieto) {
      setInterval(() => {
        if (tvVisible && !document.hidden && !(ventana && ventana.open) && performance.now() - ultimoToque > 9000) mostrarCanal(canal + 1, false);
      }, 4500);
    }
  }

  // ===== Ventana de proyecto =====
  const ventana = document.getElementById("ventanaProyecto");
  let actual = 0, cerrandoReloj = 0;
  const V = (id) => document.getElementById(id);

  function llenarVentana(i) {
    const t = tarjetas[i]; if (!t) return;
    const x = extra(i);
    actual = i;
    V("vpArchivo").textContent = "PROYECTO_" + String(i + 1).padStart(3, "0") + ".exe";
    V("vpMeta").textContent = textoDe(t.querySelector(".project-meta"));
    V("vpTitulo").textContent = textoDe(t.querySelector("h3"));
    V("vpTexto").textContent = textoDe(t.querySelector(".project-content > p"));
    const detalle = V("vpDetalle");
    const parrafos = (Array.isArray(x.detalle) ? x.detalle : [x.detalle]).filter(Boolean);
    detalle.replaceChildren(...parrafos.map((txt) => { const p = document.createElement("p"); p.textContent = txt; return p; }));
    detalle.hidden = !parrafos.length;
    V("vpTags").replaceChildren(...Array.from(t.querySelectorAll(".project-tags span")).map((s) => { const e = document.createElement("span"); e.textContent = s.textContent; return e; }));
    const enlaceBueno = (u) => (/^https?:\/\//.test(u || "") ? u : "");
    const demo = enlaceBueno(x.demo), repo = enlaceBueno(x.repo);
    V("vpDemo").hidden = !demo; if (demo) V("vpDemo").href = demo;
    V("vpRepo").hidden = !repo; if (repo) V("vpRepo").href = repo;
    V("vpEnlaces").hidden = !demo && !repo;
    V("vpTipo").textContent = textoDe(t.querySelector(".project-tipo"));
    const arte = V("vpArte");
    arte.replaceChildren(arteDe(i, true));
    if (!quieto) { arte.classList.remove("cambiando"); void arte.offsetWidth; arte.classList.add("cambiando"); }
    V("vpCuenta").textContent = (i + 1) + " / " + tarjetas.length;
  }

  function abrirVentana(i) {
    if (!ventana || !tarjetas[i]) return;
    llenarVentana(i);
    mostrarCanal(i, true);
    if (ventana.open) return;
    clearTimeout(cerrandoReloj);
    ventana.classList.remove("cerrando");
    document.documentElement.classList.add("con-ventana");
    if (typeof ventana.showModal === "function") ventana.showModal(); else ventana.setAttribute("open", "");
    Sonido.play("abre");
  }
  function cerrarVentana() {
    if (!ventana || !ventana.open || ventana.classList.contains("cerrando")) return;
    Sonido.play("cierra");
    const fin = () => {
      ventana.classList.remove("cerrando");
      if (typeof ventana.close === "function") ventana.close(); else ventana.removeAttribute("open");
      document.documentElement.classList.remove("con-ventana");
      const boton = tarjetas[actual] && tarjetas[actual].querySelector(".project-abrir");
      if (boton && document.activeElement === document.body) boton.focus({ preventScroll: true });
    };
    if (quieto) return fin();
    ventana.classList.add("cerrando");
    cerrandoReloj = setTimeout(fin, 160);
  }
  if (ventana) {
    ventana.querySelectorAll("button").forEach((b) => b.setAttribute("data-sonido-propio", ""));
    V("vpCerrar").addEventListener("click", cerrarVentana);
    const pasar = (paso) => { Sonido.play("canal"); llenarVentana((actual + paso + tarjetas.length) % tarjetas.length); mostrarCanal(actual, true); };
    V("vpAnterior").addEventListener("click", () => pasar(-1));
    V("vpSiguiente").addEventListener("click", () => pasar(1));
    ventana.addEventListener("cancel", (e) => { e.preventDefault(); cerrarVentana(); });
    // Tocar fuera de la ventana (el fondo) la cierra.
    ventana.addEventListener("click", (e) => { if (e.target === ventana) cerrarVentana(); });
    ventana.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); pasar(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); pasar(1); }
    });
    ventana.addEventListener("close", () => document.documentElement.classList.remove("con-ventana"));
  }

  // ===== Hora (barra de tareas y protector) =====
  function hora() {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  const reloj = document.getElementById("btReloj");
  if (reloj) {
    reloj.textContent = hora();
    setInterval(() => { reloj.textContent = hora(); }, 15000);
  }

  // ===== Barra de tareas del celular =====
  const btInicio = document.getElementById("btInicio");
  const menuInicio = document.getElementById("menuInicio");
  function abrirMenuInicio(abrir) {
    if (!btInicio || !menuInicio) return;
    if (abrir === !menuInicio.hidden) return;
    menuInicio.hidden = !abrir;
    btInicio.setAttribute("aria-expanded", String(abrir));
    btInicio.classList.toggle("activo", abrir);
    if (abrir) {
      Sonido.play("abre");
      const primero = menuInicio.querySelector("a, button");
      if (primero) primero.focus({ preventScroll: true });
    }
  }
  if (btInicio && menuInicio) {
    btInicio.setAttribute("data-sonido-propio", "");
    btInicio.addEventListener("click", () => abrirMenuInicio(menuInicio.hidden));
    menuInicio.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => abrirMenuInicio(false)));
    document.addEventListener("pointerdown", (e) => {
      if (!menuInicio.hidden && !menuInicio.contains(e.target) && !btInicio.contains(e.target)) abrirMenuInicio(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menuInicio.hidden) { abrirMenuInicio(false); btInicio.focus(); }
    });
    matchMedia("(min-width: 651px)").addEventListener("change", (e) => { if (e.matches) abrirMenuInicio(false); });
  }

  // La ventana del medio dice en qué sección vas.
  const btVentana = document.getElementById("btVentana");
  const btVentanaTexto = document.getElementById("btVentanaTexto");
  const SECCIONES = { "inicio": "PORTADA", "sobre-mi": "SOBRE_MI", "servicios": "SERVICIOS", "proyectos": "PROYECTOS", "habilidades": "HERRAMIENTAS", "proceso": "PROCESO", "contacto": "CONTACTO" };
  if (btVentana && btVentanaTexto && "IntersectionObserver" in window) {
    const vigia = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        btVentana.href = "#" + id;
        btVentanaTexto.textContent = SECCIONES[id] + ".exe";
        btVentana.setAttribute("aria-label", "Ir al principio de " + SECCIONES[id].replace("_", " ").toLowerCase());
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(SECCIONES).forEach((id) => { const s = document.getElementById(id); if (s) vigia.observe(s); });
  }

  // ===== Protector de pantalla: viaje entre estrellas =====
  // En PC sale solo tras 1 min sin mover nada. En celular, desde Inicio > Protector de pantalla.
  // Para verlo antes: abre index.html?protector=5 (sale a los 5 segundos).
  const esPC = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const ESPERA = (Number(new URLSearchParams(location.search).get("protector")) || 60) * 1000;
  let ultimaAccion = performance.now();
  let protector = null;
  ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((ev) =>
    addEventListener(ev, () => { ultimaAccion = performance.now(); }, { passive: true, capture: true }));

  function abrirProtector() {
    if (protector) return;
    abrirMenuInicio(false);
    const capa = document.createElement("div");
    capa.className = "protector";
    capa.setAttribute("aria-hidden", "true");
    capa.innerHTML =
      "<canvas></canvas>" +
      '<div class="protector-logo"><span class="logo-icon">M</span><span><b>MM.exe</b><small>DESARROLLADOR × CREADOR DIGITAL</small></span></div>' +
      '<div class="protector-reloj"></div>' +
      '<p class="protector-pista">' + (esPC ? "Mueve el ratón o pulsa una tecla para volver" : "Toca la pantalla para volver") + "</p>";
    document.body.appendChild(capa);
    protector = capa;
    const lienzoP = capa.querySelector("canvas"), g = lienzoP.getContext("2d");
    const logo = capa.querySelector(".protector-logo"), horaP = capa.querySelector(".protector-reloj");
    horaP.textContent = hora();
    let W = 0, H = 0, lw = 0, lh = 0;
    const fondoP = colorDe("sombra") || "#06050a", estela = conAlfa(fondoP, .42);
    const tintas = ["pink", "cyan", "lime", "cream"].map(colorDe);
    function medir() {
      lw = logo.offsetWidth; lh = logo.offsetHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      lienzoP.width = Math.round(W * dpr); lienzoP.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = fondoP; g.fillRect(0, 0, W, H);
    }
    medir();
    addEventListener("resize", medir);

    // Estrellas cuadradas, casi todas crema y unas pocas de los tres acentos de la paleta.
    function tinta() {
      const r = Math.random();
      return r < 0.08 ? tintas[0] : r < 0.14 ? tintas[1] : r < 0.18 ? tintas[2] : tintas[3];
    }
    function nueva(lejos) { return { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: lejos ? 1 : 0.15 + Math.random() * 0.85, c: tinta() }; }
    const estrellas = Array.from({ length: Math.round(Math.min(560, (W * H) / 1400)) }, () => nueva(false));
    let lx = Math.random() * Math.max(1, W - 320), ly = Math.random() * Math.max(1, H - 120), vx = 46, vy = 34;

    function dibujar(dt) {
      g.fillStyle = estela;
      g.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, abre = Math.max(W, H) * 0.55;
      for (const s of estrellas) {
        s.z -= dt * 0.22;
        const px = cx + (s.x / s.z) * abre, py = cy + (s.y / s.z) * abre;
        if (s.z <= 0.02 || px < -10 || px > W + 10 || py < -10 || py > H + 10) { Object.assign(s, nueva(true)); continue; }
        const cerca = 1 - s.z, lado = 1 + cerca * 3.4;
        g.globalAlpha = Math.min(1, 0.35 + cerca * 1.2);
        g.fillStyle = s.c;
        g.fillRect(px - lado / 2, py - lado / 2, lado, lado);
      }
      g.globalAlpha = 1;
      // El letrero rebota despacio por la pantalla.
      const m = 12;
      lx += vx * dt; ly += vy * dt;
      if (lx < m) { lx = m; vx = Math.abs(vx); } else if (lx > W - lw - m) { lx = Math.max(m, W - lw - m); vx = -Math.abs(vx); }
      if (ly < m + 50) { ly = m + 50; vy = Math.abs(vy); } else if (ly > H - lh - 50) { ly = Math.max(m + 50, H - lh - 50); vy = -Math.abs(vy); }
      logo.style.transform = "translate(" + Math.round(lx) + "px, " + Math.round(ly) + "px)";
    }
    let cuadro = 0, antes = performance.now(), segundo = 0;
    function bucle(ahora) {
      const dt = Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      dibujar(dt);
      segundo += dt;
      if (segundo > 1) { segundo = 0; horaP.textContent = hora(); }
      cuadro = requestAnimationFrame(bucle);
    }
    if (quieto) {
      // Sin movimiento: un solo cuadro de estrellas y el letrero al centro.
      for (let i = 0; i < 12; i++) dibujar(0.05);
      lx = (W - lw) / 2; ly = (H - lh) / 2;
      logo.style.transform = "translate(" + Math.round(lx) + "px, " + Math.round(ly) + "px)";
    } else {
      cuadro = requestAnimationFrame(bucle);
    }
    requestAnimationFrame(() => capa.classList.add("ve"));

    // Cualquier movimiento lo quita (el primer medio segundo no cuenta, por si el ratón tiembla).
    const desde = performance.now() + 500;
    let x0 = null, y0 = null;
    function salir(e) {
      if (performance.now() < desde) return;
      if (e.type === "pointermove") {
        if (e.pointerType !== "mouse") return;
        if (x0 === null) { x0 = e.clientX; y0 = e.clientY; return; }
        if (Math.hypot(e.clientX - x0, e.clientY - y0) < 8) return;
      }
      if (e.type === "keydown") e.preventDefault();
      cerrar();
    }
    const EVENTOS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"];
    EVENTOS.forEach((ev) => addEventListener(ev, salir, true));
    function cerrar() {
      EVENTOS.forEach((ev) => removeEventListener(ev, salir, true));
      removeEventListener("resize", medir);
      ultimaAccion = performance.now();
      capa.classList.add("fuera");
      setTimeout(() => { cancelAnimationFrame(cuadro); capa.remove(); if (protector === capa) protector = null; }, 380);
    }
  }
  const botonProtector = document.getElementById("miProtector");
  if (botonProtector) botonProtector.addEventListener("click", (e) => { e.stopPropagation(); abrirProtector(); });
  if (esPC && !quieto) {
    setInterval(() => {
      if (protector || document.hidden || document.querySelector(".intro") || (ventana && ventana.open)) return;
      if (performance.now() - ultimaAccion > ESPERA) abrirProtector();
    }, 2000);
  }

  // ===== Intro: una ventana que arranca, una vez por visita =====
  const CLAVE = "mmexe-intro-vista";
  function yaVista() {
    try { return sessionStorage.getItem(CLAVE) === "1"; } catch (e) { return false; }
  }
  function marcarVista() {
    try { sessionStorage.setItem(CLAVE, "1"); } catch (e) { /* sin almacenamiento: no pasa nada */ }
  }
  function intro() {
    if (quieto || yaVista()) return;
    marcarVista();
    const capa = document.createElement("div");
    capa.className = "intro";
    capa.setAttribute("role", "dialog");
    capa.setAttribute("aria-label", "Bienvenida");
    const bloques = Array.from({ length: 16 }, () => "<i></i>").join("");
    capa.innerHTML =
      '<div class="intro-ventana">' +
        '<div class="window-title"><span aria-hidden="true">● ● ●</span><b>MM.exe — INICIANDO</b><span aria-hidden="true">_ □ ×</span></div>' +
        '<div class="intro-cuerpo">' +
          '<p class="tiny-label">CARGANDO PORTAFOLIO</p>' +
          '<p class="intro-hola">Bienvenido<span>.</span></p>' +
          '<div class="intro-barra" aria-hidden="true">' + bloques + "</div>" +
          '<div class="intro-pie"><span class="intro-paso">Abriendo ventanas…</span><output>0%</output></div>' +
        "</div>" +
      "</div>" +
      '<button class="intro-saltar" type="button">Saltar intro ›</button>';
    document.body.appendChild(capa);
    document.documentElement.style.overflow = "hidden";

    const celdas = capa.querySelectorAll(".intro-barra i");
    const salida = capa.querySelector("output");
    const paso = capa.querySelector(".intro-paso");
    const PASOS = ["Abriendo ventanas…", "Cargando proyectos…", "Calentando el CD…", "Listo."];
    // la barra avanza por tiempo real (1.7 s), aunque el teléfono vaya lento
    const DURA = 1700;
    const inicio = performance.now();
    let terminado = false;
    const reloj = setInterval(() => {
      const t = Math.min(1, (performance.now() - inicio) / DURA);
      const n = Math.round(t * celdas.length);
      celdas.forEach((c, i) => c.classList.toggle("on", i < n));
      salida.textContent = Math.round(t * 100) + "%";
      paso.textContent = PASOS[Math.min(PASOS.length - 1, Math.floor(t * (PASOS.length - 1) + 0.001))];
      if (t >= 1) { clearInterval(reloj); setTimeout(cerrar, 380); }
    }, 60);

    function cerrar() {
      if (terminado) return;
      terminado = true;
      clearInterval(reloj);
      capa.classList.add("fuera");
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", porTecla);
      setTimeout(() => capa.remove(), 480);
    }
    function porTecla() { cerrar(); }
    capa.addEventListener("click", cerrar);
    document.addEventListener("keydown", porTecla);
    capa.querySelector(".intro-saltar").focus({ preventScroll: true });
  }
  intro();

  // ===== Paletas para comparar (temporal) =====
  // Guarda la elegida en este navegador. También sirve index.html?paleta=a|b|c|d.
  // Cuando elijas una: copia su bloque html[data-paleta="x"] a :root en css/styles.css y borra esto y el bloque .paletas del HTML.
  (function paletas() {
    const caja = document.getElementById("paletas");
    if (!caja) return;
    const raiz = document.documentElement;
    const botones = caja.querySelectorAll("[data-paleta]");
    const abrir = document.getElementById("paletasAbrir");
    const NOMBRE = { actual: "Actual", a: "Sobria", b: "Ámbar de terminal", c: "Fósforo verde", d: "Azul marino" };
    const meta = document.querySelector('meta[name="theme-color"]');
    function pintar() {
      const actual = raiz.getAttribute("data-paleta") || "actual";
      botones.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.paleta === actual)));
      if (meta) meta.setAttribute("content", colorDe("bg") || "#17151d");
    }
    function poner(k, avisando) {
      if (k === "actual") raiz.removeAttribute("data-paleta"); else raiz.setAttribute("data-paleta", k);
      try { localStorage.setItem("mmexe-paleta", k); } catch (e) { /* sin almacenamiento: dura esta visita */ }
      pintar();
      if (avisando) avisar("Paleta: " + NOMBRE[k]);
    }
    function plegar(cerrar) {
      caja.classList.toggle("cerrado", cerrar);
      raiz.classList.add("con-paletas");
      abrir.setAttribute("aria-expanded", String(!cerrar));
      abrir.setAttribute("aria-label", cerrar ? "Mostrar paletas" : "Ocultar paletas");
      try { localStorage.setItem("mmexe-paletas-cerrado", cerrar ? "1" : "0"); } catch (e) { /* nada */ }
    }
    botones.forEach((b) => b.addEventListener("click", () => poner(b.dataset.paleta, true)));
    abrir.addEventListener("click", () => plegar(!caja.classList.contains("cerrado")));
    let cerrado = false;
    try { cerrado = localStorage.getItem("mmexe-paletas-cerrado") === "1"; } catch (e) { /* nada */ }
    plegar(cerrado);
    pintar();
  })();
})();
