# Leaflet 1.9.4 (vendored)

Third-party library used by `_includes/imagemap.html` and the course decks.

- **Source:** https://registry.npmjs.org/leaflet/-/leaflet-1.9.4.tgz
- **Upstream:** https://github.com/Leaflet/Leaflet · https://leafletjs.com
- **Tarball SHA-1:** `23fae724e282fa25745aff82ca4d394748db7d8d` (verified against the npm
  registry `dist.shasum` at download time)
- **Licence:** BSD 2-Clause (`LICENSE` in this directory, shipped with the package)
- **Files vendored:** `leaflet.js`, `leaflet.css`, `images/` (5 marker sprites)

Why vendored: the course site must load maps without depending on a CDN at class time.

## Known advisory

CVE-2025-69993 covers Leaflet ≤ 1.9.4: XSS via `bindPopup()` when attacker-controlled
HTML reaches the popup. No fixed stable release exists yet (1.9.4 is current; 2.0 is beta).

Mitigation in this repo: `imagemap.html` never passes HTML strings to `bindPopup` —
popups are assembled with the DOM API (`createElement` + `textContent`), so caption
or filename text cannot become markup. If you add popup content, keep that rule.

## Upgrading

Replace `leaflet.js`, `leaflet.css` and `images/` from an official release, recompute the
SHA-1, and update this file. Re-run the advisory check first.
