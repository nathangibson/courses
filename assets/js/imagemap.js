/* imagemap.js — Leaflet maps with image pins for the course site.
 *
 * Reads pin data from a <script type="application/json" class="imagemap-data">
 * block emitted by _includes/imagemap.html and fills every .imagemap container.
 *
 * Popups are assembled with the DOM API, never with HTML strings: caption,
 * label and credit text must not be able to become markup
 * (that keeps us clear of CVE-2025-69993 in Leaflet <= 1.9.4, which has no
 * fixed stable release yet).
 */
(function () {
  'use strict';

  var TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var ATTRIB = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende';
  // Captured while this file executes; null later on.
  var SELF = document.currentScript;

  function parseList(raw) {
    if (!raw) return null;
    return raw.split(/[,\s]+/).map(function (s) {
      return s.trim().split('/').pop();
    }).filter(Boolean);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function buildPopup(pin, siteBase) {
    var box = el('div', 'imagemap-popup');

    var link = el('a');
    link.href = pin.src;
    link.target = '_blank';
    link.rel = 'noopener';
    var img = el('img', 'imagemap-popup-img');
    img.src = pin.src;
    img.alt = pin.label || pin.file;
    img.loading = 'lazy';
    link.appendChild(img);
    box.appendChild(link);

    if (pin.label) box.appendChild(el('strong', 'imagemap-popup-title', pin.label));

    if (pin.credit || pin.rights) {
      var parts = [];
      if (pin.credit) parts.push('Foto: ' + pin.credit);
      if (pin.rights) parts.push(pin.rights);
      box.appendChild(el('span', 'imagemap-popup-credit', parts.join(' · ')));
    }

    if (pin.source) {
      var src = el('a', 'imagemap-popup-source', 'Quelle');
      src.href = pin.source;
      src.target = '_blank';
      src.rel = 'noopener';
      box.appendChild(src);
    }
    return box;
  }

  function addFullscreenControl(map) {
    var Ctl = L.Control.extend({
      options: { position: 'topright' },
      onAdd: function () {
        var wrap = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
        var btn = L.DomUtil.create('a', 'imagemap-fullscreen', wrap);
        btn.href = '#';
        btn.title = 'Vollbild';
        btn.setAttribute('aria-label', 'Karte im Vollbild anzeigen');
        btn.innerHTML = '&#9974;';
        L.DomEvent.on(btn, 'click', function (e) {
          L.DomEvent.stop(e);
          var node = map.getContainer();
          if (document.fullscreenElement) {
            document.exitFullscreen();
          } else if (node.requestFullscreen) {
            node.requestFullscreen();
          }
        });
        return wrap;
      }
    });
    map.addControl(new Ctl());
  }

  function initOne(container, pins) {
    if (container.dataset.imagemapReady) return;
    container.dataset.imagemapReady = '1';

    var only = parseList(container.dataset.images);
    if (only) {
      pins = pins.filter(function (p) { return only.indexOf(p.file) !== -1; });
    }
    if (!pins.length) {
      container.appendChild(el('p', 'imagemap-empty', 'Keine Bilder mit Koordinaten gefunden.'));
      return;
    }

    // The container sits inside reveal slides that start out hidden, so size is
    // read lazily: Leaflet's invalidateSize() is wired to resize/fullscreen.
    var map = L.map(container, { scrollWheelZoom: true, worldCopyJump: true });
    L.tileLayer(TILE, {
      maxZoom: 18,
      attribution: ATTRIB
    }).addTo(map);

    var bounds = [];
    pins.forEach(function (pin) {
      var marker = L.marker([pin.lat, pin.lon], {
        title: pin.label || pin.file,
        riseOnHover: true
      });
      marker.bindPopup(function () { return buildPopup(pin); }, { maxWidth: 320 });
      marker.addTo(map);
      bounds.push([pin.lat, pin.lon]);
    });

    if (container.dataset.zoom) {
      map.setView(bounds[0], parseInt(container.dataset.zoom, 10));
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 12);
    } else {
      map.fitBounds(bounds, { padding: [30, 30] });
    }

    addFullscreenControl(map);

    container.addEventListener('fullscreenchange', function () {
      setTimeout(function () { map.invalidateSize(); }, 60);
    });
    window.addEventListener('resize', function () { map.invalidateSize(); });

    // reveal.js: the slide can be hidden when we initialise.
    if (window.Reveal && typeof window.Reveal.on === 'function') {
      window.Reveal.on('slidechanged', function () { setTimeout(function () { map.invalidateSize(); }, 80); });
    }
    setTimeout(function () { map.invalidateSize(); }, 200);

    container._leafletMap = map;
  }

  // Load Leaflet once per page, from the vendored copy, then run.
  var leafletWaiters = null;

  function ensureLeaflet(done) {
    if (typeof L !== 'undefined') { done(); return; }
    leafletWaiters = leafletWaiters || [];
    leafletWaiters.push(done);

    if (leafletWaiters.length > 1) return; // already loading

    var src = SELF ? SELF.getAttribute('data-leaflet-src') : null;
    var base = (src || '/courses/assets/js/imagemap.js').replace(/\/assets\/js\/imagemap\.js.*$/, '');
    var tag = document.createElement('script');
    tag.src = base + '/assets/leaflet/leaflet.js';
    tag.onload = function () {
      leafletWaiters.forEach(function (fn) { fn(); });
      leafletWaiters = [];
    };
    tag.onerror = function () {
      console.warn('imagemap: could not load Leaflet');
    };
    document.head.appendChild(tag);
  }

  function boot() {
    ensureLeaflet(function () {
      if (typeof L === 'undefined') {
        console.warn('imagemap: Leaflet not loaded');
        return;
      }
      var dataBlocks = {};
      document.querySelectorAll('script.imagemap-data').forEach(function (node) {
        try {
          dataBlocks[node.dataset.for] = JSON.parse(node.textContent);
        } catch (e) {
          console.warn('imagemap: bad JSON for', node.dataset.for, e);
        }
      });
      document.querySelectorAll('.imagemap').forEach(function (container) {
        initOne(container, dataBlocks[container.id] || []);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
