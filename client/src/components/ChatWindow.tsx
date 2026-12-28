import { useState, useRef, useEffect, FormEvent } from 'react';
import { Chat, Message, User } from '@messenger/shared';

interface Props {
  chat: Chat;
  messages: Message[];
  currentUser: User;
  onSend: (content: string) => Promise<void>;
  onBack: () => void;
  getDisplayName: () => string;
  getAvatar: () => string | undefined;
}

export default function ChatWindow({
  chat,
  messages,
  currentUser,
  onSend,
  onBack,
  getDisplayName,
  getAvatar,
}: Props) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      await onSend(input.trim());
      setInput('');
    } finally {
      setSending(false);
    }
  };

  const formatMessageTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const name = getDisplayName();
  const avatar = getAvatar();

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 bg-white border-b flex items-center gap-3">
        <button onClick={onBack} className="md:hidden p-2 hover:bg-gray-100 rounded-full">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="w-10 h-10 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold">
          {avatar ? (
            <img src={avatar} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            name[0]?.toUpperCase()
          )}
        </div>
        <div>
          <div className="font-medium text-gray-900">{name}</div>
          <div className="text-xs text-gray-500">
            {chat.type === 'private' ? '@username' : `${chat.memberCount} members`}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <p>No messages yet. Say hello!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderId === currentUser.id;
            return (
              <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                    isOwn
                      ? 'bg-telegram-blue text-white rounded-br-sm'
                      : 'bg-white text-gray-900 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {!isOwn && chat.type !== 'private' && (
                    <div className="text-xs font-medium text-telegram-blue mb-1">
                      {msg.sender?.displayName}
                    </div>
                  )}
                  <div className="break-words">{msg.content}</div>
                  <div className={`text-xs mt-1 ${isOwn ? 'text-white/70' : 'text-gray-400'} text-right`}>
                    {formatMessageTime(msg.createdAt)}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 bg-white border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-telegram-blue focus:border-transparent outline-none"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-12 h-12 bg-telegram-blue text-white rounded-full flex items-center justify-center hover:bg-telegram-dark transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
