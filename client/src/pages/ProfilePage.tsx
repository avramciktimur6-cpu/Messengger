import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Gift } from '@messenger/shared';

export default function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [gifts, setGifts] = useState<Gift[]>([]);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio || '');
      api.get(`/users/${user.id}/gifts`).then(setGifts).catch(() => {});
    }
  }, [user?.id]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const updated = await api.request('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ displayName, bio }),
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

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Профиль</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-telegram-blue via-sky-400 to-telegram-dark" />
          <div className="px-6 pb-6">
            <div className="flex items-end justify-between -mt-14 mb-4">
              <div className="w-28 h-28 rounded-full bg-telegram-blue border-4 border-white dark:border-gray-900 flex items-center justify-center text-white font-bold text-4xl shrink-0 overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  user.displayName[0]?.toUpperCase()
                )}
              </div>
              <div className="flex items-center gap-2 mb-2">
                {user.isPremium && (
                  <span className="text-yellow-500 text-2xl" title="Premium">★</span>
                )}
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="px-4 py-2 bg-telegram-blue text-white text-sm font-medium rounded-lg hover:bg-telegram-dark transition"
                  >
                    Изменить
                  </button>
                )}
              </div>
            </div>

            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Имя</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-telegram-blue outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">О себе</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    placeholder="Расскажите о себе..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-telegram-blue outline-none resize-none"
                  />
                </div>
                {error && <div className="text-red-500 text-sm">{error}</div>}
                <div className="flex gap-3">
                  <button
                    onClick={() => setEditing(false)}
                    className="flex-1 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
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
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  {user.displayName}
                  {user.isPremium && <span className="text-yellow-500 text-xl">★</span>}
                </h2>
                <div className="text-telegram-blue mb-3">@{user.username}</div>
                {user.bio && <p className="text-gray-700 dark:text-gray-300 mb-4">{user.bio}</p>}
                <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400 w-6">📅</span>
                    <span className="text-gray-500 dark:text-gray-400">
                      На Messenger с {formatDate(user.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400 w-6">⭐</span>
                    <span className="text-gray-500 dark:text-gray-400">
                      {user.starsBalance ?? 0} звёзд
                    </span>
                  </div>
                  {user.isPremium && user.premiumUntil && (
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-gray-400 w-6">👑</span>
                      <span className="text-gray-500 dark:text-gray-400">
                        Premium до {formatDate(user.premiumUntil)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm mt-4 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 dark:text-white">Подарки</h3>
            <span className="text-sm text-gray-400">{gifts.length}</span>
          </div>
          {gifts.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-400 dark:text-gray-600">
              <div className="text-4xl mb-2">🎁</div>
              <p>Подарков пока нет</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4">
              {gifts.map((gift) => (
                <div
                  key={gift.id}
                  className="rounded-xl border border-gray-200 dark:border-gray-700 p-3 text-center hover:shadow-md transition"
                >
                  <div className="text-5xl mb-2">{gift.giftImage}</div>
                  <div className="font-medium text-sm text-gray-900 dark:text-white mb-1">
                    {gift.giftName}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    от {gift.fromUser?.displayName || 'неизвестно'}
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    {formatDateTime(gift.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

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
