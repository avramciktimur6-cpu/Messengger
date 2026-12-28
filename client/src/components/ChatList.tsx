import { Chat } from '@messenger/shared';

interface Props {
  chats: Chat[];
  activeChatId?: number;
  onSelect: (chat: Chat) => void;
  getDisplayName: (chat: Chat) => string;
  getAvatar: (chat: Chat) => string | undefined;
  getIcon: (chat: Chat) => string | null;
  currentUserId: number;
  unread?: Record<number, number>;
}

export default function ChatList({
  chats,
  activeChatId,
  onSelect,
  getDisplayName,
  getAvatar,
  getIcon,
  currentUserId,
  unread = {},
}: Props) {
  const getLastMessagePreview = (chat: Chat) => {
    if (!chat.lastMessage) return 'Нет сообщений';
    const isOwn = chat.lastMessage.senderId === currentUserId;
    const senderName = isOwn ? 'Вы' : chat.lastMessage.sender?.displayName || '';
    const prefix = senderName ? senderName + ': ' : '';
    const msg = chat.lastMessage as any;
    if (msg.type === 'voice') return `${prefix}🎤 Голосовое сообщение`;
    if (msg.type === 'gift') {
      try {
        const data = JSON.parse(msg.content);
        return `${prefix}🎁 ${data.giftName}${data.quantity > 1 ? ` x${data.quantity}` : ''}`;
      } catch {
        return `${prefix}🎁 Подарок`;
      }
    }
    return `${prefix}${msg.content}`;
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {chats.length === 0 ? (
        <div className="p-8 text-center text-gray-400 dark:text-gray-600">
          <p>Пока нет чатов</p>
          <p className="text-sm mt-1">Начните новый разговор!</p>
        </div>
      ) : (
        chats.map((chat) => {
          const avatar = getAvatar(chat);
          const name = getDisplayName(chat);
          const icon = getIcon(chat);
          const isActive = chat.id === activeChatId;

          return (
            <button
              key={chat.id}
              onClick={() => onSelect(chat)}
              className={`w-full p-3 flex items-center gap-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800 ${
                isActive ? 'bg-telegram-light dark:bg-gray-800' : ''
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold text-lg shrink-0 relative">
                {icon ? (
                  <span className="text-2xl">{icon}</span>
                ) : avatar ? (
                  <img src={avatar} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  name[0]?.toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 dark:text-white truncate">{name}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
                    {formatTime(chat.lastMessage?.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {getLastMessagePreview(chat)}
                  </p>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    {chat.type !== 'private' && chat.type !== 'saved' && (
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        {chat.memberCount}
                      </span>
                    )}
                    {(unread[chat.id] || 0) > 0 && (
                      <span className="bg-telegram-blue text-white text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1.5">
                        {unread[chat.id]}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
