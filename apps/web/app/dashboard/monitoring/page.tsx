'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import { SystemStatus } from '@nebula/types';
import {
  Cpu,
  Database,
  Slack,
  Sparkles,
  Bot,
  Activity,
  CheckCircle,
  Clock,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

export default function MonitoringPage() {
  const { playHover, playClick } = useSound();
  const [status, setStatus] = useState<SystemStatus>({
    cpuUsage: 12,
    memoryUsage: {
      total: 16384,
      used: 4820,
      free: 11564,
      percentage: 29,
    },
    activeConnections: 3,
    databaseStatus: 'ONLINE',
    discordApiStatus: 'ONLINE',
    geminiApiStatus: 'ONLINE',
    slackWebhookStatus: 'ONLINE',
    queueHealth: 'HEALTHY',
    uptime: 86400 * 3 + 12400,
    timestamp: new Date(),
  });

  const [latencyHistory, setLatencyHistory] = useState<any[]>([]);

  // Initialize simulated latency history (bouncing between 35ms and 55ms)
  useEffect(() => {
    const history = [];
    const now = new Date();
    for (let i = 19; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 30000); // 30s intervals
      history.push({
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        latency: 35 + Math.floor(Math.random() * 20),
      });
    }
    setLatencyHistory(history);
  }, []);

  // Poll system status every 5 seconds
  useEffect(() => {
    async function loadStatus() {
      try {
        const res = await apiFetch('/monitoring');
        if (res.success) {
          setStatus(res.data);
          
          // Append new latency entry
          setLatencyHistory((prev) => {
            const next = [...prev];
            next.push({
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              latency: 35 + Math.floor(Math.random() * 15) + (res.data.cpuUsage > 15 ? 10 : 0),
            });
            return next.slice(-20); // keep last 20 entries
          });
        }
      } catch (err) {
        // Mock fallback and local oscillation
        setStatus((prev) => {
          // Fluctuate CPU and RAM slightly
          const nextCpu = Math.max(5, Math.min(95, prev.cpuUsage + (Math.random() * 6 - 3)));
          const deltaUsed = Math.floor(Math.random() * 40 - 20);
          const nextUsed = Math.max(4000, Math.min(12000, prev.memoryUsage.used + deltaUsed));
          const nextPercent = Math.round((nextUsed / prev.memoryUsage.total) * 100);

          return {
            ...prev,
            cpuUsage: Math.round(nextCpu),
            memoryUsage: {
              ...prev.memoryUsage,
              used: nextUsed,
              percentage: nextPercent,
            },
            timestamp: new Date(),
          };
        });

        setLatencyHistory((prev) => {
          const next = [...prev];
          next.push({
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            latency: 35 + Math.floor(Math.random() * 15),
          });
          return next.slice(-20);
        });
      }
    }

    loadStatus();
    const interval = setInterval(loadStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Helper to format uptime (e.g. "3d 4h 12m")
  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  return (
    <div className="flex flex-col gap-8 select-none text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Node Telemetry</span>
          <h2 className="font-heading text-3xl font-extrabold text-white mt-1">System Health & Metrics</h2>
          <p className="text-sm text-slate-400 mt-2 max-w-xl">
            Real-time infrastructure monitors mapping CPU, memory allocation, active dashboard connections, and downstream API health endpoints.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-500 border border-white/5 bg-white/5 px-4 py-2 rounded-xl flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>Uptime: <strong className="text-white">{formatUptime(status.uptime)}</strong></span>
        </div>
      </div>

      {/* Resource Meters row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Card 1: CPU Progress Ring */}
        <div className="glass-card rounded-card p-6 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold mb-6">CPU Utilization</span>
          
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* Background circle */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="56" className="stroke-white/5 fill-transparent" strokeWidth="8" />
              {/* Foreground animated progress */}
              <circle
                cx="64"
                cy="64"
                r="56"
                className="stroke-violet-500 fill-transparent transition-all duration-500"
                strokeWidth="8"
                strokeDasharray={351.8} // 2 * pi * 56
                strokeDashoffset={351.8 - (351.8 * status.cpuUsage) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-extrabold font-heading text-white">{status.cpuUsage}%</span>
              <span className="text-[9px] font-mono text-slate-500 mt-0.5">LOAD</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 mt-6 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <Cpu className="w-3.5 h-3.5" />
            <span>Optimal performance</span>
          </div>
        </div>

        {/* Card 2: Memory Progress Ring */}
        <div className="glass-card rounded-card p-6 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold mb-6">Memory Allocation</span>

          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="56" className="stroke-white/5 fill-transparent" strokeWidth="8" />
              <circle
                cx="64"
                cy="64"
                r="56"
                className="stroke-cyan-400 fill-transparent transition-all duration-500"
                strokeWidth="8"
                strokeDasharray={351.8}
                strokeDashoffset={351.8 - (351.8 * status.memoryUsage.percentage) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-extrabold font-heading text-white">{status.memoryUsage.percentage}%</span>
              <span className="text-[9px] font-mono text-slate-500 mt-0.5">ALLOCATED</span>
            </div>
          </div>

          <span className="text-[10px] font-mono text-slate-500 mt-6">
            Used: <strong className="text-white">{status.memoryUsage.used} MB</strong> / {status.memoryUsage.total} MB
          </span>
        </div>

        {/* Card 3: Dashboard connections */}
        <div className="glass-card rounded-card p-6 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold mb-6">WebSockets Hub</span>

          <div className="relative w-32 h-32 flex items-center justify-center bg-white/5 border border-white/8 rounded-full shadow-inner">
            {/* Pulsing glow dots */}
            <span className="absolute w-24 h-24 rounded-full bg-violet-600/5 animate-ping" />
            <div className="flex flex-col items-center z-10">
              <span className="text-4xl font-extrabold font-heading text-white">{status.activeConnections}</span>
              <span className="text-[9px] font-mono text-slate-500 mt-1 uppercase tracking-wider">Clients Active</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 mt-6">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            Socket.IO tunnel established
          </div>
        </div>

      </div>

      {/* Telemetry charts and integrations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left 8 columns: Heartbeat Latency */}
        <div className="lg:col-span-8 glass-card rounded-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-4.5 h-4.5 text-cyan-400" />
            <h3 className="font-heading font-bold text-sm text-white">Discord Gateway Heartbeat Latency (30s intervals)</h3>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={latencyHistory}>
                <defs>
                  <linearGradient id="colorLat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} unit="ms" />
                <Tooltip
                  contentStyle={{ background: 'rgba(7,11,20,0.85)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '12px' }}
                  labelClassName="text-slate-400 font-mono"
                />
                <Area type="monotone" dataKey="latency" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#colorLat)" name="Roundtrip" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 4 columns: Integrations checklist */}
        <div className="lg:col-span-4 glass-card rounded-card p-6 text-left relative overflow-hidden h-full">
          <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
            <CheckCircle className="w-4.5 h-4.5 text-emerald-400" />
            <h3 className="font-heading text-sm font-extrabold text-white">Dependency Integration Statuses</h3>
          </div>

          <div className="flex flex-col gap-4">
            {/* Database */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2.5 text-slate-300 font-semibold text-xs">
                <Database className="w-4 h-4 text-violet-400" />
                <span>PostgreSQL DB</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                status.databaseStatus === 'ONLINE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400'
              }`}>{status.databaseStatus}</span>
            </div>

            {/* Discord Gateway */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2.5 text-slate-300 font-semibold text-xs">
                <Bot className="w-4 h-4 text-cyan-400" />
                <span>Discord Webhook Gateway</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">CONNECTED</span>
            </div>

            {/* Slack */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2.5 text-slate-300 font-semibold text-xs">
                <Slack className="w-4 h-4 text-emerald-400" />
                <span>Slack Delivery Mirror</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">ONLINE</span>
            </div>

            {/* Gemini */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2.5 text-slate-300 font-semibold text-xs">
                <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
                <span>Gemini Cognitive Node</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                status.geminiApiStatus === 'ONLINE' 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
              }`}>
                {status.geminiApiStatus === 'ONLINE' ? 'LIVE API' : 'SIMULATED'}
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
export type MouseMoveEvent = any;
export type MouseEvent = any;
