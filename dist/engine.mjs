export const stages = [0.1, 0.5, 1, 2, 3, 4, 5];
export const points = [110, 100, 90, 75, 60, 45, 30];

export function normalize(value) {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/gu, c => String.fromCharCode(c.charCodeAt(0) - 96))
    .normalize('NFD').replace(/(?<=\p{Script=Latin})\p{Mark}+/gu, '')
    .normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '');
}

export function draw(pool, random = Math.random) {
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, 20);
}

export function pickOffset(buffer, random = Math.random) {
  const rate = buffer.sampleRate;
  const last = Math.floor(buffer.length - 5 * rate);
  if (last < 0) throw Error('5秒以上の音源が必要です。');
  const channels = Array.from({length:buffer.numberOfChannels}, (_, i) => buffer.getChannelData(i));
  const window = Math.round(rate * 0.1);
  function audible(start) {
    return channels.some(channel => {
      let energy = 0;
      let count = 0;
      for (let i = start; i < start + window; i += 8) {
        energy += channel[i] ** 2;
        count++;
      }
      return energy / count >= 0.00004;
    });
  }
  for (let i = 0; i < 48; i++) {
    const start = Math.floor(random() * (last + 1));
    if (audible(start)) return start / rate;
  }
  for (let start = 0; start <= last; start += Math.max(1, Math.floor(window / 2))) {
    if (audible(start)) return start / rate;
  }
  throw Error('はっきり聞こえる区間が見つかりません。');
}

export function playExcerpt(ctx, buffer, offset, duration, onEnded, start = ctx.currentTime + 0.008) {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.connect(gain).connect(ctx.destination);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(1, start + 0.002);
  gain.gain.setValueAtTime(1, start + duration - 0.003);
  gain.gain.linearRampToValueAtTime(0, start + duration);
  source.onended = () => { source.disconnect(); gain.disconnect(); onEnded(); };
  source.start(start, offset, duration);
  return source;
}
