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

type Tab = 'all' | 'in' | 'out';

export default function StarsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [balance, setBalance] = useState(user?.starsBalance || 0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tab, setTab] = useState<Tab>('all');
  const [showPackages, setShowPackages] = useState(false);
  const [showSend, setShowSend] = useState(false);
  const [sendUsername, setSendUsername] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [sendRecipient, setSendRecipient] = useState<{ id: number; username: string } | null>(null);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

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
      setMessage(`Баланс пополнен на ${amount} ⭐`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка покупки');
    } finally {
      setBuying(false);
    }
  };

  const findRecipient = async () => {
    if (!sendUsername.trim()) return;
    setError('');
    try {
      const res = await fetch(`/api/users/search?username=${encodeURIComponent(sendUsername.trim())}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (data.length === 0) {
        setError('Пользователь не найден');
        setSendRecipient(null);
      } else {
        setSendRecipient(data[0]);
        setError('');
      }
    } catch {
      setError('Ошибка поиска');
    }
  };

  const sendStars = async () => {
    if (!sendRecipient || !sendAmount) {
      setError('Выберите получателя и сумму');
      return;
    }
    setBuying(true);
    setError('');
    try {
      const data = await api.post('/stars/send', {
        toUserId: sendRecipient.id,
        amount: Number(sendAmount),
      });
      setBalance(data.fromUser.starsBalance);
      setMessage(`Отправлено ${sendAmount} ⭐ пользователю @${sendRecipient.username}`);
      setShowSend(false);
      setSendUsername('');
      setSendAmount('');
      setSendRecipient(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка отправки');
    } finally {
      setBuying(false);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  const getTxIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'purchase': return '💳';
      case 'send': return '📤';
      case 'receive': return '📥';
      case 'premium': return '👑';
      case 'gift': return '🎁';
      case 'sale': return '💰';
    }
  };

  const filtered = transactions.filter((t) => {
    if (tab === 'all') return true;
    if (tab === 'in') return t.amount > 0;
    return t.amount < 0;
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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Звёзды Messenger</h1>
        </div>

        {error && <div className="text-red-500 text-sm mb-3">{error}</div>}
        {message && (
          <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl p-3 mb-3 text-sm">
            {message}
          </div>
        )}

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 text-center mb-4">
          <div className="text-6xl mb-2">⭐</div>
          <div className="text-4xl font-bold text-gray-900 dark:text-white mb-1">{balance.toLocaleString('ru-RU')}</div>
          <div className="text-gray-500 dark:text-gray-400 mb-4">Ваш баланс</div>
          <div className="flex gap-3 justify-center mb-3">
            <button
              onClick={() => setShowPackages(!showPackages)}
              className="px-6 py-2.5 bg-telegram-blue text-white rounded-full font-medium hover:bg-telegram-dark transition"
            >
              ＋ Пополнить
            </button>
            <button
              onClick={() => document.getElementById('transactions')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-2.5 bg-telegram-blue text-white rounded-full font-medium hover:bg-telegram-dark transition"
            >
              📊 Статистика
            </button>
          </div>
          <button
            onClick={() => setShowSend(!showSend)}
            className="text-telegram-blue text-sm font-medium hover:underline"
          >
            👥 Подарить звёзды друзьям
          </button>
        </div>

        {showPackages && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-4">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Пополнить баланс</h3>
            <div className="grid grid-cols-2 gap-3">
              {starPackages.map((pkg) => (
                <button
                  key={pkg.amount}
                  onClick={() => handleBuy(pkg.amount)}
                  disabled={buying}
                  className="rounded-xl p-3 text-left hover:shadow-md transition disabled:opacity-50 border border-gray-200 dark:border-gray-700"
                >
                  <div className="text-2xl mb-1">⭐</div>
                  <div className="font-bold text-gray-900 dark:text-white">
                    +{pkg.amount.toLocaleString('ru-RU')}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{pkg.label}</div>
                  <div className="text-telegram-blue font-bold mt-1 text-sm">
                    {pkg.price.toLocaleString('ru-RU')} ₽
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {showSend && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-4">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Подарить звёзды</h3>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={sendUsername}
                onChange={(e) => {
                  setSendUsername(e.target.value);
                  setSendRecipient(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && findRecipient()}
                placeholder="Username получателя"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none text-sm"
              />
              <button
                onClick={findRecipient}
                className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm"
              >
                Найти
              </button>
            </div>
            {sendRecipient && (
              <div className="text-green-600 dark:text-green-400 text-sm mb-2">
                ✓ @{sendRecipient.username}
              </div>
            )}
            <input
              type="number"
              value={sendAmount}
              onChange={(e) => setSendAmount(e.target.value)}
              placeholder="Количество звёзд"
              min={1}
              className="w-full px-3 py-2 mb-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none text-sm"
            />
            <button
              onClick={sendStars}
              disabled={buying || !sendRecipient}
              className="w-full py-2.5 bg-telegram-blue text-white rounded-xl font-medium hover:bg-telegram-dark disabled:opacity-50"
            >
              {buying ? 'Отправка...' : 'Отправить'}
            </button>
          </div>
        )}

        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 mb-4 flex items-center gap-3 text-white">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl shrink-0">🎁</div>
          <div className="flex-1">
            <div className="font-bold flex items-center gap-2">
              Заработать звёзды
              <span className="text-xs bg-white/30 px-2 py-0.5 rounded-full">NEW</span>
            </div>
            <div className="text-sm text-white/80">Делитесь ссылками и получайте звёзды</div>
          </div>
          <span>›</span>
        </div>

        <div id="transactions">
          <div className="bg-white dark:bg-gray-900 rounded-full p-1 flex mb-4">
            {(
              [
                { id: 'all', label: 'Все операции' },
                { id: 'in', label: 'Зачисления' },
                { id: 'out', label: 'Списания' },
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

          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.length === 0 ? (
              <div className="px-6 py-10 text-center text-gray-400 dark:text-gray-600">
                <p>Пока нет операций</p>
              </div>
            ) : (
              filtered.map((tx) => (
                <div key={tx.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xl shrink-0">
                    {getTxIcon(tx.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-gray-900 dark:text-white truncate">{tx.description}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">{formatDate(tx.createdAt)}</div>
                  </div>
                  <div className={`font-bold shrink-0 flex items-center gap-1 ${tx.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {tx.amount >= 0 ? '+' : ''}{tx.amount}
                    <span>⭐</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <p className="text-xs text-center text-gray-400 dark:text-gray-600 mt-6">
          Демо-версия. Реальные платежи не производятся.
        </p>
      </div>
    </div>
  );
}
