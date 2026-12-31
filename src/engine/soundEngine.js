// Procedural Web Audio Engine for Orbit
// - Synthesized UI chimes (Spark, Cruise, Full Burn, Shield, Time Capsule)
// - Generative deep-space ambient background soundscapes (100% offline, zero audio assets)

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// ---------------------------------------------------------------------------
// 1. UI Interaction Chimes (SFX)
// ---------------------------------------------------------------------------

function playTone(freq, startOffset, duration, volume = 0.08, type = 'sine') {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playBurnSound(tier, enabled = true) {
  if (!enabled) return;
  try {
    if (tier === 'spark') {
      playTone(440, 0, 0.35, 0.06, 'sine');
      playTone(554.37, 0.08, 0.45, 0.055, 'triangle');
    } else if (tier === 'cruise') {
      playTone(392, 0, 0.35, 0.06, 'sine');
      playTone(493.88, 0.08, 0.4, 0.06, 'sine');
      playTone(587.33, 0.16, 0.55, 0.065, 'triangle');
    } else if (tier === 'full') {
      playTone(329.63, 0, 0.45, 0.06, 'sine');
      playTone(440, 0.07, 0.5, 0.06, 'sine');
      playTone(554.37, 0.14, 0.55, 0.06, 'triangle');
      playTone(659.25, 0.22, 0.75, 0.07, 'sine');
    }
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

export function playShieldSound(enabled = true) {
  if (!enabled) return;
  try {
    playTone(523.25, 0, 0.4, 0.05, 'sine');
    playTone(659.25, 0.1, 0.55, 0.045, 'sine');
  } catch {
    // Ignore
  }
}

export function playCapsuleSound(enabled = true) {
  if (!enabled) return;
  try {
    playTone(293.66, 0, 0.6, 0.045, 'sine');
    playTone(440, 0.15, 0.75, 0.04, 'triangle');
  } catch {
    // Ignore
  }
}

// ---------------------------------------------------------------------------
// 2. Procedural Ambient Background Soundscapes
// ---------------------------------------------------------------------------

export const AMBIENT_MOODS = [
  {
    id: 'observatory',
    label: 'Deep Observatory',
    desc: 'Warm celestial pad + distant starlight chimes',
  },
  {
    id: 'solar_wind',
    label: 'Solar Wind',
    desc: 'Soft cosmic breeze + deep sub-orbital hum',
  },
  {
    id: 'quiet_pulse',
    label: 'Quiet Pulse',
    desc: 'Minimalist meditative fifth drone for focus',
  },
];

let ambientSession = null;
let sessionCounter = 0;

function createNoiseBuffer(ctx, durationSec = 4) {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * durationSec;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  // Soft brown/pink-tinted noise (smooth, warm, never harsh)
  let lastOut = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.025 * white) / 1.025;
    data[i] = lastOut * 2.8;
  }
  return buffer;
}

function playStarTwinkle(ctx, destination) {
  // D-Lydian / pentatonic high starlight notes
  const scale = [587.33, 659.25, 739.99, 880.0, 1108.73, 1174.66];
  const freq = scale[Math.floor(Math.random() * scale.length)];
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  osc.start(now);
  osc.stop(now + 4.4);
}

export function startAmbient(mood = 'observatory', volume = 0.55) {
  const ctx = getCtx();
  if (!ctx) return false;

  // Cleanly stop any existing session first
  if (ambientSession) {
    stopAmbient(true);
  }

  const myId = ++sessionCounter;
  const now = ctx.currentTime;

  const masterGain = ctx.createGain();
  const targetGain = Math.max(0.0001, Math.min(1, volume) * 0.32);
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(targetGain, now + 1.4);
  masterGain.connect(ctx.destination);

  // Breathing warm low-pass filter
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(mood === 'solar_wind' ? 320 : 420, now);
  padFilter.Q.setValueAtTime(0.8, now);
  padFilter.connect(masterGain);

  // Slow LFO modulating filter cutoff so the pad gently breathes
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(mood === 'quiet_pulse' ? 0.05 : 0.075, now);
  lfoGain.gain.setValueAtTime(mood === 'solar_wind' ? 110 : 170, now);
  lfo.connect(lfoGain);
  lfoGain.connect(padFilter.frequency);
  lfo.start(now);

  const activeNodes = [lfo];

  // Configure harmonic voices per mood
  const voices =
    mood === 'solar_wind'
      ? [
          { freq: 65.41, type: 'sine', gain: 0.28, detune: 0 },     // C2 sub
          { freq: 130.81, type: 'triangle', gain: 0.1, detune: 4 }, // C3 warm
          { freq: 196.0, type: 'sine', gain: 0.08, detune: -3 },    // G3 fifth
        ]
      : mood === 'quiet_pulse'
        ? [
            { freq: 73.42, type: 'sine', gain: 0.24, detune: 0 },     // D2
            { freq: 110.0, type: 'sine', gain: 0.18, detune: 2 },     // A2
            { freq: 146.83, type: 'triangle', gain: 0.1, detune: -3 }, // D3
            { freq: 220.0, type: 'sine', gain: 0.07, detune: 3 },     // A3
          ]
        : [
            // Deep Observatory: warm Dmaj9 celestial chord
            { freq: 73.42, type: 'sine', gain: 0.24, detune: 0 },     // D2 root
            { freq: 110.0, type: 'triangle', gain: 0.12, detune: -4 }, // A2 fifth
            { freq: 146.83, type: 'sine', gain: 0.13, detune: 4 },    // D3 octave
            { freq: 185.0, type: 'triangle', gain: 0.08, detune: -6 }, // F#3 major 3rd
            { freq: 277.18, type: 'sine', gain: 0.055, detune: 5 },   // C#4 maj7
            { freq: 329.63, type: 'sine', gain: 0.04, detune: -3 },   // E4 9th shimmer
          ];

  voices.forEach((v) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = v.type;
    osc.frequency.setValueAtTime(v.freq, now);
    osc.detune.setValueAtTime(v.detune, now);
    g.gain.setValueAtTime(v.gain, now);
    osc.connect(g);
    g.connect(padFilter);
    osc.start(now);
    activeNodes.push(osc);
  });

  // Soft cosmic air / breeze texture layer
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = createNoiseBuffer(ctx, 5);
  noiseSource.loop = true;

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(mood === 'solar_wind' ? 380 : 540, now);
  noiseFilter.Q.setValueAtTime(0.6, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(
    mood === 'solar_wind' ? 0.26 : mood === 'quiet_pulse' ? 0.05 : 0.1,
    now
  );

  noiseSource.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);
  noiseSource.start(now);
  activeNodes.push(noiseSource);

  // Occasional celestial starlight twinkles (for Deep Observatory)
  let twinkleTimer = null;
  if (mood === 'observatory') {
    const scheduleNext = () => {
      const delay = 4500 + Math.random() * 5000;
      twinkleTimer = setTimeout(() => {
        if (!ambientSession || ambientSession.id !== myId) return;
        try {
          playStarTwinkle(ctx, masterGain);
        } catch {
          // Ignore
        }
        scheduleNext();
      }, delay);
    };
    // Play a gentle opening shimmer after 1.6s
    twinkleTimer = setTimeout(() => {
      if (!ambientSession || ambientSession.id !== myId) return;
      try {
        playStarTwinkle(ctx, masterGain);
      } catch {
        // Ignore
      }
      scheduleNext();
    }, 1600);
  }

  ambientSession = {
    id: myId,
    mood,
    masterGain,
    activeNodes,
    clearTwinkle: () => {
      if (twinkleTimer) clearTimeout(twinkleTimer);
    },
  };

  return true;
}

export function setAmbientVolume(volume) {
  if (!ambientSession || !audioCtx) return;
  const now = audioCtx.currentTime;
  const targetGain = Math.max(0.0001, Math.min(1, volume) * 0.32);
  ambientSession.masterGain.gain.cancelScheduledValues(now);
  ambientSession.masterGain.gain.setTargetAtTime(targetGain, now, 0.12);
}

export function stopAmbient(immediate = false) {
  if (!ambientSession || !audioCtx) return;
  const session = ambientSession;
  ambientSession = null;

  session.clearTwinkle();

  const now = audioCtx.currentTime;
  const fadeTime = immediate ? 0.15 : 0.65;

  try {
    session.masterGain.gain.cancelScheduledValues(now);
    session.masterGain.gain.setValueAtTime(
      Math.max(0.0001, session.masterGain.gain.value),
      now
    );
    session.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + fadeTime);
  } catch {
    // Ignore
  }

  setTimeout(() => {
    session.activeNodes.forEach((node) => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // Already stopped
      }
    });
    try {
      session.masterGain.disconnect();
    } catch {
      // Ignore
    }
  }, (fadeTime + 0.08) * 1000);
}

export function isAmbientPlaying() {
  return Boolean(ambientSession);
}
