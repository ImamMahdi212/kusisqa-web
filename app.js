(() => {
  const S = window.SITE || {};
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)").matches;


  /*  ── Desplazamiento que reproduce el video ───────────────────────────────────────────  */
  const cine = document.querySelector(".cine");
  const canvas = cine && cine.querySelector(".cine-canvas");
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    const padrao = celular ? S.frames.mobile : S.frames.desktop;
    const src = (i) => padrao.replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const momentos = [...cine.querySelectorAll(".momento")];
    let alvo = 0, atual = 0, desenhado = -1;

    const carregar = (i) => {
      if (quadros[i]) return quadros[i];
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => { if (Math.round(atual) === i || desenhado === -1) desenhar(i, true); };
      return (quadros[i] = img);
    };

    // Carga progresiva con presupuesto: celular, ahorro de datos o red lenta cargan la mitad de los cuadros.
    // Solo cuando el navegador está libre y nunca con la pestaña oculta. Los huecos se rellenan con el cuadro más cercano.
    carregar(0);
    if (!reduzir) {
      const con = navigator.connection || {};
      const leve = celular || con.saveData || /(^|-)[23]g$/.test(con.effectiveType || "");
      const fila = [];
      for (const passo of leve ? [8, 4, 2] : [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!fila.includes(i)) fila.push(i);
      let k = 0;
      const lote = () => {
        if (document.hidden) return void setTimeout(lote, 500);
        for (let n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]);
        if (k < fila.length) setTimeout(lote, 60);
      };
      (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(lote);
    }

    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth;
    const maisProximo = (i) => {
      for (let d = 0; d < total; d++) {
        if (pronto(i - d)) return i - d;
        if (pronto(i + d)) return i + d;
      }
      return -1;
    };

    const palco = cine.querySelector(".cine-palco");
    // Encuadre por orientación: en pantallas verticales (celular y tablet) la escena se muestra completa y más pequeña,
    // con el texto debajo; en pantallas horizontales llena la pantalla ("cubierta").
    const geometria = (cw, ch, iw, ih) => {
      const k = canvas.clientWidth ? cw / canvas.clientWidth : 1; // píxeles de canvas por píxel CSS
      if (ch > cw * 1.15) {
        const h = Math.max(ch * 0.34, cw * ih / iw), w = iw * (h / ih);
        return { retrato: true, k, w, h, x: (cw - w) * 0.52, y: Math.max(ch * 0.37 - h / 2, 84 * k) };
      }
      const e = Math.max(cw / iw, ch / ih), w = iw * e, h = ih * e;
      return { retrato: false, k, w, h, x: (cw - w) / 2, y: (ch - h) / 2 };
    };
    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      const g = geometria(canvas.width, canvas.height, 1920, 1080);
      palco.classList.toggle("retrato", g.retrato);
      if (g.retrato) {
        palco.style.setProperty("--img-top", (g.y / g.k).toFixed(1) + "px");
        palco.style.setProperty("--img-h", (g.h / g.k).toFixed(1) + "px");
        palco.style.setProperty("--img-pos", (g.y / Math.max(1, canvas.height - g.h) * 100).toFixed(2) + "%");
      }
      desenhado = -1;
      desenhar(Math.round(atual), true);
    };

    function desenhar(i, forcar) {
      const j = maisProximo(i);
      if (j < 0 || (j === desenhado && !forcar)) return;
      const img = quadros[j];
      const cw = canvas.width, ch = canvas.height;
      const { x, y, w, h } = geometria(cw, ch, img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, x, y, w, h);
      desenhado = j;
    }

    const progresso = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (curso || 1)));
    };

    const atualizarMomentos = (p) => {
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || 0), ate = parseFloat(m.dataset.ate || 1);
        m.classList.toggle("ativo", p >= de && (p < ate || (ate >= 1 && p >= 1)));
      }
      cine.classList.toggle("andou", p > 0.02);
    };

    let rodando = false, visivel = true;
    const quadro = () => {
      rodando = false;
      if (document.hidden || !visivel) return;
      alvo = progresso() * (total - 1);
      atual += (alvo - atual) * 0.18; // suaviza: sensación de película, no de diapositiva
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(Math.round(atual));
      atualizarMomentos(atual / (total - 1));
      if (atual !== alvo) pedir(); // sigue solo mientras falta llegar al cuadro objetivo
    };
    const pedir = () => { if (!rodando && !reduzir) { rodando = true; requestAnimationFrame(quadro); } };

    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", () => { ajustar(); pedir(); });
    addEventListener("pageshow", () => { ajustar(); pedir(); }); // volver con "atrás" (bfcache)
    document.addEventListener("visibilitychange", pedir);
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) pedir(); }, { rootMargin: "200px" }).observe(cine);
    ajustar();
    pedir();
  }

  /*  ── Menú móvil: abre/cierra con toque, teclado y Esc; devuelve el foco al botón ──  */
  const menuBtn = document.querySelector(".menu-boton"), menuLista = document.getElementById("menu-lista");
  if (menuBtn && menuLista) {
    const etiqueta = () => menuBtn.setAttribute("aria-label", i18n.t(menuLista.classList.contains("abierto") ? "menu.close" : "menu.open"));
    const abrirMenu = (v, devolver, alPrimero) => {
      menuLista.classList.toggle("abierto", v);
      menuBtn.setAttribute("aria-expanded", String(v));
      etiqueta();
      if (!v && devolver) menuBtn.focus();
      if (v && alPrimero) menuLista.querySelector("a").focus(); // teclado: el foco entra a la lista
    };
    menuBtn.addEventListener("click", (e) => abrirMenu(!menuLista.classList.contains("abierto"), false, e.detail === 0));
    menuLista.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && menuLista.classList.contains("abierto")) abrirMenu(false, true); });
    document.addEventListener("click", (e) => { if (menuLista.classList.contains("abierto") && !e.target.closest(".menu")) abrirMenu(false); });
    matchMedia("(min-width: 901px)").addEventListener("change", (m) => { if (m.matches) abrirMenu(false); });
    document.addEventListener("langchange", etiqueta);
    etiqueta();
  }

  /*  ── Parallax leve en las artes ────────────────────────────────────────────  */
  const artes = reduzir ? [] : [...document.querySelectorAll(".arte")];
  if (artes.length) {
    const mover = () => {
      for (const a of artes) {
        const r = a.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        a.style.transform = `translate3d(0, ${(c * -60).toFixed(1)}px, 0) scale(1.08)`;
      }
    };
    let pend = false;
    addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; mover(); }); } }, { passive: true });
    mover();
  }

  /*  ── Topo, revelar y año ────────────────────────────────────────────────  */
  const topo = document.querySelector(".topo");
  const whats = document.querySelector(".whats");
  let formNaTela = false; // el botón flotante se retrae para no cubrir el "Enviar"
  const aoRolar = () => {
    topo && topo.classList.toggle("rolou", scrollY > 40);
    whats && whats.classList.toggle("visivel", scrollY > innerHeight * 0.6 && !formNaTela);
  };
  const formEl = document.querySelector(".form");
  if (formEl) new IntersectionObserver(([e]) => { formNaTela = e.isIntersecting; aoRolar(); }).observe(formEl);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { threshold: 0.18 });
  document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /*  ── WhatsApp ───────────────────────────────────────────────────────────  */
  const wa = (txt) => `https://wa.me/${String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "")}?text=${encodeURIComponent(txt)}`;
  const ligarWhats = () => {
    if (whats) whats.href = wa(i18n.t("wa.default"));
    document.querySelectorAll("[data-pedido]").forEach((b) => {
      b.href = wa(i18n.t("wa.prod", { n: b.dataset.pedido }));
      b.target = "_blank"; b.rel = "noopener";
    });
    document.querySelectorAll("[data-pedido-snacks]").forEach((b) => {
      b.href = wa(i18n.t("wa.snk")); b.target = "_blank"; b.rel = "noopener";
    });
  };
  ligarWhats();
  document.addEventListener("langchange", ligarWhats);

  /*  ── Formulario → correo electrónico ────────────────────────────────────────────────  */
  const form = document.querySelector(".form");
  if (form && S.contato) {
    const status = form.querySelector(".form-status");
    const botao = form.querySelector("button[type=submit]");
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = `form-status campo--inteiro ${tipo || ""}`; };

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (form.elements._honey.value) return; // robot
      let valido = true;
      form.querySelectorAll("[required]").forEach((c) => {
        const ok = c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) : c.value.trim().length > 1;
        c.closest(".campo").classList.toggle("erro", !ok);
        if (!ok) valido = false;
      });
      if (!valido) {
        const primero = form.querySelector(".campo.erro input");
        if (primero) primero.focus();
        return avisar(i18n.t("form.invalid"), "falha");
      }

      const dados = Object.fromEntries(new FormData(form));
      delete dados._honey;
      const assunto = S.contato.assunto || `Nuevo contacto por el sitio web ${S.nome || ""}`;
      let url, corpo;
      if (S.contato.web3formsChave) {
        url = "https://api.web3forms.com/submit";
        corpo = { access_key: S.contato.web3formsChave, subject: assunto, from_name: S.nome, ...dados };
      } else {
        url = `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`;
        corpo = { _subject: assunto, _template: "table", _captcha: "false", ...dados };
      }

      botao.disabled = true;
      avisar(i18n.t("form.sending"));
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(corpo),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        form.reset();
        avisar(i18n.t("form.ok"), "ok");
      } catch (e) {
        console.warn("Fallo en el envío del formulario:", e);
        avisar(i18n.t("form.fail"), "falha");
      } finally {
        botao.disabled = false;
      }
    });
  }
})();
