# IT-project-StudyMemora
StudyMemora Published StudyMemora is een AI-gedreven webapp die memoriseren en oefenen combineert. De app zet leerstof om in interactieve flashcards, zodat studenten sneller, slimmer en samen kunnen studeren door kaarten te maken, delen en herhalen.

## AI Flashcards – Ollama setup

Deze applicatie gebruikt **Ollama** om lokaal AI-flashcards te genereren.

### Ollama installeren
- Ga naar: https://ollama.com
- Download en installeer Ollama voor jouw besturingssysteem

---

### Controleren of Ollama werkt
Open **Command Prompt / Terminal** (maakt niet uit in welke map):
- ollama --version

Krijg je niets of een fout?
→ sluit de terminal, herstart je computer, probeer opnieuw

Zie je een versie? → ga verder

---

### AI-model downloaden

Download het model dat dit project gebruikt:

- ollama pull llama3.2

---

### Controleren of het model geïnstalleerd is
- ollama list
  
Als je dit ziet:

- llama3.2:latest
→ Ollama is correct ingesteld

---

### Backend starten
- cd backend
- npm install
- npm run dev
- Meer details en configuratie: [backend/README.md](backend/README.md)

---
### Frontend starten
- cd frontend
- npm install
- npm run dev
- Meer details en stappen: [frontend/README.md](frontend/README.md)



