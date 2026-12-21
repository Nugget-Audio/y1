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

  const scriptSrc =
    document.currentScript?.src ||
    document.querySelector('script[src*="i18n.js"]')?.src ||
    document.baseURI;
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

    initBlogBanner();
  }

  let blogBannerData = null;

  function renderBlogBanner() {
    if (!blogBannerData || !blogBannerData.enabled || !blogBannerData.post) return;
    const isKo = currentLang === "ko";
    const text = (isKo && blogBannerData.textKo) ? blogBannerData.textKo : (blogBannerData.text || "");
    if (!text) return;
    let el = document.getElementById("nuggetBlogBanner");
    if (!el) {
      const blogHref = new URL(`blog/?post=${encodeURIComponent(blogBannerData.post)}`, new URL("./", scriptSrc)).href;
      el = document.createElement("a");
      el.id = "nuggetBlogBanner";
      el.href = blogHref;
      el.style.cssText =
        "display:block;width:100%;text-align:center;padding:8px 16px;font-size:0.88rem;font-weight:600;" +
        "background:var(--accent,#e8b6fb);color:var(--accent-text,#303f42);text-decoration:none;border-radius:100px;margin-bottom:8px";
      const topbar = document.querySelector(".topbar");
      if (topbar) topbar.prepend(el);
      else document.body.prepend(el);
    }
    el.textContent = text;
  }

  async function initBlogBanner() {
    try {
      const manifestUrl = new URL("blogs/blogs.json", new URL("./", scriptSrc));
      const resp = await fetch(manifestUrl);
      if (!resp.ok) return;
      const json = await resp.json();
      if (json && json.banner && json.banner.enabled) {
        blogBannerData = json.banner;
        renderBlogBanner();
        window.addEventListener("langchange", renderBlogBanner);
      }
    } catch {
      // ignore if blogs.json not present
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
