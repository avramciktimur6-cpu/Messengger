import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chat, User } from '@messenger/shared';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

export default function ContactsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chats, setChats] = useState<Chat[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.get('/chats').then(setChats).catch(() => {});
  }, []);

  const contacts = useMemo(() => {
    const map = new Map<number, User>();
    chats.forEach((c) =>
      c.members?.forEach((m) => {
        if (m.id !== user?.id && !m.isBot) map.set(m.id, m);
      })
    );
    return Array.from(map.values());
  }, [chats, user?.id]);

  const filtered = contacts.filter((c) =>
    c.username.toLowerCase().includes(query.toLowerCase()) ||
    c.displayName.toLowerCase().includes(query.toLowerCase())
  );

  const openChat = async (userId: number) => {
    const chat = await api.post('/chats/private', { userId });
    navigate(`/?chat=${chat.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Контакты</h1>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по контактам..."
          className="w-full px-4 py-2 mb-4 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none"
        />

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
          {filtered.length === 0 ? (
            <div className="px-6 py-10 text-center text-gray-400 dark:text-gray-600">
              <div className="text-4xl mb-2">👥</div>
              <p>Контактов пока нет</p>
              <p className="text-sm mt-1">Они появятся после начала переписки</p>
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id}
                onClick={() => openChat(c.id)}
                className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                <div className="w-12 h-12 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold text-lg shrink-0 overflow-hidden">
                  {c.avatar ? (
                    <img src={c.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    c.displayName[0]?.toUpperCase()
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 dark:text-white truncate flex items-center gap-1">
                    {c.displayName}
                    {c.isPremium && <span className="text-yellow-500 text-xs">★</span>}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 truncate">@{c.username}</div>
                </div>
                <svg className="w-5 h-5 text-telegram-blue shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
