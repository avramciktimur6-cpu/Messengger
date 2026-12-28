import { useState, useEffect } from 'react';
import { Chat, Message, User } from '@messenger/shared';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { getSocket, disconnectSocket } from '../services/socket';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import NewChatModal from '../components/NewChatModal';

export default function Messenger() {
  const { user, logout } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [users, setUsers] = useState<User[]>([]);

  const loadChats = async () => {
    const data = await api.get('/chats');
    setChats(data);
  };

  useEffect(() => {
    loadChats();
    const socket = getSocket();

    socket.on('message:new', (message: Message) => {
      if (activeChat && message.chatId === activeChat.id) {
        setMessages((prev) => [...prev, message]);
      }
      loadChats();
    });

    return () => {
      socket.off('message:new');
    };
  }, [activeChat?.id]);

  useEffect(() => {
    if (activeChat) {
      api.get(`/chats/${activeChat.id}/messages`).then(setMessages);
      getSocket().emit('chat:join', activeChat.id);
    } else {
      setMessages([]);
    }
  }, [activeChat?.id]);

  const handleLogout = () => {
    disconnectSocket();
    logout();
  };

  const handleNewChat = async (type: 'private' | 'group' | 'channel', name: string, memberIds: number[]) => {
    const chat = await api.post('/chats', { type, name: name || undefined, memberIds });
    setChats((prev) => [chat, ...prev]);
    setActiveChat(chat);
    setShowNewChat(false);
  };

  const sendMessage = async (content: string) => {
    if (!activeChat) return;
    await api.post(`/chats/${activeChat.id}/messages`, { content });
  };

  const getChatDisplayName = (chat: Chat) => {
    if (chat.type === 'private') {
      const other = chat.members?.find((m) => m.id !== user?.id);
      return other?.displayName || 'Unknown';
    }
    return chat.name || 'Unnamed';
  };

  const getChatAvatar = (chat: Chat) => {
    if (chat.type === 'private') {
      const other = chat.members?.find((m) => m.id !== user?.id);
      return other?.avatar;
    }
    return chat.avatar;
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <div className={`${activeChat ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 lg:w-1/4 bg-white border-r flex-col`}>
        <div className="p-4 border-b flex items-center justify-between bg-telegram-blue text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold">
              {user?.displayName?.[0]?.toUpperCase()}
            </div>
            <div>
              <div className="font-medium">{user?.displayName}</div>
              <div className="text-xs text-white/70">@${user?.username}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-white/20 rounded-full transition"
            title="Logout"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>

        <div className="p-3">
          <button
            onClick={() => setShowNewChat(true)}
            className="w-full py-2 px-4 bg-telegram-blue text-white rounded-lg font-medium hover:bg-telegram-dark transition flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Chat
          </button>
        </div>

        <ChatList
          chats={chats}
          activeChatId={activeChat?.id}
          onSelect={setActiveChat}
          getDisplayName={getChatDisplayName}
          getAvatar={getChatAvatar}
          currentUserId={user?.id || 0}
        />
      </div>

      <div className={`${activeChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-gray-50`}>
        {activeChat ? (
          <ChatWindow
            chat={activeChat}
            messages={messages}
            currentUser={user!}
            onSend={sendMessage}
            onBack={() => setActiveChat(null)}
            getDisplayName={() => getChatDisplayName(activeChat)}
            getAvatar={() => getChatAvatar(activeChat)}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <svg className="w-24 h-24 mx-auto mb-4 opacity-30" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
              </svg>
              <p className="text-lg">Select a chat to start messaging</p>
            </div>
          </div>
        )}
      </div>

      {showNewChat && (
        <NewChatModal
          onClose={() => setShowNewChat(false)}
          onCreate={handleNewChat}
          currentUserId={user?.id || 0}
        />
      )}
    </div>
  );
}
