import { useState, useRef, useEffect, FormEvent } from 'react';
import { Chat, Message, User } from '@messenger/shared';
import { api } from '../services/api';
import { getSocket } from '../services/socket';
import GiftCard from './GiftCard';

interface Props {
  chat: Chat;
  messages: Message[];
  currentUser: User;
  onSend: (content: string, type?: 'text' | 'voice' | 'sticker', duration?: number) => Promise<void>;
  onBack: () => void;
  getDisplayName: () => string;
  getAvatar: () => string | undefined;
  getIcon: () => string | null;
  onCall: () => void;
  onOpenMembers: () => void;
  onReactionsUpdate: (messageId: number, reactions: any[]) => void;
  onOpenSupport: () => void;
}

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
const STICKERS = ['😀', '😂', '🥰', '😎', '🤔', '👍', '👎', '👏', '🙏', '💪', '🔥', '⭐', '🎉', '❤️', '💔', '✨'];

export default function ChatWindow({
  chat,
  messages,
  currentUser,
  onSend,
  onBack,
  getDisplayName,
  getAvatar,
  getIcon,
  onCall,
  onOpenMembers,
  onReactionsUpdate,
  onOpenSupport,
}: Props) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [showReactionsFor, setShowReactionsFor] = useState<number | null>(null);
  const [showStickers, setShowStickers] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingVoice, setPlayingVoice] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isGroup = chat.type === 'group' || chat.type === 'channel';
  const isPrivate = chat.type === 'private';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (recording) {
      timer = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    const socket = getSocket();
    const onReactions = ({ messageId, reactions }: { messageId: number; reactions: any[] }) => {
      onReactionsUpdate(messageId, reactions);
    };
    socket.on('message:reactions', onReactions);
    return () => {
      socket.off('message:reactions', onReactions);
    };
  }, [onReactionsUpdate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    setSendError('');
    try {
      await onSend(input.trim(), 'text');
      setInput('');
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Ошибка отправки');
    } finally {
      setSending(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      recordStartRef.current = Date.now();
      setRecordingTime(0);

      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const duration = Math.round((Date.now() - recordStartRef.current) / 1000);
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          try {
            await onSend(reader.result as string, 'voice', duration);
            setSendError('');
          } catch (err) {
            setSendError(err instanceof Error ? err.message : 'Ошибка отправки');
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setRecording(true);
    } catch {
      alert('Не удалось получить доступ к микрофону');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const playVoice = (msg: Message) => {
    if (playingVoice === msg.id) {
      audioRef.current?.pause();
      setPlayingVoice(null);
      return;
    }
    const audio = new Audio(msg.content);
    audioRef.current = audio;
    audio.onended = () => setPlayingVoice(null);
    audio.play();
    setPlayingVoice(msg.id);
  };

  const toggleReaction = async (messageId: number, emoji: string) => {
    await api.post(`/chats/${chat.id}/messages/${messageId}/reactions`, { emoji });
    setShowReactionsFor(null);
  };

  const formatMessageTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const formatDuration = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  const name = getDisplayName();
  const avatar = getAvatar();
  const icon = getIcon();
  const isSaved = chat.type === 'saved';

  const reactionSummary = (msg: Message) => {
    if (!msg.reactions?.length) return null;
    const grouped = msg.reactions.reduce<Record<string, number>>((acc, r) => {
      acc[r.emoji] = (acc[r.emoji] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(grouped);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
        <button onClick={onBack} className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
          <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="w-10 h-10 rounded-full bg-telegram-blue flex items-center justify-center text-white font-bold">
          {icon ? (
            <span className="text-xl">{icon}</span>
          ) : avatar ? (
            <img src={avatar} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            name[0]?.toUpperCase()
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-gray-900 dark:text-white truncate">{name}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {isSaved
              ? 'Ваши сохранённые сообщения'
              : isPrivate
                ? 'в сети'
                : `${chat.memberCount} участников`}
          </div>
        </div>
        {isPrivate && !isSaved && (
          <button
            onClick={onCall}
            className="p-2 text-telegram-blue hover:bg-telegram-light dark:hover:bg-gray-800 rounded-full"
            title="Позвонить"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
            </svg>
          </button>
        )}
        {isGroup && (
          <button
            onClick={onOpenMembers}
            className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
            title="Участники"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-600">
            <p>{isSaved ? 'Сохраняйте важные сообщения здесь' : 'Нет сообщений. Напишите первым!'}</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderId === currentUser.id;
            const summary = reactionSummary(msg);
            if (msg.type === 'gift') {
              return (
                <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <GiftCard msg={msg} isOwn={isOwn} />
                </div>
              );
            }
            return (
              <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`relative max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`rounded-2xl px-4 py-2 ${
                      isOwn
                        ? 'bg-telegram-blue text-white rounded-br-sm'
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-sm shadow-sm'
                    }`}
                    onDoubleClick={() => setShowReactionsFor(showReactionsFor === msg.id ? null : msg.id)}
                  >
                    {!isOwn && !isPrivate && !isSaved && (
                      <div className="text-xs font-medium text-telegram-blue mb-1">
                        {msg.sender?.displayName}
                      </div>
                    )}

                    {msg.type === 'voice' ? (
                      <button
                        onClick={() => playVoice(msg)}
                        className="flex items-center gap-3 py-1"
                      >
                        <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                          {playingVoice === msg.id ? '⏸' : '▶'}
                        </span>
                        <span className="text-sm">
                          {playingVoice === msg.id ? 'Воспроведение...' : 'Голосовое сообщение'}
                        </span>
                        <span className="text-xs opacity-70">{formatDuration(msg.duration || 0)}</span>
                      </button>
                    ) : msg.type === 'sticker' ? (
                      <div className="text-6xl py-1">{msg.content}</div>
                    ) : (
                      <div className="break-words">{msg.content}</div>
                    )}

                    <div
                      className={`text-xs mt-1 text-right ${
                        isOwn ? 'text-white/70' : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {formatMessageTime(msg.createdAt)}
                      {isOwn && <span className="ml-1">✓✓</span>}
                    </div>
                  </div>

                  {summary && summary.length > 0 && (
                    <div className={`flex gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      {summary.map(([emoji, count]) => (
                        <span
                          key={emoji}
                          className="text-xs bg-white dark:bg-gray-800 rounded-full px-2 py-0.5 shadow-sm border border-gray-200 dark:border-gray-700"
                        >
                          {emoji} {count}
                        </span>
                      ))}
                    </div>
                  )}

                  {showReactionsFor === msg.id && (
                    <div className="absolute top-full mt-1 bg-white dark:bg-gray-800 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 flex gap-1 p-1 z-10">
                      {REACTION_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => toggleReaction(msg.id, emoji)}
                          className="text-xl p-1 hover:scale-125 transition"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {showStickers && (
        <div className="px-4 py-2 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
          <div className="grid grid-cols-8 gap-1">
            {STICKERS.map((s) => (
              <button
                key={s}
                onClick={async () => {
                  try {
                    await onSend(s, 'sticker');
                    setShowStickers(false);
                    setSendError('');
                  } catch (err) {
                    setSendError(err instanceof Error ? err.message : 'Ошибка отправки');
                  }
                }}
                className="text-3xl p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
        {sendError && (
          <div className="mb-2 text-sm text-red-500 flex items-center gap-2 flex-wrap">
            <span>{sendError}</span>
            <button
              type="button"
              onClick={() => {
                setSendError('');
                onOpenSupport();
              }}
              className="text-telegram-blue hover:underline"
            >
              🛟 Написать в тех. поддержку
            </button>
          </div>
        )}
        <div className="flex gap-2 items-center">
          <button
            type="button"
            onClick={() => setShowStickers(!showStickers)}
            className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full shrink-0"
          >
            <span className="text-2xl">😀</span>
          </button>

          {recording ? (
            <button
              type="button"
              onClick={stopRecording}
              className="flex-1 py-2 px-4 bg-red-500 text-white rounded-full flex items-center justify-center gap-2"
            >
              <span className="w-3 h-3 bg-white rounded-full animate-pulse" />
              {formatDuration(recordingTime)} — нажмите для отправки
            </button>
          ) : (
            <>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Сообщение..."
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-telegram-blue focus:border-transparent outline-none"
                disabled={sending}
              />
              <button
                type="button"
                onClick={startRecording}
                className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full shrink-0"
                title="Голосовое сообщение"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                </svg>
              </button>
            </>
          )}

          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-12 h-12 bg-telegram-blue text-white rounded-full flex items-center justify-center hover:bg-telegram-dark transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
