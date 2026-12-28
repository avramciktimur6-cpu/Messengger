import { useState } from 'react';

interface Props {
  onClose: () => void;
  onCreate: (type: 'private' | 'group' | 'channel', name: string, memberIds: number[]) => Promise<void>;
}

export default function NewChatModal({ onClose, onCreate }: Props) {
  const [type, setType] = useState<'private' | 'group' | 'channel'>('private');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [memberId, setMemberId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const searchUser = async () => {
    if (!username.trim()) return;
    setError('');
    try {
      const res = await fetch(`/api/users/search?username=${encodeURIComponent(username)}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (data.length === 0) {
        setError('Пользователь не найден');
        setMemberId(null);
      } else {
        setMemberId(data[0].id);
        setError('');
      }
    } catch {
      setError('Ошибка поиска');
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (type === 'private' && !memberId) {
      setError('Найдите пользователя');
      return;
    }
    if (type !== 'private' && !name.trim()) {
      setError('Введите название');
      return;
    }
    setLoading(true);
    try {
      const memberIds = type === 'private' ? [memberId!] : [];
      await onCreate(type, name, memberIds);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать чат');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Новый чат</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          {(['private', 'group', 'channel'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${
                type === t
                  ? 'bg-telegram-blue text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {t === 'private' ? 'Личный' : t === 'group' ? 'Группа' : 'Канал'}
            </button>
          ))}
        </div>

        {type === 'private' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Найти по имени пользователя
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchUser()}
                  placeholder="username"
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-telegram-blue outline-none"
                />
                <button
                  onClick={searchUser}
                  className="px-4 py-2 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark transition"
                >
                  Найти
                </button>
              </div>
              {memberId && (
                <div className="mt-2 p-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg text-sm">
                  ✓ Пользователь найден (ID: {memberId})
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {type === 'group' ? 'Название группы' : 'Название канала'}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'group' ? 'Моя группа' : 'Мой канал'}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-telegram-blue outline-none"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Добавление участников появится в следующих обновлениях.
            </p>
          </div>
        )}

        {error && <div className="mt-4 text-red-500 text-sm">{error}</div>}

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-2 px-4 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark transition disabled:opacity-50"
          >
            {loading ? 'Создание...' : 'Создать'}
          </button>
        </div>
      </div>
    </div>
  );
}
