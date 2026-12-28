import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Chat, Message } from '@messenger/shared';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { getSocket, disconnectSocket } from '../services/socket';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import NewChatModal from '../components/NewChatModal';
import Sidebar from '../components/Sidebar';
import StoriesBar from '../components/StoriesBar';
import CallOverlay from '../components/CallOverlay';
import MembersModal from '../components/MembersModal';

export default function Messenger() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [callChat, setCallChat] = useState<Chat | null>(null);

  const loadChats = async () => {
    const data = await api.get('/chats');
    setChats(data);
    if (searchParams.get('saved') && !activeChat) {
      const saved = data.find((c: Chat) => c.type === 'saved');
      if (saved) setActiveChat(saved);
    }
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

    socket.on('chat:members', ({ chatId, members }: { chatId: number; members: any[] }) => {
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, members, memberCount: members.length } : c))
      );
      setActiveChat((prev) =>
        prev && prev.id === chatId ? { ...prev, members, memberCount: members.length } : prev
      );
    });

    socket.on('call:incoming', ({ chatId }: { fromUserId: number; chatId: number }) => {
      const chat = chats.find((c) => c.id === chatId);
      if (chat && !callChat) {
        setCallChat(chat);
      }
    });

    return () => {
      socket.off('message:new');
      socket.off('chat:members');
      socket.off('call:incoming');
    };
  }, [activeChat?.id, chats, callChat]);

  useEffect(() => {
    const chatParam = searchParams.get('chat');
    if (chatParam && chats.length > 0 && activeChat?.id !== Number(chatParam)) {
      const found = chats.find((c) => c.id === Number(chatParam));
      if (found) setActiveChat(found);
    }
  }, [chats, searchParams]);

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

  const sendMessage = async (content: string, type: 'text' | 'voice' | 'sticker' = 'text', duration?: number) => {
    if (!activeChat) return;
    await api.post(`/chats/${activeChat.id}/messages`, { content, type, duration });
  };

  const onReactionsUpdate = useCallback((messageId: number, reactions: any[]) => {
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions } : m)));
  }, []);

  const getChatDisplayName = (chat: Chat) => {
    if (chat.type === 'saved') return 'Избранное';
    if (chat.type === 'private') {
      const other = chat.members?.find((m) => m.id !== user?.id);
      return other?.displayName || 'Unknown';
    }
    return chat.name || 'Unnamed';
  };

  const getChatAvatar = (chat: Chat) => {
    if (chat.type === 'saved') return undefined;
    if (chat.type === 'private') {
      const other = chat.members?.find((m) => m.id !== user?.id);
      return other?.avatar;
    }
    return chat.avatar;
  };

  const getChatIcon = (chat: Chat) => {
    if (chat.type === 'saved') return '🔖';
    if (chat.type === 'channel') return '📢';
    if (chat.type === 'group') return '👥';
    return null;
  };

  const getOtherUser = (chat: Chat) => chat.members?.find((m) => m.id !== user?.id);

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-950">
      {showSidebar && user && (
        <Sidebar user={user} onLogout={handleLogout} onClose={() => setShowSidebar(false)} />
      )}

      <div className={`${activeChat ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 lg:w-1/4 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex-col`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-telegram-blue text-white">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(true)}
              className="p-2 hover:bg-white/20 rounded-full transition -ml-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold relative">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                user?.displayName?.[0]?.toUpperCase()
              )}
              {user?.isPremium && (
                <span className="absolute -top-1 -right-1 text-yellow-300 text-xs">★</span>
              )}
            </div>
            <div>
              <div className="font-medium flex items-center gap-1">
                {user?.displayName}
                {user?.isPremium && <span className="text-yellow-300">★</span>}
              </div>
              <div className="text-xs text-white/70">@${user?.username}</div>
            </div>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="p-2 hover:bg-white/20 rounded-full transition"
            title="Поиск"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>

        {user && <StoriesBar currentUserId={user.id} />}

        <div className="p-3">
          <button
            onClick={() => setShowNewChat(true)}
            className="w-full py-2 px-4 bg-telegram-blue text-white rounded-lg font-medium hover:bg-telegram-dark transition flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Новый чат
          </button>
        </div>

        <ChatList
          chats={chats}
          activeChatId={activeChat?.id}
          onSelect={setActiveChat}
          getDisplayName={getChatDisplayName}
          getAvatar={getChatAvatar}
          getIcon={getChatIcon}
          currentUserId={user?.id || 0}
        />
      </div>

      <div className={`${activeChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-gray-50 dark:bg-gray-950`}>
        {activeChat ? (
          <ChatWindow
            chat={activeChat}
            messages={messages}
            currentUser={user!}
            onSend={sendMessage}
            onBack={() => setActiveChat(null)}
            getDisplayName={() => getChatDisplayName(activeChat)}
            getAvatar={() => getChatAvatar(activeChat)}
            getIcon={() => getChatIcon(activeChat)}
            onCall={() => setCallChat(activeChat)}
            onOpenMembers={() => setShowMembers(true)}
            onReactionsUpdate={onReactionsUpdate}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-600">
            <div className="text-center">
              <svg className="w-24 h-24 mx-auto mb-4 opacity-30" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
              </svg>
              <p className="text-lg">Выберите чат, чтобы начать общение</p>
            </div>
          </div>
        )}
      </div>

      {showNewChat && (
        <NewChatModal
          onClose={() => setShowNewChat(false)}
          onCreate={handleNewChat}
        />
      )}

      {showMembers && activeChat && (
        <MembersModal
          chat={activeChat}
          currentUserId={user?.id || 0}
          onClose={() => setShowMembers(false)}
          onMembersUpdate={(members) => {
            setActiveChat((prev) => (prev ? { ...prev, members, memberCount: members.length } : prev));
            setChats((prev) =>
              prev.map((c) => (c.id === activeChat.id ? { ...c, members, memberCount: members.length } : c))
            );
          }}
        />
      )}

      {callChat && user && (
        <CallOverlay
          chatId={callChat.id}
          chatName={getChatDisplayName(callChat)}
          otherUserId={getOtherUser(callChat)?.id || 0}
          onClose={() => setCallChat(null)}
        />
      )}
    </div>
  );
}
