/* ML Services — script principal (vanilla JS, sans dépendance) */

// TODO CLIENT : remplacer par le vrai numéro WhatsApp (format international, sans le +)
// Exemple : "33612345678" pour un numéro français 06 12 34 56 78
const WHATSAPP_NUMBER = "33000000000";
const WHATSAPP_MESSAGE = "Bonjour, je souhaite commander...";

document.addEventListener("DOMContentLoaded", () => {
  initWhatsAppLinks();
  initBurgerMenu();
  initFadeInOnScroll();
  initBackToTop();
  initFooterYear();
  initContactForm();
  loadMenu();
  initTestimonialCarousel();
});

/* ---------------- WhatsApp links ---------------- */
function initWhatsAppLinks() {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  document.querySelectorAll("[data-whatsapp-cta]").forEach((el) => {
    el.href = url;
  });
}

/* ---------------- Burger menu ---------------- */
function initBurgerMenu() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("main-nav");
  if (!burger || !nav) return;

  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(isOpen));
    burger.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------------- Fade-in on scroll ---------------- */
function initFadeInOnScroll() {
  const targets = document.querySelectorAll(".fade-in-up");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  targets.forEach((el) => observer.observe(el));
}

/* ---------------- Back to top ---------------- */
function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;

  window.addEventListener("scroll", () => {
    btn.hidden = window.scrollY < 480;
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---------------- Footer year ---------------- */
function initFooterYear() {
  const el = document.getElementById("footer-year");
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------------- Menu (chargé depuis data/menu.json) ---------------- */
let menuData = null;
let activeFilter = "all";

async function loadMenu() {
  try {
    const res = await fetch("data/menu.json");
    menuData = await res.json();
    renderFilters();
    renderDishes();
    renderGallery();
  } catch (err) {
    console.error("Impossible de charger le menu :", err);
  }
}

function renderFilters() {
  const wrap = document.querySelector(".menu-filters");
  if (!wrap || !menuData) return;

  menuData.categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "filter-btn";
    btn.dataset.filter = cat.id;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", "false");
    btn.textContent = cat.label;
    wrap.appendChild(btn);
  });

  wrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    wrap.querySelectorAll(".filter-btn").forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });
    renderDishes();
  });
}

function renderDishes() {
  const grid = document.getElementById("menu-grid");
  if (!grid || !menuData) return;

  const dishes =
    activeFilter === "all"
      ? menuData.dishes
      : menuData.dishes.filter((d) => d.category === activeFilter);

  grid.innerHTML = dishes
    .map(
      (dish) => `
    <article class="dish-card">
      <div class="dish-image">
        <img src="${dish.image}" alt="${escapeHtml(dish.name)}" loading="lazy">
      </div>
      <div class="dish-body">
        <h3>${escapeHtml(dish.name)}</h3>
        <p class="dish-desc">${escapeHtml(dish.description)}</p>
        <p class="dish-price">${dish.price ? formatPrice(dish.price) : "Prix sur demande"}</p>
      </div>
    </article>
  `
    )
    .join("");
}

function formatPrice(price) {
  return `${price.toFixed(2).replace(".", ",")} €`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------- Galerie + Lightbox ---------------- */
function renderGallery() {
  const grid = document.getElementById("gallery-grid");
  if (!grid || !menuData) return;

  // Réutilise les plats du menu comme base de galerie en attendant de vraies photos.
  grid.innerHTML = menuData.dishes
    .map(
      (dish, i) => `
    <button class="gallery-item" data-index="${i}" aria-label="Agrandir la photo de ${escapeHtml(dish.name)}">
      <img src="${dish.image}" alt="${escapeHtml(dish.name)}" loading="lazy">
    </button>
  `
    )
    .join("");

  initLightbox();
}

function initLightbox() {
  const items = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  if (!items.length || !lightbox || !img) return;

  let currentIndex = 0;

  function open(index) {
    currentIndex = index;
    const dish = menuData.dishes[currentIndex];
    img.src = dish.image;
    img.alt = dish.name;
    lightbox.hidden = false;
    closeBtn.focus();
    document.addEventListener("keydown", onKeydown);
  }

  function close() {
    lightbox.hidden = true;
    document.removeEventListener("keydown", onKeydown);
  }

  function show(delta) {
    currentIndex = (currentIndex + delta + menuData.dishes.length) % menuData.dishes.length;
    const dish = menuData.dishes[currentIndex];
    img.src = dish.image;
    img.alt = dish.name;
  }

  function onKeydown(e) {
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(-1);
    if (e.key === "ArrowRight") show(1);
  }

  items.forEach((item) => {
    item.addEventListener("click", () => open(Number(item.dataset.index)));
  });
  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => show(-1));
  nextBtn.addEventListener("click", () => show(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
}

/* ---------------- Carrousel témoignages ---------------- */
function initTestimonialCarousel() {
  const track = document.getElementById("testimonial-track");
  const dotsWrap = document.getElementById("carousel-dots");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  if (!track || !dotsWrap) return;

  const slides = Array.from(track.children);
  let index = 0;
  let autoTimer = null;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `Aller au témoignage ${i + 1}`);
    if (i === 0) dot.classList.add("is-active");
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((s, j) => s.setAttribute("aria-hidden", String(j !== index)));
    dots.forEach((d, j) => d.classList.toggle("is-active", j === index));
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 6000);
  }
  function stopAuto() {
    if (autoTimer) clearInterval(autoTimer);
  }

  prevBtn?.addEventListener("click", () => { prev(); startAuto(); });
  nextBtn?.addEventListener("click", () => { next(); startAuto(); });

  track.parentElement.addEventListener("mouseenter", stopAuto);
  track.parentElement.addEventListener("mouseleave", startAuto);
  track.parentElement.addEventListener("focusin", stopAuto);
  track.parentElement.addEventListener("focusout", startAuto);

  // Navigation clavier sur le carrousel
  track.parentElement.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  });

  startAuto();
}

/* ---------------- Formulaire de contact ---------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const typeSelect = document.getElementById("f-type");
  const dateRow = document.getElementById("date-row");
  const successMsg = document.getElementById("form-success");
  if (!form) return;

  typeSelect.addEventListener("change", () => {
    dateRow.hidden = typeSelect.value !== "evenement";
  });

  const phoneRegex = /^[0-9+\s().-]{6,20}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(input, message) {
    const errorEl = form.querySelector(`[data-error-for="${input.id}"]`);
    if (errorEl) errorEl.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateField(input) {
    if (input.hasAttribute("required") && !input.value.trim()) {
      setError(input, "Ce champ est requis.");
      return false;
    }
    if (input.id === "f-tel" && input.value && !phoneRegex.test(input.value)) {
      setError(input, "Numéro de téléphone invalide.");
      return false;
    }
    if (input.id === "f-email" && input.value && !emailRegex.test(input.value)) {
      setError(input, "Adresse email invalide.");
      return false;
    }
    setError(input, "");
    return true;
  }

  form.querySelectorAll("input, select, textarea").forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    successMsg.hidden = true;

    const fields = Array.from(form.querySelectorAll("input, select, textarea"));
    const isValid = fields.every((input) => validateField(input));
    if (!isValid) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const data = new FormData(form);
    const typeLabel = typeSelect.options[typeSelect.selectedIndex].text;
    const subject = `Demande de devis — ${typeLabel}`;
    const body = [
      `Nom : ${data.get("nom")}`,
      `Téléphone : ${data.get("telephone")}`,
      `Email : ${data.get("email")}`,
      `Type de demande : ${typeLabel}`,
      data.get("date") ? `Date souhaitée : ${data.get("date")}` : null,
      "",
      data.get("message"),
    ]
      .filter(Boolean)
      .join("\n");

    // Solution sans back-end : ouverture d'un email pré-rempli.
    // Voir le README.md pour brancher un service tiers (Formspree, EmailJS...).
    const mailtoUrl = `mailto:mlservices340@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;

    successMsg.hidden = false;
    form.reset();
    dateRow.hidden = true;
  });
}
