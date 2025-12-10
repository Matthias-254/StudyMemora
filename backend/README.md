# StudyMemora Backend

## Vereisten

- **Node.js** v18 of hoger
- **MariaDB** v10.6 of hoger (of MySQL 8+)
- **DBeaver** als database GUI
---

## 1. MariaDB Installeren

### macOS
```bash
brew install mariadb
brew services start mariadb
```

### Windows
1. Download MariaDB: https://mariadb.org/download/
2. Voer de installer uit en onthoud je root wachtwoord
3. MariaDB start automatisch als Windows service

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install mariadb-server
sudo systemctl start mariadb
sudo systemctl enable mariadb
```

---

## 2. Database Gebruiker Aanmaken

### macOS
```bash
mariadb -u $(whoami) -e "CREATE USER IF NOT EXISTS 'studymemora'@'localhost' IDENTIFIED BY 'studymemora123'; GRANT ALL PRIVILEGES ON *.* TO 'studymemora'@'localhost'; FLUSH PRIVILEGES;"
```

### Windows / Linux
```bash
mysql -u root -p
```
Voer dan uit:
```sql
CREATE USER IF NOT EXISTS 'studymemora'@'localhost' IDENTIFIED BY 'studymemora123';
GRANT ALL PRIVILEGES ON *.* TO 'studymemora'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

## 3. Backend Instellen

```bash
# 1. Installeer dependencies
cd backend
npm install

# 2. Maak .env bestand aan
cp .env.example .env

# 3. Pas .env aan indien nodig (zie hieronder)

# 4. Initialiseer database met testdata
npm run db:seed

# 5. Start de backend
npm run dev
```

---

## Environment Variables (.env)

```env
PORT=3000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=studymemora
DB_PASS=studymemora123
DB_NAME=studymemora

JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
```

---

## NPM Scripts

| Script | Beschrijving |
|--------|--------------|
| `npm run dev` | Start backend in development mode (hot reload) |
| `npm run start` | Start backend in production mode |
| `npm run db:init` | Maak alleen database tabellen aan |
| `npm run db:seed` | Maak tabellen aan + vul met testdata |

---

## Database GUI Tool: DBeaver

Wij gebruiken **DBeaver** als database GUI tool. DBeaver is gratis, open source en werkt op alle platforms.

### Installatie

**macOS:**
```bash
brew install --cask dbeaver-community
```

**Windows:**
Download van https://dbeaver.io/download/

**Linux (Ubuntu):**
```bash
sudo snap install dbeaver-ce
```

### Verbinden met de database

1. Open DBeaver
2. Klik op het stekker-icoon (linksboven) of `Database` → `New Database Connection`
3. Selecteer **MariaDB** en klik Next
4. Vul de verbindingsgegevens in:

| Veld | Waarde |
|------|--------|
| Host | `127.0.0.1` |
| Port | `3306` |
| Database | `studymemora` |
| Username | `studymemora` |
| Password | `studymemora123` |

5. Klik **Test Connection** om te controleren
6. Klik **Finish**

---

## Database Schema

De database bevat de volgende tabellen:

| Tabel | Beschrijving |
|-------|--------------|
| `users` | Gebruikers (studenten & admins) |
| `schools` | Scholen |
| `flashcard_sets` | Flashcard sets met filters (richting, vak, jaar) |
| `flashcards` | Individuele flashcards (vraag/antwoord) |
| `set_likes` | Likes op sets (user ↔ set) |
| `reports` | Rapporteringen op sets |
| `favorite_searches` | Opgeslagen zoekopdrachten |

---

## Troubleshooting

### "Access denied for user"
- Controleer of de gebruiker correct is aangemaakt (stap 2)
- Gebruik `127.0.0.1` in plaats van `localhost` in je `.env`

### "Connection refused"
- Controleer of MariaDB draait:
  - Mac: `brew services list`
  - Windows: Services app → MariaDB
  - Linux: `sudo systemctl status mariadb`

### Database resetten
```bash
npm run db:seed
```
Dit maakt alle tabellen opnieuw aan en vult ze met testdata.

