import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';

const router = express.Router();

// ===========================================
// POST /api/auth/register
// ===========================================
router.post('/register', async (req, res) => {
    try {
        const { firstName, lastName, email, username, school, opleiding, password } = req.body;

        // Validatie
        if (!firstName || !lastName || !email || !username || !password) {
            return res.status(400).json({ error: 'Vul alle verplichte velden in.' });
        }

        // Check of email al bestaat
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({ error: 'Dit e-mailadres is al in gebruik.' });
        }

        // Hash wachtwoord
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Zoek of maak school
        let schoolId = null;
        if (school && school.trim()) {
            const [existingSchools] = await db.query(
                'SELECT id FROM schools WHERE name = ?',
                [school.trim()]
            );

            if (existingSchools.length > 0) {
                schoolId = existingSchools[0].id;
            } else {
                const [result] = await db.query(
                    'INSERT INTO schools (name) VALUES (?)',
                    [school.trim()]
                );
                schoolId = result.insertId;
            }
        }

        // Maak gebruiker aan
        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        const [result] = await db.query(
            `INSERT INTO users (name, email, password_hash, role, school_id, study_program) 
             VALUES (?, ?, ?, 'student', ?, ?)`,
            [fullName, email.trim(), passwordHash, schoolId, opleiding?.trim() || null]
        );

        // Genereer JWT token
        const token = jwt.sign(
            { userId: result.insertId, email: email.trim(), role: 'student' },
            process.env.JWT_SECRET || 'fallback_secret_change_me',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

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
// POST /api/auth/login
// ===========================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validatie
        if (!email || !password) {
            return res.status(400).json({ error: 'Vul e-mail en wachtwoord in.' });
        }

        // Zoek gebruiker
        const [users] = await db.query(
            'SELECT id, name, email, password_hash, role, is_blocked FROM users WHERE email = ?',
            [email.trim()]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Ongeldige inloggegevens.' });
        }

        const user = users[0];

        // Check of gebruiker geblokkeerd is
        if (user.is_blocked) {
            return res.status(403).json({ error: 'Dit account is geblokkeerd.' });
        }

        // Vergelijk wachtwoord
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Ongeldige inloggegevens.' });
        }

        // Update last_login_at
        await db.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);

        // Genereer JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'fallback_secret_change_me',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            message: 'Succesvol ingelogd!',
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

export default router;

