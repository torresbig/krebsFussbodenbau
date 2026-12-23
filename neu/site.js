/* ============================================================
   1. HAUPTNAVIGATION
   Öffnen und Schließen des mobilen Navigationsmenüs.
   ============================================================ */
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  navigation.classList.toggle('open', open);
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Menü öffnen');
    navigation.classList.remove('open');
  }
});

/* ============================================================
   2. SCROLL- UND ABLAUFANIMATIONEN
   Hero-Parallax, Ablauf-Inszenierung und Reduced-Motion-Verhalten.
   ============================================================ */
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const heroImage = document.querySelector('.hero-image');
const processSection = document.getElementById('ablauf');
const stageFrames = [...document.querySelectorAll('.stage-frame')];
const processSteps = [...document.querySelectorAll('.process-step')];
/* KI-ÄNDERUNG: Der vorhandene Fortschrittsbalken dient zusätzlich als Slider.
   Er steuert dieselbe Scrollposition wie das normale Seitenscrollen, damit
   Bildwechsel, aktive Beschreibung und Fortschrittsanzeige synchron bleiben. */
const stageProgress = document.querySelector('.stage-progress');
let isDraggingStageProgress = false;
let stageProgressPointerId = null;
const smoothstep = (edge0, edge1, value) => {
  const x = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return x * x * (3 - 2 * x);
};
let scrollFrame = null;
function updateStage() {
  const bounds = processSection.getBoundingClientRect();
  const travel = bounds.height - window.innerHeight;
  const progress = travel > 0 ? Math.min(1, Math.max(0, -bounds.top / travel)) : 0;
  const position = progress * (stageFrames.length - 1);
  stageFrames.forEach((frame, index) => {
    const opacity = index === 0 ? 1 : smoothstep(index - 0.62, index - 0.38, position);
    frame.style.opacity = String(opacity);
    frame.style.setProperty('--zoom', (1.07 - 0.07 * smoothstep(index - 0.5, index + 0.5, position)).toFixed(4));
  });
  const active = Math.round(position);
  processSteps.forEach((step, index) => step.classList.toggle('is-active', index === active));
  processSection.style.setProperty('--stage-progress', progress.toFixed(4));

  // KI-ÄNDERUNG: Den Sliderwert auch bei normalem Scrollen aktuell halten.
  if (stageProgress) {
    stageProgress.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    stageProgress.setAttribute('aria-valuetext', `Schritt ${active + 1} von ${stageFrames.length}`);
  }
}

/**
 * Setzt den Ablauf auf den gewählten Fortschritt.
 *
 * Die Zielposition wird aus dem oberen Dokumentabstand des Ablaufbereichs
 * und dessen bisheriger Scrollstrecke berechnet. Dadurch bleibt die bestehende
 * Sticky-Animation die einzige Quelle für Bild- und Textwechsel.
 *
 * @param {number} progress Gewünschter Fortschritt zwischen 0 und 1.
 */
function setStageProgress(progress) {
  const bounds = processSection.getBoundingClientRect();
  const travel = Math.max(0, bounds.height - window.innerHeight);
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const sectionDocumentTop = bounds.top + window.scrollY;

  window.scrollTo({
    top: sectionDocumentTop + clampedProgress * travel,
    behavior: 'auto'
  });
}

/**
 * Berechnet den Fortschritt aus der horizontalen Position auf dem Slider.
 *
 * @param {PointerEvent} event Maus- oder Touch-Zeigerereignis.
 */
function updateStageProgressFromPointer(event) {
  const bounds = stageProgress.getBoundingClientRect();
  if (bounds.width <= 0) return;
  setStageProgress((event.clientX - bounds.left) / bounds.width);
}

/* KI-ÄNDERUNG: Maus und Touch bedienen den bestehenden Fortschrittsbalken. */
if (stageProgress) {
  stageProgress.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    isDraggingStageProgress = true;
    stageProgressPointerId = event.pointerId;
    stageProgress.setPointerCapture(event.pointerId);
    updateStageProgressFromPointer(event);
    event.preventDefault();
  });

  stageProgress.addEventListener('pointermove', (event) => {
    if (!isDraggingStageProgress || event.pointerId !== stageProgressPointerId) return;
    updateStageProgressFromPointer(event);
  });

  const stopStageProgressDrag = (event) => {
    if (!isDraggingStageProgress || event.pointerId !== stageProgressPointerId) return;
    isDraggingStageProgress = false;
    stageProgressPointerId = null;
    if (stageProgress.hasPointerCapture(event.pointerId)) {
      stageProgress.releasePointerCapture(event.pointerId);
    }
  };

  stageProgress.addEventListener('pointerup', stopStageProgressDrag);
  stageProgress.addEventListener('pointercancel', stopStageProgressDrag);
  stageProgress.addEventListener('lostpointercapture', () => {
    isDraggingStageProgress = false;
    stageProgressPointerId = null;
  });

  /* KI-ÄNDERUNG: Tastaturbedienung für barrierefreie Slider-Nutzung. */
  stageProgress.addEventListener('keydown', (event) => {
    const currentProgress = Number(stageProgress.getAttribute('aria-valuenow')) / 100;
    let nextProgress = currentProgress;
    const smallStep = 1 / Math.max(1, stageFrames.length - 1);

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        nextProgress += 0.01;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        nextProgress -= 0.01;
        break;
      case 'PageUp':
        nextProgress += smallStep;
        break;
      case 'PageDown':
        nextProgress -= smallStep;
        break;
      case 'Home':
        nextProgress = 0;
        break;
      case 'End':
        nextProgress = 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setStageProgress(nextProgress);
  });
}

function updateScrollMotion() {
  scrollFrame = null;
  const shift = window.innerWidth > 1000 ? Math.min(window.scrollY * 0.035, 25) : 0;
  heroImage.style.setProperty('--hero-shift', `${shift}px`);
  updateStage();
}
function scheduleScrollMotion() {
  if (!motionPreference.matches && scrollFrame === null) {
    scrollFrame = requestAnimationFrame(updateScrollMotion);
  }
}
function syncMotionPreference() {
  document.documentElement.classList.toggle('motion', !motionPreference.matches);
  if (motionPreference.matches) {
    if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
    scrollFrame = null;
    heroImage.style.removeProperty('--hero-shift');
    stageFrames.forEach((frame) => {
      frame.style.removeProperty('opacity');
      frame.style.removeProperty('--zoom');
    });
    processSteps.forEach((step) => step.classList.add('is-active'));
  } else {
    scheduleScrollMotion();
  }
}
window.addEventListener('scroll', scheduleScrollMotion, { passive: true });
window.addEventListener('resize', scheduleScrollMotion);
motionPreference.addEventListener('change', syncMotionPreference);
syncMotionPreference();

/* ============================================================
   3. SCROLL-REVEALS
   Elemente beim Erreichen des sichtbaren Bereichs einblenden.
   ============================================================ */
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

/* ============================================================
   4. BILDERGALERIE UND LIGHTBOX
   Vorschau, Nachladen weiterer Bilder und vollständige Navigation.
   ============================================================ */
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const gallery = document.querySelector('.gallery');
const morePhotos = [
  'IMG_2401', 'IMG_2408', 'IMG_2660', 'IMG_2977', 'IMG_2979', 'IMG_3130',
  'IMG_4136', 'IMG_4365', 'IMG_5009', 'IMG_5457', 'IMG_5462', 'IMG_5877',
  'IMG_6158', 'IMG_6205', 'IMG_6616', 'IMG_7200', 'IMG_7882', 'IMG_8869',
  'IMG_8999', 'IMG_9128', 'IMG_9354', 'IMG_9362', 'IMG_9458', 'IMG_9463',
  'IMG_9635', 'IMG_9682', 'IMG_9860', 'IMG_9916',

  /* Neue Fotos (13.12.2026): nachtraeglich optimierte Aufnahmen. */
  'IMG_0431', 'IMG_0611', 'IMG_0614', 'IMG_0615', 'IMG_0616', 'IMG_1141',
  'IMG_1143', 'IMG_1145', 'IMG_1147', 'IMG_1950', 'IMG_2062', 'IMG_2251',
  'IMG_2592', 'IMG_2769', 'IMG_2770', 'IMG_3435', 'IMG_3887', 'IMG_3889',
  'IMG_3892', 'IMG_4104', 'IMG_5093'
];
const moreButton = document.getElementById('gallery-more');
moreButton.hidden = false;
moreButton.addEventListener('click', () => {
  morePhotos.forEach((photo, index) => {
    const button = document.createElement('button');
    const image = document.createElement('img');
    const label = document.createElement('span');
    button.type = 'button';
    button.className = 'gallery-item gallery-new';
    button.style.setProperty('--i', index);
    button.dataset.image = `img/new/optimized/${photo}.jpg`;
    button.dataset.alt = `Einblick in ein Bodenprojekt, Foto ${index + 5}`;
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    image.loading = 'lazy';
    label.textContent = `PROJEKTAUFNAHME ${String(index + 5).padStart(2, '0')} ↗`;
    button.append(image, label);
    gallery.append(button);
  });
  moreButton.hidden = true;
  gallery.querySelectorAll('.gallery-item')[4].focus();
});
let activeGalleryIndex = 0;

/**
 * Liefert die vollständige Galerie-Reihenfolge.
 * Solange die zusätzlichen Bilder noch nicht in der Seitenübersicht geladen
 * wurden, werden sie hier nur als Datenobjekte für die Lightbox ergänzt.
 * Dadurch bleibt die Vorschau unverändert auf vier Bilder begrenzt.
 */
function getGalleryItems() {
  const visibleItems = [...gallery.querySelectorAll('.gallery-item')];

  // Ist „Weitere Bilder ansehen“ noch verfügbar, sind die Zusatzbilder
  // nur für die Lightbox vorhanden und noch nicht Teil der Seitenübersicht.
  if (!moreButton.hidden) {
    const hiddenItems = morePhotos.map((photo, index) => ({
      dataset: {
        image: `img/new/optimized/${photo}.jpg`,
        alt: `Einblick in ein Bodenprojekt, Foto ${index + 5}`
      }
    }));
    return [...visibleItems, ...hiddenItems];
  }

  // Nach dem Nachladen stehen alle Bilder bereits als Galerie-Elemente im DOM.
  return visibleItems;
}

/**
 * Öffnet ein Galeriebild und aktualisiert Bildunterschrift sowie Positionsanzeige.
 * Die Lightbox verwendet immer die vollständige Galerie – auch bevor zusätzliche
 * Bilder in der Seitenübersicht nachgeladen wurden.
 */
function showGalleryImage(index) {
  const items = getGalleryItems();
  if (!items.length) return;
  activeGalleryIndex = (index + items.length) % items.length;
  const item = items[activeGalleryIndex];
  lightboxImage.src = item.dataset.image;
  lightboxImage.alt = item.dataset.alt || '';
  lightbox.querySelector('p').textContent = item.dataset.alt || '';
  lightbox.querySelector('.lightbox-counter').textContent = `${activeGalleryIndex + 1} / ${items.length}`;
}

/** Wechselt innerhalb der vollständigen Galerie zum vorherigen oder nächsten Bild. */
function moveGalleryImage(direction) {
  const items = getGalleryItems();
  if (!items.length) return;
  showGalleryImage(activeGalleryIndex + direction);
}

gallery.addEventListener('click', (event) => {
  const button = event.target.closest('.gallery-item');
  if (!button) return;
  const items = getGalleryItems();
  const index = [...gallery.querySelectorAll('.gallery-item')].indexOf(button);
  showGalleryImage(index);
  lightbox.showModal();
});
lightbox.querySelector('.lightbox-prev').addEventListener('click', () => moveGalleryImage(-1));
lightbox.querySelector('.lightbox-next').addEventListener('click', () => moveGalleryImage(1));
lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

/* Pfeiltasten links/rechts funktionieren zusätzlich zur Navigation per Buttons. */
lightbox.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    moveGalleryImage(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    moveGalleryImage(1);
  }
});

/* Auf Touchscreens kann innerhalb der Großansicht zum nächsten Bild gewischt werden. */
let touchStartX = 0;
lightbox.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
lightbox.addEventListener('touchend', (event) => {
  const difference = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(difference) < 45) return;
  moveGalleryImage(difference < 0 ? 1 : -1);
}, { passive: true });

lightbox.addEventListener('close', () => {
  lightboxImage.removeAttribute('src');
  activeGalleryIndex = 0;
});

/* ============================================================
   5. PROJEKTANFRAGE / MEHRSTUFIGES FORMULAR
   Validierung, Schrittwechsel, Zusammenfassung und E-Mail-Aufruf.
   ============================================================ */
const form = document.getElementById('request-form');
const formSteps = [...form.querySelectorAll('.form-step')];
const backButton = document.getElementById('form-back');
const nextButton = document.getElementById('form-next');
const emailButton = document.getElementById('form-email');
const summary = document.getElementById('summary');
let currentStep = 0;

const fields = [
  ['bedarf', 'Vorhaben'], ['objekt', 'Objekt'], ['leistung', 'Gewünschte Leistung'],
  ['flaeche', 'Fläche in m²'], ['zeitraum', 'Zeitraum'], ['details', 'Weitere Informationen'],
  ['name', 'Name'], ['telefon', 'Telefon'], ['email', 'E-Mail'], ['nachricht', 'Nachricht']
];

/** Erstellt aus den Formularwerten eine lesbare Zusammenfassung. */
function updateSummary() {
  const data = new FormData(form);
  summary.replaceChildren();
  fields.forEach(([name, label]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.textContent = data.get(name) || '–';
    row.append(term, value);
    summary.append(row);
  });
}

/** Zeigt den gewählten Formularschritt und aktualisiert Fortschritt/Navigation. */
function showStep(index) {
  currentStep = index;
  formSteps.forEach((step, stepIndex) => { step.hidden = stepIndex !== index; });
  backButton.hidden = index === 0;
  nextButton.hidden = index === formSteps.length - 1;
  emailButton.hidden = index !== formSteps.length - 1;
  document.getElementById('step-counter').textContent = `SCHRITT ${index + 1} / ${formSteps.length}`;
  document.getElementById('progress-bar').style.width = `${(index + 1) / formSteps.length * 100}%`;
  if (index === formSteps.length - 1) updateSummary();
}

/** Prüft den aktuellen Schritt und wechselt nur bei gültigen Eingaben weiter. */
function nextStep() {
  const invalid = [...formSteps[currentStep].querySelectorAll('input, textarea')].find((field) => !field.checkValidity());
  if (invalid) {
    invalid.reportValidity();
    return;
  }
  showStep(currentStep + 1);
}

backButton.addEventListener('click', () => showStep(currentStep - 1));
nextButton.addEventListener('click', nextStep);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (currentStep !== formSteps.length - 1) {
    nextStep();
    return;
  }
  const data = new FormData(form);
  const body = fields.map(([name, label]) => `${label}: ${data.get(name) || '–'}`).join('\r\n');
  window.location.href = `mailto:info@krebs-fussbodenbau.de?subject=${encodeURIComponent('Projektanfrage über die Webseite')}&body=${encodeURIComponent(body)}`;
});
