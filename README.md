# Nugget Landing Site & Web Installer

Static site and browser-based SD card setup/update installer for Nugget OS on Innioasis devices.

## Modular Architecture (`setup/shared/catalog.json`)

Nugget decouples the required base system archive (`nugget_system.zip`) from optional software packages (`meui_pkg.zip`, `rockbox_pkg.zip`, `ytm_pkg.zip`, `podbox_pkg.zip`, etc.) so users can choose which software to install.

All supported devices and software packages are declared in a single manifest: **`setup/shared/catalog.json`**.

- **GitHub Actions (`.github/workflows/deploy-pages.yml`)** reads `setup/shared/catalog.json`, fetches every published device `systemZip` and program `asset` from the latest GitHub Release (skipping unreleased ones gracefully), verifies SHA-256 checksums against `sha256sums.txt`, and writes `_site/downloads/available.json`.
- **Web Installer (`setup/shared/packager.js`)** loads `catalog.json` and `available.json` via `loadCatalog()` / `loadAvailableDownloads()`.

## Adding a New Device (e.g., Y2, Y3)

Add an entry under `devices` in `setup/shared/catalog.json`:

```json
{
  "id": "y3",
  "name": "Innioasis Y3",
  "status": "supported",
  "systemZip": "nugget_system_y3.zip",
  "legacySdcardZip": null
}
```

## Adding a New Software Package (e.g., PodBox, YTm)

Add an entry under `programs` in `setup/shared/catalog.json`:

```json
{
  "id": "podbox",
  "name": "PodBox",
  "asset": "podbox_pkg.zip",
  "devices": ["y1", "y2"],
  "defaultSelected": false
}
```

Once the matching `.zip` asset is attached to the latest GitHub Release (with its checksum in `sha256sums.txt`), the next Pages deploy automatically picks it up.
