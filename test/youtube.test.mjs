import assert from 'node:assert/strict';
import test from 'node:test';
import {VideoClue} from '../dist/youtube.mjs';

test('a cued video with no duration starts loading media, then plays and replays the random excerpt', async t => {
  const states = {CUED:5, PLAYING:1, PAUSED:2, ENDED:0, BUFFERING:3};
  let player;
  class Player {
    constructor(node, options) {
      this.events = options.events;
      this.duration = 0;
      this.loads = [];
      player = this;
    }
    cueVideoById() { this.events.onStateChange({data:states.CUED}); }
    getDuration() { return this.duration; }
    mute() { this.muted = true; }
    unMute() { this.muted = false; }
    isMuted() { return this.muted; }
    playVideo() { this.started = true; }
    loadVideoById(params) { this.loads.push(params); }
    pauseVideo() { this.paused = true; }
    destroy() {}
  }
  globalThis.window = {YT:{Player,PlayerState:states}};
  globalThis.location = {origin:'http://localhost'};
  globalThis.document = {createElement:() => ({})};
  const updates = [];
  const clue = new VideoClue({replaceChildren() {}},'testVideoId',state => updates.push(state));
  t.after(() => clue.destroy());
  await clue.play(0.1);
  player.events.onReady();
  assert.equal(player.started,true,'start the player to obtain its duration');
  assert.equal(player.muted,true,'keep the intro silent while waiting for metadata');
  player.duration = 220;
  player.events.onStateChange({data:states.PLAYING});
  assert.equal(player.loads.length,1);
  assert.equal(player.muted,false);
  const start = player.loads[0].startSeconds;
  assert(start > 0 && start <= 215);
  player.events.onStateChange({data:states.PLAYING});
  await new Promise(resolve=>setTimeout(resolve,140));
  assert.equal(player.paused,true);
  await clue.play(0.5);
  assert.equal(player.loads[1].startSeconds,start);
  assert(updates.includes('playing'));
});
