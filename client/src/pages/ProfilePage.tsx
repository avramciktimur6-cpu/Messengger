import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

export default function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio || '');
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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Профиль</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-telegram-blue to-telegram-dark h-24" />
          <div className="px-6 pb-6">
            <div className="flex items-end gap-4 -mt-12 mb-4">
              <div className="w-24 h-24 rounded-full bg-telegram-blue border-4 border-white dark:border-gray-900 flex items-center justify-center text-white font-bold text-3xl shrink-0">
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  user.displayName[0]?.toUpperCase()
                )}
              </div>
              {user.isPremium && (
                <span className="text-yellow-500 text-2xl mb-2">★</span>
              )}
            </div>

            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Имя
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-telegram-blue outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    О себе
                  </label>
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
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {user.displayName}
                  </h2>
                  <button
                    onClick={() => setEditing(true)}
                    className="text-telegram-blue text-sm font-medium hover:underline"
                  >
                    Редактировать
                  </button>
                </div>
                <div className="text-gray-500 dark:text-gray-400 mb-3">@${user.username}</div>
                {user.bio && (
                  <p className="text-gray-700 dark:text-gray-300 mb-4">{user.bio}</p>
                )}
                <div className="text-sm text-gray-400 dark:text-gray-500">
                  На Messenger с {new Date(user.createdAt).toLocaleDateString('ru-RU')}
                </div>
              </div>
            )}
          </div>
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
