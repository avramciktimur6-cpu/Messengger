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
    banner: 'from-emerald-500 to-teal-600',
    card: 'from-emerald-400 via-green-500 to-teal-600',
    glow: 'bg-emerald-300/30',
    label: 'Обычный',
  },
  rare: {
    banner: 'from-blue-500 to-indigo-600',
    card: 'from-blue-400 via-indigo-500 to-purple-600',
    glow: 'bg-blue-300/30',
    label: 'Редкий',
  },
  epic: {
    banner: 'from-purple-500 to-fuchsia-600',
    card: 'from-purple-400 via-fuchsia-500 to-pink-600',
    glow: 'bg-purple-300/30',
    label: 'Эпический',
  },
  legendary: {
    banner: 'from-amber-500 to-orange-600',
    card: 'from-amber-400 via-orange-500 to-rose-500',
    glow: 'bg-amber-300/40',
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
    <div className="max-w-xs w-full rounded-3xl overflow-hidden shadow-xl">
      <div
        className={`bg-gradient-to-r ${style.banner} text-white text-xs font-medium px-4 py-2.5 text-center tracking-wide`}
      >
        {isOwn ? 'Вы отправили' : `${senderName} отправил(а) Вам`} подарок · {data.cost.toLocaleString('ru-RU')} ⭐
      </div>
      <div className={`relative bg-gradient-to-br ${style.card} px-4 py-6 text-center text-white overflow-hidden`}>
        <div className={`absolute -top-12 -right-12 w-40 h-40 rounded-full ${style.glow}`} />
        <div className={`absolute -bottom-14 -left-14 w-44 h-44 rounded-full ${style.glow}`} />
        <div className="absolute top-3 left-4 text-white/40 text-lg">✦</div>
        <div className="absolute bottom-4 right-4 text-white/40 text-lg">✦</div>

        <div className="relative">
          <div className="text-8xl mb-3 drop-shadow-2xl inline-block">
            {data.giftImage}
            {data.quantity > 1 && (
              <span className="text-2xl font-bold ml-1 align-super">{data.quantity}×</span>
            )}
          </div>
          <div className="font-bold text-xl drop-shadow">
            Подарок {isOwn ? 'вам' : `от ${senderName}`}
          </div>
          <div className="text-white/95 font-semibold mt-1 text-lg">{data.giftName}</div>
          <div className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 rounded-full bg-white/25 backdrop-blur text-xs font-medium">
            <span>{style.label}</span>
            <span>·</span>
            <span>{data.cost.toLocaleString('ru-RU')} ⭐</span>
          </div>
          <button className="mt-4 w-full py-2.5 rounded-2xl bg-white/25 hover:bg-white/40 backdrop-blur transition font-semibold text-sm shadow-inner">
            Посмотреть
          </button>
        </div>
      </div>
    </div>
  );
}
