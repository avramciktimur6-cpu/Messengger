import { useNavigate } from 'react-router-dom';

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

export default function PremiumPage() {
  const navigate = useNavigate();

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
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Telegram Premium</h1>
        </div>

        <div className="bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-500 rounded-3xl p-8 text-white text-center mb-6">
          <div className="text-6xl mb-4">⭐</div>
          <h2 className="text-3xl font-bold mb-2">Telegram Premium</h2>
          <p className="text-white/80">Максимум возможностей мессенджера</p>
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
            <span className="text-4xl font-bold text-gray-900 dark:text-white">499 ₽</span>
            <span className="text-gray-500 dark:text-gray-400">/ месяц</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Первый месяц бесплатно · Отмена в любой момент</p>
        </div>

        <button className="w-full py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-2xl font-bold text-lg hover:opacity-90 transition mb-4">
          Попробовать бесплатно
        </button>
        <p className="text-xs text-center text-gray-400">
          Демо-версия. Оплата не производится, подписка не активируется.
        </p>
      </div>
    </div>
  );
}
