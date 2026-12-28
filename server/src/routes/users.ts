import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { searchUsers, toPublicUser, getUserById, updateUserProfile, getUserGifts } from '../db';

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

router.get('/me', auth, (req: Request, res: Response) => {
  const user = getUserById((req as any).userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(toPublicUser(user));
});

router.patch('/me', auth, (req: Request, res: Response) => {
  const { displayName, bio, avatar, birthDate } = req.body;
  const user = updateUserProfile((req as any).userId, { displayName, bio, avatar, birthDate });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(toPublicUser(user));
});

router.get('/:id', auth, (req: Request, res: Response) => {
  const user = getUserById(parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(toPublicUser(user));
});

router.get('/:id/gifts', auth, (req: Request, res: Response) => {
  const user = getUserById(parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  const gifts = getUserGifts(user.id).map((g) => {
    const from = getUserById(g.fromUserId);
    return {
      id: g.id,
      fromUser: from ? toPublicUser(from) : null,
      giftId: g.giftId,
      giftName: g.giftName,
      giftImage: g.giftImage,
      createdAt: g.createdAt,
    };
  });
  res.json(gifts);
});

export default router;
