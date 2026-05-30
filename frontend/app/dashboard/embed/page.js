'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { chatbots as cbApi } from '../../../lib/api';
import { Copy, Check, Bot, ExternalLink } from 'lucide-react';

const COLORS = ['#6366f1','#10b981','#ef4444','#f59e0b','#0ea5e9','#8b5cf6','#ec4899','#14b8a6'];

export default function EmbedPage() {
  const searchParams = useSearchParams();
  const [bots, setBots] = useState([]);
  const [selectedBot, setSelectedBot] = useState(searchParams.get('bot') || '');
  const [botData, setBotData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [previewColor, setPreviewColor] = useState('#6366f1');
  const [previewName, setPreviewName] = useState('Assistant');
  const [previewGreet, setPreviewGreet] = useState('Hi! How can I help you today? 👋');

  useEffect(() => {
    cbApi.list().then(d => {
      setBots(d.chatbots || []);
      if (!selectedBot && d.chatbots?.length > 0) setSelectedBot(d.chatbots[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selectedBot) return;
    cbApi.get(selectedBot).then(d => {
      setBotData(d.chatbot);
      setPreviewColor(d.chatbot.appearance?.primaryColor || '#6366f1');
      setPreviewName(d.chatbot.appearance?.botName || d.chatbot.name);
      setPreviewGreet(d.chatbot.appearance?.greetingMessage || 'Hi! How can I help you today? 👋');
    });
  }, [selectedBot]);

  const clientUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const embedCode = botData ? `<!-- ChatSaaS Widget -->
<script
  src="${clientUrl}/embed.js"
  data-bot-id="${botData.apiKey}"
  data-primary-color="${previewColor}"
  defer
></script>` : '';

  const copyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Config */}
      <div className="space-y-4">
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-4">Select chatbot</h3>
          <select className="input" value={selectedBot} onChange={e => setSelectedBot(e.target.value)}>
            {bots.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
        </div>

        <div className="card space-y-4">
          <h3 className="font-medium text-gray-900 text-sm">Customize widget</h3>

          <div>
            <label className="label">Primary color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setPreviewColor(c)}
                  className={`w-7 h-7 rounded-full transition-all ${previewColor === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''}`}
                  style={{ background: c }} />
              ))}
            </div>
          </div>

          <div>
            <label className="label">Display name</label>
            <input className="input" value={previewName} onChange={e => setPreviewName(e.target.value)} />
          </div>

          <div>
            <label className="label">Greeting message</label>
            <input className="input" value={previewGreet} onChange={e => setPreviewGreet(e.target.value)} />
          </div>
        </div>

        {/* Embed code */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900 text-sm">Embed code</h3>
            <button onClick={copyCode} className="btn text-xs py-1 px-2.5">
              {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
            </button>
          </div>
          <pre className="bg-gray-900 text-green-400 rounded-lg p-4 text-xs overflow-x-auto font-mono leading-relaxed whitespace-pre-wrap">
            {embedCode || '← Select a chatbot first'}
          </pre>
          <p className="text-xs text-gray-400 mt-2">
            Paste this before the <code className="bg-gray-100 px-1 rounded">&lt;/body&gt;</code> tag on any webpage.
          </p>
        </div>

        {botData && (
          <div className="card bg-blue-50 border-blue-100">
            <h3 className="font-medium text-blue-800 text-sm mb-2">Bot API key</h3>
            <code className="text-xs text-blue-700 font-mono break-all">{botData.apiKey}</code>
            <p className="text-xs text-blue-500 mt-1.5">Keep this private. Use it to send messages via the API.</p>
          </div>
        )}
      </div>

      {/* Preview */}
      <div>
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-4">Widget preview</h3>
          <div className="bg-gray-100 rounded-xl p-6 min-h-[420px] flex items-end justify-end relative">
            <div className="text-xs text-gray-400 absolute top-3 left-3">Your website</div>

            {/* Widget */}
            <div className="w-72 shadow-xl rounded-2xl overflow-hidden bg-white border border-gray-100">
              {/* Header */}
              <div className="px-4 py-3 flex items-center gap-3" style={{ background: previewColor }}>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot size={16} color="white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{previewName}</p>
                  <p className="text-xs text-white/70 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block"></span> Online
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="p-3 space-y-2 min-h-[180px]">
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: previewColor + '20' }}>
                    <Bot size={11} style={{ color: previewColor }} />
                  </div>
                  <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-3 py-2 text-xs text-gray-700 max-w-[85%]">
                    {previewGreet}
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="px-3 py-2 rounded-2xl rounded-br-sm text-xs text-white max-w-[80%]" style={{ background: previewColor }}>
                    What are your hours?
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: previewColor + '20' }}>
                    <Bot size={11} style={{ color: previewColor }} />
                  </div>
                  <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-3 py-2 text-xs text-gray-700 max-w-[85%]">
                    We're open Mon–Fri, 9AM–6PM EST!
                  </div>
                </div>
              </div>

              {/* Input */}
              <div className="border-t border-gray-100 px-3 py-2 flex items-center gap-2">
                <input className="flex-1 text-xs text-gray-500 outline-none border-none bg-transparent" placeholder="Type a message..." readOnly />
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: previewColor }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mt-4">
          <h3 className="font-medium text-gray-900 text-sm mb-2">Allowed domains</h3>
          <p className="text-xs text-gray-400 mb-3">Restrict which websites can use your widget. Leave empty to allow all.</p>
          {botData?.allowedDomains?.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {botData.allowedDomains.map(d => (
                <span key={d} className="badge badge-indigo">{d}</span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-300">All domains allowed</p>
          )}
        </div>
      </div>
    </div>
  );
}
