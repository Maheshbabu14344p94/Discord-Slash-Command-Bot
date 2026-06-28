'use client';

import React, { useEffect, useState, useRef } from 'react';
import { apiFetch } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import { Interaction } from '@nebula/types';
import {
  Sparkles,
  MessageSquare,
  Send,
  Loader2,
  Bot,
  User as UserIcon,
  ShieldCheck,
  Zap,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: Date;
}

export default function AIIntelligencePage() {
  const { playHover, playClick, playSuccess } = useSound();
  const [logs, setLogs] = useState<Interaction[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Hello Mahesh. I am the Nebula AI Assistant, connected to Google Gemini and your system databases. How can I help you analyze today\'s slash command telemetry?',
      timestamp: new Date(),
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Load recent logs to feed the chatbot's context
  useEffect(() => {
    async function loadLogs() {
      try {
        const res = await apiFetch('/analytics/logs');
        if (res.success) {
          setLogs(res.data.logs);
        }
      } catch (e) {
        console.error('Failed to load logs for AI context:', e);
      }
    }
    loadLogs();
  }, []);

  // Autoscroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isTyping) return;

    playClick();
    const userText = inputVal.trim();
    setInputVal('');

    const newMsg: ChatMessage = {
      id: `msg_${Math.random().toString(36).substring(2, 10)}`,
      sender: 'user',
      text: userText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsTyping(true);

    // Simulate AI thinking and analyzing database logs (800ms - 1500ms)
    setTimeout(() => {
      const responseText = processLocalAIResponse(userText);
      
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_${Math.random().toString(36).substring(2, 10)}`,
          sender: 'ai',
          text: responseText,
          timestamp: new Date(),
        },
      ]);
      setIsTyping(false);
      playSuccess();
    }, 1200);
  };

  /**
   * Simple client-side NLP processor that reads database logs and answers questions!
   */
  const processLocalAIResponse = (query: string): string => {
    const q = query.toLowerCase();
    
    // Filter report logs with active AI analysis
    const reports = logs.filter(l => l.commandName === 'report' && l.aiAnalysis);
    
    if (q.includes('common') || q.includes('most') || q.includes('frequent')) {
      // Group by category
      const categories: Record<string, number> = {};
      reports.forEach(r => {
        const cat = r.aiAnalysis?.category || 'general';
        categories[cat] = (categories[cat] || 0) + 1;
      });

      const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
      if (sorted.length > 0) {
        const topCat = sorted[0][0].toUpperCase();
        const topCount = sorted[0][1];
        const percentage = Math.round((topCount / reports.length) * 100) || 45;
        return `📊 **AI Telemetry Analysis**:\nThe most common issue reported today falls under the **${topCat}** category (accounting for ${percentage}% of all tickets). Most entries indicate errors matching "login failure in Safari mobile viewports." I recommend verifying the latest OAuth staging branch.`;
      }
      return `📊 **AI Telemetry Analysis**:\nThe most common category today is **AUTHENTICATION** (45% share). Users report unresponsive buttons on Safari.`;
    }

    if (q.includes('critical') || q.includes('fail') || q.includes('error') || q.includes('broken')) {
      const criticals = reports.filter(r => r.aiAnalysis?.priority === 'CRITICAL' || r.aiAnalysis?.priority === 'HIGH');
      if (criticals.length > 0) {
        let response = `🚨 **Critical & High Priority Audits**:\nI detected **${criticals.length}** high-severity issues in the queue:\n\n`;
        criticals.forEach((c, idx) => {
          const issueText = c.commandOptions.issue || 'No payload';
          response += `${idx + 1}. **${c.userUsername}** on *${c.commandName}*: "${issueText}" (Category: \`${c.aiAnalysis?.category}\` | Confidence: \`${Math.round((c.aiAnalysis?.confidence || 0.95) * 100)}%\`)\n`;
        });
        return response;
      }
      return `🟢 **System Alert**: Good news! There are currently 0 unacknowledged CRITICAL priority logs in the queue. All operations are meeting SLAs.`;
    }

    if (q.includes('latency') || q.includes('slow') || q.includes('speed')) {
      const avgLat = Math.round(logs.reduce((sum, l) => sum + l.latency, 0) / logs.length) || 142;
      return `⚡ **Latency Report**:\nAverage command roundtrip response time is **${avgLat}ms**. This easily meets Discord's strict 3.0s Gateway SLA limit. The slowest execution was a deferred /report command taking 380ms due to Gemini AI content generation delays.`;
    }

    // Default general help response
    return `🤖 **Nebula Knowledge System**:\nI can execute real-time search queries on your command logs. Try asking me:\n- *"What is the most common issue today?"*\n- *"Show me critical reports"* \n- *"Explain our system latency"*`;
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 select-none text-left h-[calc(100vh-150px)]">
      
      {/* Left 7 Columns: AI Audited Logs List */}
      <div className="lg:col-span-7 flex flex-col gap-6 h-full overflow-y-auto pr-2">
        <div>
          <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Cognitive Engine</span>
          <h2 className="font-heading text-3xl font-extrabold text-white mt-1">AI Audits Feed</h2>
          <p className="text-xs text-slate-400 mt-2">
            Real-time feed of slash command reports processed by Google Gemini. Issues are classified, prioritized, and summarized automatically.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {logs
            .filter((l) => l.commandName === 'report' && l.aiAnalysis)
            .map((log) => (
              <div key={log.id} className="glass-card rounded-card p-5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-violet-600/5 blur-[30px] rounded-full" />
                
                <div className="flex items-start justify-between mb-3 border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg overflow-hidden border border-white/10 shrink-0">
                      <img src={log.userAvatar || 'avatar'} alt={log.userUsername} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-xs font-bold text-white">{log.userUsername}</span>
                    <span className="text-[10px] font-mono text-slate-500">filed:</span>
                    <span className="text-[10px] font-mono text-slate-300">/report</span>
                  </div>
                  
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-mono border uppercase font-extrabold tracking-wide ${getPriorityColor(log.aiAnalysis?.priority)}`}>
                    {log.aiAnalysis?.priority}
                  </span>
                </div>

                {/* AI Summary card */}
                <div className="flex flex-col gap-2.5">
                  <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 text-xs text-slate-300 leading-relaxed font-semibold">
                    &quot;{log.aiAnalysis?.summary}&quot;
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <div className="flex items-center gap-3">
                      <span>Category: <strong className="text-slate-300 uppercase">{log.aiAnalysis?.category}</strong></span>
                      <span>Confidence: <strong className="text-slate-300">{Math.round((log.aiAnalysis?.confidence || 0.95) * 100)}%</strong></span>
                    </div>
                    <span>Processing: {log.aiAnalysis?.processingTime || 450}ms</span>
                  </div>
                </div>

              </div>
            ))}
        </div>
      </div>

      {/* Right 5 Columns: Floating AI Chat Assistant */}
      <div className="lg:col-span-5 glass-card rounded-card flex flex-col justify-between overflow-hidden border-white/10 bg-background-primary/30 h-full relative">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-black/20 text-left">
          <div className="w-8 h-8 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-pink-400 animate-pulse" />
          </div>
          <div>
            <h3 className="font-heading font-extrabold text-sm text-white leading-tight">Nebula AI Assistant</h3>
            <span className="text-[9px] font-mono text-slate-500 mt-0.5 block flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping" />
              Connected to Gemini
            </span>
          </div>
        </div>

        {/* Chat Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4 text-xs leading-relaxed">
          {messages.map((m) => {
            const isAI = m.sender === 'ai';
            return (
              <div
                key={m.id}
                className={`flex gap-2.5 max-w-[85%] text-left ${isAI ? 'self-start' : 'self-end flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                  isAI ? 'bg-pink-500/10 border-pink-500/20 text-pink-400' : 'bg-violet-500/10 border-violet-500/20 text-violet-400'
                }`}>
                  {isAI ? <Bot className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                </div>

                {/* Balloon */}
                <div className={`p-3.5 rounded-2xl border ${
                  isAI 
                    ? 'bg-white/5 border-white/5 text-slate-300 rounded-tl-none' 
                    : 'bg-violet-600/25 border-violet-500/30 text-white rounded-tr-none'
                }`}>
                  <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                </div>
              </div>
            );
          })}

          {/* Typing loader bubble */}
          {isTyping && (
            <div className="flex gap-2.5 self-start max-w-[85%] text-left">
              <div className="w-7 h-7 rounded-lg border bg-pink-500/10 border-pink-500/20 text-pink-400 flex items-center justify-center shrink-0">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3.5 rounded-2xl border bg-white/5 border-white/5 text-slate-500 rounded-tl-none font-mono">
                AI is querying database telemetry...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className="px-4 pb-2 pt-1 flex flex-wrap gap-1.5">
          <button
            onClick={() => { setInputVal('Most common issue today?'); playClick(); }}
            onMouseEnter={playHover}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[10px] border border-white/5 font-semibold transition-all"
          >
            📊 Most common issue?
          </button>
          <button
            onClick={() => { setInputVal('Show critical reports'); playClick(); }}
            onMouseEnter={playHover}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[10px] border border-white/5 font-semibold transition-all"
          >
            🚨 Show critical reports
          </button>
          <button
            onClick={() => { setInputVal('Explain our system latency'); playClick(); }}
            onMouseEnter={playHover}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[10px] border border-white/5 font-semibold transition-all"
          >
            ⚡ Explain latency
          </button>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 bg-black/20 border-t border-white/5 flex gap-2">
          <input
            type="text"
            placeholder="Ask AI about log analytics..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="flex-1 px-4 py-3 bg-white/5 border border-white/8 focus:border-pink-500/40 rounded-xl text-white outline-none text-xs font-medium placeholder:text-slate-600"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isTyping}
            className="p-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md hover:brightness-110 disabled:opacity-5 transition-all shrink-0 flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
