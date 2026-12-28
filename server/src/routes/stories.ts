import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { createStory, getActiveStories, getUserStories, getUserById, toPublicUser } from '../db';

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

const serializeStory = (s: any) => {
  const author = getUserById(s.user_id);
  return {
    id: s.id,
    userId: s.user_id,
    author: author ? toPublicUser(author) : null,
    content: s.content,
    mediaType: s.media_type,
    createdAt: s.created_at,
    expiresAt: s.expires_at,
  };
};

router.get('/', auth, (req: Request, res: Response) => {
  const stories = getActiveStories();
  res.json(stories.map(serializeStory));
});

router.get('/mine', auth, (req: Request, res: Response) => {
  const stories = getUserStories((req as any).userId);
  res.json(stories.map(serializeStory));
});

router.post('/', auth, (req: Request, res: Response) => {
  const { content, mediaType } = req.body;
  if (!content) return res.status(400).json({ error: 'Content is required' });
  const type = mediaType === 'image' ? 'image' : 'text';
  const story = createStory((req as any).userId, content, type);
  req.app.get('io').emit('story:new', serializeStory(story));
  res.status(201).json(serializeStory(story));
});

export default router;
