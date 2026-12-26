/**
 * Generated hall reverb. No impulse-response files: we synthesise a stereo
 * decaying-noise tail and darken it progressively, so the tail loses its highs
 * the way stone halls and temple mandapams do.
 */

export interface ReverbOptions {
  /** Tail length in seconds (time to fall ~60 dB). */
  seconds?: number;
  /** Silence before the tail starts, in seconds. */
  preDelay?: number;
}

/** Build the impulse response buffer. Pure function of the context's sample rate. */
export function createImpulseResponse(
  ctx: BaseAudioContext,
  { seconds = 4.6, preDelay = 0.022 }: ReverbOptions = {},
): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(rate * (seconds + preDelay)));
  const buffer = ctx.createBuffer(2, length, rate);
  const start = Math.floor(rate * preDelay);
  const tail = Math.max(1, length - start);
  // −60 dB (×0.001) at the end of the tail.
  const decayRate = Math.log(1000) / seconds;
  // Short fade-in so the early reflections bloom rather than click.
  const bloom = Math.floor(rate * 0.012);

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let lowpassed = 0;
    for (let i = start; i < length; i++) {
      const n = i - start;
      const t = n / rate;
      const progress = n / tail;
      // One-pole lowpass whose cutoff falls over the tail: bright → dark.
      const coefficient = 0.55 * (1 - progress) ** 2 + 0.04;
      lowpassed += coefficient * (Math.random() * 2 - 1 - lowpassed);
      const envelope = Math.exp(-decayRate * t) * Math.min(1, n / Math.max(1, bloom));
      data[i] = lowpassed * envelope;
    }
  }
  return buffer;
}

export interface ReverbUnit {
  /** Send bus: connect anything here to add space. */
  input: GainNode;
  /** Wet return; connect to the master. */
  output: GainNode;
  nodes: AudioNode[];
}

/** Convolver plus EQ that keeps the wet signal out of the mud and away from fizz. */
export function createReverb(ctx: BaseAudioContext, options?: ReverbOptions): ReverbUnit {
  const input = ctx.createGain();
  const convolver = ctx.createConvolver();
  convolver.normalize = true;
  convolver.buffer = createImpulseResponse(ctx, options);

  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 180;
  highpass.Q.value = 0.5;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 5200;
  lowpass.Q.value = 0.4;

  const output = ctx.createGain();
  output.gain.value = 0.75;

  input.connect(convolver);
  convolver.connect(highpass);
  highpass.connect(lowpass);
  lowpass.connect(output);

  return { input, output, nodes: [input, convolver, highpass, lowpass, output] };
}
