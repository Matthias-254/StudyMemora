// routes/savedSearches.js
import express from 'express';
import db from '../config/db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// =============================================
// GET /api/saved-searches
// Haal alle opgeslagen zoekopdrachten op voor de ingelogde user
// =============================================
router.get('/', auth, async (req, res) => {
    const userId = req.user.id;

    try {
        const [rows] = await db.query(
            `SELECT 
                fs.id,
                fs.name,
                fs.has_school,
                fs.school_id,
                s.name AS school_name,
                fs.study_year,
                fs.programme_name,
                fs.course_name,
                fs.title_query,
                fs.created_at
            FROM favorite_searches fs
            LEFT JOIN schools s ON fs.school_id = s.id
            WHERE fs.user_id = ?
            ORDER BY fs.created_at DESC`,
            [userId]
        );

        res.json(rows);
    } catch (error) {
        console.error('Get saved searches error:', error);
        res.status(500).json({ error: 'Kon opgeslagen zoekopdrachten niet ophalen.' });
    }
});

// =============================================
// POST /api/saved-searches
// Maak een nieuwe opgeslagen zoekopdracht aan
// =============================================
router.post('/', auth, async (req, res) => {
    const userId = req.user.id;
    const { name, school_id, study_year, programme_name, course_name, title_query } = req.body;

    // Validatie
    if (!name || !name.trim()) {
        return res.status(400).json({ error: 'Naam is verplicht.' });
    }

    try {
        const hasSchool = !!school_id;

        const [result] = await db.query(
            `INSERT INTO favorite_searches 
            (user_id, name, has_school, school_id, study_year, programme_name, course_name, title_query)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                name.trim(),
                hasSchool,
                school_id || null,
                study_year || null,
                programme_name?.trim() || null,
                course_name?.trim() || null,
                title_query?.trim() || null
            ]
        );

        res.status(201).json({
            id: result.insertId,
            name: name.trim(),
            message: 'Zoekopdracht opgeslagen!'
        });
    } catch (error) {
        console.error('Save search error:', error);
        res.status(500).json({ error: 'Kon zoekopdracht niet opslaan.' });
    }
});

// =============================================
// DELETE /api/saved-searches/:id
// Verwijder een opgeslagen zoekopdracht
// =============================================
router.delete('/:id', auth, async (req, res) => {
    const userId = req.user.id;
    const searchId = Number(req.params.id);

    if (!searchId) {
        return res.status(400).json({ error: 'Ongeldig ID.' });
    }

    try {
        // Check of de zoekopdracht van deze user is
        const [existing] = await db.query(
            'SELECT id FROM favorite_searches WHERE id = ? AND user_id = ?',
            [searchId, userId]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Zoekopdracht niet gevonden.' });
        }

        await db.query('DELETE FROM favorite_searches WHERE id = ?', [searchId]);

        res.json({ message: 'Zoekopdracht verwijderd.' });
    } catch (error) {
        console.error('Delete saved search error:', error);
        res.status(500).json({ error: 'Kon zoekopdracht niet verwijderen.' });
    }
});

export default router;

