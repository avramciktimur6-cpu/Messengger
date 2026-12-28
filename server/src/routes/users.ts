import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { searchUsers, toPublicUser } from '../db';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const auth = (req: Request, res: Response, next: Function) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    (req as any).userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.get('/search', auth, (req: Request, res: Response) => {
  const query = ((req.query.username as string) || '').trim();
  if (!query) return res.json([]);

  const users = searchUsers(query, (req as any).userId);
  res.json(users.map(toPublicUser));
});

export default router;
