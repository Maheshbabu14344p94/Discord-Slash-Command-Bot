'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useSound } from '@/hooks/useSound';
import { 
  Terminal, 
  Cpu, 
  ShieldCheck, 
  LineChart, 
  BellRing, 
  Layers, 
  ArrowRight,
  Sparkles,
  Server,
  Play,
  Volume2,
  VolumeX,
  Lock
} from 'lucide-react';

export default function LandingPage() {
  const { playHover, playClick, playSuccess, isMuted, setMuted, enableAudio } = useSound();
  const [typingText, setTypingText] = useState('Slash Commands');
  const [activePreviewStep, setActivePreviewStep] = useState(0);

  // Typewriter effect phrases
  const phrases = [
    'Slash Commands',
    'AI Summaries',
    'Real-time Logs',
    'Enterprise Security',
    'Live Analytics',
    'Slack Mirroring'
  ];

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % phrases.length;
      setTypingText(phrases[index]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Simulator lifecycle timing loop
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePreviewStep((prev) => (prev + 1) % 6);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const handleMuteToggle = () => {
    enableAudio();
    setMuted(!isMuted);
    playClick();
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden select-none">
      
      {/* 1. GLASS NAVIGATION BAR */}
      <header className="fixed top-0 left-0 w-full h-18 glass-nav z-50 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Glowing rotating hexagon logo */}
          <motion.div 
            className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 p-[1.5px] shadow-[0_0_15px_rgba(124,58,237,0.4)]"
            animate={{ rotate: 360 }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
          >
            <div className="w-full h-full bg-background-primary rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
          </motion.div>
          <span className="font-heading font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">NEBULA</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase tracking-widest">v1.0</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-white transition-colors" onMouseEnter={playHover}>Features</a>
          <a href="#architecture" className="hover:text-white transition-colors" onMouseEnter={playHover}>Architecture</a>
          <a href="#pricing" className="hover:text-white transition-colors" onMouseEnter={playHover}>Pricing</a>
          <a href="https://github.com" target="_blank" className="hover:text-white transition-colors" onMouseEnter={playHover}>GitHub</a>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleMuteToggle}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            title={isMuted ? 'Unmute UI sounds' : 'Mute UI sounds'}
            onMouseEnter={playHover}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-violet-400" />}
          </button>
          
          <Link href="/dashboard">
            <button 
              onClick={playClick}
              onMouseEnter={playHover}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-medium text-sm shadow-[0_4px_20px_rgba(124,58,237,0.35)] hover:shadow-[0_4px_25px_rgba(6,182,212,0.4)] hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
            >
              Launch Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <main className="flex-1 flex flex-col justify-center pt-28 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-12 md:py-20">
          
          {/* Left Column: Headline */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 w-fit">
              <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
              <span className="text-xs font-mono font-medium text-violet-300 uppercase tracking-wider">The Modern Automation Platform</span>
            </div>

            <h1 className="font-heading text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.05]">
              Automate Discord <br />
              <span className="bg-gradient-to-r from-violet-400 via-indigo-200 to-cyan-400 bg-clip-text text-transparent">
                Like Never Before
              </span>
            </h1>

            <div className="h-8 flex items-center text-lg md:text-2xl text-slate-400 font-medium">
              <span>Intelligent, real-time command processing for&nbsp;</span>
              <span className="text-cyan-400 font-heading border-r-2 border-cyan-400 pr-1 animate-pulse">
                {typingText}
              </span>
            </div>

            <p className="text-slate-400 text-base md:text-lg max-w-xl leading-relaxed">
              Nebula Command Center is an enterprise-grade automation platform that enables teams to monitor, audit, and analyze slash commands instantly. Enhanced with Google Gemini AI and real-time webhook mirroring.
            </p>

            <div className="flex flex-wrap gap-4 mt-4">
              <Link href="/dashboard">
                <button 
                  onClick={playClick}
                  onMouseEnter={playHover}
                  className="px-8 py-4 rounded-btn bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white font-semibold shadow-lg hover:shadow-violet-500/20 hover:brightness-110 hover:-translate-y-1 transition-all duration-300 flex items-center gap-3"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Launch Dashboard
                </button>
              </Link>
              <a href="#architecture">
                <button 
                  onClick={playClick}
                  onMouseEnter={playHover}
                  className="px-8 py-4 rounded-btn bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                >
                  View Architecture
                </button>
              </a>
            </div>

            {/* Micro floating stats */}
            <div className="grid grid-cols-3 gap-6 pt-10 mt-6 border-t border-white/5">
              <div>
                <span className="block text-2xl md:text-3xl font-extrabold font-heading text-white">500K+</span>
                <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">Commands Run</span>
              </div>
              <div>
                <span className="block text-2xl md:text-3xl font-extrabold font-heading text-white">99.98%</span>
                <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">Success Rate</span>
              </div>
              <div>
                <span className="block text-2xl md:text-3xl font-extrabold font-heading text-white">&lt;150ms</span>
                <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">Avg Latency</span>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive Command Simulator */}
          <div className="lg:col-span-5 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/10 to-cyan-500/10 blur-[60px] rounded-full -z-10" />
            
            {/* Drifting Floating Decors */}
            <div className="absolute -top-10 -left-10 w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center animate-float" style={{ animationDelay: '0s' }}>
              <Terminal className="w-5 h-5 text-violet-400" />
            </div>
            <div className="absolute -bottom-6 -right-6 w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center animate-float" style={{ animationDelay: '2s' }}>
              <Cpu className="w-6 h-6 text-cyan-400" />
            </div>

            {/* Glass Console Container */}
            <div className="glass-card rounded-card p-6 w-full max-w-md mx-auto shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/50" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                  <div className="w-3 h-3 rounded-full bg-green-500/50" />
                </div>
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  Live Command Stream
                </div>
              </div>

              {/* Console logs lifecycle steps */}
              <div className="flex flex-col gap-4 font-mono text-xs text-left min-h-[260px] justify-center">
                
                {/* Step 1: Command typed */}
                <div className={`transition-all duration-500 ${activePreviewStep >= 0 ? 'opacity-100 translate-x-0' : 'opacity-20 -translate-x-2'}`}>
                  <span className="text-violet-400 font-bold">discord-user@srv-1:~$</span>
                  <span className="text-white ml-2 animate-pulse">/report issue:&quot;login is broken&quot;</span>
                </div>

                {/* Step 2: Signature verified */}
                {activePreviewStep >= 1 && (
                  <div className="flex items-center gap-2 text-cyan-400 bg-cyan-500/5 border border-cyan-500/20 px-3 py-1.5 rounded-lg w-fit animate-fade-in">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span>🟢 Signature Verified (Ed25519)</span>
                  </div>
                )}

                {/* Step 3: Saved to Postgres */}
                {activePreviewStep >= 2 && (
                  <div className="text-slate-400 pl-4 border-l border-white/10">
                    <span>💾 Interaction stored in database</span>
                  </div>
                )}

                {/* Step 4: AI summary running */}
                {activePreviewStep >= 3 && (
                  <div className="flex items-center gap-2 text-violet-300 pl-4 border-l border-white/10">
                    <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-spin" />
                    <span>🧠 Gemini AI analyzing category & priority...</span>
                  </div>
                )}

                {/* Step 5: Webhook dispatched */}
                {activePreviewStep >= 4 && (
                  <div className="text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 px-3 py-1.5 rounded-lg w-fit">
                    <span>📬 Webhooks Mirrored (Slack & Discord)</span>
                  </div>
                )}

                {/* Step 6: Command complete */}
                {activePreviewStep >= 5 && (
                  <div className="text-slate-500 font-bold mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
                    <span>PROCESS COMPLETED</span>
                    <span className="text-cyan-400">142ms</span>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* 3. FEATURES GRID SECTION */}
      <section id="features" className="py-20 md:py-32 px-6 md:px-12 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto w-full text-center flex flex-col items-center gap-16">
          <div className="flex flex-col gap-4 max-w-2xl">
            <span className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-widest">Enterprise Architecture</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold text-white">
              Every Feature Engineered <br />
              for Industrial Reliability
            </h2>
            <p className="text-slate-400">
              Traditional bots fail under scale and offer zero security. Nebula builds a fortress around your Discord infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
            
            {/* Feature 1: Security */}
            <div className="glass-card rounded-card p-8 text-left glass-card-hover group">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform">
                <ShieldCheck className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-3">Ed25519 Verification</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Reject malicious forged requests immediately. Every single packet from Discord is cryptographically verified before parsing.
              </p>
            </div>

            {/* Feature 2: AI */}
            <div className="glass-card rounded-card p-8 text-left glass-card-hover group">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-3">Gemini AI Analytics</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Automatically distill command payloads. Gemini detects user intent, categorizes bugs, tags priorities, and alerts engineers.
              </p>
            </div>

            {/* Feature 3: Webhooks */}
            <div className="glass-card rounded-card p-8 text-left glass-card-hover group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6 group-hover:-rotate-6 transition-transform">
                <BellRing className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-3">Webhook Mirroring</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Instantly mirror reports to Slack or secondary Discord channels using rich embeds. Keeps your internal teams synchronized.
              </p>
            </div>

            {/* Feature 4: Live Analytics */}
            <div className="glass-card rounded-card p-8 text-left glass-card-hover group">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6 group-hover:translate-y-[-2px] transition-transform">
                <LineChart className="w-6 h-6 text-amber-400" />
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-3">Live Streaming Logs</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Watch commands arrive in real time via WebSockets. Page through latency charts, peaks, failure rates, and detailed metrics.
              </p>
            </div>

            {/* Feature 5: Queue resilience */}
            <div className="glass-card rounded-card p-8 text-left glass-card-hover group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 group-hover:skew-x-2 transition-transform">
                <Layers className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-3">BullMQ Queue Retries</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Downstream webhook failures are queued and retried automatically using exponential backoff, preventing lost reports.
              </p>
            </div>

            {/* Feature 6: Dashboard control */}
            <div className="glass-card rounded-card p-8 text-left glass-card-hover group">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <Server className="w-6 h-6 text-rose-400" />
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-3">Multi-Server Sync</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Connect and manage multiple Discord guilds from a single dashboard. Toggle settings, configure commands, and view audit logs.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. ARCHITECTURE SUMMARY SECTION */}
      <section id="architecture" className="py-20 md:py-32 px-6 md:px-12 relative border-t border-white/5 bg-black/20">
        <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row gap-16 items-center">
          <div className="flex-1 flex flex-col gap-6 text-left">
            <span className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-widest">Architectural Flow</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold text-white leading-tight">
              A Zero-Latency <br />
              Interaction Engine
            </h2>
            <p className="text-slate-400 leading-relaxed">
              Discord mandates that slash commands be acknowledged within **3.0 seconds**. Traditional bot setups crash or timeout when processing slow AI summaries or delivering external webhooks.
            </p>
            <div className="flex flex-col gap-4 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>**Immediate Deferred Acknowledgment**: Responds to Discord instantly.</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>**BullMQ / In-Memory Queues**: Offloads slow work (AI, Slack) to workers.</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>**WebSocket Broadcast**: Updates your dashboard live in under 50ms.</span>
              </div>
            </div>
          </div>

          <div className="flex-1 w-full max-w-lg">
            {/* Visual Node Diagram */}
            <div className="glass-card rounded-card p-8 flex flex-col gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/5 blur-[50px] rounded-full" />
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">System Nodes</span>
              
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-slate-300 text-xs font-mono">1. DISCORD WEBHOOK</span>
                  <span className="text-cyan-400 font-mono text-[10px] uppercase">Verify Ed25519</span>
                </div>
                <div className="h-4 w-0.5 bg-violet-500/40 ml-6" />
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-slate-300 text-xs font-mono">2. EXPRESS WEBHOOK API</span>
                  <span className="text-violet-400 font-mono text-[10px] uppercase">Save & Respond (3s)</span>
                </div>
                <div className="h-4 w-0.5 bg-violet-500/40 ml-6" />
                <div className="flex items-center justify-between p-3 rounded-xl bg-violet-600/20 border border-violet-500/30">
                  <span className="text-white text-xs font-mono">3. BACKGROUND TASK QUEUE</span>
                  <span className="text-violet-300 font-mono text-[10px] uppercase">AI & Webhooks</span>
                </div>
                <div className="h-4 w-0.5 bg-cyan-500/40 ml-6" />
                <div className="flex items-center justify-between p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30">
                  <span className="text-white text-xs font-mono">4. WEBSOCKET BROADCAST</span>
                  <span className="text-cyan-300 font-mono text-[10px] uppercase">Dashboard Sync (&lt;50ms)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRICING SECTION */}
      <section id="pricing" className="py-20 md:py-32 px-6 md:px-12 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto w-full text-center flex flex-col items-center gap-16">
          <div className="flex flex-col gap-4 max-w-xl">
            <span className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-widest">SaaS Plans</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold text-white">
              Sleek, Transparent Pricing
            </h2>
            <p className="text-slate-400">
              Start monitoring your commands for free. Upgrade as your developer operations scale up.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl w-full">
            
            {/* Free Plan */}
            <div className="glass-card rounded-card p-8 text-left flex flex-col justify-between relative">
              <div>
                <span className="text-slate-400 font-mono text-xs uppercase tracking-widest">Developer</span>
                <span className="block text-3xl font-extrabold font-heading text-white mt-2">$0</span>
                <p className="text-slate-400 text-sm mt-4 leading-relaxed">
                  Perfect for hobbyists, open-source projects, and testing integrations.
                </p>
                <ul className="flex flex-col gap-3 text-sm text-slate-300 mt-6 border-t border-white/5 pt-6">
                  <li className="flex items-center gap-2">🟢 1 Connected Server</li>
                  <li className="flex items-center gap-2">🟢 100 Commands / Day</li>
                  <li className="flex items-center gap-2">🟢 Slack & Discord Webhooks</li>
                  <li className="flex items-center gap-2">❌ Gemini AI Summaries</li>
                </ul>
              </div>
              <Link href="/dashboard">
                <button 
                  onClick={playClick}
                  onMouseEnter={playHover}
                  className="w-full py-3 rounded-btn bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 hover:text-white transition-all mt-8"
                >
                  Start Free
                </button>
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="glass-card rounded-card p-8 text-left flex flex-col justify-between relative border-violet-500/40 shadow-[0_0_25px_rgba(124,58,237,0.1)]">
              <div className="absolute top-4 right-4 px-2 py-0.5 rounded-full text-[9px] font-mono bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-widest font-bold">Popular</div>
              <div>
                <span className="text-violet-400 font-mono text-xs uppercase tracking-widest">Enterprise</span>
                <span className="block text-3xl font-extrabold font-heading text-white mt-2">$29<span className="text-sm font-normal text-slate-500">/mo</span></span>
                <p className="text-slate-400 text-sm mt-4 leading-relaxed">
                  Designed for engineering teams needing AI audits, latency diagnostics, and SLA reliability.
                </p>
                <ul className="flex flex-col gap-3 text-sm text-slate-300 mt-6 border-t border-white/5 pt-6">
                  <li className="flex items-center gap-2">🚀 Unlimited Servers</li>
                  <li className="flex items-center gap-2">🚀 Unlimited Commands</li>
                  <li className="flex items-center gap-2">🚀 Google Gemini AI Auditing</li>
                  <li className="flex items-center gap-2">🚀 BullMQ Dedicated Retry Queue</li>
                </ul>
              </div>
              <Link href="/dashboard">
                <button 
                  onClick={playClick}
                  onMouseEnter={playHover}
                  className="w-full py-3 rounded-btn bg-gradient-to-r from-violet-600 to-cyan-500 text-white font-semibold shadow-md hover:brightness-110 transition-all mt-8"
                >
                  Upgrade to Pro
                </button>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="py-12 border-t border-white/5 px-6 md:px-12 bg-black/40 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="font-heading font-extrabold text-sm tracking-tight text-white">NEBULA COMMAND CENTER</span>
          </div>
          <span className="text-xs text-slate-500">© 2026 Nebula Inc. Handcrafted for modern engineering operations.</span>
        </div>
      </footer>

    </div>
  );
}
export type MouseMoveEvent = React.MouseEvent<HTMLDivElement, MouseEvent> | MouseEvent;
