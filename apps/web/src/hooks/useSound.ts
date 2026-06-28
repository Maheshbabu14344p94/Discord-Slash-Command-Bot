import { create } from 'zustand';

interface SoundStore {
  isMuted: boolean;
  setMuted: (muted: boolean) => void;
}

const useSoundStore = create<SoundStore>((set) => ({
  isMuted: true, // Muted by default as per PRD
  setMuted: (muted) => set({ isMuted: muted }),
}));

export function useSound() {
  const { isMuted, setMuted } = useSoundStore();

  // Lazily create AudioContext to comply with browser autoplay policies
  const getAudioContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return null;
    
    // Create or retrieve global audio context on window
    if (!(window as any).__nebulaAudioCtx) {
      (window as any).__nebulaAudioCtx = new AudioContextClass();
    }
    return (window as any).__nebulaAudioCtx;
  };

  const playHover = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state === 'suspended') return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, ctx.currentTime); // High frequency tick
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.02);

      gain.gain.setValueAtTime(0.005, ctx.currentTime); // Extremely quiet
      gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.02);
    } catch (e) {
      // Ignore audio glitches
    }
  };

  const playClick = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state === 'suspended') return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.015, ctx.currentTime); // Subtle
      gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
      // Ignore
    }
  };

  const playSuccess = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state === 'suspended') return;

    try {
      // Play a beautiful dual-note arpeggio chord (E5 then G#5)
      const now = ctx.currentTime;
      
      const playNote = (freq: number, startDelay: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + startDelay);
        
        gain.gain.setValueAtTime(0, now + startDelay);
        gain.gain.linearRampToValueAtTime(0.015, now + startDelay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.00001, now + startDelay + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + startDelay);
        osc.stop(now + startDelay + 0.3);
      };

      playNote(659.25, 0);      // E5 note
      playNote(830.61, 0.08);   // G#5 note
    } catch (e) {
      // Ignore
    }
  };

  const playWarning = () => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state === 'suspended') return;

    try {
      const now = ctx.currentTime;
      // Play a dual-tone minor second discordance that resolves down
      const playNote = (freq: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth'; // softer sound than square
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq - 40, now + 0.2);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.2);

        // Low-pass filter to make the sawtooth warm
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 600;

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
      };

      playNote(330); // E4
      playNote(311); // D#4 (creates a tense dissonance)
    } catch (e) {
      // Ignore
    }
  };

  const enableAudio = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  };

  return {
    isMuted,
    setMuted,
    playHover,
    playClick,
    playSuccess,
    playWarning,
    enableAudio,
  };
}
