import { useState } from 'react';

interface Props {
  onClose: () => void;
  onCreate: (type: 'private' | 'group' | 'channel', name: string, memberIds: number[]) => Promise<void>;
  currentUserId: number;
}

export default function NewChatModal({ onClose, onCreate, currentUserId }: Props) {
  const [type, setType] = useState<'private' | 'group' | 'channel'>('private');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [memberId, setMemberId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const searchUser = async () => {
    if (!username.trim()) return;
    setError('');
    try {
      const res = await fetch(`/api/users/search?username=${encodeURIComponent(username)}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (data.length === 0) {
        setError('User not found');
        setMemberId(null);
      } else {
        setMemberId(data[0].id);
        setError('');
      }
    } catch {
      setError('Search failed');
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (type === 'private' && !memberId) {
      setError('Please find and select a user');
      return;
    }
    if (type !== 'private' && !name.trim()) {
      setError('Please enter a name');
      return;
    }
    setLoading(true);
    try {
      const memberIds = type === 'private' ? [memberId!] : [];
      await onCreate(type, name, memberIds);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create chat');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">New Chat</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          {(['private', 'group', 'channel'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${
                type === t
                  ? 'bg-telegram-blue text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t === 'private' ? 'Private' : t === 'group' ? 'Group' : 'Channel'}
            </button>
          ))}
        </div>

        {type === 'private' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Find user by username</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchUser()}
                  placeholder="username"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-telegram-blue outline-none"
                />
                <button
                  onClick={searchUser}
                  className="px-4 py-2 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark transition"
                >
                  Search
                </button>
              </div>
              {memberId && (
                <div className="mt-2 p-2 bg-green-50 text-green-700 rounded-lg text-sm">
                  ✓ User found (ID: {memberId})
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {type === 'group' ? 'Group' : 'Channel'} name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'group' ? 'My Group' : 'My Channel'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-telegram-blue outline-none"
            />
            <p className="text-xs text-gray-500 mt-2">
              Note: Adding members to groups/channels is coming soon.
            </p>
          </div>
        )}

        {error && <div className="mt-4 text-red-500 text-sm">{error}</div>}

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-2 px-4 bg-telegram-blue text-white rounded-lg hover:bg-telegram-dark transition disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}
