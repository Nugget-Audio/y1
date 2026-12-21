/* =========================================================
   Innioasis Y1 — Packager, GitHub Releases + SHA-256 & USB Writer
   - Queries latest non-prerelease release from nugget-audio/nugget-y1
   - Verifies SHA-256 checksums via Web Crypto API
   - Lists built-in themes from /RB_Themes
   - Converts boot image (480x360 BGRA) & wallpaper (480x360 PNG)
   - Packages drag_to_device.zip (STORE level 0)
   - Writes directly via File System Access API with .y1_ftu_id check
   ========================================================= */

export const RELEASES_URL = "https://github.com/Nugget-Audio/nugget-y1/releases/latest";
export const GITHUB_LATEST_SDCARD_ZIP_URL =
  "https://github.com/Nugget-Audio/nugget-y1/releases/latest/download/allsdcard.zip";
export const LATEST_SDCARD_ZIP_URL = "../../downloads/allsdcard.zip";
export const LATEST_SYSTEM_ZIP_URL = "../../downloads/nugget_system.zip";
export const LATEST_SHA256SUMS_URL = "../../downloads/sha256sums.txt";
export const CATALOG_URL = new URL("./catalog.json", import.meta.url).href;
export const AVAILABLE_DOWNLOADS_URL = "../../downloads/available.json";

/* Modular software packages (decoupled from required Nugget system ZIP) */
export const SOFTWARE_PACKAGES = [
  { id: "meui", name: "MeUI", url: "../../downloads/meui_pkg.zip", defaultSelected: true, available: true },
  { id: "rockbox", name: "Rockbox", url: "../../downloads/rockbox_pkg.zip", defaultSelected: true, available: true },
  { id: "pear", name: "Pear", url: "../../downloads/pear_pkg.zip", defaultSelected: false, available: false },
  { id: "mylunch", name: "MyLunch", url: "../../downloads/mylunch_pkg.zip", defaultSelected: false, available: false },
];

export async function loadCatalog() {
  try {
    const resp = await fetch(CATALOG_URL);
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

export async function loadAvailableDownloads() {
  try {
    const resp = await fetch(AVAILABLE_DOWNLOADS_URL);
    if (!resp.ok) return [];
    return await resp.json();
  } catch {
    return [];
  }
}
export const RB_THEMES_API = "https://api.github.com/repos/Nugget-Audio/y1/contents/RB_Themes";
export const RB_THEMES_BASE = "../../RB_Themes/";

let fflatePromise = null;
let sha256Promise = null;

export function loadFflate() {
  if (!fflatePromise) {
    fflatePromise = import("https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js").catch(
      () => null
    );
  }
  return fflatePromise;
}

export function refreshIcons() {
  if (typeof window !== "undefined" && window.lucide?.createIcons) {
    window.lucide.createIcons();
  }
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function detectOS() {
  const ua = (
    navigator.userAgentData?.platform ||
    navigator.platform ||
    navigator.userAgent ||
    ""
  ).toLowerCase();
  if (ua.includes("mac")) return "macos";
  if (ua.includes("win")) return "windows";
  return "linux";
}

export function supportsDirectoryPicker() {
  return typeof window.showDirectoryPicker === "function";
}

/* ---------- Latest Release Download & SHA-256 ---------- */

function parseSha256SumsText(text, targetFilename) {
  for (const line of text.split(/\r?\n/)) {
    const m = line.trim().match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
    if (m && m[2].trim() === targetFilename) {
      return m[1].toLowerCase();
    }
  }
  return null;
}

export async function fetchLatestSha256() {
  if (sha256Promise) return sha256Promise;
  sha256Promise = (async () => {
    try {
      const resp = await fetch(LATEST_SHA256SUMS_URL);
      if (!resp.ok) return null;
      return parseSha256SumsText(await resp.text(), "rockbox_sdcard.zip");
    } catch {
      return null;
    }
  })();
  return sha256Promise;
}

export async function computeSha256Hex(bytes) {
  if (!crypto?.subtle?.digest) {
    throw new Error("Web Crypto API unavailable.");
  }
  const hashBuf = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hashBuf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verifySha256(bytes, expectedHex) {
  const actual = await computeSha256Hex(bytes);
  if (!expectedHex) {
    return { verified: false, skipped: true, actual, expected: null };
  }
  return {
    verified: actual.toLowerCase() === expectedHex.toLowerCase(),
    skipped: false,
    actual,
    expected: expectedHex.toLowerCase(),
  };
}

export async function fetchWithProgress(url, onProgress) {
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} ${resp.statusText || ""}`.trim());
  }

  const totalHeader = resp.headers.get("Content-Length");
  const total = totalHeader ? parseInt(totalHeader, 10) : 0;

  if (!resp.body) {
    const buf = new Uint8Array(await resp.arrayBuffer());
    onProgress?.(buf.byteLength, buf.byteLength);
    return buf;
  }

  const reader = resp.body.getReader();
  const chunks = [];
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress?.(loaded, total);
  }

  const out = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/**
 * Fetches the expected SHA-256 hex digest for any release asset from sha256sums.txt.
 */
export async function fetchAssetSha256(filename) {
  try {
    const resp = await fetch(LATEST_SHA256SUMS_URL);
    if (!resp.ok) return null;
    return parseSha256SumsText(await resp.text(), filename);
  } catch {
    return null;
  }
}

/**
 * Downloads decoupled Nugget system ZIP + selected program packages from catalog.json
 * when available in downloads/available.json, falling back to rockbox_sdcard.zip.
 */
export async function downloadModularRelease({ deviceId = "y1", programIds = null, onProgress } = {}) {
  const [catalog, available] = await Promise.all([loadCatalog(), loadAvailableDownloads()]);
  const availSet = new Set(Array.isArray(available) ? available : []);
  const device = catalog?.devices?.find((d) => d.id === deviceId) || catalog?.devices?.[0];

  if (device?.systemZip && availSet.has(device.systemZip)) {
    const wantedPrograms = (catalog.programs || []).filter((p) => {
      if (!p.asset || !availSet.has(p.asset)) return false;
      if (Array.isArray(p.devices) && !p.devices.includes(device.id)) return false;
      if (Array.isArray(programIds)) return programIds.includes(p.id);
      return Boolean(p.defaultSelected);
    });

    const sysSha = await fetchAssetSha256(device.systemZip);
    const systemBytes = await fetchWithProgress(`../../downloads/${device.systemZip}`, onProgress);
    const sysCheck = await verifySha256(systemBytes, sysSha);
    if (!sysCheck.skipped && !sysCheck.verified) {
      throw new Error(`SHA-256 mismatch for ${device.systemZip}`);
    }

    const programZips = [];
    for (const prog of wantedPrograms) {
      const pSha = await fetchAssetSha256(prog.asset);
      const pBytes = await fetchWithProgress(`../../downloads/${prog.asset}`, onProgress);
      const pCheck = await verifySha256(pBytes, pSha);
      if (!pCheck.skipped && !pCheck.verified) {
        throw new Error(`SHA-256 mismatch for ${prog.asset}`);
      }
      programZips.push({ id: prog.id, name: prog.name, asset: prog.asset, bytes: pBytes });
    }

    /* Merge nugget_system.zip + selected *_pkg.zip into a single in-memory ZIP buffer */
    const fflate = await loadFflate();
    if (!fflate?.unzipSync) {
      throw new Error("ZIP library (fflate) failed to load.");
    }
    const merged = {};
    const mergeZip = (buf) => {
      const entries = fflate.unzipSync(buf);
      for (const [p, data] of Object.entries(entries)) {
        if (!p.endsWith("/")) merged[p] = data;
      }
    };
    mergeZip(systemBytes);
    for (const pz of programZips) mergeZip(pz.bytes);
    const bytes = fflate?.zipSync
      ? fflate.zipSync(merged, { level: 0 })
      : buildStoreZipFallback(merged);
    return { mode: "modular", device, systemBytes, programZips, bytes };
  }

  /* Fallback to all-in-one allsdcard.zip */
  const legacy = await downloadLatestSdcardZip(onProgress);
  return { mode: "legacy", device, ...legacy };
}

/**
 * Renders radio cards for selecting target device from catalog.json
 * into containerEl. Planned devices are shown disabled with comingSoonLabel.
 */
export async function renderDevicePicker(
  containerEl,
  { selectedDeviceId = "y1", comingSoonLabel = "Coming soon", onChange } = {}
) {
  if (!containerEl) return;
  const catalog = await loadCatalog();
  const devices = catalog?.devices || [
    { id: "y1", name: "Innioasis Y1", status: "supported" },
  ];
  containerEl.innerHTML = "";
  for (const dev of devices) {
    const isSupported = dev.status === "supported";
    const label = document.createElement("label");
    label.className = "choice-card";
    if (!isSupported) label.style.opacity = "0.55";
    label.innerHTML = `
      <span class="choice-card-top">
        <input type="radio" name="target_device" value="${dev.id}" ${isSupported && dev.id === selectedDeviceId ? "checked" : ""} ${isSupported ? "" : "disabled"}>
        <span class="choice-title">${dev.name}</span>
        ${isSupported ? "" : `<span class="choice-badge">${comingSoonLabel}</span>`}
      </span>
    `;
    const input = label.querySelector("input");
    input?.addEventListener("change", () => {
      if (input.checked) onChange?.(dev.id);
    });
    containerEl.appendChild(label);
  }
}

/**
 * Renders checkboxes for selecting modular software packages from catalog.json
 * into containerEl. Unreleased packages are shown disabled with comingSoonLabel.
 */
export async function renderSoftwarePicker(
  containerEl,
  { deviceId = "y1", selectedIds = null, comingSoonLabel = "Coming soon", onChange } = {}
) {
  if (!containerEl) return;
  const [catalog, available] = await Promise.all([loadCatalog(), loadAvailableDownloads()]);
  const availSet = new Set(Array.isArray(available) ? available : []);
  const programs = (catalog?.programs || SOFTWARE_PACKAGES).filter(
    (p) => !Array.isArray(p.devices) || p.devices.includes(deviceId)
  );
  containerEl.innerHTML = "";
  for (const prog of programs) {
    const isAvail = prog.asset ? availSet.size === 0 || availSet.has(prog.asset) : Boolean(prog.available);
    const isChecked = isAvail && (Array.isArray(selectedIds) ? selectedIds.includes(prog.id) : Boolean(prog.defaultSelected));
    const label = document.createElement("label");
    label.className = "choice-card";
    if (!isAvail) label.style.opacity = "0.55";
    label.innerHTML = `
      <span class="choice-card-top">
        <input type="checkbox" name="software_pkg" value="${prog.id}" ${isChecked ? "checked" : ""} ${isAvail ? "" : "disabled"}>
        <span class="choice-title">${prog.name}</span>
        ${isAvail ? "" : `<span class="choice-badge">${comingSoonLabel}</span>`}
      </span>
    `;
    const input = label.querySelector("input");
    input?.addEventListener("change", () => onChange?.(getSelectedProgramIds(containerEl)));
    containerEl.appendChild(label);
  }
}

export function getSelectedProgramIds(containerEl) {
  if (!containerEl) return null;
  const checked = [...containerEl.querySelectorAll('input[name="software_pkg"]:checked')].map(
    (el) => el.value
  );
  return checked;
}

/**
 * Downloads rockbox_sdcard.zip directly from /releases/latest/download/
 * and verifies SHA-256 against /releases/latest/download/sha256sums.txt.
 */
export async function downloadLatestSdcardZip(onProgress) {
  const expectedSha256 = await fetchLatestSha256();
  const bytes = await fetchWithProgress(LATEST_SDCARD_ZIP_URL, onProgress);
  if (!isZipMagic(bytes)) {
    throw new Error("Downloaded file is not a valid ZIP archive.");
  }
  const check = await verifySha256(bytes, expectedSha256);
  if (!check.skipped && !check.verified) {
    throw new Error("SHA-256 mismatch with latest release");
  }
  return { bytes, sha256: check };
}

/* ---------- Built-in /RB_Themes Discovery (ZIPs + Screenshots) ---------- */

const IMG_EXT_RE = /\.(png|jpe?g|webp|gif)$/i;

export async function listRepoThemes() {
  // 1. Try optional local manifest RB_Themes/themes.json first
  try {
    const resp = await fetch(`${RB_THEMES_BASE}themes.json`);
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data)) {
        return data
          .filter((item) => typeof item === "string" || item?.file)
          .map((item) => {
            const filename = typeof item === "string" ? item : item.file;
            const base = filename.replace(/\.zip$/i, "");
            const label =
              typeof item === "object" && item.name
                ? item.name
                : base.replace(/[_-]+/g, " ");
            const image =
              typeof item === "object" && item.image
                ? `${RB_THEMES_BASE}${encodeURIComponent(item.image)}`
                : null;
            return {
              name: label,
              filename,
              url: `${RB_THEMES_BASE}${encodeURIComponent(filename)}`,
              image,
            };
          });
      }
    }
  } catch {
    // Fall through to GitHub Contents API
  }

  // 2. Auto-discover .zip files & matching screenshots in /RB_Themes via GitHub Contents API
  try {
    const resp = await fetch(RB_THEMES_API, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!resp.ok) return [];
    const items = await resp.json();
    if (!Array.isArray(items)) return [];

    const imagesByBase = new Map();
    for (const item of items) {
      if (item.type === "file" && IMG_EXT_RE.test(item.name)) {
        const base = item.name.replace(IMG_EXT_RE, "").toLowerCase();
        imagesByBase.set(base, `${RB_THEMES_BASE}${encodeURIComponent(item.name)}`);
      }
    }

    return items
      .filter((item) => item.type === "file" && /\.zip$/i.test(item.name))
      .map((item) => {
        const base = item.name.replace(/\.zip$/i, "");
        return {
          name: base.replace(/[_-]+/g, " "),
          filename: item.name,
          url: `${RB_THEMES_BASE}${encodeURIComponent(item.name)}`,
          image: imagesByBase.get(base.toLowerCase()) || null,
        };
      });
  } catch {
    return [];
  }
}

/* ---------- Image Conversion (Steps 5 & 6) ---------- */

export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image file."));
    };
    img.src = url;
  });
}

function drawCover480x360(img, canvas) {
  const W = 480;
  const H = 360;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const scale = Math.max(W / img.width, H / img.height);
  const sw = W / scale;
  const sh = H / scale;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
  return ctx;
}

export function imageToBootRaw(img, previewCanvas = null) {
  const W = 480;
  const H = 360;
  const canvas = previewCanvas || document.createElement("canvas");
  const ctx = drawCover480x360(img, canvas);
  const rgba = ctx.getImageData(0, 0, W, H).data;
  const bgra = new Uint8Array(W * H * 4);
  for (let i = 0; i < rgba.length; i += 4) {
    bgra[i] = rgba[i + 2];
    bgra[i + 1] = rgba[i + 1];
    bgra[i + 2] = rgba[i];
    bgra[i + 3] = 0xff;
  }
  return bgra;
}

export async function imageToWallpaperPng(img, previewCanvas = null) {
  const canvas = previewCanvas || document.createElement("canvas");
  drawCover480x360(img, canvas);
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed."))), "image/png");
  });
  return new Uint8Array(await blob.arrayBuffer());
}

/* ---------- Rockbox Theme ZIP Validation & Parsing (Step 10) ---------- */

export function isZipMagic(bytes) {
  return (
    bytes.byteLength >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  );
}

const THEME_PREF_KEYS = new Set([
  "wps",
  "sbs",
  "fms",
  "font",
  "backdrop",
  "foreground color",
  "background color",
  "line selector start color",
  "line selector end color",
  "line selector text color",
  "selector type",
  "statusbar",
  "scrollbar",
  "iconset",
  "viewers iconset",
  "ui viewport",
]);

export async function inspectThemeZip(bytes) {
  const result = {
    hasRockboxDir: false,
    themeCfgPath: null,
    themeCfgLines: [],
  };

  const fflate = await loadFflate();
  if (!fflate?.unzipSync) {
    result.hasRockboxDir = true;
    return result;
  }

  try {
    const entries = fflate.unzipSync(bytes);
    const names = Object.keys(entries);
    result.hasRockboxDir = names.some((n) => n.startsWith(".rockbox/") || n.includes("/.rockbox/"));

    const cfgName = names.find((n) => /(?:^|\/)themes\/[^/]+\.cfg$/i.test(n));
    if (cfgName && entries[cfgName]) {
      result.themeCfgPath = cfgName;
      const text = new TextDecoder("utf-8", { fatal: false }).decode(entries[cfgName]);
      for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const colon = line.indexOf(":");
        if (colon === -1) continue;
        const key = line.slice(0, colon).trim().toLowerCase();
        if (THEME_PREF_KEYS.has(key)) {
          result.themeCfgLines.push(line);
        }
      }
    }
  } catch {
    // Non-fatal
  }
  return result;
}

/* ---------- Pure-JS ZIP STORE (Level 0) Fallback Writer ---------- */

let crcTable = null;
function getCrcTable() {
  if (crcTable) return crcTable;
  crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }
  return crcTable;
}

function crc32(bytes) {
  const table = getCrcTable();
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildStoreZipFallback(entriesMap) {
  const enc = new TextEncoder();
  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  const items = [];
  let localTotal = 0;
  let centralTotal = 0;

  for (const [path, data] of Object.entries(entriesMap)) {
    const nameBytes = enc.encode(path);
    const bytes = data instanceof Uint8Array ? data : enc.encode(String(data));
    const crc = crc32(bytes);
    items.push({ nameBytes, bytes, crc, offset: localTotal });
    localTotal += 30 + nameBytes.length + bytes.length;
    centralTotal += 46 + nameBytes.length;
  }

  const totalSize = localTotal + centralTotal + 22;
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);
  let pos = 0;

  for (const item of items) {
    view.setUint32(pos, 0x04034b50, true);
    view.setUint16(pos + 4, 20, true);
    view.setUint16(pos + 6, 0x0800, true);
    view.setUint16(pos + 8, 0, true);
    view.setUint16(pos + 10, dosTime, true);
    view.setUint16(pos + 12, dosDate, true);
    view.setUint32(pos + 14, item.crc, true);
    view.setUint32(pos + 18, item.bytes.length, true);
    view.setUint32(pos + 22, item.bytes.length, true);
    view.setUint16(pos + 26, item.nameBytes.length, true);
    view.setUint16(pos + 28, 0, true);
    out.set(item.nameBytes, pos + 30);
    pos += 30 + item.nameBytes.length;
    out.set(item.bytes, pos);
    pos += item.bytes.length;
  }

  const centralStart = pos;
  for (const item of items) {
    view.setUint32(pos, 0x02014b50, true);
    view.setUint16(pos + 4, 20, true);
    view.setUint16(pos + 6, 20, true);
    view.setUint16(pos + 8, 0x0800, true);
    view.setUint16(pos + 10, 0, true);
    view.setUint16(pos + 12, dosTime, true);
    view.setUint16(pos + 14, dosDate, true);
    view.setUint32(pos + 16, item.crc, true);
    view.setUint32(pos + 20, item.bytes.length, true);
    view.setUint32(pos + 24, item.bytes.length, true);
    view.setUint16(pos + 28, item.nameBytes.length, true);
    view.setUint16(pos + 30, 0, true);
    view.setUint16(pos + 32, 0, true);
    view.setUint16(pos + 34, 0, true);
    view.setUint16(pos + 36, 0, true);
    view.setUint32(pos + 38, 0, true);
    view.setUint32(pos + 42, item.offset, true);
    out.set(item.nameBytes, pos + 46);
    pos += 46 + item.nameBytes.length;
  }

  view.setUint32(pos, 0x06054b50, true);
  view.setUint16(pos + 4, 0, true);
  view.setUint16(pos + 6, 0, true);
  view.setUint16(pos + 8, items.length, true);
  view.setUint16(pos + 10, items.length, true);
  view.setUint32(pos + 12, centralTotal, true);
  view.setUint32(pos + 16, centralStart, true);
  view.setUint16(pos + 20, 0, true);

  return out;
}

export async function buildDragToDeviceZip(filesMap) {
  const enc = new TextEncoder();
  const normalized = {};
  for (const [k, v] of Object.entries(filesMap)) {
    normalized[k] = v instanceof Uint8Array ? v : enc.encode(String(v));
  }

  const fflate = await loadFflate();
  if (fflate?.zipSync) {
    return fflate.zipSync(normalized, { level: 0 });
  }
  return buildStoreZipFallback(normalized);
}

/* ---------- File System Access API & Download ---------- */

export async function pickAndVerifyY1Drive({ onMissingMarker }) {
  const dirHandle = await window.showDirectoryPicker({
    id: "nugget-y1-drive",
    mode: "readwrite",
  });

  let markerInfo = null;
  try {
    const markerHandle = await dirHandle.getFileHandle(".y1_ftu_id");
    const file = await markerHandle.getFile();
    const text = await file.text();
    markerInfo = {};
    for (const line of text.split(/\r?\n/)) {
      const eq = line.indexOf("=");
      if (eq > 0) {
        markerInfo[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
      }
    }
  } catch {
    markerInfo = null;
  }

  if (!markerInfo || markerInfo.device !== "innioasis_y1") {
    const confirmed = await onMissingMarker(dirHandle.name, markerInfo);
    if (!confirmed) {
      return null;
    }
  }

  return { dirHandle, markerInfo };
}

/**
 * Writes all setup/update files directly into the Y1 root directory
 * (creating Pictures/, Rockbox/Theme/, Rockbox/Setting/ as needed).
 * If Chromium's File System Access API blocks a file extension (e.g. `.cfg`
 * throws "Name is not allowed"), automatically falls back to writing
 * drag_to_device.zip (STORE level 0) directly to the Y1 root instead.
 */
export async function writeFilesDirectlyToDirectory(dirHandle, filesMap, onStage) {
  const enc = new TextEncoder();
  // Try small config files first so any browser extension block (e.g. .cfg) fails fast
  // before writing the large rockbox_sdcard.zip.
  const entries = Object.entries(filesMap).sort(([a], [b]) => {
    const aIsBig = a === "rockbox_sdcard.zip" ? 1 : 0;
    const bIsBig = b === "rockbox_sdcard.zip" ? 1 : 0;
    return aIsBig - bIsBig;
  });

  const createdFiles = [];
  let totalBytes = 0;

  onStage?.("writing");

  try {
    for (const [relPath, rawData] of entries) {
      const data = rawData instanceof Uint8Array ? rawData : enc.encode(String(rawData));
      const parts = relPath.split("/").filter(Boolean);
      const fileName = parts.pop();

      let targetDir = dirHandle;
      for (const dirName of parts) {
        targetDir = await targetDir.getDirectoryHandle(dirName, { create: true });
      }

      const fileHandle = await targetDir.getFileHandle(fileName, { create: true });
      const writable = await fileHandle.createWritable();
      try {
        await writable.write(data);
        if (relPath === entries[entries.length - 1][0]) {
          onStage?.("flushing");
        }
        await writable.close();
        createdFiles.push({ dir: targetDir, name: fileName });
        totalBytes += data.byteLength;
      } catch (err) {
        try {
          await writable.abort();
        } catch {
          // ignore
        }
        throw err;
      }
    }

    return totalBytes;
  } catch (err) {
    const isNameBlocked =
      err?.name === "TypeError" && /name is not allowed/i.test(err?.message || "");
    if (!isNameBlocked) {
      throw err;
    }

    // Clean up any partial files written before the blocked filename
    for (const item of createdFiles) {
      try {
        await item.dir.removeEntry(item.name);
      } catch {
        // ignore cleanup errors
      }
    }

    // Chromium blocks creating .cfg files directly; write drag_to_device.zip instead
    const zipBytes = await buildDragToDeviceZip(filesMap);
    await writeZipToDirectory(dirHandle, zipBytes, onStage);
    return zipBytes.byteLength;
  }
}

export async function writeZipToDirectory(dirHandle, zipBytes, onStage) {
  onStage?.("writing");
  const fileHandle = await dirHandle.getFileHandle("drag_to_device.zip", { create: true });
  const writable = await fileHandle.createWritable();
  try {
    await writable.write(zipBytes);
    onStage?.("flushing");
    await writable.close();
  } catch (err) {
    try {
      await writable.abort();
    } catch {
      // ignore
    }
    throw err;
  }
}

export function triggerDownload(zipBytes, filename = "drag_to_device.zip") {
  const blob = new Blob([zipBytes], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
