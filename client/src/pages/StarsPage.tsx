import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Transaction } from '@messenger/shared';

const starPackages = [
  { amount: 100, price: 99, label: 'Маленький' },
  { amount: 500, price: 399, label: 'Средний' },
  { amount: 1200, price: 899, label: 'Большой' },
  { amount: 3000, price: 1999, label: 'Огромный' },
  { amount: 10000, price: 4999, label: 'Колоссальный' },
  { amount: 150000, price: 49999, label: 'Легендарный' },
];

export default function StarsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [balance, setBalance] = useState(user?.starsBalance || 0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [balanceData, txData] = await Promise.all([
        api.get('/stars/balance'),
        api.get('/stars/transactions'),
      ]);
      setBalance(balanceData.starsBalance);
      setTransactions(txData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBuy = async (amount: number) => {
    setBuying(true);
    setError('');
    try {
      const data = await api.post('/stars/buy', { amount });
      setBalance(data.user.starsBalance);
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...storedUser, starsBalance: data.user.starsBalance }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка покупки');
    } finally {
      setBuying(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTxIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'purchase': return '💳';
      case 'send': return '📤';
      case 'receive': return '📥';
      case 'premium': return '⭐';
      case 'gift': return '🎁';
    }
  };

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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Звёзды</h1>
        </div>

        <div className="bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-500 rounded-3xl p-6 text-white text-center mb-6">
          <div className="text-5xl mb-2">⭐</div>
          <div className="text-4xl font-bold mb-1">{balance.toLocaleString('ru-RU')}</div>
          <div className="text-white/80">Ваш баланс звёзд</div>
        </div>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Пополнить баланс</h2>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {starPackages.map((pkg) => (
            <button
              key={pkg.amount}
              onClick={() => handleBuy(pkg.amount)}
              disabled={buying}
              className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-left hover:shadow-lg transition disabled:opacity-50 border border-gray-200 dark:border-gray-700"
            >
              <div className="text-2xl mb-1">⭐</div>
              <div className="font-bold text-gray-900 dark:text-white text-lg">
                +{pkg.amount.toLocaleString('ru-RU')}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{pkg.label}</div>
              <div className="text-telegram-blue font-bold mt-1">{pkg.price.toLocaleString('ru-RU')} ₽</div>
            </button>
          ))}
        </div>

        {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}

        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">История операций</h2>
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm overflow-hidden">
          {transactions.length === 0 ? (
            <div className="p-8 text-center text-gray-400 dark:text-gray-600">
              <p>Пока нет операций</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="px-4 py-3 flex items-center gap-3">
                  <span className="text-2xl">{getTxIcon(tx.type)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-900 dark:text-white truncate">{tx.description}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">{formatDate(tx.createdAt)}</div>
                  </div>
                  <div className={`font-bold shrink-0 ${tx.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {tx.amount >= 0 ? '+' : ''}{tx.amount} ⭐
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs text-center text-gray-400 dark:text-gray-600 mt-6">
          Демо-версия. Реальные платежи не производятся.
        </p>
      </div>
    </div>
  );
}
