import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'docextract-jwt-secret-ultra-securise-2026';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  // Accept token from Bearer header OR ?token= query param (needed for img/video/audio src)
  const token = header?.startsWith('Bearer ')
    ? header.slice(7)
    : req.query?.token;

  if (!token) {
    return res.status(401).json({ error: 'Non authentifié — token manquant' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}
