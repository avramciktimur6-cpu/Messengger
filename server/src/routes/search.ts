import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { searchMessages, getUserById, toPublicUser } from '../db';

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

router.get('/', auth, (req: Request, res: Response) => {
  const query = ((req.query.q as string) || '').trim();
  if (query.length < 2) return res.json([]);

  const messages = searchMessages((req as any).userId, query);
  res.json(
    messages.map((m) => {
      const sender = getUserById(m.sender_id);
      return {
        id: m.id,
        chatId: m.chat_id,
        senderId: m.sender_id,
        sender: sender ? toPublicUser(sender) : null,
        content: m.content,
        type: m.type || 'text',
        createdAt: m.created_at,
      };
    })
  );
});

export default router;
