---
layout: default
title: Mermaid-Demo
permalink: /26rw/mermaid-demo
---

# Mermaid-Diagramme in Seiten und Folien

Feature `mermaid`: ` ```mermaid `-Blöcke in jedem Markdown-Text werden clientseitig gerendert. Die Bibliothek liegt lokal unter `assets/mermaid/` (kein CDN). Diese Seite demonstriert die **Seiten**-Variante; Folien rendert derselbe Mechanismus lazy pro Folie (siehe [Demo-Deck](/courses/26rw/layout-tag-demo-slides)).

## Flowchart

```mermaid
flowchart TD
    A[Vorlesung] --> B{Material}
    B -->|Session| C[HTML-Seite]
    B -->|Deck| D[reveal.js-Folien]
    B -->|Literatur| E[Zotero / Chicago]
```

## Sequenzdiagramm

```mermaid
sequenceDiagram
    participant S as Studierende*r
    participant W as Website
    S->>W: Folie mit Diagramm öffnen
    W-->>S: SVG gerendert
```

## Ablauf (gerendert ohne Server-Abhängigkeit)

```mermaid
timeline
    title Pipeline
    Markdown : kramdown : Liquid : HTML
```
