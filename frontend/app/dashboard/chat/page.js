'use client';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { io } from 'socket.io-client';
import { chatbots as cbApi, chat as chatApi } from '../../../lib/api';
import { Send, ThumbsUp, ThumbsDown, Bot } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

function Message({ msg, onFeedback }) {
  return (
    <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}>
      {msg.role === 'bot' && (
        <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Bot size={13} className="text-primary-500" />
        </div>
      )}
      <div className={`max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
          msg.role === 'user'
            ? 'bg-primary-500 text-white rounded-br-sm'
            : 'bg-gray-100 text-gray-800 rounded-bl-sm'
        }`}>
          {msg.text}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300">
            {new Date(msg.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {msg.role === 'bot' && msg.id && !msg.feedback && (
            <div className="flex gap-1">
              <button onClick={() => onFeedback(msg.id, 'positive')} className="text-gray-300 hover:text-green-500 transition-colors"><ThumbsUp size={11} /></button>
              <button onClick={() => onFeedback(msg.id, 'negative')} className="text-gray-300 hover:text-red-400 transition-colors"><ThumbsDown size={11} /></button>
            </div>
          )}
          {msg.feedback && <span className="text-xs text-gray-300">{msg.feedback === 'positive' ? '👍' : '👎'}</span>}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const searchParams = useSearchParams();
  const [bots, setBots] = useState([]);
  const [selectedBot, setSelectedBot] = useState(searchParams.get('bot') || '');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sessionId] = useState(() => uuidv4());
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    cbApi.list().then(d => {
      setBots(d.chatbots || []);
      if (!selectedBot && d.chatbots?.length > 0) setSelectedBot(d.chatbots[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selectedBot) return;
    const bot = bots.find(b => b._id === selectedBot);
    const greeting = bot?.appearance?.greetingMessage || 'Hi! How can I help you today? 👋';
    setMessages([{ role: 'bot', text: greeting, ts: new Date() }]);

    // Connect socket
    const s = io(SOCKET_URL);
    s.emit('join_bot', selectedBot);
    setSocket(s);
    return () => s.disconnect();
  }, [selectedBot]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async () => {
    if (!input.trim() || !selectedBot) return;
    const userMsg = input.trim();
    setInput('');

    setMessages(prev => [...prev, { role: 'user', text: userMsg, ts: new Date() }]);
    setTyping(true);

    try {
      const bot = bots.find(b => b._id === selectedBot);
      const data = await chatApi.sendMessage(bot?.apiKey || selectedBot, userMsg, sessionId);
      setMessages(prev => [...prev, {
        role: 'bot', text: data.response, ts: new Date(), id: data.messageId, feedback: null
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot', text: 'Sorry, something went wrong. Please try again.', ts: new Date()
      }]);
    } finally {
      setTyping(false);
    }
  };

  const handleFeedback = async (messageId, feedback) => {
    try {
      await chatApi.submitFeedback(messageId, feedback);
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, feedback } : m));
    } catch {}
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 h-[calc(100vh-10rem)]">
      {/* Chat */}
      <div className="lg:col-span-2 card flex flex-col p-0 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
          <select className="input w-auto text-sm" value={selectedBot} onChange={e => setSelectedBot(e.target.value)}>
            {bots.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            <span className="text-xs text-gray-400">Live</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <Message key={i} msg={msg} onFeedback={handleFeedback} />
          ))}
          {typing && (
            <div className="flex gap-2 items-center">
              <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center"><Bot size={13} className="text-primary-500" /></div>
              <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
          <input
            className="input flex-1"
            placeholder="Type a message to test your bot..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          />
          <button onClick={sendMessage} disabled={!input.trim() || !selectedBot}
            className="btn btn-primary px-3 py-2 disabled:opacity-50">
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* Session info */}
      <div className="space-y-4">
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-3">Session info</h3>
          <div className="space-y-2 text-xs text-gray-500">
            <div className="flex justify-between"><span>Session ID</span><span className="font-mono text-gray-700 truncate ml-2">{sessionId.slice(0,12)}...</span></div>
            <div className="flex justify-between"><span>Messages</span><span className="font-medium text-gray-700">{messages.length}</span></div>
            <div className="flex justify-between"><span>Started</span><span className="text-gray-700">{new Date().toLocaleTimeString()}</span></div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-3">Quick test messages</h3>
          <div className="space-y-1.5">
            {['Hello!', 'What are your hours?', 'How do I return an item?', 'Tell me about pricing', 'Goodbye!'].map(q => (
              <button key={q} onClick={() => { setInput(q); }} className="w-full text-left px-3 py-2 rounded-lg text-xs text-gray-600 hover:bg-gray-50 border border-gray-100 transition-colors">
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
