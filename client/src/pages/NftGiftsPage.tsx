import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NftGift } from '@messenger/shared';
import { api } from '../services/api';

const gifts: NftGift[] = [
  { id: '1', name: 'Шоколадный торт', description: 'Сладкий подарок для друга', image: '🍰', price: 15, rarity: 'common' },
  { id: '2', name: 'Цветок удачи', description: 'Приносит удачу в делах', image: '🌸', price: 50, rarity: 'common' },
  { id: '3', name: 'Котик-снайпер', description: 'Милый кот с прицелом', image: '😼', price: 150, rarity: 'rare' },
  { id: '4', name: 'Космическая ракета', description: 'Путешествие к звёздам', image: '🚀', price: 500, rarity: 'epic' },
  { id: '5', name: 'Золотое сердце', description: 'Эксклюзивный подарок с золотым сердцем', image: '💛', price: 1500, rarity: 'epic' },
  { id: '6', name: 'Дракон огненный', description: 'Легендарный дракон', image: '🐉', price: 5000, rarity: 'legendary' },
  { id: '7', name: 'Крылья феникса', description: 'Самый ценный подарок', image: '🐦‍🔥', price: 10000, rarity: 'legendary' },
];

const rarityColors = {
  common: 'border-gray-300 dark:border-gray-600',
  rare: 'border-blue-400 dark:border-blue-500',
  epic: 'border-purple-400 dark:border-purple-500',
  legendary: 'border-yellow-400 dark:border-yellow-500',
};

const rarityLabels = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

export default function NftGiftsPage() {
  const navigate = useNavigate();
  const [selectedGift, setSelectedGift] = useState<NftGift | null>(null);
  const [username, setUsername] = useState('');
  const [recipientId, setRecipientId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const findRecipient = async () => {
    if (!username.trim()) return;
    setError('');
    try {
      const res = await fetch(`/api/users/search?username=${encodeURIComponent(username)}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (data.length === 0) {
        setError('Пользователь не найден');
        setRecipientId(null);
      } else {
        setRecipientId(data[0].id);
        setError('');
      }
    } catch {
      setError('Ошибка поиска');
    }
  };

  const sendGift = async () => {
    if (!selectedGift || !recipientId) {
      setError('Выберите получателя');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/stars/gift', {
        toUserId: recipientId,
        giftId: selectedGift.id,
        giftName: selectedGift.name,
        giftImage: selectedGift.image,
        cost: selectedGift.price,
      });
      setSuccess(`Подарок «${selectedGift.name}» отправлен!`);
      setSelectedGift(null);
      setUsername('');
      setRecipientId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">NFT-Подарки</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Дарите коллекционные подарки друзьям за звёзды</p>
          </div>
        </div>

        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl p-3 mb-4 text-sm">
            {success}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {gifts.map((gift) => (
            <button
              key={gift.id}
              onClick={() => {
                setSelectedGift(gift);
                setError('');
                setSuccess('');
              }}
              className={`bg-white dark:bg-gray-900 rounded-2xl border-2 ${rarityColors[gift.rarity]} p-4 text-center hover:shadow-lg transition`}
            >
              <div className="text-6xl mb-3">{gift.image}</div>
              <div className="font-bold text-gray-900 dark:text-white mb-1">{gift.name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">{gift.description}</div>
              <div
                className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-3 ${
                  gift.rarity === 'legendary'
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    : gift.rarity === 'epic'
                      ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                      : gift.rarity === 'rare'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                }`}
              >
                {rarityLabels[gift.rarity]}
              </div>
              <div className="text-telegram-blue font-bold">{gift.price.toLocaleString('ru-RU')} ⭐</div>
            </button>
          ))}
        </div>

        <p className="text-center text-gray-400 dark:text-gray-600 text-sm mt-8">
          Демо-каталог. Реальные платежи не производятся.
        </p>
      </div>

      {selectedGift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-sm">
            <div className="text-center mb-4">
              <div className="text-6xl mb-2">{selectedGift.image}</div>
              <div className="font-bold text-gray-900 dark:text-white">{selectedGift.name}</div>
              <div className="text-telegram-blue font-bold">{selectedGift.price.toLocaleString('ru-RU')} ⭐</div>
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Получатель (имя пользователя)
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && findRecipient()}
                placeholder="username"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none text-sm"
              />
              <button
                onClick={findRecipient}
                className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm"
              >
                Найти
              </button>
            </div>
            {recipientId && (
              <div className="text-green-600 dark:text-green-400 text-sm mb-3">✓ Получатель найден</div>
            )}
            {error && <div className="text-red-500 text-sm mb-3">{error}</div>}

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedGift(null)}
                className="flex-1 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg"
              >
                Отмена
              </button>
              <button
                onClick={sendGift}
                disabled={loading || !recipientId}
                className="flex-1 py-2 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark disabled:opacity-50"
              >
                {loading ? 'Отправка...' : 'Подарить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
