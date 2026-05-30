'use client';
import { useState, useEffect } from 'react';
import { admin as adminApi } from '../../../lib/api';
import { Users, Bot, MessageSquare, Activity, Shield, ToggleLeft, ToggleRight } from 'lucide-react';

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="card flex items-center gap-3">
      <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-indigo-500" />
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-xl font-semibold text-gray-900">{value ?? '...'}</p>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);

  useEffect(() => {
    Promise.all([adminApi.stats(), adminApi.users()])
      .then(([s, u]) => { setStats(s); setUsers(u.users || []); })
      .catch(err => alert('Admin access required: ' + err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id) => {
    setToggling(id);
    try {
      await adminApi.toggleUser(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
    } catch (err) {
      alert(err.message);
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-amber-600 bg-amber-50 border border-amber-100 px-4 py-2.5 rounded-lg text-sm">
        <Shield size={15} /> Admin panel — changes affect all users
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total users" value={stats?.totalUsers?.toLocaleString()} icon={Users} />
        <StatCard label="Total chatbots" value={stats?.totalBots?.toLocaleString()} icon={Bot} />
        <StatCard label="Total messages" value={stats?.totalMessages?.toLocaleString()} icon={MessageSquare} />
        <StatCard label="Platform status" value="Healthy" icon={Activity} />
      </div>

      {/* Users table */}
      <div className="card">
        <h3 className="font-medium text-gray-900 text-sm mb-4">All users</h3>
        {loading ? (
          <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-12 bg-gray-50 animate-pulse rounded-lg" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['User','Email','Plan','Role','Bots','Status','Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(user => (
                  <tr key={user._id} className="hover:bg-gray-50/50">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-xs font-medium text-primary-700 flex-shrink-0">
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-800 truncate max-w-[120px]">{user.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-gray-500 text-xs">{user.email}</td>
                    <td className="py-3 pr-4">
                      <span className={`badge capitalize ${user.plan === 'enterprise' ? 'badge-indigo' : user.plan === 'pro' ? 'badge-green' : 'badge-gray'}`}>
                        {user.plan}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`badge ${user.role === 'admin' ? 'badge-red' : 'badge-gray'}`}>{user.role}</span>
                    </td>
                    <td className="py-3 pr-4 text-gray-500 text-xs">{user.chatbotsLimit === -1 ? '∞' : user.chatbotsLimit} limit</td>
                    <td className="py-3 pr-4">
                      <span className={`badge ${user.isActive ? 'badge-green' : 'badge-gray'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => handleToggle(user._id)}
                        disabled={toggling === user._id}
                        className={`text-xs btn py-1 px-2.5 ${user.isActive ? 'text-red-500 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                      >
                        {toggling === user._id ? '...' : user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
