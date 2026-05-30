'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { chatbots } from '../../../../lib/api';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const COLORS = ['#6366f1','#10b981','#ef4444','#f59e0b','#0ea5e9','#8b5cf6','#ec4899','#14b8a6'];
const TONES = ['friendly','professional','casual','formal'];

export default function NewChatbotPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    appearance: {
      primaryColor: '#6366f1',
      botName: '',
      greetingMessage: 'Hi! How can I help you today? 👋',
      placeholder: 'Type your message...',
      position: 'bottom-right',
    },
    personality: {
      tone: 'friendly',
      fallbackMessage: "I'm sorry, I don't have information about that. Please contact our support team.",
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await chatbots.create({
        ...form,
        appearance: { ...form.appearance, botName: form.appearance.botName || form.name },
      });
      router.push(`/dashboard/training?bot=${data.chatbot._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const setApp = (field, val) => setForm(f => ({ ...f, appearance: { ...f.appearance, [field]: val } }));
  const setPersonality = (field, val) => setForm(f => ({ ...f, personality: { ...f.personality, [field]: val } }));

  return (
    <div className="max-w-2xl">
      <Link href="/dashboard/chatbots" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-5">
        <ArrowLeft size={15} /> Back to chatbots
      </Link>

      <h2 className="text-lg font-semibold text-gray-900 mb-1">Create new chatbot</h2>
      <p className="text-gray-500 text-sm mb-6">Set up your bot's identity and appearance</p>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="card space-y-4">
          <h3 className="font-medium text-gray-900 text-sm">Basic info</h3>
          <div>
            <label className="label">Chatbot name *</label>
            <input className="input" placeholder="e.g. ShopBot, SupportBot" value={form.name}
              onChange={e => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input" placeholder="What does this chatbot do?" value={form.description}
              onChange={e => set('description', e.target.value)} />
          </div>
        </div>

        {/* Appearance */}
        <div className="card space-y-4">
          <h3 className="font-medium text-gray-900 text-sm">Widget appearance</h3>
          <div>
            <label className="label">Primary color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setApp('primaryColor', c)}
                  className={`w-7 h-7 rounded-full transition-all ${form.appearance.primaryColor === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                  style={{ background: c }} />
              ))}
            </div>
          </div>
          <div>
            <label className="label">Display name</label>
            <input className="input" placeholder={form.name || 'Assistant'} value={form.appearance.botName}
              onChange={e => setApp('botName', e.target.value)} />
          </div>
          <div>
            <label className="label">Greeting message</label>
            <input className="input" value={form.appearance.greetingMessage}
              onChange={e => setApp('greetingMessage', e.target.value)} />
          </div>
          <div>
            <label className="label">Input placeholder</label>
            <input className="input" value={form.appearance.placeholder}
              onChange={e => setApp('placeholder', e.target.value)} />
          </div>
          <div>
            <label className="label">Widget position</label>
            <select className="input" value={form.appearance.position}
              onChange={e => setApp('position', e.target.value)}>
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
            </select>
          </div>
        </div>

        {/* Personality */}
        <div className="card space-y-4">
          <h3 className="font-medium text-gray-900 text-sm">Personality</h3>
          <div>
            <label className="label">Tone</label>
            <div className="flex gap-2">
              {TONES.map(t => (
                <button key={t} type="button" onClick={() => setPersonality('tone', t)}
                  className={`px-3 py-1.5 rounded-lg text-sm capitalize border transition-all ${
                    form.personality.tone === t
                      ? 'bg-primary-500 text-white border-primary-500'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Fallback message <span className="text-gray-400 font-normal text-xs">(when no answer found)</span></label>
            <textarea className="input" rows={3} value={form.personality.fallbackMessage}
              onChange={e => setPersonality('fallbackMessage', e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn btn-primary px-6">
            {loading ? 'Creating...' : 'Create chatbot →'}
          </button>
          <Link href="/dashboard/chatbots" className="btn">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
