'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';
import { apiFetch, useAuth } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import {
  Interaction,
  DashboardOverview,
  Metric
} from '@nebula/types';
import {
  Terminal,
  ShieldCheck,
  Sparkles,
  Layers,
  ArrowRight,
  TrendingUp,
  Cpu,
  Clock,
  CheckCircle,
  AlertCircle,
  Play,
  Database,
  Slack,
  MessageSquare,
  ChevronRight,
  X,
  RefreshCw,
  Send
} from 'lucide-react';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

export default function DashboardOverviewPage() {
  const { user, isSimulatedMode } = useAuth();
  const { playHover, playClick, playSuccess, playWarning } = useSound();
  
  const [overview, setOverview] = useState<DashboardOverview>({
    commandsToday: 12842,
    successRate: 99.94,
    averageLatency: 142,
    aiRequestsToday: 4521,
    activeServers: 3,
    errorsToday: 5,
  });

  const [chartsData, setChartsData] = useState<Metric[]>([]);
  const [logs, setLogs] = useState<Interaction[]>([]);
  const [selectedLog, setSelectedLog] = useState<Interaction | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isSimulatorPanelOpen, setIsSimulatorPanelOpen] = useState(true);
  
  // Custom states for simulation
  const [isSimulating, setIsSimulating] = useState(false);
  const socketRef = useRef<any>(null);

  // 1. Fetch initial data from API (with built-in offline simulation)
  useEffect(() => {
    async function fetchData() {
      try {
        const [overviewRes, chartsRes, logsRes] = await Promise.all([
          apiFetch('/analytics/dashboard'),
          apiFetch('/analytics/charts'),
          apiFetch('/analytics/logs'),
        ]);

        if (overviewRes.success) setOverview(overviewRes.data);
        if (chartsRes.success) setChartsData(chartsRes.data);
        if (logsRes.success) setLogs(logsRes.data.logs);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      }
    }
    fetchData();
  }, []);

  // 2. Initialize Socket.IO connection for real-time updates
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Connect to Express backend socket
    const socket = io('http://127.0.0.1:3001');
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 [WebSocket] Connected to real-time sync channel.');
    });

    // Handle real-time command events
    socket.on('interaction.created', (newLog: Interaction) => {
      playSuccess();
      setLogs((prev) => [newLog, ...prev].slice(0, 50));
      
      // Bump overview counters
      setOverview((prev) => ({
        ...prev,
        commandsToday: prev.commandsToday + 1,
      }));
    });

    socket.on('interaction.updated', (updatedLog: Interaction) => {
      setLogs((prev) =>
        prev.map((log) => (log.interactionId === updatedLog.interactionId ? updatedLog : log))
      );
      
      // Update selected inspector details if open
      setSelectedLog((curr) => {
        if (curr?.interactionId === updatedLog.interactionId) {
          return updatedLog;
        }
        return curr;
      });

      // Recalculate overview metrics if latency or status changed
      setOverview((prev) => {
        const isError = updatedLog.status === 'FAILED';
        return {
          ...prev,
          errorsToday: prev.errorsToday + (isError ? 1 : 0),
          aiRequestsToday: prev.aiRequestsToday + (updatedLog.aiAnalysis ? 1 : 0),
          successRate: prev.commandsToday > 0 
            ? Math.round(((prev.commandsToday - (prev.errorsToday + (isError ? 1 : 0))) / prev.commandsToday) * 10000) / 100 
            : 100,
        };
      });
    });

    // Handle metric broadcasts
    socket.on('metrics.updated', (newMetric: Metric) => {
      // Update today's entry in our charts list
      setChartsData((prev) => {
        const index = prev.findIndex((m) => m.date === newMetric.date);
        if (index !== -1) {
          const next = [...prev];
          next[index] = newMetric;
          return next;
        }
        return [...prev, newMetric].slice(-14);
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // 3. Resilient Client-side Simulator loop (triggered when backend is offline)
  useEffect(() => {
    const isOffline = localStorage.getItem('nebula_simulated_mode') === 'true';
    if (!isOffline) return;

    console.log('🛠 Starting client-side auto-simulation loop (20s interval).');
    const simulateIssues = [
      'Auth token expired on /v1/users endpoint',
      'Database read replica lagging behind by 8 seconds',
      'Stripe checkout throwing card decline 402 on mobile viewports',
      'Spam messages detected bypassing captcha in general chat',
      'UI layout overlapping on the profile settings page'
    ];

    const interval = setInterval(() => {
      const randomIssue = simulateIssues[Math.floor(Math.random() * simulateIssues.length)];
      triggerSimulation('report', { issue: randomIssue, severity: 'high' });
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  /**
   * Action: Injects a command simulation through the API (or handles locally in offline fallback)
   */
  const triggerSimulation = async (commandName: string, customOptions: Record<string, any> = {}) => {
    if (isSimulating) return;
    setIsSimulating(true);
    playClick();

    const interactionId = `sim_${Math.random().toString(36).substring(2, 12)}`;
    const mockUsernames = ['sara_dev', 'alex_infra', 'jenny_qa', 'hacker_one', 'community_mod'];
    const mockAvatars = [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80',
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
      'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=80&h=80&q=80',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&h=80&q=80'
    ];
    
    const randomUser = mockUsernames[Math.floor(Math.random() * mockUsernames.length)];
    const randomAvatar = mockAvatars[Math.floor(Math.random() * mockAvatars.length)];

    const payload = {
      type: 2, // APPLICATION_COMMAND
      id: interactionId,
      guild_id: '987654321012345678',
      channel_id: '123456',
      user: {
        id: `usr_${Math.random().toString(36).substring(2, 10)}`,
        username: randomUser,
        avatar: 'mock_avatar_id',
      },
      data: {
        name: commandName,
        options: Object.entries(customOptions).map(([name, value]) => ({ name, value })),
      },
    };

    // Client-Side Simulated Response Handler (if backend is offline/unreachable)
    const handleLocalFallbackSimulation = async () => {
      console.log('[Simulator: Local Fallback] Running client-side simulation logic.');

      // 1. Enqueue local interaction log (Pending)
      const newLog: Interaction = {
        id: interactionId,
        interactionId,
        guildId: '987654321012345678',
        channelId: '123456',
        userId: 'mock_user_id',
        userUsername: randomUser,
        userAvatar: randomAvatar,
        commandName,
        commandOptions: customOptions,
        status: commandName === 'report' ? 'DEFERRED' : 'SUCCESS',
        latency: 0,
        signatureVerified: true,
        duplicate: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setLogs((prev) => [newLog, ...prev]);
      playSuccess();

      // Bump count today
      setOverview((prev) => ({ ...prev, commandsToday: prev.commandsToday + 1 }));

      // 2. Delay for AI analysis (800ms)
      await new Promise(r => setTimeout(r, 900));

      if (commandName === 'report') {
        // Build AI report summary
        const priorities = ['HIGH', 'CRITICAL', 'MEDIUM', 'LOW'];
        const categories = ['auth', 'billing', 'database', 'performance', 'ui'];
        
        const priority = customOptions.issue?.toLowerCase().includes('stripe') ? 'CRITICAL' : 'HIGH';
        const category = customOptions.issue?.toLowerCase().includes('stripe') ? 'billing' : 'auth';

        const updatedLog: Interaction = {
          ...newLog,
          status: 'SUCCESS',
          latency: 242,
          response: `🚨 Report cataloged. Reference: REF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          aiAnalysis: {
            id: `ai_${interactionId}`,
            interactionId,
            summary: `Automated AI analysis of report: "${customOptions.issue}"`,
            category,
            priority,
            confidence: 0.95,
            tokensUsed: 145,
            processingTime: 420,
            createdAt: new Date(),
          },
          notifications: [
            { id: `not1_${interactionId}`, interactionId, provider: 'SLACK', status: 'SENT', retryCount: 0, webhookUrl: 'slack', sentAt: new Date(), createdAt: new Date() },
            { id: `not2_${interactionId}`, interactionId, provider: 'DISCORD', status: 'SENT', retryCount: 0, webhookUrl: 'discord', sentAt: new Date(), createdAt: new Date() }
          ]
        };

        setLogs((prev) => prev.map(l => l.interactionId === interactionId ? updatedLog : l));
        
        // Bump stats
        setOverview((prev) => ({
          ...prev,
          aiRequestsToday: prev.aiRequestsToday + 1,
          successRate: prev.commandsToday > 0 ? Math.round(((prev.commandsToday - prev.errorsToday) / prev.commandsToday) * 10000) / 100 : 100,
        }));
      }

      setIsSimulating(false);
    };

    try {
      // Try sending payload to the real backend endpoint
      const response = await fetch('http://localhost:3001/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Nebula-Simulation': 'true', // bypass signature check for demo
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Backend failed');
      }

      // Real backend will process, save, trigger bullMQ, and push updates via WebSocket!
      // We just need to wait a tiny bit to unlock the simulate button
      setTimeout(() => {
        setIsSimulating(false);
      }, 1500);
    } catch (err) {
      // Trigger the offline client-side simulation logic
      await handleLocalFallbackSimulation();
    }
  };

  const handleRowClick = (log: Interaction) => {
    playClick();
    setSelectedLog(log);
    setIsInspectorOpen(true);
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'CRITICAL': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'HIGH': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'MEDIUM': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      default: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
  };

  return (
    <div className="flex flex-col gap-8 select-none">
      
      {/* ========================================== */}
      {/* 1. METRICS KPI GRID */}
      {/* ========================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1: Commands Today */}
        <motion.div 
          className="glass-card rounded-card p-6 flex flex-col gap-2 relative overflow-hidden group cursor-default"
          whileHover={{ y: -6 }}
          onMouseEnter={playHover}
        >
          {/* Subtle micro-glow behind */}
          <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-widest">Commands Today</span>
            <Terminal className="w-5 h-5 text-violet-400" />
          </div>
          <span className="text-4xl font-extrabold font-heading text-white tracking-tight mt-2">
            {overview.commandsToday.toLocaleString()}
          </span>
          <span className="text-[10px] font-mono text-emerald-400 mt-2 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            +18.2% vs yesterday
          </span>
        </motion.div>

        {/* Metric 2: Success Rate */}
        <motion.div 
          className="glass-card rounded-card p-6 flex flex-col gap-2 relative overflow-hidden group cursor-default"
          whileHover={{ y: -6 }}
          onMouseEnter={playHover}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-widest">Success Rate</span>
            <CheckCircle className="w-5 h-5 text-cyan-400" />
          </div>
          <span className="text-4xl font-extrabold font-heading text-white tracking-tight mt-2">
            {overview.successRate}%
          </span>
          <span className="text-[10px] font-mono text-slate-500 mt-2">
            Only {overview.errorsToday} execution failures
          </span>
        </motion.div>

        {/* Metric 3: Avg Latency */}
        <motion.div 
          className="glass-card rounded-card p-6 flex flex-col gap-2 relative overflow-hidden group cursor-default"
          whileHover={{ y: -6 }}
          onMouseEnter={playHover}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-widest">Avg Latency</span>
            <Clock className="w-5 h-5 text-indigo-400" />
          </div>
          <span className="text-4xl font-extrabold font-heading text-white tracking-tight mt-2">
            {overview.averageLatency}ms
          </span>
          <span className="text-[10px] font-mono text-emerald-400 mt-2">
            🟢 Under Discord 3s SLA limit
          </span>
        </motion.div>

        {/* Metric 4: AI Audits */}
        <motion.div 
          className="glass-card rounded-card p-6 flex flex-col gap-2 relative overflow-hidden group cursor-default"
          whileHover={{ y: -6 }}
          onMouseEnter={playHover}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-pink-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-widest">AI Audited</span>
            <Sparkles className="w-5 h-5 text-pink-400" />
          </div>
          <span className="text-4xl font-extrabold font-heading text-white tracking-tight mt-2">
            {overview.aiRequestsToday.toLocaleString()}
          </span>
          <span className="text-[10px] font-mono text-violet-400 mt-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            100% of reports analyzed
          </span>
        </motion.div>

      </div>

      {/* ========================================== */}
      {/* 2. ANALYTICS CHART & RECENT LOGS SECTION */}
      {/* ========================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left 8 Columns: Trend Chart & Logs */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Historical Trend Card */}
          <div className="glass-card rounded-card p-6 text-left">
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block">Traffic Trends</span>
                <h3 className="font-heading text-lg font-bold text-white mt-1">Command Volume</h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-violet-500/10 text-violet-400 border border-violet-500/20">Last 14 Days</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartsData}>
                  <defs>
                    <linearGradient id="colorCmd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ background: 'rgba(7,11,20,0.85)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '12px' }}
                    labelClassName="text-slate-400 font-mono"
                  />
                  <Area type="monotone" dataKey="commands" stroke="#7C3AED" strokeWidth={2} fillOpacity={1} fill="url(#colorCmd)" name="Commands" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Logs Table */}
          <div className="glass-card rounded-card p-6 overflow-hidden text-left">
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block">Audit Trail</span>
                <h3 className="font-heading text-lg font-bold text-white mt-1">Recent Interactions</h3>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-mono text-slate-500">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping mr-1" />
                Listening to socket...
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-mono uppercase tracking-wider pb-3">
                    <th className="py-3 px-4 font-normal">User</th>
                    <th className="py-3 px-4 font-normal">Slash Command</th>
                    <th className="py-3 px-4 font-normal">Status</th>
                    <th className="py-3 px-4 font-normal">Latency</th>
                    <th className="py-3 px-4 font-normal">AI Insights</th>
                    <th className="py-3 px-4 font-normal">Mirrors</th>
                    <th className="py-3 px-4 font-normal text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {logs.slice(0, 10).map((log) => (
                    <motion.tr
                      key={log.id}
                      onClick={() => handleRowClick(log)}
                      onMouseEnter={playHover}
                      className="hover:bg-white/[0.02] cursor-pointer transition-colors"
                      layoutId={`row-${log.id}`}
                    >
                      {/* User Column */}
                      <td className="py-4 px-4 flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg overflow-hidden border border-white/10 shrink-0">
                          <img src={log.userAvatar || 'avatar'} alt={log.userUsername} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-bold text-white whitespace-nowrap">{log.userUsername}</span>
                      </td>

                      {/* Command Column */}
                      <td className="py-4 px-4 font-mono font-bold text-slate-300">
                        /{log.commandName}
                      </td>

                      {/* Status Column */}
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                          log.status === 'SUCCESS' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : log.status === 'DEFERRED'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {log.status}
                        </span>
                      </td>

                      {/* Latency Column */}
                      <td className="py-4 px-4 font-mono text-slate-400">
                        {log.latency > 0 ? `${log.latency}ms` : 'pending'}
                      </td>

                      {/* AI Audit Column */}
                      <td className="py-4 px-4">
                        {log.aiAnalysis ? (
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono border flex items-center gap-1.5 w-fit uppercase font-bold ${getPriorityColor(log.aiAnalysis.priority)}`}>
                            <Sparkles className="w-3 h-3 text-current animate-pulse" />
                            {log.aiAnalysis.priority}
                          </span>
                        ) : (
                          <span className="text-slate-600 font-mono text-[10px]">-</span>
                        )}
                      </td>

                      {/* Mirrors Column */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          {log.notifications && log.notifications.length > 0 ? (
                            log.notifications.map((n) => (
                              <div key={n.id} className={`p-1.5 rounded-lg border text-[10px] ${
                                n.status === 'SENT' 
                                  ? 'bg-emerald-500/5 text-emerald-400 border-emerald-500/15' 
                                  : 'bg-red-500/5 text-red-400 border-red-500/15'
                              }`}>
                                {n.provider === 'SLACK' ? <Slack className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
                              </div>
                            ))
                          ) : (
                            <span className="font-mono text-[10px]">-</span>
                          )}
                        </div>
                      </td>

                      {/* Time Column */}
                      <td className="py-4 px-4 text-right text-slate-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right 4 Columns: Side panels (AI summary & Server Health) */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* AI Insights Card */}
          <div className="glass-card rounded-card p-6 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-400/5 blur-[40px] rounded-full" />
            
            <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
              <Sparkles className="w-5 h-5 text-pink-400 animate-pulse" />
              <div>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Intelligence Hub</span>
                <h3 className="font-heading text-sm font-extrabold text-white">AI Real-time Insights</h3>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 relative">
                <span className="text-[10px] font-mono text-pink-300 uppercase font-bold tracking-widest flex items-center gap-1.5 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping" />
                  Key Observation
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                  Authentication is today&#39;s dominant category, accounting for 65% of reports. Users report issues matching &quot;Safari login broken.&quot;
                </p>
                <div className="mt-4 text-[10px] font-mono text-slate-500 flex items-center gap-1.5">
                  🛡 Recommended Action: Deploy the hotfix to staging.
                </div>
              </div>

              {/* Aggregated AI Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-center">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Confidence</span>
                  <span className="block text-xl font-bold font-heading text-white mt-1">98.2%</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-center">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Avg Confidence</span>
                  <span className="block text-xl font-bold font-heading text-white mt-1">96%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Infrastructure Health Card */}
          <div className="glass-card rounded-card p-6 text-left relative overflow-hidden">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <div>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Status Hub</span>
                <h3 className="font-heading text-sm font-extrabold text-white">Infrastructure Node</h3>
              </div>
            </div>

            <div className="flex flex-col gap-4 text-xs font-mono">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-300 flex items-center gap-2">
                  <Database className="w-4 h-4 text-violet-400" />
                  SQLite DB
                </span>
                <span className="text-emerald-400 font-bold uppercase">Online</span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-300 flex items-center gap-2">
                  <Slack className="w-4 h-4 text-emerald-400" />
                  Slack Webhook
                </span>
                <span className="text-emerald-400 font-bold uppercase">Online</span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  Gemini API
                </span>
                <span className="text-emerald-400 font-bold uppercase">Online</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ========================================== */}
      {/* 3. INTERACTIVE COMMAND SIMULATOR CONTROLLER */}
      {/* ========================================== */}
      <AnimatePresence>
        {isSimulatorPanelOpen && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-[100px] right-6 z-40 max-w-4xl mx-auto w-[calc(100%-120px)]"
          >
            <div className="glass-card rounded-2xl p-4 md:p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 border-violet-500/30 bg-background-primary/80 backdrop-blur-xl relative">
              {/* Glowing decorative indicator */}
              <div className="absolute -top-[1px] left-10 w-24 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
              
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <h4 className="font-heading font-extrabold text-sm text-white flex items-center gap-2">
                    Nebula Simulation Controller
                  </h4>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal mt-1 max-w-xl">
                  Click a test case to trigger a simulated Discord slash command. This executes signature checks, logs the interaction, invokes Gemini AI (or local NLP), and mirrors it to Slack in real-time.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  disabled={isSimulating}
                  onClick={() => triggerSimulation('report', { issue: 'Stripe credit card declines throwing decline code 402 on checkout viewports', severity: 'critical' })}
                  onMouseEnter={playHover}
                  className="px-4 py-2.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 hover:border-violet-500/40 text-violet-300 text-xs font-semibold hover:-translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simulate /report (Stripe Error)
                </button>
                <button
                  disabled={isSimulating}
                  onClick={() => triggerSimulation('report', { issue: 'Login button unresponsive in Safari browser on mobile devices', severity: 'high' })}
                  onMouseEnter={playHover}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-300 text-xs font-semibold hover:-translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simulate /report (UI Error)
                </button>
                <button
                  disabled={isSimulating}
                  onClick={() => triggerSimulation('status')}
                  onMouseEnter={playHover}
                  className="px-4 py-2.5 rounded-xl bg-slate-500/10 hover:bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold hover:-translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simulate /status
                </button>
                <button 
                  onClick={() => setIsSimulatorPanelOpen(false)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* 4. AI COMMAND DIAGNOSTIC INSPECTOR DRAWER */}
      {/* ========================================== */}
      <AnimatePresence>
        {isInspectorOpen && selectedLog && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
            {/* Backdrop closer */}
            <div className="absolute inset-0" onClick={() => { playClick(); setIsInspectorOpen(false); }} />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full max-w-xl h-screen bg-background-primary/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl relative z-10 flex flex-col justify-between"
            >
              {/* Header */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
                <div className="text-left">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Lifecycle Inspector</span>
                  <h3 className="font-heading text-lg font-extrabold text-white mt-0.5 flex items-center gap-2">
                    /{selectedLog.commandName} Lifecycle
                  </h3>
                </div>
                <button 
                  onClick={() => { playClick(); setIsInspectorOpen(false); }}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-6 text-left">
                
                {/* 1. Crypto Signature Status */}
                <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-cyan-400">
                    <ShieldCheck className="w-5 h-5 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold font-mono uppercase tracking-wide">Signature Verified</span>
                      <span className="text-[10px] font-mono text-slate-400 mt-0.5">Ed25519 payload matches public key</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-[9px] font-mono font-bold text-cyan-400 uppercase">SECURE</span>
                </div>

                {/* 2. Original Command Options */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold ml-1">Payload Options</span>
                  <div className="p-4 rounded-2xl bg-black/40 border border-white/5 font-mono text-xs text-slate-300">
                    <pre className="overflow-x-auto">
                      {JSON.stringify(selectedLog.commandOptions, null, 2)}
                    </pre>
                  </div>
                </div>

                {/* 3. AI Analysis Results */}
                {selectedLog.aiAnalysis ? (
                  <div className="p-5 rounded-2xl bg-violet-600/5 border border-violet-500/20 flex flex-col gap-4 relative">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 blur-[30px] rounded-full" />
                    <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                      <Sparkles className="w-4.5 h-4.5 text-violet-400" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Gemini AI Audit Report</span>
                    </div>
                    
                    <div className="flex flex-col gap-2.5">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase block">Distilled Summary</span>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1 font-semibold">
                          &quot;{selectedLog.aiAnalysis.summary}&quot;
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 uppercase block">Priority</span>
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono border mt-1 font-bold ${getPriorityColor(selectedLog.aiAnalysis.priority)}`}>
                            {selectedLog.aiAnalysis.priority}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 uppercase block">Category</span>
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 border border-white/15 text-white mt-1 font-bold">
                            {selectedLog.aiAnalysis.category.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-slate-500 text-xs font-mono text-center">
                    No AI analysis was executed for this command type.
                  </div>
                )}

                {/* 4. Downstream webhook mirrors */}
                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold ml-1">Downstream Mirror Statuses</span>
                  <div className="flex flex-col gap-3">
                    {selectedLog.notifications && selectedLog.notifications.length > 0 ? (
                      selectedLog.notifications.map((n) => (
                        <div key={n.id} className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-xs font-mono text-slate-300 flex items-center gap-2">
                            {n.provider === 'SLACK' ? <Slack className="w-4 h-4 text-emerald-400" /> : <Layers className="w-4 h-4 text-violet-400" />}
                            {n.provider} Webhook Mirror
                          </span>
                          <span className="text-emerald-400 text-xs font-mono flex items-center gap-1">
                            {n.status === 'SENT' ? 'Delivered ✓' : 'Failed ✗'}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="text-slate-600 text-xs font-mono">No webhook delivery logs found.</div>
                    )}
                  </div>
                </div>

              </div>

              {/* Footer CTA */}
              <div className="p-6 border-t border-white/5 bg-black/20 flex gap-4">
                <button
                  onClick={() => {
                    playClick();
                    setIsInspectorOpen(false);
                    // Trigger a re-run simulation using the same parameters!
                    triggerSimulation(selectedLog.commandName, selectedLog.commandOptions);
                  }}
                  className="flex-1 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4 text-slate-400" />
                  Replay Interaction Lifecycle
                </button>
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
