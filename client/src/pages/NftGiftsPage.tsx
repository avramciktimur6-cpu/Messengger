import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { NftGift } from '@messenger/shared';
import { api } from '../services/api';

const rarityColors = {
  common: 'border-gray-300 dark:border-gray-600',
  rare: 'border-blue-400 dark:border-blue-500',
  epic: 'border-purple-400 dark:border-purple-500',
  legendary: 'border-yellow-400 dark:border-yellow-500',
};

const rarityGradients = {
  common: 'from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900',
  rare: 'from-blue-50 via-indigo-50 to-blue-100 dark:from-blue-900/40 dark:to-indigo-900/40',
  epic: 'from-purple-50 via-fuchsia-50 to-purple-100 dark:from-purple-900/40 dark:to-fuchsia-900/40',
  legendary: 'from-amber-50 via-orange-50 to-yellow-100 dark:from-amber-900/40 dark:to-orange-900/40',
};

const rarityGlows = {
  common: 'bg-gray-400/40',
  rare: 'bg-blue-400/40',
  epic: 'bg-purple-400/40',
  legendary: 'bg-amber-400/50',
};

const rarityLabels = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

export default function NftGiftsPage() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<NftGift[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [username, setUsername] = useState('');
  const [recipient, setRecipient] = useState<{ id: number; username: string; displayName: string } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/stars/gifts').then(setCatalog).catch((err) => setError(err.message));
  }, []);

  const cartItems = Object.entries(cart)
    .map(([giftId, quantity]) => ({
      gift: catalog.find((g) => g.id === giftId)!,
      quantity,
    }))
    .filter((i) => i.gift);

  const total = cartItems.reduce((s, i) => s + i.gift.price * i.quantity, 0);
  const totalCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  const addToCart = (giftId: string) => {
    setCart((prev) => ({ ...prev, [giftId]: (prev[giftId] || 0) + 1 }));
  };

  const setQuantity = (giftId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => {
        const next = { ...prev };
        delete next[giftId];
        return next;
      });
    } else {
      setCart((prev) => ({ ...prev, [giftId]: Math.min(99, quantity) }));
    }
  };

  const findRecipient = async () => {
    if (!username.trim()) return;
    setError('');
    try {
      const res = await fetch(`/api/users/search?username=${encodeURIComponent(username.trim())}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (data.length === 0) {
        setError('Пользователь не найден');
        setRecipient(null);
      } else {
        setRecipient(data[0]);
        setError('');
      }
    } catch {
      setError('Ошибка поиска');
    }
  };

  const sendGifts = async () => {
    if (!recipient) {
      setError('Выберите получателя');
      return;
    }
    if (cartItems.length === 0) {
      setError('Выберите хотя бы один подарок');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await api.post('/stars/gift', {
        toUserId: recipient.id,
        items: cartItems.map((i) => ({ giftId: i.gift.id, quantity: i.quantity })),
      });
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...storedUser, ...data.fromUser }));
      navigate(`/?chat=${data.chatId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка отправки');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Подарки</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Выберите несколько подарков и отправьте одним разом
            </p>
          </div>
        </div>

        {error && <div className="text-red-500 text-sm mb-3">{error}</div>}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
          {catalog.map((gift) => {
            const inCart = cart[gift.id] || 0;
            return (
              <div
                key={gift.id}
                className={`bg-gradient-to-br ${rarityGradients[gift.rarity]} rounded-2xl border-2 ${rarityColors[gift.rarity]} p-3 text-center relative hover:shadow-lg transition`}
              >
                {inCart > 0 && (
                  <span className="absolute top-2 right-2 bg-telegram-blue text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {inCart}
                  </span>
                )}
                <div className="relative mb-2 py-2">
                  <div className={`absolute inset-0 m-auto w-16 h-16 rounded-full blur-2xl ${rarityGlows[gift.rarity]}`} />
                  <div className="text-6xl relative drop-shadow-lg">{gift.image}</div>
                </div>
                <div className="font-bold text-sm text-gray-900 dark:text-white mb-0.5">{gift.name}</div>
                <div
                  className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-2 ${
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
                <div className="text-telegram-blue font-bold text-sm mb-2">
                  {gift.price.toLocaleString('ru-RU')} ⭐
                </div>
                <button
                  onClick={() => addToCart(gift.id)}
                  className="w-full py-1.5 bg-telegram-blue text-white text-sm rounded-lg hover:bg-telegram-dark transition"
                >
                  + В корзину
                </button>
              </div>
            );
          })}
        </div>

        {cartItems.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-4">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">
              Корзина ({totalCount} шт. · {total.toLocaleString('ru-RU')} ⭐)
            </h3>
            <div className="space-y-2 mb-4">
              {cartItems.map(({ gift, quantity }) => (
                <div key={gift.id} className="flex items-center gap-3">
                  <span className="text-2xl">{gift.image}</span>
                  <span className="flex-1 text-sm text-gray-900 dark:text-white">{gift.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuantity(gift.id, quantity - 1)}
                      className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-medium text-gray-900 dark:text-white">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(gift.id, quantity + 1)}
                      className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm text-telegram-blue font-medium w-20 text-right">
                    {(gift.price * quantity).toLocaleString('ru-RU')} ⭐
                  </span>
                </div>
              ))}
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Получатель
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setRecipient(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && findRecipient()}
                placeholder="username без @"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none text-sm"
              />
              <button
                onClick={findRecipient}
                className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm"
              >
                Найти
              </button>
            </div>
            {recipient && (
              <div className="text-green-600 dark:text-green-400 text-sm mb-2">
                ✓ {recipient.displayName} (@{recipient.username})
              </div>
            )}

            <button
              onClick={sendGifts}
              disabled={loading || !recipient}
              className="w-full py-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading
                ? 'Отправка...'
                : `Подарить ${totalCount} шт. за ${total.toLocaleString('ru-RU')} ⭐`}
            </button>
          </div>
        )}

        <p className="text-center text-gray-400 dark:text-gray-600 text-sm">
          Демо-каталог. Реальные платежи не производятся.
        </p>
      </div>
    </div>
  );
}
