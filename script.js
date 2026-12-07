"use strict";

const CONFIG = Object.freeze({
  phone: "916293761990",
  filmId: "Hd9faQSJW-o",
});

const whatsapp = (message) => "https://wa.me/" + CONFIG.phone + "?text=" + encodeURIComponent(message);
const formattedPhone = "+91 " + CONFIG.phone.slice(2, 7) + " " + CONFIG.phone.slice(7);
document.querySelectorAll("[data-call]").forEach((link) => {
  link.href = "tel:+" + CONFIG.phone;
  if (!link.textContent.trim() || link.closest(".header-actions")) link.textContent = formattedPhone;
});
document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = whatsapp("Hi, I'm interested in Srijan Nirvana.");
  link.target = "_blank";
  link.rel = "noopener";
});

const dialog = document.querySelector("#enquiry-modal");
const dialogTitle = document.querySelector("#enquiry-title");
const dialogForm = dialog.querySelector("form");
const documentLink = document.querySelector("#enquiry-document");
const message = document.querySelector("#enquiry-message");
let activeTrigger;

const documents = {
  "brochure": "https://www.srijanrealty.com/wp-content/uploads/2023/03/E-Brochure-Nirvana-4.9.2024-1.pdf",
  "specification": "https://www.srijanrealty.com/wp-content/uploads/2022/07/Nirvana-specification.pdf",
  "payment": "https://www.srijanrealty.com/wp-content/uploads/2026/02/Nirvana-Information-sheet_AW-Phase-23-Foundation-2026.pdf",
  "master-plan": "https://www.srijanrealty.com/wp-content/uploads/2026/02/Nirvana-Master-Plan.pdf",
  "floor-plan": "https://www.srijanrealty.com/wp-content/uploads/2022/08/Floor-Plan.pdf"
};

function setError(form, field, error = "") {
  const input = form.elements[field];
  const target = form.querySelector('[data-error="' + field + '"]');
  if (!input || !target) return;
  target.textContent = error;
  if (error) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

document.querySelectorAll("[data-enquiry]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const title = trigger.dataset.enquiry;
    activeTrigger = trigger;
    dialogForm.reset();
    Object.keys(dialogForm.elements).forEach((key) => setError(dialogForm, key));
    dialogTitle.textContent = title;
    dialogForm.dataset.whatsappForm = title;
    documentLink.hidden = true;
    documentLink.removeAttribute("href");
    message.hidden = true;
    dialog.showModal();
  });
});
dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => activeTrigger?.focus());

document.querySelectorAll("[data-whatsapp-form]").forEach((form, index) => {
  form.querySelectorAll("[data-error]").forEach((target) => {
    const field = target.dataset.error;
    target.id = "error-" + index + "-" + field;
    target.setAttribute("aria-live", "polite");
    form.elements[field].setAttribute("aria-describedby", target.id);
    form.elements[field].addEventListener("input", () => setError(form, field));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = form.elements;
    const name = fields.name.value.trim();
    const mobile = fields.mobile.value.trim();
    const errors = {
      name: /^(?=.*\p{L})[\p{L}\p{M}\s.'’\-]{2,80}$/u.test(name) ? "" : "Enter your name using at least two characters.",
      mobile: /^[6-9]\d{9}$/.test(mobile) ? "" : "Enter a valid 10-digit Indian mobile number.",
      unit: fields.unit && !fields.unit.value ? "Select a bungalow type." : "",
      visit: fields.visit && !fields.visit.value ? "Select your preferred time." : "",
      email: fields.email?.validity.typeMismatch ? "Enter a valid email address." : "",
      consent: fields.consent.checked ? "" : "Please agree to be contacted.",
    };
    Object.entries(errors).forEach(([field, error]) => setError(form, field, error));
    const invalid = Object.keys(errors).find((field) => errors[field]);
    if (invalid) {
      fields[invalid].focus();
      return;
    }

    const title = form.dataset.whatsappForm;
    const lines = ["Hi, I'm interested in Srijan Nirvana (" + title + ").", "Name: " + name, "Mobile: " + mobile];
    [["unit", "Unit type"], ["visit", "Preferred time"], ["email", "Email"]].forEach(([field, label]) => {
      if (fields[field]?.value.trim()) lines.push(label + ": " + fields[field].value.trim());
    });

    if (form === dialogForm) {
      const file = documents[activeTrigger?.dataset.document];
      message.textContent = file ? "Send your enquiry on WhatsApp. The official document is available below." : "Send your enquiry from the WhatsApp window.";
      message.hidden = false;
      documentLink.hidden = !file;
      if (file) documentLink.href = file;
    }
    window.open(whatsapp(lines.join("\n")), "_blank", "noopener,noreferrer");
  });
});

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.toggleAttribute("data-open", open);
}
menu.addEventListener("click", () => toggleMenu(!navigation.hasAttribute("data-open")));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.hasAttribute("data-open")) {
    toggleMenu(false);
    menu.focus();
  }
});

document.querySelectorAll("[data-tabs]").forEach((group) => {
  const tabs = [...group.querySelectorAll('[role="tab"]')];
  function activate(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute("aria-selected", String(selected));
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activate(i));
    tab.addEventListener("keydown", (event) => {
      const keys = { ArrowLeft: (i - 1 + tabs.length) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      activate(keys[event.key]);
      tabs[keys[event.key]].focus();
    });
  });
});

document.querySelectorAll(".gallery-track").forEach((track) => {
  const buttons = [...track.parentElement.querySelectorAll("[data-scroll]")];
  function update() {
    buttons[0].disabled = track.scrollLeft <= 1;
    buttons[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const card = track.querySelector("figure:not([hidden])");
      if (!card) return;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollBy({ left: (card.offsetWidth + gap) * Number(button.dataset.scroll), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  });
  track.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(track);
  update();
});

const video = document.querySelector("[data-video]");
video.addEventListener("click", () => {
  const frame = document.createElement("iframe");
  frame.title = "Srijan Nirvana project film";
  frame.src = "https://www.youtube-nocookie.com/embed/" + CONFIG.filmId + "?autoplay=1";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  video.replaceWith(frame);
});

document.querySelectorAll("img[data-asset]").forEach((image) => {
  const hideBroken = () => {
    image.style.visibility = "hidden";
    const galleryItem = image.closest("[data-gallery-item]");
    if (galleryItem) galleryItem.hidden = true;
  };
  image.addEventListener("error", hideBroken, { once: true });
  if (image.complete && image.naturalWidth === 0) hideBroken();
});
