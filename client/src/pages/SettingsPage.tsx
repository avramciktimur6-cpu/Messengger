import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chat } from '@messenger/shared';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

interface MenuItem {
  icon: string;
  iconBg: string;
  title: string;
  subtitle?: string;
  value?: string;
  action?: () => void;
  toggle?: boolean;
  soon?: boolean;
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [balance, setBalance] = useState(user?.starsBalance ?? 0);

  useEffect(() => {
    api.get('/stars/balance').then((d) => setBalance(d.starsBalance)).catch(() => {});
  }, []);

  if (!user) return null;

  const askQuestion = async () => {
    try {
      const chats: Chat[] = await api.get('/chats');
      const support = chats.find((c) => c.members?.some((m) => m.isSupport));
      if (support) navigate(`/?chat=${support.id}`);
    } catch {
      // ignore
    }
  };

  const generalGroup: MenuItem[] = [
    {
      icon: '🔔',
      iconBg: 'bg-red-500',
      title: 'Уведомления',
      subtitle: 'Звуки, звонки, счётчик сообщений',
      action: () => setNotifications(!notifications),
      toggle: notifications,
    },
    {
      icon: '💾',
      iconBg: 'bg-blue-500',
      title: 'Данные и память',
      subtitle: 'Настройки загрузки медиафайлов',
      soon: true,
    },
    {
      icon: '📁',
      iconBg: 'bg-sky-500',
      title: 'Папки с чатами',
      subtitle: 'Сортировка чатов по папкам',
      soon: true,
    },
    {
      icon: '🖥',
      iconBg: 'bg-teal-500',
      title: 'Устройства',
      subtitle: 'Управление активными сессиями',
      soon: true,
    },
    {
      icon: '🔋',
      iconBg: 'bg-orange-500',
      title: 'Энергосбережение',
      subtitle: 'Экономия энергии при низком заряде',
      soon: true,
    },
    {
      icon: '🌐',
      iconBg: 'bg-purple-500',
      title: 'Язык',
      subtitle: 'Русский',
      soon: true,
    },
    {
      icon: '🌙',
      iconBg: 'bg-indigo-500',
      title: 'Тема оформления',
      subtitle: theme === 'dark' ? 'Тёмная' : 'Светлая',
      action: toggleTheme,
    },
  ];

  const messengerGroup: MenuItem[] = [
    {
      icon: '⭐',
      iconBg: 'bg-purple-500',
      title: 'Messenger Premium',
      subtitle: user.isPremium ? 'Активен' : 'Все возможности',
      action: () => navigate('/premium'),
    },
    {
      icon: '⭐',
      iconBg: 'bg-amber-500',
      title: 'Звёзды Messenger',
      value: String(balance),
      action: () => navigate('/stars'),
    },
    {
      icon: '💼',
      iconBg: 'bg-rose-500',
      title: 'Messenger для бизнеса',
      soon: true,
    },
    {
      icon: '🎁',
      iconBg: 'bg-orange-500',
      title: 'Отправить подарок',
      action: () => navigate('/gifts'),
    },
  ];

  const helpGroup: MenuItem[] = [
    {
      icon: '💬',
      iconBg: 'bg-amber-500',
      title: 'Задать вопрос',
      action: askQuestion,
    },
    {
      icon: '❓',
      iconBg: 'bg-sky-500',
      title: 'Вопросы о Messenger',
      soon: true,
    },
    {
      icon: '💡',
      iconBg: 'bg-purple-500',
      title: 'Возможности Messenger',
      soon: true,
    },
    {
      icon: '🛡',
      iconBg: 'bg-green-500',
      title: 'Политика конфиденциальности',
      soon: true,
    },
  ];

  const renderGroup = (title: string | null, items: MenuItem[]) => (
    <div className="mb-4">
      {title && (
        <div className="px-2 pb-1 text-xs font-medium text-telegram-blue">{title}</div>
      )}
      <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
        {items.map((item, i) => (
          <button
            key={i}
            onClick={item.action}
            className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            <div
              className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center text-xl shrink-0`}
            >
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                {item.title}
                {item.soon && (
                  <span className="text-xs text-gray-400 font-normal">скоро</span>
                )}
              </div>
              {item.subtitle && (
                <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {item.subtitle}
                </div>
              )}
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
            {item.value !== undefined && (
              <span className="text-telegram-blue font-medium shrink-0">{item.value}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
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
            onClick={() => navigate('/search')}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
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
            <div className="text-lg font-bold text-gray-900 dark:text-white truncate">
              {user.displayName}
            </div>
            <div className="text-telegram-blue text-sm">@{user.username}</div>
            <div className="text-gray-400 text-xs mt-0.5">в сети</div>
          </div>
        </button>

        {renderGroup(null, generalGroup)}
        {renderGroup(null, messengerGroup)}
        {renderGroup('Помощь', helpGroup)}

        <div className="text-center text-gray-400 dark:text-gray-600 text-sm mt-6">
          Messenger v1.0
        </div>
      </div>
    </div>
  );
}
