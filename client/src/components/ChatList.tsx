import { Chat } from '@messenger/shared';

interface Props {
  chats: Chat[];
  activeChatId?: number;
  onSelect: (chat: Chat) => void;
  getDisplayName: (chat: Chat) => string;
  getAvatar: (chat: Chat) => string | undefined;
  currentUserId: number;
}

export default function ChatList({ chats, activeChatId, onSelect, getDisplayName, getAvatar, currentUserId }: Props) {
  const getLastMessagePreview = (chat: Chat) => {
    if (!chat.lastMessage) return 'No messages yet';
    const isOwn = chat.lastMessage.senderId === currentUserId;
    const senderName = isOwn ? 'You' : chat.lastMessage.sender?.displayName || '';
    return `${senderName ? senderName + ': ' : ''}${chat.lastMessage.content}`;
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {chats.length === 0 ? (
        <div className="p-8 text-center text-gray-400">
          <p>No chats yet</p>
          <p className="text-sm mt-1">Start a new conversation!</p>
        </div>
      ) : (
        chats.map((chat) => {
          const avatar = getAvatar(chat);
          const name = getDisplayName(chat);
          const isActive = chat.id === activeChatId;

          return (
            <button
              key={chat.id}
              onClick={() => onSelect(chat)}
              className={`w-full p-3 flex items-center gap-3 text-left transition hover:bg-gray-50 ${
                isActive ? 'bg-telegram-light' : ''
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold text-lg shrink-0">
                {avatar ? (
                  <img src={avatar} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  name[0]?.toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 truncate">{name}</span>
                  <span className="text-xs text-gray-400 shrink-0">
                    {formatTime(chat.lastMessage?.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500 truncate">{getLastMessagePreview(chat)}</p>
                  {chat.type !== 'private' && (
                    <span className="text-xs text-gray-400 shrink-0 ml-2">
                      {chat.memberCount} members
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
