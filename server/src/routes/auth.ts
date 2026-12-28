import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  createUser,
  getUserByUsername,
  getUserByEmail,
  getUserByLogin,
  verifyPassword,
  toPublicUser,
  createChat,
  ensureSupport,
  ensureOwner,
} from '../db';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORBIDDEN_NAME_RE = /[*\[{\(\/]/;
const FORBIDDEN_MSG = 'Запрещены символы: * [ { ( /';

router.post('/register', (req: Request, res: Response) => {
  const { username, password, displayName, email } = req.body;

  if (!username || !password || !displayName) {
    return res.status(400).json({ error: 'Username, password and displayName are required' });
  }
  if (FORBIDDEN_NAME_RE.test(username)) {
    return res.status(400).json({ error: `Username: ${FORBIDDEN_MSG}` });
  }
  const cleanDisplayName = String(displayName).replace(/^\[OWNER\]\s*/, '');
  if (FORBIDDEN_NAME_RE.test(cleanDisplayName)) {
    return res.status(400).json({ error: `Display name: ${FORBIDDEN_MSG}` });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  if (getUserByUsername(username)) {
    return res.status(409).json({ error: 'Username already taken' });
  }

  let normalizedEmail: string | null = null;
  if (email) {
    normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_RE.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    if (getUserByEmail(normalizedEmail)) {
      return res.status(409).json({ error: 'Email already registered' });
    }
  }

  const user = createUser(username, password, cleanDisplayName, normalizedEmail);
  ensureOwner();
  createChat('saved', null, user.id, [user.id]);
  const support = ensureSupport();
  createChat('private', null, user.id, [user.id, support.id]);
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

  res.status(201).json({ token, user: toPublicUser(user) });
});

router.post('/login', (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = getUserByLogin(username);
  if (!user || !verifyPassword(user, password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: toPublicUser(user) });
});

export default router;
