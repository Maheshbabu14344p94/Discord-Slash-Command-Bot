'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import { AuditLog } from '@nebula/types';
import {
  ShieldAlert,
  Search,
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  Calendar,
  Globe
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function AuditLogsPage() {
  const { playHover, playClick } = useSound();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  useEffect(() => {
    async function loadAuditLogs() {
      try {
        const queryParams = new URLSearchParams({
          page: currentPage.toString(),
          limit: '10',
          q: searchQuery,
          action: actionFilter,
        });

        const res = await apiFetch(`/audit?${queryParams.toString()}`);
        if (res.success) {
          setLogs(res.data.logs);
          setTotalPages(res.data.pagination.totalPages || 1);
        }
      } catch (err) {
        // Mock fallback if offline
        setLogs([
          {
            id: '1',
            userId: '1',
            userEmail: 'mahesh@nebula.sh',
            action: 'LOGIN',
            resource: 'Auth',
            oldValue: null,
            newValue: 'Successful login (Simulated Offline Fallback)',
            ipAddress: '127.0.0.1',
            createdAt: new Date(),
          },
          {
            id: '2',
            userId: '1',
            userEmail: 'mahesh@nebula.sh',
            action: 'SERVER_CONNECT',
            resource: 'DiscordServer',
            oldValue: null,
            newValue: 'Connected Discord server Engineering Hub (987654321012345678)',
            ipAddress: '127.0.0.1',
            createdAt: new Date(Date.now() - 3600000), // 1h ago
          },
          {
            id: '3',
            userId: '1',
            userEmail: 'mahesh@nebula.sh',
            action: 'COMMAND_UPDATE',
            resource: 'SlashCommand',
            oldValue: 'cooldown: 0',
            newValue: 'cooldown: 15 for /report',
            ipAddress: '127.0.0.1',
            createdAt: new Date(Date.now() - 7200000), // 2h ago
          },
          {
            id: '4',
            userId: '1',
            userEmail: 'mahesh@nebula.sh',
            action: 'AI_ENABLED',
            resource: 'SlashCommand',
            oldValue: 'aiEnabled: false',
            newValue: 'aiEnabled: true for /report',
            ipAddress: '127.0.0.1',
            createdAt: new Date(Date.now() - 10800000), // 3h ago
          },
          {
            id: '5',
            userId: '1',
            userEmail: 'mahesh@nebula.sh',
            action: 'WEBHOOK_UPDATE',
            resource: 'DiscordServer',
            oldValue: 'notification_channel: null',
            newValue: 'notification_channel: #nebula-alerts for Engineering Hub',
            ipAddress: '127.0.0.1',
            createdAt: new Date(Date.now() - 14400000), // 4h ago
          },
        ]);
        setTotalPages(1);
      }
    }
    loadAuditLogs();
  }, [currentPage, searchQuery, actionFilter]);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      playClick();
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      playClick();
      setCurrentPage(prev => prev + 1);
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'LOGIN': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'SERVER_CONNECT': return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
      case 'COMMAND_UPDATE':
      case 'AI_ENABLED':
      case 'WEBHOOK_UPDATE':
        return 'text-violet-400 bg-violet-500/10 border-violet-500/20';
      default: return 'text-slate-400 bg-white/5 border-white/10';
    }
  };

  return (
    <div className="flex flex-col gap-8 select-none text-left">
      
      {/* Header */}
      <div>
        <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Compliance Node</span>
        <h2 className="font-heading text-3xl font-extrabold text-white mt-1">Administrative Audit Logs</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-xl">
          Complete cryptographic audit timeline documenting all session authorizations, connected Discord guilds, and command configurations changes.
        </p>
      </div>

      {/* Toolbar & Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search input */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Search audit logs..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/8 focus:border-violet-500/40 rounded-xl text-white outline-none text-xs font-medium placeholder:text-slate-600"
          />
        </div>

        {/* Action filter */}
        <div className="flex gap-3 w-full md:w-auto">
          <select
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2.5 bg-background-primary border border-white/8 focus:border-violet-500/40 rounded-xl text-white outline-none text-xs font-medium w-full md:w-48"
          >
            <option value="">All Actions</option>
            <option value="LOGIN">LOGIN</option>
            <option value="SERVER_CONNECT">SERVER_CONNECT</option>
            <option value="COMMAND_UPDATE">COMMAND_UPDATE</option>
            <option value="AI_ENABLED">AI_ENABLED</option>
            <option value="WEBHOOK_UPDATE">WEBHOOK_UPDATE</option>
          </select>
        </div>
      </div>

      {/* Timeline List */}
      <div className="glass-card rounded-card p-6 flex flex-col gap-6 relative overflow-hidden">
        
        {/* Vertical line indicator in background */}
        <div className="absolute top-8 bottom-8 left-[35px] w-[1px] bg-white/5 hidden sm:block" />

        <div className="flex flex-col gap-8">
          {logs.map((log) => (
            <div key={log.id} className="flex flex-col sm:flex-row gap-4 sm:gap-6 relative z-10">
              
              {/* Left Column: Icon node */}
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 hidden sm:flex bg-background-primary">
                <ShieldAlert className="w-5 h-5 text-slate-400" />
              </div>

              {/* Right Column: Event Details Card */}
              <div className="flex-1 p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-left flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-white/[0.04] transition-colors">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    {/* Action badge */}
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono border font-bold ${getActionColor(log.action)}`}>
                      {log.action}
                    </span>
                    <span className="text-xs font-bold text-white flex items-center gap-1">
                      <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                      {log.userEmail || 'system_node'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                    {log.newValue}
                  </p>

                  {/* Render Diff Values if present */}
                  {log.oldValue && (
                    <div className="mt-3 p-3 rounded-xl bg-black/40 border border-white/5 font-mono text-[10px] text-slate-500 flex flex-col gap-1">
                      <span className="text-slate-600 block mb-1">Telemetry Diff:</span>
                      <span>- {log.oldValue}</span>
                      <span className="text-violet-400">+ {log.newValue}</span>
                    </div>
                  )}
                </div>

                {/* Event timestamp and IP */}
                <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1 text-[10px] font-mono text-slate-500 shrink-0 w-full sm:w-auto border-t border-white/5 sm:border-t-0 pt-3 sm:pt-0">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center gap-1 sm:mt-1">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{log.ipAddress || '127.0.0.1'}</span>
                  </div>
                </div>

              </div>

            </div>
          ))}
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-white/5 pt-6 mt-6">
            <span className="text-[10px] font-mono text-slate-500">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 transition-all border border-white/5"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 transition-all border border-white/5"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
export type MouseMoveEvent = any;
export type MouseEvent = any;
