import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  getChatById,
  getChatMembers,
  isChatMember,
  getUserByUsername,
  addChatMember,
  removeChatMember,
  toPublicUser,
} from '../db';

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

router.post('/:id/members', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.id);
  const { username } = req.body;

  const chat = getChatById(chatId);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  if (chat.type === 'private' || chat.type === 'saved') {
    return res.status(400).json({ error: 'Members can only be added to groups/channels' });
  }
  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }
  if (!username) return res.status(400).json({ error: 'Username is required' });

  const target = getUserByUsername(username);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const added = addChatMember(chatId, target.id);
  if (!added) return res.status(409).json({ error: 'User is already a member' });

  const members = getChatMembers(chatId);
  req.app.get('io').to(`chat:${chatId}`).emit('chat:members', { chatId, members: members.map(toPublicUser) });
  res.json({ members: members.map(toPublicUser) });
});

router.delete('/:id/members/:userId', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.id);
  const targetId = parseInt(req.params.userId);

  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }
  if (targetId === userId) return res.status(400).json({ error: 'Cannot remove yourself' });

  removeChatMember(chatId, targetId);
  const members = getChatMembers(chatId);
  req.app.get('io').to(`chat:${chatId}`).emit('chat:members', { chatId, members: members.map(toPublicUser) });
  res.json({ members: members.map(toPublicUser) });
});

export default router;
