import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function BotPage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const chat = await api.post(`/bot/${username}/chat`, {});
        navigate(`/?chat=${chat.id}`, { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Бот не найден');
      }
    })();
  }, [username]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 max-w-sm w-full text-center shadow-sm">
        <div className="text-5xl mb-4">🤖</div>
        {error ? (
          <>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Бот не найден</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{error}</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark"
            >
              На главную
            </button>
          </>
        ) : (
          <>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Открываем чат с ботом...</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">@${username}</p>
          </>
        )}
      </div>
    </div>
  );
}
