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

  const securityRows = [
    { icon: '🛡', iconBg: 'bg-gray-500', title: 'Облачный пароль', value: 'Выкл.' },
    { icon: '⏱', iconBg: 'bg-gray-500', title: 'Автоудаление сообщений', value: 'Выкл.' },
    { icon: '🔒', iconBg: 'bg-gray-500', title: 'Код-пароль', value: 'Выкл.' },
    { icon: '🔑', iconBg: 'bg-gray-500', title: 'Ключи доступа', value: '0' },
    {
      icon: '✉',
      iconBg: 'bg-gray-500',
      title: 'Почта для входа',
      value: me.email || 'не указана',
      action: () => navigate('/profile'),
    },
    {
      icon: '✋',
      iconBg: 'bg-gray-500',
      title: 'Чёрный список',
      value: String(me.blacklist?.length || 0),
      action: () =>
        document.getElementById('blacklist-section')?.scrollIntoView({ behavior: 'smooth' }),
    },
    { icon: '🖥', iconBg: 'bg-gray-500', title: 'Устройства', value: '1' },
  ];

  const privacyRows = [
    {
      title: 'Время захода',
      value: me.privacy?.showLastSeen === false ? 'Никто' : 'Все',
      action: () => updatePrivacy({ showLastSeen: me.privacy?.showLastSeen === false }),
    },
    { title: 'Фотографии профиля', value: 'Все' },
    { title: 'Пересылка сообщений', value: 'Никто' },
    { title: 'Звонки', value: 'Все' },
    { title: 'Голосовые сообщения', value: 'Все', premium: true },
    {
      title: 'Сообщения',
      value: me.privacy?.whoCanMessage === 'nobody' ? 'Никто' : 'Все',
      premium: true,
      action: () =>
        updatePrivacy({
          whoCanMessage: me.privacy?.whoCanMessage === 'nobody' ? 'everyone' : 'nobody',
        }),
    },
    { title: 'День рождения', value: 'Контакты' },
    { title: 'Подарки', value: 'Все' },
    { title: 'О себе', value: 'Все' },
    { title: 'Сохранённая музыка', value: 'Все' },
    { title: 'Приглашения', value: 'Контакты и Premium' },
  ];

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

        <div className="mb-4">
          <div className="px-2 pb-1 text-xs font-medium text-telegram-blue">Безопасность</div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
            {securityRows.map((row, i) => (
              <button
                key={i}
                onClick={row.action}
                className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                <div
                  className={`w-9 h-9 rounded-full ${row.iconBg} flex items-center justify-center text-white shrink-0`}
                >
                  <span className="text-lg">{row.icon}</span>
                </div>
                <span className="flex-1 text-gray-900 dark:text-white">{row.title}</span>
                <span className="text-telegram-blue shrink-0">{row.value}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 px-2 mt-2">
            Посмотреть список устройств, на которых ваш аккаунт авторизован в приложении Messenger.
          </p>
        </div>

        <div className="mb-4">
          <div className="px-2 pb-1 text-xs font-medium text-telegram-blue">Конфиденциальность</div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
            {privacyRows.map((row, i) => (
              <button
                key={i}
                onClick={row.action}
                className="w-full px-4 py-3 flex items-center text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                <span className="flex-1 text-gray-900 dark:text-white flex items-center gap-2">
                  {row.title}
                  {row.premium && <span className="text-purple-500">★</span>}
                </span>
                <span className="text-telegram-blue shrink-0 ml-2">{row.value}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 px-2 mt-2">
            Вы можете выбрать, кому разрешаете приглашать вас в группы и каналы.
          </p>
        </div>

        <div id="blacklist-section" className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden mb-4">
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

        <button className="w-full bg-white dark:bg-gray-900 rounded-2xl px-4 py-4 text-left text-red-500 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition">
          Удалить мой аккаунт
        </button>
      </div>
    </div>
  );
}
