// backend/src/middleware/auth.js
export default function auth(req, res, next) {
    // TODO: vervang dit later door echte login / JWT
    req.user = { id: 1 };
    next();
  }
  
