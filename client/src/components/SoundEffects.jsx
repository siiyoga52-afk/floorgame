import { useEffect, useRef } from 'react';

let audioCtx = null;
function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playExternal(file) {
  try {
    const a = new Audio(file);
    a.volume = 0.8;
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
    return true;
  } catch {
    return false;
  }
}

function playSynth(type) {
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;

    if (type === 'correct') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        const t = now + i * 0.08;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.45);
      });
    } else if (type === 'pass') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(200, now);
      o.frequency.exponentialRampToValueAtTime(80, now + 0.35);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.45);
    }
  } catch {}
}

export default function SoundEffects({ state }) {
  const prev = useRef({ revealed: null, passUntil: null });

  useEffect(() => {
    const d = state.duel;
    const revealed = d?.revealedAnswer ?? null;
    const passUntil = d?.passUntil ?? null;

    if (revealed && revealed !== prev.current.revealed) {
      if (passUntil) {
        if (!playExternal('/sounds/pass.mp3')) playSynth('pass');
      } else {
        if (!playExternal('/sounds/correct.mp3')) playSynth('correct');
      }
    }

    prev.current = { revealed, passUntil };
  }, [state]);

  return null;
}