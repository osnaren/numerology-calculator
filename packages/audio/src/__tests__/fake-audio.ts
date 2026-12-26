/**
 * Minimal stand-in for the Web Audio API, just enough to drive the engine in
 * Node. Every `create*` call returns a permissive fake node whose unknown
 * properties behave like AudioParams.
 */

type Bag = Record<PropertyKey, unknown>;

function fakeParam(): Bag {
  const param: Bag = { value: 0 };
  for (const method of [
    'setValueAtTime',
    'linearRampToValueAtTime',
    'exponentialRampToValueAtTime',
    'setTargetAtTime',
    'cancelScheduledValues',
  ]) {
    param[method] = () => param;
  }
  return param;
}

export interface FakeStats {
  started: number;
  created: number;
}

function fakeNode(stats: FakeStats): Bag {
  stats.created += 1;
  return new Proxy<Bag>(
    {},
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (prop === 'then') return undefined;
        if (prop === 'connect' || prop === 'disconnect' || prop === 'stop') return () => undefined;
        if (prop === 'start') return () => void (stats.started += 1);
        const param = fakeParam();
        target[prop] = param;
        return param;
      },
    },
  );
}

function fakeBuffer(channels: number, length: number, sampleRate: number): Bag {
  const data = Array.from({ length: channels }, () => new Float32Array(length));
  return {
    numberOfChannels: channels,
    length,
    sampleRate,
    duration: length / sampleRate,
    getChannelData: (channel: number) => data[channel],
  };
}

export interface FakeContextHandle {
  ctx: AudioContext;
  stats: FakeStats;
  calls: { resume: number; suspend: number; close: number };
}

export function createFakeContext(sampleRate = 8000): FakeContextHandle {
  const stats: FakeStats = { started: 0, created: 0 };
  const calls = { resume: 0, suspend: 0, close: 0 };
  const base: Bag = {
    state: 'suspended',
    currentTime: 0,
    sampleRate,
    destination: fakeNode(stats),
    resume: async () => {
      calls.resume += 1;
      base.state = 'running';
    },
    suspend: async () => {
      calls.suspend += 1;
      base.state = 'suspended';
    },
    close: async () => {
      calls.close += 1;
      base.state = 'closed';
    },
    createBuffer: (channels: number, length: number, rate: number) =>
      fakeBuffer(channels, length, rate),
  };
  const ctx = new Proxy<Bag>(base, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === 'string' && prop.startsWith('create')) return () => fakeNode(stats);
      return undefined;
    },
  });
  return { ctx: ctx as unknown as AudioContext, stats, calls };
}
