import { useNavigate } from 'react-router-dom';
import { NftGift } from '@messenger/shared';

const gifts: NftGift[] = [
  { id: '1', name: 'Золотое сердце', description: 'Эксклюзивный подарок с золотым сердцем', image: '💛', price: 1000, rarity: 'legendary' },
  { id: '2', name: 'Космическая ракета', description: 'Путешествие к звёздам', image: '🚀', price: 500, rarity: 'epic' },
  { id: '3', name: 'Цветок удачи', description: 'Приносит удачу в делах', image: '🌸', price: 200, rarity: 'rare' },
  { id: '4', name: 'Шоколадный торт', description: 'Сладкий подарок для друга', image: '🍰', price: 100, rarity: 'common' },
  { id: '5', name: 'Котик-снайпер', description: 'Милый кот с прицелом', image: '😼', price: 300, rarity: 'rare' },
  { id: '6', name: 'Дракон огненный', description: 'Легендарный дракон', image: '🐉', price: 2000, rarity: 'legendary' },
];

const rarityColors = {
  common: 'border-gray-300 dark:border-gray-600',
  rare: 'border-blue-400 dark:border-blue-500',
  epic: 'border-purple-400 dark:border-purple-500',
  legendary: 'border-yellow-400 dark:border-yellow-500',
};

const rarityLabels = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

export default function NftGiftsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">NFT-Подарки</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Дарите коллекционные подарки друзьям</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {gifts.map((gift) => (
            <div
              key={gift.id}
              className={`bg-white dark:bg-gray-900 rounded-2xl border-2 ${rarityColors[gift.rarity]} p-4 text-center hover:shadow-lg transition cursor-pointer`}
            >
              <div className="text-6xl mb-3">{gift.image}</div>
              <div className="font-bold text-gray-900 dark:text-white mb-1">{gift.name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">{gift.description}</div>
              <div className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-3 ${
                gift.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                gift.rarity === 'epic' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                gift.rarity === 'rare' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}>
                {rarityLabels[gift.rarity]}
              </div>
              <div className="text-telegram-blue font-bold">{gift.price.toLocaleString('ru-RU')} ⭐</div>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-400 dark:text-gray-600 text-sm mt-8">
          Это демо-каталог. Покупка подарков не производится.
        </p>
      </div>
    </div>
  );
}
