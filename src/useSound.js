import { useCallback, useRef, useState } from 'react';

const preferenceKey = 'qiulab.sound.muted';
const volumeKey = 'qiulab.sound.volume';
// Offset, starting frequency, ending frequency, duration, peak gain, waveform.
const cues = {
  open: [[0, 320, 390, .065, .024, 'sine'], [.035, 460, 485, .08, .018, 'sine']],
  close: [[0, 285, 160, .085, .022, 'sine']],
  advice: [[0, 495, 540, .09, .023, 'sine'], [.06, 720, 675, .095, .015, 'sine']],
  'random-fill': [[0, 430, 360, .055, .014, 'sine'], [.075, 520, 380, .085, .016, 'sine']],
};

export function useSound() {
  const audio = useRef(null);
  const lastFillCue = useRef(-Infinity);
  const [muted, setMuted] = useState(() => {
    try { return localStorage.getItem(preferenceKey) === 'true'; }
    catch { return false; }
  });
  const [volume, setVolume] = useState(() => {
    try {
      const saved = localStorage.getItem(volumeKey);
      if (saved !== null && Number.isFinite(Number(saved))) return Math.max(0, Math.min(1, Number(saved)));
    } catch { /* Some previews disable storage. */ }
    return 1;
  });
  const settings = useRef({ muted, volume });

  const getAudio = useCallback((start = true) => {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || (start && (settings.current.muted || settings.current.volume === 0))) return null;
    try {
      if (!audio.current && start) {
        const context = new Audio();
        const output = context.createGain();
        output.gain.value = settings.current.volume;
        output.connect(context.destination);
        audio.current = { context, output };
      }
      if (start && audio.current?.context.state === 'suspended') audio.current.context.resume().catch(() => {});
      return audio.current;
    } catch {
      return null;
    }
  }, []);

  function play(name) {
    if (name === 'random-fill' && performance.now() - lastFillCue.current < 150) return;
    const connection = getAudio();
    if (!connection || !cues[name]) return;
    if (name === 'random-fill') lastFillCue.current = performance.now();
    try {
      const { context, output } = connection;
      const now = context.currentTime;
      for (const [offset, from, to, duration, volume, waveform] of cues[name]) {
        const start = now + offset;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = waveform;
        oscillator.frequency.setValueAtTime(from, start);
        oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
        envelope.gain.setValueAtTime(.0001, start);
        envelope.gain.exponentialRampToValueAtTime(volume, start + .009);
        envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
        oscillator.connect(envelope).connect(output);
        oscillator.start(start);
        oscillator.stop(start + duration + .02);
      }
    } catch {
      // The desktop stays usable when the browser disallows audio.
    }
  }

  function applyVolume(isMuted, level) {
    settings.current = { muted: isMuted, volume: level };
    if (audio.current) {
      const { output, context } = audio.current;
      output.gain.setTargetAtTime(isMuted ? 0 : level, context.currentTime, .015);
    }
  }

  function toggle() {
    const next = !settings.current.muted;
    setMuted(next);
    applyVolume(next, settings.current.volume);
    try { localStorage.setItem(preferenceKey, String(next)); }
    catch { /* Storage can be disabled in private previews. */ }
  }

  function changeVolume(level) {
    setVolume(level);
    applyVolume(settings.current.muted, level);
    try { localStorage.setItem(volumeKey, String(level)); }
    catch { /* Storage can be disabled in private previews. */ }
  }

  function stopAll() {
    const connection = audio.current;
    audio.current = null;
    lastFillCue.current = -Infinity;
    if (!connection) return;
    connection.output.disconnect();
    connection.context.close().catch(() => {});
  }

  return { muted, volume, changeVolume, getAudio, play, stopAll, toggle };
}
