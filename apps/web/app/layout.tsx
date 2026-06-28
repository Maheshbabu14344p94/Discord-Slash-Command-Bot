import type { Metadata } from 'next';
import './globals.css';
import CanvasAurora from '@/components/ui/CanvasAurora';
import CustomCursor from '@/components/ui/CustomCursor';

export const metadata: Metadata = {
  title: 'Nebula Command Center - Modern Discord Automation',
  description: 'Enterprise-grade Discord automation platform for teams. Monitor, analyze, and intelligently process slash commands in real-time with Google Gemini AI.',
  keywords: 'discord, bot, automation, nextjs, react, tailwind, gemini, slack, webhooks',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased select-none selection:bg-violet-500/30 selection:text-white">
        {/* Subtle high-end film grain texture overlay */}
        <div className="noise-overlay" />
        
        {/* Hardware-accelerated fluid mesh aurora canvas */}
        <CanvasAurora />
        
        {/* Luxury cursor follow halo & magnetic snap indicators */}
        <CustomCursor />
        
        {/* Page Content */}
        <div className="relative min-h-screen z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
