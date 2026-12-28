export interface User {
  id: number;
  username: string;
  displayName: string;
  avatar?: string;
  createdAt: string;
}

export interface Chat {
  id: number;
  type: 'private' | 'group' | 'channel';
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
