export function createAudio() {
  let context;
  let muted = false;
  function tone(frequency, duration, type = 'sine', volume = 0.045) {
    if (muted) return;
    try {
      context ||= new AudioContext();
      if (context.state === 'suspended') context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      gain.gain.setValueAtTime(volume, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(); oscillator.stop(context.currentTime + duration);
    } catch (error) {
      console.warn('Local game audio could not start.', error);
    }
  }
  let lastBrush = 0;
  return {
    stone() { tone(172, 0.34, 'triangle', 0.055); },
    collision() { tone(360, 0.075, 'sine', 0.035); },
    score() { tone(523, 0.18); setTimeout(() => tone(659, 0.24), 95); },
    brush() {
      const now = performance.now();
      if (now - lastBrush > 150) { tone(116, 0.09, 'sawtooth', 0.012); lastBrush = now; }
    },
    toggle() { muted = !muted; tone(muted ? 120 : 540, 0.1); return muted; },
    get muted() { return muted; },
  };
}
