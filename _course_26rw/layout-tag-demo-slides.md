---
layout: reveal
title: 'Markdown-only layout demo'
author: 'Nathan Gibson'
category: slides
---

# Markdown-only layouts

The `layout` tag — no HTML containers needed.

## Full-width photo

{% layout photo-full %}
![dome-of-the-rock](../assets/img/dome-of-the-rock.jpg)
{% endlayout %}

## Split: text left, image right

{% layout split %}
Hier steht der Text auf der linken Spalte.

- Gewöhnliches **Markdown** funktioniert normal.
- Listen, Links, alles.

{% col image %}
![candle](../assets/img/candle.jpg)
{% endlayout %}

## Split: image left

{% layout split image-left %}
![stars](../assets/img/stars.jpg)

Text auf der rechten Spalte — das Bild wurde mit `image-left` nach links
verschoben.
{% endlayout %}

## Text 2/3, image 1/3

{% layout split text-2-3 %}
Breite Textspalte (zwei Drittel) — für textlastige Folien.
{% col image %}
![mosque](../assets/img/mosque.jpg)
{% endlayout %}

## Ende

Jede Folie: erst die `##` Überschrift, dann der Layout-Block.

## Mermaid-Diagramm

Feature `mermaid`: ` ```mermaid ` Blöcke werden clientseitig gerendert (siehe `_includes/mermaid.html`).

```mermaid
flowchart LR
    A[Zotero] -->|Better BibTeX| B[YAML]
    B --> C{Jekyll}
    C -->|sessions| D[HTML]
    C -->|decks| E[reveal.js]
```

## Mermaid: Sequenz

Auch Sequenzdiagramme — gerendert beim ersten Anzeigen der Folie.

```mermaid
sequenceDiagram
    participant B as Browser
    participant M as mermaid.min.js
    B->>M: ```mermaid Block gefunden
    M-->>B: <svg> Diagramm
```
