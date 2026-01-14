import React, { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Send,
  Building2,
  Wallet,
  Bell,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Settings,
  GraduationCap,
} from 'lucide-react';
import { getCurrentParent, getNotifications, markAllNotificationsAsRead } from '../data/api';
import type { Parent, Notification } from '../types';
import { formatRelativeTime } from '../utils/format';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Invoices', href: '/invoices', icon: FileText },
  { name: 'Payments', href: '/payments', icon: CreditCard },
  { name: 'Submit Payment', href: '/submit-payment', icon: Send },
  { name: 'Bank Accounts', href: '/bank-accounts', icon: Building2 },
  { name: 'E-Payment Options', href: '/e-payment', icon: Wallet },
];

const Layout: React.FC = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [parent, setParent] = useState<Parent | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const [parentData, notifData] = await Promise.all([
        getCurrentParent(),
        getNotifications('parent-001'),
      ]);
      setParent(parentData);
      setNotifications(notifData);
    };
    loadData();
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-gradient-to-b from-indigo-950 to-indigo-900 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-20 items-center justify-between px-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/30">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Greenwood</h1>
                <p className="text-xs text-indigo-300">Payment Portal</p>
              </div>
            </Link>
            <button
              className="lg:hidden text-indigo-300 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-4 py-4">
            {navigation.map(item => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white/10 text-white shadow-lg shadow-black/10'
                      : 'text-indigo-200 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <item.icon
                    className={`h-5 w-5 transition-colors ${
                      isActive ? 'text-emerald-400' : 'text-indigo-400 group-hover:text-emerald-400'
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* ACS Sync Status */}
          <div className="mx-4 mb-4 rounded-xl bg-white/5 p-4">
            <div className="flex items-center gap-2 text-xs text-indigo-300">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Synced with ACS</span>
            </div>
            <p className="mt-1 text-xs text-indigo-400">Last sync: 2 minutes ago</p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/50 bg-white/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="hidden lg:block">
            <h2 className="text-lg font-semibold text-slate-800">
              {navigation.find(n => n.href === location.pathname)?.name || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 transition-colors"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowUserMenu(false);
                }}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-xs font-bold text-white shadow-lg shadow-rose-500/30">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white p-4 shadow-2xl shadow-slate-200/50 ring-1 ring-slate-100">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800">Notifications</h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs text-indigo-600 hover:text-indigo-700"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 space-y-2 overflow-y-auto">
                    {notifications.slice(0, 5).map(notif => (
                      <Link
                        key={notif.id}
                        to={notif.link || '#'}
                        className={`block rounded-xl p-3 transition-colors ${
                          notif.isRead ? 'bg-slate-50' : 'bg-indigo-50'
                        } hover:bg-slate-100`}
                        onClick={() => setShowNotifications(false)}
                      >
                        <p className="text-sm font-medium text-slate-800">{notif.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{notif.message}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatRelativeTime(notif.createdAt)}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User menu */}
            <div className="relative">
              <button
                className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-100 transition-colors"
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowNotifications(false);
                }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-sm font-medium text-slate-800">{parent?.name}</p>
                  <p className="text-xs text-slate-500">Parent Account</p>
                </div>
                <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white p-2 shadow-2xl shadow-slate-200/50 ring-1 ring-slate-100">
                  <div className="border-b border-slate-100 px-3 py-2 mb-2">
                    <p className="text-sm font-medium text-slate-800">{parent?.name}</p>
                    <p className="text-xs text-slate-500">{parent?.email}</p>
                  </div>
                  <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
                    <Settings className="h-4 w-4" />
                    Settings
                  </button>
                  <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
