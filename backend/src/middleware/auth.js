// backend/src/middleware/auth.js
import jwt from 'jsonwebtoken';

export default function auth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Geen toegang. Log eerst in.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'fallback_secret_change_me'
        );
        req.user = {
            id: decoded.userId,
            email: decoded.email,
            role: decoded.role
        };
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Ongeldige of verlopen token.' });
    }
}

// Middleware voor optionele authenticatie (voor publieke routes)
export function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // Geen token = niet ingelogd, maar wel doorgaan
        req.user = null;
        return next();
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'fallback_secret_change_me'
        );
        req.user = {
            id: decoded.userId,
            email: decoded.email,
            role: decoded.role
        };
    } catch (error) {
        // Ongeldige token = niet ingelogd, maar wel doorgaan
        req.user = null;
    }
    next();
}

// Middleware voor admin-only routes
export function adminOnly(req, res, next) {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ error: 'Alleen admins hebben toegang.' });
    }
    next();
}
