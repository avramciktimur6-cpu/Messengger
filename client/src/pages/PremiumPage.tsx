import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

const features = [
  { title: 'Неограниченные чаты', description: 'Создавайте сколько угодно групп и каналов', icon: '💬' },
  { title: '2GB для файлов', description: 'Загружайте файлы до 2 ГБ каждый', icon: '📁' },
  { title: 'Ускоренная загрузка', description: 'Высокоскоростная передача медиа', icon: '⚡' },
  { title: 'Эксклюзивные стикеры', description: 'Уникальные стикеры Premium', icon: '😀' },
  { title: 'Без рекламы', description: 'Полное отсутствие рекламы', icon: '🚫' },
  { title: 'Профиль со звездой', description: 'Золотая звезда рядом с именем', icon: '⭐' },
  { title: 'Ответы на сообщения', description: 'Цитируйте сообщения в ответах', icon: '↩️' },
  { title: 'Папки чатов', description: 'Организуйте чаты по папкам', icon: '📂' },
];

const PREMIUM_COST = 500;

export default function PremiumPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [balance, setBalance] = useState(user?.starsBalance || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get('/stars/balance').then((d) => setBalance(d.starsBalance)).catch(() => {});
  }, []);

  const handleSubscribe = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.post('/stars/premium', {});
      setSuccess(true);
      localStorage.setItem('user', JSON.stringify(data.user));
      setBalance(data.user.starsBalance);
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  const canAfford = balance >= PREMIUM_COST;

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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Messenger Premium</h1>
        </div>

        <div className="bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-500 rounded-3xl p-8 text-white text-center mb-6">
          <div className="text-6xl mb-4">⭐</div>
          <h2 className="text-3xl font-bold mb-2">Messenger Premium</h2>
          <p className="text-white/80">Все возможности без ограничений</p>
          <div className="mt-4 inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2">
            <span>Баланс:</span>
            <span className="font-bold">{balance.toLocaleString('ru-RU')} ⭐</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm p-6 mb-6">
          <div className="grid gap-4">
            {features.map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">{f.title}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{f.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm p-6 mb-6 text-center">
          <div className="flex items-baseline justify-center gap-2 mb-2">
            <span className="text-4xl">⭐</span>
            <span className="text-4xl font-bold text-gray-900 dark:text-white">{PREMIUM_COST}</span>
            <span className="text-gray-500 dark:text-gray-400">/ навсегда</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Единоразовая оплата звёздами</p>
        </div>

        {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}
        {success && (
          <div className="text-green-500 text-sm mb-4 text-center">
            ✓ Premium активирован! Перезагрузка...
          </div>
        )}

        {user?.isPremium ? (
          <div className="w-full py-4 bg-green-500 text-white rounded-2xl font-bold text-lg text-center">
            ✓ Premium активен
          </div>
        ) : (
          <>
            <button
              onClick={handleSubscribe}
              disabled={loading || !canAfford}
              className="w-full py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-2xl font-bold text-lg hover:opacity-90 transition disabled:opacity-50 mb-4"
            >
              {loading ? 'Активация...' : canAfford ? `Активировать за ${PREMIUM_COST} ⭐` : 'Недостаточно звёзд'}
            </button>
            {!canAfford && (
              <button
                onClick={() => navigate('/stars')}
                className="w-full py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-2xl font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition"
              >
                Пополнить баланс звёзд
              </button>
            )}
          </>
        )}
        <p className="text-xs text-center text-gray-400 mt-4">
          Демо-версия. Реальные платежи не производятся.
        </p>
      </div>
    </div>
  );
}
