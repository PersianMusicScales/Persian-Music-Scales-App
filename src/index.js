/* ========== 1) Service Worker Registration ========== */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("service-worker.js")
      .then(() => console.log("Service Worker registered!"))
      .catch((err) => console.log("Service Worker registration failed:", err));
  });
}

/* ========== 2) Save native browser installation prompt ========== */
let deferredPrompt = null;
let installCompletedThisSession = false;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredPrompt = event;
  if (typeof refreshInstallInvitations === "function") refreshInstallInvitations();
});

/* ========== 3) Main Script (Scale + Avazha + Rotation logic) ========== */
// Grab references
const scaleSelector    = document.getElementById("scaleSelector");
const languageSelector = document.getElementById("languageSelector");
const circleContainer  = document.getElementById("circleContainer");
const outerScale       = document.getElementById("outerScale");
const diatonicScale    = document.getElementById("diatonicScale");
const labelAtZeroAngle = document.getElementById("labelAtZeroAngle");
const playScaleBtn     = document.getElementById("playScale");
if (window.PERSIAN_KEY_SIGNATURE) window.PERSIAN_KEY_SIGNATURE.init();
const pageTitle        = document.getElementById("pageTitle");
const bottomNavLabels  = document.querySelectorAll('.bottom-nav span[data-translate]');

const myAppButton      = document.getElementById("myAppButton");
const installPopup     = document.getElementById("installPopup");
const closePopupBtn    = document.getElementById("closePopup");
const dismissPopupBtn  = document.getElementById("dismissPopup");
const myAppContainer   = document.getElementById("myAppContainer");

// Rotation & language tracking
let rotation        = 0;
let currentLanguage = "en";

// Translations object
const translations = {
  fr: {
    displayLabels: ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"],
    koron: "Koron",
    sori: "Sori",
    scales: {
      Shur: "Shur",
      nava: "Nava",
      segah: "Segah",
      homayoun: "Homayoun",
      esfahan: "Esfahan",
      chahargah: "Chahargah",
      mahur: "Mahur",
      rastPanjgah: "Rast-Panjgah",
      minor: "Minor",
    },
    playButton: "► Jouer la Gamme",
    title: "Persian Music Scales",
    bottomNav: {
      scales: "Gammes",
      tuner: "Accordeur",
      guide: "Guide",
      about: "À propos",
    },
    avazha: "Avazha",
    avazhaItems: {
      abuAta: "Abu Ata",
      bayatTork: "Bayat Tork",
      afshari: "Afshari",
      dashti: "Dashti",
    },
    installPopup: {
      title: "Install the App",
      instructions: "To install this application, follow the steps below.",
      share: "Tap the Share Button",
      addHome: "Add to Home Screen",
      dismiss: "Close",
    },
    myAppLabel: "App",
  },
  en: {
    displayLabels: ["C", "D", "E", "F", "G", "A", "B"],
    koron: "Koron",
    sori: "Sori",
    scales: {
      Shur: "Shur",
      nava: "Nava",
      segah: "Segah",
      homayoun: "Homayoun",
      esfahan: "Esfahan",
      chahargah: "Chahargah",
      mahur: "Mahur",
      rastPanjgah: "Rast-Panjgah",
      minor: "Minor",
    },
    playButton: "► Play Scale",
    title: "Persian Music Scales",
    bottomNav: {
      scales: "Scales",
      tuner: "Tuner",
      guide: "Guide",
      about: "About",
    },
    avazha: "Avazha",
    avazhaItems: {
      abuAta: "Abu Ata",
      bayatTork: "Bayat Tork",
      afshari: "Afshari",
      dashti: "Dashti",
    },
    installPopup: {
      title: "Install the App",
      instructions: "To install this Application, Follow the Steps Below.",
      share: "Tap the Share Button",
      addHome: "Add to Home Screen",
      dismiss: "Close",
    },
    myAppLabel: "App",
  },
  fa: {
    displayLabels: ["دو", "رِ", "می", "فا", "سُل ", "لا", "سی "],
    koron: "کُرُن",
    sori: "سُری",
    scales: {
      Shur: "شور",
      nava: "نوا",
      segah: "سه‌گاه",
      homayoun: "همایون",
      esfahan: "اصفهان",
      chahargah: "چهارگاه",
      mahur: "ماهور",
      rastPanjgah: "راست‌پنجگاه",
      minor: "مینور",
    },
    playButton: "► پخش گام",
    title: "گام‌های موسیقی ایرانی",
    bottomNav: {
      scales: "گام‌ها",
      tuner: "تیونر",
      guide: "راهنما",
      about: "درباره",
    },
    avazha: "آوازها",
    avazhaItems: {
      abuAta: "ابوعطا",
      bayatTork: "بیات ترک",
      afshari: "افشاری",
      dashti: "دشتی",
    },
    installPopup: {
      title: "نصب برنامه",
      instructions: "برای نصب این برنامه، مراحل زیر را دنبال کنید.",
      share: "دکمه Share را بزنید.",
      addHome: "دکمه add to Home Screen را انتخاب کنید.",
      dismiss: "بستن",
    },
    myAppLabel: "نصب",
  },
};

const parseableNotes = ["C", "D", "E", "F", "G", "A", "B"];

const scaleData = {
  Shur: {
    angles: [0, 45, 90, 150, 210, 240, 300],
    colors:
      "conic-gradient(#F7E7C6 0deg 45deg, #F7E7C6 45deg 90deg, #48625f 90deg 150deg, #48625f 150deg 210deg, black 210deg 240deg, #48625f 240deg 300deg, #48625f 300deg 360deg)",
  },
  nava: {
    angles: [0, 60, 90, 150, 210, 255, 300],
    colors:
      "conic-gradient(#48625f 0deg 60deg, black 60deg 90deg, #48625f 90deg 150deg, #48625f 150deg 210deg, #F7E7C6 210deg 255deg, #F7E7C6 255deg 300deg, #48625f 300deg 360deg)",
  },
  segah: {
    angles: [0, 60, 105, 150, 210, 255, 300],
    colors:
      "conic-gradient(#48625f 0deg 60deg, #F7E7C6 60deg 105deg, #F7E7C6 105deg 150deg, #48625f 150deg 210deg, #F7E7C6 210deg 255deg, #F7E7C6 255deg 300deg, #48625f 300deg 360deg)",
  },
  homayoun: {
    angles: [0, 45, 120, 150, 210, 240, 300],
    colors:
      "conic-gradient(#F7E7C6 0deg 45deg, #1A3B66 45deg 120deg, black 120deg 150deg, #48625f 150deg 210deg, black 210deg 240deg, #48625f 240deg 300deg, #48625f 300deg 360deg)",
  },
  esfahan: {
    angles: [0, 60, 90, 150, 210, 255, 330],
    colors:
      "conic-gradient(#48625f 0deg 60deg, black 60deg 90deg, #48625f 90deg 150deg, #48625f 150deg 210deg, #F7E7C6 210deg 255deg, #1A3B66 255deg 330deg, black 330deg 360deg)",
  },
  chahargah: {
    angles: [0, 45, 120, 150, 210, 255, 330],
    colors:
      "conic-gradient(#F7E7C6 0deg 45deg, #1A3B66 45deg 120deg, black 120deg 150deg, #48625f 150deg 210deg, #F7E7C6 210deg 255deg, #1A3B66 255deg 330deg, black 330deg 360deg)",
  },
  mahur: {
    angles: [0, 60, 120, 150, 210, 270, 330],
    colors:
      "conic-gradient(#48625f 0deg 60deg, #48625f 60deg 120deg, black 120deg 150deg, #48625f 150deg 210deg, #48625f 210deg 270deg, #48625f 270deg 330deg, black 330deg 360deg)",
  },
  rastPanjgah: {
    // Same seven-note pitch collection as Mahur, but a distinct modal identity.
    angles: [0, 60, 120, 150, 210, 270, 330],
    colors: "conic-gradient(#48625f 0deg 60deg, #48625f 60deg 120deg, black 120deg 150deg, #48625f 150deg 210deg, #48625f 210deg 270deg, #48625f 270deg 330deg, black 330deg 360deg)",
  },
  minor: {
    /* Natural minor: 0, 200, 300, 500, 700, 800, 1000 cents. */
    angles: [0, 60, 90, 150, 210, 240, 300],
    colors:
      "conic-gradient(#48625f 0deg 60deg, black 60deg 90deg, #48625f 90deg 150deg, #48625f 150deg 210deg, black 210deg 240deg, #48625f 240deg 300deg, #48625f 300deg 360deg)",
  },
};


const diatonicAngles = [0, 60, 120, 150, 210, 270, 330];

/* ---------- Update Outer Scale Function ---------- */
function updateOuterScale(scale) {
  const { angles, colors } = scaleData[scale];
  outerScale.style.background = colors;
  outerScale.innerHTML = "";

  angles.forEach((angle) => {
    const line = document.createElement("div");
    line.classList.add("line");
    line.style.transform = `rotate(${angle}deg)`;
    outerScale.appendChild(line);
  });
}

/* ---------- Update Static Labels (Diatonic Circle) ---------- */
function updateStaticLabels() {
  diatonicScale.innerHTML = "";
  const { displayLabels } = translations[currentLanguage];

  diatonicAngles.forEach((angle, index) => {
    const line = document.createElement("div");
    line.classList.add("line-diatonic");
    line.style.transform = `rotate(${angle}deg)`;
    diatonicScale.appendChild(line);

    const label = document.createElement("div");
    label.classList.add("label");
    label.innerHTML = displayLabels[index]; // possibly with superscripts
    const radians = (angle - 90) * (Math.PI / 180);
    label.style.top = `${50 + 40 * Math.sin(radians)}%`;
    label.style.left = `${50 + 40 * Math.cos(radians)}%`;
    diatonicScale.appendChild(label);
  });
}

/* ---------- Helpers for Angle + Labels ---------- */
function normalizeAngle(a) {
  return (a + 360) % 360;
}

function findClosestLabel(angle, displayLabels, koron, sori) {
  const normalizedAngle = normalizeAngle(angle);
  const rotatedAngles = diatonicAngles.map((a) => normalizeAngle(a + rotation));

  let bestDiff = 360;
  let bestList = [];

  rotatedAngles.forEach((diaAng, idx) => {
    let diff = normalizedAngle - diaAng;
    diff = normalizeAngle(diff);
    if (diff > 180) diff -= 360;
    const absDiff = Math.abs(diff);

    if (absDiff < bestDiff) {
      bestDiff = absDiff;
      bestList = [{ index: idx, diff }];
    } else if (absDiff === bestDiff) {
      bestList.push({ index: idx, diff });
    }
  });

  const dispArr = [];
  const parseArr = [];

  bestList.forEach(({ index, diff }) => {
    let disp = displayLabels[index];
    let prse = parseableNotes[index];

    if (diff === 30) {
      // Sharp
      if (currentLanguage === "fa") disp += " دیز";
      else disp += "♯";
      prse += "#";
    } else if (diff === -30) {
      // Flat
      if (currentLanguage === "fa") disp += " بمل";
      else disp += "♭";
      prse += "b";
    } else if (diff === 15) {
      // Sori
      disp += `<sup>${sori}</sup>`;
      prse += " sori";
    } else if (diff === -15) {
      // Koron
      disp += `<sup>${koron}</sup>`;
      prse += " koron";
    }
    dispArr.push(disp);
    parseArr.push(prse);
  });

  return {
    displayText: dispArr.join("/"),
    parseableText: parseArr.join("/"),
  };
}

/* ---------- Educational modal-function markers ---------- */
/* Distinguish scale anchor from Shahed / Finalis. Curated reference
 * assignments are read-only; legacy browser annotations remain stored but
 * no longer override public educational markers.
 */
const modalRolesByScale = window.PERSIAN_MODAL_ROLE_DEGREES || {};
let activeAvazRole = null;
const modalRoleTranslations = {
  en: { shahed: "Shahed", finalis: "Finalis", tonic: "Tonic",
    pending: "Shahed and Finalis: reference assignment pending.",
    show: "Show markers", hide: "Hide markers", details: "About these notes",
    trigger: "Notes", triggerLabel: "Shahed and Finalis notes",
    status: "Reference status", documented: "Documented model",
    provisional: "Provisional model", partial: "Partially established",
    warning: "Model limitation", sources: "Research sources" },
  fr: { shahed: "Shahed", finalis: "Note finale", tonic: "Tonique",
    pending: "Shahed et finalis : attribution en cours de vérification.",
    show: "Afficher les repères", hide: "Masquer les repères",
    trigger: "Notes", triggerLabel: "Notes Shahed et finale",
    details: "À propos de ces notes", status: "Statut de référence",
    documented: "Modèle documenté", provisional: "Modèle provisoire",
    partial: "Modèle partiellement établi", warning: "Limites du modèle",
    sources: "Sources scientifiques" },
  fa: { shahed: "شاهد", finalis: "نت پایان", tonic: "نت پایه",
    pending: "شاهد و نت پایان: تعیین نت‌ها در انتظار بررسی منابع است.",
    show: "نمایش نشانگرها", hide: "پنهان‌کردن نشانگرها",
    trigger: "نقش نت‌ها", triggerLabel: "اطلاعات شاهد و نت پایان",
    details: "دربارهٔ این نت‌ها", status: "وضعیت مستندات",
    documented: "مدل مستند", provisional: "مدل پیشنهادی",
    partial: "مدل نیمه‌مستند", warning: "محدودیت مدل",
    sources: "منابع پژوهشی" }
};
/* The pre-existing personal modal-role storage key is intentionally not read,
 * written, or deleted. A future optional personal-annotation feature can
 * migrate it explicitly without affecting reference-only markers. */
let modalRoleMarkersVisible = true;
try {
  modalRoleMarkersVisible = localStorage.getItem("persianMusicScales.showModalRoles.v1") !== "false";
} catch (err) {
  // Visibility defaults to on if local storage is unavailable.
}

/* The popover is anchored to the circle, never in the document flow.
 * Stop its clicks from rotating the circle underneath it. */
const modalRoleFloat = document.getElementById("modalRoleFloat");
const modalRoleButton = document.getElementById("modalRoleButton");
const modalRolePopover = document.getElementById("modalRolePopover");
const modalRoleButtonLabel = document.getElementById("modalRoleButtonLabel");

function setModalRolePopoverOpen(open) {
  if (!modalRolePopover || !modalRoleButton) return;
  modalRolePopover.hidden = !open;
  modalRoleButton.setAttribute("aria-expanded", String(open));
}
if (modalRoleFloat && modalRoleButton && modalRolePopover) {
  modalRoleFloat.addEventListener("click", (event) => event.stopPropagation());
  modalRoleButton.addEventListener("click", () => setModalRolePopoverOpen(modalRolePopover.hidden));
  document.addEventListener("click", (event) => {
    if (!modalRoleFloat.contains(event.target)) setModalRolePopoverOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalRolePopover.hidden) {
      setModalRolePopoverOpen(false);
      modalRoleButton.focus();
    }
  });
}

/* Avaz colors are an interface aid, not musical-function classifications.
 * The outer-circle tonal is the Avaz's existing scale degree (1–4), so the
 * highlight follows transposition and enharmonic / language re-labeling. */
const avazTonalDegree = Object.freeze({
  abuAta: 1, bayatTork: 2, afshari: 3, dashti: 4
});

function updateAvazTonalHighlight() {
  const notes = Array.from(outerScale.querySelectorAll(".dynamic-label"));
  notes.forEach((note) => {
    note.classList.remove("avaz-tonal-highlight");
    delete note.dataset.avazKey;
  });
  if (scaleSelector.value !== "Shur" || !activeAvazRole) return;

  const degree = avazTonalDegree[activeAvazRole];
  if (!Number.isInteger(degree) || !notes[degree]) return;
  const note = notes[degree];
  note.classList.add("avaz-tonal-highlight");
  note.dataset.avazKey = activeAvazRole;
  const name = translations[currentLanguage].avazhaItems[activeAvazRole] || activeAvazRole;
  const tonal = note.textContent.trim();
  const annotation = currentLanguage === "fa"
    ? `نت مرتبط با ${name}: ${tonal}`
    : currentLanguage === "fr"
      ? `Note associée à ${name} : ${tonal}`
      : `Tonal note for ${name}: ${tonal}`;
  note.title = note.title ? note.title + " · " + annotation : annotation;
  note.setAttribute("role", "img");
  note.setAttribute("aria-label", note.title);
}

function updateModalRoleMarkers() {
  const legend = document.getElementById("modalRoleLegend");
  if (!legend) return;
  const selectedScale = scaleSelector.value;
  const dictionary = modalRoleTranslations[currentLanguage] || modalRoleTranslations.en;
  if (modalRoleButton && modalRoleButtonLabel) {
    modalRoleButtonLabel.textContent = dictionary.trigger;
    modalRoleButton.setAttribute("aria-label", dictionary.triggerLabel);
  }
  const noteLabels = Array.from(outerScale.querySelectorAll(".dynamic-label"));
  noteLabels.forEach((label) => {
    label.classList.remove("modal-shahed", "modal-finalis", "modal-tonic");
    delete label.dataset.modalRoles;
    label.removeAttribute("title");
    if (label.getAttribute("role") === "img") label.removeAttribute("role");
    if (label.hasAttribute("aria-label")) label.removeAttribute("aria-label");
  });
  const roleContext = selectedScale === "Shur" && activeAvazRole
    ? "avaz." + activeAvazRole : selectedScale;
  const roles = modalRolesByScale[roleContext] || {};
  const base = roles;
  legend.replaceChildren();
  if (selectedScale === "Shur" && activeAvazRole) {
    const context = document.createElement("strong");
    context.className = "modal-role-context";
    context.textContent = translations[currentLanguage].avazhaItems[activeAvazRole] || activeAvazRole;
    legend.appendChild(context);
  }

  const markerDefinitions = selectedScale === "minor"
    ? [["tonic", "modal-tonic", "●"]]
    : [["shahed", "modal-shahed", "★"], ["finalis", "modal-finalis", "◆"]];
  let assignedCount = 0;

  if (modalRoleMarkersVisible) markerDefinitions.forEach(([role, className, symbol]) => {
    const degree = roles[role];
    if (!Number.isInteger(degree) || degree < 0 || degree >= noteLabels.length) return;
    const noteLabel = noteLabels[degree];
    noteLabel.classList.add(className);
    const existingRoles = noteLabel.dataset.modalRoles
      ? noteLabel.dataset.modalRoles.split(", ")
      : [];
    existingRoles.push(dictionary[role]);
    noteLabel.dataset.modalRoles = existingRoles.join(", ");
    const noteName = noteLabel.dataset.singleNote || noteLabel.textContent.trim();
    noteLabel.title = noteName + " — " + existingRoles.join(", ");
    noteLabel.setAttribute("role", "img");
    noteLabel.setAttribute("aria-label", noteLabel.title);

    const legendItem = document.createElement("span");
    legendItem.className = "modal-role-legend-item " + className;
    legendItem.textContent = symbol + " " + dictionary[role] + ": " + noteName;
    legend.appendChild(legendItem);
    assignedCount++;
  });

  if (!assignedCount && modalRoleMarkersVisible) {
    const pending = document.createElement("span");
    pending.className = "modal-role-pending";
    pending.textContent = dictionary.pending;
    legend.appendChild(pending);
  }

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "modal-role-visibility-button";
  toggleButton.setAttribute("aria-pressed", String(modalRoleMarkersVisible));
  toggleButton.textContent = modalRoleMarkersVisible ? dictionary.hide : dictionary.show;
  toggleButton.addEventListener("click", () => {
    modalRoleMarkersVisible = !modalRoleMarkersVisible;
    try { localStorage.setItem("persianMusicScales.showModalRoles.v1", String(modalRoleMarkersVisible)); } catch (err) {}
    updateModalRoleMarkers();
  });
  legend.appendChild(toggleButton);

  const detail = document.createElement("details");
  detail.className = "modal-role-details";
  const heading = document.createElement("summary");
  heading.textContent = dictionary.details;
  detail.appendChild(heading);
  // The model's musical explanations follow the selected UI language.
  const translatedProfile = base.localized?.[currentLanguage] || {};
  const localizedContext = translatedProfile.context || base.context || dictionary.pending;
  const localizedWarning = translatedProfile.warning ?? base.warning;
  const detailDirection = currentLanguage === "fa" ? "rtl" : "ltr";
  detail.setAttribute("dir", detailDirection);
  const status = document.createElement("p");
  const confidence = base.confidence || "partial";
  status.textContent = dictionary.status + ": " +
    (dictionary[confidence] || confidence) + " — " + localizedContext;
  detail.appendChild(status);
  if (localizedWarning) {
    const warning = document.createElement("p");
    warning.textContent = dictionary.warning + ": " + localizedWarning;
    detail.appendChild(warning);
  }
  if (Array.isArray(base.sources) && base.sources.length) {
    const sources = document.createElement("div");
    sources.className = "modal-role-sources";
    const label = document.createElement("strong");
    label.textContent = dictionary.sources + ": ";
    sources.appendChild(label);
    base.sources.forEach((item, index) => {
      if (!item || typeof item.url !== "string" || !/^https:\/\//.test(item.url)) return;
      const link = document.createElement("a");
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = (currentLanguage === "fa" ? item.labelFa
        : currentLanguage === "fr" ? item.labelFr : item.label) || item.label || ("Source " + (index + 1));
      sources.appendChild(link);
    });
    detail.appendChild(sources);
  }
  legend.appendChild(detail);
  // Apply only after modal-role markers so gold Shahed and blue Finalis
  // symbols and accessibility labels remain intact.
  updateAvazTonalHighlight();

}

/* ---------- Update Dynamic Labels for Chosen Scale ---------- */
function updateDynamicLabels() {
  const scaleName = scaleSelector.value;
  const { angles } = scaleData[scaleName];
  const { displayLabels, koron, sori } = translations[currentLanguage];

  outerScale.querySelectorAll(".dynamic-label").forEach((d) => d.remove());

  angles.forEach((angle) => {
    const { displayText, parseableText } = findClosestLabel(angle, displayLabels, koron, sori);

    const labelDiv = document.createElement("div");
    labelDiv.classList.add("dynamic-label");
    labelDiv.dataset.allNotes = parseableText;
    labelDiv.dataset.singleNote = parseableText.split("/")[0].trim();

    labelDiv.innerHTML = displayText;

    const radians = (angle - 90) * (Math.PI / 180);
    labelDiv.style.top = `${50 + 45 * Math.sin(radians)}%`;
    labelDiv.style.left = `${50 + 45 * Math.cos(radians)}%`;

    outerScale.appendChild(labelDiv);
  });

  // Update the 12 o'clock label
  const zeroResult = findClosestLabel(0, displayLabels, koron, sori);
  labelAtZeroAngle.innerHTML = zeroResult.displayText;
  labelAtZeroAngle.dataset.allNotes = zeroResult.parseableText;
  labelAtZeroAngle.dataset.singleNote = zeroResult.parseableText.split("/")[0].trim();
  updateModalRoleMarkers();
  // The notation engine is deliberately independent of the circle's
  // enharmonic text labels and uses the same seven scale angles.
  const notation = window.PERSIAN_KEY_SIGNATURE;
  if (notation) {
    notation.update({
      scaleId: scaleName,
      cents: angles.map(angle => Math.round(angle * 1200 / 360)),
      rotationCents: rotation * 1200 / 360,
      lang: currentLanguage
    });
  }
  window.dispatchEvent(new Event("persian-scale-change"));
}

function updateScaleTextSummary() {
  const summary = document.getElementById("currentScaleSummaryText");
  if (!summary) return;

  const scaleName = scaleSelector.value;
  const scale = scaleData[scaleName];
  if (!scale) return;

  const displayName =
    translations[currentLanguage] &&
    translations[currentLanguage].scales &&
    translations[currentLanguage].scales[scaleName]
      ? translations[currentLanguage].scales[scaleName]
      : scaleName;

  const cents = scale.angles.map((angle) => Math.round((angle * 1200) / 360));
  const notes = Array.from(outerScale.querySelectorAll(".dynamic-label"))
    .map((label) => label.dataset.singleNote)
    .filter(Boolean);

  summary.textContent =
    `${displayName} — cumulative pitch positions: ${cents.join(", ")} cents from the diagram's 12-o'clock reference pitch.` +
    (notes.length ? ` Current displayed notes: ${notes.join(", ")}.` : "");
}

/* ---------- Rotate the Scale on Click ---------- */
function rotateScale(evt) {
  const rect = circleContainer.getBoundingClientRect();
  const clickX = evt.clientX - rect.left - rect.width / 2;
  rotation += clickX >= 0 ? 15 : -15;

  diatonicScale.style.transform = `rotate(${rotation}deg)`;
  updateDynamicLabels();
  updateScaleTextSummary();
  populateAvazhaDynamicColumn(); // Also update Avazha column

  if (navigator.vibrate) navigator.vibrate(50);
}
circleContainer.addEventListener("click", rotateScale);

/* ========== Avazha Functionality ========== */
const avazhaContainer = document.getElementById("avazhaContainer");
const avazhaButton = document.getElementById("avazhaButton");
const avazhaColumns = document.getElementById("avazhaColumns");
const avazhaDynamicColumn = document.getElementById("avazhaDynamicColumn");

// Mount the menu outside the toolbar. It can now float in viewport coordinates
// without adding grid rows, resizing controls, or moving the scale circles.
avazhaColumns.classList.add("avazha-viewport-popover");
document.body.appendChild(avazhaColumns);

function avazhaRectOverlap(a, b) {
  if (!a || !b) return 0;
  return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
         Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
}

function positionAvazhaMenu() {
  if (avazhaColumns.classList.contains("hidden")) return;
  const edge = 10, gap = 8;
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;
  const trigger = avazhaButton.getBoundingClientRect();
  const notes = modalRoleButton.getBoundingClientRect();
  const scale = scaleSelector.getBoundingClientRect();
  const circle = circleContainer.getBoundingClientRect();

  // Measure at a neutral fixed position; never insert a layout row.
  avazhaColumns.style.visibility = "hidden";
  avazhaColumns.style.left = "0px";
  avazhaColumns.style.top = "0px";
  const panel = avazhaColumns.getBoundingClientRect();
  const width = panel.width, height = panel.height;
  const maxX = Math.max(edge, viewportWidth - edge - width);
  const maxY = Math.max(edge, viewportHeight - edge - height);
  const clampX = value => Math.max(edge, Math.min(maxX, value));
  const clampY = value => Math.max(edge, Math.min(maxY, value));

  // Prefer a nearby placement on the inside of the screen, while testing
  // alternatives for narrow phones and the mirrored Persian toolbar.
  const xOptions = [
    trigger.left - width - gap, trigger.right + gap,
    trigger.right - width, trigger.left, edge, maxX
  ].map(clampX);
  const yOptions = [
    trigger.bottom + gap, trigger.top - height - gap,
    notes.bottom + gap
  ].map(clampY);

  let best = { score: Infinity, left: edge, top: edge };
  for (const x of xOptions) for (const y of yOptions) {
    const candidate = { left: x, right: x + width, top: y, bottom: y + height };
    const paddedNotes = {
      left: notes.left - gap, right: notes.right + gap,
      top: notes.top - gap, bottom: notes.bottom + gap
    };
    const notesOverlap = avazhaRectOverlap(candidate, paddedNotes);
    const triggerOverlap = avazhaRectOverlap(candidate, trigger);
    const selectorOverlap = avazhaRectOverlap(candidate, scale);
    const circleOverlap = avazhaRectOverlap(candidate, circle);
    const distance = Math.abs(x + width / 2 - (trigger.left + trigger.right) / 2) +
                     Math.abs(y - (trigger.bottom + gap));
    const score = (notesOverlap > 0 ? 1000000 + notesOverlap : 0) +
                  (triggerOverlap > 0 ? 1000000 + triggerOverlap : 0) +
                  (selectorOverlap > 0 ? 10000 + selectorOverlap : 0) +
                  circleOverlap * .02 + distance * .5 +
                  (y < trigger.top - gap ? 30 : 0);
    if (score < best.score) best = { score, left: x, top: y };
  }
  avazhaColumns.style.left = best.left + "px";
  avazhaColumns.style.top = best.top + "px";
  avazhaColumns.style.visibility = "";
}

function setAvazhaOpen(open) {
  avazhaColumns.classList.toggle("hidden", !open);
  avazhaContainer.classList.toggle("menu-open", open);
  avazhaButton.setAttribute("aria-expanded", String(open));
  if (open) positionAvazhaMenu();
}

function toggleAvazhaColumns() {
  setAvazhaOpen(avazhaColumns.classList.contains("hidden"));
}

/* Each avaz is its own modal context, not Shur with a changed caption. */
const avazItems = Array.from(avazhaColumns.querySelectorAll(".avazha-column:first-child .avazha-item[data-translate]"));
avazItems.forEach((item) => {
  const key = item.getAttribute("data-translate").split(".")[1];
  item.setAttribute("role", "button");
  item.setAttribute("tabindex", "0");
  item.setAttribute("aria-pressed", "false");
  item.dataset.avazKey = key;
  const chooseAvaz = () => {
    activeAvazRole = activeAvazRole === key ? null : key;
    avazItems.forEach((other) => {
      const isSelected = activeAvazRole === other.getAttribute("data-translate").split(".")[1];
      other.classList.toggle("active-modal-avaz", isSelected);
      other.setAttribute("aria-pressed", String(isSelected));
    });
    Array.from(avazhaDynamicColumn.children).forEach((toneItem, index) => {
      toneItem.classList.toggle("active-modal-avaz",
        activeAvazRole === avazItems[index]?.dataset.avazKey);
    });
    // Selection is complete; collapse the menu so its list no longer
    // covers the circle's accessible modal-note help control on mobile.
    setAvazhaOpen(false);
    updateAvazhaLabel();
    updateModalRoleMarkers();
  };
  item.addEventListener("click", chooseAvaz);
  item.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      chooseAvaz();
    }
  });
});
avazhaButton.addEventListener("click", toggleAvazhaColumns);
document.addEventListener("pointerdown", (event) => {
  if (!avazhaContainer.contains(event.target) &&
      !avazhaColumns.contains(event.target)) setAvazhaOpen(false);
});
window.addEventListener("resize", positionAvazhaMenu);
window.addEventListener("scroll", positionAvazhaMenu, { passive: true });
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", positionAvazhaMenu);
  window.visualViewport.addEventListener("scroll", positionAvazhaMenu);
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !avazhaColumns.classList.contains("hidden")) {
    setAvazhaOpen(false);
    avazhaButton.focus();
  }
});

function updateAvazhaVisibility() {
  const selectedScale = scaleSelector.value;
  if (selectedScale === "Shur") {
    avazhaContainer.style.display = "flex";
    populateAvazhaDynamicColumn();
  } else {
    activeAvazRole = null;
    avazItems.forEach((item) => {
      item.classList.remove("active-modal-avaz");
      item.setAttribute("aria-pressed", "false");
    });
    setAvazhaOpen(false);
    updateAvazhaLabel();
    avazhaContainer.style.display = "none";
  }
}

function populateAvazhaDynamicColumn() {
  avazhaDynamicColumn.innerHTML = ""; // Clear existing content
  const dynamicLabels = outerScale.querySelectorAll(".dynamic-label");
  // Extract the second, third, fourth, and fifth labels
  const labelsArray = Array.from(dynamicLabels).slice(1, 5);

  labelsArray.forEach((label, index) => {
    const displayText = label.innerHTML;
    const itemDiv = document.createElement("div");
    itemDiv.classList.add("avazha-item");
    const key = avazItems[index]?.dataset.avazKey;
    if (key) {
      itemDiv.dataset.avazKey = key;
      itemDiv.classList.toggle("active-modal-avaz", activeAvazRole === key);
    }
    itemDiv.innerHTML = displayText;
    avazhaDynamicColumn.appendChild(itemDiv);
  });
  updateAvazhaLabel();
  if (!avazhaColumns.classList.contains("hidden")) positionAvazhaMenu();
}

const referenceIntroductionTranslations = {
  en: {
    title: "Persian music theory reference and interactive tools",
    first: "Persian Music Scales is an educational web application for exploring pitch and interval relationships used in Persian classical music. It includes interactive models for Shur, Nava, Segah, Homayoun, Esfahan, Chahargah and Mahur / Rast Panjgah, together with transposition, scale playback, a chromatic tuner and browser-based melody analysis.",
    second: "The numerical scale models describe pitch collections used by this application. They are not complete definitions of a dastgah or gusheh: modal identity can also depend on melodic hierarchy, finalis, shahed, characteristic phrases, variable tones, modulation, context and performance practice.",
    links: ["Reference", "Methodology", "Audio analysis", "Glossary", "Dataset"]
  },
  fr: {
    title: "Références théoriques et outils interactifs de musique persane",
    first: "Persian Music Scales est une application pédagogique consacrée aux hauteurs et aux intervalles de la musique classique persane. Elle présente des modèles interactifs de Šur, Navā, Segāh, Homāyun, Esfahān, Čahārgāh et Māhur / Rāst-Panjgāh, ainsi que des outils de transposition, d’écoute des gammes, d’accordage chromatique et d’analyse mélodique dans le navigateur.",
    second: "Les modèles numériques décrivent les collections de hauteurs employées par l’application ; ils ne définissent pas à eux seuls un dastgāh ou un guše. L’identité modale dépend aussi de la hiérarchie mélodique, de la note finale (finalis), du šāhed, des phrases caractéristiques, des degrés mobiles, des modulations, du contexte et des pratiques d’interprétation.",
    links: ["Documentation", "Méthodologie", "Analyse audio", "Glossaire", "Données"]
  },
  fa: {
    title: "منابع نظری موسیقی دستگاهی ایران و ابزارهای تعاملی",
    first: "«گام‌های موسیقی ایرانی» برنامه‌ای آموزشی برای بررسی درجات صوتی و روابط فاصله‌ای در موسیقی دستگاهی ایران است. این برنامه مدل‌های تعاملیِ شور، نوا، سه‌گاه، همایون، اصفهان، چهارگاه و ماهور / راست‌پنجگاه را به همراه ابزارهای انتقال گام، پخش صوتی، تیونر کروماتیک و تحلیل ملودی در مرورگر ارائه می‌کند.",
    second: "مدل‌های عددیِ برنامه، مجموعهٔ درجات صوتی را توصیف می‌کنند، نه ساختار کامل یک دستگاه یا گوشه را. هویت مُدال همچنین به سلسله‌مراتب ملودیک، نت پایانی، شاهد، جمله‌های شاخص، درجات متغیر، مدگردی، بافت موسیقایی و شیوهٔ اجرا وابسته است.",
    links: ["منابع", "روش‌شناسی", "تحلیل صوت", "واژه‌نامه", "مجموعه‌داده"]
  }
};

function updateReferenceIntroduction() {
  const copy = referenceIntroductionTranslations[currentLanguage] || referenceIntroductionTranslations.en;
  const section = document.querySelector(".project-introduction");
  if (!section) return;
  section.lang = currentLanguage;
  section.dir = currentLanguage === "fa" ? "rtl" : "ltr";
  const title = document.getElementById("projectIntroductionTitle");
  const paragraphs = section.querySelectorAll(":scope > p");
  const anchors = section.querySelectorAll(".project-reference-links a");
  title.textContent = copy.title;
  if (paragraphs[0]) paragraphs[0].textContent = copy.first;
  if (paragraphs[1]) paragraphs[1].textContent = copy.second;
  const preview = section.querySelector(".project-preview");
  if (preview) {
    const captions = { en: "Shur scale model in the interactive explorer.", fr: "Modèle de la gamme de Shur dans l’explorateur interactif.", fa: "مدل گام شور در نمایشگر تعاملی." };
    const caption = captions[currentLanguage] || captions.en;
    preview.querySelector("img").alt = caption;
    preview.querySelector("figcaption").textContent = caption;
  }
  anchors.forEach((anchor, index) => {
    anchor.textContent = copy.links[index];
    const url = new URL(anchor.getAttribute("href"), document.baseURI);
    url.searchParams.set("lang", currentLanguage);
    anchor.href = url.href;
  });
}

/* ========== Update UI Controls (Translation) ========== */
function updateUIControls() {
  const { scales, playButton, title, bottomNav, avazha, avazhaItems, installPopup, myAppLabel } =
    translations[currentLanguage];

  Array.from(scaleSelector.options).forEach((opt) => {
    opt.textContent = scales[opt.value];
  });
  playScaleBtn.textContent = playButton;

  // Update the page title
  document.title =
    currentLanguage === "fa"
      ? "گام‌های موسیقی ایرانی – دستگاه، ریزپرده و تحلیل تعاملی"
      : currentLanguage === "fr"
        ? "Échelles de musique persane – Dastgah, microtons et analyse interactive"
        : "Persian Music Scales – Dastgah, Microtones & Scale Analyzer";
  pageTitle.textContent = title;

  // Update bottom navigation labels
  bottomNavLabels.forEach((label) => {
    const keyPath = label.getAttribute("data-translate").split(".");
    let text = translations[currentLanguage];
    keyPath.forEach((key) => {
      text = text[key];
    });
    label.textContent = text;
  });

  updateReferenceIntroduction();

  // Update Avazha label
  updateAvazhaLabel();

  // Update Avazha fixed items translations
  const avazhaFixedItems = document.querySelectorAll(
    ".avazha-column:first-child .avazha-item[data-translate]"
  );
  avazhaFixedItems.forEach((item) => {
    const key = item.getAttribute("data-translate").split(".")[1]; // e.g. "abuAta"
    if (translations[currentLanguage].avazhaItems && translations[currentLanguage].avazhaItems[key]) {
      item.textContent = translations[currentLanguage].avazhaItems[key];
    }
  });

  // Update Pop-up Content
  updatePopupContent();
  updateInstallInvitationTranslations();

  // Update My App Label
  const myAppLabelElement = document.querySelector(".my-app-label");
  if (myAppLabelElement) {
    myAppLabelElement.textContent = myAppLabel;
  }
}

function updateAvazhaLabel() {
  const avazhaLabel = document.getElementById("avazhaLabel");
  const localized = translations[currentLanguage];
  if (!activeAvazRole || scaleSelector.value !== "Shur") {
    delete avazhaButton.dataset.avazKey;
    avazhaLabel.textContent = localized.avazha;
    avazhaButton.setAttribute("aria-label", localized.avazha);
    return;
  }

  // The tonal is derived from the currently rotated/transposed outer scale,
  // not a fixed note assigned to the modal name.
  avazhaButton.dataset.avazKey = activeAvazRole;
  const selectedIndex = avazItems.findIndex(item =>
    item.getAttribute("data-translate") === "avazha." + activeAvazRole
  );
  const tone = avazhaDynamicColumn.children[selectedIndex]?.textContent?.trim() || "";
  const name = localized.avazhaItems[activeAvazRole] || activeAvazRole;

  // Keep the selected name and its tonal on their own lines. A single growing
  // text node used to widen the auto-sized toolbar column and shift the entire
  // scale layout (especially in Persian RTL on narrow phones).
  const nameLine = document.createElement("span");
  nameLine.className = "avazha-selected-name";
  nameLine.textContent = name;
  const lines = [nameLine];
  if (tone) {
    const toneLine = document.createElement("span");
    toneLine.className = "avazha-selected-tone";
    toneLine.textContent = tone;
    lines.push(toneLine);
  }
  avazhaLabel.replaceChildren(...lines);
  avazhaButton.setAttribute("aria-label", tone ? name + " · " + tone : name);
}

function updatePopupContent() {
  const { installPopup } = translations[currentLanguage];
  document.getElementById("popupTitle").textContent = installPopup.title;
  document.getElementById("instructionShare").textContent = installPopup.share;
  document.getElementById("instructionAdd").textContent = installPopup.addHome;
  dismissPopupBtn.textContent = installPopup.dismiss;
}

/* ---------- Language Selector Change ---------- */
languageSelector.addEventListener("change", () => {
  currentLanguage = languageSelector.value;
  document.documentElement.lang = currentLanguage;
  try { localStorage.setItem("persianMusicScalesLanguage", currentLanguage); } catch (_) {}
  updateStaticLabels();
  updateDynamicLabels();
  updateScaleTextSummary();
  updateUIControls();
  populateAvazhaDynamicColumn();

  // Adjust RTL for Farsi
  if (currentLanguage === "fa") {
    document.body.classList.add("rtl");
  } else {
    document.body.classList.remove("rtl");
  }
  if (!avazhaColumns.classList.contains("hidden")) positionAvazhaMenu();
});

/* ---------- Scale Selector Change ---------- */
scaleSelector.addEventListener("change", () => {
  updateOuterScale(scaleSelector.value);
  updateDynamicLabels();
  updateScaleTextSummary();
  updateUIControls();
  updateAvazhaVisibility();
  if (navigator.vibrate) navigator.vibrate(100);
});

/* ========== Installation invitations: mobile vs desktop ========== */
const desktopInstallNotice = document.getElementById("desktopInstallNotice");
const desktopInstallAction = document.getElementById("desktopInstallAction");
const desktopInstallDismiss = document.getElementById("desktopInstallDismiss");
const desktopInstallDismissKey = "persianMusicScales.desktopInstallDismissedAt.v1";
const installTranslations = {
  en: { title: "Install Persian Music Scales", action: "Install", native: "Install the app directly on your computer.", chrome: "Use the install icon in your browser address bar.", safari: "In Safari, choose File > Add to Dock.", other: "Check the browser menu for an install option.", close: "Dismiss installation tip", mobile: "Install on your phone" },
  fr: { title: "Installer Persian Music Scales", action: "Installer", native: "Installez l'application sur votre ordinateur.", chrome: "Utilisez l'icône d'installation dans la barre d'adresse.", safari: "Dans Safari, choisissez Fichier > Ajouter au Dock.", other: "Consultez le menu du navigateur pour l'installation.", close: "Masquer le conseil d'installation", mobile: "Installer sur votre téléphone" },
  fa: { title: "نصب گام‌های موسیقی ایرانی", action: "نصب", native: "برنامه را روی رایانه نصب کنید.", chrome: "از نماد نصب در نوار آدرس مرورگر استفاده کنید.", safari: "در Safari از منوی File گزینهٔ Add to Dock را انتخاب کنید.", other: "گزینهٔ نصب را در منوی مرورگر بررسی کنید.", close: "بستن پیشنهاد نصب", mobile: "نصب برنامه روی تلفن" }
};
function isPWAInstalled() {
  return installCompletedThisSession ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    navigator.standalone === true;
}
function isPhoneBrowser() {
  // A narrow desktop window is not a phone; tablets are excluded as well.
  const agent = navigator.userAgent || "";
  return /iPhone|iPod/i.test(agent) ||
    (/Android/i.test(agent) && /Mobile/i.test(agent)) ||
    (navigator.userAgentData?.mobile === true && !/iPad|Tablet/i.test(agent));
}
function isDesktopInstallDismissed() {
  try {
    const value = Number(localStorage.getItem(desktopInstallDismissKey));
    return value > 0 && Date.now() - value < 14 * 86400000;
  } catch (_) { return false; }
}
function updateInstallInvitationTranslations() {
  const copy = installTranslations[currentLanguage] || installTranslations.en;
  document.getElementById("desktopInstallTitle").textContent = copy.title;
  desktopInstallAction.textContent = copy.action;
  desktopInstallDismiss.setAttribute("aria-label", copy.close);
  myAppButton.setAttribute("aria-label", copy.mobile);
  const agent = navigator.userAgent || "";
  const message = deferredPrompt ? copy.native :
    /Edg|Chrome|Chromium/i.test(agent) ? copy.chrome :
    /Safari/i.test(agent) ? copy.safari : copy.other;
  document.getElementById("desktopInstallDescription").textContent = message;
  desktopInstallNotice.dir = currentLanguage === "fa" ? "rtl" : "ltr";
}
function refreshInstallInvitations() {
  const installed = isPWAInstalled();
  const phone = isPhoneBrowser();
  myAppContainer.style.display = !installed && phone ? "flex" : "none";
  desktopInstallNotice.hidden = installed || phone || isDesktopInstallDismissed();
  desktopInstallAction.hidden = !deferredPrompt;
  updateInstallInvitationTranslations();
}
async function promptPWAInstall() {
  const prompt = deferredPrompt;
  if (!prompt) return;
  deferredPrompt = null;
  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice?.outcome === "accepted") installCompletedThisSession = true;
  } catch (error) {
    console.warn("PWA install prompt unavailable:", error);
  }
  refreshInstallInvitations();
}
function toggleMyAppButton() { refreshInstallInvitations(); }
desktopInstallDismiss.addEventListener("click", () => {
  try { localStorage.setItem(desktopInstallDismissKey, String(Date.now())); } catch (_) {}
  refreshInstallInvitations();
});
desktopInstallAction.addEventListener("click", () => { void promptPWAInstall(); });
myAppButton.addEventListener("click", () => {
  if (isPWAInstalled() || !isPhoneBrowser()) return;
  if (deferredPrompt) void promptPWAInstall();
  else installPopup.style.display = "flex";
});
closePopupBtn.addEventListener("click", () => { installPopup.style.display = "none"; });
dismissPopupBtn.addEventListener("click", () => { installPopup.style.display = "none"; });
window.addEventListener("appinstalled", () => {
  installCompletedThisSession = true;
  deferredPrompt = null;
  installPopup.style.display = "none";
  refreshInstallInvitations();
});
window.addEventListener("pageshow", refreshInstallInvitations);
window.addEventListener("focus", refreshInstallInvitations);
if (window.matchMedia("(display-mode: standalone)").addEventListener) {
  window.matchMedia("(display-mode: standalone)").addEventListener("change", refreshInstallInvitations);
}

/* ========== Initial Setup Calls ========== */
updateOuterScale("Shur");
updateStaticLabels();
updateDynamicLabels();
updateScaleTextSummary();
updateUIControls();
updateAvazhaVisibility();
toggleMyAppButton();

/* ========== Audio & Teeter Code (Play Scale) ========== */
const baseFrequencies = {
  Do: 261.63,
  Re: 293.66,
  Mi: 329.63,
  Fa: 349.23,
  Sol: 392.0,
  La: 440.0,
  Si: 493.88,
  C: 261.63,
  D: 293.66,
  E: 329.63,
  F: 349.23,
  G: 392.0,
  A: 440.0,
  B: 493.88,
};

function adjustFrequencyByCents(freq, cents) {
  return freq * Math.pow(2, cents / 1200);
}

function parseNote(note) {
  const match = note.match(/^([A-G]|Do|Re|Mi|Fa|Sol|La|Si)([#b]?)(?:\s+(koron|sori))?$/i);
  if (!match) return null;

  const base = match[1];
  let frequency = baseFrequencies[base];
  if (!frequency) return null;

  if (match[2] === "#") {
    frequency = adjustFrequencyByCents(frequency, 100);
  } else if (match[2] === "b") {
    frequency = adjustFrequencyByCents(frequency, -100);
  }

  if (match[3] && match[3].toLowerCase() === "koron") {
    frequency = adjustFrequencyByCents(frequency, -50);
  } else if (match[3] && match[3].toLowerCase() === "sori") {
    frequency = adjustFrequencyByCents(frequency, 50);
  }

  return frequency;
}

// Both listening modes use the same exact circle model and piano voice.
const pianoLaunch = document.getElementById("scaleKeyboardButton");
const pianoDialog = document.getElementById("scaleKeyboardDialog");
const pianoKeys = document.getElementById("scaleKeyboardKeys");
const pianoTitle = document.getElementById("scaleKeyboardTitleText");
const pianoClose = document.getElementById("scaleKeyboardClose");
const pianoStatus = document.getElementById("scaleKeyboardStatus");
const pianoRange = document.getElementById("scaleKeyboardRange");
const pianoHelp = document.getElementById("scaleKeyboardHelp");
const pianoShortcuts = "asdfghjkqwertyu";
const desktopPiano = window.matchMedia("(hover: hover) and (pointer: fine)");
let pianoOctaves = 1;
const pianoCopy = {
  en: { open: "Play the scale yourself", title: "Scale keyboard", close: "Close", range: "Keyboard range", one: "1 octave", two: "2 octaves", touch: "Tap the notes to play.", desktop: "Click a note or use", error: "Audio could not start. Tap again to retry." },
  fr: { open: "Jouer la gamme vous-même", title: "Clavier de la gamme", close: "Fermer", range: "Étendue du clavier", one: "1 octave", two: "2 octaves", touch: "Touchez les notes pour jouer.", desktop: "Cliquez sur une note ou utilisez", error: "Impossible de démarrer le son. Réessayez." },
  fa: { open: "گام را خودتان بنوازید", title: "صفحه‌کلید گام", close: "بستن", range: "گسترهٔ صفحه‌کلید", one: "۱ اکتاو", two: "۲ اکتاو", touch: "برای نواختن، نت‌ها را لمس کنید.", desktop: "روی نت کلیک کنید یا از این کلیدها استفاده کنید:", error: "پخش صدا آغاز نشد. دوباره تلاش کنید." }
};
// Track each struck pad separately so overlapping notes, repeated taps and
// octave-equivalent pitches all retain their correct outer-circle feedback.
const manualPianoNotes = new Map();
function renderManualPianoHighlights() {
  const labels = Array.from(outerScale.querySelectorAll(".dynamic-label"));
  const activeDegrees = new Set(Array.from(manualPianoNotes.values(), note => note.pitch.degree % labels.length));
  labels.forEach((label, index) => label.classList.toggle("piano-note-active", activeDegrees.has(index)));
}
function clearManualPianoHighlights() {
  for (const [key, note] of manualPianoNotes) {
    clearTimeout(note.timer);
    key.classList.remove("key-sounding");
  }
  manualPianoNotes.clear();
  renderManualPianoHighlights();
}
function endManualPianoNote(key, note) {
  if (manualPianoNotes.get(key) !== note) return;
  clearTimeout(note.timer);
  manualPianoNotes.delete(key);
  key.classList.remove("key-sounding");
  renderManualPianoHighlights();
}
const piano = PersianScalePiano.player(pitch => {
  if (!pitch) clearManualPianoHighlights();
  const labels = outerScale.querySelectorAll(".dynamic-label");
  labels.forEach((label, index) => label.classList.toggle("teeter-animate", !!pitch && index === pitch.degree % labels.length));
});
function selectedPianoNotes(octaves = 1) {
  const tr = translations[currentLanguage];
  const root = findClosestLabel(0, tr.displayLabels, tr.koron, tr.sori).parseableText.split("/")[0].trim();
  const tonic = parseNote(root);
  const angles = scaleData[scaleSelector.value].angles;
  return PersianScalePiano.notes(angles, tonic, octaves).map(pitch => {
    const label = findClosestLabel(angles[pitch.degree % angles.length], tr.displayLabels, tr.koron, tr.sori);
    return { ...pitch, label: label.displayText.replace(/<\/?sup>/g, " ").split("/")[0].trim() };
  });
}
function pianoError() {
  pianoStatus.textContent = pianoCopy[currentLanguage].error;
}
function playOuterScale() {
  pianoStatus.textContent = "";
  piano.play(selectedPianoNotes()).catch(pianoError);
}
let currentPianoNotes = [];
function refreshScaleKeyboard() {
  clearManualPianoHighlights();
  const copy = pianoCopy[currentLanguage];
  pianoLaunch.setAttribute("aria-label", copy.open);
  pianoLaunch.title = copy.open;
  pianoTitle.textContent = copy.title + " · " + translations[currentLanguage].scales[scaleSelector.value];
  pianoClose.setAttribute("aria-label", copy.close);
  pianoClose.title = copy.close;
  const showShortcuts = desktopPiano.matches;
  pianoHelp.textContent = showShortcuts ? copy.desktop + " A S D F G H J K" + (pianoOctaves === 2 ? " / Q W E R T Y U." : ".") : copy.touch;
  pianoRange.setAttribute("aria-label", copy.range);
  for (const button of pianoRange.querySelectorAll("button")) {
    const count = Number(button.dataset.octaves);
    button.textContent = count === 1 ? copy.one : copy.two;
    button.setAttribute("aria-pressed", String(count === pianoOctaves));
  }
  pianoDialog.dir = currentLanguage === "fa" ? "rtl" : "ltr";
  pianoDialog.dataset.octaves = String(pianoOctaves);
  pianoDialog.classList.toggle("piano-desktop-input", showShortcuts);
  currentPianoNotes = selectedPianoNotes(pianoOctaves);
  const activeIndex = pianoKeys.contains(document.activeElement) ? Number(document.activeElement.dataset.degree) : -1;
  const keys = currentPianoNotes.map((pitch, index) => {
    const key = document.createElement("button");
    key.type = "button";
    key.className = "scale-piano-key";
    if (pitch.cents % 1200 === 0) key.classList.add("piano-tonic");
    key.dataset.register = String(Math.floor(pitch.cents / 1200));
    key.dataset.degree = String(index);
    key.dataset.cents = String(pitch.cents);
    key.dataset.hz = String(pitch.hz);
    key.setAttribute("aria-label", pitch.label + " · " + pitch.cents + " cents");
    const parts = [["piano-note", pitch.label], ["piano-cents", pitch.cents + "¢"]];
    if (showShortcuts) {
      parts.push(["piano-shortcut", pianoShortcuts[index].toUpperCase()]);
      key.setAttribute("aria-keyshortcuts", pianoShortcuts[index].toUpperCase());
    }
    for (const [cls, value] of parts) {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = value;
      key.append(span);
    }
    return key;
  });
  const rows = [keys.slice(0, 8), keys.slice(8)].filter(row => row.length).map((row, i) => {
    const group = document.createElement("div");
    group.className = "scale-piano-row" + (i ? " scale-piano-upper" : "");
    group.append(...row);
    return group;
  });
  pianoKeys.replaceChildren(...rows);
  if (activeIndex >= 0) keys[Math.min(activeIndex, keys.length - 1)]?.focus({ preventScroll: true });
}
function tapScaleKey(key) {
  if (!key) return;
  const pitch = currentPianoNotes[Number(key.dataset.degree)];
  if (!pitch) return;
  pianoStatus.textContent = "";
  // tap() stops an automatic sequence synchronously before resuming audio.
  // Start visual feedback after that reset, without waiting on mobile audio.
  const playing = piano.tap(pitch);
  const old = manualPianoNotes.get(key);
  if (old) clearTimeout(old.timer);
  const note = { pitch, timer: null };
  manualPianoNotes.set(key, note);
  key.classList.add("key-sounding");
  renderManualPianoHighlights();
  note.timer = setTimeout(() => endManualPianoNote(key, note), PersianScalePiano.noteDurationMs);
  playing.then(started => {
    if (!started) return endManualPianoNote(key, note);
    // Restart the release window at scheduling time if audio had to resume.
    if (manualPianoNotes.get(key) !== note) return;
    clearTimeout(note.timer);
    note.timer = setTimeout(() => endManualPianoNote(key, note), PersianScalePiano.noteDurationMs);
  }).catch(() => {
    endManualPianoNote(key, note);
    pianoError();
  });
}
function revealPianoDock() {
  const panel = pianoDialog.getBoundingClientRect();
  const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
  const bottom = (nav?.top ?? window.innerHeight) - 10;
  // No fixed overlay: scroll only as far as necessary on short screens.
  if (panel.bottom > bottom) window.scrollBy({ top: panel.bottom - bottom, behavior: "instant" });
  else if (panel.top < 0) window.scrollBy({ top: panel.top - 10, behavior: "instant" });
}
// Remember the exact viewport before opening, not the position after
// revealing either octave. Closing must undo only the dock's scroll change.
let pianoReturnScroll = null;
function setPianoDockOpen(open) {
  if (open === !pianoDialog.hidden) return;
  if (open) pianoReturnScroll = { left: window.scrollX, top: window.scrollY };
  piano.stop();
  pianoDialog.hidden = !open;
  pianoLaunch.setAttribute("aria-expanded", String(open));
  if (open) {
    refreshScaleKeyboard();
    pianoKeys.querySelector("button")?.focus({ preventScroll: true });
    revealPianoDock();
  } else {
    const previous = pianoReturnScroll;
    pianoReturnScroll = null;
    // Force the collapsed layout to settle before restoring the old offset.
    pianoLaunch.getBoundingClientRect();
    pianoLaunch.focus({ preventScroll: true });
    if (previous) window.scrollTo({ ...previous, behavior: "instant" });
  }
}
pianoLaunch.addEventListener("click", () => setPianoDockOpen(pianoDialog.hidden));
pianoRange.addEventListener("click", event => {
  const button = event.target.closest("button[data-octaves]");
  if (!button) return;
  const count = Number(button.dataset.octaves);
  if ((count !== 1 && count !== 2) || count === pianoOctaves) return;
  piano.stop();
  pianoOctaves = count;
  refreshScaleKeyboard();
  revealPianoDock();
});
desktopPiano.addEventListener?.("change", refreshScaleKeyboard);
pianoClose.addEventListener("click", () => setPianoDockOpen(false));
// Suppress the native long-press selection/callout only on playable pads.
for (const type of ["selectstart", "contextmenu", "dragstart"]) {
  pianoKeys.addEventListener(type, event => {
    if (event.target.closest("button[data-degree]")) event.preventDefault();
  });
}
pianoKeys.addEventListener("pointerdown", event => {
  const key = event.target.closest("button[data-degree]");
  if (!key || event.button !== 0) return;
  event.preventDefault();
  key.focus({ preventScroll: true });
  tapScaleKey(key);
});
pianoKeys.addEventListener("click", event => {
  const key = event.target.closest("button[data-degree]");
  if (key && event.detail === 0) tapScaleKey(key);
});
pianoDialog.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    setPianoDockOpen(false);
    return;
  }
  if (!desktopPiano.matches || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
  const index = pianoShortcuts.indexOf(event.key.toLowerCase());
  if (index < 0 || index >= currentPianoNotes.length || event.key.length !== 1) return;
  event.preventDefault();
  if (!event.repeat) tapScaleKey(pianoKeys.querySelectorAll(".scale-piano-key")[index]);
});
window.addEventListener("persian-scale-change", () => {
  piano.stop();
  refreshScaleKeyboard();
});
document.addEventListener("visibilitychange", () => { if (document.hidden) piano.stop(); });
window.addEventListener("pagehide", piano.stop);
refreshScaleKeyboard();
playScaleBtn.addEventListener("click", playOuterScale);

/* ========== 4) Language Detection Script ========== */
const userLang = (navigator.language || "en").toLowerCase();
const langSelector = document.getElementById("languageSelector");
const requestedLang = new URLSearchParams(window.location.search).get("lang");
let storedLang = "";
try { storedLang = localStorage.getItem("persianMusicScalesLanguage") || ""; } catch (_) {}
const browserLang = userLang.startsWith("fa") ? "fa" : userLang.startsWith("fr") ? "fr" : "en";
langSelector.value = ["en", "fr", "fa"].includes(requestedLang) ? requestedLang :
  ["en", "fr", "fa"].includes(storedLang) ? storedLang : browserLang;
// Trigger language switch based on selection
langSelector.dispatchEvent(new Event("change"));

/* ========== 5) Refresh installation invitation on load ========== */
window.addEventListener("load", refreshInstallInvitations);
