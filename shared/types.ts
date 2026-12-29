export interface User {
  id: number;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  isPremium?: boolean;
  premiumUntil?: string | null;
  starsBalance?: number;
  isBot?: boolean;
  isSupport?: boolean;
  isOwner?: boolean;
  birthDate?: string | null;
  email?: string | null;
  privacy?: {
    whoCanMessage: 'everyone' | 'nobody';
    showLastSeen: boolean;
  };
  blacklist?: User[];
  createdAt: string;
}

export interface Chat {
  id: number;
  type: 'private' | 'group' | 'channel' | 'saved';
  name?: string;
  avatar?: string;
  createdBy: number;
  createdAt: string;
  lastMessage?: Message;
  members?: User[];
  memberCount?: number;
}

export interface Message {
  id: number;
  chatId: number;
  senderId: number;
  sender?: User;
  content: string;
  type: 'text' | 'voice' | 'sticker' | 'gift';
  duration?: number | null;
  reactions?: Reaction[];
  createdAt: string;
}

export interface Reaction {
  id: number;
  message_id: number;
  user_id: number;
  emoji: string;
}

export interface Story {
  id: number;
  userId: number;
  author?: User;
  content: string;
  mediaType: 'text' | 'image';
  createdAt: string;
  expiresAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateChatDto {
  type: 'private' | 'group' | 'channel';
  name?: string;
  memberIds: number[];
}

export interface UpdateProfileDto {
  displayName?: string;
  bio?: string;
  avatar?: string;
}

export interface NftGift {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface PremiumFeature {
  title: string;
  description: string;
  icon: string;
}

export interface Transaction {
  id: number;
  userId: number;
  type: 'purchase' | 'send' | 'receive' | 'premium' | 'gift' | 'sale';
  amount: number;
  counterpartyId?: number;
  description: string;
  createdAt: string;
}

export interface Gift {
  id: number;
  fromUser: User | null;
  giftId: string;
  giftName: string;
  giftImage: string;
  quantity?: number;
  unitPrice?: number;
  sellPrice?: number;
  upgraded?: boolean;
  createdAt: string;
}
