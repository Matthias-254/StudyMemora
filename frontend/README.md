## StudyMemora frontend

Deze map bevat de Vite/React-frontend van StudyMemora. Met onderstaande stappen kun je de applicatie lokaal installeren, starten en bouwen.

### Vereisten
- Node.js 18 of hoger (liefst de laatste LTS). Controleer met `node -v`.
- npm (wordt met Node meegeleverd).

### Installatie
1) Ga naar de frontendmap:
	```bash
	cd frontend
	```
2) Installeer alle afhankelijkheden:
	```bash
	npm install
	```

### Ontwikkelserver starten
```bash
npm run dev
```
- Standaard bereikbaar op http://localhost:5173.
- Wijzigingen in `src/` worden automatisch herladen (HMR).

### Korte projectstructuur
- `src/main.jsx` – instappunt van de app.
- `src/App.jsx` – hoofdrouter en pagina-indeling.
- `src/pages/` – pagina's voor admin, gebruiker en algemene secties.
- `src/components/` – herbruikbare UI-componenten (navigatie, footers, enz.).
- `src/styles/` – gescheiden CSS per pagina/component.

### Veelvoorkomende probleem
- **Verouderde Node-versie:** update naar de laatste LTS (18+).

Na deze stappen draait de frontend lokaal en kun je ontwikkelen of testen.