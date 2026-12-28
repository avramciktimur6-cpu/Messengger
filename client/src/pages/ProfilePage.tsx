import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Gift } from '@messenger/shared';

type Tab = 'posts' | 'gifts' | 'archive';

export default function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [birthDate, setBirthDate] = useState(user?.birthDate || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [tab, setTab] = useState<Tab>('gifts');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio || '');
      setBirthDate(user.birthDate || '');
      api.get(`/users/${user.id}/gifts`).then(setGifts).catch(() => {});
    }
  }, [user?.id]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const updated = await api.request('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ displayName, bio, birthDate: birthDate || null }),
      });
      localStorage.setItem('user', JSON.stringify(updated));
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const formatBirthDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  };

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  const infoRows = [
    {
      icon: '@',
      iconBg: 'bg-sky-500',
      value: `@${user.username}`,
      label: 'Имя пользователя',
      extra: null,
    },
    {
      icon: 'i',
      iconBg: 'bg-gray-400',
      value: user.bio || '—',
      label: 'О себе',
      extra: null,
    },
    {
      icon: '🎂',
      iconBg: 'bg-purple-500',
      value: user.birthDate ? formatBirthDate(user.birthDate) : '—',
      label: 'День рождения',
      extra: null,
    },
    {
      icon: '⭐',
      iconBg: 'bg-amber-400',
      value: `${user.starsBalance ?? 0} звёзд`,
      label: 'Баланс',
      extra: null,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
            >
              <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Мой профиль</h1>
          </div>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
              title="Редактировать"
            >
              <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 mb-4 px-2">
          <div className="w-20 h-20 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold text-3xl shrink-0 overflow-hidden">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              user.displayName[0]?.toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 truncate">
              {user.displayName}
              {user.isPremium && <span className="text-yellow-500">★</span>}
            </div>
            <div className="text-telegram-blue text-sm">@{user.username}</div>
            <div className="text-gray-400 text-xs mt-0.5 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              был(а) недавно
            </div>
          </div>
        </div>

        {editing ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 space-y-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Имя</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">О себе</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">День рождения</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none"
              />
            </div>
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <div className="flex gap-3">
              <button
                onClick={() => setEditing(false)}
                className="flex-1 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg"
              >
                Отмена
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark disabled:opacity-50"
              >
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden mb-4">
            {infoRows.map((row, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 px-4 py-3 ${
                  i > 0 ? 'border-t border-gray-100 dark:border-gray-800' : ''
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full ${row.iconBg} flex items-center justify-center text-white font-bold shrink-0`}
                >
                  {row.icon === 'i' ? (
                    <span className="italic font-serif">i</span>
                  ) : (
                    <span className="text-lg">{row.icon}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-gray-900 dark:text-white truncate">{row.value}</div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">{row.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white dark:bg-gray-900 rounded-full p-1 flex mb-4">
          {(
            [
              { id: 'posts', label: 'Публикации' },
              { id: 'gifts', label: 'Подарки' },
              { id: 'archive', label: 'Архив историй' },
            ] as { id: Tab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2 rounded-full text-sm font-medium transition ${
                tab === t.id
                  ? 'bg-telegram-light dark:bg-gray-800 text-telegram-blue'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'gifts' && (
          <>
            <div className="flex gap-2 mb-3 overflow-x-auto">
              <span className="px-3 py-1 bg-telegram-blue text-white rounded-full text-xs shrink-0">Все</span>
              {['😀', '😂', '❤️'].map((e) => (
                <span
                  key={e}
                  className="px-3 py-1 bg-white dark:bg-gray-900 rounded-full text-sm shrink-0 border border-gray-200 dark:border-gray-700"
                >
                  {e}
                </span>
              ))}
            </div>
            {gifts.length === 0 ? (
              <div className="bg-white dark:bg-gray-900 rounded-2xl px-6 py-10 text-center text-gray-400 dark:text-gray-600">
                <div className="text-4xl mb-2">🎁</div>
                <p>Подарков пока нет</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {gifts.map((gift) => (
                  <div
                    key={gift.id}
                    className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-3 text-center hover:shadow-md transition"
                  >
                    <div className="text-5xl mb-2">{gift.giftImage}</div>
                    <div className="font-medium text-xs text-gray-900 dark:text-white truncate">
                      {gift.giftName}
                      {gift.quantity && gift.quantity > 1 ? ` x${gift.quantity}` : ''}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      от {gift.fromUser?.displayName || '—'}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">
                      {formatDateTime(gift.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab !== 'gifts' && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl px-6 py-10 text-center text-gray-400 dark:text-gray-600">
            <p>Раздел скоро появится</p>
          </div>
        )}

        {!user.isPremium && (
          <button
            onClick={() => navigate('/premium')}
            className="w-full mt-4 p-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition"
          >
            <span>⭐</span> Получить Premium
          </button>
        )}
      </div>
    </div>
  );
}
