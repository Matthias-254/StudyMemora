// Express framework
import express from 'express';

// Database connectie
import db from '../config/db.js';

// Middleware om gebruiker te authenticeren
import auth from '../middleware/auth.js';

// Nieuwe Express router
const router = express.Router();

// Haalt alle opgeslagen zoekopdrachten op van de ingelogde gebruiker
router.get('/', auth, async (req, res) => {

    // Gebruiker-ID uit JWT
    const userId = req.user.id;

    try {
        // Haalt opgeslagen zoekopdrachten op uit de database
        const [rows] = await db.query(
            `SELECT 
                fs.id,                    // Zoekopdracht-ID
                fs.name,                  // Naam van zoekopdracht
                fs.has_school,            // Of school gebruikt wordt
                fs.school_id,             // School-ID
                s.name AS school_name,    // Naam van school
                fs.study_year,            // Studiejaar
                fs.programme_name,        // Opleiding
                fs.course_name,           // Vak
                fs.title_query,           // Titelzoekterm
                fs.created_at             // Aanmaakdatum
            FROM favorite_searches fs
            LEFT JOIN schools s ON fs.school_id = s.id
            WHERE fs.user_id = ?          // Alleen van deze gebruiker
            ORDER BY fs.created_at DESC`, // Nieuwste eerst
            [userId]
        );

        // Stuurt zoekopdrachten terug
        res.json(rows);

    } catch (error) {
        // Logt fout
        console.error('Get saved searches error:', error);

        // Stuurt foutmelding
        res.status(500).json({
            error: 'Kon opgeslagen zoekopdrachten niet ophalen.'
        });
    }
});

// Maakt een nieuwe opgeslagen zoekopdracht aan
router.post('/', auth, async (req, res) => {

    // Gebruiker-ID uit JWT
    const userId = req.user.id;

    // Haalt data uit request body
    const {
        name,
        school_id,
        study_year,
        programme_name,
        course_name,
        title_query
    } = req.body;

    // Controleert of naam bestaat
    if (!name || !name.trim()) {
        return res.status(400).json({
            error: 'Naam is verplicht.'
        });
    }

    try {
        // Zet om naar true/false of er een school is
        const hasSchool = !!school_id;

        // Slaat zoekopdracht op in database
        const [result] = await db.query(
            `INSERT INTO favorite_searches 
            (user_id, name, has_school, school_id, study_year, programme_name, course_name, title_query)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,                          // Gebruiker
                name.trim(),                     // Naam
                hasSchool,                       // School aanwezig
                school_id || null,               // School-ID
                study_year || null,              // Studiejaar
                programme_name?.trim() || null,  // Opleiding
                course_name?.trim() || null,     // Vak
                title_query?.trim() || null      // Titelzoekterm
            ]
        );

        // Bevestiging terugsturen
        res.status(201).json({
            id: result.insertId,                 // ID van nieuwe zoekopdracht
            name: name.trim(),
            message: 'Zoekopdracht opgeslagen!'
        });

    } catch (error) {
        // Logt fout
        console.error('Save search error:', error);

        // Stuurt foutmelding
        res.status(500).json({
            error: 'Kon zoekopdracht niet opslaan.'
        });
    }
});

// Verwijdert een opgeslagen zoekopdracht
router.delete('/:id', auth, async (req, res) => {

    // Gebruiker-ID uit JWT
    const userId = req.user.id;

    // ID uit URL omzetten naar number
    const searchId = Number(req.params.id);

    // Controleert of ID geldig is
    if (!searchId) {
        return res.status(400).json({
            error: 'Ongeldig ID.'
        });
    }

    try {
        // Controleert of zoekopdracht van deze gebruiker is
        const [existing] = await db.query(
            'SELECT id FROM favorite_searches WHERE id = ? AND user_id = ?',
            [searchId, userId]
        );

        // Geen zoekopdracht gevonden
        if (existing.length === 0) {
            return res.status(404).json({
                error: 'Zoekopdracht niet gevonden.'
            });
        }

        // Verwijdert zoekopdracht uit database
        await db.query(
            'DELETE FROM favorite_searches WHERE id = ?',
            [searchId]
        );

        // Bevestiging terugsturen
        res.json({
            message: 'Zoekopdracht verwijderd.'
        });

    } catch (error) {
        // Logt fout
        console.error('Delete saved search error:', error);

        // Stuurt foutmelding
        res.status(500).json({
            error: 'Kon zoekopdracht niet verwijderen.'
        });
    }
});

// Router exporteren
export default router;
