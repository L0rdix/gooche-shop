# Goochee Studio – D-SCENT Webshop

Studienprojekt für die LVA *Daten- und Informatikrecht* (TU Wien, SS 2026).
Statischer Webshop für das Spiel **D-SCENT** des fiktiven Unternehmens **Goochee Studio FlexCo**.
Reines HTML, CSS und JavaScript – kein Build-Schritt. Alle Prozesse (Warenkorb, Kasse, Kontaktformular, Newsletter, Statistik) sind simuliert, es werden keine Daten gesendet.

## Aufgaben und wo sie umgesetzt sind

| Aufgabe | Umsetzung |
|---|---|
| 0 Vorbereitung | Produkt, Firma, Geschäftsmodell: `index.html`, `ueber-uns.html`, `impressum.html` |
| 1 Barrierefreiheit | WCAG 2.2 AA (axe-core: 0 Verstöße auf allen Seiten), `barrierefreiheit.html` |
| 2 Urheberrecht | Bilder, Grafiken, Video, Musik, Sounds, Schriften, Texte; Doku in `medien.html` |
| 3 Marke | Wortbildmarke, Bildmarke, Klangmarke, Bewegungsmarke, Nizza-Klassen, Kollisionsprüfung: `ueber-uns.html` |
| 4 Lizenz | EULA mit Nutzungsrechten, Rechtevorbehalt, Haftung: `lizenz.html` |
| 5 Datenschutz | `datenschutz.html`, Cookie-Dialog, Kasse, Kontaktformular |
| 6 Gewerbe | `kontakt.html`, `impressum.html` (§ 5 ECG, § 14 UGB, § 63 GewO, §§ 24/25 MedienG) |

## Struktur

```
*.html          die 10 Seiten (index = Shop)
assets/css/     style.css
assets/js/      main.js (Warenkorb, Kasse, Formulare, Cookie-Dialog)
assets/fonts/   VT323, Atkinson Hyperlegible (OFL) + Lizenztexte
assets/img/     Screenshots, Spielgrafik, Commons-Bilder
assets/audio/   Soundtrack-Hörprobe, Soundeffekte, Klangmarke
assets/video/   Gameplay, Bewegungsmarke + Untertitel (VTT)
assets/brand/   Marken als SVG, Favicon
```

## Lokal ansehen

VS Code: Rechtsklick auf `index.html` → **Open with Live Server**.

## Bearbeiten

Kopfbereich, Navigation, Fußzeile und Cookie-Dialog stehen in **jeder** der 10 HTML-Dateien. Wer dort etwas ändert, ändert es in allen Dateien – am einfachsten mit „In Dateien ersetzen“ (`Strg+Umschalt+H`).
Die aktive Seite in der Navigation ist mit `aria-current="page"` markiert.

## Veröffentlichen (GitHub Pages)

1. Repository `dir` anlegen und diesen Ordner pushen.
2. Settings → Pages → Source: *Deploy from a branch*, Branch `main`, Ordner `/ (root)`.
3. Die Seite ist dann unter `https://<user>.github.io/dir/` erreichbar.

Alle Links sind relativ, ein anderer Repo-Name funktioniert ohne Änderung. Nur die Barrierefreiheitserklärung nennt die Adresse im Text.

Die Spielmedien (Sprites, Musik, Sounds) wurden aus den D-SCENT-Projektdateien kopiert und nur für das Web konvertiert. Das Spiel selbst wurde nicht verändert.
