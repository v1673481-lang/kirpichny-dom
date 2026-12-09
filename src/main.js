/* Кирпичный Дом — interactions.
   Lenis (smooth scroll) + GSAP/ScrollTrigger (reveals, the dealt moment) + Motion (micro-interactions).
   Loaded as a classic script after the vendor bundles. */

const Motion = window.Motion ?? {};
const animate = Motion.animate;
const stagger = Motion.stagger;
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Smooth scroll (Lenis) ---------- */
let lenis = null;

if (window.Lenis && !prefersReduced) {
  lenis = new window.Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.8,
  });

  const lenisRaf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(lenisRaf);
  };
  requestAnimationFrame(lenisRaf);
}

/** Scroll to an element, leaving room for the fixed header. */
function scrollToTarget(target) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: -84, duration: 1.15 });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top, behavior: prefersReduced ? "auto" : "smooth" });
}

/* ---------- 2. Header state ---------- */
const header = document.querySelector(".site-header");
const onScroll = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 12);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- 3. Mobile menu ---------- */
const menuToggle = document.querySelector("[data-menu-toggle]");
const mainNav = document.getElementById("mainNav");

function closeMenu() {
  if (!menuToggle || !mainNav || !mainNav.classList.contains("is-open")) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Открыть меню");
  mainNav.classList.remove("is-open");
}

menuToggle?.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
  menuToggle.setAttribute("aria-label", open ? "Открыть меню" : "Закрыть меню");
  mainNav?.classList.toggle("is-open", !open);
});

/* ---------- 4. Contact popover: phone → WhatsApp / Telegram ---------- */
const popover = document.getElementById("contactPopover");
const contactTriggers = [...document.querySelectorAll("[data-contact-toggle]")];
let popoverReturnFocus = null;

function openPopover(trigger) {
  if (!popover) return;
  popoverReturnFocus = trigger ?? document.activeElement;
  popover.hidden = false;
  contactTriggers.forEach((t) => t.setAttribute("aria-expanded", "true"));
  if (lenis) lenis.stop();
  const first = popover.querySelector(".contact-option");
  requestAnimationFrame(() => first?.focus({ preventScroll: true }));
  document.addEventListener("keydown", onPopoverKeydown);
  document.addEventListener("pointerdown", onPopoverOutside, true);
  animate?.(popover, { opacity: [0, 1], y: [-6, 0] }, { duration: 0.18, ease: "easeOut" });
}

function closePopover(restoreFocus = false) {
  if (!popover || popover.hidden) return;
  popover.hidden = true;
  contactTriggers.forEach((t) => t.setAttribute("aria-expanded", "false"));
  if (lenis) lenis.start();
  document.removeEventListener("keydown", onPopoverKeydown);
  document.removeEventListener("pointerdown", onPopoverOutside, true);
  if (restoreFocus) popoverReturnFocus?.focus?.({ preventScroll: true });
}

function onPopoverKeydown(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    closePopover(true);
    return;
  }
  if (event.key !== "Tab" || !popover) return;
  const focusables = [...popover.querySelectorAll("a, button")].filter((el) => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function onPopoverOutside(event) {
  if (!popover) return;
  if (popover.contains(event.target)) return;
  if (contactTriggers.some((t) => t.contains(event.target))) return;
  closePopover();
}

contactTriggers.forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    if (popover && !popover.hidden) closePopover(true);
    else openPopover(trigger);
  });
});

document.querySelectorAll("[data-contact-close]").forEach((btn) => {
  btn.addEventListener("click", () => closePopover(true));
});

/* ---------- 5. In-page anchors ---------- */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href");
    if (!id || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    closePopover();
    scrollToTarget(target);
    history.replaceState(null, "", id);
  });
});

/* ---------- 6. Catalogue tabs ---------- */
const catalogRoot = document.querySelector("[data-catalog-items]");
const catalogTabs = [...document.querySelectorAll("[data-tab]")];

const CATALOG = {
  brick: [
    { name: "Кирпич", note: "Лицевой, строительный, силикатный, огнеупорный" },
    { name: "Материалы для кладки", note: "Растворы, клеи и защита кирпича" },
    { name: "Цемент", note: "Для кладочных и строительных работ" },
    { name: "Сухие смеси", note: "Для частных и профессиональных объектов" },
    { name: "Жаростойкие смеси", note: "Серия «ТЕРРАКОТ»" },
  ],
  blocks: [
    { name: "Газобетон", note: "Газобетонные и газосиликатные блоки" },
    { name: "Французский камень", note: "Шлакоблок и бетонные изделия" },
    { name: "Искусственный камень", note: "Коллекции «Интеркам»" },
    { name: "Тротуарная плитка", note: "Для двора, дорожек и площадок" },
  ],
  wood: [
    { name: "Пиломатериалы", note: "Для кровли, перекрытий и отделки" },
    { name: "Печное литьё", note: "Элементы для печей и каминов" },
    { name: "Сертификация", note: "Продукция сопровождается сертификатами" },
  ],
};

function renderCatalog(key) {
  if (!catalogRoot) return;
  const items = CATALOG[key] ?? CATALOG.brick;
  catalogRoot.innerHTML = items
    .map(
      (item, i) => `<a class="catalog-item" href="#request">
        <span class="catalog-item__num">${String(i + 1).padStart(2, "0")}</span>
        <span class="catalog-item__text"><b>${item.name}</b><small>${item.note}</small></span>
        <span class="catalog-item__arrow" aria-hidden="true">↗</span>
      </a>`,
    )
    .join("");

  if (!prefersReduced) {
    animate?.(
      catalogRoot.querySelectorAll(".catalog-item"),
      { opacity: [0, 1], y: [8, 0] },
      { duration: 0.36, delay: stagger?.(0.045) ?? 0, ease: [0.22, 0.61, 0.36, 1] },
    );
  }
}

const catalogPanel = document.getElementById("catalog-panel");

function selectTab(tab, moveFocus = false) {
  catalogTabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
  });
  if (catalogPanel) catalogPanel.setAttribute("aria-labelledby", tab.id);
  renderCatalog(tab.dataset.tab);
  if (moveFocus) tab.focus();
}

catalogTabs.forEach((tab, index) => {
  tab.tabIndex = index === 0 ? 0 : -1;
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const keys = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const step = keys[event.key];
    const next =
      step === -Infinity
        ? 0
        : step === Infinity
          ? catalogTabs.length - 1
          : (index + step + catalogTabs.length) % catalogTabs.length;
    selectTab(catalogTabs[next], true);
  });
});
renderCatalog("brick");

/* ---------- 7. Search overlay ---------- */
const searchOverlay = document.querySelector("[data-search-overlay]");
const searchInput = document.querySelector("[data-search-input]");
const searchResults = document.querySelector("[data-search-results]");
const openSearchBtn = document.querySelector("[data-open-search]");
const closeSearchBtn = document.querySelector("[data-close-search]");
let searchReturnFocus = null;

const ALL_PRODUCTS = Object.values(CATALOG).flat();

function renderSearch(query = "") {
  if (!searchResults) return;
  const q = query.trim().toLowerCase();
  const list = q ? ALL_PRODUCTS.filter((p) => `${p.name} ${p.note}`.toLowerCase().includes(q)) : ALL_PRODUCTS;
  searchResults.innerHTML = list.length
    ? list
        .map(
          (p) => `<a class="search-result" href="#request"><span>${p.name}</span><small>${p.note}</small></a>`,
        )
        .join("")
    : `<p class="search-empty">Такого раздела нет в коротком списке. Напишите нам, подскажем по наличию.</p>`;
}

function openSearch() {
  if (!searchOverlay) return;
  searchReturnFocus = document.activeElement;
  searchOverlay.hidden = false;
  renderSearch("");
  if (lenis) lenis.stop();
  requestAnimationFrame(() => searchInput?.focus());
  document.addEventListener("keydown", onSearchKeydown);
}

function closeSearch() {
  if (!searchOverlay || searchOverlay.hidden) return;
  searchOverlay.hidden = true;
  if (lenis) lenis.start();
  document.removeEventListener("keydown", onSearchKeydown);
  searchReturnFocus?.focus?.({ preventScroll: true });
}

function onSearchKeydown(event) {
  if (event.key === "Escape") closeSearch();
}

openSearchBtn?.addEventListener("click", openSearch);
closeSearchBtn?.addEventListener("click", closeSearch);
searchOverlay?.addEventListener("pointerdown", (event) => {
  if (event.target === searchOverlay) closeSearch();
});
searchInput?.addEventListener("input", (event) => renderSearch(event.target.value));
searchResults?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeSearch();
});

/* ---------- 8. Quote form (front-end demonstration only) ---------- */
const quoteForm = document.querySelector("[data-quote-form]");

function setFieldError(form, name, message) {
  const node = form.querySelector(`[data-error-for="${name}"]`);
  if (node) node.textContent = message ?? "";
  const field = form.elements[name];
  if (field && field.setAttribute) {
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }
}

quoteForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = quoteForm;
  let firstInvalid = null;

  if (form.elements.name.value.trim().length < 2) {
    setFieldError(form, "name", "Укажите имя, хотя бы два символа");
    firstInvalid ??= form.elements.name;
  } else setFieldError(form, "name", "");

  const digits = form.elements.phone.value.replace(/[^\d]/g, "");
  if (digits.length < 10) {
    setFieldError(form, "phone", "Введите номер полностью, не меньше 10 цифр");
    firstInvalid ??= form.elements.phone;
  } else setFieldError(form, "phone", "");

  if (!form.elements.consent.checked) {
    setFieldError(form, "consent", "Без согласия мы не можем принять заявку");
    firstInvalid ??= form.elements.consent;
  } else setFieldError(form, "consent", "");

  if (firstInvalid) {
    firstInvalid.focus({ preventScroll: false });
    return;
  }

  const success = form.querySelector(".form-success");
  if (success) {
    success.hidden = false;
    animate?.(success, { opacity: [0, 1] }, { duration: 0.24, ease: "easeOut" });
  }
});

quoteForm?.querySelector("[data-form-reset]")?.addEventListener("click", () => {
  quoteForm.reset();
  quoteForm.querySelector(".form-success").hidden = true;
  quoteForm.elements.name.focus();
});

/* ---------- 9. Reveals and the dealt moment (GSAP + ScrollTrigger) ---------- */
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

if (gsap && ScrollTrigger && !prefersReduced) {
  gsap.registerPlugin(ScrollTrigger);

  ScrollTrigger.batch("[data-reveal]", {
    start: "top 90%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.07,
        overwrite: true,
      }),
  });

  /* The dealt moment: the brick texture develops out of grey as it arrives. */
  const momentPhoto = document.querySelector("[data-moment-photo] img");
  if (momentPhoto) {
    gsap.fromTo(
      momentPhoto,
      { filter: "grayscale(1) brightness(1.14) contrast(0.84)", scale: 1.05 },
      {
        filter: "grayscale(0) brightness(1) contrast(1)",
        scale: 1,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: momentPhoto, start: "top 80%", once: true },
      },
    );
  }

  gsap.to(".hero-photo picture", {
    yPercent: 3,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 },
  });

  if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
} else {
  /* No GSAP (blocked bundle, old browser): show every revealed block at once. */
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    el.style.opacity = "1";
  });
}

/* ---------- 10. Pointer micro-interactions (Motion) ---------- */
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (canHover && !prefersReduced) {
  document.querySelectorAll("[data-magnetic-card]").forEach((card) => {
    let controls = null;
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      controls?.stop?.();
      controls = animate?.(
        card,
        { rotateX: -y * 1.6, rotateY: x * 1.9 },
        { duration: 0.35, ease: [0.22, 0.61, 0.36, 1] },
      );
    });
    card.addEventListener("pointerleave", () => {
      controls?.stop?.();
      controls = animate?.(card, { rotateX: 0, rotateY: 0 }, { duration: 0.5, ease: "easeOut" });
    });
  });

  document.querySelectorAll(".button--primary, .map-link").forEach((btn) => {
    btn.addEventListener("pointerdown", () => animate?.(btn, { scale: 0.975 }, { duration: 0.12 }));
    btn.addEventListener("pointerup", () =>
      animate?.(btn, { scale: 1 }, { duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }),
    );
    btn.addEventListener("pointerleave", () => animate?.(btn, { scale: 1 }, { duration: 0.2 }));
  });
}

/* ---------- 11. FAQ micro-animation ---------- */
document.querySelectorAll(".faq-item").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open || prefersReduced) return;
    animate?.(item.querySelector("p"), { opacity: [0, 1], y: [-5, 0] }, { duration: 0.2 });
  });
});
