# Krebs Fussbodenbau – Website-Vorschau

## Aktueller Stand

- `main/index.html` bleibt die bisherige Live-Startseite.
- `main/start.html` ist eine separate Vorschau mit unverändertem Seitenaufbau.
- Der Branch `feature/astro-vorschau` enthält die modulare Astro-Version.
- Der Branch `backup/vor-astro-umbau-2026-12-01` sichert den Ausgangsstand.

## Astro lokal starten

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run dev
```

## Statischen Build erstellen

```bash
npm run build
npm run preview
```

Der Build erzeugt `dist/start.html`. Die vorhandenen Bilder, Stylesheets, Skripte und die ursprüngliche `index.html` werden vor dem Build nach `public/` kopiert. Die Startseite wird dadurch nicht durch die Vorschau ersetzt.

Die Vorschau enthält aktuell ein `noindex`-Signal und ist nicht für die Google-Suche bestimmt. Erst nach Freigabe und Klärung des Hostings sollte die finale Version veröffentlicht werden.
