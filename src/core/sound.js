import { market } from '../data/market.js';

// All sound originates here, in a context created by a click or a key press.
// A single looping noise buffer feeds different filtered layers. Movement,
// weather and the closest simulated vehicle drive their envelopes.
function voices(ctx) {
  const audio = new AudioContext();
  const mix = audio.createGain();
  mix.gain.value = 0;
  mix.connect(audio.destination);
  const noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function layer(hz, q) {
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter();
    const volume = audio.createGain(),
      pan = audio.createStereoPanner();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    volume.gain.value = 0;
    source.buffer = noise;
    source.loop = true;
    source.connect(filter).connect(volume).connect(pan).connect(mix);
    source.start(0, Math.random() * 4);
    return (amount, stereo = 0, pitch = hz) => {
      const t = audio.currentTime;
      volume.gain.setTargetAtTime(amount, t, 0.17);
      pan.pan.setTargetAtTime(stereo, t, 0.14);
      filter.frequency.setTargetAtTime(pitch, t, 0.2);
    };
  }
  const wind = layer(265, 0.76),
    traffic = layer(108, 0.6),
    tyre = layer(590, 0.64);
  const rain = layer(3700, 0.6),
    water = layer(820, 0.92),
    pan = layer(5600, 1.8);
  function tone(from, to, amount, duration, delay = 0, out = mix, attack = 0.012) {
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + duration);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(amount, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }
  let event = 0,
    last = 0,
    step = 0;
  function update() {
    const t = audio.currentTime;
    if (t - last < 0.045) return;
    const boat = ctx.cruise !== null;
    const { x, z, cycling, speed, bridge, car } = ctx.motion || {};
    const wet = ctx.rain || 0;
    const river = boat || bridge;
    const moving = boat ? 0 : speed;
    const kitchen = boat ? 0 : Math.max(0, 1 - Math.hypot(x - market.x, z - market.z) / 33);
    const gust = 1 + Math.sin(t * 0.47) * 0.12 + Math.sin(t * 1.35) * 0.05;
    wind((0.068 + (river ? 0.07 : 0) + moving * 0.017) * gust, Math.sin(t * 0.7) * 0.26);
    const passing =
      boat || !car ? 0 : Math.max(0, 1 - car.distance / 48) * (0.35 + 0.65 * Math.min(1, car.rate / 8));
    traffic(
      boat ? 0.025 : (0.22 + passing * 0.61) * (1 - kitchen * 0.95),
      car?.pan || 0,
      89 + passing * 60,
    );
    tyre(passing * 0.13, car?.pan || 0, 510 + passing * 380);
    water(river ? 0.104 * gust : 0, boat ? -0.22 : 0.65, 720 + Math.sin(t * 2) * 185);
    rain(0.11 * wet * gust);
    pan(kitchen * (0.08 + 0.025 * Math.sin(3 * t)), 0.22);
    step += moving * Math.min(0.13, t - last);
    if (step > (cycling ? 1.22 : 0.86)) {
      step = 0;
      if (cycling) tone(1740, 840, 0.012, 0.042);
      else tone(164, 56, 0.07, 0.114);
    }
    if (t > event) {
      if (river) {
        tone(139, 136, 0.043, 2.3, 0, mix, 0.32);
        tone(208, 205, 0.019, 1.9, 0, mix, 0.28);
      } else if (kitchen > 0.3) {
        for (const offset of [0, 0.23, 0.31]) tone(990, 963, 0.023, 0.19, offset);
      } else if (wet < 0.24 && ctx.night < 0.48) {
        tone(2060, 3330, 0.018, 0.19);
        tone(2830, 1950, 0.019, 0.23, 0.18);
        tone(2130, 2880, 0.014, 0.19, 0.49);
      }
      event = t + 5 + Math.random() * 6;
    }
    last = t;
  }
  function bell() {
    for (const delay of [0, 0.145]) {
      tone(1340, 1332, 0.04, 0.79, delay, audio.destination, 0.003);
      tone(2960, 2955, 0.011, 0.45, delay, audio.destination, 0.002);
    }
  }
  return { audio, mix, update, bell };
}

export function citySound(ctx) {
  const buttons = document.querySelectorAll('[data-sound]');
  let engine,
    enabled = false,
    active = false,
    quietTimer;
  function gate(on) {
    if (!engine || active === on) return;
    active = on;
    const { audio, mix } = engine;
    if (active) {
      clearTimeout(quietTimer);
      audio.resume();
    } else pauseWhenQuiet(280);
    mix.gain.setTargetAtTime(active ? 0.36 : 0, audio.currentTime, 0.04);
  }
  function pauseWhenQuiet(ms) {
    clearTimeout(quietTimer);
    quietTimer = setTimeout(() => {
      if (!active) engine.audio.suspend();
    }, ms);
  }
  function unlock() {
    engine ??= voices(ctx);
    if (engine.audio.state !== 'running') engine.audio.resume();
  }
  for (const button of buttons) {
    button.onclick = () => {
      try {
        if (!enabled) unlock();
        enabled = !enabled;
        for (const b of buttons) {
          b.setAttribute('aria-pressed', enabled);
          b.textContent = enabled ? '关声音' : '开声音';
        }
        if (!enabled) gate(false);
        else if (!active) pauseWhenQuiet(400);
      } catch {
        button.textContent = '声音不可用';
      }
    };
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) gate(false);
  });
  return {
    // A deliberate ring is a one-shot gesture, independent of the ambient switch.
    bell() {
      if (!window.AudioContext || document.hidden) return;
      unlock();
      engine.bell();
      if (!active) pauseWhenQuiet(1020);
    },
    update(audible) {
      gate(enabled && audible && !document.hidden);
      if (active) engine.update();
    },
  };
}
