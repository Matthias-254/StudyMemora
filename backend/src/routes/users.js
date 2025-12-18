import express from 'express';
import db from '../config/db.js';
import auth from '../middleware/auth.js';

console.log('✅ users router geladen');

const router = express.Router();

/**
 * GET /api/users
 * Haalt alle gebruikers op (admin dashboard)
 */
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        id,
        name,
        email,
        role,
        is_blocked,
        created_at
      FROM users
      ORDER BY created_at DESC
    `);

    // frontend-vriendelijke data
    const users = rows.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.is_blocked ? 'Geblokkeerd' : 'Actief',
      createdAt: user.created_at
    }));

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Kon gebruikers niet ophalen.' });
  }
});

/**
 * PATCH /api/users/:id/status
 * Blokkeer / deblokkeer gebruiker
 */
router.patch('/:id/status', auth, async (req, res) => {
  const userId = req.params.id;

  try {
    const [rows] = await db.query(
      'SELECT is_blocked FROM users WHERE id = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Gebruiker niet gevonden.' });
    }

    const newValue = rows[0].is_blocked ? 0 : 1;

    await db.query(
      'UPDATE users SET is_blocked = ? WHERE id = ?',
      [newValue, userId]
    );

    res.json({
      id: userId,
      status: newValue ? 'Geblokkeerd' : 'Actief'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Kon status niet wijzigen.' });
  }
});

export default router;
