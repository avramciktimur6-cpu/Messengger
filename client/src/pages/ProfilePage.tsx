import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Gift } from '@messenger/shared';

type Tab = 'posts' | 'gifts';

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
  const [giftMessage, setGiftMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio || '');
      setBirthDate(user.birthDate || '');
      api.get(`/users/${user.id}/gifts`).then(setGifts).catch(() => {});
    }
  }, [user?.id]);

  if (!user) return null;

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

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const updated = await api.request('/users/me', {
          method: 'PATCH',
          body: JSON.stringify({ avatar: reader.result }),
        });
        localStorage.setItem('user', JSON.stringify(updated));
        window.location.reload();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки фото');
      }
    };
    reader.readAsDataURL(file);
  };

  const sellGift = async (gift: Gift) => {
    const price = gift.sellPrice ?? 0;
    if (!window.confirm(`Продать «${gift.giftName}» за ${price} ⭐?`)) return;
    setError('');
    try {
      const data = await api.post('/stars/sell-gift', { giftId: gift.id });
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...storedUser, ...data.user }));
      const giftsData = await api.get(`/users/${user.id}/gifts`);
      setGifts(giftsData);
      setGiftMessage(`«${data.soldName}» продан за ${data.soldPrice} ⭐`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка продажи');
    }
  };

  const upgradeGift = async (gift: Gift) => {
    if (!window.confirm(`Улучшить «${gift.giftName}»? Шанс успеха 50%. Цена может вырасти от 50 до 9000 ⭐.`)) return;
    setError('');
    try {
      const data = await api.post('/stars/upgrade-gift', { giftId: gift.id });
      const giftsData = await api.get(`/users/${user.id}/gifts`);
      setGifts(giftsData);
      if (data.success) {
        setGiftMessage(`Успех! «${data.giftName}» улучшен: новая цена ${data.newPrice.toLocaleString('ru-RU')} ⭐`);
      } else {
        setGiftMessage(`Не повезло! «${data.giftName}» не улучшился. Попробуйте ещё раз.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка улучшения');
    }
  };

  const formatBirthDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  const infoRows = [
    { value: user.bio || '—', label: 'О себе' },
    { value: `@${user.username}`, label: 'Имя пользователя' },
    {
      value: user.birthDate ? `${formatBirthDate(user.birthDate)}` : '—',
      label: 'День рождения',
    },
    { value: `${user.starsBalance ?? 0} ⭐`, label: 'Звёзды' },
    { value: user.email || 'не указана', label: 'Почта для входа' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Профиль</h1>
          <div className="w-9" />
        </div>

        <div className="flex flex-col items-center mb-4">
          <div className="w-28 h-28 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold text-4xl shrink-0 overflow-hidden mb-3">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              user.displayName.replace('[OWNER] ', '')[0]?.toUpperCase()
            )}
          </div>
          <div className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 text-center">
            {user.displayName}
            {user.isPremium && <span className="text-yellow-500">★</span>}
          </div>
          <div className="text-telegram-blue text-sm">@{user.username}</div>
          <div className="text-gray-400 text-xs mt-1 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {user.privacy?.showLastSeen === false ? 'скрыл(а) время захода' : 'в сети'}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-white dark:bg-gray-900 rounded-2xl py-3 flex flex-col items-center gap-1 hover:shadow-md transition"
          >
            <span className="text-2xl">📷</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Выбрать фото</span>
          </button>
          <button
            onClick={() => setEditing(!editing)}
            className="bg-white dark:bg-gray-900 rounded-2xl py-3 flex flex-col items-center gap-1 hover:shadow-md transition"
          >
            <span className="text-2xl">✏️</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Изменить</span>
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="bg-white dark:bg-gray-900 rounded-2xl py-3 flex flex-col items-center gap-1 hover:shadow-md transition"
          >
            <span className="text-2xl">⚙️</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Настройки</span>
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatar}
          className="hidden"
        />

        {editing && (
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
        )}

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden mb-4 divide-y divide-gray-100 dark:divide-gray-800">
          {infoRows.map((row, i) => (
            <div key={i} className="px-4 py-3">
              <div className="text-gray-900 dark:text-white">{row.value}</div>
              <div className="text-xs text-gray-400 dark:text-gray-500">{row.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-full p-1 flex mb-4">
          {(
            [
              { id: 'posts', label: 'Публикации' },
              { id: 'gifts', label: 'Подарки' },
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

        {tab === 'gifts' ? (
          <>
            {giftMessage && (
              <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl p-3 mb-3 text-sm">
                {giftMessage}
              </div>
            )}
            {error && <div className="text-red-500 text-sm mb-3">{error}</div>}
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
                    <div className="text-xs text-gray-400 dark:text-gray-500 mb-2">
                      {formatDateTime(gift.createdAt)}
                    </div>
                    {gift.upgraded ? (
                      <div className="text-xs text-green-500 font-bold mb-1">✓ Улучшен</div>
                    ) : (
                      (gift.unitPrice ?? 0) >= 150 && (
                        <button
                          onClick={() => upgradeGift(gift)}
                          className="w-full py-1.5 bg-purple-500 hover:bg-purple-600 text-white text-xs font-bold rounded-lg transition mb-1"
                        >
                          Улучшить (50%)
                        </button>
                      )
                    )}
                    <button
                      onClick={() => sellGift(gift)}
                      className="w-full py-1.5 bg-amber-400 hover:bg-amber-500 text-white text-xs font-bold rounded-lg transition"
                    >
                      Продать за {gift.sellPrice ?? 0} ⭐
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl px-6 py-10 text-center text-gray-400 dark:text-gray-600">
            <p>Публикаций пока нет</p>
            <button
              onClick={() => navigate('/gifts')}
              className="mt-3 px-6 py-2 bg-telegram-blue text-white rounded-full font-medium"
            >
              ＋ Добавить
            </button>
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
