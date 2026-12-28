import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '@messenger/shared';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { PremiumModal } from './PremiumModal';

interface Props {
  user: User;
  onLogout: () => void;
  onClose: () => void;
}

export default function Sidebar({ user, onLogout, onClose }: Props) {
  const { theme, toggleTheme } = useTheme();
  const { accounts, activeIndex, switchAccount } = useAuth();
  const navigate = useNavigate();
  const [showPremium, setShowPremium] = useState(false);

  const go = (path: string) => {
    navigate(path);
    onClose();
  };

  const menuItems = [
    {
      label: 'Мой профиль',
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      action: () => go('/profile'),
    },
    {
      label: 'Избранное',
      icon: 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z',
      action: () => go('/?saved=1'),
    },
    {
      label: 'Контакты',
      icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
      action: () => go('/contacts'),
    },
    {
      label: 'Настройки',
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
      action: () => go('/settings'),
    },
    {
      label: 'Звёзды',
      icon: 'M11.049 2.927c.3-.924 1.5-.924 1.802 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.924-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.194-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
      action: () => go('/stars'),
    },
    {
      label: 'NFT-Подарки',
      icon: 'M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7',
      action: () => go('/gifts'),
    },
    {
      label: 'Messenger Premium',
      icon: 'M11.049 2.927c.3-.924 1.5-.924 1.802 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.924-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.194-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
      action: () => setShowPremium(true),
      highlight: true,
    },
  ];

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed left-0 top-0 bottom-0 w-72 bg-white dark:bg-gray-900 z-50 shadow-2xl flex flex-col">
        <div className="p-4 bg-telegram-blue text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-xl overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                user.displayName[0]?.toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="font-medium flex items-center gap-1 truncate">
                {user.displayName}
                {user.isPremium && <span className="text-yellow-300">★</span>}
              </div>
              <div className="text-sm text-white/70 truncate">@{user.username}</div>
              <button
                onClick={() => go('/stars')}
                className="text-sm text-yellow-300 hover:text-yellow-200 flex items-center gap-1 mt-1"
              >
                ⭐ {(user.starsBalance ?? 0).toLocaleString('ru-RU')}
              </button>
            </div>
          </div>
        </div>

        <div className="px-2 py-2 border-b border-gray-200 dark:border-gray-700">
          {accounts.map((acc, i) => (
            <button
              key={acc.user.id}
              onClick={() => switchAccount(i)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition ${
                i === activeIndex
                  ? 'bg-telegram-light dark:bg-gray-800'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden">
                {acc.user.avatar ? (
                  <img src={acc.user.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  acc.user.displayName.replace('[OWNER] ', '')[0]?.toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-gray-900 dark:text-white truncate">
                  {acc.user.displayName}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 truncate">@{acc.user.username}</div>
              </div>
              {i === activeIndex && (
                <svg className="w-5 h-5 text-telegram-blue shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
          <button
            onClick={() => {
              navigate('/login');
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-telegram-blue hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <div className="w-9 h-9 rounded-full border-2 border-dashed border-telegram-blue flex items-center justify-center text-telegram-blue shrink-0">
              +
            </div>
            <span className="font-medium text-sm">Добавить аккаунт</span>
          </button>
        </div>

        <div className="flex-1 py-2 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              className={`w-full px-4 py-3 flex items-center gap-4 text-left transition hover:bg-gray-100 dark:hover:bg-gray-800 ${
                item.highlight ? 'text-telegram-blue' : 'text-gray-700 dark:text-gray-200'
              }`}
            >
              <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
              </svg>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}

          <div className="border-t border-gray-200 dark:border-gray-700 my-2" />

          <button
            onClick={toggleTheme}
            className="w-full px-4 py-3 flex items-center gap-4 text-left text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {theme === 'light' ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              )}
            </svg>
            <span className="font-medium">
              {theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
            </span>
            <div className={`ml-auto w-10 h-5 rounded-full transition ${theme === 'dark' ? 'bg-telegram-blue' : 'bg-gray-300'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform mt-0.5 ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
          </button>

          <button
            onClick={onLogout}
            className="w-full px-4 py-3 flex items-center gap-4 text-left text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
          >
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="font-medium">Выйти</span>
          </button>
        </div>
      </div>

      {showPremium && <PremiumModal onClose={() => setShowPremium(false)} />}
    </>
  );
}
