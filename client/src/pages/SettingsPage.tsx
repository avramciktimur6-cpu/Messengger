import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(true);

  if (!user) return null;

  const formatBirthDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

  const infoRows = [
    { value: `@${user.username}`, label: 'Имя пользователя' },
    { value: user.bio || '—', label: 'О себе' },
    {
      value: user.birthDate ? formatBirthDate(user.birthDate) : '—',
      label: 'День рождения',
    },
  ];

  const menuGroups = [
    {
      title: 'Аккаунт',
      items: [
        {
          icon: '👤',
          iconBg: 'bg-sky-500',
          title: 'Аккаунт',
          subtitle: 'Имя пользователя, «О себе», день рождения',
          action: () => navigate('/profile'),
        },
      ],
    },
    {
      title: 'Настройки',
      items: [
        {
          icon: '⚙️',
          iconBg: 'bg-orange-500',
          title: 'Общие настройки',
          subtitle: `Оформление, тема: ${theme === 'dark' ? 'тёмная' : 'светлая'}`,
          action: toggleTheme,
        },
        {
          icon: '🔔',
          iconBg: 'bg-red-500',
          title: 'Уведомления',
          subtitle: 'Звуки, звонки, счётчик сообщений',
          action: () => setNotifications(!notifications),
          toggle: notifications,
        },
        {
          icon: '🔒',
          iconBg: 'bg-gray-400',
          title: 'Конфиденциальность',
          subtitle: 'Кто может писать, чёрный список',
          action: () => navigate('/privacy'),
        },
        {
          icon: '💾',
          iconBg: 'bg-green-500',
          title: 'Данные и память',
          subtitle: 'Загрузка медиафайлов, кэш',
          action: () => {},
          soon: true,
        },
      ],
    },
    {
      title: 'Messenger',
      items: [
        {
          icon: '⭐',
          iconBg: 'bg-amber-400',
          title: 'Messenger Premium',
          subtitle: user.isPremium ? 'Активен' : 'Улучшите свой опыт',
          action: () => navigate('/premium'),
        },
        {
          icon: '🎁',
          iconBg: 'bg-pink-500',
          title: 'NFT-Подарки',
          subtitle: 'Коллекционные подарки',
          action: () => navigate('/gifts'),
        },
        {
          icon: '⭐',
          iconBg: 'bg-yellow-500',
          title: 'Звёзды',
          subtitle: `${user.starsBalance ?? 0} звёзд на балансе`,
          action: () => navigate('/stars'),
        },
      ],
    },
  ];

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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Настройки</h1>
        </div>

        <button
          onClick={() => navigate('/profile')}
          className="w-full bg-white dark:bg-gray-900 rounded-2xl p-4 flex items-center gap-4 text-left mb-4 hover:shadow-md transition"
        >
          <div className="w-16 h-16 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold text-2xl shrink-0 overflow-hidden">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              user.displayName[0]?.toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="text-lg font-bold text-gray-900 dark:text-white truncate flex items-center gap-1">
              {user.displayName}
              {user.isPremium && <span className="text-yellow-500">★</span>}
            </div>
            <div className="text-telegram-blue text-sm">@{user.username}</div>
            <div className="text-gray-400 text-xs mt-0.5">в сети</div>
          </div>
        </button>

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden mb-4">
          {infoRows.map((row, i) => (
            <button
              key={i}
              onClick={() => navigate('/profile')}
              className={`w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition ${
                i > 0 ? 'border-t border-gray-100 dark:border-gray-800' : ''
              }`}
            >
              <div className="text-gray-900 dark:text-white truncate">{row.value}</div>
              <div className="text-xs text-gray-400 dark:text-gray-500">{row.label}</div>
            </button>
          ))}
        </div>

        {menuGroups.map((group) => (
          <div key={group.title} className="mb-4">
            <div className="px-2 pb-1 text-xs font-medium text-gray-400 dark:text-gray-500 uppercase">
              {group.title}
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
              {group.items.map((item, i) => (
                <button
                  key={i}
                  onClick={item.action}
                  className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  <div
                    className={`w-9 h-9 rounded-full ${item.iconBg} flex items-center justify-center text-lg shrink-0`}
                  >
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {item.title}
                      {item.soon && (
                        <span className="text-xs text-gray-400 font-normal ml-2">скоро</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{item.subtitle}</div>
                  </div>
                  {item.toggle !== undefined && (
                    <div
                      className={`w-11 h-6 rounded-full transition shrink-0 ${
                        item.toggle ? 'bg-telegram-blue' : 'bg-gray-300'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow transition-transform mt-0.5 ${
                          item.toggle ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="text-center text-gray-400 dark:text-gray-600 text-sm mt-6">
          Messenger v1.0 · Сделано с ❤️
        </div>
      </div>
    </div>
  );
}
