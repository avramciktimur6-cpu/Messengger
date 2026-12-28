import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const db: Database.Database = new Database(path.join(__dirname, '../data.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS chats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK(type IN ('private', 'group', 'channel')),
    name TEXT,
    avatar TEXT,
    created_by INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS chat_members (
    chat_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (chat_id, user_id),
    FOREIGN KEY (chat_id) REFERENCES chats(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chat_id) REFERENCES chats(id),
    FOREIGN KEY (sender_id) REFERENCES users(id)
  );

  CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(chat_id);
  CREATE INDEX IF NOT EXISTS idx_chat_members_user ON chat_members(user_id);
`);

export interface DbUser {
  id: number;
  username: string;
  password_hash: string;
  display_name: string;
  avatar: string | null;
  created_at: string;
}

export interface DbChat {
  id: number;
  type: 'private' | 'group' | 'channel';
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

export const createUser = (username: string, password: string, displayName: string): DbUser => {
  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)')
    .run(username, passwordHash, displayName);
  return getUserById(result.lastInsertRowid as number)!;
};

export const getUserById = (id: number): DbUser | undefined =>
  db.prepare('SELECT * FROM users WHERE id = ?').get(id) as DbUser | undefined;

export const getUserByUsername = (username: string): DbUser | undefined =>
  db.prepare('SELECT * FROM users WHERE username = ?').get(username) as DbUser | undefined;

export const verifyPassword = (user: DbUser, password: string): boolean =>
  bcrypt.compareSync(password, user.password_hash);

export const toPublicUser = (user: DbUser) => ({
  id: user.id,
  username: user.username,
  displayName: user.display_name,
  avatar: user.avatar,
  createdAt: user.created_at,
});

export const createChat = (
  type: 'private' | 'group' | 'channel',
  name: string | null,
  createdBy: number,
  memberIds: number[]
): DbChat => {
  const result = db
    .prepare('INSERT INTO chats (type, name, created_by) VALUES (?, ?, ?)')
    .run(type, name, createdBy);
  const chatId = result.lastInsertRowid as number;

  const insertMember = db.prepare('INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)');
  for (const userId of memberIds) {
    insertMember.run(chatId, userId);
  }

  return getChatById(chatId)!;
};

export const getChatById = (id: number): DbChat | undefined =>
  db.prepare('SELECT * FROM chats WHERE id = ?').get(id) as DbChat | undefined;

export const getUserChats = (userId: number): DbChat[] =>
  db
    .prepare(
      `SELECT c.* FROM chats c
       JOIN chat_members cm ON c.id = cm.chat_id
       WHERE cm.user_id = ?
       ORDER BY c.created_at DESC`
    )
    .all(userId) as DbChat[];

export const getChatMembers = (chatId: number): DbUser[] =>
  db
    .prepare(
      `SELECT u.* FROM users u
       JOIN chat_members cm ON u.id = cm.user_id
       WHERE cm.chat_id = ?`
    )
    .all(chatId) as DbUser[];

export const isChatMember = (chatId: number, userId: number): boolean => {
  const result = db
    .prepare('SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?')
    .get(chatId, userId);
  return !!result;
};

export const createMessage = (chatId: number, senderId: number, content: string): DbMessage => {
  const result = db
    .prepare('INSERT INTO messages (chat_id, sender_id, content) VALUES (?, ?, ?)')
    .run(chatId, senderId, content);
  return getMessageById(result.lastInsertRowid as number)!;
};

export const getMessageById = (id: number): DbMessage | undefined =>
  db.prepare('SELECT * FROM messages WHERE id = ?').get(id) as DbMessage | undefined;

export const getChatMessages = (chatId: number, limit = 100): DbMessage[] =>
  db
    .prepare('SELECT * FROM messages WHERE chat_id = ? ORDER BY id DESC LIMIT ?')
    .all(chatId, limit) as DbMessage[];

export const getLastMessage = (chatId: number): DbMessage | undefined =>
  db.prepare('SELECT * FROM messages WHERE chat_id = ? ORDER BY id DESC LIMIT 1').get(chatId) as
    | DbMessage
    | undefined;

export default db;
export { db };
