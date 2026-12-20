/* =========================================================
   Innioasis Y1 — 12-Step First-Time Setup Controller
   ========================================================= */

import { initLang, setLang, getLang, onLangChange, t } from "./i18n.js";
import {
  GITHUB_LATEST_SDCARD_ZIP_URL,
  fetchLatestSha256,
  downloadLatestSdcardZip,
  downloadModularRelease,
  renderDevicePicker,
  renderSoftwarePicker,
  getSelectedProgramIds,
  verifySha256,
  listRepoThemes,
  formatBytes,
  detectOS,
  supportsDirectoryPicker,
  loadImageFromFile,
  imageToBootRaw,
  imageToWallpaperPng,
  isZipMagic,
  inspectThemeZip,
  buildDragToDeviceZip,
  pickAndVerifyY1Drive,
  writeFilesDirectlyToDirectory,
  triggerDownload,
  loadFflate,
  refreshIcons,
} from "./packager.js";

const FROM_Y1 = new URLSearchParams(location.search).get("from") === "y1";
const START_STEP = FROM_Y1 ? 1 : 0;
const TOTAL_STEPS = 13; // Steps 1–12 + Finish
const OPTIONAL_STEPS = new Set([3, 6, 7, 10, 11]);

const PRESET_DEFAULTS = {
  battery: { cpu_mode: "0", dual_core: "0", eco_mode: "2", screen_off_clamp: "1", brightness_pct: "50" },
  balanced: { cpu_mode: "1", dual_core: "1", eco_mode: "0", screen_off_clamp: "1", brightness_pct: "65" },
  performance: { cpu_mode: "2", dual_core: "2", eco_mode: "0", screen_off_clamp: "0", brightness_pct: "80" },
};

const state = {
  step: START_STEP,
  deviceId: "y1",
  selectedPrograms: ["meui", "rockbox"],
  bootRawBytes: null,
  wallpaperPngBytes: null,
  themeFile: null, // { name, bytes, cfgPath, cfgLines, repoFilename? }
  sdcardZipBytes: null,
  busy: false,
};

function isProgramSelected(id) {
  return Array.isArray(state.selectedPrograms) && state.selectedPrograms.includes(id);
}

function getActiveSteps() {
  const steps = [];
  if (!FROM_Y1) steps.push(0);
  steps.push(1, "software", 2, 3, 4, 5, 6, 7, 8, 9);
  if (isProgramSelected("rockbox")) steps.push(10, 11);
  steps.push(12, 13);
  return steps;
}

function syncProgramVisibility() {
  for (const prog of ["meui", "rockbox"]) {
    const radio = $(`input[name="default_boot"][value="${prog}"]`);
    const card = radio?.closest(".choice-card");
    const show = isProgramSelected(prog);
    if (card) card.hidden = !show;
    if (!show && radio?.checked) {
      const fallback = $('input[name="default_boot"][value="configapp"]');
      if (fallback) fallback.checked = true;
    }
  }
  buildStepDots();
  updateDotsUI();
}

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

/* ---------- Toast Popup & Slider Fill Helpers ---------- */

let toastTimer = null;

function showToast(msg, kind = "info", durationMs = 3400) {
  const el = $("#toast");
  if (!el || !msg) return;
  const iconName =
    kind === "ok" ? "check" : kind === "error" ? "x" : kind === "warn" ? "alert-triangle" : "info";
  el.className = `toast toast-${kind}`;
  el.innerHTML = `<i data-lucide="${iconName}"></i><span></span>`;
  el.querySelector("span").textContent = msg;
  el.hidden = false;
  refreshIcons();

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
    el.innerHTML = "";
  }, durationMs);
}

function syncRangeFill(input) {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const val = Number(input.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  input.style.setProperty("--range-pct", `${pct}%`);
}

function isCurrentOptionalStepEmpty() {
  switch (state.step) {
    case 3:
      return !$("#wifiSsid").value.trim();
    case 6:
      return !state.bootRawBytes;
    case 7:
      return !state.wallpaperPngBytes;
    case 10:
      return !state.themeFile;
    case 11:
      return !$("#rbPrefsEnabled").checked;
    default:
      return false;
  }
}

function updateNextButtonLabel() {
  const label = $("#nextStepLabel");
  if (!label) return;
  const showSkip = OPTIONAL_STEPS.has(state.step) && isCurrentOptionalStepEmpty();
  label.textContent = showSkip ? t("common.skip") : t("common.next");
}

/* ---------- Non-clickable Dot Indicator ---------- */

function buildStepDots() {
  const list = $("#stepDots");
  list.innerHTML = "";
  for (const stepId of getActiveSteps()) {
    const li = document.createElement("li");
    li.className = "step-dot";
    li.dataset.index = String(stepId);
    list.appendChild(li);
  }
}

function updateDotsUI() {
  const steps = getActiveSteps();
  const curIdx = Math.max(0, steps.indexOf(state.step));
  $$("#stepDots .step-dot").forEach((dot, idx) => {
    dot.classList.toggle("is-done", idx < curIdx);
    dot.classList.toggle("is-current", idx === curIdx);
  });

  const lastStep = steps[steps.length - 1];
  const numberedTotal = steps.filter((s) => s !== 0 && s !== lastStep).length;
  const numberedCur = steps.slice(0, curIdx + 1).filter((s) => s !== 0 && s !== lastStep).length;
  $("#srStepStatus").textContent =
    state.step === 0
      ? t("s0.title")
      : state.step === lastStep
        ? t("setup.reviewStep")
        : t("setup.stepOf", { current: numberedCur, total: numberedTotal });

  $("#prevStepBtn").hidden = curIdx === 0;
  $("#nextStepBtn").hidden = curIdx === steps.length - 1;
  updateNextButtonLabel();
}

function goToStep(nextStep, { focusHeading = true } = {}) {
  const steps = getActiveSteps();
  const resolved = steps.includes(nextStep) ? nextStep : steps[0];
  state.step = resolved;

  $$(".step-panel").forEach((panel) => {
    const isActive = panel.dataset.step === String(resolved);
    panel.hidden = !isActive;
    if (isActive) {
      panel.scrollTop = 0;
    }
  });

  updateDotsUI();

  if (resolved === TOTAL_STEPS) {
    renderReview();
  }

  if (focusHeading) {
    const heading = $(`.step-panel[data-step="${resolved}"] .step-heading`);
    heading?.focus({ preventScroll: true });
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- Step 1: Language ---------- */

function initStep1() {
  const radios = $$('input[name="lang"]');
  const syncRadiosFromLang = (lang) => {
    const val = lang === "ko" ? "1" : "0";
    radios.forEach((r) => {
      r.checked = r.value === val;
    });
  };

  syncRadiosFromLang(getLang());
  onLangChange((lang) => {
    syncRadiosFromLang(lang);
    updateDotsUI();
    updateFsaNote();
    if (!state.bootRawBytes) drawPlaceholderCanvas($("#bootPreviewCanvas"));
    if (!state.wallpaperPngBytes) drawPlaceholderCanvas($("#wallPreviewCanvas"));
    if (state.step === TOTAL_STEPS) renderReview();
  });

  radios.forEach((r) => {
    r.addEventListener("change", () => {
      if (r.checked) {
        setLang(r.value === "1" ? "ko" : "en");
      }
    });
  });
}

/* ---------- Step 2: Date & Time ---------- */

function getConfiguredEpoch() {
  const mode = $('input[name="time_mode"]:checked')?.value || "auto";
  if (mode === "manual") {
    const val = $("#manualDatetime").value;
    if (val) {
      const parsed = new Date(val);
      if (!Number.isNaN(parsed.getTime())) {
        return Math.floor(parsed.getTime() / 1000) - parsed.getTimezoneOffset() * 60;
      }
    }
  }
  const now = new Date();
  return Math.floor(now.getTime() / 1000) - now.getTimezoneOffset() * 60;
}

function updateClockPreview() {
  const mode = $('input[name="time_mode"]:checked')?.value || "auto";
  let displayDate;
  if (mode === "manual" && $("#manualDatetime").value) {
    const parsed = new Date($("#manualDatetime").value);
    displayDate = Number.isNaN(parsed.getTime())
      ? $("#manualDatetime").value.replace("T", " ")
      : parsed.toLocaleString(getLang() === "ko" ? "ko-KR" : "en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
  } else {
    displayDate = new Date().toLocaleString(getLang() === "ko" ? "ko-KR" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }
  $("#liveClockDisplay").textContent = displayDate;
}

function initStep2() {
  const now = new Date();
  const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
  $("#manualDatetime").value = localIso;

  const syncMode = () => {
    const manual = $('input[name="time_mode"]:checked')?.value === "manual";
    $("#manualTimeWrap").hidden = !manual;
    updateClockPreview();
  };

  $$('input[name="time_mode"]').forEach((r) => r.addEventListener("change", syncMode));
  $("#manualDatetime").addEventListener("input", updateClockPreview);

  syncMode();
  setInterval(updateClockPreview, 1000);
}

/* ---------- Step 3: Wi-Fi ---------- */

function initStep3() {
  const ssidInput = $("#wifiSsid");
  const passInput = $("#wifiPassword");
  const toggleBtn = $("#toggleWifiPass");

  ssidInput.addEventListener("input", updateNextButtonLabel);

  toggleBtn.addEventListener("click", () => {
    const showing = passInput.type === "text";
    passInput.type = showing ? "password" : "text";
    toggleBtn.setAttribute("aria-pressed", String(!showing));
    toggleBtn.setAttribute("aria-label", showing ? t("s3.showPass") : t("s3.hidePass"));
    toggleBtn.innerHTML = `<i data-lucide="${showing ? "eye" : "eye-off"}"></i>`;
    refreshIcons();
  });
}

/* ---------- Step 4: Optimize ---------- */

function initStep4() {
  const brightness = $("#brightnessPct");
  const brightnessOut = $("#brightnessOut");

  const applyPresetToControls = (preset) => {
    const defs = PRESET_DEFAULTS[preset] || PRESET_DEFAULTS.balanced;
    $("#cpuMode").value = defs.cpu_mode;
    $("#dualCore").value = defs.dual_core;
    $("#ecoMode").value = defs.eco_mode;
    $("#screenOffClamp").value = defs.screen_off_clamp;
    brightness.value = defs.brightness_pct;
    brightnessOut.textContent = `${defs.brightness_pct}%`;
    syncRangeFill(brightness);
  };

  $$('input[name="optimize"]').forEach((r) => {
    r.addEventListener("change", () => {
      if (r.checked && !$("#advOverridesEnabled").checked) {
        applyPresetToControls(r.value);
      }
    });
  });

  ["#cpuMode", "#dualCore", "#ecoMode", "#screenOffClamp", "#brightnessPct"].forEach((sel) => {
    $(sel).addEventListener("input", () => {
      $("#advOverridesEnabled").checked = true;
      brightnessOut.textContent = `${brightness.value}%`;
      syncRangeFill(brightness);
    });
  });

  applyPresetToControls("battery");
}

/* ---------- Steps 5 & 6: Image Upload & Borderless Preview ---------- */

function drawPlaceholderCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  const dark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
  ctx.fillStyle = dark ? "#588181" : "#ccebeb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = dark ? "#dffaff" : "#4b6166";
  ctx.font = '600 24px "Wanted Sans", -apple-system, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(t("common.defaultImage"), canvas.width / 2, canvas.height / 2);
}

function wireDropzone(dropzone, input, onFile) {
  ["dragenter", "dragover"].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
    });
  });
  dropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) onFile(file);
  });
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (file) onFile(file);
  });
}

function initStep5() {
  const canvas = $("#bootPreviewCanvas");
  const clearBtn = $("#bootClearBtn");
  const input = $("#bootFileInput");

  drawPlaceholderCanvas(canvas);

  wireDropzone($("#bootDropzone"), input, async (file) => {
    try {
      const img = await loadImageFromFile(file);
      const bgra = imageToBootRaw(img, canvas);
      if (bgra.byteLength !== 691200) {
        throw new Error("Could not convert image.");
      }
      state.bootRawBytes = bgra;
      clearBtn.hidden = false;
      updateNextButtonLabel();
      showToast(t("s5.previewReady"), "ok");
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  clearBtn.addEventListener("click", () => {
    state.bootRawBytes = null;
    input.value = "";
    clearBtn.hidden = true;
    drawPlaceholderCanvas(canvas);
    updateNextButtonLabel();
  });
}

function initStep6() {
  const canvas = $("#wallPreviewCanvas");
  const clearBtn = $("#wallClearBtn");
  const input = $("#wallFileInput");

  drawPlaceholderCanvas(canvas);

  wireDropzone($("#wallDropzone"), input, async (file) => {
    try {
      const img = await loadImageFromFile(file);
      const pngBytes = await imageToWallpaperPng(img, canvas);
      state.wallpaperPngBytes = pngBytes;
      clearBtn.hidden = false;
      updateNextButtonLabel();
      showToast(t("s6.previewReady", { size: formatBytes(pngBytes.byteLength) }), "ok");
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  clearBtn.addEventListener("click", () => {
    state.wallpaperPngBytes = null;
    input.value = "";
    clearBtn.hidden = true;
    drawPlaceholderCanvas(canvas);
    updateNextButtonLabel();
  });
}

/* ---------- Step 10: Rockbox Theme (/RB_Themes + Custom Upload) ---------- */

function sanitizeFilename(name) {
  const cleaned = name.replace(/[^A-Za-z0-9._-]/g, "_");
  return cleaned.toLowerCase().endsWith(".zip") ? cleaned : `${cleaned}.zip`;
}

async function applyThemeBytes(bytes, filename, { repoFilename = null } = {}) {
  const autoWrap = $("#themeAutoApplyWrap");
  const autoBox = $("#themeAutoApply");
  const clearBtn = $("#themeClearBtn");

  autoWrap.hidden = true;

  if (!isZipMagic(bytes)) {
    showToast(t("s10.badZip"), "error");
    return false;
  }

  const info = await inspectThemeZip(bytes);
  const safeName = sanitizeFilename(filename);
  state.themeFile = {
    name: safeName,
    bytes,
    cfgPath: info.themeCfgPath,
    cfgLines: info.themeCfgLines,
    repoFilename,
  };

  // Automatically set Rockbox resolution to Classic 240p when a theme is used
  $("#rbResolution").value = "classic";

  clearBtn.hidden = false;

  if (info.themeCfgLines.length > 0) {
    autoWrap.hidden = false;
    autoBox.checked = true;
  }

  updateNextButtonLabel();

  if (!info.hasRockboxDir) {
    showToast(t("s10.noRockboxWarn"), "warn", 4600);
  } else {
    showToast(
      t("s10.validZip", {
        name: safeName,
        size: formatBytes(bytes.byteLength),
      }),
      "ok"
    );
  }
  return true;
}

async function initStep10() {
  const input = $("#themeFileInput");
  const autoWrap = $("#themeAutoApplyWrap");
  const clearBtn = $("#themeClearBtn");

  const clearSelection = () => {
    state.themeFile = null;
    input.value = "";
    $$('input[name="repo_theme"]').forEach((r) => {
      r.checked = false;
    });
    autoWrap.hidden = true;
    clearBtn.hidden = true;
    updateNextButtonLabel();
  };

  wireDropzone($("#themeDropzone"), input, async (file) => {
    $$('input[name="repo_theme"]').forEach((r) => {
      r.checked = false;
    });
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      await applyThemeBytes(bytes, file.name);
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  clearBtn.addEventListener("click", clearSelection);

  // Load curated themes from /RB_Themes (grid with screenshots)
  const themes = await listRepoThemes();
  if (themes.length > 0) {
    const gallery = $("#themeGallery");
    gallery.innerHTML = "";
    for (const item of themes) {
      const label = document.createElement("label");
      label.className = "choice-card theme-card";

      const thumb = document.createElement("div");
      thumb.className = "theme-card-thumb";
      if (item.image) {
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.name;
        img.loading = "lazy";
        thumb.appendChild(img);
      } else {
        thumb.innerHTML = '<i data-lucide="palette"></i>';
      }

      const top = document.createElement("span");
      top.className = "choice-card-top";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "repo_theme";
      radio.value = item.filename;

      const title = document.createElement("span");
      title.className = "choice-title";
      title.textContent = item.name;

      top.append(radio, title);
      label.append(thumb, top);
      gallery.appendChild(label);

      radio.addEventListener("change", async () => {
        if (!radio.checked) return;
        showToast(t("s10.loadingTheme"), "info", 2000);
        try {
          const resp = await fetch(item.url);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const bytes = new Uint8Array(await resp.arrayBuffer());
          await applyThemeBytes(bytes, item.filename, { repoFilename: item.filename });
        } catch (err) {
          showToast(err.message, "error");
          radio.checked = false;
        }
      });
    }
    $("#themeGalleryWrap").hidden = false;
    refreshIcons();
  }
}

/* ---------- Step 11: Relevant Rockbox Preferences ---------- */

function buildRockboxPreferencesCfg() {
  const includePrefs = $("#rbPrefsEnabled").checked;
  const hasTheme = Boolean(state.themeFile);
  const includeThemeCfg =
    hasTheme && state.themeFile.cfgLines.length > 0 && $("#themeAutoApply").checked;

  if (!includePrefs && !hasTheme) {
    return null;
  }

  const lines = ["# Generated by Nugget Web Setup"];
  const keyMap = new Map();

  const addLine = (key, val) => {
    if (val === undefined || val === null || val === "") return;
    keyMap.set(key.toLowerCase(), `${key}: ${val}`);
  };

  if (includePrefs) {
    addLine("backlight timeout", $("#rbBacklight").value);
    addLine("time format", $("#rbTimeFormat").value);
    addLine("volume limit", $("#rbVolLimit").value);
    addLine("statusbar", $("#rbStatusbar").value);
    addLine("keyclick", $("#rbKeyclick").value);
    addLine("dynamic colors", $("#rbDynColors").value);
    addLine("screen resolution", $("#rbResolution").value);
  }

  // Whenever a Rockbox theme is used, enforce Classic 240p resolution
  if (hasTheme) {
    addLine("screen resolution", "classic");
  }

  if (includeThemeCfg) {
    for (const line of state.themeFile.cfgLines) {
      const idx = line.indexOf(":");
      if (idx > 0) {
        addLine(line.slice(0, idx).trim(), line.slice(idx + 1).trim());
      }
    }
  }

  if (includePrefs) {
    const raw = $("#rbRawCfg").value.trim();
    if (raw) {
      for (const rawLine of raw.split(/\r?\n/)) {
        const trimmed = rawLine.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const idx = trimmed.indexOf(":");
        if (idx > 0) {
          addLine(trimmed.slice(0, idx).trim(), trimmed.slice(idx + 1).trim());
        }
      }
    }
  }

  if (keyMap.size === 0) return null;
  return [...lines, ...keyMap.values()].join("\n") + "\n";
}

function initStep11() {
  const volLim = $("#rbVolLimit");
  const volLimOut = $("#rbVolLimitOut");
  const syncVolLim = () => {
    volLimOut.textContent = `${volLim.value} dB`;
    syncRangeFill(volLim);
  };
  syncVolLim();

  const enableBox = $("#rbPrefsEnabled");
  const fieldsWrap = $("#rbPrefsFields");
  const syncPrefsVisibility = () => {
    fieldsWrap.hidden = !enableBox.checked;
    updateNextButtonLabel();
  };
  syncPrefsVisibility();
  enableBox.addEventListener("change", syncPrefsVisibility);

  [
    "#rbBacklight",
    "#rbTimeFormat",
    "#rbStatusbar",
    "#rbKeyclick",
    "#rbDynColors",
    "#rbResolution",
    "#rbVolLimit",
    "#rbRawCfg",
  ].forEach((sel) => {
    $(sel).addEventListener("input", () => {
      enableBox.checked = true;
      syncVolLim();
      syncPrefsVisibility();
    });
  });

  $("#rbRawUpload").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    $("#rbRawCfg").value = (await file.text()).trim();
    enableBox.checked = true;
    syncPrefsVisibility();
  });
}

/* ---------- setup.cfg Generation (Steps 1–9 & 12 only) ---------- */

function buildSetupCfg() {
  const lines = ["# Nugget Y1 First-Time Setup Config"];

  lines.push(`lang=${$('input[name="lang"]:checked')?.value || "0"}`);
  lines.push(`epoch=${getConfiguredEpoch()}`);

  const ssid = $("#wifiSsid").value.trim();
  if (ssid) {
    const pass = $("#wifiPassword").value;
    lines.push(`wifi_ssid=${ssid}`);
    lines.push(`wifi_password=${pass}`);
    lines.push(`wifi_secured=${pass.length > 0 ? "1" : "0"}`);
  }

  lines.push(`optimize=${$('input[name="optimize"]:checked')?.value || "battery"}`);

  if ($("#advOverridesEnabled").checked) {
    lines.push(`cpu_mode=${$("#cpuMode").value}`);
    lines.push(`dual_core=${$("#dualCore").value}`);
    lines.push(`eco_mode=${$("#ecoMode").value}`);
    lines.push(`screen_off_clamp=${$("#screenOffClamp").value}`);
    lines.push(`brightness_pct=${$("#brightnessPct").value}`);
  }

  lines.push(`dark_mode=${$('input[name="dark_mode"]:checked')?.value || "0"}`);
  lines.push(`ipod_mode=${$('input[name="ipod_mode"]:checked')?.value || "0"}`);
  lines.push(`smooth_wheel=${$('input[name="smooth_wheel"]:checked')?.value || "1"}`);
  lines.push(`default_boot=${$('input[name="default_boot"]:checked')?.value || "configapp"}`);

  return lines.join("\n") + "\n";
}

/* ---------- Step 13: Review, GitHub Release + SHA-256 & Install ---------- */

function renderReview() {
  const summary = $("#reviewSummary");
  const lang = $('input[name="lang"]:checked')?.value === "1" ? "한국어" : "English";
  const ssid = $("#wifiSsid").value.trim() || t("common.none");
  const optVal = $('input[name="optimize"]:checked')?.value || "balanced";
  const optLabel =
    optVal === "battery"
      ? t("s4.battery.title")
      : optVal === "performance"
        ? t("s4.perf.title")
        : t("s4.balanced.title");
  const dark = $('input[name="dark_mode"]:checked')?.value === "1" ? t("s7.dark.title") : t("s7.light.title");
  const ipod = $('input[name="ipod_mode"]:checked')?.value === "1" ? t("s8.on.title") : t("s8.off.title");
  const wheel = $('input[name="smooth_wheel"]:checked')?.value === "1" ? t("s9.on.title") : t("s9.off.title");
  const bootVal = $('input[name="default_boot"]:checked')?.value || "configapp";
  const bootLabel =
    bootVal === "meui"
      ? t("s12.meui.title")
      : bootVal === "rockbox"
        ? t("s12.rockbox.title")
        : t("s12.configapp.title");

  const items = [
    [t("s1.title"), lang],
    [t("s3.title"), ssid],
    [t("s4.title"), optLabel],
    [t("s5.title"), state.bootRawBytes ? t("s5.previewReady") : t("common.defaultImage")],
    [t("s6.title"), state.wallpaperPngBytes ? t("s6.previewReady", { size: formatBytes(state.wallpaperPngBytes.byteLength) }) : t("common.defaultImage")],
    [t("s7.title"), dark],
    [t("s8.title"), ipod],
    [t("s9.title"), wheel],
    [t("s10.title"), state.themeFile ? `${state.themeFile.name} (240p)` : t("common.none")],
    [t("s12.title"), bootLabel],
  ];

  summary.innerHTML = "";
  for (const [label, val] of items) {
    const div = document.createElement("div");
    div.className = "summary-item";
    const l = document.createElement("div");
    l.className = "summary-item-label";
    l.textContent = label;
    const v = document.createElement("div");
    v.className = "summary-item-val";
    v.textContent = val;
    div.append(l, v);
    summary.appendChild(div);
  }
}

function updateFsaNote() {
  const hasFsa = supportsDirectoryPicker();
  $("#writeDirectBtn").hidden = !hasFsa;
  $("#fsaCapabilityNote").textContent = hasFsa ? t("rev.fsaNote") : t("rev.noFsaNote");
}

function setTransferStatus(msg, kind = "info") {
  const box = $("#transferStatus");
  if (!msg) {
    box.textContent = "";
    box.hidden = true;
    return;
  }
  box.className = `banner banner-${kind}`;
  box.textContent = msg;
  box.hidden = false;
}

function confirmMissingMarker(folderName) {
  return new Promise((resolve) => {
    const dlg = $("#driveWarnDialog");
    const folderEl = $("#driveWarnFolder");
    folderEl.textContent = folderName ? `"${folderName}"` : "";
    folderEl.hidden = !folderName;

    const cleanup = (result) => {
      $("#driveWarnCancel").removeEventListener("click", onCancel);
      $("#driveWarnConfirm").removeEventListener("click", onConfirm);
      dlg.removeEventListener("cancel", onCancel);
      if (dlg.open) dlg.close();
      resolve(result);
    };

    const onCancel = () => cleanup(false);
    const onConfirm = () => cleanup(true);

    $("#driveWarnCancel").addEventListener("click", onCancel);
    $("#driveWarnConfirm").addEventListener("click", onConfirm);
    dlg.addEventListener("cancel", onCancel);
    dlg.showModal();
  });
}

async function ensureSdcardZip() {
  if (state.sdcardZipBytes) return state.sdcardZipBytes;

  $("#fetchErrorBox").hidden = true;
  const progWrap = $("#transferProgressWrap");
  const prog = $("#transferProgress");
  progWrap.hidden = false;
  prog.removeAttribute("value");

  setTransferStatus(t("rev.statusChecking"), "info");
  try {
    const programIds = state.selectedPrograms;
    const { bytes } = await downloadModularRelease({
      deviceId: state.deviceId,
      programIds,
      onProgress: (loaded, total) => {
        if (total > 0) {
          const pct = Math.min(100, Math.round((loaded / total) * 100));
          prog.max = 100;
          prog.value = pct;
          setTransferStatus(
            t("rev.statusFetching", {
              pct,
              loaded: formatBytes(loaded),
              total: formatBytes(total),
            }),
            "info"
          );
        } else {
          setTransferStatus(t("rev.statusFetchingUnknown", { loaded: formatBytes(loaded) }), "info");
        }
      },
    });
    state.sdcardZipBytes = bytes;
    return bytes;
  } catch (err) {
    progWrap.hidden = true;
    $("#fetchErrorText").textContent = t("rev.fetchError");
    $("#fetchErrorBox").hidden = false;
    throw err;
  }
}

async function buildSetupFilesMap() {
  const sdcardBytes = await ensureSdcardZip();

  const filesMap = {
    "rockbox_sdcard.zip": sdcardBytes,
    "setup.nug": buildSetupCfg(),
  };

  if (state.bootRawBytes) {
    filesMap["Pictures/boot.raw"] = state.bootRawBytes;
  }
  if (state.wallpaperPngBytes) {
    filesMap["Pictures/wallpaper.png"] = state.wallpaperPngBytes;
  }
  if (state.themeFile) {
    filesMap[`Rockbox/Theme/${state.themeFile.name}`] = state.themeFile.bytes;
  }
  const rbPrefsText = buildRockboxPreferencesCfg();
  if (rbPrefsText) {
    filesMap["Rockbox/Setting/preferences.nug"] = rbPrefsText;
  }

  return filesMap;
}

async function packageCurrentSetup() {
  const filesMap = await buildSetupFilesMap();
  setTransferStatus(t("rev.statusPackaging"), "info");
  return buildDragToDeviceZip(filesMap);
}

function setBusy(busy) {
  state.busy = busy;
  $("#writeDirectBtn").disabled = busy;
  $("#downloadZipBtn").disabled = busy;
}

function showEjectInstructions() {
  const os = detectOS();
  $$("#ejectSection .eject-card").forEach((card) => {
    card.classList.toggle("is-current-os", card.dataset.os === os);
  });
  $("#ejectSection").hidden = false;
  $("#ejectSection").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function initStep13() {
  updateFsaNote();

  const dlLink = $("#releaseDownloadLink");
  if (dlLink) dlLink.href = GITHUB_LATEST_SDCARD_ZIP_URL;

  $("#localSdcardInput").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTransferStatus(t("rev.statusVerifying"), "info");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!isZipMagic(bytes)) {
        setTransferStatus(t("s10.badZip"), "error");
        return;
      }

      const expectedSha256 = await fetchLatestSha256();
      if (expectedSha256) {
        const check = await verifySha256(bytes, expectedSha256);
        if (!check.verified) {
          setTransferStatus(t("rev.shaMismatch"), "error");
          return;
        }
      }

      state.sdcardZipBytes = bytes;
      $("#fetchErrorBox").hidden = true;
      setTransferStatus(t("rev.sourceReady", { size: formatBytes(bytes.byteLength) }), "ok");
    } catch (err) {
      setTransferStatus(t("rev.statusError", { msg: err.message }), "error");
    }
  });

  $("#writeDirectBtn").addEventListener("click", async () => {
    if (state.busy) return;
    setBusy(true);
    try {
      setTransferStatus(t("rev.statusPicking"), "info");
      const picked = await pickAndVerifyY1Drive({
        onMissingMarker: confirmMissingMarker,
      });
      if (!picked) {
        setTransferStatus(t("rev.statusCancelled"), "warn");
        return;
      }

      const filesMap = await buildSetupFilesMap();
      $("#transferProgressWrap").hidden = true;

      const totalBytes = await writeFilesDirectlyToDirectory(picked.dirHandle, filesMap, (stage) => {
        if (stage === "writing") setTransferStatus(t("rev.statusWriting"), "info");
        if (stage === "flushing") setTransferStatus(t("rev.statusFlushing"), "info");
      });

      setTransferStatus(t("rev.statusDoneDirect", { size: formatBytes(totalBytes) }), "ok");
      showEjectInstructions();
    } catch (err) {
      $("#transferProgressWrap").hidden = true;
      if (err?.name === "AbortError") {
        setTransferStatus(t("rev.statusCancelled"), "warn");
      } else {
        setTransferStatus(t("rev.statusError", { msg: err?.message || String(err) }), "error");
      }
    } finally {
      setBusy(false);
    }
  });

  $("#downloadZipBtn").addEventListener("click", async () => {
    if (state.busy) return;
    setBusy(true);
    try {
      const zipBytes = await packageCurrentSetup();
      $("#transferProgressWrap").hidden = true;
      triggerDownload(zipBytes, "drag_to_device.zip");
      setTransferStatus(t("rev.statusDoneDownload", { size: formatBytes(zipBytes.byteLength) }), "ok");
      showEjectInstructions();
    } catch (err) {
      $("#transferProgressWrap").hidden = true;
      setTransferStatus(t("rev.statusError", { msg: err?.message || String(err) }), "error");
    } finally {
      setBusy(false);
    }
  });
}

/* ---------- Startup Splash Screen & Confetti ---------- */

function runStartupSplash() {
  const overlay = $("#splashOverlay");
  const logo = $("#splashLogo");
  const canvas = $("#splashConfetti");
  if (!overlay || !logo || !canvas) return;

  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    overlay.remove();
    return;
  }

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const colors = ["#e8b6fb", "#69e484", "#f9d4b7", "#89b6bc", "#ffffff", "#ff8fab", "#63e2ff"];
  const particles = [];
  let rafId = 0;

  const spawnConfetti = () => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    for (let i = 0; i < 85; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 11;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.28,
        color: colors[i % colors.length],
        alpha: 1,
      });
    }
  };

  const tick = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.26;
      p.rot += p.vrot;
      p.alpha = Math.max(0, p.alpha - 0.0085);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    rafId = requestAnimationFrame(tick);
  };

  // Start elastic zoom-in & rise
  requestAnimationFrame(() => {
    logo.classList.add("is-entering");
  });

  // Burst confetti right as the logo hits its elastic peak
  setTimeout(() => {
    spawnConfetti();
    rafId = requestAnimationFrame(tick);
  }, 260);

  // Zoom back out & drop down, then fade overlay
  setTimeout(() => {
    logo.classList.remove("is-entering");
    logo.classList.add("is-exiting");
    setTimeout(() => {
      overlay.classList.add("is-fading");
    }, 180);
  }, 1450);

  // Clean up overlay & animation loop
  setTimeout(() => {
    if (rafId) cancelAnimationFrame(rafId);
    overlay.remove();
  }, 2050);
}

/* ---------- Bootstrap ---------- */

function init() {
  runStartupSplash();
  initLang();
  loadFflate();
  buildStepDots();

  initStep1();
  initStep2();
  initStep3();
  initStep4();
  initStep5();
  initStep6();
  initStep10();
  initStep11();
  const refreshDeviceAndSoftwarePickers = () => {
    renderDevicePicker($("#deviceSelectList"), {
      selectedDeviceId: state.deviceId,
      comingSoonLabel: t("sSoft.comingSoon"),
      onChange: (devId) => {
        state.deviceId = devId;
        state.sdcardZipBytes = null;
        refreshDeviceAndSoftwarePickers();
      },
    });
    renderSoftwarePicker($("#softwarePkgList"), {
      deviceId: state.deviceId,
      selectedIds: state.selectedPrograms,
      comingSoonLabel: t("sSoft.comingSoon"),
      onChange: (ids) => {
        state.selectedPrograms = ids;
        state.sdcardZipBytes = null;
        syncProgramVisibility();
      },
    });
  };
  initStep13();
  refreshDeviceAndSoftwarePickers();
  syncProgramVisibility();
  onLangChange(refreshDeviceAndSoftwarePickers);

  $("#prevStepBtn").addEventListener("click", () => {
    const steps = getActiveSteps();
    const idx = steps.indexOf(state.step);
    if (idx > 0) goToStep(steps[idx - 1]);
  });
  $("#nextStepBtn").addEventListener("click", () => {
    const steps = getActiveSteps();
    const idx = steps.indexOf(state.step);
    if (idx >= 0 && idx + 1 < steps.length) goToStep(steps[idx + 1]);
  });
  $("#setupForm").addEventListener("submit", (e) => e.preventDefault());

  goToStep(START_STEP, { focusHeading: false });
  refreshIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
