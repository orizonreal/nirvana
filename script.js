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

const announcement = document.querySelector(".sp-announcement");
if (announcement) {
  announcement.hidden = readSession("nirvana_announcement_closed") === "1";
  announcement.querySelector(".sp-announcement__close").addEventListener("click", () => {
    announcement.hidden = true;
    writeSession("nirvana_announcement_closed", "1");
    document.querySelector(".sp-header__brand").focus({ preventScroll: true });
  });
}

const query = new URLSearchParams(location.search);
attributionKeys.forEach((key) => {
  if (query.has(key)) writeSession(key, query.get(key));
});

const whatsapp = (message) => "https://wa.me/" + CONFIG.phone + "?text=" + encodeURIComponent(message);
document.querySelectorAll("[data-call]").forEach((link) => {
  link.href = "tel:+" + CONFIG.phone;
});
document.querySelectorAll("[data-phone-display]").forEach((label) => {
  label.textContent = CONFIG.phoneDisplay;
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
    ["name", "mobile", "email"].forEach((field) => setError(enquiryForm, field));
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
    if (email) lines.push("Email: " + email);
    if (unit) lines.push("Unit: " + unit);
    if (when) lines.push("Visit: " + when);
    const documentPath = documents[form.dataset.document];
    if (documentPath) lines.push(formName.replace(/^Download /, "") + ": " + new URL(documentPath, location.href).href);
    location.href = whatsapp(lines.join("\n"));
  });
});

(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- Header: shrink after 50px, mobile menu ---------- */
  const header = document.querySelector('.sp-header');
  const menuToggle = document.querySelector('.sp-nav-toggle');
  if (header) {
    // Hysteresis (on above 50px, off below 10px) so the height change can't make the state flicker.
    // classList.add/remove are no-ops when unchanged, so running on every scroll event is cheap.
    const update = () => {
      const y = window.scrollY;
      if (y > 50) header.classList.add('is-scrolled');
      else if (y < 10) header.classList.remove('is-scrolled');
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }
  const setMenu = (open) => {
    if (!header || !menuToggle) return;
    header.classList.toggle('is-menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  document.querySelectorAll('.sp-nav a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth >= 1200) setMenu(false); }, { passive: true });

  /* ---------- Hero crossfade ---------- */
  const heroSlides = [...document.querySelectorAll('.sp-hero__slide')];
  if (heroSlides.length > 1) {
    // Later slides carry their image details as data-img-* attributes; the <picture>/<img> is
    // created here so the HTML never contains an <img> without a src, and phones get the
    // portrait crop (data-img-mobile-srcset) instead of the landscape render.
    const hydrate = () => heroSlides.forEach((slide) => {
      const d = slide.dataset;
      if (!d.imgSrc || slide.querySelector('img')) return;
      const picture = document.createElement('picture');
      if (d.imgMobileSrcset) {
        const source = document.createElement('source');
        source.media = '(max-width: 767px)';
        source.srcset = d.imgMobileSrcset;
        source.sizes = '100vw';
        source.width = 750; // portrait crops are 750x1200 / 1080x1700
        source.height = 1200;
        picture.appendChild(source);
      }
      const img = document.createElement('img');
      if (d.imgSrcset) img.srcset = d.imgSrcset;
      if (d.imgSizes) img.sizes = d.imgSizes;
      img.alt = d.imgAlt || '';
      img.width = Number(d.imgWidth) || 1440;
      img.height = Number(d.imgHeight) || 720;
      img.decoding = 'async';
      img.src = d.imgSrc;
      picture.appendChild(img);
      slide.appendChild(picture);
    });
    let index = 0;
    let timer = null;
    const next = () => {
      const target = heroSlides[(index + 1) % heroSlides.length];
      const img = target.querySelector('img');
      if (!img || !img.complete) return; // wait until the next render has loaded
      heroSlides[index].classList.remove('is-active');
      index = (index + 1) % heroSlides.length;
      heroSlides[index].classList.add('is-active');
    };
    let begun = false;
    const start = () => { if (begun && !timer && !reduceMotion) timer = window.setInterval(next, 6500); };
    const stop = () => { window.clearInterval(timer); timer = null; };
    // The other slides are not needed for the first paint: fetch them on the visitor's first
    // interaction (or 8 s after load), keeping the initial page load lean.
    const begin = (event) => {
      // A scroll event fired by scroll restoration on (re)load isn't an interaction.
      if (begun || (event && event.type === 'scroll' && window.scrollY < 40)) return;
      begun = true;
      ['scroll', 'pointerdown', 'touchstart', 'keydown', 'mousemove'].forEach((type) => window.removeEventListener(type, begin));
      hydrate();
      start();
    };
    ['scroll', 'pointerdown', 'touchstart', 'keydown', 'mousemove'].forEach((type) => window.addEventListener(type, begin, { passive: true }));
    const fallback = () => window.setTimeout(() => begin(), 8000);
    if (document.readyState === 'complete') fallback(); else window.addEventListener('load', fallback, { once: true });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }

  /* ---------- Connectivity accordion: one panel open at a time ---------- */
  document.querySelectorAll('.sp-accordion').forEach((accordion) => {
    const items = [...accordion.querySelectorAll('details')];
    items.forEach((item) => item.addEventListener('toggle', () => {
      if (item.open) items.forEach((other) => { if (other !== item) other.open = false; });
    }));
  });

  /* ---------- Gallery masonry + shared lightbox ---------- */
  const lightbox = document.getElementById('nirvana-lightbox');
  const lightboxFigure = lightbox?.querySelector('figure');
  const lightboxCaption = lightbox?.querySelector('figcaption');
  let lightboxReturn = null;
  const closeLightbox = () => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    lightboxFigure?.querySelector('img')?.remove(); // never leave an <img> without a src in the DOM
    lightboxReturn?.focus();
  };
  const openLightbox = (src, alt, caption, trigger) => {
    if (!lightbox || !lightboxFigure) return;
    lightboxFigure.querySelector('img')?.remove();
    const lightboxImage = document.createElement('img');
    lightboxImage.decoding = 'async';
    lightboxImage.src = src;
    lightboxImage.alt = alt || '';
    lightboxFigure.insertBefore(lightboxImage, lightboxCaption);
    if (lightboxCaption) lightboxCaption.textContent = caption || alt || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    lightboxReturn = trigger;
    lightbox.querySelector('.nirvana-lightbox-close')?.focus();
  };
  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const image = trigger.querySelector('img');
      openLightbox(trigger.dataset.lightboxSrc, image?.alt, trigger.dataset.lightboxCaption, trigger);
    });
  });
  lightbox?.querySelector('.nirvana-lightbox-close')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeLightbox(); });

  document.querySelectorAll('.gallery-masonry').forEach((masonry) => {
    const items = [...masonry.querySelectorAll('.gallery-masonry-item')];
    let scheduled = false;
    const layoutMasonry = () => {
      scheduled = false;
      if (masonry.getBoundingClientRect().width === 0) return;
      const style = getComputedStyle(masonry);
      const rowHeight = parseFloat(style.gridAutoRows) || 8;
      const gap = parseFloat(style.rowGap) || 18;
      const spans = items.map((item) => {
        const image = item.querySelector('img');
        const caption = item.querySelector('span');
        const ratio = image && image.naturalWidth ? image.naturalHeight / image.naturalWidth
          : (image ? Number(image.getAttribute('height')) / Number(image.getAttribute('width')) : 0.5);
        const imageHeight = item.clientWidth * (ratio || 0.5);
        const captionHeight = caption ? caption.getBoundingClientRect().height : 0;
        return `span ${Math.ceil((imageHeight + captionHeight + gap) / (rowHeight + gap))}`;
      });
      items.forEach((item, index) => {
        if (item.style.gridRowEnd !== spans[index]) item.style.gridRowEnd = spans[index];
      });
    };
    const scheduleLayout = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(layoutMasonry);
    };
    if ('ResizeObserver' in window) new ResizeObserver(scheduleLayout).observe(masonry);
    else window.addEventListener('resize', scheduleLayout, { passive: true });
    scheduleLayout();
    items.forEach((item) => {
      item.querySelector('img')?.addEventListener('load', scheduleLayout);
      item.addEventListener('click', () => {
        const image = item.querySelector('img');
        if (image) openLightbox(item.dataset.full || image.currentSrc || image.src, image.alt, item.dataset.lightboxCaption, item);
      });
    });
  });

  /* ---------- Floor plan tabs ---------- */
  document.querySelectorAll('[data-floor-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const group = tab.closest('[role="tablist"]');
      const panelId = tab.dataset.floorTab;
      if (!group || !panelId) return;
      group.querySelectorAll('[data-floor-tab]').forEach((sibling) => {
        sibling.classList.toggle('is-active', sibling === tab);
        sibling.setAttribute('aria-selected', String(sibling === tab));
        sibling.tabIndex = sibling === tab ? 0 : -1;
      });
      group.parentElement.querySelectorAll('[role="tabpanel"]').forEach((panel) => { panel.hidden = panel.id !== panelId; });
    });
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      const tabs = [...tab.closest('[role="tablist"]').querySelectorAll('[data-floor-tab]')];
      const nextTab = tabs[(tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      nextTab.focus();
      nextTab.click();
    });
  });


  const video = document.querySelector('.nirvana-video');
  const playButton = video.querySelector('.reel-toggle');
  playButton.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube-nocookie.com/embed/Hd9faQSJW-o?autoplay=1&rel=0&modestbranding=1';
    player.title = 'Srijan Nirvana walkthrough';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    video.replaceChildren(player);
    player.focus();
  });
})();
