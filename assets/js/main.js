/* =========================================================
   PÚRPURA MARKETING · Interacciones
   Los datos de contacto NO se editan aquí: vienen del panel (archivo _data/general.yml).
   ========================================================= */
(function () {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let DATA = {};
  try { DATA = JSON.parse($("#site-data").textContent); } catch (e) { DATA = {}; }
  const waNumber = String(DATA.whatsapp || "").replace(/\D/g, "");

  /* Medición: envía eventos a Google Analytics y al píxel de Meta si están configurados */
  function track(name) {
    try {
      if (typeof window.gtag === "function") window.gtag("event", name === "Lead" ? "generate_lead" : "contact", { method: name });
      if (typeof window.fbq === "function") window.fbq("track", name);
    } catch (e) { /* sin medición */ }
  }

  /* ---------- Header: estado al hacer scroll + enlace activo ---------- */
  function initHeader() {
    const header = $("#header");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const links = $$(".nav a");
    const sections = ["nosotros", "planes", "proyectos", "contacto"].map(id => document.getElementById(id)).filter(Boolean);
    if (!("IntersectionObserver" in window)) return;
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Menú móvil ---------- */
  function initMobileMenu() {
    const header = $("#header"), burger = $("#burger"), menu = $("#mobileMenu");
    const setOpen = open => {
      header.classList.toggle("menu-open", open);
      menu.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.setAttribute("aria-hidden", !open);
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
    $$("a", menu).forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("is-open")) setOpen(false); });
    window.addEventListener("resize", () => { if (window.innerWidth > 900 && menu.classList.contains("is-open")) setOpen(false); });
  }

  /* ---------- Hero: título palabra por palabra, pausa y ahorro de batería ---------- */
  function initHero() {
    const h1 = $("#heroTitle");
    let i = 0;
    [...h1.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "word";
          const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
          w.appendChild(inner); frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        const cls = child.className;
        const parts = child.textContent.split(/\s+/).filter(Boolean);
        parts.forEach((part, idx) => {
          const w = document.createElement("span"); w.className = "word";
          const inner = document.createElement("span"); inner.textContent = part; inner.className = cls; inner.style.setProperty("--i", i++);
          w.appendChild(inner); child.before(w);
          if (idx < parts.length - 1) child.before(document.createTextNode(" "));
        });
        child.remove();
      }
    });

    const hero = $(".hero"), btn = $("#heroToggle");
    btn.addEventListener("click", () => {
      const paused = hero.classList.toggle("is-paused");
      btn.setAttribute("aria-pressed", paused);
      btn.setAttribute("aria-label", paused ? "Reanudar animación de fondo" : "Pausar animación de fondo");
    });
    if (reduceMotion) { hero.classList.add("is-paused"); btn.setAttribute("aria-pressed", true); }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => hero.classList.toggle("is-offscreen", !e.isIntersecting)).observe(hero);
    }
  }

  /* ---------- Aparición al hacer scroll ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("is-visible")); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Preseleccionar el plan en el formulario ---------- */
  function selectPlan(name) {
    const sel = $("#f-plan");
    if (!sel || !name) return;
    const opt = [...sel.options].find(o => o.value === name || o.textContent.trim() === name);
    if (opt) { sel.value = opt.value; sel.closest(".field").classList.remove("has-error"); }
  }
  function initPlans() {
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-plan]");
      if (b) selectPlan(b.dataset.plan);
    });
  }

  /* ---------- Carrusel de proyectos ---------- */
  function initProjects() {
    const track = $("#projectsTrack"), prev = $("#projPrev"), next = $("#projNext");
    if (!track) return;
    const step = () => { const card = $(".project", track); return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 24) : 300; };
    const update = () => {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    track.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); prev.click(); }
    });
    update();

    // Arrastrar con el mouse (en celulares se usa el deslizamiento nativo)
    let down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.target.closest("button")) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener("pointermove", e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
      track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove("is-dragging");
        const s = step();
        track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: "smooth" });
      }
    });
    track.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    // Detalle de cada proyecto
    $$(".project").forEach(card => {
      const tpl = $(".project__detail", card);
      $(".project__more", card).addEventListener("click", () => { if (tpl) openModal(tpl.content.cloneNode(true)); });
    });
  }

  /* ---------- Cinta infinita ---------- */
  function initMarquee() {
    $$(".marquee__row").forEach(row => {
      const originals = [...row.children];
      originals.forEach(c => {
        const copy = c.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        copy.removeAttribute("role");
        row.appendChild(copy);
      });
    });
  }

  /* ---------- Slider "Cómo trabajamos" ---------- */
  function initSteps() {
    const steps = $$(".step"), dotsWrap = $("#stepDots"), box = $("#steps");
    if (!steps.length) return;
    let current = 0, timer = null, visible = true;
    steps.forEach((s, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "dot" + (i === 0 ? " is-active" : "");
      d.setAttribute("aria-label", "Etapa " + (i + 1));
      d.addEventListener("click", () => { go(i); restart(); });
      dotsWrap.appendChild(d);
    });
    const dots = $$(".dot", dotsWrap);
    function go(i) {
      current = (i + steps.length) % steps.length;
      steps.forEach((s, k) => { s.classList.toggle("is-active", k === current); s.setAttribute("aria-hidden", k !== current); });
      dots.forEach((d, k) => { d.classList.toggle("is-active", k === current); d.setAttribute("aria-current", k === current ? "step" : "false"); });
    }
    const start = () => { stop(); if (!reduceMotion && visible) timer = setInterval(() => go(current + 1), 6000); };
    const stop = () => clearInterval(timer);
    const restart = () => start();
    $("#stepPrev").addEventListener("click", () => { go(current - 1); restart(); });
    $("#stepNext").addEventListener("click", () => { go(current + 1); restart(); });
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", start);
    box.addEventListener("focusin", stop);
    let x0 = null;
    box.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
    box.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(current + (dx < 0 ? 1 : -1)); restart(); }
      x0 = null;
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(box);
    }
    go(0); start();
  }

  /* ---------- Palabra animada ("Hablemos") ---------- */
  function initTalk() {
    const el = $("#talk");
    if (!el) return;
    const text = el.textContent.trim();
    el.textContent = "";
    el.style.setProperty("--len", Math.max(text.length, 4));
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.textContent = ch === " " ? " " : ch;
      s.style.setProperty("--i", i);
      el.appendChild(s);
    });
  }

  /* ---------- Ventana modal ---------- */
  let lastFocus = null;
  const modal = $("#modal");
  function openModal(content) {
    lastFocus = document.activeElement;
    const body = $("#modalBody");
    body.innerHTML = "";
    body.appendChild(content);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    document.body.classList.add("modal-open");
    setTimeout(() => $(".modal__close", modal).focus(), 50);
  }
  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.body.classList.remove("modal-open");
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function initModal() {
    modal.addEventListener("click", e => {
      if (e.target.closest("[data-close]")) closeModal();
    });
    document.addEventListener("keydown", e => {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "Tab") {
        const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', modal);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    const tpl = $("#privacyTpl");
    $$("[data-open-privacy]").forEach(b => b.addEventListener("click", () => openModal(tpl.content.cloneNode(true))));
  }

  /* ---------- Formulario ---------- */
  function initForm() {
    const form = $("#contactForm");
    if (!form) return;
    const status = $("#formStatus"), privacy = $("#f-privacy"), btn = $("#submitBtn"), btnLabel = $("span", btn);
    const rules = {
      nombre:   v => v.trim().length >= 2,
      whatsapp: v => /^\+?[\d\s-]{7,}$/.test(v.trim()) && v.replace(/\D/g, "").length >= 7,
      email:    v => v.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
      plan:     v => v !== ""
    };
    const validateField = input => {
      const rule = rules[input.name];
      if (!rule) return true;
      const ok = rule(input.value);
      input.closest(".field").classList.toggle("has-error", !ok);
      input.setAttribute("aria-invalid", !ok);
      return ok;
    };
    $$("input, select, textarea", form).forEach(el => {
      el.addEventListener("blur", () => validateField(el));
      el.addEventListener("input", () => { const f = el.closest(".field"); if (f && f.classList.contains("has-error")) validateField(el); });
      el.addEventListener("change", () => { const f = el.closest(".field"); if (f && f.classList.contains("has-error")) validateField(el); });
    });
    privacy.addEventListener("change", () => $("#privacyCheck").classList.toggle("has-error", !privacy.checked));

    const validateAll = () => {
      let ok = true, first = null;
      Object.keys(rules).forEach(name => {
        const el = form.elements[name];
        if (el && !validateField(el)) { ok = false; first = first || el; }
      });
      if (!privacy.checked) { $("#privacyCheck").classList.add("has-error"); ok = false; first = first || privacy; }
      if (first) first.focus();
      return ok;
    };
    const values = () => ({
      nombre: form.elements.nombre.value.trim(),
      clinica: form.elements.clinica.value.trim(),
      whatsapp: form.elements.whatsapp.value.trim(),
      email: form.elements.email.value.trim(),
      plan: form.elements.plan.value,
      mensaje: form.elements.mensaje.value.trim()
    });
    const summary = d =>
      `Nombre: ${d.nombre}\nClínica / consultorio: ${d.clinica || "-"}\nWhatsApp: ${d.whatsapp}\nCorreo: ${d.email || "-"}\nPlan: ${d.plan}` +
      (d.mensaje ? `\n\n${d.mensaje}` : "");
    const show = (msg, ok) => { status.textContent = msg; status.className = "form__status " + (ok ? "is-ok" : "is-err"); };
    const setBusy = busy => { btn.disabled = busy; btnLabel.textContent = busy ? "Enviando…" : "Enviar mensaje"; };

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!validateAll()) { show("Revisa los campos marcados en rojo.", false); return; }
      if (form.elements.botcheck.checked) return; // antispam
      const d = values();

      if (DATA.web3formsKey) {
        setBusy(true);
        try {
          const payload = {
            access_key: DATA.web3formsKey,
            subject: `${DATA.asunto || "Nuevo contacto web"} – ${d.nombre} (${d.plan})`,
            from_name: "Web Púrpura Marketing",
            "Nombre": d.nombre,
            "Clínica o consultorio": d.clinica || "-",
            "WhatsApp": d.whatsapp,
            "Plan de interés": d.plan,
            "Mensaje": d.mensaje || "-",
            botcheck: false
          };
          if (d.email) payload.email = d.email;
          const res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(payload)
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || json.success === false) throw new Error(json.message || "error");
          form.reset();
          show("¡Gracias! Recibimos tu mensaje y te escribiremos muy pronto por WhatsApp.", true);
          track("Lead");
        } catch (err) {
          show("No pudimos enviar el mensaje. Escríbenos por WhatsApp o a " + DATA.email, false);
        } finally {
          setBusy(false);
        }
      } else {
        // Respaldo mientras no se configure Web3Forms: abre el correo del visitante con el mensaje listo
        const subject = encodeURIComponent(`Nuevo contacto web – ${d.nombre} (${d.plan})`);
        window.location.href = `mailto:${DATA.email}?subject=${subject}&body=${encodeURIComponent(summary(d))}`;
        show("Abrimos tu aplicación de correo con el mensaje listo: solo presiona «Enviar». Si no se abrió, usa el botón de WhatsApp.", true);
        track("Contact");
      }
    });

    const waBtn = $("#waBtn");
    if (waBtn) waBtn.addEventListener("click", () => {
      if (!validateAll()) { show("Revisa los campos marcados en rojo.", false); return; }
      const text = encodeURIComponent("Hola Púrpura Marketing, quiero información.\n\n" + summary(values()));
      window.open(`https://wa.me/${waNumber}?text=${text}`, "_blank", "noopener");
      show("Abrimos WhatsApp con tu mensaje listo para enviar.", true);
      track("Contact");
    });
  }

  /* ---------- WhatsApp: botón flotante y medición de clics ---------- */
  function initWhatsApp() {
    $$("[data-wa]").forEach(a => a.addEventListener("click", () => track("Contact")));
    const fab = $("#waFloat"), hero = $(".hero");
    if (!fab || !hero) return;
    // Se muestra después de la portada y se oculta en Contacto (ahí ya están los botones de WhatsApp)
    let inContact = false;
    const onScroll = () => fab.classList.toggle("is-visible", window.scrollY > hero.offsetHeight * 0.6 && !inContact);
    const contact = $("#contacto");
    if (contact && "IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { inContact = e.isIntersecting; onScroll(); }, { threshold: 0.2 }).observe(contact);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Cursor personalizado (solo con mouse) ---------- */
  function initCursor() {
    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ring = $(".cursor"), dot = $(".cursor-dot"), label = $("span", ring);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, running = false;
    const loop = () => {
      rx += (x - rx) * .18; ry += (y - ry) * .18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      if (Math.abs(x - rx) > .1 || Math.abs(y - ry) > .1) requestAnimationFrame(loop); else running = false;
    };
    document.addEventListener("mousemove", e => {
      x = e.clientX; y = e.clientY;
      document.body.classList.add("has-cursor");
      dot.style.transform = `translate(${x}px, ${y}px)`;
      const t = e.target;
      const labelEl = t.closest("[data-cursor]");
      const zone = t.closest("[data-cursor-zone]");
      const interactive = t.closest("a, button, input, select, textarea, label");
      if (labelEl) { label.textContent = labelEl.dataset.cursor; ring.classList.add("is-label"); ring.classList.remove("is-hover"); }
      else if (zone && !interactive) { label.textContent = zone.dataset.cursorZone; ring.classList.add("is-label"); ring.classList.remove("is-hover"); }
      else { ring.classList.remove("is-label"); ring.classList.toggle("is-hover", !!interactive); }
      ring.classList.toggle("on-dark", !!t.closest(".hero, .process, .footer, .plan"));
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
    document.addEventListener("mouseleave", () => document.body.classList.remove("has-cursor"));
  }

  /* ---------- Inicio ---------- */
  const start = () => {
    initHeader();
    initMobileMenu();
    initHero();
    initReveal();
    initPlans();
    initProjects();
    initMarquee();
    initSteps();
    initTalk();
    initModal();
    initForm();
    initWhatsApp();
    initCursor();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
