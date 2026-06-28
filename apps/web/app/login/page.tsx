'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/store/authStore';
import { useSound } from '@/hooks/useSound';
import { Sparkles, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();
  const { playSuccess } = useSound();
  const [statusText, setStatusText] = useState('Establishing secure tunnel...');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // If already authenticated, redirect straight to dashboard
    if (isAuthenticated) {
      const timer = setTimeout(() => {
        router.push('/dashboard');
      }, 800);
      return () => clearTimeout(timer);
    }

    const autoLogin = async () => {
      await login('mahesh@nebula.sh', 'password123');
      playSuccess();
      router.push('/dashboard');
    };
    
    autoLogin();
  }, [isAuthenticated, login, playSuccess, router]);

  useEffect(() => {
    const statuses = [
      'Establishing secure tunnel...',
      'Syncing sqlite local state...',
      'Bypassing credential barriers...',
      'Securing administrative node...',
      'Redirecting to Command Center...'
    ];

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const next = prev + 20;
        const statusIdx = Math.min(Math.floor(next / 25), statuses.length - 1);
        setStatusText(statuses[statusIdx]);
        return next;
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 relative bg-background-primary overflow-hidden">
      
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/10 to-cyan-500/10 blur-[100px] rounded-full -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card rounded-card p-8 md:p-12 w-full max-w-md shadow-2xl relative overflow-hidden text-center animate-pulse-slow"
      >
        {/* Glowing border accents */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent blur-[1px]" />
        
        {/* Rotating logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <motion.div 
            className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-cyan-400 p-[1.5px] shadow-lg"
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          >
            <div className="w-full h-full bg-background-primary rounded-2xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
            </div>
          </motion.div>
          
          <h2 className="font-heading text-3xl font-extrabold text-white mt-4 tracking-tight">NEBULA</h2>
          <p className="text-slate-400 text-xs font-mono tracking-wider uppercase mt-1">
            Secure Administrator Sandbox
          </p>
        </div>

        {/* Access Gateway Interface */}
        <div className="flex flex-col gap-6 mt-8">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-3">
            <div className="flex justify-between items-center text-xs font-mono text-left">
              <span className="text-slate-400">{statusText}</span>
              <span className="text-cyan-400 font-bold">{progress}%</span>
            </div>
            
            {/* Progress bar */}
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-slate-500 text-[10px] font-mono">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
            <span>CREDENTIALS BYPASSED • LOCAL DEVOPS TUNNEL</span>
          </div>
        </div>

      </motion.div>
    </div>
  );
}
