# 📚 StudyMemora

StudyMemora is een **AI-ondersteunde studie-webapplicatie** die studenten helpt om **sneller, slimmer en efficiënter te studeren**.  
De applicatie zet leerstof om in **interactieve flashcards**, laat gebruikers eigen sets maken en delen, en stimuleert leren via een **community-aanpak**.

> *Work smarter, not harder.*

---

## 📌 Projectoverzicht

Studenten verliezen vaak veel tijd aan het handmatig samenvatten van cursussen en het maken van flashcards. Door informatie-overload, gebrek aan structuur en motivatie studeren ze minder efficiënt en ervaren ze meer stress.

**StudyMemora** biedt hiervoor een oplossing door:
- leerstof om te zetten in overzichtelijke flashcards  
- (optioneel) AI te gebruiken voor automatische flashcardgeneratie  
- studeren mogelijk te maken op elk toestel  
- samenwerking tussen studenten te stimuleren  

Dit project werd ontwikkeld als **IT-project (MVP)**.

---

## 🎯 Doelstellingen

- Tijd besparen tijdens het studeren  
- Studeren overzichtelijker maken  
- Samen leren stimuleren via een community  
- Mobiel studeren mogelijk maken  
- Een veilige en GDPR-conforme applicatie bouwen  

---

## 👥 Doelgroep

- Studenten van hogescholen en universiteiten (focus: **EHB**)  
- Zelflerenden  
- Studenten die efficiënt en gestructureerd willen studeren  

---

## 🧠 Probleem & Oplossing

### Probleem
Studenten verliezen te veel tijd aan samenvattingen en flashcards, voelen zich overweldigd door leerstof en missen structuur en motivatie.

### Oplossing
StudyMemora combineert:
- handmatig aangemaakte flashcards  
- optionele AI-flashcards (PDF/PPT → flashcards)  
- een community met gedeelde sets  
- een eenvoudige leerflow zonder afleiding  

---

## ✨ Functionaliteiten (MVP)

### 👤 Student
- Registreren, inloggen en profiel beheren  
- Flashcardsets aanmaken, bewerken en verwijderen  
- Flashcards oefenen  
- Sets zoeken en bekijken  
- AI-flashcards genereren (optioneel)  

### 👥 Community
- Sets delen  
- Sets liken  
- Studeren met materiaal van andere studenten  

### 🔐 Admin
- Gebruikers beheren  
- Gedeelde sets modereren  
- Rapporteringen behandelen  

---

## 🧠 Design Thinking (Samenvatting)

- **Empathize:** studenten ervaren overload, tijdsdruk en lage motivatie  
- **Define:** nood aan snelle, overzichtelijke studietool  
- **Ideation:** flashcards + AI + community  
- **MVP:** login, sets, flashcards, oefenen en admin panel  

---

## 🧱 Technologie Stack

- **Frontend:** React, TailwindCSS  
- **Backend:** Node.js + Express  
- **Database:** MariaDB  
- **AI:** Ollama (lokaal) / OpenAI (optioneel)  
- **Design:** Figma, FigJam  
- **Projectmanagement:** Trello  
- **Versiebeheer:** GitHub  

---

## 🧠 AI Flashcards – Ollama Setup

StudyMemora gebruikt **Ollama** om **lokaal AI-flashcards** te genereren.

### Ollama installeren
Ga naar: https://ollama.com  
Download en installeer Ollama voor jouw besturingssysteem.

### Controleren of Ollama werkt
Open **Command Prompt / Terminal**:
```bash
ollama --version
````

### AI-model downloaden
Download het model dat door dit project wordt gebruikt:
Zie je een versienummer? → Ollama werkt correct.
```bash
ollama pull llama3.2
```

### Controleren of het model correct is geïnstalleerd
```bash
ollama list
```
Je zou het volgende moeten zien:
```bash
llama3.2:latest
```
Ollama is correct ingesteld en klaar voor gebruik.

---

## 🛠️ Project opstarten

### Backend starten
```bash
- cd backend
- npm install
- npm run dev
```
- Meer details en configuratie: [backend/README.md](backend/README.md)

### Frontend starten
```bash
- cd frontend
- npm install
- npm run dev
```
- Meer details en stappen: [frontend/README.md](frontend/README.md)

---

## 🧭 Frontend Routing (overzicht)

### Publieke pagina’s
- `/` – Home  
- `/community` – Communitypagina  
- `/about` – Over StudyMemora  
- `/contact` – Contact  
- `/login` – Inloggen  
- `/signup` – Registreren  
- `/flashcardset/:setId` – Flashcards oefenen  

### User (ingelogd)
- `/user/dashboard` – Dashboard  
- `/user/makeset` – Nieuwe set aanmaken  
- `/user/my-sets` – Overzicht eigen sets  
- `/user/profile` – Profiel  
- `/user/profile/edit` – Profiel bewerken  
- `/user/sets/:id/edit` – Set bewerken  
- `/saved-searches` – Opgeslagen zoekopdrachten  
- `/user/ai-generate` – AI-flashcards genereren  

### Admin (beveiligd)
- `/admin/dashboard` – Admin dashboard  
- `/admin/users` – Gebruikersbeheer  
- `/admin/profile` – Admin profiel  
- `/admin/reports` – Rapporteringen  
- `/admin/reports/:id` – Rapportdetail  
- `/admin/contact/:id` – Contactverzoeken  

---

## 🔐 Security (Samenvatting)

- Sterke wachtwoord-hashing  
- Role-Based Access Control  
- Bescherming tegen SQL/NoSQL injection  
- CSRF-bescherming  
- HTTPS-communicatie  
- GDPR-conforme dataminimalisatie  

---

## 👨‍💻 Team

| Naam | Rol |
|------|-----|
| Mohammad Ibrahim Shexo | Product Owner |
| Matthias Lannoo | Project Leader |
| Wiam Bola | Developer / Research |
| Laila Nounouh | Frontend / UX |
| Ayoub El Gazal | Backend / database |

---

## 📊 Projectmanagement

**Trello taskboard:**  
https://trello.com/b/1VCF3uxd/it-project-studymemora
