import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { getBotByUsername, findOrCreatePrivateChat, getChatMembers, toPublicUser } from '../db';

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

router.get('/:username', auth, (req: Request, res: Response) => {
  const bot = getBotByUsername(req.params.username);
  if (!bot) return res.status(404).json({ error: 'Bot not found' });
  res.json(toPublicUser(bot));
});

router.post('/:username/chat', auth, (req: Request, res: Response) => {
  const bot = getBotByUsername(req.params.username);
  if (!bot) return res.status(404).json({ error: 'Bot not found' });
  const userId = (req as any).userId;
  const chat = findOrCreatePrivateChat(userId, bot.id);
  const members = getChatMembers(chat.id);
  res.json({
    id: chat.id,
    type: chat.type,
    createdBy: chat.created_by,
    createdAt: chat.created_at,
    members: members.map(toPublicUser),
    memberCount: members.length,
  });
});

export default router;
