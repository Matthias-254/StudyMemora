import express from 'express';          // Express = router voor HTTP endpoints
import bcrypt from 'bcrypt';            // Bcrypt = veilig wachtwoorden hashen
import jwt from 'jsonwebtoken';         // JWT = token maken voor login sessies
import db from '../config/db.js';       // Database connectie

const router = express.Router();        // Router object voor onze API endpoints

// ===========================================
// Stap 3 — Middleware toevoegen
// ===========================================

export const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token" });

    const token = authHeader.split(" ")[1];

    jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_change_me', (err, decoded) => {
        if (err) return res.status(403).json({ error: "Invalid token" });

        // Normaliseer: userId of id → altijd id
        req.user = {
            id: decoded.userId || decoded.id,
            email: decoded.email,
            role: decoded.role
        };
        next();
    });
};

export const requireAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admins only" });
    }
    next();
};

// ===========================================
// POST /api/auth/register   (registreren)
// ===========================================
router.post('/register', async (req, res) => {
    try {
        // Haalt data uit verzoek (van het formulier)
        const { firstName, lastName, email, username, school, opleiding, password } = req.body;

        // Checkt of verplichte velden ingevuld zijn
        if (!firstName || !lastName || !email || !username || !password) {
            return res.status(400).json({ error: 'Vul alle verplichte velden in.' });
        }

        // Checkt of dit emailadres al bestaat
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({ error: 'Dit e-mailadres is al in gebruik.' });
        }

        // Wachtwoord veilig hashen met bcrypt
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Als school ingevuld is → checkt of die al bestaat, anders maakt hij die aan
        let schoolId = null;
        if (school && school.trim()) {
            const [existingSchools] = await db.query(
                'SELECT id FROM schools WHERE name = ?',
                [school.trim()]
            );

            if (existingSchools.length > 0) {
                schoolId = existingSchools[0].id; // Bestond al
            } else {
                const [result] = await db.query(
                    'INSERT INTO schools (name) VALUES (?)',
                    [school.trim()]
                );
                schoolId = result.insertId; // Nieuw aangemaakt
            }
        }

        // Volledige naam samenstellen
        const fullName = `${firstName.trim()} ${lastName.trim()}`;

        // Nieuwe gebruiker opslaan in database
        const [result] = await db.query(
            `INSERT INTO users (name, email, password_hash, role, school_id, study_program) 
             VALUES (?, ?, ?, 'student', ?, ?)`,
            [fullName, email.trim(), passwordHash, schoolId, opleiding?.trim() || null]
        );

        // Token maken zodat gebruiker direct ingelogd is
        const token = jwt.sign(
            { userId: result.insertId, email: email.trim(), role: 'student' },
            process.env.JWT_SECRET || 'fallback_secret_change_me', // fallback als .env ontbreekt
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }       // Token blijft 7 dagen geldig
        );

        // Response naar frontend
        res.status(201).json({
            message: 'Account succesvol aangemaakt!',
            token,
            user: {
                id: result.insertId,
                name: fullName,
                email: email.trim(),
                role: 'student'
            }
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Er is iets misgegaan. Probeer opnieuw.' });
    }
});

// ===========================================
// POST /api/auth/login   (inloggen)
// ===========================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body; // Haalt login gegevens op

        // Checkt of velden ingevuld zijn
        if (!email || !password) {
            return res.status(400).json({ error: 'Vul e-mail en wachtwoord in.' });
        }

        // Zoekt gebruiker met dat emailadres
        const [users] = await db.query(
            'SELECT id, name, email, password_hash, role, is_blocked FROM users WHERE email = ?',
            [email.trim()]
        );

        // Bestaat gebruiker niet → fout
        if (users.length === 0) {
            return res.status(401).json({ error: 'Ongeldige inloggegevens.' });
        }

        const user = users[0];

        // Check of account geblokkeerd is
        if (user.is_blocked) {
            return res.status(403).json({ error: 'Dit account is geblokkeerd.' });
        }

        // Vergelijkt ingevoerd wachtwoord met hashed wachtwoord
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Ongeldige inloggegevens.' });
        }

        // Slaat tijdstip van laatste login op (handig voor admin)
        await db.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);

        // Maakt toegangstoken
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role,
            },
            process.env.JWT_SECRET || 'fallback_secret_change_me',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        // Stuurt token naar frontend zodat die weet dat je ingelogd bent
        return res.json({
  token,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  }
});

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Er is iets misgegaan. Probeer opnieuw.' });
    }
});

export default router; // Exporteert router zodat server.js dit kan gebruiken
