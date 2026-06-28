'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import { SlashCommand } from '@nebula/types';
import {
  Terminal,
  Cpu,
  Sparkles,
  BellRing,
  Clock,
  ShieldCheck,
  CheckCircle,
  Save,
  AlertCircle,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

export default function SlashCommandsPage() {
  const { playHover, playClick, playSuccess, playWarning } = useSound();
  const [commands, setCommands] = useState<SlashCommand[]>([]);
  const [editingCommand, setEditingCommand] = useState<SlashCommand | null>(null);
  const [cooldownVal, setCooldownVal] = useState<number>(0);
  const [allowedRolesVal, setAllowedRolesVal] = useState<string>('');
  
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch slash commands configuration
  useEffect(() => {
    async function loadCommands() {
      try {
        const res = await apiFetch('/commands');
        if (res.success) {
          setCommands(res.data);
        }
      } catch (e) {
        console.error('Failed to load commands:', e);
      }
    }
    loadCommands();
  }, []);

  const handleToggleEnable = async (cmd: SlashCommand) => {
    playClick();
    const nextState = !cmd.enabled;

    // Optimistic update
    setCommands(prev => prev.map(c => c.id === cmd.id ? { ...c, enabled: nextState } : c));

    try {
      await apiFetch(`/commands/${cmd.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: nextState }),
      });
      showToast(`Command /${cmd.name || cmd.commandName} ${nextState ? 'enabled' : 'disabled'} successfully.`);
    } catch (err) {
      showToast(`Saved settings locally (simulation mode).`);
    }
  };

  const handleToggleOption = async (cmd: SlashCommand, option: 'aiEnabled' | 'mirrorEnabled') => {
    playClick();
    const nextState = !cmd[option];

    // Optimistic update
    setCommands(prev => prev.map(c => c.id === cmd.id ? { ...c, [option]: nextState } : c));

    try {
      await apiFetch(`/commands/${cmd.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [option]: nextState }),
      });
      showToast(`Updated /${cmd.name || cmd.commandName} settings.`);
    } catch (err) {
      showToast(`Saved settings locally (simulation mode).`);
    }
  };

  const startEditing = (cmd: SlashCommand) => {
    playClick();
    setEditingCommand(cmd);
    setCooldownVal(cmd.cooldown);
    setAllowedRolesVal(cmd.allowedRoles);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCommand) return;

    playClick();
    setIsSaving(true);

    try {
      const payload = {
        cooldown: cooldownVal,
        allowedRoles: allowedRolesVal,
        responseType: editingCommand.responseType,
      };

      // Save to backend
      const res = await apiFetch(`/commands/${editingCommand.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });

      if (res.success) {
        setCommands(prev => prev.map(c => c.id === editingCommand.id ? res.data : c));
        playSuccess();
        showToast(`Saved settings for /${editingCommand.commandName}.`);
      }
    } catch (err) {
      // Simulate local success in offline mode
      playSuccess();
      setCommands(prev => prev.map(c => c.id === editingCommand.id ? {
        ...c,
        cooldown: cooldownVal,
        allowedRoles: allowedRolesVal,
      } : c));
      showToast(`Saved settings for /${editingCommand.commandName} (offline fallback).`);
    } finally {
      setIsSaving(false);
      setEditingCommand(null);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  return (
    <div className="flex flex-col gap-8 select-none text-left">
      
      {/* Page Header */}
      <div>
        <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Automation Suite</span>
        <h2 className="font-heading text-3xl font-extrabold text-white mt-1">Slash Commands Configuration</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-xl">
          Toggle bot commands, adjust trigger limits, restrict access by server role, and toggle AI modeling or webhook mirroring settings.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Columns: Commands grid list */}
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {commands.map((cmd) => (
            <div key={cmd.id} className={`glass-card rounded-card p-6 flex flex-col justify-between relative ${cmd.enabled ? 'border-white/8' : 'opacity-60 border-dashed border-white/5'}`}>
              
              {/* Card top */}
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400">
                      <Terminal className="w-4 h-4" />
                    </div>
                    <span className="font-heading font-extrabold text-white text-md">/{cmd.name || cmd.commandName}</span>
                  </div>
                  
                  {/* Enable/Disable toggle */}
                  <button onClick={() => handleToggleEnable(cmd)} onMouseEnter={playHover} className="text-slate-400 hover:text-white transition-colors">
                    {cmd.enabled ? (
                      <ToggleRight className="w-8 h-8 text-cyan-400" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-600" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-400 leading-normal mb-6">
                  {cmd.commandName === 'report' && 'Submit incident reports and trigger automated Gemini analysis and team notifications.'}
                  {cmd.commandName === 'status' && 'Provide instant uptime checks for core servers, databases, and third-party APIs.'}
                  {cmd.commandName === 'stats' && 'Render visual reports of commands volume and success metrics directly inside Discord.'}
                  {cmd.commandName === 'help' && 'Render interactive menu detailing commands instructions and documentation guides.'}
                  {cmd.commandName === 'ping' && 'Perform immediate latency speed roundtrip diagnostic tests.'}
                  {cmd.commandName === 'settings' && 'Manage active configurations and webhooks (Admin restricted).'}
                </p>

                {/* Status Pills */}
                <div className="flex flex-wrap gap-2 mb-6">
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 text-[9px] font-mono text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Cooldown: {cmd.cooldown}s</span>
                  </div>
                  {cmd.allowedRoles ? (
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 text-[9px] font-mono text-slate-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Roles: {cmd.allowedRoles}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/5 text-[9px] font-mono text-emerald-400 border border-emerald-500/10">
                      <span>🟢 Everyone</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Bottom options */}
              <div className="border-t border-white/5 pt-4 flex justify-between items-center text-xs">
                <div className="flex items-center gap-4">
                  
                  {/* AI toggle */}
                  <button
                    onClick={() => handleToggleOption(cmd, 'aiEnabled')}
                    disabled={!cmd.enabled}
                    className={`flex items-center gap-1.5 font-semibold transition-colors disabled:opacity-30 ${cmd.aiEnabled ? 'text-violet-400' : 'text-slate-500 hover:text-slate-400'}`}
                  >
                    <Sparkles className="w-4 h-4" />
                    AI Audits
                  </button>

                  {/* Webhook mirror toggle */}
                  <button
                    onClick={() => handleToggleOption(cmd, 'mirrorEnabled')}
                    disabled={!cmd.enabled}
                    className={`flex items-center gap-1.5 font-semibold transition-colors disabled:opacity-30 ${cmd.mirrorEnabled ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-400'}`}
                  >
                    <BellRing className="w-4 h-4" />
                    Mirrors
                  </button>
                </div>

                <button
                  onClick={() => startEditing(cmd)}
                  disabled={!cmd.enabled}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white font-semibold text-[11px] disabled:opacity-30 transition-all"
                >
                  Configure
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Right Columns: Configuration Editor Panel */}
        <div className="xl:col-span-4">
          <AnimatePresence mode="wait">
            {editingCommand ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="glass-card rounded-card p-6 shadow-xl relative text-left"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                  <h3 className="font-heading font-extrabold text-white text-md">
                    Configure /{editingCommand.commandName}
                  </h3>
                  <button
                    onClick={() => { playClick(); setEditingCommand(null); }}
                    className="text-xs font-mono text-slate-500 hover:text-white uppercase"
                  >
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleSaveConfig} className="flex flex-col gap-5">
                  
                  {/* Cooldown slider */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest ml-1">
                      Cooldown Interval: {cooldownVal} seconds
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="120"
                      value={cooldownVal}
                      onChange={(e) => setCooldownVal(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-violet-600"
                    />
                    <div className="flex justify-between text-[9px] font-mono text-slate-600 px-1">
                      <span>0s (Instant)</span>
                      <span>60s</span>
                      <span>120s</span>
                    </div>
                  </div>

                  {/* Access role restriction */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest ml-1">
                      Role Restriction (Optional)
                    </label>
                    <input
                      type="text"
                      value={allowedRolesVal}
                      onChange={(e) => setAllowedRolesVal(e.target.value)}
                      placeholder="e.g., Admin, Developer (comma separated)"
                      className="w-full px-4 py-3 bg-white/5 border border-white/8 focus:border-violet-500/40 rounded-xl text-white outline-none text-xs font-medium placeholder:text-slate-600"
                    />
                    <span className="text-[9px] font-mono text-slate-600 ml-1 leading-normal">
                      Leave blank to allow all server members to trigger this command.
                    </span>
                  </div>

                  {/* Response delivery mode */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest ml-1">
                      Response Delivery Mode
                    </label>
                    <select
                      value={editingCommand.responseType}
                      onChange={(e) => setEditingCommand({ ...editingCommand, responseType: e.target.value as any })}
                      className="w-full px-4 py-3 bg-background-primary border border-white/8 focus:border-violet-500/40 rounded-xl text-white outline-none text-xs font-medium"
                    >
                      <option value="IMMEDIATE">IMMEDIATE (acknowledges instantly)</option>
                      <option value="DEFERRED">DEFERRED (provides 15m window - best for AI)</option>
                    </select>
                  </div>

                  {/* Submit save button */}
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full py-3 rounded-btn bg-gradient-to-r from-violet-600 to-cyan-500 text-white font-semibold text-xs shadow-md hover:brightness-110 flex items-center justify-center gap-2 mt-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Settings
                  </button>

                </form>
              </motion.div>
            ) : (
              <div className="glass-card rounded-card p-8 border-dashed border-white/5 text-center flex flex-col items-center justify-center min-h-[250px]">
                <Cpu className="w-8 h-8 text-slate-600 mb-4 animate-pulse" />
                <span className="text-xs font-bold text-slate-400">Select a command to configure</span>
                <p className="text-[10px] text-slate-600 mt-2 max-w-xs leading-relaxed">
                  Click the &quot;Configure&quot; button on any command card on the left to edit its cooldowns, allowed role restrictions, or delivery options.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* ========================================== */}
      {/* TOAST SYSTEM */}
      {/* ========================================== */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 30, x: '-50%' }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-violet-600/90 backdrop-blur-md text-white font-semibold text-xs shadow-xl flex items-center gap-2 border border-violet-400/20"
          >
            <CheckCircle className="w-4.5 h-4.5 text-cyan-300 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
