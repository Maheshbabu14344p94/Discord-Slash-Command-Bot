'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import {
  LayoutDashboard,
  Terminal,
  LineChart,
  Server,
  Sparkles,
  Settings,
  ShieldAlert,
  Cpu,
  LogOut,
  Bell,
  Search,
  Menu,
  ChevronRight,
  Volume2,
  VolumeX,
  Bot,
  User as UserIcon,
  X
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/dashboard/commands', label: 'Slash Commands', icon: Terminal },
  { path: '/dashboard/analytics', label: 'Analytics', icon: LineChart },
  { path: '/dashboard/servers', label: 'Servers', icon: Server },
  { path: '/dashboard/ai', label: 'AI Intelligence', icon: Sparkles },
  { path: '/dashboard/monitoring', label: 'System Health', icon: Cpu },
  { path: '/dashboard/audit', label: 'Audit Logs', icon: ShieldAlert },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout, isSimulatedMode } = useAuth();
  const { playHover, playClick, playSuccess, isMuted, setMuted } = useSound();
  
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [notifications, setNotifications] = useState<any[]>([
    { id: '1', title: 'Slack Mirror Dispatched', desc: 'Successfully forwarded /report login broken', time: '2m ago', unread: true },
    { id: '2', title: 'AI Analysis Complete', desc: 'Category: auth | Priority: CRITICAL (Confidence 98%)', time: '2m ago', unread: true },
    { id: '3', title: 'Server Connected', desc: 'Engineering Hub bot session established', time: '1h ago', unread: false },
  ]);

  // Auth Guard redirect
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  // Listen for JWT expiry event
  useEffect(() => {
    const handleExpiry = () => {
      logout();
      router.push('/login');
    };
    window.addEventListener('auth_expired', handleExpiry);
    return () => window.removeEventListener('auth_expired', handleExpiry);
  }, [logout, router]);

  // Keyboard shortcut listener (CTRL+K for command palette, G D for dashboard, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        playClick();
      }
      
      // Shortcut helper (G D = Go Dashboard, G C = Go Commands, etc.)
      if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        if (e.key === 'd') {
          router.push('/dashboard');
        } else if (e.key === 'c') {
          router.push('/dashboard/commands');
        } else if (e.key === 'a') {
          router.push('/dashboard/analytics');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-primary">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"
          />
          <span className="font-mono text-xs text-slate-500 tracking-wider">SECURE TUNNEL INITIALIZING...</span>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => n.unread).length;

  const handleMarkAllRead = () => {
    playSuccess();
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleCommandPaletteSelect = (path: string) => {
    setIsCommandPaletteOpen(false);
    playClick();
    router.push(path);
  };

  return (
    <div className="min-h-screen bg-background-primary flex relative">
      
      {/* ========================================== */}
      {/* 1. GLASS EXPANDABLE SIDEBAR */}
      {/* ========================================== */}
      <motion.aside
        className="fixed left-0 top-0 h-screen z-40 glass-card border-y-0 border-l-0 bg-background-primary/40 flex flex-col justify-between pt-6 pb-4"
        animate={{ width: isSidebarExpanded ? 240 : 72 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        onMouseEnter={() => setIsSidebarExpanded(true)}
        onMouseLeave={() => setIsSidebarExpanded(false)}
      >
        <div className="flex flex-col gap-8">
          {/* Logo element */}
          <div className="flex items-center gap-3 px-4.5 h-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 p-[1.5px] shrink-0">
              <div className="w-full h-full bg-background-primary rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <AnimatePresence>
              {isSidebarExpanded && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="font-heading font-extrabold text-sm tracking-widest bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent uppercase"
                >
                  Nebula
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Nav links */}
          <nav className="flex flex-col gap-1.5 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path || pathname?.startsWith(item.path + '/');
              
              return (
                <Link key={item.path} href={item.path} onClick={playClick} onMouseEnter={playHover}>
                  <div
                    className={`flex items-center gap-3.5 px-3 py-3 rounded-xl transition-all duration-300 relative group cursor-pointer ${
                      isActive 
                        ? 'text-white' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    {/* Glowing active indicator pill */}
                    {isActive && (
                      <motion.div
                        layoutId="active-nav"
                        className="absolute inset-0 bg-gradient-to-r from-violet-600/20 to-cyan-500/10 border border-violet-500/30 rounded-xl -z-10 shadow-[0_0_15px_rgba(124,58,237,0.1)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-cyan-400' : 'group-hover:text-slate-200'}`} />
                    
                    <AnimatePresence>
                      {isSidebarExpanded && (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          className="text-xs font-semibold tracking-wide whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer sidebar items */}
        <div className="px-3 flex flex-col gap-2">
          {/* Simulation mode warning badge */}
          {isSimulatedMode && isSidebarExpanded && (
            <div className="mx-2 p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-mono text-cyan-400 leading-normal">
              🛸 Simulation Mode Active
            </div>
          )}

          <button
            onClick={() => {
              playClick();
              logout();
              router.push('/login');
            }}
            onMouseEnter={playHover}
            className="flex items-center gap-3.5 px-3 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition-all w-full text-left"
          >
            <LogOut className="w-5 h-5 shrink-0 text-slate-400 hover:text-red-400" />
            <AnimatePresence>
              {isSidebarExpanded && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="text-xs font-semibold tracking-wide whitespace-nowrap"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* ========================================== */}
      {/* 2. TOP HORIZONTAL NAVIGATION BAR */}
      {/* ========================================== */}
      <div className="flex-1 pl-[72px] flex flex-col min-h-screen">
        
        <header className="h-18 glass-nav px-6 md:px-8 flex items-center justify-between sticky top-0 z-30">
          {/* Left breadcrumb */}
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-slate-500 font-mono">NEBULA</span>
            <ChevronRight className="w-4 h-4 text-slate-600" />
            <span className="text-white capitalize font-heading">
              {pathname?.split('/').pop() || 'Overview'}
            </span>
          </div>

          {/* Center search trigger */}
          <div 
            onClick={() => { playClick(); setIsCommandPaletteOpen(true); }}
            className="hidden md:flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 rounded-xl text-slate-500 hover:text-slate-400 text-xs w-72 transition-all duration-300 cursor-pointer select-none"
            onMouseEnter={playHover}
          >
            <Search className="w-4 h-4 text-slate-500" />
            <span>Search or command...</span>
            <kbd className="ml-auto px-1.5 py-0.5 rounded bg-white/10 text-[9px] font-mono border border-white/10 text-slate-400">Ctrl K</kbd>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-4">
            
            {/* Discord Bot status badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <Bot className="w-3.5 h-3.5" />
                BOT: ONLINE
              </span>
            </div>

            {/* System audio toggle */}
            <button 
              onClick={() => { setMuted(!isMuted); playClick(); }}
              onMouseEnter={playHover}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all"
            >
              {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5 text-violet-400" />}
            </button>

            {/* Notification bell */}
            <div className="relative">
              <button 
                onClick={() => { playClick(); setIsNotificationOpen(!isNotificationOpen); }}
                onMouseEnter={playHover}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all relative"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-violet-600 text-[9px] font-bold text-white rounded-full flex items-center justify-center animate-bounce shadow-[0_0_10px_rgba(124,58,237,0.8)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification dropdown */}
              <AnimatePresence>
                {isNotificationOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-3 w-80 glass-card rounded-2xl p-4 shadow-xl z-50 text-left"
                  >
                    <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
                      <span className="font-heading font-bold text-sm text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} className="text-[10px] font-mono text-violet-400 hover:text-violet-300 uppercase tracking-wider">
                          Mark read
                        </button>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-3 max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className={`p-2.5 rounded-xl transition-all border ${n.unread ? 'bg-white/5 border-violet-500/20' : 'bg-transparent border-transparent'}`}>
                          <div className="flex justify-between items-start mb-1">
                            <span className={`text-xs font-bold ${n.unread ? 'text-white' : 'text-slate-300'}`}>{n.title}</span>
                            <span className="text-[9px] font-mono text-slate-600">{n.time}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">{n.desc}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Droplist (Avatar) */}
            <div className="relative">
              <button 
                onClick={() => { playClick(); setIsProfileDropdownOpen(!isProfileDropdownOpen); }}
                onMouseEnter={playHover}
                className="w-9 h-9 rounded-xl overflow-hidden border border-white/10 hover:border-violet-500/40 transition-all flex items-center justify-center bg-white/5"
              >
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-4 h-4 text-slate-400" />
                )}
              </button>

              <AnimatePresence>
                {isProfileDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-3 w-48 glass-card rounded-2xl p-3 shadow-xl z-50 text-left"
                  >
                    <div className="px-2 py-2 border-b border-white/5 mb-2">
                      <span className="block text-xs font-bold text-white leading-none mb-1">{user?.name}</span>
                      <span className="text-[10px] font-mono text-slate-500">{user?.role}</span>
                    </div>
                    <button
                      onClick={() => {
                        playClick();
                        logout();
                        router.push('/login');
                      }}
                      className="w-full text-left px-2.5 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/5 rounded-xl flex items-center gap-2 transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        {/* 3. CORE PAGE WRAPPER */}
        <main className="flex-1 p-6 md:p-8 relative max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* ========================================== */}
      {/* 4. COMMAND PALETTE MODAL (CTRL+K) */}
      {/* ========================================== */}
      <AnimatePresence>
        {isCommandPaletteOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-sm">
            
            {/* Backdrop click closer */}
            <div className="absolute inset-0" onClick={() => { playClick(); setIsCommandPaletteOpen(false); }} />

            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg glass-card rounded-card shadow-2xl overflow-hidden relative z-10 p-0"
            >
              <div className="flex items-center gap-3 px-4 py-4 border-b border-white/5">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Type a navigation command (e.g., 'go commands')..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-white text-sm w-full placeholder:text-slate-600"
                  autoFocus
                />
                <button onClick={() => { playClick(); setIsCommandPaletteOpen(false); }}>
                  <X className="w-4 h-4 text-slate-500 hover:text-white" />
                </button>
              </div>

              {/* Suggestions */}
              <div className="p-3 max-h-64 overflow-y-auto flex flex-col gap-1">
                <span className="px-3 py-1.5 text-[10px] font-mono font-bold text-slate-600 uppercase tracking-widest">Navigation</span>
                
                {navItems
                  .filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(item => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.path}
                        onClick={() => handleCommandPaletteSelect(item.path)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white text-xs cursor-pointer select-none transition-all"
                      >
                        <Icon className="w-4.5 h-4.5 text-slate-500" />
                        <span>Go to {item.label}</span>
                        <kbd className="ml-auto text-[9px] font-mono text-slate-600 uppercase">Go</kbd>
                      </div>
                    );
                  })}
              </div>

              <div className="px-4 py-3 bg-white/[0.02] border-t border-white/5 text-[10px] font-mono text-slate-600 flex items-center justify-between">
                <span>Press ↑↓ to navigate, Enter to select</span>
                <span>ESC to close</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
export type MouseMoveEvent = any;
export type MouseEvent = any;
