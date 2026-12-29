/** Tiny synthesised sounds, so the game needs no audio files. */
type Note = [freq: number, at: number, length: number, wave?: OscillatorType];

let ctx: AudioContext | null = null;

const TUNES = {
  pick: [[420, 0, 0.06, "triangle"]],
  good: [[523, 0, 0.2], [659, 0.12, 0.2], [784, 0.24, 0.4]],
  part: [[523, 0, 0.12], [659, 0.1, 0.16]],
  bad: [[200, 0, 0.2]],
  burn: [[90, 0, 0.35, "sawtooth"]],
  bell: [[880, 0, 0.35], [698, 0.3, 0.6], [784, 0.9, 0.4]],
} satisfies Record<string, Note[]>;

export type Tune = keyof typeof TUNES;

/** Must be called from a click: browsers block sound otherwise. */
export function play(tune: Tune) {
  try {
    ctx ??= new AudioContext();
    const ac = ctx;
    for (const [freq, at, length, wave = "sine"] of TUNES[tune] as Note[]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t = ac.currentTime + at;
      osc.type = wave;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + length + 0.02);
    }
  } catch {
    /* no audio on this device */
  }
}
