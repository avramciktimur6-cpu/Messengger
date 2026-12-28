import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import authRoutes from './routes/auth';
import chatRoutes from './routes/chats';
import messageRoutes from './routes/messages';
import memberRoutes from './routes/members';
import userRoutes from './routes/users';
import starsRoutes from './routes/stars';
import storyRoutes from './routes/stories';
import searchRoutes from './routes/search';
import botRoutes from './routes/bot';
import { isChatMember, getUserChatIds, ensureBot, ensureSupport, ensureOwner } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const PORT = process.env.PORT || 3001;

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET environment variable is required in production');
  process.exit(1);
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  },
});

app.set('io', io);

app.use(cors({ origin: process.env.CLIENT_URL || true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/chats', messageRoutes);
app.use('/api/chats', memberRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stars', starsRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/bot', botRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('No token'));
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    socket.data.userId = decoded.userId;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.data.userId as number;
  console.log(`User ${userId} connected`);

  socket.join(`user:${userId}`);

  const chatIds = getUserChatIds(userId);
  for (const chatId of chatIds) {
    socket.join(`chat:${chatId}`);
  }

  socket.on('chat:join', (chatId: number) => {
    if (isChatMember(chatId, userId)) {
      socket.join(`chat:${chatId}`);
      console.log(`User ${userId} joined chat ${chatId}`);
    }
  });

  socket.on('call:request', ({ toUserId, chatId }: { toUserId: number; chatId: number }) => {
    io.to(`user:${toUserId}`).emit('call:incoming', { fromUserId: userId, chatId });
  });

  socket.on('call:accept', ({ toUserId, chatId }: { toUserId: number; chatId: number }) => {
    io.to(`user:${toUserId}`).emit('call:accepted', { fromUserId: userId, chatId });
  });

  socket.on('call:reject', ({ toUserId, chatId }: { toUserId: number; chatId: number }) => {
    io.to(`user:${toUserId}`).emit('call:rejected', { fromUserId: userId, chatId });
  });

  socket.on('call:signal', ({ toUserId, chatId, signal }: any) => {
    io.to(`user:${toUserId}`).emit('call:signal', { fromUserId: userId, chatId, signal });
  });

  socket.on('call:end', ({ toUserId, chatId }: { toUserId: number; chatId: number }) => {
    io.to(`user:${toUserId}`).emit('call:ended', { fromUserId: userId, chatId });
  });

  socket.on('disconnect', () => {
    console.log(`User ${userId} disconnected`);
  });
});

ensureBot();
ensureSupport();
ensureOwner();

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
