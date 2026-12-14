---
layout: page
title: Heilige Orte auf der Karte
permalink: /26rw/orte-karte
---

Alle Bilder des Kurses, deren XMP-Sidecar Koordinaten trägt, als Punkte auf der
Karte. Klick auf einen Punkt öffnet das Bild mit Bildnachweis. Über das Symbol
rechts oben lässt sich die Karte in den Vollbildmodus schalten; Ziehen und
Scrollen zoomen wie gewohnt.

{% include imagemap.html id="alle-orte" height="78vh" %}

## Beispiel: nur eine Auswahl

Dieselbe Mechanik, nur mit einer Bildliste — hier die drei Kosovo-/Montenegro-Orte
aus Hayden 2002, 213:

{% include imagemap.html id="kosovo" images="grachanica-monastery-kosovo.jpg, zociste-monastery-kosovo.jpg, ostrog-monastery-montenegro.jpg" height="420px" %}

## Welche Bilder hier erscheinen

Die Karte liest `_data/image_locations.yaml`, das beim Build aus den
XMP-Sidecars der Bilder erzeugt wird (`scripts/extract_image_locations.rb`).
Ein Bild bekommt einen Punkt, sobald in seiner `.xmp`-Datei
`XMP-exif:GPSLatitude` und `XMP-exif:GPSLongitude` gesetzt sind:

```bash
exiftool -XMP-exif:GPSLatitude=51.1784 -XMP-exif:GPSLongitude=-1.8262 \
         -XMP-dc:Coverage="Stonehenge" assets/img/steinreihe.jpg.xmp
```

Danach genügt ein Rebuild; ein neues Bild auf der Karte braucht keine
Änderung an dieser Seite.

## Nur eine Auswahl zeigen

Statt aller Bilder lässt sich eine Liste übergeben — als Dateiname oder Pfad:

```liquid
{% raw %}{% include imagemap.html images="kaaba.jpg, dome-of-the-rock.jpg" height="520px" %}{% endraw %}
```
