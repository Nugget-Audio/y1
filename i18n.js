/* =========================================================
   Scalable Key-Based i18n Engine
   Loads JSON dictionaries from /locales/<lang>.json with
   English fallback. Add new languages by adding a JSON file
   and registering its code in SUPPORTED_LANGS.
   ========================================================= */

(() => {
  const SUPPORTED_LANGS = [
    { code: "en", label: "English" },
    { code: "ko", label: "한국어" },
  ];

  const cache = new Map();
  let currentLang = "en";
  let fallbackDict = {};
  let activeDict = {};

  const scriptSrc = document.currentScript?.src || document.baseURI;
  const baseUrl = new URL("locales/", scriptSrc);

  async function loadLocale(code) {
    if (cache.has(code)) return cache.get(code);
    try {
      const resp = await fetch(new URL(`${code}.json`, baseUrl));
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      cache.set(code, json);
      return json;
    } catch {
      return {};
    }
  }

  function t(key) {
    return activeDict[key] ?? fallbackDict[key] ?? key;
  }

  function applyDom() {
    document.documentElement.lang = currentLang;
    if (activeDict["meta.title"] || fallbackDict["meta.title"]) {
      document.title = t("meta.title");
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (val !== el.dataset.i18n) el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const val = t(el.dataset.i18nHtml);
      if (val !== el.dataset.i18nHtml) el.innerHTML = val;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const val = t(el.dataset.i18nAria);
      if (val !== el.dataset.i18nAria) el.setAttribute("aria-label", val);
    });

    const langBtn = document.getElementById("langBtn");
    if (langBtn) {
      const idx = SUPPORTED_LANGS.findIndex((l) => l.code === currentLang);
      const next = SUPPORTED_LANGS[(idx + 1) % SUPPORTED_LANGS.length];
      const span = langBtn.querySelector("span") || langBtn;
      span.textContent = next.label;
      langBtn.lang = next.code;
    }

    window.dispatchEvent(new CustomEvent("langchange", { detail: { lang: currentLang } }));
  }

  async function setLang(code, { persist = true } = {}) {
    const valid = SUPPORTED_LANGS.some((l) => l.code === code) ? code : "en";
    if (!cache.has("en")) {
      fallbackDict = await loadLocale("en");
    } else {
      fallbackDict = cache.get("en");
    }
    activeDict = valid === "en" ? fallbackDict : await loadLocale(valid);
    currentLang = valid;

    if (persist) {
      try {
        localStorage.setItem("lang", valid);
      } catch {
        // ignore storage errors
      }
    }
    applyDom();
  }

  window.t = t;
  window.setLang = setLang;
  window.getLang = () => currentLang;

  function boot() {
    let saved = null;
    try {
      saved = localStorage.getItem("lang");
    } catch {
      // ignore
    }
    const browserLang = (navigator.language || "en").slice(0, 2).toLowerCase();
    const initial =
      saved && SUPPORTED_LANGS.some((l) => l.code === saved)
        ? saved
        : SUPPORTED_LANGS.some((l) => l.code === browserLang)
          ? browserLang
          : "en";

    setLang(initial, { persist: false });

    const langBtn = document.getElementById("langBtn");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        const idx = SUPPORTED_LANGS.findIndex((l) => l.code === currentLang);
        const next = SUPPORTED_LANGS[(idx + 1) % SUPPORTED_LANGS.length];
        setLang(next.code);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
