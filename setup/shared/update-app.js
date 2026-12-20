/* =========================================================
   Innioasis Y1 — Update Mode Controller
   ========================================================= */

import { initLang, onLangChange, t } from "./i18n.js";
import {
  GITHUB_LATEST_SDCARD_ZIP_URL,
  fetchLatestSha256,
  downloadLatestSdcardZip,
  downloadModularRelease,
  renderDevicePicker,
  renderSoftwarePicker,
  getSelectedProgramIds,
  verifySha256,
  formatBytes,
  detectOS,
  supportsDirectoryPicker,
  isZipMagic,
  buildDragToDeviceZip,
  pickAndVerifyY1Drive,
  writeFilesDirectlyToDirectory,
  triggerDownload,
  loadFflate,
  refreshIcons,
} from "./packager.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const state = {
  deviceId: "y1",
  sdcardZipBytes: null,
  busy: false,
};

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
    const programIds = getSelectedProgramIds($("#softwarePkgList"));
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

async function buildUpdateFilesMap() {
  const sdcardBytes = await ensureSdcardZip();

  const filesMap = {
    "rockbox_sdcard.zip": sdcardBytes,
  };

  if ($("#updSyncClock").checked) {
    const now = new Date();
    const epoch = Math.floor(now.getTime() / 1000) - now.getTimezoneOffset() * 60;
    filesMap["setup.nug"] = `# Nugget Y1 Update Mode Config\nepoch=${epoch}\n`;
  }

  return filesMap;
}

async function packageUpdate() {
  const filesMap = await buildUpdateFilesMap();
  setTransferStatus(t("rev.statusPackaging"), "info");
  return buildDragToDeviceZip(filesMap);
}

function init() {
  initLang();
  const refreshPickers = () => {
    renderDevicePicker($("#deviceSelectList"), {
      selectedDeviceId: state.deviceId,
      comingSoonLabel: t("sSoft.comingSoon"),
      onChange: (devId) => {
        state.deviceId = devId;
        state.sdcardZipBytes = null;
        refreshPickers();
      },
    });
    renderSoftwarePicker($("#softwarePkgList"), {
      deviceId: state.deviceId,
      comingSoonLabel: t("sSoft.comingSoon"),
      onChange: () => { state.sdcardZipBytes = null; },
    });
  };
  refreshPickers();
  onLangChange(refreshPickers);
  loadFflate();
  updateFsaNote();

  const dlLink = $("#releaseDownloadLink");
  if (dlLink) dlLink.href = GITHUB_LATEST_SDCARD_ZIP_URL;

  onLangChange(() => {
    updateFsaNote();
  });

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

      const filesMap = await buildUpdateFilesMap();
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
      const zipBytes = await packageUpdate();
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

  refreshIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
