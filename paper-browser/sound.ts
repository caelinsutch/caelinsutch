// Live playback and the fixed-step film use the same cue positions.
const clips = ["rustle", "rip", "split", "snap", "crunch", "drop"] as const;
type Clip = (typeof clips)[number];
const files = clips.map(async (name) => {
  const response = await fetch("/audio/" + name + ".mp3");
  if (!response.ok) throw new Error("Missing recording " + name);
  return response.arrayBuffer();
});
export class PaperSound {
  private context?: AudioContext | OfflineAudioContext;
  private output?: GainNode;
  private buffers = new Map<Clip, AudioBuffer>();
  private lastTear = -1;
  private lastBend = -1;
  private lastHit = -1;
  private distance = 0;
  private ready?: Promise<void>;
  private muted = false;
  constructor(
    private film: boolean,
    private clock: () => number,
  ) {}
  private get time() {
    return this.film ? this.clock() : (this.context?.currentTime ?? 0);
  }
  start() {
    if (this.muted) return;
    if (!this.context) {
      const ctx = (this.context = this.film
        ? new OfflineAudioContext(2, 48000 * 11, 48000)
        : new AudioContext());
      const out = (this.output = ctx.createGain());
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.knee.value = 8;
      limiter.ratio.value = 5;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.11;
      out.connect(limiter).connect(ctx.destination);
      this.ready = Promise.all(
        files.map(async (file, i) => {
          try {
            this.buffers.set(clips[i], await ctx.decodeAudioData(await file));
          } catch {
            console.warn("Unable to load paper sound", clips[i]);
          }
        }),
      ).then(() => {});
    }
    if (
      this.context instanceof AudioContext &&
      this.context.state === "suspended"
    )
      void this.context.resume();
    return this.ready;
  }
  toggle() {
    this.muted = !this.muted;
    if (!this.muted) this.start();
    if (this.context && this.output)
      this.output.gain.setTargetAtTime(
        this.muted ? 0 : 1,
        this.context.currentTime,
        0.006,
      );
    return this.muted;
  }
  private play(
    name: Clip,
    offset: number,
    length: number,
    gain: number,
    rate: number,
    x: number,
    attack = 0.005,
    fade = 0.022,
  ) {
    const ctx = this.context,
      buffer = this.buffers.get(name);
    if (!ctx || !buffer || !this.output || this.muted) return;
    const at = this.time,
      duration = Math.min(length, buffer.duration - offset) / rate;
    const voice = ctx.createBufferSource(),
      env = ctx.createGain(),
      pan = ctx.createStereoPanner();
    voice.buffer = buffer;
    voice.playbackRate.value = rate;
    pan.pan.value = Math.max(
      -0.68,
      Math.min(0.68, (x / innerWidth - 0.5) * 1.36),
    );
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(gain, at + attack);
    env.gain.setValueAtTime(gain, at + Math.max(attack, duration - fade));
    env.gain.linearRampToValueAtTime(0, at + duration);
    if (name === "drop") {
      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 1350 + gain * 5600;
      voice.connect(low).connect(env);
    } else voice.connect(env);
    env.connect(pan).connect(this.output);
    voice.start(at, offset, length);
  }
  grip(x: number, ball: number) {
    const pending = this.start();
    this.distance = 0;
    this.lastTear = this.lastBend = -1;
    const pickup = () =>
      this.play(
        ball ? "crunch" : "rustle",
        ball ? 0.105 : 0.266,
        0.14,
        ball ? 1.6 : 0.38,
        0.96,
        x,
      );
    if (this.buffers.has("rustle")) pickup();
    else {
      const at = this.time;
      void pending?.then(() => {
        if (this.time - at < 0.1) pickup();
      });
    }
  }
  bend(x: number, travel: number) {
    this.distance += travel;
    if (this.distance < 31 || this.time - this.lastBend < 0.108) return;
    this.lastBend = this.time;
    this.distance = 0;
    this.play(
      "rustle",
      0.29 + ((0.37 * this.time) % 0.38),
      0.165,
      0.29,
      0.88 + 0.08 * Math.sin(this.time * 21),
      x,
      0.019,
      0.055,
    );
  }
  tear(n: number, broken: number, x: number) {
    const gap = this.time - this.lastTear;
    if (n === 48) {
      this.play("snap", 0.06, 0.226, 1.48, 1.02, x);
      this.play("rustle", 0.59, 0.4, 0.61, 0.92, x, 0.03, 0.06);
    } else if (gap > 0.046) {
      const fast = broken > 1 || gap < 0.085;
      const clip = n % 5 < 3 ? "rip" : "split";
      const offset = (clip === "rip" ? 0.295 : 0.125) + ((n * 37) % 153) / 1000;
      this.play(
        clip,
        offset,
        fast ? 0.115 : 0.074,
        fast ? 1.66 : 1.46,
        0.86 + (0.19 * ((n * 13) % 7)) / 6,
        x,
        0.01,
        0.031,
      );
    } else return;
    this.lastTear = this.time;
  }
  crush(stage: number, x: number) {
    const [offset, length, gain, rate] = [
      [0.076, 0.264, 4.4, 0.99],
      [0.35, 0.263, 5.7, 1.02],
      [0.99, 0.238, 5.2, 1.02],
      [1.407, 0.43, 4.25, 1.09],
    ][stage];
    this.play("crunch", offset, length, gain, rate, x, 0.009, 0.046);
  }
  settle(x: number) {
    this.play("rustle", 0.693, 0.353, 0.67, 0.86, x, 0.015, 0.077);
  }
  hit(speed: number, wall: boolean, x: number) {
    const gap = this.time - this.lastHit;
    if (speed < 95 || gap < 0.083) return;
    this.lastHit = this.time;
    const strength = Math.min(1, Math.pow(speed / 1370, 1.02));
    if (wall) {
      // A soft paper tap. Ease off further on closely spaced rebounds.
      const recovery = Math.min(1, 0.5 + gap * 1.6);
      this.play(
        "drop",
        0.069,
        0.195,
        strength * 0.105 * recovery,
        0.86 + 0.04 * Math.sin(this.time * 16),
        x,
        0.014,
        0.085,
      );
      return;
    }
    this.play(
      "drop",
      0.069,
      0.304,
      strength * 0.205,
      0.88 + 0.086 * Math.sin(this.time * 16),
      x,
    );
    this.play(
      "crunch",
      0.1 + (this.time % 0.82),
      0.133,
      strength * 2.65,
      1.06,
      x,
    );
  }
  async mix() {
    if (!(this.context instanceof OfflineAudioContext))
      throw Error("Offline mixer unavailable");
    await this.ready;
    if (this.buffers.size !== clips.length) throw Error("Audio assets missing");
    const result = await this.context.startRendering();
    const pcm = new Int16Array(result.length * 2);
    for (let c = 0; c < 2; c++) {
      const channel = result.getChannelData(c);
      for (let i = 0; i < channel.length; i++)
        pcm[i * 2 + c] = Math.round(
          Math.max(-1, Math.min(1, channel[i])) * 32767,
        );
    }
    const bytes = new Uint8Array(pcm.buffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 32768)
      binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(binary);
  }
}
