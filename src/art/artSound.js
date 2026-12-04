import { useEffect, useMemo } from 'react';

const urls = Object.fromEntries(Object.entries(import.meta.glob(['../assets/touch-art/foley/*.wav', '../assets/typewriter/*.wav'], {
  eager: true, query: '?url', import: 'default',
})).map(([path, url]) => [path.split('/').at(-1).replace('.wav', ''), url]));
const decoded = new WeakMap();

function sample(context, name) {
  if (!urls[name]) return Promise.resolve(null);
  if (!decoded.has(context)) decoded.set(context, new Map());
  const cache = decoded.get(context);
  if (!cache.has(name)) {
    cache.set(name, fetch(urls[name]).then((response) => {
      if (!response.ok) throw new Error('Unable to load foley');
      return response.arrayBuffer();
    }).then((bytes) => context.decodeAudioData(bytes)).catch(() => {
      cache.delete(name);
      return null;
    }));
  }
  return cache.get(name);
}

function createScope(getAudio) {
  const voices = new Map();
  const lastCue = new Map();
  const pending = new Map();
  let alive = true;
  let active = true;
  let serial = 0;

  function stop(key, fade = .18) {
    pending.delete(key);
    const voice = voices.get(key);
    if (!voice) return;
    const now = voice.context.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, Math.max(.004, fade / 5));
    voice.source.stop(now + fade + .02);
    voices.delete(key);
  }

  function stopAll(fade = 0) {
    pending.clear();
    for (const key of voices.keys()) stop(key, fade);
  }

  async function emit(name, { level = .23, rate = 1, loop = false, key, cooldown = 75, replaceFade = .07 } = {}) {
    if (!alive || !active) return;
    const connection = getAudio();
    if (!connection) return;
    const time = performance.now();
    const cooldownKey = key ?? name;
    if (time - (lastCue.get(cooldownKey) ?? -Infinity) < cooldown) return;
    lastCue.set(cooldownKey, time);
    const { context, output } = connection;
    const id = key ?? ++serial;
    stop(id, replaceFade);
    const ticket = ++serial;
    pending.set(id, ticket);
    const buffer = await sample(context, name);
    if (!alive || pending.get(id) !== ticket) return;
    pending.delete(id);
    if (!buffer || getAudio(false) !== connection) return;
    if (voices.size >= 7) {
      const oldest = [...voices].find(([, voice]) => !voice.source.loop);
      if (oldest) stop(oldest[0], .05);
      else return;
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.loop = loop;
    gain.gain.value = loop ? 0 : level;
    if (loop) gain.gain.setTargetAtTime(level, context.currentTime, .14);
    source.connect(gain).connect(output);
    const voice = { source, gain, context };
    voices.set(id, voice);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (voices.get(id) === voice) voices.delete(id);
    };
    source.start();
  }

  return {
    emit, stop, stopAll,
    setActive(next) {
      active = next;
      if (!active) stopAll(.18);
    },
    prime(names) {
      const connection = getAudio(false);
      if (connection) for (const name of names) sample(connection.context, name);
    },
    dispose() {
      alive = false;
      stopAll(.18);
    },
  };
}

export function useArtSound(getAudio, foley, active) {
  const scope = useMemo(() => createScope(getAudio), [getAudio]);
  useEffect(() => {
    scope.prime(foley);
    return () => scope.dispose();
  }, [scope, foley]);
  useEffect(() => scope.setActive(active), [scope, active]);
  return scope;
}
