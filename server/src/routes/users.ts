import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  searchUsers,
  toPublicUser,
  getUserById,
  getUserByEmail,
  updateUserProfile,
  updatePrivacy,
  addToBlacklist,
  removeFromBlacklist,
  getUserGifts,
  GIFT_CATALOG,
  DbUser,
} from '../db';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORBIDDEN_NAME_RE = /[*\[{\(\/]/;
const FORBIDDEN_MSG = 'Запрещены символы: * [ { ( /';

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

const serializeMe = (user: DbUser) => ({
  ...toPublicUser(user),
  email: user.email,
  privacy: {
    whoCanMessage: user.who_can_message,
    showLastSeen: user.show_last_seen,
  },
  blacklist: user.blacklist
    .map((id) => getUserById(id))
    .filter((u): u is DbUser => !!u)
    .map(toPublicUser),
});

router.get('/search', auth, (req: Request, res: Response) => {
  const query = ((req.query.username as string) || '').trim();
  if (!query) return res.json([]);

  const users = searchUsers(query, (req as any).userId);
  res.json(users.map(toPublicUser));
});

router.get('/me', auth, (req: Request, res: Response) => {
  const user = getUserById((req as any).userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(serializeMe(user));
});

router.patch('/me', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { displayName, bio, avatar, birthDate, email } = req.body;

  let cleanDisplayName = displayName;
  if (typeof cleanDisplayName === 'string') {
    cleanDisplayName = cleanDisplayName.replace(/^\[OWNER\]\s*/, '');
    if (FORBIDDEN_NAME_RE.test(cleanDisplayName)) {
      return res.status(400).json({ error: `Display name: ${FORBIDDEN_MSG}` });
    }
  }

  let normalizedEmail: string | null | undefined = undefined;
  if (email !== undefined) {
    normalizedEmail = email ? String(email).trim().toLowerCase() : null;
    if (normalizedEmail) {
      if (!EMAIL_RE.test(normalizedEmail)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }
      const existing = getUserByEmail(normalizedEmail);
      if (existing && existing.id !== userId) {
        return res.status(409).json({ error: 'Email already registered' });
      }
    }
  }

  const user = updateUserProfile(userId, { displayName: cleanDisplayName, bio, avatar, birthDate, email: normalizedEmail });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(serializeMe(user));
});

router.patch('/me/privacy', auth, (req: Request, res: Response) => {
  const { whoCanMessage, showLastSeen } = req.body;
  if (whoCanMessage && !['everyone', 'nobody'].includes(whoCanMessage)) {
    return res.status(400).json({ error: 'Invalid whoCanMessage' });
  }
  const user = updatePrivacy((req as any).userId, { whoCanMessage, showLastSeen });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(serializeMe(user));
});

router.post('/me/blacklist', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const targetId = Number(req.body.userId);
  if (!targetId) return res.status(400).json({ error: 'userId is required' });
  const target = getUserById(targetId);
  if (!target) return res.status(404).json({ error: 'User not found' });
  const user = addToBlacklist(userId, targetId);
  if (!user) return res.status(400).json({ error: 'Cannot blacklist yourself' });
  res.json(serializeMe(user));
});

router.delete('/me/blacklist/:userId', auth, (req: Request, res: Response) => {
  const user = removeFromBlacklist((req as any).userId, parseInt(req.params.userId));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(serializeMe(user));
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
    const catalogItem = GIFT_CATALOG.find((c) => c.id === g.giftId);
    const basePrice = g.unitPrice || catalogItem?.price || 0;
    return {
      id: g.id,
      fromUser: from ? toPublicUser(from) : null,
      giftId: g.giftId,
      giftName: g.giftName,
      giftImage: g.giftImage,
      quantity: g.quantity,
      unitPrice: basePrice,
      sellPrice: Math.max(0, basePrice - 5),
      upgraded: g.upgraded,
      createdAt: g.createdAt,
    };
  });
  res.json(gifts);
});

export default router;
