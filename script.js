"use strict";

const CONFIG = {
  phoneDisplay: "+91 84449 11007",
  phone: "918444911007",
  sheetUrl: "https://script.google.com/macros/s/AKfycbxjxrgvcRREnVJ1EbDssLDgk8AhOH9K2zX23q2TBi2EvO-zx53v60iNrkdHmuT1acu5dw/exec"
};

const attributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "gclid"];
const sessionFallback = new Map();
function readSession(key) {
  try { return sessionStorage.getItem(key); }
  catch { return sessionFallback.get(key) ?? null; }
}
function writeSession(key, value) {
  try { sessionStorage.setItem(key, value); }
  catch { sessionFallback.set(key, value); }
}

const query = new URLSearchParams(location.search);
attributionKeys.forEach((key) => {
  if (query.has(key)) writeSession(key, query.get(key));
});

const whatsapp = (message) => "https://wa.me/" + CONFIG.phone + "?text=" + encodeURIComponent(message);
document.querySelectorAll("[data-call]").forEach((link) => {
  link.href = "tel:+" + CONFIG.phone;
  if (link.hasAttribute("data-phone-display")) link.textContent = CONFIG.phoneDisplay;
});
document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = whatsapp("Hi, I'm interested in Srijan Nirvana");
  link.target = "_blank";
  link.rel = "noopener";
});

const enquiry = document.querySelector("#enquiry-modal");
const enquiryForm = enquiry.querySelector("form");
const enquiryTitle = document.querySelector("#enquiry-title");
const terms = document.querySelector("#terms");
const welcome = document.querySelector("#welcome-modal");
const returnFocus = new WeakMap();
const pendingForms = new Set();

function openDialog(dialog, trigger = document.activeElement) {
  if (dialog.open) return;
  returnFocus.set(dialog, trigger);
  dialog.showModal();
}

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX >= box.right || event.clientY < box.top || event.clientY >= box.bottom) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const items = [...dialog.querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]")]
      .filter((item) => item.getClientRects().length);
    const first = items[0];
    const last = items.at(-1);
    if (first && (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  dialog.addEventListener("close", () => {
    const trigger = returnFocus.get(dialog);
    if (trigger?.isConnected) trigger.focus();
  });
});

document.querySelectorAll('a[href="#terms"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openDialog(terms, link);
  });
});

function setError(form, field, error = "") {
  const input = form.elements[field];
  const target = form.querySelector('[data-error="' + field + '"]');
  if (!input || !target) return;
  target.textContent = error;
  if (error) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

document.querySelectorAll("[data-enquiry]").forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    if (pendingForms.has(enquiryForm)) return;
    const title = trigger.dataset.enquiry;
    enquiryForm.reset();
    ["name", "mobile"].forEach((field) => setError(enquiryForm, field));
    enquiryTitle.textContent = title;
    enquiryForm.dataset.whatsappForm = title;
    enquiryForm.dataset.document = trigger.dataset.document || "";
    enquiryForm.dataset.unit = trigger.dataset.unit || "";
    if (readSession("nirvana_lead") === "1") {
      enquiryForm.elements.name.value = readSession("nirvana_name") || "";
      enquiryForm.elements.mobile.value = readSession("nirvana_mobile") || "";
    }
    openDialog(enquiry, trigger);
  });
});

function showWelcome() {
  window.setTimeout(() => {
    if (readSession("nirvana_popup_seen") || readSession("nirvana_lead") || pendingForms.size || document.querySelector("dialog[open]")) return;
    openDialog(welcome);
    writeSession("nirvana_popup_seen", "1");
  }, 5000);
}
if (document.readyState === "complete") showWelcome();
else window.addEventListener("load", showWelcome, { once:true });

// The build supplies only documents that actually ship with the site.
const documents = /* local-documents */ {};

document.querySelectorAll("[data-whatsapp-form]").forEach((form, index) => {
  form.querySelectorAll("[data-error]").forEach((target) => {
    const field = target.dataset.error;
    target.id = "error-" + index + "-" + field;
    target.setAttribute("aria-live", "polite");
    form.elements[field].setAttribute("aria-describedby", target.id);
    form.elements[field].addEventListener("input", () => setError(form, field));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (pendingForms.has(form)) return;
    const fields = form.elements;
    const name = fields.name.value.trim();
    const mobile = fields.mobile.value.replace(/\s/g, "").replace(/^(?:\+91|91(?=\d{10}$))/, "");
    const email = fields.email?.value.trim() || "";
    const unit = fields.unit?.value.trim() || form.dataset.unit || "";
    const when = fields.visit?.value.trim() || "";
    const errors = {
      name: name ? "" : "Enter your name.",
      mobile: /^[6-9]\d{9}$/.test(mobile) ? "" : "Enter a valid 10-digit Indian mobile number.",
      visit: fields.visit?.required && !when ? "Select your preferred time." : "",
      email: fields.email?.validity.typeMismatch ? "Enter a valid email address." : "",
    };
    Object.entries(errors).forEach(([field, error]) => setError(form, field, error));
    const invalid = Object.keys(errors).find((field) => errors[field]);
    if (invalid) {
      fields[invalid].focus();
      return;
    }

    const formName = form.dataset.whatsappForm;
    const button = form.querySelector('button[type="submit"]');
    const originalLabel = button.innerHTML;
    pendingForms.add(form);
    button.disabled = true;
    button.textContent = "Sending…";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);
    try {
      await fetch(CONFIG.sheetUrl, {
        method: "POST",
        mode: "no-cors",
        signal: controller.signal,
        body: new URLSearchParams({
          name, mobile, email, form: formName, unit, when, page: location.href,
          ...Object.fromEntries(attributionKeys.map((key) => [key, readSession(key) || ""])),
        }),
      });
    } catch {
      // Keep the WhatsApp enquiry available even if the Sheet request fails.
    } finally {
      window.clearTimeout(timeout);
      pendingForms.delete(form);
      button.disabled = false;
      button.innerHTML = originalLabel;
    }

    writeSession("nirvana_lead", "1");
    writeSession("nirvana_name", name);
    writeSession("nirvana_mobile", mobile);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event:"lead_submit", form:formName });
    const lines = ["Hi, I'm interested in Srijan Nirvana (" + formName + ").", "Name: " + name, "Mobile: " + mobile];
    if (unit) lines.push("Unit: " + unit);
    if (when) lines.push("Visit: " + when);
    const documentPath = documents[form.dataset.document];
    if (documentPath) lines.push(formName.replace(/^Download /, "") + ": " + new URL(documentPath, location.href).href);
    location.href = whatsapp(lines.join("\n"));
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
  frame.src = "https://www.youtube-nocookie.com/embed/" + "Hd9faQSJW-o" + "?autoplay=1";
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
