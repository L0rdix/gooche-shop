# Goochee Studio – D-SCENT Webshop

Studienprojekt für die LVA *Daten- und Informatikrecht* (TU Wien, SS 2026).
Statischer Webshop für das Spiel **D-SCENT** des fiktiven Unternehmens **Goochee Studio FlexCo**.
Alle Prozesse (Warenkorb, Kasse, Kontaktformular, Newsletter, Statistik) sind simuliert, es werden keine Daten gesendet.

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

