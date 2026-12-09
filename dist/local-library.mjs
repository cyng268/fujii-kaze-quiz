import {normalize} from './engine.mjs';

export function matchLocalFiles(songs, files) {
  const aliases = new Map();
  for (const song of songs) {
    for (const name of [song.id, song.title, ...song.aliases]) {
      aliases.set(normalize(name), song.id);
    }
  }
  const recordings = {};
  for (const file of files) {
    const full = normalize(file.name);
    const base = normalize(file.name.replace(/\s+[（(][^()（）]*[)）]\s*$/u, ''));
    const id = aliases.get(full) || aliases.get(base);
    if (id && !recordings[id]) recordings[id] = file.url;
  }
  return recordings;
}
