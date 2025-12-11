# StudyMemora Backend

## Vereisten

- **Node.js** v18 of hoger

- **MariaDB** v10.6 of hoger (of MySQL 8+)
- **DBeaver** als database GUI

- **MariaDB** v10.6 of hoger
---

## Quick Start

```bash
cd backend
npm install
cp .env.example .env
npm run db:seed
npm run dev
```

---

## Stap-voor-stap Installatie

### Stap 1: MariaDB Installeren

#### macOS
```bash
brew install mariadb
brew services start mariadb
```

#### Windows
1. Download MariaDB: https://mariadb.org/download/
2. Voer de installer uit
3. Onthoud je root wachtwoord
4. MariaDB start automatisch als Windows service

---

### Stap 2: Database Gebruiker Aanmaken

#### macOS
```bash
mariadb -u $(whoami) -e "CREATE USER IF NOT EXISTS 'studymemora'@'localhost' IDENTIFIED BY 'studymemora123'; GRANT ALL PRIVILEGES ON *.* TO 'studymemora'@'localhost'; FLUSH PRIVILEGES;"
```

#### Windows
Open Command Prompt en voer uit:
```bash
mysql -u root -p
```
Typ je root wachtwoord, en voer dan uit:
```sql
CREATE USER IF NOT EXISTS 'studymemora'@'localhost' IDENTIFIED BY 'studymemora123';
GRANT ALL PRIVILEGES ON *.* TO 'studymemora'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

### Stap 3: Backend Instellen

```bash
cd backend
npm install
cp .env.example .env
npm run db:seed
npm run dev
```

De backend draait nu op `http://localhost:3000`

---

### Stap 4: DBeaver Installeren (Database GUI)

#### macOS
```bash
brew install --cask dbeaver-community
```

#### Windows
Download van https://dbeaver.io/download/

#### Verbinden met de database
1. Open DBeaver
2. Klik op `Database` → `New Database Connection`
3. Selecteer **MariaDB** → Next
4. Vul in:

| Veld | Waarde |
|------|--------|
| Host | `127.0.0.1` |
| Port | `3306` |
| Database | `studymemora` |
| Username | `studymemora` |
| Password | `studymemora123` |

5. Klik **Test Connection** → **Finish**

---

## NPM Scripts

| Script | Beschrijving |
|--------|--------------|
| `npm run dev` | Start backend (development) |
| `npm run start` | Start backend (production) |
| `npm run db:init` | Maak database tabellen aan |
| `npm run db:seed` | Maak tabellen + vul met testdata |

---

## Database Tabellen

| Tabel | Beschrijving |
|-------|--------------|
| `users` | Gebruikers (studenten & admins) |
| `schools` | Scholen |
| `flashcard_sets` | Flashcard sets |
| `flashcards` | Individuele flashcards |
| `set_likes` | Likes op sets |
| `reports` | Rapporteringen |
| `favorite_searches` | Opgeslagen zoekopdrachten |

---

## Problemen?

**"Access denied for user"**
→ Controleer of stap 2 correct is uitgevoerd

**"Connection refused"**
→ Check of MariaDB draait:
- Mac: `brew services list`
- Windows: Services app → zoek MariaDB

**Database resetten**
```bash
npm run db:seed
```
