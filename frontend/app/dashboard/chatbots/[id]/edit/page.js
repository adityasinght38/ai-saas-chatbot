'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { chatbots } from '../../../../../lib/api';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

const COLORS = ['#6366f1','#10b981','#ef4444','#f59e0b','#0ea5e9','#8b5cf6','#ec4899','#14b8a6'];

export default function EditChatbotPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);

  useEffect(() => {
    chatbots.get(id).then(d => setForm(d.chatbot)).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await chatbots.update(id, form);
      router.push('/dashboard/chatbots');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-gray-400 text-sm">Loading...</div>;
  if (!form) return <div className="text-red-500 text-sm">Chatbot not found.</div>;

  return (
    <div className="max-w-2xl">
      <Link href="/dashboard/chatbots" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-5">
        <ArrowLeft size={15} /> Back
      </Link>
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Edit — {form.name}</h2>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
      <form onSubmit={handleSave} className="space-y-5">
        <div className="card space-y-4">
          <h3 className="font-medium text-sm text-gray-900">Basic info</h3>
          <div>
            <label className="label">Chatbot name</label>
            <input className="input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input" value={form.description || ''} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="active" checked={form.isActive} onChange={e => setForm(f => ({...f, isActive: e.target.checked}))} />
            <label htmlFor="active" className="text-sm text-gray-700">Bot is active</label>
          </div>
        </div>
        <div className="card space-y-4">
          <h3 className="font-medium text-sm text-gray-900">Appearance</h3>
          <div>
            <label className="label">Primary color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm(f => ({...f, appearance: {...f.appearance, primaryColor: c}}))}
                  className={`w-7 h-7 rounded-full transition-all ${form.appearance?.primaryColor === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                  style={{ background: c }} />
              ))}
            </div>
          </div>
          <div>
            <label className="label">Display name</label>
            <input className="input" value={form.appearance?.botName || ''} onChange={e => setForm(f => ({...f, appearance: {...f.appearance, botName: e.target.value}}))} />
          </div>
          <div>
            <label className="label">Greeting message</label>
            <input className="input" value={form.appearance?.greetingMessage || ''} onChange={e => setForm(f => ({...f, appearance: {...f.appearance, greetingMessage: e.target.value}}))} />
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn btn-primary">
            <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
          </button>
          <Link href="/dashboard/chatbots" className="btn">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
