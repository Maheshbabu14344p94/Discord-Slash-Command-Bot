'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import { Metric } from '@nebula/types';
import {
  LineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  TrendingUp,
  Activity,
  Zap,
  BarChart2,
  PieChart as PieIcon,
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function AnalyticsPage() {
  const { playHover, playClick } = useSound();
  const [chartsData, setChartsData] = useState<Metric[]>([]);
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  
  useEffect(() => {
    async function loadData() {
      try {
        const [chartsRes, heatmapRes] = await Promise.all([
          apiFetch('/analytics/charts'),
          apiFetch('/analytics/heatmap'),
        ]);

        if (chartsRes.success) setChartsData(chartsRes.data);
        if (heatmapRes.success) setHeatmapData(heatmapRes.data);
      } catch (err) {
        console.error('Failed to load analytics charts:', err);
      }
    }
    loadData();
  }, []);

  // Pie chart categories distribution
  const pieData = [
    { name: 'Authentication', value: 45, color: '#7C3AED' }, // Purple
    { name: 'Billing/Payments', value: 20, color: '#06B6D4' }, // Cyan
    { name: 'Database Lag', value: 15, color: '#F59E0B' }, // Warning Gold
    { name: 'Moderation', value: 12, color: '#10B981' }, // Success Emerald
    { name: 'UI / Design', value: 8, color: '#EF4444' }, // Red
  ];

  // Helper to color code heatmap cells
  const getHeatmapColor = (val: number) => {
    if (val > 80) return 'bg-cyan-500/90 text-slate-900';
    if (val > 50) return 'bg-cyan-500/60 text-white';
    if (val > 30) return 'bg-cyan-500/30 text-slate-300';
    return 'bg-white/5 text-slate-500';
  };

  // Group heatmap by day for grid rendering
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

  return (
    <div className="flex flex-col gap-8 select-none text-left">
      
      {/* Header */}
      <div>
        <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Diagnostics Center</span>
        <h2 className="font-heading text-3xl font-extrabold text-white mt-1">System & Commands Analytics</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-xl">
          Deep telemetry charts mapping command volume, peak load periods, average system response times, and AI classification shares.
        </p>
      </div>

      {/* Analytics widgets row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Top commands */}
        <div className="glass-card rounded-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Top Slash Command</span>
            <span className="block text-lg font-bold font-heading text-white">/report <span className="text-xs font-normal text-slate-400">(42% share)</span></span>
          </div>
        </div>

        {/* Peak Hours */}
        <div className="glass-card rounded-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Peak Traffic Hours</span>
            <span className="block text-lg font-bold font-heading text-white">19:00 - 22:00 <span className="text-xs font-normal text-slate-400">UTC</span></span>
          </div>
        </div>

        {/* Failure rate */}
        <div className="glass-card rounded-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Avg Command Failure</span>
            <span className="block text-lg font-bold font-heading text-white">0.05% <span className="text-xs font-normal text-slate-400">(SLA exceeded)</span></span>
          </div>
        </div>

      </div>

      {/* Main charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Volume Line and Latency Bar (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Chart 1: Traffic Line Chart */}
          <div className="glass-card rounded-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-4.5 h-4.5 text-violet-400" />
              <h3 className="font-heading font-bold text-sm text-white">Commands Traffic Trend (14 Days)</h3>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartsData}>
                  <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(7,11,20,0.85)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '12px' }}
                    labelClassName="text-slate-400 font-mono"
                  />
                  <Line type="monotone" dataKey="commands" stroke="#7C3AED" strokeWidth={3} activeDot={{ r: 6 }} name="Volume" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Latency Bar Chart */}
          <div className="glass-card rounded-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <BarChart2 className="w-4.5 h-4.5 text-cyan-400" />
              <h3 className="font-heading font-bold text-sm text-white">System Response Latency (SLA Monitor)</h3>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={chartsData}>
                  <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} unit="ms" />
                  <Tooltip
                    contentStyle={{ background: 'rgba(7,11,20,0.85)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '12px' }}
                    labelClassName="text-slate-400 font-mono"
                  />
                  <Bar dataKey="latency" fill="#06B6D4" radius={[6, 6, 0, 0]} name="Latency" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Right: Pie Share (4 columns) */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Category Pie Chart */}
          <div className="glass-card rounded-card p-6 flex flex-col justify-between relative overflow-hidden h-full">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <PieIcon className="w-4.5 h-4.5 text-pink-400" />
                <h3 className="font-heading font-bold text-sm text-white">AI Classification Shares</h3>
              </div>
              
              <div className="h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'rgba(7,11,20,0.85)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Legend checklist */}
            <div className="flex flex-col gap-2 border-t border-white/5 pt-4 mt-4">
              {pieData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-300">{item.name}</span>
                  </div>
                  <span className="font-mono text-white">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Heatmap section (full width) */}
      <div className="glass-card rounded-card p-6 text-left">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-4.5 h-4.5 text-cyan-400" />
          <h3 className="font-heading font-bold text-sm text-white">Command Load Density Heatmap (Hour vs Day)</h3>
        </div>

        {/* Heatmap Grid */}
        <div className="flex flex-col gap-1.5 overflow-x-auto pb-2">
          {/* Header Hour Row */}
          <div className="flex items-center gap-1.5 min-w-[700px]">
            <div className="w-12 text-[10px] font-mono text-slate-600 uppercase text-right pr-2">Day</div>
            {hours.map((hr) => (
              <div key={hr} className="flex-1 text-[9px] font-mono text-slate-500 text-center">{hr}</div>
            ))}
          </div>

          {/* Days Grid Rows */}
          {days.map((day) => (
            <div key={day} className="flex items-center gap-1.5 min-w-[700px]">
              <div className="w-12 text-[10px] font-mono text-slate-400 text-right pr-2 font-bold">{day}</div>
              
              {hours.map((hr) => {
                // Find matching load value from heatmapData
                const match = heatmapData.find((h) => h.day === day && h.hour === hr);
                const val = match ? match.value : 15;
                
                return (
                  <div
                    key={hr}
                    className={`flex-1 h-8 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold transition-all hover:scale-[1.05] ${getHeatmapColor(val)}`}
                    title={`Density: ${val} commands`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
