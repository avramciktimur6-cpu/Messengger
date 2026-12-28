import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  getUserChats,
  getChatById,
  getChatMembers,
  isChatMember,
  createChat,
  toPublicUser,
  getLastMessage,
  getUserById,
  findOrCreatePrivateChat,
  ensureSupportChat,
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

router.get('/', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  ensureSupportChat(userId);
  const chats = getUserChats(userId);

  const result = chats.map((chat) => {
    const members = getChatMembers(chat.id);
    const lastMsg = getLastMessage(chat.id);
    let lastMessage = null;
    if (lastMsg) {
      const sender = getUserById(lastMsg.sender_id);
      lastMessage = {
        ...lastMsg,
        sender: sender ? toPublicUser(sender) : null,
      };
    }
    return {
      id: chat.id,
      type: chat.type,
      name: chat.name,
      avatar: chat.avatar,
      createdBy: chat.created_by,
      createdAt: chat.created_at,
      memberCount: members.length,
      members: members.map(toPublicUser),
      lastMessage,
    };
  });

  res.json(result);
});

router.post('/', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { type, name, memberIds } = req.body;

  if (!type || !['private', 'group', 'channel'].includes(type)) {
    return res.status(400).json({ error: 'Invalid chat type' });
  }
  if (type === 'private' && (!memberIds || memberIds.length !== 1)) {
    return res.status(400).json({ error: 'Private chat needs exactly one other member' });
  }
  if ((type === 'group' || type === 'channel') && !name) {
    return res.status(400).json({ error: 'Group/channel needs a name' });
  }

  const allMemberIds = [userId, ...(memberIds || [])];
  const chat = createChat(type, name || null, userId, allMemberIds);
  const members = getChatMembers(chat.id);

  res.status(201).json({
    id: chat.id,
    type: chat.type,
    name: chat.name,
    avatar: chat.avatar,
    createdBy: chat.created_by,
    createdAt: chat.created_at,
    memberCount: members.length,
    members: members.map(toPublicUser),
  });
});

router.post('/private', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const otherId = Number(req.body.userId);
  if (!otherId) return res.status(400).json({ error: 'userId is required' });
  const target = getUserById(otherId);
  if (!target) return res.status(404).json({ error: 'User not found' });
  const chat = findOrCreatePrivateChat(userId, otherId);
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

router.get('/:id', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.id);

  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }

  const chat = getChatById(chatId);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });

  const members = getChatMembers(chatId);
  res.json({
    id: chat.id,
    type: chat.type,
    name: chat.name,
    avatar: chat.avatar,
    createdBy: chat.created_by,
    createdAt: chat.created_at,
    memberCount: members.length,
    members: members.map(toPublicUser),
  });
});

export default router;
