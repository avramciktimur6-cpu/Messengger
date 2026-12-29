import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  getUserById,
  toPublicUser,
  buyStars,
  sendStars,
  purchasePremium,
  sendGifts,
  sellGift,
  upgradeGift,
  GIFT_CATALOG,
  getUserTransactions,
} from '../db';
import { serializeMessage } from './messages';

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

router.get('/balance', auth, (req: Request, res: Response) => {
  const user = getUserById((req as any).userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ starsBalance: user.stars_balance, user: toPublicUser(user) });
});

router.get('/transactions', auth, (req: Request, res: Response) => {
  const transactions = getUserTransactions((req as any).userId);
  res.json(transactions);
});

router.get('/gifts', auth, (req: Request, res: Response) => {
  res.json(GIFT_CATALOG);
});

router.post('/buy', auth, (req: Request, res: Response) => {
  const { amount } = req.body;
  if (!amount || amount <= 0 || amount > 1000000) {
    return res.status(400).json({ error: 'Invalid amount (1-1000000)' });
  }
  try {
    const { user, transaction } = buyStars((req as any).userId, amount);
    res.json({ user: toPublicUser(user), transaction });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/send', auth, (req: Request, res: Response) => {
  const { toUserId, amount } = req.body;
  if (!toUserId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid recipient or amount' });
  }
  try {
    const { fromUser, toUser, transaction } = sendStars(
      (req as any).userId,
      toUserId,
      amount
    );
    res.json({
      fromUser: toPublicUser(fromUser),
      toUser: toPublicUser(toUser),
      transaction,
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/premium', auth, (req: Request, res: Response) => {
  const cost = 500;
  try {
    const { user, transaction } = purchasePremium((req as any).userId, cost);
    res.json({ user: toPublicUser(user), transaction });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/gift', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { toUserId, items } = req.body;
  if (!toUserId || !Array.isArray(items)) {
    return res.status(400).json({ error: 'Invalid gift data' });
  }
  try {
    const { fromUser, toUser, chat, messages, total } = sendGifts(
      userId,
      Number(toUserId),
      items
    );
    const io = req.app.get('io');
    for (const msg of messages) {
      io.to(`user:${fromUser.id}`).to(`user:${toUser.id}`).emit('message:new', serializeMessage(msg));
    }
    io.to(`user:${fromUser.id}`).to(`user:${toUser.id}`).emit('chat:updated', { chatId: chat.id });
    res.json({
      fromUser: toPublicUser(fromUser),
      toUser: toPublicUser(toUser),
      chatId: chat.id,
      total,
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/sell-gift', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const giftRecordId = Number(req.body.giftId);
  if (!giftRecordId) return res.status(400).json({ error: 'giftId is required' });
  try {
    const { user, transaction, soldName, soldPrice } = sellGift(userId, giftRecordId);
    res.json({ user: toPublicUser(user), transaction, soldName, soldPrice });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/upgrade-gift', auth, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const giftRecordId = Number(req.body.giftId);
  if (!giftRecordId) return res.status(400).json({ error: 'giftId is required' });
  try {
    const { gift, success, newPrice, chance, giftName } = upgradeGift(userId, giftRecordId);
    res.json({ success, newPrice, chance, giftName, giftId: gift.id, upgraded: gift.upgraded });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

export default router;
