import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_FILE = path.join(__dirname, '../data.json');

interface Database {
  users: DbUser[];
  chats: DbChat[];
  chatMembers: { chatId: number; userId: number; joinedAt: string }[];
  messages: DbMessage[];
  nextUserId: number;
  nextChatId: number;
  nextMessageId: number;
}

export interface DbUser {
  id: number;
  username: string;
  password_hash: string;
  display_name: string;
  avatar: string | null;
  bio: string | null;
  is_premium: boolean;
  created_at: string;
}

export interface DbChat {
  id: number;
  type: 'private' | 'group' | 'channel' | 'saved';
  name: string | null;
  avatar: string | null;
  created_by: number;
  created_at: string;
}

export interface DbMessage {
  id: number;
  chat_id: number;
  sender_id: number;
  content: string;
  created_at: string;
}

function loadDb(): Database {
  if (fs.existsSync(DB_FILE)) {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  }
  return {
    users: [],
    chats: [],
    chatMembers: [],
    messages: [],
    nextUserId: 1,
    nextChatId: 1,
    nextMessageId: 1,
  };
}

let db = loadDb();

function save() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export const createUser = (username: string, password: string, displayName: string): DbUser => {
  const passwordHash = bcrypt.hashSync(password, 10);
  const user: DbUser = {
    id: db.nextUserId++,
    username,
    password_hash: passwordHash,
    display_name: displayName,
    avatar: null,
    bio: null,
    is_premium: false,
    created_at: new Date().toISOString(),
  };
  db.users.push(user);
  save();
  return user;
};

export const getUserById = (id: number): DbUser | undefined =>
  db.users.find((u) => u.id === id);

export const getUserByUsername = (username: string): DbUser | undefined =>
  db.users.find((u) => u.username === username);

export const searchUsers = (query: string, excludeId: number): DbUser[] =>
  db.users
    .filter((u) => u.id !== excludeId && u.username.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10);

export const verifyPassword = (user: DbUser, password: string): boolean =>
  bcrypt.compareSync(password, user.password_hash);

export const toPublicUser = (user: DbUser) => ({
  id: user.id,
  username: user.username,
  displayName: user.display_name,
  avatar: user.avatar,
  bio: user.bio,
  isPremium: user.is_premium,
  createdAt: user.created_at,
});

export const updateUserProfile = (
  userId: number,
  updates: { displayName?: string; bio?: string; avatar?: string }
): DbUser | undefined => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return undefined;
  if (updates.displayName !== undefined) user.display_name = updates.displayName;
  if (updates.bio !== undefined) user.bio = updates.bio;
  if (updates.avatar !== undefined) user.avatar = updates.avatar;
  save();
  return user;
};

export const createChat = (
  type: 'private' | 'group' | 'channel' | 'saved',
  name: string | null,
  createdBy: number,
  memberIds: number[]
): DbChat => {
  const chat: DbChat = {
    id: db.nextChatId++,
    type,
    name,
    avatar: null,
    created_by: createdBy,
    created_at: new Date().toISOString(),
  };
  db.chats.push(chat);
  for (const userId of memberIds) {
    db.chatMembers.push({ chatId: chat.id, userId, joinedAt: new Date().toISOString() });
  }
  save();
  return chat;
};

export const getChatById = (id: number): DbChat | undefined =>
  db.chats.find((c) => c.id === id);

export const getUserChats = (userId: number): DbChat[] => {
  const chatIds = db.chatMembers.filter((cm) => cm.userId === userId).map((cm) => cm.chatId);
  return db.chats.filter((c) => chatIds.includes(c.id));
};

export const getUserChatIds = (userId: number): number[] =>
  db.chatMembers.filter((cm) => cm.userId === userId).map((cm) => cm.chatId);

export const getChatMembers = (chatId: number): DbUser[] => {
  const userIds = db.chatMembers.filter((cm) => cm.chatId === chatId).map((cm) => cm.userId);
  return db.users.filter((u) => userIds.includes(u.id));
};

export const isChatMember = (chatId: number, userId: number): boolean =>
  db.chatMembers.some((cm) => cm.chatId === chatId && cm.userId === userId);

export const createMessage = (chatId: number, senderId: number, content: string): DbMessage => {
  const message: DbMessage = {
    id: db.nextMessageId++,
    chat_id: chatId,
    sender_id: senderId,
    content,
    created_at: new Date().toISOString(),
  };
  db.messages.push(message);
  save();
  return message;
};

export const getMessageById = (id: number): DbMessage | undefined =>
  db.messages.find((m) => m.id === id);

export const getChatMessages = (chatId: number, limit = 100): DbMessage[] =>
  db.messages
    .filter((m) => m.chat_id === chatId)
    .sort((a, b) => b.id - a.id)
    .slice(0, limit);

export const getLastMessage = (chatId: number): DbMessage | undefined =>
  db.messages
    .filter((m) => m.chat_id === chatId)
    .sort((a, b) => b.id - a.id)[0];
