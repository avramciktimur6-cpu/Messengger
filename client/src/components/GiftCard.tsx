import { Message } from '@messenger/shared';

interface GiftData {
  giftId: string;
  giftName: string;
  giftImage: string;
  cost: number;
  quantity: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

const rarityStyles = {
  common: {
    banner: 'from-green-500 to-emerald-600',
    card: 'from-green-400 to-emerald-500',
    label: 'Обычный',
  },
  rare: {
    banner: 'from-blue-500 to-indigo-600',
    card: 'from-blue-400 to-indigo-500',
    label: 'Редкий',
  },
  epic: {
    banner: 'from-purple-500 to-fuchsia-600',
    card: 'from-purple-400 to-fuchsia-500',
    label: 'Эпический',
  },
  legendary: {
    banner: 'from-amber-500 to-orange-600',
    card: 'from-amber-400 to-orange-500',
    label: 'Легендарный',
  },
};

export default function GiftCard({ msg, isOwn }: { msg: Message; isOwn: boolean }) {
  let data: GiftData;
  try {
    data = JSON.parse(msg.content);
  } catch {
    return <div className="text-sm">🎁 {msg.content}</div>;
  }

  const style = rarityStyles[data.rarity] || rarityStyles.common;
  const senderName = msg.sender?.displayName || 'Неизвестно';

  return (
    <div className="max-w-xs w-full rounded-2xl overflow-hidden shadow-lg">
      <div
        className={`bg-gradient-to-r ${style.banner} text-white text-xs font-medium px-4 py-2 text-center`}
      >
        {isOwn ? 'Вы отправили' : `${senderName} отправил(а) Вам`} подарок стоимостью {data.cost.toLocaleString('ru-RU')} ⭐
      </div>
      <div className={`bg-gradient-to-b ${style.card} px-4 py-5 text-center text-white`}>
        <div className="text-7xl mb-3 drop-shadow-lg">
          {data.giftImage}
          {data.quantity > 1 && (
            <span className="text-2xl font-bold ml-1 align-super">x{data.quantity}</span>
          )}
        </div>
        <div className="font-bold text-lg">
          Подарок {isOwn ? 'вам' : `от ${senderName}`}
        </div>
        <div className="text-white/90 font-medium mt-1">{data.giftName}</div>
        <div className="inline-block mt-2 px-3 py-1 rounded-full bg-white/20 text-xs">
          {style.label} · {data.cost.toLocaleString('ru-RU')} ⭐
        </div>
        <button className="mt-3 w-full py-2 rounded-xl bg-white/25 hover:bg-white/35 transition font-medium text-sm">
          Посмотреть
        </button>
      </div>
    </div>
  );
}
