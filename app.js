(() => {
  const root = document.documentElement;
  const body = document.body;
  const header = document.querySelector(".site-header");
  const progress = document.getElementById("scrollProgress");
  const menuButton = document.getElementById("menuButton");
  const mobileNav = document.getElementById("mobileNav");
  const cursor = document.querySelector(".cursor-orb");
  const langButtons = document.querySelectorAll("[data-lang-button]");
  const translated = document.querySelectorAll("[data-es][data-en]");
  const navLinks = document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-nav a[href^="#"]');

  const preferredLanguage = () => {
    try {
      const saved = localStorage.getItem("portfolio-language");
      if (saved === "es" || saved === "en") return saved;
    } catch (_) {}
    return navigator.language && navigator.language.toLowerCase().startsWith("en") ? "en" : "es";
  };

  const setLanguage = (language) => {
    const lang = language === "en" ? "en" : "es";
    root.lang = lang;

    translated.forEach((node) => {
      const value = node.getAttribute("data-" + lang);
      if (value !== null) node.textContent = value;
    });

    langButtons.forEach((button) => {
      const active = button.getAttribute("data-lang-button") === lang;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    try {
      localStorage.setItem("portfolio-language", lang);
    } catch (_) {}
  };

  langButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.getAttribute("data-lang-button")));
  });

  setLanguage(preferredLanguage());

  const closeMenu = () => {
    if (!menuButton || !mobileNav) return;
    menuButton.setAttribute("aria-expanded", "false");
    mobileNav.classList.remove("is-open");
    body.classList.remove("menu-open");
  };

  if (menuButton && mobileNav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      menuButton.setAttribute("aria-label", root.lang === "en" ? (open ? "Open menu" : "Close menu") : (open ? "Abrir menú" : "Cerrar menú"));
      mobileNav.classList.toggle("is-open", !open);
      body.classList.toggle("menu-open", !open);
    });

    mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const updateScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (scrollTop / max) * 100));
    if (progress) progress.style.width = pct + "%";
    if (header) header.classList.toggle("is-scrolled", scrollTop > 12);
  };

  let scrollTicking = false;
  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateScroll();
      scrollTicking = false;
    });
  }, { passive: true });
  updateScroll();

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.08
    });

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const sectionIds = ["work", "capabilities", "experience", "about", "projects", "contact"];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (!visible.length) return;
      const activeId = visible[0].target.id;

      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === "#" + activeId;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    }, {
      rootMargin: "-35% 0px -50% 0px",
      threshold: [0, 0.1, 0.3, 0.6]
    });

    sections.forEach((section) => navObserver.observe(section));
  }

  if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener("pointermove", (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
    }, { passive: true });

    const animateCursor = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      cursor.style.transform = "translate3d(" + currentX + "px," + currentY + "px,0)";
      requestAnimationFrame(animateCursor);
    };
    animateCursor();
  }

  const heroVisual = document.querySelector(".portrait-frame");
  if (heroVisual && !reduceMotion && window.matchMedia("(min-width: 861px)").matches) {
    let parallaxTicking = false;
    const updateParallax = () => {
      const amount = Math.min(22, window.scrollY * 0.035);
      heroVisual.style.transform = "translate3d(0," + amount + "px,0)";
      parallaxTicking = false;
    };

    window.addEventListener("scroll", () => {
      if (parallaxTicking) return;
      parallaxTicking = true;
      requestAnimationFrame(updateParallax);
    }, { passive: true });
  }
})();



(() => {
  const hero = document.querySelector(".hero-v3");
  const media = hero?.querySelector(".hero-v3-media");
  const name = hero?.querySelector(".hero-v3-name");
  if (!hero || !media || !name) return;

  document.body.classList.add("hero-v3-ready");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduceMotion) return;

  const head = media.querySelector(".hero-v3-head");
  let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  let hy = 0, hx = 0, hty = 0, htx = 0;

  const render = () => {
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    hy += (hty - hy) * 0.09;
    hx += (htx - hx) * 0.09;
    if (head) {
      head.style.setProperty("--hry", hy.toFixed(2) + "deg");
      head.style.setProperty("--hrx", hx.toFixed(2) + "deg");
      head.style.setProperty("--htx", (hy * 0.5).toFixed(2) + "px");
    }
    media.style.setProperty("--mx", mx.toFixed(2) + "px");
    media.style.setProperty("--my", my.toFixed(2) + "px");
    name.style.setProperty("--nx", (-mx * 0.22).toFixed(2) + "px");
    if (Math.abs(tx - mx) > .05 || Math.abs(ty - my) > .05 || Math.abs(hty - hy) > .02 || Math.abs(htx - hx) > .02) raf = requestAnimationFrame(render);
    else raf = 0;
  };

  if (finePointer) {
    hero.addEventListener("pointermove", (event) => {
      const r = hero.getBoundingClientRect();
      tx = (((event.clientX - r.left) / r.width) - .5) * 12;
      ty = (((event.clientY - r.top) / r.height) - .5) * 8;
      // La cabeza se orienta hacia el cursor, tomando como referencia el centro del retrato.
      const m = media.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (event.clientX - (m.left + m.width / 2)) / (r.width * 0.45)));
      const ny = Math.max(-1, Math.min(1, (event.clientY - (m.top + m.height * 0.2)) / (r.height * 0.5)));
      hty = nx * 9;
      htx = -ny * 5;
      if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });

    hero.addEventListener("pointerleave", () => {
      tx = 0; ty = 0; hty = 0; htx = 0;
      if (!raf) raf = requestAnimationFrame(render);
    });
  }

  let ticking = false;
  const onScroll = () => {
    const r = hero.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
    media.style.setProperty("--scroll", (p * 18).toFixed(2) + "px");
    name.style.setProperty("--scroll-name", (p * -12).toFixed(2) + "px");
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();
})();


(() => {
  const button = document.getElementById("speakButton");
  const status = document.getElementById("voiceStatus");
  const media = document.querySelector(".hero-v3-media");
  if (!button || !status || !media) return;

  const supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  if (!supported) {
    button.disabled = true;
    status.textContent = document.documentElement.lang === "en"
      ? "Voice is not available in this browser"
      : "La voz no está disponible en este navegador";
    return;
  }

  const scripts = {
    es: "Hola, soy Cristina. Trabajo como Business Process Analyst, especializada en Data y Business Intelligence. Me gusta conectar datos, procesos y necesidades de negocio para construir soluciones claras, útiles y mantenibles. Si quieres, puedes seguir explorando mis proyectos y mi experiencia en esta web.",
    en: "Hi, I'm Cristina. I work as a Business Process Analyst, specializing in Data and Business Intelligence. I enjoy connecting data, processes and business needs to build clear, useful and maintainable solutions. You can keep exploring my projects and experience throughout this site."
  };

  const stopSpeaking = () => {
    speechSynthesis.cancel();
    button.setAttribute("aria-pressed", "false");
    media.classList.remove("is-speaking");
    status.textContent = document.documentElement.lang === "en" ? "Tap to hear me" : "Pulsa para escucharme";
  };

  button.addEventListener("click", () => {
    const alreadySpeaking = button.getAttribute("aria-pressed") === "true";
    if (alreadySpeaking) {
      stopSpeaking();
      return;
    }

    speechSynthesis.cancel();
    const lang = document.documentElement.lang === "en" ? "en" : "es";
    const utterance = new SpeechSynthesisUtterance(scripts[lang]);
    utterance.lang = lang === "en" ? "en-GB" : "es-ES";
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    const voices = speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang?.toLowerCase().startsWith(lang));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => {
      button.setAttribute("aria-pressed", "true");
      media.classList.add("is-speaking");
      status.textContent = lang === "en" ? "Speaking · tap to stop" : "Hablando · pulsa para parar";
    };

    utterance.onend = stopSpeaking;
    utterance.onerror = stopSpeaking;

    speechSynthesis.speak(utterance);
  });

  window.addEventListener("pagehide", () => speechSynthesis.cancel());
})();


(() => {
  const card = document.querySelector(".id-card");
  if (!card) return;
  const set = (on) => {
    card.classList.toggle("is-flipped", on);
    card.setAttribute("aria-pressed", on ? "true" : "false");
  };
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine) {
    card.addEventListener("pointerenter", () => set(true));
    card.addEventListener("pointerleave", () => set(false));
  }
  card.addEventListener("click", (event) => {
    if (fine && event.detail > 0) return; // con ratón ya gira al pasar por encima
    set(!card.classList.contains("is-flipped"));
  });
})();

/* Cronograma horizontal */
(function () {
  var tl = document.getElementById('timelineH'); if (!tl) return;
  var items = Array.prototype.slice.call(tl.querySelectorAll('.timeline-item'));
  var cnt = document.getElementById('tlCount'), bar = document.getElementById('tlBar');
  var prev = document.getElementById('tlPrev'), next = document.getElementById('tlNext');
  var cur = 0;
  function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : tl.clientWidth; }
  function paint(i) {
    cur = Math.max(0, Math.min(items.length - 1, i));
    items.forEach(function (it, k) { it.classList.toggle('is-active', k === cur); });
    cnt.textContent = '0' + (cur + 1) + ' / 0' + items.length;
    bar.style.width = ((cur + 1) / items.length * 100) + '%';
    prev.disabled = cur === 0; next.disabled = cur === items.length - 1;
  }
  function go(i) { var k = Math.max(0, Math.min(items.length - 1, i)); tl.scrollTo({ left: items[k].offsetLeft - items[0].offsetLeft, behavior: 'smooth' }); paint(k); }
  var t;
  tl.addEventListener('scroll', function () {
    clearTimeout(t);
    paint(Math.round(tl.scrollLeft / step()));
  }, { passive: true });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  items.forEach(function (it, k) { it.addEventListener('click', function () { if (!moved && k !== cur) go(k); }); });
  tl.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  var down = false, sx = 0, sl = 0, moved = false;
  tl.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = tl.scrollLeft; });
  window.addEventListener('pointermove', function (e) {
    if (!down) return; var dx = e.clientX - sx;
    if (Math.abs(dx) > 5) { moved = true; tl.classList.add('is-drag'); }
    if (moved) tl.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!down) return; down = false;
    if (moved) { tl.classList.remove('is-drag'); go(Math.round(tl.scrollLeft / step())); setTimeout(function () { moved = false; }, 0); }
  });
  paint(0);
})();

/* Herramientas con pruebas */
(function () {
  var dataEl = document.getElementById('toolsData');
  var groups = document.getElementById('toolGroups');
  var proof = document.getElementById('toolProof');
  if (!dataEl || !groups || !proof) return;
  var FAM = JSON.parse(dataEl.textContent);
  var LBL = { ok: ['Verificable hoy', 'Verifiable today'], part: ['Parcial', 'Partial'], wait: ['Próximamente', 'Coming soon'] };
  var all = [], current = null;
  function lang() { return document.documentElement.lang === 'en' ? 1 : 0; }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; }
  FAM.forEach(function (f) {
    var g = el('div'); var h = el('h3'); h.setAttribute('data-es', f.fes); h.setAttribute('data-en', f.fen); h.textContent = lang() ? f.fen : f.fes; g.appendChild(h);
    var row = el('div', 'tool-row');
    f.t.forEach(function (t) {
      var b = el('button', 'tool-btn'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.appendChild(el('i', 'dot d-' + t.s)); b.appendChild(document.createTextNode(t.k));
      b.addEventListener('click', function () { show(t, b); });
      row.appendChild(b); all.push({ t: t, b: b });
    });
    g.appendChild(row); groups.appendChild(g);
  });
  function show(t, b) {
    current = [t, b];
    all.forEach(function (x) { x.b.setAttribute('aria-pressed', x.b === b ? 'true' : 'false'); });
    var L = lang(); proof.textContent = '';
    proof.appendChild(el('div', 'k', LBL[t.s][L]));
    proof.appendChild(el('h4', '', t.k));
    proof.appendChild(el('p', '', L ? t.den : t.des));
    var ul = el('ul');
    t.p.forEach(function (p) {
      var li = el('li'); var tag = (p.tag || '').split('|'); tag = tag[L] || tag[0];
      if (p.u) { var a = el('a', '', L ? p.en : p.es); a.href = p.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a); }
      else { li.className = 'is-soon'; li.appendChild(el('div', '', L ? p.en : p.es)); }
      li.appendChild(el('span', '', tag)); ul.appendChild(li);
    });
    proof.appendChild(ul);
  }
  show(all[4].t, all[4].b);
  new MutationObserver(function () { if (current) show(current[0], current[1]); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();

