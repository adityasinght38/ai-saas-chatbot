'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '../../lib/auth-context';
import {
  LayoutDashboard, Bot, Brain, BarChart2, MessageSquare,
  Code, Shield, Settings, LogOut, ChevronRight, Bell
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Chatbots', href: '/dashboard/chatbots', icon: Bot },
  { label: 'Training', href: '/dashboard/training', icon: Brain },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart2 },
  { label: 'Live Chat', href: '/dashboard/chat', icon: MessageSquare },
  { label: 'Embed Widget', href: '/dashboard/embed', icon: Code },
];

const adminItems = [
  { label: 'Admin Panel', href: '/dashboard/admin', icon: Shield },
];

function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="w-52 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-4 border-b border-gray-100">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <span className="font-semibold text-gray-900">ChatSaaS</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 overflow-y-auto space-y-0.5">
        <p className="text-xs font-medium text-gray-400 px-2 pt-2 pb-1">Main</p>
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
              pathname === href
                ? 'bg-primary-50 text-primary-700 font-medium'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}

        {user?.role === 'admin' && (
          <>
            <p className="text-xs font-medium text-gray-400 px-2 pt-4 pb-1">Admin</p>
            {adminItems.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                  pathname === href ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}>
                <Icon size={16} />{label}
              </Link>
            ))}
          </>
        )}

        <p className="text-xs font-medium text-gray-400 px-2 pt-4 pb-1">Account</p>
        <Link href="/dashboard/settings"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
          <Settings size={16} />Settings
        </Link>
      </nav>

      {/* User */}
      <div className="p-3 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">{user?.name || 'Loading...'}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.plan || 'free'} plan</p>
          </div>
          <button onClick={logout} className="text-gray-400 hover:text-red-500 transition-colors" title="Log out">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function TopBar({ title }) {
  return (
    <div className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
      <h1 className="font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        <button className="btn text-gray-500 p-2"><Bell size={16} /></button>
        <Link href="/dashboard/chatbots/new" className="btn btn-primary text-sm py-1.5">
          + New Bot
        </Link>
      </div>
    </div>
  );
}

function pageTitleFromPath(pathname) {
  const map = {
    '/dashboard': 'Dashboard',
    '/dashboard/chatbots': 'My Chatbots',
    '/dashboard/training': 'Training',
    '/dashboard/analytics': 'Analytics',
    '/dashboard/chat': 'Live Chat',
    '/dashboard/embed': 'Embed Widget',
    '/dashboard/admin': 'Admin Panel',
    '/dashboard/settings': 'Settings',
  };
  return map[pathname] || 'Dashboard';
}

function DashboardInner({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-10 h-10 bg-primary-500 rounded-xl mx-auto mb-3 animate-pulse"></div>
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    </div>
  );

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar title={pageTitleFromPath(pathname)} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <AuthProvider>
      <DashboardInner>{children}</DashboardInner>
    </AuthProvider>
  );
}
