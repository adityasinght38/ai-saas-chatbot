'use client';
import { useState } from 'react';
import { useAuth } from '../../../lib/auth-context';
import { auth as authApi } from '../../../lib/api';
import { User, Lock, CreditCard, Save } from 'lucide-react';

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', company: user?.company || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true); setProfileMsg('');
    try {
      const data = await authApi.updateProfile(profile);
      setUser(data.user);
      setProfileMsg('✓ Profile updated!');
    } catch (err) {
      setProfileMsg('Error: ' + err.message);
    } finally {
      setSavingProfile(false);
      setTimeout(() => setProfileMsg(''), 3000);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) { setPwMsg('Passwords do not match.'); return; }
    setSavingPw(true); setPwMsg('');
    try {
      await authApi.changePassword(passwords.currentPassword, passwords.newPassword);
      setPwMsg('✓ Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwMsg('Error: ' + err.message);
    } finally {
      setSavingPw(false);
      setTimeout(() => setPwMsg(''), 3000);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      {/* Profile */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <User size={16} className="text-gray-400" />
          <h3 className="font-medium text-gray-900 text-sm">Profile</h3>
        </div>
        <form onSubmit={handleProfile} className="space-y-3">
          <div>
            <label className="label">Full name</label>
            <input className="input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" value={user?.email} disabled className="input bg-gray-50 text-gray-400 cursor-not-allowed" />
          </div>
          <div>
            <label className="label">Company</label>
            <input className="input" value={profile.company} onChange={e => setProfile(p => ({ ...p, company: e.target.value }))} placeholder="Optional" />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={savingProfile} className="btn btn-primary">
              <Save size={14} /> {savingProfile ? 'Saving...' : 'Save changes'}
            </button>
            {profileMsg && <span className={`text-xs ${profileMsg.startsWith('Error') ? 'text-red-500' : 'text-green-600'}`}>{profileMsg}</span>}
          </div>
        </form>
      </div>

      {/* Password */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Lock size={16} className="text-gray-400" />
          <h3 className="font-medium text-gray-900 text-sm">Change password</h3>
        </div>
        <form onSubmit={handlePassword} className="space-y-3">
          <div>
            <label className="label">Current password</label>
            <input type="password" className="input" value={passwords.currentPassword}
              onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} required />
          </div>
          <div>
            <label className="label">New password</label>
            <input type="password" className="input" value={passwords.newPassword} minLength={6}
              onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" className="input" value={passwords.confirm}
              onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} required />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={savingPw} className="btn btn-primary">
              <Lock size={14} /> {savingPw ? 'Changing...' : 'Change password'}
            </button>
            {pwMsg && <span className={`text-xs ${pwMsg.startsWith('Error') ? 'text-red-500' : 'text-green-600'}`}>{pwMsg}</span>}
          </div>
        </form>
      </div>

      {/* Plan */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard size={16} className="text-gray-400" />
          <h3 className="font-medium text-gray-900 text-sm">Current plan</h3>
        </div>
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-3">
          <div>
            <p className="font-medium text-gray-900 capitalize">{user?.plan || 'Free'} plan</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {user?.chatbotsLimit === -1 ? 'Unlimited chatbots' : `Up to ${user?.chatbotsLimit} chatbots`}
            </p>
          </div>
          <span className="badge badge-indigo capitalize">{user?.plan}</span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center text-xs">
          {[
            { plan: 'Free', price: '$0', bots: '3 bots' },
            { plan: 'Pro', price: '$29/mo', bots: '10 bots' },
            { plan: 'Enterprise', price: 'Custom', bots: 'Unlimited' },
          ].map(p => (
            <div key={p.plan} className={`border rounded-lg p-3 ${p.plan.toLowerCase() === user?.plan ? 'border-primary-300 bg-primary-50' : 'border-gray-100'}`}>
              <p className="font-medium text-gray-800">{p.plan}</p>
              <p className="text-gray-500 mt-0.5">{p.price}</p>
              <p className="text-gray-400 mt-0.5">{p.bots}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
