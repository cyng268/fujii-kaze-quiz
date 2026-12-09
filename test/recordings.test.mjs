import assert from 'node:assert/strict';
import {readFile, readdir, stat} from 'node:fs/promises';
import test from 'node:test';
import {songs} from '../dist/catalog.mjs';
import {matchLocalFiles} from '../dist/local-library.mjs';

test('the published playlist matches the catalog and the bundled MP3 files', async () => {
  const site = new URL('../dist/', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('recordings.json', site), 'utf8'));
  assert.equal(manifest.source, 'bundled');
  assert(manifest.localFiles.length > 0);
  const matched = matchLocalFiles(songs, manifest.localFiles);
  assert.equal(Object.keys(matched).length, manifest.localFiles.length);
  const expectedFiles = [];
  for (const [id, url] of Object.entries(matched)) {
    assert.equal(url, './audio/'+id+'.mp3');
    const file = await stat(new URL(url, site));
    assert(file.isFile() && file.size > 0);
    expectedFiles.push(id+'.mp3');
  }
  assert.deepEqual((await readdir(new URL('audio/', site))).filter(f => f.endsWith('.mp3')).sort(), expectedFiles.sort());
});
