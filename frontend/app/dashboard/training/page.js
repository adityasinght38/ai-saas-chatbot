'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { chatbots as api } from '../../../lib/api';
import { Plus, Trash2, Bot, Zap, Upload } from 'lucide-react';

const TEMPLATES = [
  { q: 'What are your business hours?', a: 'We are open Monday to Friday, 9AM–6PM EST. Online support is 24/7!' },
  { q: 'How do I reset my password?', a: 'Click "Forgot Password" on the login page and follow the email instructions.' },
  { q: 'What is your refund policy?', a: 'We offer a 30-day money-back guarantee on all plans, no questions asked.' },
  { q: 'How do I contact support?', a: 'You can reach us at support@company.com or use the live chat on our website.' },
  { q: 'Do you offer a free trial?', a: 'Yes! We offer a 14-day free trial with full access to all features. No credit card required.' },
  { q: 'What payment methods do you accept?', a: 'We accept Visa, Mastercard, PayPal, and bank transfers.' },
];

export default function TrainingPage() {
  const searchParams = useSearchParams();
  const [bots, setBots] = useState([]);
  const [selectedBot, setSelectedBot] = useState(searchParams.get('bot') || '');
  const [botData, setBotData] = useState(null);
  const [form, setForm] = useState({ question: '', answer: '' });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.list().then(d => {
      setBots(d.chatbots || []);
      if (!selectedBot && d.chatbots?.length > 0) setSelectedBot(d.chatbots[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selectedBot) return;
    setLoading(true);
    api.get(selectedBot).then(d => setBotData(d.chatbot)).finally(() => setLoading(false));
  }, [selectedBot]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) return;
    setSaving(true); setMsg('');
    try {
      await api.addTraining(selectedBot, form.question, form.answer);
      const d = await api.get(selectedBot);
      setBotData(d.chatbot);
      setForm({ question: '', answer: '' });
      setMsg('✓ Entry added!');
      setTimeout(() => setMsg(''), 2000);
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entryId) => {
    try {
      await api.removeTraining(selectedBot, entryId);
      setBotData(prev => ({ ...prev, trainingData: prev.trainingData.filter(t => t._id !== entryId) }));
    } catch (err) {
      alert(err.message);
    }
  };

  const fillTemplate = (q, a) => setForm({ question: q, answer: a });

  const handleBulkTemplate = async () => {
    if (!selectedBot) return;
    setSaving(true);
    try {
      await api.bulkTrain(selectedBot, TEMPLATES);
      const d = await api.get(selectedBot);
      setBotData(d.chatbot);
      setMsg(`✓ Added ${TEMPLATES.length} templates!`);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Bot selector */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Training bot:</label>
        <select className="input w-auto" value={selectedBot} onChange={e => setSelectedBot(e.target.value)}>
          {bots.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
        <span className="text-xs text-gray-400">{botData?.trainingData?.length || 0} entries</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Add form */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-medium text-gray-900 text-sm mb-4">Add Q&amp;A pair</h3>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="label">Question</label>
                <input className="input" placeholder="e.g. What are your business hours?"
                  value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))} />
              </div>
              <div>
                <label className="label">Answer</label>
                <textarea className="input" rows={4} placeholder="The answer your bot should give..."
                  value={form.answer} onChange={e => setForm(f => ({ ...f, answer: e.target.value }))} />
              </div>
              <div className="flex items-center gap-3">
                <button type="submit" disabled={saving || !selectedBot} className="btn btn-primary">
                  <Plus size={15} /> {saving ? 'Adding...' : 'Add entry'}
                </button>
                {msg && <span className={`text-xs ${msg.startsWith('Error') ? 'text-red-500' : 'text-green-600'}`}>{msg}</span>}
              </div>
            </form>
          </div>

          {/* Quick templates */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900 text-sm">Quick templates</h3>
              <button onClick={handleBulkTemplate} disabled={saving || !selectedBot} className="btn text-xs py-1 px-2.5">
                <Upload size={12} /> Add all
              </button>
            </div>
            <div className="space-y-1.5">
              {TEMPLATES.map((t, i) => (
                <button key={i} onClick={() => fillTemplate(t.q, t.a)}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs text-gray-600 hover:bg-gray-50 border border-gray-100 transition-colors">
                  {t.q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Training data list */}
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-4">Training data</h3>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-lg" />)}</div>
          ) : !botData?.trainingData?.length ? (
            <div className="text-center py-12">
              <Bot size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-400">No training data yet.</p>
              <p className="text-xs text-gray-400 mt-1">Add Q&amp;A pairs to teach your bot.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {botData.trainingData.map(entry => (
                <div key={entry._id} className="border border-gray-100 rounded-lg p-3 hover:border-gray-200 transition-colors">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-start gap-2">
                      <span className="badge badge-indigo mt-0.5">Q</span>
                      <p className="text-xs font-medium text-gray-800">{entry.question}</p>
                    </div>
                    <button onClick={() => handleDelete(entry._id)}
                      className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0">
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 pl-8">{entry.answer}</p>
                  {entry.keywords?.length > 0 && (
                    <div className="flex gap-1 flex-wrap pl-8 mt-1.5">
                      {entry.keywords.slice(0, 4).map(k => (
                        <span key={k} className="text-xs bg-gray-50 text-gray-400 px-1.5 py-0.5 rounded">#{k}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
