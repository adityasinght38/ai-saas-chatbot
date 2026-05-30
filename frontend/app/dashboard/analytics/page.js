'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { chatbots as cbApi, analytics as analyticsApi } from '../../../lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { MessageSquare, Users, Clock, AlertTriangle, ThumbsUp, ThumbsDown } from 'lucide-react';

const COLORS = { trained: '#6366f1', ai: '#10b981', fallback: '#f59e0b' };
const RANGES = ['24h','7d','30d','90d'];

function StatCard({ label, value, icon: Icon, color = 'text-primary-500' }) {
  return (
    <div className="card flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
        <Icon size={16} className={color} />
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-lg font-semibold text-gray-900">{value ?? '—'}</p>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const searchParams = useSearchParams();
  const [bots, setBots] = useState([]);
  const [selectedBot, setSelectedBot] = useState(searchParams.get('bot') || '');
  const [range, setRange] = useState('7d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cbApi.list().then(d => {
      setBots(d.chatbots || []);
      if (!selectedBot && d.chatbots?.length > 0) setSelectedBot(d.chatbots[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selectedBot) return;
    setLoading(true);
    analyticsApi.get(selectedBot, range).then(setData).finally(() => setLoading(false));
  }, [selectedBot, range]);

  const pieData = data ? [
    { name: 'Trained', value: data.responseTypes?.trained || 0 },
    { name: 'AI', value: data.responseTypes?.ai || 0 },
    { name: 'Fallback', value: data.responseTypes?.fallback || 0 },
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <select className="input w-auto" value={selectedBot} onChange={e => setSelectedBot(e.target.value)}>
          {bots.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
        <div className="flex rounded-lg border border-gray-200 overflow-hidden">
          {RANGES.map(r => (
            <button key={r} onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-xs transition-colors ${range === r ? 'bg-primary-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
              {r}
            </button>
          ))}
        </div>
        {loading && <span className="text-xs text-gray-400">Loading...</span>}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total messages" value={data?.overview?.totalMessages?.toLocaleString()} icon={MessageSquare} />
        <StatCard label="Unique sessions" value={data?.overview?.uniqueSessions?.toLocaleString()} icon={Users} />
        <StatCard label="Avg response time" value={data?.overview?.avgResponseTime ? `${data.overview.avgResponseTime}ms` : null} icon={Clock} color="text-blue-500" />
        <StatCard label="Fallback rate" value={data?.overview?.fallbackRate != null ? `${data.overview.fallbackRate}%` : null} icon={AlertTriangle} color="text-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Chart */}
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-4">Messages over time</h3>
          {data?.chartData?.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                  tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={25} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
                  formatter={(v) => [v, 'Messages']} labelFormatter={l => `Date: ${l}`} />
                <Bar dataKey="count" fill="#6366f1" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-300 text-sm">No data yet</div>
          )}
        </div>

        {/* Response types */}
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-4">Response breakdown</h3>
          {pieData.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={Object.values(COLORS)[i]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-300 text-sm">No data yet</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top queries */}
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-4">Top user queries</h3>
          {data?.topQueries?.length ? (
            <div className="space-y-2">
              {data.topQueries.map((q, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-4">{i+1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 truncate">{q.query}</p>
                    <div className="h-1.5 bg-gray-100 rounded mt-1">
                      <div className="h-full bg-primary-400 rounded" style={{ width: `${Math.round(q.count / data.topQueries[0].count * 100)}%` }} />
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{q.count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-gray-300">No queries yet</p>}
        </div>

        {/* Feedback */}
        <div className="card">
          <h3 className="font-medium text-gray-900 text-sm mb-4">User feedback</h3>
          {data?.feedback ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ThumbsUp size={16} className="text-green-500" />
                  <span className="text-sm text-gray-700">Positive</span>
                </div>
                <span className="font-semibold text-gray-900">{data.feedback.positive}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ThumbsDown size={16} className="text-red-400" />
                  <span className="text-sm text-gray-700">Negative</span>
                </div>
                <span className="font-semibold text-gray-900">{data.feedback.negative}</span>
              </div>
              {data.overview?.satisfactionRate != null && (
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Satisfaction rate</span>
                    <span className="font-medium text-gray-700">{data.overview.satisfactionRate}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className="h-full bg-green-400 rounded-full transition-all" style={{ width: `${data.overview.satisfactionRate}%` }} />
                  </div>
                </div>
              )}
            </div>
          ) : <p className="text-sm text-gray-300">No feedback yet</p>}
        </div>
      </div>
    </div>
  );
}
