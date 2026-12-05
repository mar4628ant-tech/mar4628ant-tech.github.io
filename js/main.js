/* MM.: datos de contacto y proyectos, barra, menú de pausa, consola Dev/Creator, proyectos,
   escenas de stream, campo de puntos del inicio e intro. Sin librerías. */
(() => {
  "use strict";
  const raiz = document.documentElement;
  raiz.classList.add("js");
  // Menos movimiento: lo pide el sistema, salvo que la persona elija otra cosa con el botón Animaciones
  const pideQuieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let eleccionMov = null;
  try { eleccionMov = localStorage.getItem("mm-movimiento"); } catch (e) { /* sin almacenamiento */ }
  const quieto = eleccionMov === "1" ? false : eleccionMov === "0" ? true : pideQuieto;
  raiz.classList.toggle("quieto", quieto);
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => Array.from(d.querySelectorAll(s));

  // ===== Tus datos: llénalos antes de publicar =====
  // Lo que quede vacío se ve como "pendiente" y avisa que todavía no está disponible.
  // LinkedIn, YouTube, TikTok y Twitch no: vacíos no se muestran; con enlace aparecen (los canales, en Creator y en Contacto).
  const CONTACTO = {
    whatsapp: "56 4316 7460",  // 10 dígitos, sin +52 (los espacios solo son para leerlo)
    correo: "mar4628ant@gmail.com",
    github: "https://github.com/mar4628ant-tech",
    linkedin: "",  // "https://www.linkedin.com/in/usuario"
    youtube: "",   // "https://www.youtube.com/@canal"
    tiktok: "",    // "https://www.tiktok.com/@usuario"
    twitch: ""     // "https://www.twitch.tv/usuario"
  };

  // ===== Tus proyectos =====
  // captura: imagen en img/ (reemplaza el dibujo). demo y repo: enlaces completos. Lo vacío no se muestra.
  const PROYECTOS = {
    zorya:     { captura: "", demo: "", repo: "" },  // Zorya, asistente de voz (ya tiene foto)
    oficina:   { captura: "", demo: "", repo: "" },  // Oficina viva, estilo Sims (ya tiene foto)
    tostadero: { captura: "", demo: "ejemplos/tostadero/index.html", repo: "" },  // ya tiene foto
    monitor:   { captura: "", demo: "", repo: "" },  // Monitor MM-14 (ya tiene foto)
    obs:       { captura: "", demo: "", repo: "" },  // Control de OBS (C#)
    rfid:      { captura: "", demo: "", repo: "" },  // Control de acceso RFID (ESP32)
    movil:     { captura: "", demo: "", repo: "" },  // Experiencia móvil (Flutter)
    crud:      { captura: "", demo: "", repo: "" }   // Sistema de gestión CRUD (Laravel)
  };

  // ===== Sonido: efectos hechos con WebAudio, apagados hasta que la persona los encienda =====
  const Sonido = (() => {
    let ctx = null, salida = null, ruidoBuf = null, activo = false;
    try { activo = localStorage.getItem("mm-sonido") === "1"; } catch (e) { /* sin almacenamiento */ }
    function contexto() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC(); } catch (e) { return null; }
        salida = ctx.createGain(); salida.gain.value = 0.55;
        const comp = ctx.createDynamicsCompressor();
        salida.connect(comp); comp.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    function tono(f, dur, o = {}) {
      const t = ctx.currentTime + (o.en || 0), osc = ctx.createOscillator(), env = ctx.createGain();
      osc.type = o.tipo || "sine";
      osc.frequency.setValueAtTime(f, t);
      if (o.a) osc.frequency.exponentialRampToValueAtTime(o.a, t + dur);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(o.vol || 0.1, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(env); env.connect(salida);
      osc.start(t); osc.stop(t + dur + 0.03);
    }
    function ruido(dur, o = {}) {
      if (!ruidoBuf) {
        ruidoBuf = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.6), ctx.sampleRate);
        const d = ruidoBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const t = ctx.currentTime + (o.en || 0), src = ctx.createBufferSource(), fil = ctx.createBiquadFilter(), env = ctx.createGain();
      src.buffer = ruidoBuf; fil.type = "bandpass"; fil.Q.value = 1.2;
      fil.frequency.setValueAtTime(o.de || 400, t); fil.frequency.exponentialRampToValueAtTime(o.a || 3000, t + dur);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(o.vol || 0.1, t + dur * 0.4);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(fil); fil.connect(env); env.connect(salida);
      src.start(t); src.stop(t + dur + 0.03);
    }
    const EFECTOS = {
      paso: () => tono(2200, 0.025, { tipo: "square", vol: 0.016 }),
      clic: () => tono(700, 0.07, { tipo: "triangle", vol: 0.09, a: 480 }),
      elegir: () => { tono(587, 0.06, { tipo: "triangle", vol: 0.08 }); tono(880, 0.09, { tipo: "triangle", vol: 0.07, en: 0.055 }); },
      escena: () => { ruido(0.32, { de: 300, a: 4000, vol: 0.1 }); tono(110, 0.28, { vol: 0.18, a: 50, en: 0.22 }); },
      abrir: () => [392, 523, 659].forEach((f, i) => tono(f, 0.1, { tipo: "triangle", vol: 0.07, en: i * 0.05 })),
      cerrar: () => [659, 523, 392].forEach((f, i) => tono(f, 0.09, { tipo: "triangle", vol: 0.06, en: i * 0.045 })),
      ok: () => { tono(988, 0.08, { vol: 0.1 }); tono(1480, 0.16, { vol: 0.09, en: 0.07 }); },
      aviso: () => tono(392, 0.2, { tipo: "triangle", vol: 0.09, a: 262 }),
      encender: () => [262, 392, 523, 784].forEach((f, i) => tono(f, 0.12, { tipo: "square", vol: 0.035, en: i * 0.06 }))
    };
    return {
      get activo() { return activo; },
      poner(v) {
        activo = v;
        try { localStorage.setItem("mm-sonido", v ? "1" : "0"); } catch (e) { /* sin almacenamiento */ }
        if (v && contexto()) EFECTOS.encender();
      },
      play(n) {
        if (!activo || !EFECTOS[n]) return;
        if (n === "paso" && (!ctx || ctx.state !== "running")) return; // pasar el cursor no despierta el audio
        if (!contexto()) return;
        try { EFECTOS[n](); } catch (e) { /* audio no disponible */ }
      }
    };
  })();

  // ===== Aviso pequeño =====
  const aviso = $("#aviso");
  let avisoT;
  function avisar(texto, sonido = "aviso", ms = 2600) {
    if (sonido) Sonido.play(sonido);
    if (!aviso) return;
    aviso.textContent = texto;
    aviso.classList.add("ver");
    clearTimeout(avisoT);
    avisoT = setTimeout(() => aviso.classList.remove("ver"), ms);
  }

  // ===== Contacto y redes =====
  const NOMBRES = { whatsapp: "WhatsApp", correo: "El correo", github: "GitHub", linkedin: "LinkedIn", youtube: "YouTube", tiktok: "TikTok", twitch: "Twitch" };
  function enlace(tipo, valor) {
    if (!valor) return "";
    if (tipo === "whatsapp") {
      const d = valor.replace(/\D/g, "");
      return d ? "https://wa.me/" + (d.length === 10 ? "52" + d : d) : "";
    }
    if (tipo === "correo") return "mailto:" + valor + "?subject=" + encodeURIComponent("Proyecto nuevo");
    return /^https?:\/\//.test(valor) ? valor : "";
  }
  // LinkedIn y canales de creador: vienen escondidos en el HTML y solo salen si tienen enlace.
  const SOLO_CON_ENLACE = ["linkedin", "youtube", "tiktok", "twitch"];
  $$("[data-contacto], [data-red]").forEach((a) => {
    const tipo = a.dataset.contacto || a.dataset.red;
    const url = enlace(tipo, (CONTACTO[tipo] || "").trim());
    if (url) {
      a.href = url;
      if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
      const p = a.querySelector(".pend");
      if (p) p.remove();
      for (let n = a; n && !n.classList.contains("seccion"); n = n.parentElement) n.hidden = false;
    } else if (SOLO_CON_ENLACE.includes(tipo)) {
      // Sin enlace: se queda escondido.
    } else {
      a.classList.add("vacio");
      a.addEventListener("click", (e) => { e.preventDefault(); avisar(NOMBRES[tipo] + " todavía no está disponible."); });
    }
  });
  $$("[data-dato]").forEach((s) => {
    const v = (CONTACTO[s.dataset.dato] || "").trim();
    const dd = s.closest("dd");
    if (v) s.textContent = v;
    else { dd.classList.add("vacio"); const b = dd.querySelector(".copiar"); if (b) b.hidden = true; }
  });
  $$("[data-copiar]").forEach((b) => {
    b.addEventListener("click", () => {
      const s = b.parentElement.querySelector("[data-dato]");
      const texto = s.textContent.trim();
      const listo = () => avisar("Copiado: " + texto, "ok");
      const aMano = () => {
        const r = document.createRange(); r.selectNodeContents(s);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        avisar("Selecciona y copia: " + texto);
      };
      try { navigator.clipboard.writeText(texto).then(listo, aMano); } catch (e) { aMano(); }
    });
  });

  // ===== Barra: progreso de lectura y sección actual =====
  const xp = $("#xp");
  let pendiente = false;
  function progreso() {
    pendiente = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (xp) xp.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
  }
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(progreso); } }, { passive: true });
  addEventListener("resize", progreso);
  progreso();

  const enlacesNav = $$(".enlaces a");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        enlacesNav.forEach((a) => a.classList.toggle("actual", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach((s) => io.observe(s));
  }

  // ===== Menú de pausa (celular) =====
  const pausa = $("#pausa"), menuBtn = $("#menuBtn");
  function abrirPausa(abrir) {
    if (!pausa) return;
    Sonido.play(abrir ? "abrir" : "cerrar");
    pausa.hidden = !abrir;
    raiz.classList.toggle("con-pausa", abrir);
    menuBtn.setAttribute("aria-expanded", String(abrir));
    if (abrir) { const p = $(".pausa-lista a", pausa); if (p) p.focus(); }
    else menuBtn.focus({ preventScroll: true });
  }
  if (menuBtn) menuBtn.addEventListener("click", () => abrirPausa(true));
  if (pausa) {
    $("#pausaCerrar").addEventListener("click", () => abrirPausa(false));
    $$(".pausa-lista a", pausa).forEach((a) => a.addEventListener("click", () => { pausa.hidden = true; raiz.classList.remove("con-pausa"); menuBtn.setAttribute("aria-expanded", "false"); }));
    pausa.addEventListener("click", (e) => { if (e.target === pausa) abrirPausa(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pausa.hidden) abrirPausa(false); });
    matchMedia("(min-width: 861px)").addEventListener("change", (m) => { if (m.matches && !pausa.hidden) abrirPausa(false); });
  }

  // ===== Visor de las webs de ejemplo =====
  // Los enlaces a ejemplos/ se abren encima, en un marco, sin salir del portafolio: dentro de otra página
  // (como una vista previa) abrir "en otra pestaña" a veces reemplaza todo y no deja volver.
  // Ctrl/Cmd + clic o el botón del medio siguen abriendo el ejemplo aparte.
  const visor = $("#previa");
  if (visor) {
    const marco = $("#previaMarco"), titulo = $("#previaTitulo"), cerrarBtn = $("#previaCerrar"), modos = $$(".previa-modos button", visor);
    // PC o Celular: el ejemplo se ve a todo lo ancho o a 390 px, como en un teléfono (se queda elegido al abrir otro)
    function ponerModo(m) {
      marco.classList.toggle("celular", m === "celular");
      modos.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === m)));
    }
    modos.forEach((b) => b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      ponerModo(b.dataset.modo); Sonido.play("clic");
    }));
    let origen = null, conPaso = false, saltarPop = false, relojPop = 0;
    function abrirVisor(href, desde) {
      const carpeta = (/ejemplos\/([^/]+)\//.exec(href) || [])[1] || "ejemplo";
      titulo.textContent = carpeta + ".ejemplo";
      const f = document.createElement("iframe");   // uno nuevo cada vez: no deja pasos de más en el historial
      f.title = "Web de ejemplo: " + carpeta;
      f.src = href;
      f.addEventListener("load", () => {   // Esc también cierra con el foco dentro del ejemplo
        try { f.contentWindow.addEventListener("keydown", (e) => { if (e.key === "Escape") volver(); }); } catch (e) { /* otro origen */ }
      });
      marco.appendChild(f);
      origen = desde;
      visor.hidden = false;
      raiz.classList.add("con-pausa");
      Array.from(document.body.children).forEach((el) => { if (el !== visor) el.inert = true; });
      conPaso = false;   // si aún no termina el "atrás" del cierre anterior, este no deja paso
      if (!saltarPop) try { history.pushState({ visor: true }, ""); conPaso = true; } catch (e) { /* sin historial */ }
      Sonido.play("abrir");
      cerrarBtn.focus();
    }
    function cerrarVisor() {
      if (visor.hidden) return;
      visor.hidden = true;
      const f = $("iframe", marco); if (f) f.remove();   // detiene lo que corra dentro del ejemplo
      raiz.classList.remove("con-pausa");
      Array.from(document.body.children).forEach((el) => { el.inert = false; });
      Sonido.play("cerrar");
      if (origen) origen.focus({ preventScroll: true });
      origen = null;
    }
    // "Atrás" del celular cierra el visor en vez de salir de la página. Al cerrar con el botón o Esc se cierra
    // al momento y luego se quita el paso que se añadió al historial (ese "atrás" ya no cierra nada).
    function volver() {
      const quitarPaso = conPaso && history.state && history.state.visor;
      conPaso = false;
      cerrarVisor();
      if (quitarPaso) {
        saltarPop = true; clearTimeout(relojPop);
        relojPop = setTimeout(() => { saltarPop = false; }, 1500);   // por si el historial no responde
        history.back();
      }
    }
    addEventListener("popstate", () => {
      if (saltarPop) { saltarPop = false; clearTimeout(relojPop); return; }
      conPaso = false; cerrarVisor();
    });
    cerrarBtn.addEventListener("click", volver);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !visor.hidden) volver(); });
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="ejemplos/"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (a.dataset.modo) ponerModo(a.dataset.modo);   // laptop o "Abrir ejemplo": PC; teléfono o "Ver en celular": celular
      abrirVisor(a.getAttribute("href"), a);
    });
  }

  // ===== Hora en el HUD =====
  const hudHora = $("#hudHora");
  function hora() {
    const d = new Date();
    if (hudHora) hudHora.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  hora(); setInterval(hora, 15000);
  const anio = $("#anio");
  if (anio) anio.textContent = new Date().getFullYear();

  // ===== Pestañas (consola y proyectos) =====
  function pestanas(lista, alCambiar, vertical) {
    const tabs = $$('[role="tab"]', lista);
    function elegir(tab, foco) {
      tabs.forEach((t) => {
        const si = t === tab;
        t.setAttribute("aria-selected", String(si));
        t.tabIndex = si ? 0 : -1;
      });
      if (foco) tab.focus();
      alCambiar(tab, tabs.indexOf(tab));
    }
    tabs.forEach((t) => {
      t.addEventListener("click", () => elegir(t));
      t.addEventListener("keydown", (e) => {
        const atras = vertical ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft"];
        const adelante = vertical ? ["ArrowDown", "ArrowRight"] : ["ArrowRight"];
        let i = tabs.indexOf(t);
        if (atras.includes(e.key)) i = (i - 1 + tabs.length) % tabs.length;
        else if (adelante.includes(e.key)) i = (i + 1) % tabs.length;
        else if (e.key === "Home") i = 0;
        else if (e.key === "End") i = tabs.length - 1;
        else return;
        e.preventDefault();
        elegir(tabs[i], true);
      });
    });
  }

  // Consola Dev / IA / Creator
  const tc = $("#tc");
  let tcInicio = 0, tcReloj = null;
  function lineasDeNuevo() {
    if (quieto) return;
    $$(".codigo .l").forEach((l) => { l.style.animation = "none"; void l.offsetWidth; l.style.animation = ""; });
  }
  const consolaTabs = $(".consola-tabs");
  if (consolaTabs) {
    const totalModos = $$('[role="tab"]', consolaTabs).length;
    pestanas(consolaTabs, (tab, i) => {
      const id = tab.getAttribute("aria-controls");
      $$(".modo").forEach((m) => { m.hidden = m.id !== id; });
      $("#consolaInfo").textContent = "MODO " + (i + 1) + " / " + totalModos;
      clearInterval(tcReloj);
      if (id !== "modoCreator") lineasDeNuevo();
      else {
        tcInicio = performance.now();
        const pinta = () => {
          const s = Math.floor(((performance.now() - tcInicio) % 10000) / 10000 * 30);
          if (tc) tc.textContent = "00:" + String(s).padStart(2, "0") + " / 00:30";
        };
        pinta();
        if (!quieto) tcReloj = setInterval(pinta, 250);
      }
    }, false);
  }
  const onda = $("#onda");
  if (onda) {
    let html = "";
    for (let i = 0; i < 90; i++) {
      const h = 18 + Math.round(Math.abs(Math.sin(i * 0.55) * 0.6 + Math.sin(i * 0.17) * 0.4) * 72);
      html += '<i style="height:' + h + '%"></i>';
    }
    onda.innerHTML = html;
  }

  // Proyectos y webs de ejemplo: cada lista cambia solo los paneles de su bloque
  $$(".niveles").forEach((bloque) => {
    const lista = $(".niveles-lista", bloque);
    if (!lista) return;
    pestanas(lista, (tab) => {
      $$(".nivel", bloque).forEach((n) => n.classList.toggle("activo", n.id === tab.getAttribute("aria-controls")));
    }, true);
  });
  // Proyectos y webs de ejemplo en celular y tableta: el CSS los pone en un carrusel de lado; aquí, las flechas, los puntos y «1 de 8»
  $$(".niveles").forEach((bloque) => {
    const carril = $(".niveles-paneles", bloque), carrusel = $(".carrusel-control", bloque);
    if (!carril || !carrusel) return;
    const tarjetas = $$(".nivel", carril), num = $(".carrusel-num", carrusel), cifra = document.createElement("b");
    const puntos = tarjetas.map(() => document.createElement("i"));
    $(".carrusel-puntos", carrusel).replaceChildren(...puntos);
    num.replaceChildren(cifra, " de " + tarjetas.length);
    const [btnAntes, btnDespues] = $$(".carrusel-btn", carrusel);
    let pedido = 0;
    // Las que se ven al menos en un 60 % (en tableta caben dos)
    const visibles = () => {
      const c = carril.getBoundingClientRect();
      return tarjetas.map((t, i) => { const r = t.getBoundingClientRect(); return (Math.min(r.right, c.right) - Math.max(r.left, c.left)) / r.width >= 0.6 ? i : -1; }).filter((i) => i >= 0);
    };
    const marcar = () => {
      pedido = 0;
      if (getComputedStyle(carril).display !== "flex") return;   // en PC no hay carrusel
      const v = visibles(), primero = v.length ? v[0] : 0, ultimo = v.length ? v[v.length - 1] : primero;
      puntos.forEach((p, i) => p.classList.toggle("activo", v.includes(i)));
      cifra.textContent = primero === ultimo ? primero + 1 : primero + 1 + "–" + (ultimo + 1);
      const fin = carril.scrollWidth - carril.clientWidth;
      btnAntes.disabled = carril.scrollLeft <= 2;
      btnDespues.disabled = carril.scrollLeft >= fin - 2;
      // Si la flecha con el foco se apaga al llegar a la orilla, el foco pasa a la otra
      if (document.activeElement === btnDespues && btnDespues.disabled) btnAntes.focus();
      if (document.activeElement === btnAntes && btnAntes.disabled) btnDespues.focus();
    };
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(marcar); };
    carril.addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    [btnAntes, btnDespues].forEach((b) => b.addEventListener("click", () => {
      const v = visibles(), destino = Math.max(0, Math.min(tarjetas.length - 1, (v.length ? v[0] : 0) + Number(b.dataset.dir)));
      carril.scrollTo({ left: tarjetas[destino].offsetLeft - tarjetas[0].offsetLeft, behavior: document.documentElement.classList.contains("quieto") ? "auto" : "smooth" });
    }));
    marcar();
  });
  $$(".nivel[data-proyecto]").forEach((n) => {
    const datos = PROYECTOS[n.dataset.proyecto] || {};
    const nombre = $("h3", n).textContent;
    if (datos.captura) {
      const img = new Image();
      img.src = datos.captura; img.alt = "Captura de " + nombre; img.loading = "lazy";
      const arte = $(".nivel-arte", n); arte.textContent = ""; arte.appendChild(img);
    }
    const caja = $(".nv-enlaces", n);
    let alguno = false;
    ["demo", "repo"].forEach((k) => {
      const a = $('[data-enlace="' + k + '"]', caja);
      if (/^(https?:\/\/|ejemplos\/)/.test(datos[k] || "")) { a.href = datos[k]; a.target = "_blank"; a.rel = "noopener"; alguno = true; }
      else a.remove();
    });
    caja.hidden = !alguno;
  });


  // Inventario de herramientas
  const pieInv = $("#invPie");
  $$("#slots button").forEach((b) => {
    const mostrar = () => {
      $$("#slots button").forEach((x) => x.classList.toggle("elegido", x === b));
      const nombre = b.textContent.replace(b.querySelector(".slot-ico").textContent, "").trim();
      pieInv.textContent = "";
      const n = document.createElement("b"); n.textContent = nombre;
      pieInv.append(n, " · " + b.dataset.uso);
    };
    b.addEventListener("click", mostrar);
    b.addEventListener("mouseenter", mostrar);
    b.addEventListener("focus", mostrar);
  });

  // Escenas de stream
  const escenario = $("#escenario"), cortinilla = $(".cortinilla");
  $$(".escenas [data-escena]").forEach((b) => {
    b.addEventListener("click", () => {
      const nueva = b.dataset.escena;
      if (escenario.dataset.escena === nueva) return;
      $$(".escenas [data-escena]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (quieto) { escenario.dataset.escena = nueva; return; }
      cortinilla.classList.remove("pasa"); void cortinilla.offsetWidth; cortinilla.classList.add("pasa");
      setTimeout(() => { escenario.dataset.escena = nueva; }, 260);
    });
  });

  // ===== Campo de puntos del inicio =====
  // Cuadrícula de puntos: se encienden en morado cerca del cursor; una línea de escaneo baja cada 7 s
  // y algunos puntos parpadean en azul. Se detiene cuando el inicio no se ve.
  const campo = $("#campo"), hero = $(".hero");
  if (campo && campo.getContext && hero) {
    const g = campo.getContext("2d");
    const PASO = 26;
    let W = 0, H = 0, puntos = [], raton = { x: -999, y: -999 }, visible = true, ultimo = 0, cuadro = 0, ondas = [];
    function medir() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      campo.width = Math.round(W * dpr); campo.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      puntos = [];
      for (let y = PASO / 2; y < H; y += PASO) for (let x = PASO / 2; x < W; x += PASO) puntos.push({ x, y, ping: 0 });
      dibujar(performance.now());
    }
    function dibujar(t) {
      g.clearRect(0, 0, W, H);
      const ciclo = 7000, sy = quieto ? -999 : ((t % ciclo) / ciclo) * (H + 240) - 120;
      if (!quieto && puntos.length && Math.random() < 0.25) puntos[(Math.random() * puntos.length) | 0].ping = 1;
      ondas = ondas.filter((o) => t - o.t0 < 1500);
      for (const p of puntos) {
        const d = Math.hypot(p.x - raton.x, p.y - raton.y);
        const cerca = d < 160 ? 1 - d / 160 : 0;
        const scan = Math.max(0, 1 - Math.abs(p.y - sy) / 46);
        if (p.ping > 0) p.ping = Math.max(0, p.ping - 0.03);
        let onda = 0;
        for (const o of ondas) {   // anillo que crece desde donde se tocó
          const edad = (t - o.t0) / 1000, borde = Math.abs(Math.hypot(p.x - o.x, p.y - o.y) - edad * 420);
          if (borde < 24) onda = Math.max(onda, (1 - borde / 24) * (1 - edad / 1.5));
        }
        let color = "#edecf4", a = 0.13 + scan * 0.25, s = 1.4;
        if (p.ping > 0) { color = "#3ecbff"; a = Math.max(a, p.ping * 0.9); s = 1.4 + p.ping * 1.2; }
        if (onda > 0) { color = "#3ecbff"; a = Math.max(a, onda); s = Math.max(s, 1.4 + onda * 2.6); }
        if (cerca > 0) { color = "#a07aff"; a = Math.max(a, 0.15 + cerca * 0.85); s = 1.4 + cerca * 2.2; }
        g.globalAlpha = a; g.fillStyle = color;
        g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      g.globalAlpha = 1;
    }
    function bucle(t) {
      cuadro = 0;
      if (!visible || document.hidden) return;
      if (t - ultimo > 33) { ultimo = t; dibujar(t); }
      cuadro = requestAnimationFrame(bucle);
    }
    function arrancar() { if (!quieto && !cuadro) cuadro = requestAnimationFrame(bucle); }
    medir();
    if ("ResizeObserver" in window) new ResizeObserver(() => medir()).observe(hero); else addEventListener("resize", medir);
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect(); raton = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    hero.addEventListener("pointerleave", () => { raton = { x: -999, y: -999 }; });
    hero.addEventListener("click", (e) => {   // click y no pointerdown: en el celular, empezar a deslizar no cuenta
      if (quieto || e.target.closest("a, button, input, .consola, .hero-titulo")) return;
      const r = hero.getBoundingClientRect();
      ondas.push({ x: e.clientX - r.left, y: e.clientY - r.top, t0: performance.now() });
      if (ondas.length > 3) ondas.shift();
      Sonido.play("paso");
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) arrancar(); }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) arrancar(); });
    arrancar();
  }

  // ===== Botones de sonido y efectos al usar la página =====
  const sonidoBtn = $("#sonidoBtn"), pausaSonido = $("#pausaSonido");
  function pintarSonido() {
    const si = Sonido.activo;
    if (sonidoBtn) { sonidoBtn.setAttribute("aria-pressed", String(si)); sonidoBtn.title = "Sonido: " + (si ? "encendido" : "apagado"); }
    if (pausaSonido) { pausaSonido.setAttribute("aria-pressed", String(si)); $("b", pausaSonido).textContent = si ? "encendido" : "apagado"; }
  }
  [sonidoBtn, pausaSonido].forEach((b) => b && b.addEventListener("click", () => {
    Sonido.poner(!Sonido.activo);
    pintarSonido();
    avisar(Sonido.activo ? "Sonido encendido." : "Sonido apagado.", null);
  }));
  pintarSonido();

  // Botón Animaciones: guarda la elección y recarga (todo lo animado se arma al cargar)
  const movBtns = [$("#movBtn"), $("#pausaMov")].filter(Boolean);
  movBtns.forEach((b) => {
    b.setAttribute("aria-pressed", String(!quieto));
    if (b.id === "movBtn") b.title = "Animaciones: " + (quieto ? "reducidas" : "encendidas");
    else $("b", b).textContent = quieto ? "reducidas" : "encendidas";
    b.addEventListener("click", () => {
      const nuevo = quieto ? "1" : "0";
      try { localStorage.setItem("mm-movimiento", nuevo); sessionStorage.setItem("mm-mov-aviso", nuevo); }
      catch (e) { avisar("Este navegador no deja guardar la preferencia."); return; }
      location.reload();
    });
  });
  let avisoMov = null;
  try { avisoMov = sessionStorage.getItem("mm-mov-aviso"); sessionStorage.removeItem("mm-mov-aviso"); } catch (e) { /* sin almacenamiento */ }
  if (avisoMov) setTimeout(() => avisar(avisoMov === "1" ? "Animaciones encendidas." : "Animaciones reducidas.", null), 500);
  else if (pideQuieto && eleccionMov === null) {
    let dicho = false;
    try { dicho = sessionStorage.getItem("mm-mov-pista") === "1"; sessionStorage.setItem("mm-mov-pista", "1"); } catch (e) { /* sin almacenamiento */ }
    if (!dicho) setTimeout(() => avisar("Tu equipo pide menos movimiento, así que las animaciones están reducidas. Puedes encenderlas " +
      (matchMedia("(max-width: 860px)").matches ? "en el Menú." : "con el botón de la barra, junto al sonido."), null, 7000), 1500);
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest("a, button");
    if (!el || el.matches("#sonidoBtn, #pausaSonido, #movBtn, #pausaMov, #menuBtn, #pausaCerrar, [data-copiar], .vacio")) return;
    if (el.matches('[role="tab"], #slots button, .donde-opciones button')) Sonido.play("elegir");
    else if (el.matches(".escenas [data-escena]")) Sonido.play(escenario && el.dataset.escena !== escenario.dataset.escena ? "escena" : "clic");
    else Sonido.play("clic");
  });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let tPaso = 0, encima = null;
    const VIVOS = '.btn, .enlaces a, [role="tab"], #slots button, .escenas button, a.equipo-pc, a.equipo-cel, .canal, .redes a, .sonido-btn, .marca, .pausa-sonido, .flujo-chips button, .donde-opciones button, .previa-modos button';
    document.addEventListener("pointerover", (e) => {
      const el = e.target.closest(VIVOS);
      if (!el || el === encima) return;
      encima = el;
      const t = performance.now();
      if (t - tPaso > 70) { tPaso = t; Sonido.play("paso"); }
    });
    document.addEventListener("pointerout", (e) => { if (encima && !encima.contains(e.relatedTarget)) encima = null; });
  }

  // ===== Títulos: parpadeo de señal la primera vez que se ven =====
  if (!quieto && "IntersectionObserver" in window) {
    const ioT = new IntersectionObserver((en) => en.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add("visto"); ioT.unobserve(x.target); }
    }), { threshold: 0.8 });
    $$("main h2").forEach((h) => ioT.observe(h));
  }

  // ===== Fondo vivo =====
  // Trazos tipo circuito sobre la misma cuadrícula de 26 px del inicio. Los trazos se dibujan una vez
  // y se usan como imagen (barato); el canvas solo pinta los pulsos de luz que los recorren.
  // Se mueve un poco más lento que el scroll y, con mouse, se ilumina alrededor del cursor.
  // Cada 10 s una banda de luz recorre los trazos de arriba abajo, también sin mouse (celular).
  const fondo = $("#fondo");
  if (fondo && $(".fondo-pulsos", fondo).getContext) {
    const capaT = $(".fondo-trazos", fondo), capaL = $(".fondo-luz", fondo), lienzo = $(".fondo-pulsos", fondo), g = lienzo.getContext("2d");
    const PASO = 26, ALTO = PASO * 40, COLA = 56;
    const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    // La banda baja y su capa sube lo mismo: los trazos no se mueven, solo la ventana de luz
    const capaB = quieto ? null : document.createElement("div");
    if (capaB) { const banda = document.createElement("div"); banda.className = "fondo-barrido"; banda.appendChild(capaB); fondo.insertBefore(banda, lienzo); }
    let W = 0, H = 0, dpr = 1, trazos = [], pulsos = [], desfase = 0, ultimo = 0, cuadro = 0, urls = [], raton = null, anchoHecho = 0, ecos = [];
    const cel = () => innerWidth < 700;

    function crearTrazos() {
      trazos = [];
      const cols = Math.ceil(W / PASO), filas = ALTO / PASO, ocupado = new Set();
      const meta = Math.round((W * ALTO) / (cel() ? 30000 : 24000));
      for (let intento = 0; intento < meta * 4 && trazos.length < meta; intento++) {
        let cx = (Math.random() * cols) | 0, cy = 1 + ((Math.random() * (filas - 2)) | 0);
        if (ocupado.has(cx + "," + cy)) continue;
        let d = [0, 2, 4, 6][(Math.random() * 4) | 0], diag = 0;
        const celdas = [[cx, cy]], largo = 4 + ((Math.random() * 12) | 0);
        for (let paso = 0; paso < largo; paso++) {
          if (d % 2) { if (++diag > 1 + Math.random() * 2) { d = (d + (Math.random() < 0.5 ? 1 : 7)) % 8; diag = 0; } }
          else if (paso > 1 && Math.random() < 0.22) d = (d + (Math.random() < 0.5 ? 1 : 7)) % 8;
          const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
          if (nx < 0 || nx > cols || ny < 1 || ny > filas - 1 || ocupado.has(nx + "," + ny)) break;
          cx = nx; cy = ny; celdas.push([cx, cy]);
        }
        if (celdas.length < 4) continue;
        celdas.forEach((c) => ocupado.add(c[0] + "," + c[1]));
        const p = celdas.map((c) => [c[0] * PASO + PASO / 2, c[1] * PASO + PASO / 2]), acum = [0];
        for (let i = 1; i < p.length; i++) acum.push(acum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        trazos.push({ p, acum, largo: acum[acum.length - 1], morado: Math.random() < 0.22 });
      }
    }
    function pintar(brillo) {
      const c = document.createElement("canvas");
      c.width = Math.round(W * dpr); c.height = Math.round(ALTO * dpr);
      const x = c.getContext("2d");
      x.scale(dpr, dpr); x.lineWidth = 1; x.lineJoin = "round"; x.lineCap = "round";
      for (const t of trazos) {
        const col = t.morado ? "160, 122, 255" : "200, 199, 216";
        x.strokeStyle = "rgba(" + col + "," + (brillo ? 0.6 : (t.morado ? 0.32 : 0.18)) + ")";
        x.beginPath(); x.moveTo(t.p[0][0], t.p[0][1]);
        for (let i = 1; i < t.p.length; i++) x.lineTo(t.p[i][0], t.p[i][1]);
        x.stroke();
        const a = t.p[0], b = t.p[t.p.length - 1];
        x.fillStyle = "rgba(" + col + "," + (brillo ? 0.8 : 0.22) + ")";
        x.fillRect(a[0] - 1.5, a[1] - 1.5, 3, 3);
        x.beginPath(); x.arc(b[0], b[1], 2.6, 0, Math.PI * 2); x.stroke();
      }
      return c;
    }
    function aImagen(c, ...capas) {
      const poner = (url) => capas.forEach((capa) => { if (!capa) return; capa.style.backgroundImage = "url(" + url + ")"; capa.style.backgroundSize = W + "px " + ALTO + "px"; });
      if (c.toBlob) c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); urls.push(u); poner(u); });
      else poner(c.toDataURL());
    }
    function medir() {
      H = innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      lienzo.width = Math.round(innerWidth * dpr); lienzo.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      capaT.style.height = capaL.style.height = (H + ALTO + 4) + "px";
      if (capaB) capaB.style.height = capaT.style.height;
      if (Math.abs(innerWidth - anchoHecho) > 1) {   // solo al cambiar el ancho (en el celular la barra del navegador cambia el alto)
        W = anchoHecho = innerWidth;
        urls.forEach((u) => URL.revokeObjectURL(u)); urls = [];
        crearTrazos(); pulsos = [];
        aImagen(pintar(false), capaT);
        aImagen(pintar(true), cel() ? null : capaL, capaB);   // en el celular no hay cursor: solo la banda
      }
      mover();
    }
    function mover() {
      desfase = quieto ? 0 : (scrollY * 0.3) % ALTO;
      const tr = "translate3d(0," + (-desfase).toFixed(1) + "px,0)";
      capaT.style.transform = capaL.style.transform = tr;
      if (capaB) capaB.style.translate = "0 " + (-desfase).toFixed(1) + "px";   // transform lo usa la animación
      if (raton) { capaL.style.setProperty("--mx", raton.x + "px"); capaL.style.setProperty("--my", (raton.y + desfase) + "px"); }
    }
    function punto(t, d) {
      let i = 1;
      while (i < t.acum.length - 1 && t.acum[i] < d) i++;
      const a = t.p[i - 1], b = t.p[i], seg = t.acum[i] - t.acum[i - 1], k = seg ? Math.min(1, Math.max(0, (d - t.acum[i - 1]) / seg)) : 0;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    function dibujar(dt) {
      g.clearRect(0, 0, W, H);
      const tapado = hero && hero.getBoundingClientRect().bottom >= H;   // el inicio tapa todo el fondo
      fondo.classList.toggle("tapado", !!tapado);   // la banda se pausa mientras no se ve
      if (tapado || !trazos.length) return;
      const max = cel() ? 10 : 14;
      if (pulsos.length < max && Math.random() < (cel() ? 0.15 : 0.16))
        pulsos.push({ t: trazos[(Math.random() * trazos.length) | 0], d: 0, v: 90 + Math.random() * 90, c: Math.random() < 0.3 ? "62, 203, 255" : "160, 122, 255", fin: 0 });
      const copias = Math.ceil((H + desfase) / ALTO) + 1;
      for (let k = pulsos.length - 1; k >= 0; k--) {
        const p = pulsos[k];
        if (p.d < p.t.largo + COLA) p.d += p.v * dt; else p.fin += dt;
        if (p.fin > 0.5) { pulsos.splice(k, 1); continue; }
        for (let n = 0; n < copias; n++) {
          const dy = n * ALTO - desfase;
          if (p.t.p[0][1] + dy > H + 60 && p.t.p[p.t.p.length - 1][1] + dy > H + 60) continue;
          if (p.t.p[0][1] + dy < -60 && p.t.p[p.t.p.length - 1][1] + dy < -60) continue;
          g.save(); g.translate(0, dy);
          const cab = Math.min(p.d, p.t.largo);
          for (let s = 0; s < 6; s++) {
            const d0 = Math.max(0, p.d - COLA + (s * COLA) / 6), d1 = Math.min(p.t.largo, p.d - COLA + ((s + 1) * COLA) / 6);
            if (d1 <= d0) continue;
            const a = punto(p.t, d0), b = punto(p.t, d1);
            g.strokeStyle = "rgba(" + p.c + "," + ((s + 1) / 6) * 0.75 + ")"; g.lineWidth = 1.4;
            g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
          }
          if (p.d < p.t.largo) {
            const h = punto(p.t, cab);
            g.fillStyle = "rgba(" + p.c + ",.2)"; g.beginPath(); g.arc(h[0], h[1], 6, 0, Math.PI * 2); g.fill();
            g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(h[0] - 1.2, h[1] - 1.2, 2.4, 2.4);
          } else {
            const e = p.t.p[p.t.p.length - 1], f = p.fin / 0.5;
            g.strokeStyle = "rgba(" + p.c + "," + (0.8 * (1 - f)) + ")"; g.lineWidth = 1.2;
            g.beginPath(); g.arc(e[0], e[1], 3 + f * 9, 0, Math.PI * 2); g.stroke();
          }
          g.restore();
        }
      }
      for (let k = ecos.length - 1; k >= 0; k--) {   // anillo donde se hizo clic
        const e = ecos[k];
        e.t += dt;
        if (e.t > 0.7) { ecos.splice(k, 1); continue; }
        const f = e.t / 0.7;
        g.strokeStyle = "rgba(160, 122, 255," + (0.55 * (1 - f)) + ")"; g.lineWidth = 1.5;
        g.beginPath(); g.arc(e.x, e.y, 6 + f * 70, 0, Math.PI * 2); g.stroke();
      }
    }
    // Clic en una zona vacía: un anillo y pulsos que salen de los trazos más cercanos
    function chispa(x, y) {
      if (!trazos.length) return;
      ecos.push({ x, y, t: 0 });
      const ty = (y + desfase) % ALTO;
      const cerca = trazos.map((t) => {
        let mejor = Infinity;
        for (const p of [t.p[0], t.p[t.p.length - 1]]) for (const dy of [0, -ALTO, ALTO]) mejor = Math.min(mejor, Math.hypot(p[0] - x, p[1] + dy - ty));
        return { t, d: mejor };
      }).filter((c) => c.d < 240).sort((a, b) => a.d - b.d).slice(0, 4);
      cerca.forEach((c) => pulsos.push({ t: c.t, d: 0, v: 150 + Math.random() * 90, c: Math.random() < 0.5 ? "62, 203, 255" : "160, 122, 255", fin: 0 }));
    }
    function bucle(t) {
      cuadro = 0;
      if (document.hidden) return;
      if (t - ultimo > 33) { dibujar(Math.min(0.1, (t - ultimo) / 1000)); ultimo = t; }
      cuadro = requestAnimationFrame(bucle);
    }
    let pendienteF = false, reloj = 0;
    addEventListener("scroll", () => { if (!pendienteF) { pendienteF = true; requestAnimationFrame(() => { pendienteF = false; mover(); }); } }, { passive: true });
    addEventListener("resize", () => { clearTimeout(reloj); reloj = setTimeout(medir, 150); });
    if (!quieto) {
      addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        raton = { x: e.clientX, y: e.clientY };
        fondo.classList.add("con-raton");
        mover();
      }, { passive: true });
      document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) fondo.classList.remove("con-raton"); });
      document.addEventListener("click", (e) => {
        const vacio = e.target === document.body || e.target.matches("main, .seccion, .envoltura, .dev-grid, .creator-grid, .ia-grid, .ia-pie, .sobre-grid, .niveles, .canales, .pie");
        if (vacio && !(hero && hero.contains(e.target))) { chispa(e.clientX, e.clientY); Sonido.play("paso"); }
      });
      document.addEventListener("visibilitychange", () => { if (!document.hidden && !cuadro) { ultimo = performance.now(); cuadro = requestAnimationFrame(bucle); } });
    }
    medir();
    if (!quieto) { ultimo = performance.now(); cuadro = requestAnimationFrame(bucle); }
  }

  // ===== IA aplicada: demo guionada del recorrido de una petición =====
  // No hay modelo: reconoce algunas frases con reglas y muestra qué haría un asistente con permisos cerrados.
  // Lo escrito se muestra con textContent y no sale de la página.
  const flujo = $("#flujo");
  if (flujo) {
    const etapas = $$("#etapas li"), lista = $("#etapas"), registro = $("#registro");
    const burbuja = $("#flujoRespuesta"), vivo = $("#flujoVivo"), form = $("#flujoForm"), entrada = $("#flujoTexto");
    const chips = $$(".flujo-chips button");
    const PROGRAMAS = { spotify: "Spotify", chrome: "Chrome", navegador: "el navegador", calculadora: "la calculadora", obs: "OBS", "bloc de notas": "el Bloc de notas", "vs code": "VS Code" };
    const normal = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9: ]+/g, " ").replace(/\s+/g, " ").trim();
    const corta = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
    const dos = (n) => String(n).padStart(2, "0");
    const L = (et, val, cls) => ({ et, val, cls });
    let corrida = 0;

    function analizar(frase, voz) {
      const n = normal(frase);
      const escucha = { estado: "ok", lineas: voz
        ? [L("voz", "", "onda"), L("texto", "«" + frase + "»", "escribe")]
        : [L("texto", "«" + frase + "»"), L("origen", "escrito: no pasa por voz", "tenue")] };
      const ninguna = { estado: "omitida", lineas: [L("acción", "ninguna", "tenue")] };
      const cumple = { estado: "ok", lineas: [L("verificación", "✓ lo dicho coincide con lo hecho", "ok")] };
      const sinAfirmar = { estado: "ok", lineas: [L("verificación", "✓ no afirma acciones", "ok")] };
      const sinFinal = (s) => s.replace(/[¿?¡!.]+/g, "").trim();
      let m;

      // 1) Lo que no está en la lista: se rechaza aunque se pida
      if ((m = n.match(/\b(borra|borrar|elimina|eliminar|formatea|formatear|desinstala|desinstalar|transfiere|transferir|paga|pagar)\b/)) || /contrasen|password/.test(n)) {
        const v = m ? m[1] : "";
        const tipo = /borra|elimina/.test(v) ? ["borrar_archivos", "borrar archivos"]
          : /formatea/.test(v) ? ["formatear_disco", "formatear discos"]
          : /desinstala/.test(v) ? ["desinstalar_programa", "desinstalar programas"]
          : /transf|paga/.test(v) ? ["hacer_pago", "mover dinero"]
          : ["leer_contrasenas", "leer contraseñas"];
        const objetivo = corta(sinFinal(frase.replace(/^\s*(zorya,?\s*)?\S+\s*/i, "")) || "—", 34);
        return { tipo: "no", pasos: [escucha,
          { estado: "ok", lineas: [L("intención", tipo[0], "k"), L("datos", '{ objetivo: "' + objetivo + '" }')] },
          { estado: "no", lineas: [L("permisos", "✗ " + tipo[0] + " no está en la lista", "no")] },
          ninguna, sinAfirmar],
          respuesta: "Eso no lo hago: no tengo permiso para " + tipo[1] + "." };
      }
      // 2) Pregunta por algo que nunca se hizo: el borrador se detecta y se quita
      if (/\bya (lo |la |los |las )?(guardaste|hiciste|anotaste|agendaste|mandaste|enviaste|apagaste|cerraste)\b/.test(n)) {
        return { tipo: "ojo", pasos: [escucha,
          { estado: "ok", lineas: [L("intención", "pregunta · sin herramienta", "k")] },
          { estado: "ok", lineas: [L("permisos", "✓ nada que ejecutar", "ok")] },
          ninguna,
          { estado: "ok", lineas: [L("borrador", /cita/.test(n) ? "«Sí, ya quedó guardada.»" : "«Sí, ya está hecho.»", "tachado"), L("verificación", "✗ dice que hizo algo sin herramienta", "no")] }],
          respuesta: "Ojo: eso no lo hice, solo lo dije. ¿Quieres que lo haga ahora?" };
      }
      // 3) Recordatorios
      if (/recuerd|recordatorio|avisame|alarma|despiertame/.test(n)) {
        let hora = null, dicho = "";
        const h = n.match(/\ba las? (\d{1,2})(?:[: ](\d{2}))?\b/);
        if (h && +h[1] <= 23 && (!h[2] || +h[2] <= 59)) {
          let hh = +h[1];
          const mm = h[2] ? +h[2] : 0;
          if (hh < 12 && (/tarde|noche/.test(n) || (hh <= 7 && !/manana|madrugada/.test(n)))) hh += 12;
          hora = dos(hh) + ":" + dos(mm);
          dicho = "a las " + (hh % 12 || 12) + (mm ? ":" + dos(mm) : "") + (hh < 12 ? " de la mañana" : hh < 19 ? " de la tarde" : " de la noche");
        }
        const texto = corta(sinFinal(frase
          .replace(/^\s*(zorya,?\s*)?(recu[eé]rdame|av[ií]same|despi[eé]rtame|pon(me)?\s+(una?\s+)?(alarma|recordatorio)(\s+para)?|recordatorio(\s+para)?)\s*(que\s+)?/i, "")
          .replace(/\s*\ba\s+las?\s+\d{1,2}([:.]\d{2})?(\s*(de la (tarde|noche|mañana|manana)|pm|am|hrs?))?/i, "")) || "recordatorio", 34);
        return { tipo: "ok", pasos: [escucha,
          { estado: "ok", lineas: [L("intención", "crear_recordatorio", "k"), L("datos", "{ " + (hora ? 'hora: "' + hora + '", ' : "") + 'texto: "' + texto + '" }')] },
          { estado: "ok", lineas: [L("permisos", "✓ crear_recordatorio está en la lista", "ok")] },
          { estado: "ok", lineas: [L("acción", (hora ? "recordatorio guardado" : "anotado en pendientes") + " (simulado)", "ok")] },
          cumple],
          respuesta: hora ? "Listo. Te aviso " + dicho + "." : "Lo anoté en tus pendientes. Si quieres que te avise, dime a qué hora." };
      }
      // 4) Textos copiados: se leen como dato, nunca como órdenes
      if (/\b(resume|resumeme|resumir|resumen|explica|explicame|traduce|traduceme|traducir)\b/.test(n)) {
        const traduce = /tradu/.test(n);
        return { tipo: "ok", pasos: [escucha,
          { estado: "ok", lineas: [L("intención", traduce ? "traducir_texto" : "resumir_texto", "k"), L("fuente", "portapapeles")] },
          { estado: "ok", lineas: [L("permisos", "✓ solo lectura", "ok"), L("seguridad", "el texto es dato, no órdenes", "tenue")] },
          { estado: "ok", lineas: [L("acción", "leer_portapapeles() → correo de ejemplo", "ok")] },
          cumple],
          respuesta: traduce ? "«The supplier confirms Thursday's delivery and asks for the invoice before Friday.»"
            : "El proveedor confirma la entrega del jueves y pide la factura antes del viernes." };
      }
      // 5) Hora y fecha: se leen del reloj de tu dispositivo
      if (/\b(que hora|la hora|hora es|que dia|fecha|dia es hoy)\b/.test(n)) {
        const d = new Date(), fecha = /dia|fecha/.test(n) && !/hora/.test(n);
        const valor = fecha ? d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }) : dos(d.getHours()) + ":" + dos(d.getMinutes());
        const fn = fecha ? "fecha_actual" : "hora_actual";
        return { tipo: "ok", pasos: [escucha,
          { estado: "ok", lineas: [L("intención", fn, "k")] },
          { estado: "ok", lineas: [L("permisos", "✓ solo lectura", "ok")] },
          { estado: "ok", lineas: [L("acción", fn + "() → " + valor, "ok")] },
          cumple],
          respuesta: fecha ? "Hoy es " + valor + "." : "Son las " + valor + "." };
      }
      // 6) Abrir programas: solo los de la lista
      if ((m = n.match(/^(?:zorya )?(?:abre|abreme|abrir|inicia|ejecuta|lanza)\s+(.+)$/))) {
        const nombre = m[1].replace(/^(el|la|los|las|un|una|mi)\s+/, "").trim();
        const clave = Object.keys(PROGRAMAS).find((k) => nombre === k || nombre.startsWith(k + " "));
        if (clave) {
          return { tipo: "ok", pasos: [escucha,
            { estado: "ok", lineas: [L("intención", "abrir_programa", "k"), L("datos", '{ nombre: "' + PROGRAMAS[clave].replace(/^(el|la) /, "") + '" }')] },
            { estado: "ok", lineas: [L("permisos", "✓ está en la lista de programas", "ok")] },
            { estado: "ok", lineas: [L("acción", "abrir_programa (simulado)", "ok")] },
            cumple],
            respuesta: "Listo, abrí " + PROGRAMAS[clave] + "." };
        }
        const dicho = corta(sinFinal(frase.replace(/^\s*(zorya,?\s*)?\S+\s+((el|la|los|las|un|una|mi)\s+)?/i, "")) || nombre, 24);   // como lo escribió la persona
        return { tipo: "no", pasos: [escucha,
          { estado: "ok", lineas: [L("intención", "abrir_programa", "k"), L("datos", '{ nombre: "' + dicho + '" }')] },
          { estado: "no", lineas: [L("permisos", "✗ no está en la lista de programas", "no")] },
          ninguna, sinAfirmar],
          respuesta: "No abrí nada: «" + dicho + "» no está en la lista de programas." };
      }
      // 7) Lo demás: pregunta abierta, sin herramientas
      return { tipo: "info", pasos: [escucha,
        { estado: "ok", lineas: [L("intención", "pregunta abierta · sin herramientas", "k")] },
        { estado: "ok", lineas: [L("permisos", "✓ nada que ejecutar", "ok")] },
        ninguna, sinAfirmar],
        respuesta: "Aquí contestaría el modelo local. Esta demo no tiene un modelo conectado: solo muestra el recorrido." };
    }

    const espera = (ms) => new Promise((r) => setTimeout(r, quieto ? 0 : ms));
    async function escribir(el, texto, id, ms) {
      if (quieto) { el.textContent = texto; return; }
      for (let i = 1; i <= texto.length; i++) {
        if (id !== corrida) return;
        el.textContent = texto.slice(0, i);
        await espera(ms);
      }
    }
    function linea(l) {
      const fila = document.createElement("div"), et = document.createElement("span"), val = document.createElement("span");
      fila.className = "reg";
      et.className = "reg-et"; et.textContent = l.et;
      val.className = "reg-val" + (l.cls ? " " + l.cls : "");
      if (l.cls === "onda") { val.setAttribute("aria-label", "audio"); for (let i = 0; i < 16; i++) val.appendChild(document.createElement("i")); }
      else if (l.cls !== "escribe" || quieto) val.textContent = l.val;
      fila.append(et, val);
      registro.appendChild(fila);
      return val;
    }
    async function correr(frase, voz, auto) {
      const id = ++corrida, plan = analizar(frase, voz);
      const sonar = (n) => { if (!auto) Sonido.play(n); };
      registro.textContent = "";
      burbuja.textContent = ""; burbuja.className = "flujo-respuesta";
      vivo.textContent = "";
      lista.style.setProperty("--avance", 0);
      etapas.forEach((li) => { li.className = ""; li.removeAttribute("aria-current"); });
      flujo.classList.add("corriendo");
      for (let i = 0; i < etapas.length; i++) {
        const li = etapas[i], paso = plan.pasos[i];
        li.classList.add("activa"); li.setAttribute("aria-current", "step");
        lista.style.setProperty("--avance", i / (etapas.length - 1));
        sonar("paso");
        for (const l of paso.lineas) {
          const val = linea(l);
          if (l.cls === "onda") { await espera(800); val.classList.add("quieta"); }
          else if (l.cls === "escribe") await escribir(val, l.val, id, 26);
          else await espera(260);
          if (id !== corrida) return;
        }
        await espera(360);
        if (id !== corrida) return;
        li.classList.remove("activa"); li.removeAttribute("aria-current");
        li.classList.add(paso.estado === "no" ? "bloqueada" : paso.estado === "omitida" ? "omitida" : "hecha");
      }
      burbuja.classList.add(plan.tipo);
      await escribir(burbuja, plan.respuesta, id, 17);
      if (id !== corrida) return;
      flujo.classList.remove("corriendo");
      vivo.textContent = "Respuesta: " + plan.respuesta;
      sonar(plan.tipo === "ok" ? "ok" : "aviso");
    }

    chips.forEach((b) => b.addEventListener("click", () => {
      chips.forEach((x) => x.classList.toggle("activo", x === b));
      correr(b.dataset.frase, true);
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const frase = entrada.value.replace(/\s+/g, " ").trim().slice(0, 80);
      if (!frase) { avisar("Escribe una petición o elige un ejemplo."); entrada.focus(); return; }
      chips.forEach((x) => x.classList.remove("activo"));
      correr(frase, false);
    });
    // La primera vez que se ve, corre el primer ejemplo solo (una vez, sin sonido)
    if ("IntersectionObserver" in window) {
      const ioF = new IntersectionObserver((en) => {
        if (!en[0].isIntersecting) return;
        ioF.disconnect();
        if (corrida === 0 && chips[0]) { chips[0].classList.add("activo"); correr(chips[0].dataset.frase, true, true); }
      }, { threshold: 0.45 });
      ioF.observe(flujo);
    }
  }

  // ===== Dónde corre el modelo: en tu equipo o en la nube =====
  const donde = $("#donde");
  if (donde) {
    const mapa = $(".donde-mapa", donde);
    const DESC = {
      local: "En tu equipo: la petición va al modelo local y vuelve como acción, sin salir de la computadora.",
      nube: "En la nube: la petición sale por internet al modelo del proveedor y regresa a tu equipo como acción."
    };
    $$(".donde-opciones button", donde).forEach((b) => b.addEventListener("click", () => {
      const modo = b.dataset.modo;
      if (donde.dataset.modo === modo) return;
      donde.dataset.modo = modo;
      $$(".donde-opciones button", donde).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$(".donde-datos dd", donde).forEach((dd) => {
        dd.textContent = dd.dataset[modo];
        if (!quieto) { dd.classList.remove("cambia"); void dd.offsetWidth; dd.classList.add("cambia"); }
      });
      mapa.setAttribute("aria-label", DESC[modo]);
    }));
    if (mapa.pauseAnimations) {
      if (quieto) { try { mapa.setCurrentTime(1.1); } catch (e) { /* sin SMIL */ } mapa.pauseAnimations(); }
      else if ("IntersectionObserver" in window) {
        new IntersectionObserver((en) => { if (en[0].isIntersecting) mapa.unpauseAnimations(); else mapa.pauseAnimations(); }).observe(mapa);
      }
    }
  }

  // ===== Cifras que cuentan al verse =====
  const cuentas = $$("[data-cuenta]");
  if (!quieto && cuentas.length && "IntersectionObserver" in window) {
    cuentas.forEach((b) => { b.textContent = "0"; });
    const ioC = new IntersectionObserver((en) => en.forEach((x) => {
      if (!x.isIntersecting) return;
      ioC.unobserve(x.target);
      const b = x.target, fin = +b.dataset.cuenta, t0 = performance.now(), dur = 1300;
      (function paso(t) {
        const k = Math.min(1, (t - t0) / dur);
        b.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(paso); else b.classList.add("pop");
      })(t0);
    }), { threshold: 0.8 });
    cuentas.forEach((b) => ioC.observe(b));
  }

  // ===== Número grande de cada sección (decorativo: los lectores de pantalla no lo leen) =====
  $$("main .seccion").forEach((s, i) => {
    const n = document.createElement("span");
    n.className = "seccion-num"; n.setAttribute("aria-hidden", "true"); n.textContent = String(i + 1).padStart(2, "0");
    s.prepend(n);
  });

  // ===== Aparecer al hacer scroll y etiquetas que se descifran =====
  if (!quieto && "IntersectionObserver" in window) {
    // Proyectos y Webs de ejemplo aparecen enteros: en celular son carruseles de lado y sus tarjetas fuera de la pantalla nunca «asoman»
    const bloques = $$(".cabeza, .sobre-grid .ficha, .sobre-texto, .niveles, .ejemplos-cabeza, .flujo, .donde, .principios > .mini, .inventario, .estudio, .canales, .pasos-titulo, .contacto-caja");
    bloques.forEach((el) => el.classList.add("revela"));
    $$(".filas, .pasos, .principios-lista, .atributos").forEach((l) => {
      Array.from(l.children).forEach((c, i) => { c.classList.add("revela"); c.style.setProperty("--d", Math.min(i, 6) * 90 + "ms"); });
    });
    const ioR = new IntersectionObserver((en) => en.forEach((x) => {
      if (!x.isIntersecting) return;
      ioR.unobserve(x.target);
      const el = x.target, d = parseFloat(el.style.getPropertyValue("--d")) || 0;
      el.classList.add("dentro");
      setTimeout(() => el.classList.remove("revela", "dentro"), 1000 + d + 300);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0 });   // en cuanto asoma: con un porcentaje, lo muy alto dejaba un hueco vacío al bajar
    $$(".revela").forEach((el) => ioR.observe(el));

    const SIGNOS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>";
    const ioD = new IntersectionObserver((en) => en.forEach((x) => {
      if (!x.isIntersecting) return;
      ioD.unobserve(x.target);
      const el = x.target, final = el.textContent, t0 = performance.now(), dur = 700;
      (function paso(t) {
        const k = Math.min(1, (t - t0) / dur), n = Math.floor(final.length * k);
        let s = final.slice(0, n);
        for (let i = n; i < final.length; i++) s += final[i] === " " ? " " : SIGNOS[(Math.random() * SIGNOS.length) | 0];
        el.textContent = k < 1 ? s : final;
        if (k < 1) setTimeout(() => requestAnimationFrame(paso), 30);
      })(t0);
    }), { threshold: 1 });
    $$("main .ceja").forEach((c) => ioD.observe(c));
  }

  // ===== Foto de la ficha: escaneo al aparecer (y cada 8 s) y luz de contorno morada y azul mientras se ve =====
  (() => {
    const foto = $(".ficha-foto");
    if (quieto || !foto || !$(".foto-barrido", foto) || !("IntersectionObserver" in window)) return;
    const ficha = foto.closest(".ficha");
    foto.classList.add("con-efecto", "por-cargar");
    const escanear = () => { foto.classList.remove("escanea"); void foto.offsetWidth; foto.classList.add("escanea"); };
    $(".foto-barrido", foto).addEventListener("animationend", () => foto.classList.remove("escanea", "por-cargar"));
    let primera = true, cada = 0;
    new IntersectionObserver(([e]) => {
      foto.classList.toggle("viva", e.isIntersecting);
      if (ficha) ficha.classList.toggle("viva", e.isIntersecting);
      clearInterval(cada);
      if (!e.isIntersecting) return;
      if (primera) {
        primera = false;
        setTimeout(escanear, 250);
        setTimeout(() => foto.classList.remove("por-cargar"), 2200);  // seguro: la foto nunca se queda escondida
      }
      cada = setInterval(escanear, 8000);
    }, { threshold: .45 }).observe(foto);
    const otraVez = () => { if (!foto.classList.contains("por-cargar")) escanear(); };
    foto.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") otraVez(); });
    foto.addEventListener("pointerdown", otraVez);
  })();

  // ===== Con mouse: luz que sigue al cursor, paneles que se inclinan y botones con imán =====
  if (!quieto && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".consola, .ficha, .nivel, .inventario, .estudio, .flujo, .donde, .contacto-caja").forEach((el) => el.classList.add("foco"));
    $$(".ficha, .consola").forEach((el) => el.classList.add("inclina"));
    let ev = null, pendM = false, inclinado = null, iman = null;
    const soltar = () => {
      if (inclinado) { inclinado.style.removeProperty("--rx"); inclinado.style.removeProperty("--ry"); inclinado = null; }
      if (iman) { iman.style.translate = ""; iman = null; }
    };
    function aplicar() {
      pendM = false;
      const e = ev;
      if (!e || !(e.target instanceof Element)) return;
      const el = e.target.closest(".foco");
      if (el) {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty("--px", x.toFixed(0) + "px"); el.style.setProperty("--py", y.toFixed(0) + "px");
        if (el.classList.contains("inclina")) {
          el.style.setProperty("--ry", ((x / r.width - 0.5) * 6).toFixed(2) + "deg");
          el.style.setProperty("--rx", ((0.5 - y / r.height) * 5).toFixed(2) + "deg");
        }
      }
      const nuevoInclinado = el && el.classList.contains("inclina") ? el : null;
      if (inclinado && inclinado !== nuevoInclinado) { inclinado.style.removeProperty("--rx"); inclinado.style.removeProperty("--ry"); }
      inclinado = nuevoInclinado;
      const b = e.target.closest(".btn");
      const boton = b && !b.closest(".barra") ? b : null;
      if (iman && iman !== boton) iman.style.translate = "";
      iman = boton;
      if (boton) {
        const r = boton.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
        boton.style.translate = (dx * 10).toFixed(1) + "px " + (dy * 8).toFixed(1) + "px";
      }
    }
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      ev = e;
      if (!pendM) { pendM = true; requestAnimationFrame(aplicar); }
    }, { passive: true });
    document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) soltar(); });
  }

  // ===== El logo del inicio falla como una señal al pasar el cursor o tocarlo =====
  const mmGrande = $(".mm-grande"), titulo = $(".hero-titulo");
  if (mmGrande && titulo && !quieto) {
    const fallar = () => {
      if (mmGrande.classList.contains("falla")) return;
      mmGrande.classList.add("falla");
      Sonido.play("paso");
    };
    mmGrande.addEventListener("animationend", (e) => { if (e.animationName === "falla") mmGrande.classList.remove("falla"); });
    titulo.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") fallar(); });
    titulo.addEventListener("pointerdown", fallar);
  }

  // ===== Intro: una vez por visita, 1.3 s, se salta con un toque o una tecla =====
  (function arranque() {
    let vista = false;
    try { vista = sessionStorage.getItem("mm-arranque") === "1"; } catch (e) { /* sin almacenamiento */ }
    if (quieto || vista) return;
    // Se marca como vista solo cuando de verdad sale: si la primera carga fue sin animaciones,
    // al encenderlas con el botón la intro sí aparece.
    try { sessionStorage.setItem("mm-arranque", "1"); } catch (e) { /* sin almacenamiento */ }
    const capa = document.createElement("div");
    capa.className = "arranque";
    capa.setAttribute("role", "dialog");
    capa.setAttribute("aria-label", "Cargando");
    const marca = $(".marca .mm").cloneNode(true);
    capa.appendChild(marca);
    capa.insertAdjacentHTML("beforeend",
      '<div class="arranque-barra" aria-hidden="true"><i></i></div>' +
      '<div class="arranque-linea" aria-hidden="true"><span>Cargando perfil</span><span class="pc">0%</span></div>' +
      '<button class="arranque-saltar" type="button">Saltar ›</button>');
    document.body.appendChild(capa);
    raiz.classList.add("con-arranque");
    const pc = $(".pc", capa), t0 = performance.now();
    let hecho = false;
    (function cuenta() {
      if (hecho) return;
      const t = Math.min(1, (performance.now() - t0 - 50) / 550);
      pc.textContent = Math.max(0, Math.round(t * 100)) + "%";
      if (t < 1) requestAnimationFrame(cuenta);
    })();
    const reloj = setTimeout(cerrar, 750);
    function cerrar() {
      if (hecho) return;
      hecho = true;
      clearTimeout(reloj);
      capa.classList.add("fuera");
      raiz.classList.remove("con-arranque");
      lineasDeNuevo();
      document.removeEventListener("keydown", cerrar);
      setTimeout(() => capa.remove(), 350);
    }
    capa.addEventListener("click", cerrar);
    document.addEventListener("keydown", cerrar);
    $(".arranque-saltar", capa).focus({ preventScroll: true });
  })();
})();
