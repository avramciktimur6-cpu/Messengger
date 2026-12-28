export interface User {
  id: number;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  isPremium?: boolean;
  starsBalance?: number;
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
  createdAt: string;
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
  type: 'purchase' | 'send' | 'receive' | 'premium' | 'gift';
  amount: number;
  counterpartyId?: number;
  description: string;
  createdAt: string;
}
