# 🤖 AI Services - StudyMemora

Deze map bevat de AI-gerelateerde services voor automatische flashcard generatie.

---

## 📁 Bestanden

| Bestand | Beschrijving |
|---------|--------------|
| `ai.service.js` | Hoofdlogica voor flashcard generatie via Ollama |
| `pdf.service.js` | PDF tekstextractie |

---

## 🧠 Ollama Setup

StudyMemora gebruikt **Ollama** om **lokaal AI-flashcards** te genereren. Dit is optioneel - de app werkt ook zonder AI.

### Vereisten

- **Ollama** geïnstalleerd op je systeem
- **llama3.2** model gedownload

### Installatie

#### macOS
```bash
brew install ollama
ollama serve
ollama pull llama3.2
```

#### Windows / Linux
1. Download van https://ollama.com/download
2. Installeer en start Ollama
3. Open terminal en voer uit:
```bash
ollama pull llama3.2
```

### Controleren

```bash
# Check versie
ollama --version

# Check geïnstalleerde modellen
ollama list
```

Je zou moeten zien:
```
llama3.2:latest
```

---

## ⚙️ Hoe het werkt

### Flow
1. **PDF Upload** → Gebruiker uploadt een PDF via `/api/ai/pdf-to-text`
2. **Tekstextractie** → `pdf-parse` haalt tekst uit de PDF
3. **AI Generatie** → Tekst wordt naar Ollama gestuurd (`/api/ai/generate-flashcards`)
4. **Flashcards** → AI genereert 5-8 flashcards in JSON formaat

### Twee modi

#### 1. QA-modus (regex, geen AI)
Als de tekst `VRAAG:` en `ANTWOORD:` bevat, worden flashcards direct geëxtraheerd zonder AI:
```
VRAAG: Wat is React?
ANTWOORD: Een JavaScript library voor user interfaces.

VRAAG: Wat is JSX?
ANTWOORD: JavaScript XML - syntax extensie voor React.
```

#### 2. AI-modus (Ollama)
Bij normale leerstof tekst wordt Ollama gebruikt om intelligente flashcards te genereren.

---

## 🔌 API Endpoints

| Method | Endpoint | Beschrijving |
|--------|----------|--------------|
| POST | `/api/ai/pdf-to-text` | PDF naar tekst (multipart/form-data, key: `pdf`) |
| POST | `/api/ai/generate-flashcards` | Tekst naar flashcards (JSON body: `{ text: "..." }`) |

### Voorbeeld: PDF uploaden
```bash
curl -X POST http://localhost:3000/api/ai/pdf-to-text \
  -F "pdf=@cursus.pdf"
```

### Voorbeeld: Flashcards genereren
```bash
curl -X POST http://localhost:3000/api/ai/generate-flashcards \
  -H "Content-Type: application/json" \
  -d '{"text": "React is een JavaScript library..."}'
```

---

## ⚠️ Configuratie

| Variabele | Standaard | Beschrijving |
|-----------|-----------|--------------|
| Ollama URL | `http://localhost:11434` | Ollama API endpoint |
| Model | `llama3.2` | AI model voor generatie |
| Max tekst | 3500 karakters | Limiet voor AI prompt |
| Max kaarten | 8 | Maximum aantal flashcards |

---

## ❓ Troubleshooting

### "Ollama server fout"
→ Ollama draait niet. Start met:
```bash
ollama serve
```

### "Te weinig tekst"
→ Minimaal 30 karakters nodig.

### "Geen leesbare tekst in PDF"
→ PDF bevat waarschijnlijk alleen afbeeldingen (gescand document).

### AI geeft slechte resultaten
→ Probeer een duidelijkere/langere tekst, of gebruik QA-modus met `VRAAG:` en `ANTWOORD:` structuur.

