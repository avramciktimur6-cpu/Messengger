import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  getChatMessages,
  createMessage,
  isChatMember,
  getUserById,
  toPublicUser,
  toggleReaction,
  getMessageReactions,
  getChatMembers,
  handleBotCommand,
  handleSupportCommand,
  getChatById,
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

export const serializeMessage = (msg: any) => {
  const sender = getUserById(msg.sender_id);
  return {
    id: msg.id,
    chatId: msg.chat_id,
    senderId: msg.sender_id,
    sender: sender ? toPublicUser(sender) : null,
    content: msg.content,
    type: msg.type || 'text',
    duration: msg.duration ?? null,
    reactions: getMessageReactions(msg.id),
    createdAt: msg.created_at,
  };
};

router.get('/:chatId/messages', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.chatId);

  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }

  const messages = getChatMessages(chatId).reverse();
  res.json(messages.map(serializeMessage));
});

router.post('/:chatId/messages', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.chatId);
  const { content, type, duration } = req.body;

  if (!content && type !== 'voice') {
    return res.status(400).json({ error: 'Message content is required' });
  }
  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }

  const chat = getChatById(chatId);
  if (chat?.type === 'private') {
    const other = getChatMembers(chatId).find((m) => m.id !== userId);
    if (other) {
      if (other.blacklist.includes(userId)) {
        return res.status(403).json({ error: 'Вы добавлены в чёрный список этого пользователя' });
      }
      if (other.who_can_message === 'nobody') {
        return res.status(403).json({ error: 'Этот пользователь ограничил получение сообщений' });
      }
    }
  }

  const msgType = ['text', 'voice', 'sticker', 'gift'].includes(type) ? type : 'text';
  const message = createMessage(chatId, userId, content || '', msgType, duration ?? null);

  const result = serializeMessage(message);
  req.app.get('io').to(`chat:${chatId}`).emit('message:new', result);

  const bot = getChatMembers(chatId).find((m) => m.is_bot);
  if (msgType === 'text' && bot) {
    const text = content.trim();
    if (bot.is_support) {
      const reply = text.startsWith('/')
        ? handleSupportCommand(bot, userId, chatId, text)
        : createMessage(
            chatId,
            bot.id,
            'Ваше обращение зарегистрировано. Оператор ответит в ближайшее время.\nДля справки введите /help',
            'text'
          );
      req.app.get('io').to(`chat:${chatId}`).emit('message:new', serializeMessage(reply));
    } else if (text.startsWith('/')) {
      const reply = handleBotCommand(bot, userId, chatId, text);
      req.app.get('io').to(`chat:${chatId}`).emit('message:new', serializeMessage(reply));
    }
  }

  res.status(201).json(result);
});

router.post('/:chatId/messages/:messageId/reactions', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const chatId = parseInt(req.params.chatId);
  const messageId = parseInt(req.params.messageId);
  const { emoji } = req.body;

  if (!emoji) return res.status(400).json({ error: 'Emoji is required' });
  if (!isChatMember(chatId, userId)) {
    return res.status(403).json({ error: 'Not a chat member' });
  }

  const reactions = toggleReaction(messageId, userId, emoji);
  req.app.get('io').to(`chat:${chatId}`).emit('message:reactions', { messageId, reactions });
  res.json(reactions);
});

export default router;
