const SOUND_ENABLED_KEY = "bank-jump-sound-enabled";

let audioCtx = null;
let soundEnabled = true;

export function initSoundPreference() {
  try {
    const saved = localStorage.getItem(SOUND_ENABLED_KEY);
    if (saved === "0") soundEnabled = false;
    else if (saved === "1") soundEnabled = true;
  } catch {
    /* ignore */
  }
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
  try {
    localStorage.setItem(SOUND_ENABLED_KEY, soundEnabled ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function toggleSoundEnabled() {
  setSoundEnabled(!soundEnabled);
  return soundEnabled;
}

export function initGameAudio() {
  if (audioCtx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    audioCtx = new Ctx();
  } catch {
    audioCtx = null;
  }
}

export async function unlockGameAudio() {
  initGameAudio();
  if (!audioCtx) return;
  if (audioCtx.state === "running") return;
  try {
    if (audioCtx.state === "suspended") await audioCtx.resume();
  } catch {
    /* ignore */
  }
}

/** Préchauffe le même son que le saut (presque inaudible) */
export function warmJumpSound() {
  withAudioRunning(() => playCoinChimeFast(0.025));
}

function withAudioRunning(playFn) {
  if (!soundEnabled) return;
  initGameAudio();
  if (!audioCtx) return;

  const run = () => {
    if (audioCtx.state !== "running") return;
    playFn();
  };

  if (audioCtx.state === "running") {
    run();
    return;
  }

  try {
    const resumed = audioCtx.resume();
    if (audioCtx.state === "running") {
      run();
      return;
    }
    if (resumed?.then) {
      resumed.then(run);
    }
  } catch {
    /* ignore */
  }
}

function playTone({
  frequency,
  duration = 0.08,
  type = "square",
  gain = 0.12,
  frequencyEnd,
  when = 0,
  fastAttack = false,
}) {
  if (!audioCtx || audioCtx.state !== "running") return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t0);
  if (frequencyEnd != null) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, frequencyEnd),
      t0 + duration
    );
  }
  if (fastAttack) {
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  } else {
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain), t0 + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  }
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function playCoinChime(gainScale = 1) {
  playTone({
    frequency: 880,
    duration: 0.06,
    type: "square",
    gain: 0.08 * gainScale,
  });
  playTone({
    frequency: 1175,
    duration: 0.09,
    type: "square",
    gain: 0.09 * gainScale,
    when: 0.05,
  });
}

/** Variante plus réactive pour le saut */
function playCoinChimeFast(gainScale = 1) {
  playTone({
    frequency: 880,
    duration: 0.05,
    type: "square",
    gain: 0.08 * gainScale,
    fastAttack: true,
  });
  playTone({
    frequency: 1175,
    duration: 0.07,
    type: "square",
    gain: 0.09 * gainScale,
    when: 0.035,
    fastAttack: true,
  });
}

/** À appeler depuis le geste de saut (même événement tactile) */
export function playJumpSound() {
  withAudioRunning(() => playCoinChimeFast(0.82));
}

export function playDeathSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 220,
      frequencyEnd: 90,
      duration: 0.22,
      type: "sawtooth",
      gain: 0.1,
    });
    playTone({
      frequency: 165,
      frequencyEnd: 70,
      duration: 0.28,
      type: "square",
      gain: 0.06,
      when: 0.06,
    });
  });
}

export function playPitFallSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 240,
      frequencyEnd: 55,
      duration: 0.32,
      type: "sine",
      gain: 0.11,
      fastAttack: true,
    });
    playTone({
      frequency: 90,
      frequencyEnd: 35,
      duration: 0.38,
      type: "sine",
      gain: 0.07,
      when: 0.06,
      fastAttack: true,
    });
  });
}

function playEchoLayer({ frequency, frequencyEnd, duration, type, gain, when, delaySec, feedback }) {
  if (!audioCtx || audioCtx.state !== "running") return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  const delay = audioCtx.createDelay(1.2);
  const fb = audioCtx.createGain();
  const wet = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t0);
  if (frequencyEnd != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, frequencyEnd), t0 + duration);
  }

  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain), t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  delay.delayTime.value = delaySec;
  fb.gain.value = feedback;
  wet.gain.value = 0.55;

  osc.connect(amp);
  amp.connect(audioCtx.destination);
  amp.connect(delay);
  delay.connect(fb);
  fb.connect(delay);
  delay.connect(wet);
  wet.connect(audioCtx.destination);

  osc.start(t0);
  osc.stop(t0 + duration + delaySec * 3 + 0.05);
}

export function playPortalSound() {
  withAudioRunning(() => {
    playEchoLayer({
      frequency: 520,
      frequencyEnd: 140,
      duration: 0.55,
      type: "sine",
      gain: 0.09,
      when: 0,
      delaySec: 0.19,
      feedback: 0.38,
    });
    playEchoLayer({
      frequency: 780,
      frequencyEnd: 200,
      duration: 0.48,
      type: "triangle",
      gain: 0.06,
      when: 0.05,
      delaySec: 0.24,
      feedback: 0.42,
    });
    playEchoLayer({
      frequency: 960,
      frequencyEnd: 260,
      duration: 0.35,
      type: "sine",
      gain: 0.045,
      when: 0.1,
      delaySec: 0.31,
      feedback: 0.35,
    });
    playTone({
      frequency: 110,
      frequencyEnd: 45,
      duration: 0.7,
      type: "sine",
      gain: 0.05,
      when: 0.02,
    });
  });
}

export function playPickupSound(kind = "points") {
  withAudioRunning(() => {
    if (kind === "shield") {
      playTone({
        frequency: 520,
        frequencyEnd: 680,
        duration: 0.12,
        type: "sine",
        gain: 0.1,
      });
      playTone({
        frequency: 780,
        frequencyEnd: 920,
        duration: 0.14,
        type: "triangle",
        gain: 0.07,
        when: 0.05,
      });
      return;
    }
    if (kind === "slow") {
      playTone({
        frequency: 440,
        frequencyEnd: 320,
        duration: 0.1,
        type: "sine",
        gain: 0.1,
      });
      playTone({
        frequency: 660,
        frequencyEnd: 495,
        duration: 0.12,
        type: "sine",
        gain: 0.07,
        when: 0.04,
      });
      return;
    }
    playCoinChime();
  });
}

/** Clics de roue pendant la rotation (durée alignée sur l’animation). */
export function playBankWheelSpinSound(durationSec = 2.6) {
  withAudioRunning(() => {
    const tickCount = Math.max(8, Math.floor(durationSec * 14));
    for (let i = 0; i < tickCount; i += 1) {
      const progress = i / Math.max(1, tickCount - 1);
      const when = progress * durationSec * 0.98;
      const slow = 1 - progress * 0.55;
      playTone({
        frequency: 140 + slow * 100,
        duration: 0.028,
        type: "triangle",
        gain: 0.035 + slow * 0.025,
        when,
        fastAttack: true,
      });
    }
    playTone({
      frequency: 320,
      frequencyEnd: 180,
      duration: 0.12,
      type: "sine",
      gain: 0.05,
      when: durationSec * 0.15,
      fastAttack: true,
    });
  });
}

export function playBankWheelBonusSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 523,
      duration: 0.1,
      type: "square",
      gain: 0.09,
      fastAttack: true,
    });
    playTone({
      frequency: 659,
      duration: 0.12,
      type: "square",
      gain: 0.1,
      when: 0.09,
      fastAttack: true,
    });
    playTone({
      frequency: 784,
      duration: 0.16,
      type: "square",
      gain: 0.11,
      when: 0.18,
      fastAttack: true,
    });
    playTone({
      frequency: 988,
      duration: 0.2,
      type: "sine",
      gain: 0.08,
      when: 0.28,
      fastAttack: true,
    });
  });
}

export function playBankWheelMalusSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 220,
      frequencyEnd: 95,
      duration: 0.28,
      type: "sawtooth",
      gain: 0.1,
      fastAttack: true,
    });
    playTone({
      frequency: 165,
      frequencyEnd: 70,
      duration: 0.32,
      type: "square",
      gain: 0.08,
      when: 0.1,
      fastAttack: true,
    });
    playTone({
      frequency: 110,
      frequencyEnd: 55,
      duration: 0.24,
      type: "triangle",
      gain: 0.07,
      when: 0.22,
      fastAttack: true,
    });
  });
}

export function playRunCountdownTickSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 420,
      duration: 0.07,
      type: "square",
      gain: 0.075,
      fastAttack: true,
    });
  });
}

export function playRunCountdownGoSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 659,
      duration: 0.11,
      type: "square",
      gain: 0.12,
      fastAttack: true,
    });
    playTone({
      frequency: 880,
      duration: 0.16,
      type: "square",
      gain: 0.14,
      when: 0.07,
      fastAttack: true,
    });
    playTone({
      frequency: 1175,
      duration: 0.24,
      type: "sine",
      gain: 0.11,
      when: 0.12,
      fastAttack: true,
    });
  });
}

/** Son positif court quand le joueur atteint l'objectif du pari. */
export function playBetTargetReachedSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 622,
      duration: 0.09,
      type: "triangle",
      gain: 0.09,
      fastAttack: true,
    });
    playTone({
      frequency: 784,
      duration: 0.12,
      type: "square",
      gain: 0.1,
      when: 0.07,
      fastAttack: true,
    });
    playTone({
      frequency: 988,
      duration: 0.16,
      type: "sine",
      gain: 0.08,
      when: 0.14,
      fastAttack: true,
    });
  });
}

export function playBankWheelResultSound(kind) {
  if (kind === "malus") playBankWheelMalusSound();
  else playBankWheelBonusSound();
}

/** Fanfare courte à la victoire d'une course campagne. */
export function playCampaignVictorySound() {
  withAudioRunning(() => {
    playTone({
      frequency: 523,
      duration: 0.12,
      type: "square",
      gain: 0.1,
      fastAttack: true,
    });
    playTone({
      frequency: 659,
      duration: 0.12,
      type: "square",
      gain: 0.11,
      when: 0.1,
      fastAttack: true,
    });
    playTone({
      frequency: 784,
      duration: 0.14,
      type: "square",
      gain: 0.12,
      when: 0.2,
      fastAttack: true,
    });
    playTone({
      frequency: 988,
      duration: 0.22,
      type: "sine",
      gain: 0.13,
      when: 0.32,
      fastAttack: true,
    });
    playTone({
      frequency: 1175,
      duration: 0.28,
      type: "triangle",
      gain: 0.1,
      when: 0.42,
      fastAttack: true,
    });
    playTone({
      frequency: 1568,
      duration: 0.35,
      type: "sine",
      gain: 0.08,
      when: 0.5,
      fastAttack: true,
    });
  });
}

/** Petits crépitements pour un bouquet de feu d'artifice. */
export function playFireworkBurstSound(variant = 0) {
  withAudioRunning(() => {
    const base = 280 + (variant % 3) * 55;
    const pops = 5 + (variant % 3);
    for (let i = 0; i < pops; i += 1) {
      const when = i * 0.018 + (variant % 5) * 0.004;
      const freq = base + i * 95 + (i % 2) * 40;
      playTone({
        frequency: freq,
        frequencyEnd: freq * 0.55,
        duration: 0.04 + (i % 3) * 0.012,
        type: i % 2 === 0 ? "square" : "triangle",
        gain: 0.045 + (i % 2) * 0.012,
        when,
        fastAttack: true,
      });
    }
    playTone({
      frequency: 120 + variant * 18,
      frequencyEnd: 55,
      duration: 0.12,
      type: "sine",
      gain: 0.035,
      when: 0.03,
      fastAttack: true,
    });
  });
}

export function playShieldBreakSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 320,
      frequencyEnd: 110,
      duration: 0.16,
      type: "sawtooth",
      gain: 0.075,
      fastAttack: true,
    });
    playTone({
      frequency: 180,
      frequencyEnd: 70,
      duration: 0.22,
      type: "square",
      gain: 0.05,
      when: 0.04,
    });
    playTone({
      frequency: 90,
      duration: 0.28,
      type: "triangle",
      gain: 0.04,
      when: 0.08,
    });
  });
}

/** Impact quand le dragon prend un coup (boule renvoyée). */
export function playDragonHitSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 145,
      frequencyEnd: 72,
      duration: 0.1,
      type: "square",
      gain: 0.11,
      fastAttack: true,
    });
    playTone({
      frequency: 88,
      frequencyEnd: 48,
      duration: 0.14,
      type: "sawtooth",
      gain: 0.085,
      when: 0.03,
      fastAttack: true,
    });
    playTone({
      frequency: 240,
      frequencyEnd: 120,
      duration: 0.08,
      type: "triangle",
      gain: 0.06,
      when: 0.05,
      fastAttack: true,
    });
  });
}

/** Cri de douleur quand le dragon est vaincu. */
export function playDragonDefeatScreamSound() {
  withAudioRunning(() => {
    playTone({
      frequency: 420,
      frequencyEnd: 165,
      duration: 0.55,
      type: "sawtooth",
      gain: 0.12,
      fastAttack: true,
    });
    playTone({
      frequency: 310,
      frequencyEnd: 95,
      duration: 0.7,
      type: "square",
      gain: 0.09,
      when: 0.08,
    });
    playTone({
      frequency: 520,
      frequencyEnd: 210,
      duration: 0.45,
      type: "triangle",
      gain: 0.07,
      when: 0.18,
      fastAttack: true,
    });
    playTone({
      frequency: 180,
      frequencyEnd: 55,
      duration: 0.85,
      type: "sine",
      gain: 0.08,
      when: 0.32,
    });
    playTone({
      frequency: 95,
      frequencyEnd: 38,
      duration: 0.9,
      type: "sawtooth",
      gain: 0.05,
      when: 0.5,
    });
  });
}
