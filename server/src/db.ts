import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_FILE = path.join(__dirname, '../data.json');

interface Database {
  users: DbUser[];
  chats: DbChat[];
  chatMembers: { chatId: number; userId: number; joinedAt: string }[];
  messages: DbMessage[];
  reactions: DbReaction[];
  stories: DbStory[];
  gifts: DbGift[];
  transactions: DbTransaction[];
  nextUserId: number;
  nextChatId: number;
  nextMessageId: number;
  nextReactionId: number;
  nextStoryId: number;
  nextGiftId: number;
  nextTransactionId: number;
}

export interface DbUser {
  id: number;
  username: string;
  password_hash: string;
  display_name: string;
  avatar: string | null;
  bio: string | null;
  is_premium: boolean;
  premium_until: string | null;
  stars_balance: number;
  is_bot: boolean;
  is_support: boolean;
  is_owner: boolean;
  birth_date: string | null;
  email: string | null;
  who_can_message: 'everyone' | 'nobody';
  show_last_seen: boolean;
  blacklist: number[];
  created_at: string;
}

export interface DbTransaction {
  id: number;
  userId: number;
  type: 'purchase' | 'send' | 'receive' | 'premium' | 'gift' | 'sale';
  amount: number;
  counterpartyId?: number;
  description: string;
  createdAt: string;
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
  type: 'text' | 'voice' | 'sticker' | 'gift';
  duration: number | null;
  created_at: string;
}

export interface DbReaction {
  id: number;
  message_id: number;
  user_id: number;
  emoji: string;
}

export interface DbStory {
  id: number;
  user_id: number;
  content: string;
  media_type: 'text' | 'image';
  created_at: string;
  expires_at: string;
}

export interface DbGift {
  id: number;
  fromUserId: number;
  toUserId: number;
  giftId: string;
  giftName: string;
  giftImage: string;
  quantity: number;
  unitPrice: number;
  upgraded: boolean;
  createdAt: string;
}

function loadDb(): Database {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      data.reactions = data.reactions || [];
      data.stories = data.stories || [];
      data.gifts = data.gifts || [];
      data.transactions = data.transactions || [];
      data.nextReactionId = data.nextReactionId || 1;
      data.nextStoryId = data.nextStoryId || 1;
      data.nextGiftId = data.nextGiftId || 1;
      data.nextTransactionId = data.nextTransactionId || 1;
      for (const u of data.users || []) {
        if (u.premium_until === undefined) u.premium_until = null;
        if (u.stars_balance === undefined) u.stars_balance = 0;
        if (u.is_bot === undefined) u.is_bot = false;
        if (u.is_support === undefined) u.is_support = false;
        if (u.is_owner === undefined) u.is_owner = false;
        if (u.birth_date === undefined) u.birth_date = null;
        if (u.email === undefined) u.email = null;
        if (u.who_can_message === undefined) u.who_can_message = 'everyone';
        if (u.show_last_seen === undefined) u.show_last_seen = true;
        if (u.blacklist === undefined) u.blacklist = [];
      }
      for (const m of data.messages || []) {
        if (m.type === undefined) m.type = 'text';
        if (m.duration === undefined) m.duration = null;
      }
      for (const g of data.gifts || []) {
        if (g.quantity === undefined) g.quantity = 1;
        if (g.unitPrice === undefined) g.unitPrice = 0;
        if (g.upgraded === undefined) g.upgraded = false;
      }
      return data;
    } catch {
      const backup = DB_FILE + '.corrupted.bak';
      try {
        fs.renameSync(DB_FILE, backup);
      } catch {}
      console.warn(`data.json was corrupted, started fresh. Backup saved as ${backup}`);
    }
  }
  return {
    users: [],
    chats: [],
    chatMembers: [],
    messages: [],
    reactions: [],
    stories: [],
    gifts: [],
    transactions: [],
    nextUserId: 1,
    nextChatId: 1,
    nextMessageId: 1,
    nextReactionId: 1,
    nextStoryId: 1,
    nextGiftId: 1,
    nextTransactionId: 1,
  };
}

let db = loadDb();

function save() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export const createUser = (
  username: string,
  password: string,
  displayName: string,
  email: string | null = null
): DbUser => {
  const passwordHash = bcrypt.hashSync(password, 10);
  const user: DbUser = {
    id: db.nextUserId++,
    username,
    password_hash: passwordHash,
    display_name: displayName,
    avatar: null,
    bio: null,
    is_premium: false,
    premium_until: null,
    stars_balance: 100,
    is_bot: false,
    is_support: false,
    is_owner: false,
    birth_date: null,
    email,
    who_can_message: 'everyone',
    show_last_seen: true,
    blacklist: [],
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

export const getUserByEmail = (email: string): DbUser | undefined =>
  db.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());

export const getUserByLogin = (login: string): DbUser | undefined =>
  db.users.find(
    (u) =>
      u.username.toLowerCase() === login.toLowerCase() ||
      u.email?.toLowerCase() === login.toLowerCase()
  );

export const searchUsers = (query: string, excludeId: number): DbUser[] =>
  db.users
    .filter((u) => u.id !== excludeId && !u.is_bot && u.username.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10);

export const verifyPassword = (user: DbUser, password: string): boolean =>
  bcrypt.compareSync(password, user.password_hash);

export const toPublicUser = (user: DbUser) => ({
  id: user.id,
  username: user.username,
  displayName: user.is_owner ? `[OWNER] ${user.display_name}` : user.display_name,
  isOwner: user.is_owner,
  avatar: user.avatar,
  bio: user.bio,
  isPremium:
    user.is_premium &&
    (!user.premium_until || new Date(user.premium_until).getTime() > Date.now()),
  premiumUntil: user.premium_until,
  starsBalance: user.stars_balance,
  isBot: user.is_bot,
  isSupport: user.is_support,
  birthDate: user.birth_date,
  createdAt: user.created_at,
});

export const updateUserProfile = (
  userId: number,
  updates: {
    displayName?: string;
    bio?: string;
    avatar?: string;
    birthDate?: string | null;
    email?: string | null;
  }
): DbUser | undefined => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return undefined;
  if (updates.displayName !== undefined) user.display_name = updates.displayName;
  if (updates.bio !== undefined) user.bio = updates.bio;
  if (updates.avatar !== undefined) user.avatar = updates.avatar;
  if (updates.birthDate !== undefined) user.birth_date = updates.birthDate;
  if (updates.email !== undefined) user.email = updates.email;
  save();
  return user;
};

export const updatePrivacy = (
  userId: number,
  privacy: { whoCanMessage?: 'everyone' | 'nobody'; showLastSeen?: boolean }
): DbUser | undefined => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return undefined;
  if (privacy.whoCanMessage) user.who_can_message = privacy.whoCanMessage;
  if (privacy.showLastSeen !== undefined) user.show_last_seen = privacy.showLastSeen;
  save();
  return user;
};

export const addToBlacklist = (userId: number, targetId: number): DbUser | undefined => {
  const user = db.users.find((u) => u.id === userId);
  if (!user || userId === targetId) return undefined;
  if (!user.blacklist.includes(targetId)) user.blacklist.push(targetId);
  save();
  return user;
};

export const removeFromBlacklist = (userId: number, targetId: number): DbUser | undefined => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return undefined;
  user.blacklist = user.blacklist.filter((id) => id !== targetId);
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

export const createMessage = (
  chatId: number,
  senderId: number,
  content: string,
  type: 'text' | 'voice' | 'sticker' | 'gift' = 'text',
  duration: number | null = null
): DbMessage => {
  const message: DbMessage = {
    id: db.nextMessageId++,
    chat_id: chatId,
    sender_id: senderId,
    content,
    type,
    duration,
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

function addTransaction(
  userId: number,
  type: DbTransaction['type'],
  amount: number,
  description: string,
  counterpartyId?: number
): DbTransaction {
  const tx: DbTransaction = {
    id: db.nextTransactionId++,
    userId,
    type,
    amount,
    counterpartyId,
    description,
    createdAt: new Date().toISOString(),
  };
  db.transactions.push(tx);
  return tx;
}

export const buyStars = (userId: number, amount: number): { user: DbUser; transaction: DbTransaction } => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  user.stars_balance += amount;
  const tx = addTransaction(userId, 'purchase', amount, `Пополнение баланса: +${amount} ⭐`);
  save();
  return { user, transaction: tx };
};

export const sendStars = (
  fromUserId: number,
  toUserId: number,
  amount: number
): { fromUser: DbUser; toUser: DbUser; transaction: DbTransaction } => {
  const fromUser = db.users.find((u) => u.id === fromUserId);
  const toUser = db.users.find((u) => u.id === toUserId);
  if (!fromUser || !toUser) throw new Error('User not found');
  if (fromUser.stars_balance < amount) throw new Error('Недостаточно звёзд');

  fromUser.stars_balance -= amount;
  toUser.stars_balance += amount;

  const tx = addTransaction(
    fromUserId,
    'send',
    -amount,
    `Подарок ${toUser.display_name}: -${amount} ⭐`,
    toUserId
  );
  addTransaction(toUserId, 'receive', amount, `Подарок от ${fromUser.display_name}: +${amount} ⭐`, fromUserId);

  save();
  return { fromUser, toUser, transaction: tx };
};

export const purchasePremium = (userId: number, cost: number): { user: DbUser; transaction: DbTransaction } => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  const currentlyPremium =
    user.is_premium &&
    (!user.premium_until || new Date(user.premium_until).getTime() > Date.now());
  if (currentlyPremium) throw new Error('Premium уже активен');
  if (user.stars_balance < cost) throw new Error('Недостаточно звёзд');

  user.stars_balance -= cost;
  user.is_premium = true;
  user.premium_until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const tx = addTransaction(userId, 'premium', -cost, 'Подписка Messenger Premium (30 дней)');
  save();
  return { user, transaction: tx };
};

export interface GiftCatalogItem {
  id: string;
  name: string;
  image: string;
  price: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export const GIFT_CATALOG: GiftCatalogItem[] = [
  { id: '1', name: 'Сердечко с бантом', image: '💝', price: 15, rarity: 'common' },
  { id: '2', name: 'Коробка с бантом', image: '🎁', price: 25, rarity: 'common' },
  { id: '3', name: 'Роза', image: '🌹', price: 25, rarity: 'common' },
  { id: '4', name: 'Ангельский мишка', image: '👼', price: 50, rarity: 'common' },
  { id: '5', name: 'Торт со свечами', image: '🎂', price: 50, rarity: 'common' },
  { id: '6', name: 'Букет цветов', image: '💐', price: 50, rarity: 'common' },
  { id: '7', name: 'Шоколадный торт', image: '🍰', price: 75, rarity: 'common' },
  { id: '8', name: 'Кубок', image: '🏆', price: 100, rarity: 'rare' },
  { id: '9', name: 'Кольцо с камнем', image: '💍', price: 100, rarity: 'rare' },
  { id: '10', name: 'Бриллиант', image: '💎', price: 100, rarity: 'rare' },
  { id: '11', name: 'Котик-снайпер', image: '😼', price: 150, rarity: 'rare' },
  { id: '12', name: 'Полярный мишка', image: '🐻‍❄️', price: 350, rarity: 'rare' },
  { id: '13', name: 'Космическая ракета', image: '🚀', price: 500, rarity: 'epic' },
  { id: '14', name: 'Радужный единорог', image: '🌈', price: 750, rarity: 'epic' },
  { id: '15', name: 'Дракон огненный', image: '🐉', price: 900, rarity: 'epic' },
  { id: '16', name: 'Золотое сердце', image: '💛', price: 1000, rarity: 'epic' },
  { id: '17', name: 'Крылья феникса', image: '🐦‍🔥', price: 1200, rarity: 'epic' },
  { id: '18', name: 'Золотое кольцо', image: '💫', price: 1500, rarity: 'legendary' },
  { id: '19', name: 'Бриллиантовый замок', image: '🏰', price: 2500, rarity: 'legendary' },
  { id: '20', name: 'Медаль чемпиона', image: '🏅', price: 5000, rarity: 'legendary' },
];

export const sendGifts = (
  fromUserId: number,
  toUserId: number,
  items: { giftId: string; quantity: number }[]
): { fromUser: DbUser; toUser: DbUser; chat: DbChat; messages: DbMessage[]; total: number } => {
  const fromUser = db.users.find((u) => u.id === fromUserId);
  const toUser = db.users.find((u) => u.id === toUserId);
  if (!fromUser || !toUser) throw new Error('User not found');
  if (fromUser.id === toUser.id) throw new Error('Нельзя подарить самому себе');
  if (!Array.isArray(items) || items.length === 0) throw new Error('No gifts selected');

  const processed = items.map((item) => {
    const gift = GIFT_CATALOG.find((g) => g.id === item.giftId);
    if (!gift) throw new Error(`Unknown gift: ${item.giftId}`);
    const qty = Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1)));
    return { gift, qty, subtotal: gift.price * qty };
  });

  const total = processed.reduce((s, p) => s + p.subtotal, 0);
  if (fromUser.stars_balance < total) throw new Error('Недостаточно звёзд');

  fromUser.stars_balance -= total;
  const recipientGain = processed.reduce((s, p) => s + Math.floor(p.subtotal * 0.5), 0);
  toUser.stars_balance += recipientGain;

  const chat = findOrCreatePrivateChat(fromUser.id, toUser.id);
  const messages: DbMessage[] = [];
  for (const { gift, qty, subtotal } of processed) {
    db.gifts.push({
      id: db.nextGiftId++,
      fromUserId,
      toUserId,
      giftId: gift.id,
      giftName: gift.name,
      giftImage: gift.image,
      quantity: qty,
      unitPrice: gift.price,
      upgraded: false,
      createdAt: new Date().toISOString(),
    });
    const msg = createMessage(
      chat.id,
      fromUser.id,
      JSON.stringify({
        giftId: gift.id,
        giftName: gift.name,
        giftImage: gift.image,
        cost: subtotal,
        quantity: qty,
        rarity: gift.rarity,
      }),
      'gift'
    );
    messages.push(msg);
  }

  const names = processed
    .map((p) => `${p.gift.name}${p.qty > 1 ? ` x${p.qty}` : ''}`)
    .join(', ');
  addTransaction(fromUserId, 'gift', -total, `Подарки для ${toUser.display_name}: ${names}`, toUser.id);
  addTransaction(toUserId, 'receive', recipientGain, `Подарки от ${fromUser.display_name}`, fromUserId);
  save();
  return { fromUser, toUser, chat, messages, total };
};

export const sellGift = (
  userId: number,
  giftRecordId: number
): { user: DbUser; transaction: DbTransaction; soldName: string; soldPrice: number } => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  const gift = db.gifts.find((g) => g.id === giftRecordId && g.toUserId === userId);
  if (!gift) throw new Error('Подарок не найден');
  const catalogItem = GIFT_CATALOG.find((g) => g.id === gift.giftId);
  const basePrice = gift.unitPrice || catalogItem?.price || 0;
  const sellPrice = Math.max(0, basePrice - 5);
  if (gift.quantity > 1) {
    gift.quantity -= 1;
  } else {
    db.gifts = db.gifts.filter((g) => g.id !== giftRecordId);
  }
  user.stars_balance += sellPrice;
  const tx = addTransaction(userId, 'sale', sellPrice, `Продажа подарка «${gift.giftName}»`);
  save();
  return { user, transaction: tx, soldName: gift.giftName, soldPrice: sellPrice };
};

export const UPGRADE_CHANCE = 50;

export const upgradeGift = (
  userId: number,
  giftRecordId: number
): { gift: DbGift; success: boolean; newPrice: number; chance: number; giftName: string } => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  const gift = db.gifts.find((g) => g.id === giftRecordId && g.toUserId === userId);
  if (!gift) throw new Error('Подарок не найден');
  if (gift.upgraded) throw new Error('Этот подарок уже улучшен');
  const catalogItem = GIFT_CATALOG.find((g) => g.id === gift.giftId);
  const basePrice = gift.unitPrice || catalogItem?.price || 0;
  if (basePrice < 150) throw new Error('Улучшать можно только подарки от 150 звёзд');

  const success = Math.random() * 100 < UPGRADE_CHANCE;
  if (success) {
    const increase = 50 + Math.floor(Math.random() * (9000 - 50 + 1));
    gift.unitPrice = basePrice + increase;
    gift.upgraded = true;
    save();
    return { gift, success: true, newPrice: gift.unitPrice, chance: UPGRADE_CHANCE, giftName: gift.giftName };
  }
  return { gift, success: false, newPrice: basePrice, chance: UPGRADE_CHANCE, giftName: gift.giftName };
};

export const getUserGifts = (userId: number): DbGift[] =>
  db.gifts
    .filter((g) => g.toUserId === userId)
    .sort((a, b) => b.id - a.id);

export const getUserTransactions = (userId: number): DbTransaction[] =>
  db.transactions
    .filter((t) => t.userId === userId)
    .sort((a, b) => b.id - a.id)
    .slice(0, 50);

export const toggleReaction = (messageId: number, userId: number, emoji: string): DbReaction[] => {
  const idx = db.reactions.findIndex(
    (r) => r.message_id === messageId && r.user_id === userId && r.emoji === emoji
  );
  if (idx >= 0) {
    db.reactions.splice(idx, 1);
  } else {
    db.reactions.push({ id: db.nextReactionId++, message_id: messageId, user_id: userId, emoji });
  }
  save();
  return getMessageReactions(messageId);
};

export const getMessageReactions = (messageId: number): DbReaction[] =>
  db.reactions.filter((r) => r.message_id === messageId);

export const addChatMember = (chatId: number, userId: number): boolean => {
  if (isChatMember(chatId, userId)) return false;
  db.chatMembers.push({ chatId, userId, joinedAt: new Date().toISOString() });
  save();
  return true;
};

export const removeChatMember = (chatId: number, userId: number): boolean => {
  const idx = db.chatMembers.findIndex((cm) => cm.chatId === chatId && cm.userId === userId);
  if (idx < 0) return false;
  db.chatMembers.splice(idx, 1);
  save();
  return true;
};

export const searchMessages = (userId: number, query: string): DbMessage[] => {
  const chatIds = getUserChatIds(userId);
  const q = query.toLowerCase();
  return db.messages
    .filter((m) => chatIds.includes(m.chat_id) && m.content.toLowerCase().includes(q))
    .sort((a, b) => b.id - a.id)
    .slice(0, 50);
};

export const createStory = (
  userId: number,
  content: string,
  mediaType: 'text' | 'image'
): DbStory => {
  const story: DbStory = {
    id: db.nextStoryId++,
    user_id: userId,
    content,
    media_type: mediaType,
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
  db.stories.push(story);
  save();
  return story;
};

export const getActiveStories = (): DbStory[] => {
  const now = Date.now();
  return db.stories
    .filter((s) => new Date(s.expires_at).getTime() > now)
    .sort((a, b) => b.id - a.id);
};

export const getUserStories = (userId: number): DbStory[] => {
  const now = Date.now();
  return db.stories
    .filter((s) => s.user_id === userId && new Date(s.expires_at).getTime() > now)
    .sort((a, b) => b.id - a.id);
};

export const ensureBot = (): DbUser => {
  let bot = getUserByUsername('messenger_bot');
  if (!bot) {
    bot = {
      id: db.nextUserId++,
      username: 'messenger_bot',
      password_hash: bcrypt.hashSync(Math.random().toString(36), 10),
      display_name: 'Messenger Bot',
      avatar: null,
      bio: 'Официальный бот Messenger. Команды: /start, /stars, /free, /premium',
      is_premium: false,
      premium_until: null,
      stars_balance: 0,
      is_bot: true,
      is_support: false,
      is_owner: false,
      birth_date: null,
      email: null,
      who_can_message: 'everyone',
      show_last_seen: true,
      blacklist: [],
      created_at: new Date().toISOString(),
    };
    db.users.push(bot);
    save();
  } else if (!bot.is_bot) {
    bot.is_bot = true;
    save();
  }
  return bot;
};

export const getBotByUsername = (username: string): DbUser | undefined => {
  const user = getUserByUsername(username);
  return user && user.is_bot ? user : undefined;
};

export const findOrCreatePrivateChat = (userId: number, otherId: number): DbChat => {
  const existing = db.chats.find((c) => {
    if (c.type !== 'private') return false;
    const memberIds = getChatMembers(c.id).map((m) => m.id);
    return memberIds.includes(userId) && memberIds.includes(otherId);
  });
  if (existing) return existing;
  return createChat('private', null, userId, [userId, otherId]);
};

export const handleBotCommand = (bot: DbUser, userId: number, chatId: number, text: string): DbMessage => {
  const user = getUserById(userId);
  const cmd = text.trim().split(/\s+/)[0].toLowerCase();
  let reply: string;
  switch (cmd) {
    case '/start':
      reply =
        'Привет! Я бот Messenger.\nКоманды:\n/stars — ваш баланс звёзд\n/free [1-1000] — получить звёзды (демо), например /free 500\n/premium — Premium на 30 дней (демо)';
      break;
      break;
    case '/stars':
      reply = user ? `Ваш баланс: ${user.stars_balance} ⭐` : 'Пользователь не найден';
      break;
    case '/free': {
      if (!user) {
        reply = 'Пользователь не найден';
        break;
      }
      const parts = text.trim().split(/\s+/);
      const amount = parts[1] ? Math.floor(Number(parts[1])) : 100;
      if (!amount || amount < 1 || amount > 1000) {
        reply = 'Укажите сумму от 1 до 1000 звёзд, например: /free 500';
        break;
      }
      user.stars_balance += amount;
      addTransaction(userId, 'purchase', amount, `Бот: демо-звёзды +${amount}`);
      save();
      reply = `Вам начислено ${amount} ⭐ (демо-режим)!`;
      break;
    }
    case '/premium': {
      if (!user) {
        reply = 'Пользователь не найден';
        break;
      }
      user.is_premium = true;
      user.premium_until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      save();
      reply = 'Premium активирован на 30 дней (демо-режим)!';
      break;
    }
    default:
      reply = 'Неизвестная команда. Введите /start для списка команд.';
  }
  return createMessage(chatId, bot.id, reply, 'text');
};

export const ensureSupport = (): DbUser => {
  let support = getUserByUsername('support');
  if (!support) {
    support = {
      id: db.nextUserId++,
      username: 'support',
      password_hash: bcrypt.hashSync(Math.random().toString(36), 10),
      display_name: 'Тех. поддержка',
      avatar: null,
      bio: 'Служба поддержки Messenger',
      is_premium: false,
      premium_until: null,
      stars_balance: 0,
      is_bot: true,
      is_support: true,
      is_owner: false,
      birth_date: null,
      email: null,
      who_can_message: 'everyone',
      show_last_seen: true,
      blacklist: [],
      created_at: new Date().toISOString(),
    };
    db.users.push(support);
    save();
  } else if (!support.is_support) {
    support.is_support = true;
    support.is_bot = true;
    save();
  }
  return support;
};

export const ensureOwner = (): void => {
  if (db.users.some((u) => u.is_owner)) return;
  const first = db.users
    .filter((u) => !u.is_bot && !u.is_support)
    .sort((a, b) => a.id - b.id)[0];
  if (first) {
    first.is_owner = true;
    save();
    console.log(`Owner assigned to @${first.username}`);
  }
};

export const ensureSupportChat = (userId: number): DbChat => {
  const support = ensureSupport();
  const existing = db.chats.find((c) => {
    if (c.type !== 'private') return false;
    const ids = getChatMembers(c.id).map((m) => m.id);
    return ids.includes(userId) && ids.includes(support.id);
  });
  if (existing) return existing;
  return createChat('private', null, userId, [userId, support.id]);
};

export const handleSupportCommand = (
  bot: DbUser,
  userId: number,
  chatId: number,
  text: string
): DbMessage => {
  const user = getUserById(userId);
  const cmd = text.trim().split(/\s+/)[0].toLowerCase();
  let reply: string;
  switch (cmd) {
    case '/help':
      reply =
        'Справка поддержки:\n/status — ваши блокировки\n/help — этот список команд\n\nОставьте сообщение — оператор ответит в этом чате.';
      break;
    case '/status': {
      const blockedBy = db.users
        .filter((u) => u.blacklist.includes(userId))
        .map((u) => u.display_name);
      const blocked = user
        ? user.blacklist.map((id) => getUserById(id)?.display_name).filter(Boolean)
        : [];
      reply = `Вы заблокировали: ${blocked.join(', ') || 'никого'}\nВы в чёрном списке у: ${
        blockedBy.join(', ') || 'никого'
      }`;
      break;
    }
    default:
      reply = 'Неизвестная команда. Введите /help для списка команд.';
  }
  return createMessage(chatId, bot.id, reply, 'text');
};
