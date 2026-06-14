import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

function tokenFor(user) {
  return jwt.sign(
    { id: user._id.toString(), name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Nom, email et mot de passe sont obligatoires' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
  if (await User.exists({ email }))
    return res.status(409).json({ error: 'Cet email est déjà utilisé' });

  const password_hash = await bcrypt.hash(password, 10);
  const user = await new User({ name, email, password_hash }).save();

  res.status(201).json({
    token: tokenFor(user),
    user: { id: user._id, name: user.name, email: user.email }
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email et mot de passe requis' });

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

  res.json({
    token: tokenFor(user),
    user: { id: user._id, name: user.name, email: user.email, avatar_data: user.avatar_data }
  });
}

export async function getMe(req, res) {
  const user = await User.findById(req.user.id).select('-password_hash');
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
  res.json({ id: user._id, name: user.name, email: user.email, avatar_data: user.avatar_data, created_at: user.created_at });
}

export async function updateAvatar(req, res) {
  await User.findByIdAndUpdate(req.user.id, { avatar_data: req.body.avatar_data || null });
  res.json({ success: true });
}
