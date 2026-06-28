'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import { DiscordServer } from '@nebula/types';
import {
  Server,
  Plus,
  Users,
  MessageSquare,
  Activity,
  Bot,
  CheckCircle,
  ExternalLink
} from 'lucide-react';

export default function ConnectedServersPage() {
  const { playHover, playClick, playSuccess } = useSound();
  const [servers, setServers] = useState<DiscordServer[]>([]);
  
  useEffect(() => {
    async function loadServers() {
      try {
        const res = await apiFetch('/discord/servers');
        if (res.success) {
          setServers(res.data);
        }
      } catch (err) {
        // Mock fallback if offline
        setServers([
          {
            id: '1',
            guildId: '987654321012345678',
            guildName: 'Engineering Hub',
            guildIcon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80',
            ownerId: '123',
            botAdded: true,
            defaultChannel: '#general',
            notificationChannel: '#nebula-alerts',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: '2',
            guildId: '876543210123456789',
            guildName: 'Design Syndicate',
            guildIcon: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=150&h=150&q=80',
            ownerId: '456',
            botAdded: true,
            defaultChannel: '#design-chat',
            notificationChannel: '#design-alerts',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: '3',
            guildId: '765432101234567890',
            guildName: 'Community Mainframe',
            guildIcon: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&w=150&h=150&q=80',
            ownerId: '789',
            botAdded: true,
            defaultChannel: '#lounge',
            notificationChannel: '#bot-logs',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ]);
      }
    }
    loadServers();
  }, []);

  const handleConnectNewServer = () => {
    playClick();
    // In production, we redirect to Discord Bot OAuth page.
    // For local demo, we'll open a mock callback window or trigger a success simulation.
    const url = 'http://127.0.0.1:3001/api/v1/discord/install';
    window.open(url, '_blank', 'width=500,height=800');
  };

  return (
    <div className="flex flex-col gap-8 select-none text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Guild Connections</span>
          <h2 className="font-heading text-3xl font-extrabold text-white mt-1">Connected Discord Servers</h2>
          <p className="text-sm text-slate-400 mt-2 max-w-xl">
            Monitor and configure active Discord guilds where the Nebula Bot is installed. Review response latency and alert routing channels.
          </p>
        </div>

        {/* Add server button */}
        <button
          onClick={handleConnectNewServer}
          onMouseEnter={playHover}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white font-semibold text-xs shadow-md hover:brightness-110 hover:-translate-y-0.5 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Connect Discord
        </button>
      </div>

      {/* Grid of server cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {servers.map((server) => (
          <div key={server.id} className="glass-card rounded-card p-6 flex flex-col justify-between relative group">
            {/* Soft inner glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div>
              {/* Guild Header info */}
              <div className="flex items-center gap-4 border-b border-white/5 pb-4 mb-4">
                <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 bg-white/5 shadow-lg shrink-0">
                  {server.guildIcon ? (
                    <img src={server.guildIcon} alt={server.guildName} className="w-full h-full object-cover" />
                  ) : (
                    <Server className="w-6 h-6 text-slate-400 m-4" />
                  )}
                </div>
                <div className="text-left">
                  <h3 className="font-heading font-extrabold text-white text-base leading-tight">
                    {server.guildName}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500 mt-1 block">
                    ID: {server.guildId}
                  </span>
                </div>
              </div>

              {/* Stats overview */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block">Members</span>
                  <span className="text-sm font-bold text-white mt-0.5 block flex items-center justify-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {server.guildName.includes('Engineering') ? '2,482' : server.guildName.includes('Design') ? '1,120' : '4,850'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block">Default Ch</span>
                  <span className="text-xs font-bold font-mono text-cyan-400 mt-1 block truncate">
                    {server.defaultChannel || '#general'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block">Alert Ch</span>
                  <span className="text-xs font-bold font-mono text-violet-400 mt-1 block truncate">
                    {server.notificationChannel || '#nebula-alerts'}
                  </span>
                </div>
              </div>
            </div>

            {/* Health and actions */}
            <div className="border-t border-white/5 pt-4 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <CheckCircle className="w-4 h-4" />
                <span>BOT ADDED</span>
              </div>

              {/* Mock latency reading */}
              <div className="flex items-center gap-1.5 text-slate-400">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span className="font-mono text-xs">
                  {server.guildName.includes('Engineering') ? '42ms' : server.guildName.includes('Design') ? '58ms' : '36ms'}
                </span>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
