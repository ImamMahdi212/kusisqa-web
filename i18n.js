/* Bilingüe ES / EN. El español vive en el HTML; aquí solo está el inglés y los mensajes de la interfaz. */
(() => {
  const EN = {
    "title": "Kusisqa: vegan lupin cheese from Ecuador",
    "desc": "Kusisqa makes vegan cheese from Andean lupin (chocho), dairy free, named in Kichwa after the landscape it comes from.",
    "nav.chocho": "The lupin", "nav.origen": "Origin", "nav.quesos": "Cheeses", "nav.pedir": "How to order", "nav.contacto": "Contact",
    "menu.open": "Open menu", "menu.close": "Close menu",
    "aria.menu": "Sections", "aria.whats": "Chat on WhatsApp", "aria.idioma": "Language",
    "h1": "Andean lupin, made into <em>joy.</em>",
    "apoio": "<span class=\"serif\">ku·SIS·qa</span> (adj., Kichwa): joyful. Vegan cheese made from Andean lupin, dairy free.",
    "m2": "Lupin cheese, <em>not a drop of milk.</em>",
    "m3": "From the seed to your table, <em>made to share.</em>",
    "cta": "Place my order",
    "s1.h": "Not nuts. Not coconut. <em>Lupin.</em>",
    "s1.p": "Chocho, the Andean lupin, has fed the highlands for over two thousand years. We debitter it in mountain water, culture it slowly and age it like any great cheese.",
    "s1.d1": "dairy", "s1.d2": "each cheese", "s1.d3": "origin",
    "s2.h": "Born where <em>the mist lives.</em>",
    "s2.p": "Chocho grows in Ecuador's Andean páramo, among volcanoes and clouds.",
    "s2.d1": "The flower", "s2.d2": "The seed", "s2.v2": "Chocho",
    "s3.h": "Four cheeses. <em>Four moods.</em>",
    "s3.p": "Each one is named in Kichwa after the landscape it comes from.",
    "k.puyu": "Kichwa · cloud, mist", "k.nina": "Kichwa · fire", "k.sisa": "Kichwa · flower", "k.urku": "Kichwa · mountain",
    "d.puyu": "Fresh, soft and spreadable. Our everyday joy.",
    "d.nina": "Studded with Andean ají for a warm kick.",
    "d.sisa": "Highland herbs folded into a creamy wheel.",
    "d.urku": "Aged for weeks until firm and nutty.",
    "precio": "450 g · €16.99",
    "ordenar": "Order",
    "snk.h": "Chocho snacks", "snk.p": "Crunchy and wholesome. Ask us about availability.", "snk.b": "Ask us",
    "s4.h": "Made to <em>share.</em>",
    "s4.p": "On a board with friends, melted on a Sunday toastie, crumbled over a salad.",
    "s5.h": "How to <em>order</em>",
    "p1": "Message us on WhatsApp", "p1t": "Tell us which cheese you want to try.",
    "p2": "We confirm your order", "p2t": "We tell you what is available and how to arrange delivery.",
    "p3": "Share the joy", "p3t": "Open it at home and bring the lupin to the table.",
    "s6.h": "Let's <em>talk</em>",
    "s6.p": "Leave your details and we will get back to you soon. You can also message us directly on WhatsApp.",
    "f.nome": "Name", "f.email": "Email", "f.tel": "WhatsApp", "f.msg": "What would you like to order?", "f.enviar": "Send",
    "foot1": "Cultured lupin cheese from Ecuador. Contains lupin.",
    "foot2": "© <span data-ano></span> Kusisqa · Ecuador",
    "wa.default": "Hi Kusisqa! I'd like to place an order.",
    "wa.prod": "Hi Kusisqa! I'd like to order the {n} cheese.",
    "wa.snk": "Hi Kusisqa! Are the chocho snacks available?",
    "form.invalid": "Please check the highlighted fields.",
    "form.sending": "Sending…",
    "form.ok": "Thanks, we got your message. We will be in touch soon.",
    "form.fail": "We could not send it right now. Please message us on WhatsApp.",
  };
  const ES = {
    "menu.open": "Abrir menú", "menu.close": "Cerrar menú",
    "wa.default": "¡Hola Kusisqa! Quiero hacer un pedido.",
    "wa.prod": "¡Hola Kusisqa! Quiero pedir el queso {n}.",
    "wa.snk": "¡Hola Kusisqa! ¿Tienen disponibles los snacks de chocho?",
    "form.invalid": "Revisa los campos destacados.",
    "form.sending": "Enviando…",
    "form.ok": "Recibimos tu mensaje. Pronto te responderemos.",
    "form.fail": "No fue posible enviarlo ahora. Escríbenos por WhatsApp.",
  };
  const metaDesc = document.querySelector('meta[name="description"]');
  const ogT = document.querySelector('meta[property="og:title"]');
  const ogD = document.querySelector('meta[property="og:description"]');
  const html = (el) => el.dataset.es === undefined && (el.dataset.es = el.innerHTML);
  const nodes = [...document.querySelectorAll("[data-i18n]")];
  nodes.forEach(html);
  const aria = [...document.querySelectorAll("[data-i18n-aria]")];
  aria.forEach((el) => (el.dataset.esAria = el.getAttribute("aria-label")));
  const es = { title: document.title, desc: metaDesc ? metaDesc.content : "" };

  let lang = "es";
  try { lang = localStorage.getItem("kusisqa-lang") || ((navigator.language || "es").toLowerCase().startsWith("en") ? "en" : "es"); } catch (e) {}

  function t(k, v) {
    let s = (lang === "en" ? EN[k] : ES[k]) ?? ES[k] ?? "";
    if (v) for (const [a, b] of Object.entries(v)) s = s.replace(`{${a}}`, b);
    return s;
  }
  function aplicar(novo, guardar) {
    lang = novo === "en" ? "en" : "es";
    document.documentElement.lang = lang;
    nodes.forEach((el) => { el.innerHTML = lang === "en" ? EN[el.dataset.i18n] ?? el.dataset.es : el.dataset.es; });
    aria.forEach((el) => el.setAttribute("aria-label", lang === "en" ? EN[el.dataset.i18nAria] ?? el.dataset.esAria : el.dataset.esAria));
    const ti = lang === "en" ? EN.title : es.title, de = lang === "en" ? EN.desc : es.desc;
    document.title = ti;
    if (metaDesc) metaDesc.content = de;
    if (ogT) ogT.content = ti;
    if (ogD) ogD.content = de;
    document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));
    document.querySelectorAll(".idioma button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if (guardar) { try { localStorage.setItem("kusisqa-lang", lang); } catch (e) {} }
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }
  window.i18n = { t, get lang() { return lang; } };
  document.querySelectorAll(".idioma button").forEach((b) => b.addEventListener("click", () => aplicar(b.dataset.lang, true)));
  aplicar(lang, false);
})();
