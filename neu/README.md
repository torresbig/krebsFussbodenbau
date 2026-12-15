# Krebs Fussbodenbau – Website-Struktur

Dieser Ordner enthält die aktive Website. Änderungen an der Website bitte ausschließlich hier vornehmen.

## Ordnerübersicht

- `index.html` – Startseite und Aufbau der Inhaltsbereiche.
- `datenschutz.html`, `impressum.html` – eigenständige Rechtstext-Seiten.
- `downloads.html` – Downloadübersicht.
- `css/` – Stylesheets, nach Zuständigkeit getrennt.
- `site.js` – Navigation, Scroll-/Ablaufanimation, Galerie und Anfrageformular der Startseite.
- `showroom.js` – Ausstellungsdialog.
- `legal.js` – Impressum-/Datenschutzdialoge.
- `img/` – Bilder, Logos und Grafiken.
- `downloads/` – bereitgestellte PDF-Dateien.

## CSS-Dateien

Die Reihenfolge der Einbindung ist absichtlich festgelegt. Spätere Dateien dürfen frühere Regeln ergänzen oder gezielt überschreiben.

1. `css/foundation.css` – CSS-Variablen, Reset und globale HTML-Grundregeln.
2. `css/site.css` – gemeinsames Layout und allgemeine Gestaltung der Website.
3. `css/legal.css` – Rechtstext- und Downloadseiten.
4. `css/overlays.css` – Dialoge, Showroom und ergänzende Kontakt-/Responsive-Regeln.
5. `css/home.css` – startseitenspezifische Bereiche, Abschnittsfarben (Skins), Galerie und mobile Ergänzungen.

### Wo ändere ich was?

| Aufgabe | Datei |
| --- | --- |
| Globale Farben, Schrift- und Grundregeln | `css/foundation.css` |
| Header, Navigation, allgemeine Layouts und gemeinsame Komponenten | `css/site.css` |
| Impressum, Datenschutz oder Downloads | `css/legal.css` |
| Dialogfenster, Showroom oder ergänzende Kontaktregeln | `css/overlays.css` |
| Hero, Über uns, Ablauf, Leistungen, Projekte, Galerie und Abschnittsfarben | `css/home.css` |

Jede Datei enthält Abschnittskommentare. Bestehende Regeln wurden bei der Aufteilung in ihrer ursprünglichen Reihenfolge belassen; die Formatierung wurde nur für bessere Lesbarkeit vereinheitlicht.

## JavaScript

Die JavaScript-Dateien sind bereits nach Aufgaben getrennt. Bitte nicht ohne konkreten Grund zusammenführen:

- `site.js` – Funktionen der Startseite.
- `showroom.js` – Ausstellungsdialog.
- `legal.js` – Rechtstextdialoge.

Bei Änderungen an einer Funktion zuerst prüfen, ob sie nur auf der Startseite oder auch auf den Unterseiten gebraucht wird.

## Cache-Versionen

Nach Änderungen an CSS- oder JavaScript-Dateien die jeweilige Versionsnummer im HTML-Link bzw. Script-Verweis erhöhen (z. B. `home.css?v=2`). So laden Browser nicht versehentlich eine alte zwischengespeicherte Datei.

## Grundregeln für Änderungen

- Ausschließlich Dateien innerhalb dieses Ordners bearbeiten.
- Bei CSS-Aufräumarbeiten keine visuellen Werte oder Selektoren nebenbei ändern.
- Mobile und Desktop getrennt prüfen.
- Navigation, Galerie/Lightbox, Anfrageformular, Dialoge und Downloadlinks nach strukturellen Änderungen gezielt testen.
