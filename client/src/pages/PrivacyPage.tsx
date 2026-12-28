import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '@messenger/shared';
import { api } from '../services/api';

export default function PrivacyPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const data = await api.get('/users/me');
    setMe(data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const updatePrivacy = async (patch: { whoCanMessage?: 'everyone' | 'nobody'; showLastSeen?: boolean }) => {
    try {
      const updated = await api.request('/users/me/privacy', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setMe(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const findAndBlock = async () => {
    if (!username.trim()) return;
    setError('');
    setMessage('');
    try {
      const res = await fetch(`/api/users/search?username=${encodeURIComponent(username.trim())}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (data.length === 0) {
        setError('Пользователь не найден');
        return;
      }
      const updated = await api.post('/users/me/blacklist', { userId: data[0].id });
      setMe(updated);
      setMessage(`Пользователь @${data[0].username} добавлен в чёрный список`);
      setUsername('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const unblock = async (userId: number) => {
    try {
      const updated = await api.request(`/users/me/blacklist/${userId}`, { method: 'DELETE' });
      setMe(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  if (!me) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500">Загрузка...</div>
      </div>
    );
  }

  const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
    <div
      onClick={onChange}
      className={`w-11 h-6 rounded-full transition cursor-pointer shrink-0 ${value ? 'bg-telegram-blue' : 'bg-gray-300'}`}
    >
      <div
        className={`w-5 h-5 bg-white rounded-full shadow transition-transform mt-0.5 ${
          value ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </div>
  );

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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Конфиденциальность</h1>
        </div>

        {error && <div className="text-red-500 text-sm mb-3">{error}</div>}
        {message && (
          <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl p-3 mb-3 text-sm">
            {message}
          </div>
        )}

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800 mb-4">
          <div className="px-4 py-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-sky-500 flex items-center justify-center text-white shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-900 dark:text-white">Кто может писать мне</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {me.privacy?.whoCanMessage === 'nobody' ? 'Никто' : 'Все пользователи'}
              </div>
            </div>
            <Toggle
              value={me.privacy?.whoCanMessage !== 'nobody'}
              onChange={() =>
                updatePrivacy({
                  whoCanMessage: me.privacy?.whoCanMessage === 'nobody' ? 'everyone' : 'nobody',
                })
              }
            />
          </div>

          <div className="px-4 py-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gray-400 flex items-center justify-center text-white shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-900 dark:text-white">Показывать «был(а) в сети»</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {me.privacy?.showLastSeen ? 'Включено' : 'Скрыто'}
              </div>
            </div>
            <Toggle
              value={me.privacy?.showLastSeen !== false}
              onChange={() => updatePrivacy({ showLastSeen: me.privacy?.showLastSeen === false })}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <div className="font-medium text-gray-900 dark:text-white">Чёрный список</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Заблокированные не могут писать вам
            </div>
          </div>

          <div className="p-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && findAndBlock()}
                placeholder="Username для блокировки"
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none text-sm"
              />
              <button
                onClick={findAndBlock}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
              >
                Заблокировать
              </button>
            </div>
          </div>

          {(!me.blacklist || me.blacklist.length === 0) ? (
            <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-600 text-sm">
              Чёрный список пуст
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {me.blacklist.map((u) => (
                <div key={u.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white font-bold shrink-0">
                    {u.displayName[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white truncate">{u.displayName}</div>
                    <div className="text-xs text-gray-500">@{u.username}</div>
                  </div>
                  <button
                    onClick={() => unblock(u.id)}
                    className="text-telegram-blue text-sm hover:underline shrink-0"
                  >
                    Разблокировать
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
