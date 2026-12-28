import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Message } from '@messenger/shared';

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Message[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const data = await api.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(data);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Поиск</h1>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по сообщениям..."
          autoFocus
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-telegram-blue outline-none mb-4"
        />

        {searching && <div className="text-center text-gray-400 py-4">Поиск...</div>}

        {!searching && query.length >= 2 && results.length === 0 && (
          <div className="text-center text-gray-400 py-8">Ничего не найдено</div>
        )}

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
          {results.map((msg) => (
            <div key={msg.id} className="px-4 py-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm text-telegram-blue">{msg.sender?.displayName}</span>
                <span className="text-xs text-gray-400">{formatDate(msg.createdAt)}</span>
              </div>
              <div className="text-gray-900 dark:text-white">
                {msg.type === 'voice' ? '🎤 Голосовое сообщение' : msg.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
