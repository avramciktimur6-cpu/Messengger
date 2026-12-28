import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Настройки</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
          <button
            onClick={toggleTheme}
            className="w-full px-4 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{theme === 'light' ? '🌙' : '☀️'}</span>
              <div className="text-left">
                <div className="font-medium text-gray-900 dark:text-white">Тема оформления</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {theme === 'light' ? 'Светлая' : 'Тёмная'}
                </div>
              </div>
            </div>
            <div className={`w-12 h-6 rounded-full transition ${theme === 'dark' ? 'bg-telegram-blue' : 'bg-gray-300'}`}>
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform mt-0.5 ${theme === 'dark' ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </div>
          </button>

          <button
            onClick={() => navigate('/profile')}
            className="w-full px-4 py-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            <span className="text-2xl">👤</span>
            <div className="text-left">
              <div className="font-medium text-gray-900 dark:text-white">Профиль</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Имя, аватар, о себе</div>
            </div>
          </button>

          <button
            onClick={() => navigate('/premium')}
            className="w-full px-4 py-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            <span className="text-2xl">⭐</span>
            <div className="text-left">
              <div className="font-medium text-gray-900 dark:text-white">Telegram Premium</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {user?.isPremium ? 'Активна' : 'Улучшите свой опыт'}
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/gifts')}
            className="w-full px-4 py-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            <span className="text-2xl">🎁</span>
            <div className="text-left">
              <div className="font-medium text-gray-900 dark:text-white">NFT-Подарки</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Коллекционные подарки</div>
            </div>
          </button>

          <div className="px-4 py-4 flex items-center gap-3">
            <span className="text-2xl">🔔</span>
            <div className="text-left flex-1">
              <div className="font-medium text-gray-900 dark:text-white">Уведомления</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Звуки и всплывающие окна</div>
            </div>
            <div className="w-12 h-6 rounded-full bg-telegram-blue">
              <div className="w-5 h-5 bg-white rounded-full shadow transition-transform mt-0.5 translate-x-6" />
            </div>
          </div>

          <div className="px-4 py-4 flex items-center gap-3">
            <span className="text-2xl">🔒</span>
            <div className="text-left flex-1">
              <div className="font-medium text-gray-900 dark:text-white">Конфиденциальность</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Кто может писать вам</div>
            </div>
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>

          <div className="px-4 py-4 flex items-center gap-3">
            <span className="text-2xl">💾</span>
            <div className="text-left flex-1">
              <div className="font-medium text-gray-900 dark:text-white">Данные и память</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Автозагрузка медиа</div>
            </div>
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>

        <div className="text-center text-gray-400 dark:text-gray-600 text-sm mt-8">
          Messenger v1.0 · Сделано с ❤️
        </div>
      </div>
    </div>
  );
}
