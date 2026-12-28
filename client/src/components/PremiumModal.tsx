const features = [
  { title: 'Неограниченные чаты', description: 'Создавайте сколько угодно групп и каналов', icon: '💬' },
  { title: '2GB для файлов', description: 'Загружайте файлы до 2 ГБ каждый', icon: '📁' },
  { title: 'Ускоренная загрузка', description: 'Высокоскоростная передача медиа', icon: '⚡' },
  { title: 'Эксклюзивные стикеры', description: 'Уникальные стикеры Premium', icon: '😀' },
  { title: 'Без рекламы', description: 'Полное отсутствие рекламы', icon: '🚫' },
  { title: 'Профиль с звездой', description: 'Золотая звезда рядом с именем', icon: '⭐' },
];

export function PremiumModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span>⭐</span> Telegram Premium
              </h2>
              <p className="text-white/80 mt-1">Все возможности без ограничений</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid gap-4 mb-6">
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

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">499 ₽</span>
              <span className="text-gray-500 dark:text-gray-400">/ месяц</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Отмена в любой момент</p>
          </div>

          <button className="w-full py-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl font-bold text-lg hover:opacity-90 transition">
            Оформить Premium
          </button>
          <p className="text-xs text-center text-gray-400 mt-3">
            Это демо-версия. Оплата не производится.
          </p>
        </div>
      </div>
    </div>
  );
}
