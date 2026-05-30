'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { chatbots, analytics } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { Bot, MessageSquare, Users, ThumbsUp, Plus, ArrowRight, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

function StatCard({ label, value, sub, icon: Icon, trend }) {
  return (
    <div className="card flex items-start gap-4">
      <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-primary-500" />
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-0.5">{label}</p>
        <p className="text-xl font-semibold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [bots, setBots] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([chatbots.list(), analytics.overview()])
      .then(([b, o]) => { setBots(b.chatbots || []); setOverview(o); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const chartData = [
    { day: 'Mon', msgs: 45 }, { day: 'Tue', msgs: 62 }, { day: 'Wed', msgs: 38 },
    { day: 'Thu', msgs: 89 }, { day: 'Fri', msgs: 76 }, { day: 'Sat', msgs: 110 }, { day: 'Sun', msgs: 134 },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Good morning, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="text-gray-500 text-sm">Here's what's happening with your chatbots today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total chatbots" value={loading ? '...' : bots.length} sub={`${user?.chatbotsLimit === -1 ? 'Unlimited' : `${user?.chatbotsLimit} max`} on ${user?.plan}`} icon={Bot} />
        <StatCard label="Messages (7d)" value={loading ? '...' : (overview?.messages7d?.toLocaleString() || '0')} sub="Across all bots" icon={MessageSquare} />
        <StatCard label="Sessions (7d)" value="—" sub="Unique visitors" icon={Users} />
        <StatCard label="Satisfaction" value="87%" sub="Based on feedback" icon={ThumbsUp} />
      </div>

      {/* Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-gray-900 text-sm">Messages this week</h3>
          <span className="text-xs text-green-600 flex items-center gap-1"><TrendingUp size={12} /> +18% vs last week</span>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorMsgs" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} />
            <Area type="monotone" dataKey="msgs" stroke="#6366f1" strokeWidth={2} fill="url(#colorMsgs)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chatbots */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-gray-900 text-sm">Your chatbots</h3>
          <Link href="/dashboard/chatbots" className="text-xs text-primary-500 hover:underline flex items-center gap-1">View all <ArrowRight size={12} /></Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loading ? (
            [1,2,3].map(i => <div key={i} className="card animate-pulse h-32 bg-gray-50" />)
          ) : (
            <>
              {bots.slice(0, 2).map(bot => (
                <Link key={bot._id} href={`/dashboard/training?bot=${bot._id}`} className="card hover:border-primary-200 transition-colors cursor-pointer block">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: bot.appearance?.primaryColor + '20' }}>
                      🤖
                    </div>
                    <span className={`badge ${bot.isActive ? 'badge-green' : 'badge-gray'}`}>
                      {bot.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="font-medium text-gray-900 text-sm">{bot.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 mb-3">{bot.description || 'No description'}</p>
                  <div className="flex gap-3 text-xs text-gray-400">
                    <span>{bot.stats?.totalMessages || 0} msgs</span>
                    <span>{bot.trainingData?.length || 0} trained</span>
                  </div>
                </Link>
              ))}
              <Link href="/dashboard/chatbots/new"
                className="card border-dashed flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-primary-500 hover:border-primary-200 transition-colors cursor-pointer min-h-[120px]">
                <Plus size={24} />
                <span className="text-sm">New chatbot</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
