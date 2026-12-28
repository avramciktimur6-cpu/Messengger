import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  getChatMessages,
  createMessage,
  isChatMember,
  getUserById,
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

router.get('/:chatId/messages', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.chatId);

  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }

  const messages = getChatMessages(chatId).reverse();
  const result = messages.map((msg) => {
    const sender = getUserById(msg.sender_id);
    return {
      id: msg.id,
      chatId: msg.chat_id,
      senderId: msg.sender_id,
      sender: sender ? toPublicUser(sender) : null,
      content: msg.content,
      createdAt: msg.created_at,
    };
  });

  res.json(result);
});

router.post('/:chatId/messages', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.chatId);
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Message content is required' });
  }
  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }

  const message = createMessage(chatId, userId, content.trim());
  const sender = getUserById(userId);

  const result = {
    id: message.id,
    chatId: message.chat_id,
    senderId: message.sender_id,
    sender: sender ? toPublicUser(sender) : null,
    content: message.content,
    createdAt: message.created_at,
  };

  req.app.get('io').to(`chat:${chatId}`).emit('message:new', result);

  res.status(201).json(result);
});

export default router;
