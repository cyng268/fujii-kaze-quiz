import {songs} from './catalog.mjs';
import {videos} from './videos.mjs';
import {draw, normalize, pickOffset, playExcerpt, points, stages} from './engine.mjs';
import {matchLocalFiles} from './local-library.mjs';
import {VideoClue} from './youtube.mjs';

const $ = id => document.getElementById(id);
const deck = document.querySelector('.deck');
const practice = [
  {id:'twinkle',title:'きらきら星',aliases:['きらきらぼし','Twinkle Twinkle Little Star'],release:'練習用ピアノ音源'},
  {id:'ode',title:'歓喜の歌',aliases:['かんきのうた','よろこびのうた','喜びの歌','Ode to Joy','第九'],release:'練習用ピアノ音源'},
  {id:'frere',title:'かねがなる',aliases:['鐘が鳴る','フレールジャック','Frère Jacques','Are you sleeping'],release:'練習用ピアノ音源'}
].map(s => ({...s,audio:'./practice/'+s.id+'.mp3'}));

let pool, rounds, round, position, score, streak, correct, stage, solved, heard, playing;
let audioContext, source, video, pendingBuffer, offset, playbackToken = 0, generation = 0;
let restPosition = null, restStartedAt = null;
let unavailable = new Set();
let matches = [], activeMatch = -1, composing = false, isPractice = false;
let recordings = {};
let manifestIssue = false;
try {
  const response = await fetch('./recordings.json');
  if (!response.ok) throw Error();
  recordings = await response.json();
} catch { manifestIssue = true; }
const bundled = recordings.source === 'bundled';
const localMode = Array.isArray(recordings.localFiles);
if (localMode) recordings = matchLocalFiles(songs, recordings.localFiles);
const catalog = songs.map(song => ({...song,audio:recordings[song.id],video:localMode ? null : videos[song.id]}));
const available = catalog.filter(song => song.audio || song.video);
const index = new Map([...catalog,...practice].map(song => [song.id,
  [song.title,...song.aliases].map(normalize).filter(Boolean)]));
$('count').textContent = localMode ? available.length+' / '+catalog.length : catalog.length;
$('steps').replaceChildren(...stages.map((seconds, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = seconds+'秒';
  button.setAttribute('aria-label', seconds+'秒のヒントを再生');
  button.onclick = () => {
    if (!solved) return;
    stage = i;
    render();
    return play();
  };
  return button;
}));

function setMessage(text) { $('feedback').textContent = text; }
function setPlayer(text, active = false) {
  playing = active;
  deck.classList.toggle('playing',active);
  $('player-state').textContent = text;
}
function stopAudio() {
  playbackToken++;
  if (restStartedAt !== null) {
    restPosition += Math.max(0, audioContext.currentTime - restStartedAt);
    restStartedAt = null;
    $('rest').textContent = '続きを再生';
  }
  if (source) { source.stop(); source = null; }
  video?.stop();
  setPlayer('再生待機中');
}
function leaveRound() {
  generation++;
  stopAudio();
  video?.destroy();
  video = null;
  pendingBuffer = null;
  restPosition = null;
  $('rest').hidden = true;
  $('rest').textContent = 'ここから最後まで聴く';
  $('video-frame').hidden = true;
  deck.classList.remove('video-open');
}
function startGame(usePractice) {
  isPractice = usePractice;
  pool = isPractice ? practice : available;
  unavailable = new Set();
  rounds = draw(pool);
  position = 0; score = 0; streak = 0; correct = 0;
  $('end').hidden = true; $('game').hidden = false;
  newRound();
}
function newRound() {
  leaveRound();
  round = rounds[position];
  stage = 0; solved = false; heard = false; offset = null;
  $('release').hidden = true; $('skip').hidden = true; $('watch').hidden = true;
  $('guess').hidden = false; $('search').value = ''; closeMatches();
  $('round-title').textContent = '何の曲でしょう？';
  $('disc-symbol').textContent = '?';
  $('mode').textContent = isPractice ? 'お試しプレイ · クラシック3曲' :
    (round.audio ? (localMode && !bundled ? '藤井風 · ローカルMP3' : '藤井風 楽曲チャレンジ') : '藤井風 楽曲チャレンジ · YouTube');
  $('play').disabled = false; $('hint').disabled = false;
  if (localMode && !available.length) {
    setMessage('ローカルMP3が見つかりません。Macで「Play Fujii Kaze Quiz.command」を開くと音楽フォルダを読み込みます。');
  } else setMessage(manifestIssue && position === 0 ? '音源設定を読み込めませんでした。利用可能な曲で遊べます。' : '');
  render();
}
function render() {
  $('score').textContent = score;
  $('streak').textContent = streak;
  $('round').textContent = (position+1)+' / '+rounds.length;
  $('seconds').textContent = stages[stage];
  [...$('steps').children].forEach((el,i) => {
    el.disabled = !solved;
    el.classList.toggle('active', solved ? i === stage : i <= stage);
    if (i===stage) el.setAttribute('aria-current','step'); else el.removeAttribute('aria-current');
  });
  $('play-label').textContent = heard ? 'もう一度聴く' : stages[stage]+'秒だけ聴く';
  $('hint').textContent = solved ? (position+1===rounds.length?'結果を見る':'次の曲へ') :
    (stage+1===stages.length?'答えを見る':'もう少し聴く　'+stages[stage+1]+'秒');
}
async function getBuffer() {
  if (!pendingBuffer) {
    const url = round.audio;
    const load = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw Error('音源を読み込めませんでした。');
      return audioContext.decodeAudioData(await response.arrayBuffer());
    })();
    pendingBuffer = load;
    load.catch(() => { if (pendingBuffer === load) pendingBuffer = null; });
  }
  return pendingBuffer;
}
function videoFailure(code) {
  if (code === 101 || code === 150) return 'この動画は、このページでの埋め込み再生が制限されています。';
  if (code === 153) return 'YouTube が再生元を確認できませんでした。';
  if (code === 100) return 'この動画は現在公開されていません。';
  if (code === 'timeout') return 'YouTube からの応答がありません。';
  return 'YouTube の動画を再生できませんでした。';
}
function videoStatus(state, id, code) {
  if (generation !== id) return;
  if (state === 'playing') { setPlayer('再生中',true); heard = true; $('skip').hidden = true; $('watch').hidden = true; setMessage(''); }
  if (state === 'loading') setPlayer('動画を読み込み中');
  if (state === 'idle') setPlayer('再生待機中');
  if (state === 'tap') { setPlayer('プレーヤーをタップ'); setMessage('動画内の再生ボタンをタップしてください。'); }
  if (state === 'error') {
    if (round.video) {
      const url = new URL('https://www.youtube.com/watch');
      url.searchParams.set('v', round.video);
      if (video?.offset != null) url.searchParams.set('t', Math.floor(video.offset)+'s');
      $('watch').href = url.href;
      $('watch').hidden = false;
    }
    video?.destroy(); video = null;
    setPlayer('再生できません');
    setMessage(videoFailure(code) + (typeof code === 'number' ? '（YouTube '+code+'）' : '') + ' 再試行またはスキップできます。');
    $('skip').hidden = solved;
  }
  render();
}
async function play() {
  stopAudio();
  const token = playbackToken;
  const id = generation;
  setMessage('');
  try {
    if (!round.audio) {
      $('video-frame').hidden = false; deck.classList.add('video-open');
      setPlayer('動画を読み込み中');
      video ??= new VideoClue($('video-frame'),round.video,(state,code) => videoStatus(state,id,code));
      await video.play(stages[stage]);
      return;
    }
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const resume = audioContext.resume();
    setPlayer('音源を読み込み中');
    const [,buffer] = await Promise.all([resume,getBuffer()]);
    if (token !== playbackToken) return;
    offset ??= pickOffset(buffer);
    source = playExcerpt(audioContext,buffer,offset,stages[stage],() => {
      if (token === playbackToken) { source = null; setPlayer('再生待機中'); }
    });
    heard = true; setPlayer('再生中',true); render();
  } catch (e) {
    if (token !== playbackToken) return;
    if (!round.audio) videoStatus('error', id);
    setPlayer('再生できません');
    setMessage((e.message || '読み込みに失敗しました。')+' もう一度お試しください。');
    $('skip').hidden = solved;
  }
}
async function playRest() {
  const wasPlayingRest = restStartedAt !== null;
  stopAudio();
  if (wasPlayingRest) return;
  const token = playbackToken;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const [, buffer] = await Promise.all([audioContext.resume(), getBuffer()]);
    if (token !== playbackToken) return;
    restPosition ??= offset ?? 0;
    if (buffer.duration - restPosition < 0.01) restPosition = offset ?? 0;
    restStartedAt = audioContext.currentTime;
    source = playExcerpt(audioContext, buffer, restPosition, buffer.duration - restPosition, () => {
      if (token !== playbackToken) return;
      source = null;
      restPosition = restStartedAt = null;
      $('rest').textContent = 'ここからもう一度聴く';
      setPlayer('再生終了');
    }, restStartedAt);
    $('rest').textContent = '一時停止';
    setPlayer('再生中', true);
  } catch (error) {
    if (token !== playbackToken) return;
    restStartedAt = null;
    setPlayer('再生できません');
    setMessage(error.message || '音源を読み込めませんでした。');
  }
}

function reveal(won) {
  if (solved) return;
  solved = true; stopAudio(); closeMatches();
  if (won) { score += points[stage]; streak++; correct++; } else streak = 0;
  $('rest').hidden = !round.audio;
  if (!round.audio && round.video) {
    const url = new URL('https://www.youtube.com/watch');
    url.searchParams.set('v', round.video);
    if (video?.offset != null) url.searchParams.set('t', Math.floor(video.offset)+'s');
    $('watch').href = url.href;
    $('watch').hidden = false;
  }
  $('disc-symbol').textContent = '♪';
  $('round-title').textContent = round.title;
  $('release').textContent = round.release; $('release').hidden = false;
  $('guess').hidden = true; $('skip').hidden = true;
  setMessage(won?'正解！　+'+points[stage]+' 点':'この曲でした。'); render();
}
function next() {
  if (++position < rounds.length) { newRound(); return; }
  leaveRound(); $('game').hidden = true; $('end').hidden = false;
  $('summary').textContent = rounds.length+'問中 '+correct+'問正解　／　'+score+' 点';
}
$('play').onclick = play;
$('rest').onclick = playRest;
$('hint').onclick = () => {
  if (solved) return next();
  if (stage+1===stages.length) return reveal(false);
  stage++; heard = false; render(); play();
};
$('skip').onclick = () => {
  if (solved) return;
  unavailable.add(round.id);
  const scheduled = new Set(rounds.map(song => song.id));
  const [replacement] = draw(pool.filter(song => !scheduled.has(song.id) && !unavailable.has(song.id)));
  if (replacement) rounds[position] = replacement;
  else rounds.splice(position,1);
  if (position < rounds.length) {
    newRound();
    setMessage('再生できなかった曲をスキップしました。');
  } else {
    position--;
    next();
  }
};
$('again').onclick = () => startGame(isPractice);

function closeMatches() {
  matches = []; activeMatch = -1; $('matches').hidden = true;
  $('search').setAttribute('aria-expanded','false'); $('search').removeAttribute('aria-activedescendant');
}
function choose(song) {
  if (!song || solved) return;
  closeMatches();
  if (song.id === round.id) { reveal(true); return; }
  $('search').value = ''; setMessage('惜しい！ 別の曲名を試すか、もう少し聴いてみましょう。');
  $('search').focus();
}
function showMatches() {
  if (composing || solved) return;
  const q = normalize($('search').value);
  const candidates = isPractice ? practice : catalog;
  matches = candidates.filter(s => !q || index.get(s.id).some(a => a.includes(q)))
    .sort((a,b) => Number(index.get(b.id).includes(q))-Number(index.get(a.id).includes(q))).slice(0,8);
  activeMatch = -1;
  $('search').removeAttribute('aria-activedescendant');
  const entries = matches.map((s,i) => {
    const li = document.createElement('li'); li.id = 'match-'+i; li.textContent = s.title;
    li.setAttribute('role','option'); li.setAttribute('aria-selected','false');
    li.onpointerdown = e => e.preventDefault(); li.onclick = () => choose(s); return li;
  });
  if (!entries.length) {
    const empty = document.createElement('li'); empty.textContent = '候補がありません'; entries.push(empty);
  }
  $('matches').replaceChildren(...entries);
  $('matches').hidden = false; $('search').setAttribute('aria-expanded','true');
}
const search = $('search');
search.onfocus = showMatches; search.oninput = showMatches; search.onblur = closeMatches;
search.oncompositionstart = () => { composing = true; closeMatches(); };
search.oncompositionend = () => { composing = false; showMatches(); };
search.onkeydown = e => {
  if (composing || e.isComposing || e.keyCode===229) return;
  if (e.key==='Escape') { closeMatches(); return; }
  if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
  e.preventDefault(); if ($('matches').hidden) showMatches();
  if (!matches.length) return;
  activeMatch = (activeMatch + (e.key==='ArrowDown'?1:-1) + matches.length) % matches.length;
  [...$('matches').children].forEach((el,i) => el.setAttribute('aria-selected',String(i===activeMatch)));
  search.setAttribute('aria-activedescendant','match-'+activeMatch);
  $('match-'+activeMatch).scrollIntoView({block:'nearest'});
};
$('guess').onsubmit = e => {
  e.preventDefault(); if (composing) return;
  const q = normalize(search.value);
  if (!q && activeMatch < 0) return;
  const exact = (isPractice ? practice : catalog).find(s => index.get(s.id).includes(q));
  choose(matches[activeMatch] || exact || (matches.length===1 ? matches[0] : null));
};

function paragraph(text) {
  const p = document.createElement('p'); p.className = 'dialog-copy'; p.textContent = text; return p;
}
function modal(title, elements) {
  stopAudio(); $('modal-title').textContent = title; $('modal-body').replaceChildren(...elements);
  $('modal').showModal();
}
$('close').onclick = () => $('modal').close();
$('help').onclick = () => {
  const action = document.createElement('button'); action.className = 'secondary dialog-action';
  action.textContent = isPractice && available.length ? '藤井風の曲で遊ぶ' : '練習音源で試す（3問）';
  action.onclick = () => { $('modal').close(); startGame(isPractice ? !available.length : true); };
  modal('遊び方',[
    paragraph('再生を押して、曲の途中を0.1秒だけ聴きます。曲名を入力して候補から選んでください。'),
    paragraph('同じ区間を何度でも聴けます。「もう少し聴く」で最長5秒まで延長できます。短いヒントで正解するほど高得点です。'),
    paragraph(bundled ? '収録されている曲からランダムに出題します。「収録曲」で曲目を確認できます。' : localMode ? '音楽フォルダ内のMP3から出題します。「収録曲」で手元にある曲と不足している曲を確認できます。' : 'YouTube では公式プレーヤーで再生します。再生時間や開始位置には誤差があり、曲名が表示されることがあります。練習音源は0.1秒単位で正確に再生します。'),
    action
  ]);
};
$('library').onclick = () => {
  const list = document.createElement('ul'); list.className = 'library-list';
  catalog.forEach(s => {
    const li = document.createElement('li'); li.append(s.title);
    const meta = document.createElement('small'); meta.textContent = s.release+' · '+(s.audio?'音源あり':s.video?'YouTube':localMode?'MP3なし':'音源準備中'); li.append(meta); list.append(li);
  });
  modal('収録曲', [paragraph('全'+catalog.length+'曲 ／ 出題対象 '+available.length+'曲'+(localMode?' ／ MP3なし '+(catalog.length-available.length)+'曲':'')),list]);
};
document.addEventListener('visibilitychange',() => { if (document.hidden) stopAudio(); });
startGame(!available.length);
