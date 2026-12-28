import { useState, useEffect } from 'react';
import { Story } from '@messenger/shared';
import { api } from '../services/api';
import { getSocket } from '../services/socket';

export default function StoriesBar({ currentUserId }: { currentUserId: number }) {
  const [stories, setStories] = useState<Story[]>([]);
  const [viewing, setViewing] = useState<Story | null>(null);
  const [creating, setCreating] = useState(false);
  const [text, setText] = useState('');

  const load = async () => {
    const data = await api.get('/stories');
    setStories(data);
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    socket.on('story:new', load);
    return () => {
      socket.off('story:new', load);
    };
  }, []);

  const grouped = stories.reduce<Record<number, Story[]>>((acc, s) => {
    (acc[s.userId] = acc[s.userId] || []).push(s);
    return acc;
  }, {});

  const groups = Object.entries(grouped).map(([userId, userStories]) => ({
    userId: Number(userId),
    author: userStories[0].author,
    stories: userStories,
  }));

  const createStory = async () => {
    if (!text.trim()) return;
    await api.post('/stories', { content: text.trim(), mediaType: 'text' });
    setText('');
    setCreating(false);
  };

  return (
    <>
      <div className="flex gap-3 p-3 overflow-x-auto bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setCreating(true)}
          className="flex flex-col items-center gap-1 shrink-0"
        >
          <div className="w-14 h-14 rounded-full border-2 border-dashed border-telegram-blue flex items-center justify-center text-telegram-blue text-2xl">
            +
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">Ваша история</span>
        </button>
        {groups.map((g) => (
          <button
            key={g.userId}
            onClick={() => setViewing(g.stories[0])}
            className="flex flex-col items-center gap-1 shrink-0"
          >
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-pink-500 p-0.5">
              <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center font-bold text-telegram-blue overflow-hidden">
                {g.author?.avatar ? (
                  <img src={g.author.avatar} alt="" className="w-full h-full object-cover rounded-full" />
                ) : (
                  g.author?.displayName?.[0]?.toUpperCase()
                )}
              </div>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400 max-w-16 truncate">
              {g.userId === currentUserId ? 'Вы' : g.author?.displayName}
            </span>
          </button>
        ))}
      </div>

      {viewing && (
        <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center" onClick={() => setViewing(null)}>
          <div
            className="bg-gray-900 rounded-2xl p-8 max-w-sm w-full mx-4 text-white text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-bold mb-4">{viewing.author?.displayName}</div>
            {viewing.mediaType === 'image' ? (
              <img src={viewing.content} alt="" className="rounded-xl max-h-96 mx-auto mb-4" />
            ) : (
              <p className="text-lg mb-4">{viewing.content}</p>
            )}
            <div className="text-xs text-gray-500">
              Истекает {new Date(viewing.expiresAt).toLocaleString('ru-RU')}
            </div>
            <button
              onClick={() => setViewing(null)}
              className="mt-4 px-6 py-2 bg-white/10 rounded-full hover:bg-white/20"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Новая история</h3>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Что нового?"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none resize-none mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setCreating(false)}
                className="flex-1 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg"
              >
                Отмена
              </button>
              <button
                onClick={createStory}
                className="flex-1 py-2 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark"
              >
                Опубликовать
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
