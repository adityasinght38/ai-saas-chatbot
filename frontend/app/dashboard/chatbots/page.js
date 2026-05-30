'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { chatbots as api } from '../../../lib/api';
import { Bot, Plus, Trash2, Edit, Code, BarChart2, Brain, ToggleLeft, ToggleRight } from 'lucide-react';

export default function ChatbotsPage() {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    api.list().then(d => setBots(d.chatbots || [])).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this chatbot and all its data? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await api.delete(id);
      setBots(prev => prev.filter(b => b._id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const handleToggle = async (bot) => {
    try {
      const updated = await api.update(bot._id, { isActive: !bot.isActive });
      setBots(prev => prev.map(b => b._id === bot._id ? { ...b, isActive: !b.isActive } : b));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-gray-400 text-sm">Loading chatbots...</div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{bots.length} chatbot{bots.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/dashboard/chatbots/new" className="btn btn-primary">
          <Plus size={16} /> Create chatbot
        </Link>
      </div>

      {bots.length === 0 ? (
        <div className="card text-center py-16">
          <Bot size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="font-medium text-gray-700">No chatbots yet</p>
          <p className="text-gray-400 text-sm mb-4">Create your first AI chatbot and embed it anywhere</p>
          <Link href="/dashboard/chatbots/new" className="btn btn-primary inline-flex">
            <Plus size={16} /> Create chatbot
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bots.map(bot => (
            <div key={bot._id} className="card flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: (bot.appearance?.primaryColor || '#6366f1') + '20' }}>
                🤖
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-medium text-gray-900">{bot.name}</p>
                  <span className={`badge ${bot.isActive ? 'badge-green' : 'badge-gray'}`}>
                    {bot.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-sm text-gray-400 truncate">{bot.description || 'No description'}</p>
                <div className="flex gap-4 mt-1.5 text-xs text-gray-400">
                  <span>{bot.stats?.totalMessages || 0} messages</span>
                  <span>{bot.stats?.totalSessions || 0} sessions</span>
                  <span>Created {new Date(bot.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Link href={`/dashboard/training?bot=${bot._id}`} className="btn text-xs py-1.5 px-3">
                  <Brain size={13} /> Train
                </Link>
                <Link href={`/dashboard/analytics?bot=${bot._id}`} className="btn text-xs py-1.5 px-3">
                  <BarChart2 size={13} /> Stats
                </Link>
                <Link href={`/dashboard/embed?bot=${bot._id}`} className="btn text-xs py-1.5 px-3">
                  <Code size={13} /> Embed
                </Link>
                <Link href={`/dashboard/chatbots/${bot._id}/edit`} className="btn text-xs py-1.5 px-3">
                  <Edit size={13} />
                </Link>
                <button onClick={() => handleDelete(bot._id)} disabled={deleting === bot._id}
                  className="btn text-xs py-1.5 px-3 text-red-500 hover:bg-red-50">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
