import { useEffect, useRef, useState } from 'react';
import { getSocket } from '../services/socket';

interface Props {
  chatId: number;
  chatName: string;
  otherUserId: number;
  onClose: () => void;
}

type CallState = 'calling' | 'incoming' | 'active' | 'ended';

export default function CallOverlay({ chatId, chatName, otherUserId, onClose }: Props) {
  const [state, setState] = useState<CallState>('calling');
  const [callerName, setCallerName] = useState('');
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const socket = getSocket();

  useEffect(() => {
    const startCall = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      } catch {
        // no camera/mic — continue without local media
      }

      pcRef.current = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });

      pcRef.current.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit('call:signal', {
            toUserId: otherUserId,
            chatId,
            signal: { candidate: e.candidate },
          });
        }
      };

      pcRef.current.ontrack = (e) => {
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
      };

      localStreamRef.current?.getTracks().forEach((t) => {
        pcRef.current!.addTrack(t, localStreamRef.current!);
      });

      socket.emit('call:request', { toUserId: otherUserId, chatId });
    };

    startCall();

    const onAccepted = async ({ fromUserId }: { fromUserId: number }) => {
      if (fromUserId !== otherUserId) return;
      setState('active');
      const offer = await pcRef.current!.createOffer();
      await pcRef.current!.setLocalDescription(offer);
      socket.emit('call:signal', {
        toUserId: otherUserId,
        chatId,
        signal: { description: offer },
      });
    };

    const onSignal = async ({ fromUserId, signal }: { fromUserId: number; signal: any }) => {
      if (fromUserId !== otherUserId || !pcRef.current) return;
      if (signal.description) {
        await pcRef.current.setRemoteDescription(signal.description);
        if (signal.description.type === 'offer') {
          setState('active');
          const answer = await pcRef.current.createAnswer();
          await pcRef.current.setLocalDescription(answer);
          socket.emit('call:signal', {
            toUserId: otherUserId,
            chatId,
            signal: { description: answer },
          });
        }
      } else if (signal.candidate) {
        await pcRef.current.addIceCandidate(signal.candidate);
      }
    };

    const onIncoming = ({ fromUserId, callerName: name }: any) => {
      if (fromUserId !== otherUserId) return;
      setCallerName(name || '');
      setState('incoming');
    };

    const onRejected = () => endCall();
    const onEnded = () => endCall();

    socket.on('call:accepted', onAccepted);
    socket.on('call:signal', onSignal);
    socket.on('call:incoming', onIncoming);
    socket.on('call:rejected', onRejected);
    socket.on('call:ended', onEnded);

    return () => {
      socket.off('call:accepted', onAccepted);
      socket.off('call:signal', onSignal);
      socket.off('call:incoming', onIncoming);
      socket.off('call:rejected', onRejected);
      socket.off('call:ended', onEnded);
      cleanup();
    };
  }, []);

  const cleanup = () => {
    pcRef.current?.close();
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
  };

  const endCall = () => {
    socket.emit('call:end', { toUserId: otherUserId, chatId });
    cleanup();
    setState('ended');
    setTimeout(onClose, 500);
  };

  const acceptCall = async () => {
    setState('active');
    socket.emit('call:accept', { toUserId: otherUserId, chatId });
  };

  return (
    <div className="fixed inset-0 bg-gray-950/95 z-[70] flex flex-col items-center justify-center text-white">
      <div className="text-center mb-8">
        <div className="w-24 h-24 rounded-full bg-telegram-blue flex items-center justify-center text-4xl font-bold mx-auto mb-4">
          {chatName[0]?.toUpperCase()}
        </div>
        <div className="text-2xl font-bold">{chatName}</div>
        <div className="text-gray-400 mt-2">
          {state === 'calling' && 'Звонок...'}
          {state === 'incoming' && `${callerName || 'Абонент'} звонит...`}
          {state === 'active' && 'Идёт вызов'}
          {state === 'ended' && 'Вызов завершён'}
        </div>
      </div>

      <div className="relative w-full max-w-2xl aspect-video bg-gray-900 rounded-2xl overflow-hidden mb-8">
        <video ref={remoteVideoRef} autoPlay className="w-full h-full object-cover" />
        <video
          ref={localVideoRef}
          autoPlay
          muted
          className="absolute bottom-4 right-4 w-32 h-24 object-cover rounded-lg border-2 border-white/20"
        />
      </div>

      <div className="flex gap-6">
        {state === 'incoming' ? (
          <>
            <button
              onClick={acceptCall}
              className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center hover:bg-green-600"
            >
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
              </svg>
            </button>
            <button
              onClick={endCall}
              className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600"
            >
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.18-.29-.44-.29-.71 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.66c.18.18.29.44.29.71 0 .28-.11.53-.29.7l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.73-1.68-1.36-2.66-1.85-.33-.16-.56-.51-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
              </svg>
            </button>
          </>
        ) : (
          <button
            onClick={endCall}
            className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600"
          >
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.18-.29-.44-.29-.71 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.66c.18.18.29.44.29.71 0 .28-.11.53-.29.7l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.73-1.68-1.36-2.66-1.85-.33-.16-.56-.51-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
