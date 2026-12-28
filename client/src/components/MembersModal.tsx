import { useState } from 'react';
import { Chat, User } from '@messenger/shared';
import { api } from '../services/api';

interface Props {
  chat: Chat;
  currentUserId: number;
  onClose: () => void;
  onMembersUpdate: (members: User[]) => void;
}

export default function MembersModal({ chat, currentUserId, onClose, onMembersUpdate }: Props) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const members = chat.members || [];

  const addMember = async () => {
    if (!username.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.post(`/chats/${chat.id}/members`, { username: username.trim() });
      onMembersUpdate(data.members);
      setUsername('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  const removeMember = async (userId: number) => {
    try {
      const data = await api.request(`/chats/${chat.id}/members/${userId}`, { method: 'DELETE' });
      onMembersUpdate(data.members);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Участники ({members.length})
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMember()}
            placeholder="Имя пользователя для добавления"
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none text-sm"
          />
          <button
            onClick={addMember}
            disabled={loading}
            className="px-4 py-2 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark disabled:opacity-50 text-sm"
          >
            Добавить
          </button>
        </div>

        {error && <div className="text-red-500 text-sm mb-3">{error}</div>}

        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {members.map((m) => (
            <div key={m.id} className="py-2 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold shrink-0">
                {m.avatar ? (
                  <img src={m.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  m.displayName[0]?.toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 dark:text-white truncate">
                  {m.displayName}
                  {m.isPremium && <span className="text-yellow-500 ml-1">★</span>}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">@{m.username}</div>
              </div>
              {m.id !== currentUserId && (
                <button
                  onClick={() => removeMember(m.id)}
                  className="text-red-500 text-sm hover:underline shrink-0"
                >
                  Удалить
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
