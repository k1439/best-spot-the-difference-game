// Twin Pictures — game flow: levels, guessing, hints, timer, scoring,
// keyboard play and the win / time-up overlays. Painting lives in scenes.js,
// sound in audio.js.

import { LEVELS, SCENE_W, SCENE_H, paintScene } from './scenes.js';
import {
  setMuted, isMuted, playFound, playWrong, playHint,
  playWin, playTimeUp, playTick, playClick,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  levelName: $('level-name'), remainNum: $('remain-num'), remainBox: $('remain-box'),
  score: $('score'), combo: $('combo'), clock: $('clock'),
  timerFill: $('timer-fill'), progress: $('progress'), message: $('message'),
  tabs: [...document.querySelectorAll('.tab')],
  hintBtn: $('btn-hint'), hintCount: $('hint-count'),
  pauseBtn: $('btn-pause'), restartBtn: $('btn-restart'), muteBtn: $('btn-mute'),
  overlay: $('overlay'), overlayTitle: $('overlay-title'),
  overlayText: $('overlay-text'), overlayStars: $('overlay-stars'),
  nextBtn: $('btn-next'), replayBtn: $('btn-replay'),
  panels: [$('panel-left'), $('panel-right')],
  canvases: [$('canvas-left'), $('canvas-right')],
};
const fxLayers = els.panels.map((p) => p.querySelector('.fx-layer'));

const HINT_COOLDOWN_MS = 8000;
const WRONG_TIME_PENALTY = 5;
const WRONG_SCORE_PENALTY = 25;

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  scoreAtLevelStart: 0,
  combo: 1,
  bestCombo: 1,
  mistakes: 0,
  hintsLeft: 3,
  hintReadyAt: 0,
  secondsLeft: 0,
  playing: false,
  paused: false,
  finishedLevels: new Set(),
  cursor: { x: SCENE_W / 2, y: SCENE_H / 2, active: false },
  lastTickSecond: -1,
};
let timerId = null;
let cursorRing = null;

function level() { return LEVELS[state.level]; }
function remaining() { return level().differences.length - state.found.size; }

function say(text) { els.message.textContent = text; }

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud(popCounter = false) {
  els.levelName.textContent = `Level ${state.level + 1} · ${level().name}`;
  els.remainNum.textContent = String(remaining());
  els.score.textContent = String(state.score);
  els.combo.textContent = `×${state.combo}`;
  els.clock.textContent = formatClock(state.secondsLeft);
  const low = state.secondsLeft <= 20 && state.playing;
  els.clock.classList.toggle('low', low);
  const frac = Math.max(0, state.secondsLeft / level().seconds);
  els.timerFill.style.width = `${frac * 100}%`;
  els.timerFill.classList.toggle('low', low);
  els.hintCount.textContent = String(state.hintsLeft);
  els.hintBtn.disabled = !state.playing || state.paused || state.hintsLeft <= 0
    || performance.now() < state.hintReadyAt;
  els.pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
  els.tabs.forEach((tab, i) => tab.classList.toggle('active', i === state.level));
  els.progress.innerHTML = '';
  level().differences.forEach((diff) => {
    const pip = document.createElement('span');
    pip.className = 'pip' + (state.found.has(diff.id) ? ' found' : '');
    els.progress.appendChild(pip);
  });
  if (popCounter) {
    els.remainBox.classList.remove('pop');
    void els.remainBox.offsetWidth;
    els.remainBox.classList.add('pop');
  }
}

/* ---------------- markers and effects ---------------- */

function placeAt(node, x, y) {
  node.style.left = `${(x / SCENE_W) * 100}%`;
  node.style.top = `${(y / SCENE_H) * 100}%`;
}

function addMarker(diff) {
  for (const layer of fxLayers) {
    const marker = document.createElement('div');
    marker.className = 'marker';
    const size = Math.max(52, diff.r * 1.55);
    marker.style.width = `${(size / SCENE_W) * 100}%`;
    marker.style.aspectRatio = '1';
    placeAt(marker, diff.x, diff.y);
    layer.appendChild(marker);
    burstSparks(layer, diff.x, diff.y);
  }
}

function burstSparks(layer, x, y) {
  const colors = ['#37e08b', '#ffc94d', '#7be0d3', '#ff8fab', '#ffffff'];
  for (let i = 0; i < 14; i++) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    spark.style.background = colors[i % colors.length];
    const angle = (i / 14) * Math.PI * 2;
    const dist = 46 + (i % 4) * 16;
    spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    placeAt(spark, x, y);
    layer.appendChild(spark);
    setTimeout(() => spark.remove(), 760);
  }
}

function floatScore(panelIndex, x, y, text) {
  const node = document.createElement('div');
  node.className = 'float-score';
  node.textContent = text;
  placeAt(node, x, y - 18);
  fxLayers[panelIndex].appendChild(node);
  setTimeout(() => node.remove(), 1050);
}

function showWrong(panelIndex, x, y) {
  const node = document.createElement('div');
  node.className = 'wrong-x';
  node.textContent = '✕';
  placeAt(node, x, y);
  fxLayers[panelIndex].appendChild(node);
  setTimeout(() => node.remove(), 580);
  const panel = els.panels[panelIndex];
  panel.classList.remove('shake');
  void panel.offsetWidth;
  panel.classList.add('shake');
}

/* ---------------- core guessing ---------------- */

function guess(panelIndex, x, y) {
  if (!state.playing || state.paused) return false;
  const hit = level().differences.find((diff) => {
    if (state.found.has(diff.id)) return false;
    const dx = x - diff.x, dy = y - diff.y;
    return dx * dx + dy * dy <= diff.r * diff.r;
  });
  if (hit) {
    state.found.add(hit.id);
    const points = 100 * state.combo;
    state.score += points;
    playFound(state.combo);
    addMarker(hit);
    floatScore(panelIndex, hit.x, hit.y, `+${points}`);
    say(`${hit.label}! ${remaining()} to go.`);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo - 1);
    refreshHud(true);
    if (remaining() === 0) finishLevel(true);
    return true;
  }
  state.mistakes += 1;
  state.combo = 1;
  state.score = Math.max(state.scoreAtLevelStart, state.score - WRONG_SCORE_PENALTY);
  state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_TIME_PENALTY);
  playWrong();
  showWrong(panelIndex, x, y);
  say(`Not there — minus ${WRONG_TIME_PENALTY} seconds. Keep looking!`);
  refreshHud();
  if (state.secondsLeft <= 0) finishLevel(false);
  return false;
}

function useHint(preferredId = null) {
  if (!state.playing || state.paused) return;
  if (state.hintsLeft <= 0) { say('No hints left on this level.'); return; }
  if (performance.now() < state.hintReadyAt) {
    say('Hint is recharging… a few more seconds.');
    return;
  }
  const open = level().differences.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const diff = open.find((d) => d.id === preferredId)
    || open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintReadyAt = performance.now() + HINT_COOLDOWN_MS;
  state.score = Math.max(state.scoreAtLevelStart, state.score - 50);
  playHint();
  for (const layer of fxLayers) {
    const ring = document.createElement('div');
    ring.className = 'hint-ring';
    const size = diff.r * 2.9;
    ring.style.width = `${(size / SCENE_W) * 100}%`;
    ring.style.aspectRatio = '1';
    placeAt(ring, diff.x, diff.y);
    layer.appendChild(ring);
    setTimeout(() => ring.remove(), 2900);
  }
  say('The gold ring is circling one difference…');
  refreshHud();
  setTimeout(refreshHud, HINT_COOLDOWN_MS + 60);
}

/* ---------------- level flow ---------------- */

function startLevel(index, keepScore = true) {
  state.level = Math.min(Math.max(index, 0), LEVELS.length - 1);
  if (!keepScore) state.score = 0;
  state.scoreAtLevelStart = state.score;
  state.found = new Set();
  state.combo = 1;
  state.bestCombo = 1;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.hintReadyAt = 0;
  state.secondsLeft = level().seconds;
  state.playing = true;
  state.paused = false;
  state.lastTickSecond = -1;
  state.cursor = { x: SCENE_W / 2, y: SCENE_H / 2, active: false };
  els.overlay.hidden = true;
  fxLayers.forEach((layer) => { layer.innerHTML = ''; });
  cursorRing = document.createElement('div');
  cursorRing.className = 'cursor-ring';
  fxLayers[1].appendChild(cursorRing);
  paintScene(els.canvases[0], state.level, false);
  paintScene(els.canvases[1], state.level, true);
  say(level().tagline);
  refreshHud();
  startTimer();
}

function startTimer() {
  if (timerId) clearInterval(timerId);
  let last = performance.now();
  timerId = setInterval(() => {
    const now = performance.now();
    const dt = (now - last) / 1000;
    last = now;
    if (!state.playing || state.paused) return;
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      refreshHud();
      finishLevel(false);
      return;
    }
    refreshHud();
  }, 200);
}

function starsForWin() {
  let stars = 1;
  if (state.mistakes <= 3) stars += 1;
  if (state.secondsLeft >= level().seconds * 0.3 && state.mistakes <= 5) stars += 1;
  return stars;
}

function finishLevel(won) {
  if (!state.playing) return;
  state.playing = false;
  if (won) {
    state.finishedLevels.add(state.level);
    const timeBonus = Math.round(state.secondsLeft) * 5;
    state.score += timeBonus;
    playWin();
    const stars = starsForWin();
    const isLast = state.level === LEVELS.length - 1;
    els.overlayTitle.textContent = isLast ? 'You found them all!' : `${level().name} cleared!`;
    els.overlayText.innerHTML =
      `All ${level().differences.length} differences found with ${formatClock(state.secondsLeft)} to spare.<br>` +
      `Time bonus <b>+${timeBonus}</b> · Mistakes ${state.mistakes} · Best combo ×${state.bestCombo}<br>` +
      `<b>Total score: ${state.score}</b>` +
      (isLast ? '<br>Every twin picture solved — sharp eyes!' : '');
    els.overlayStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    els.nextBtn.textContent = isLast ? 'Play from level 1' : 'Next level';
    els.nextBtn.hidden = false;
    say('Level complete!');
  } else {
    playTimeUp();
    els.overlayTitle.textContent = 'Time up!';
    els.overlayText.innerHTML =
      `You found ${state.found.size} of ${level().differences.length} differences in ${level().name}.<br>` +
      `<b>Score so far: ${state.score}</b> — the twin keeps its secrets… this time.`;
    els.overlayStars.textContent = '';
    els.nextBtn.hidden = true;
    say('Time up — try the level again.');
  }
  els.overlay.hidden = false;
  refreshHud();
}

function togglePause(force) {
  if (!state.playing) return;
  state.paused = force !== undefined ? force : !state.paused;
  if (state.paused) {
    els.overlayTitle.textContent = 'Paused';
    els.overlayText.innerHTML = `${remaining()} differences still hiding in ${level().name}.<br>Press <b>Space</b> or Resume when ready.`;
    els.overlayStars.textContent = '';
    els.nextBtn.hidden = true;
    els.overlay.hidden = false;
  } else {
    els.overlay.hidden = true;
  }
  refreshHud();
}

/* ---------------- input ---------------- */

function panelPoint(panel, event) {
  const rect = panel.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

els.panels.forEach((panel, index) => {
  panel.addEventListener('pointerdown', (event) => {
    const point = panelPoint(panel, event);
    guess(index, point.x, point.y);
  });
});

function moveCursor(dx, dy) {
  state.cursor.active = true;
  state.cursor.x = Math.min(SCENE_W - 8, Math.max(8, state.cursor.x + dx));
  state.cursor.y = Math.min(SCENE_H - 8, Math.max(8, state.cursor.y + dy));
  if (cursorRing) {
    cursorRing.classList.add('on');
    placeAt(cursorRing, state.cursor.x, state.cursor.y);
  }
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ') {
    event.preventDefault();
    if (state.playing) togglePause();
  } else if (key === 'h') useHint();
  else if (key === 'r') { state.score = state.scoreAtLevelStart; startLevel(state.level); }
  else if (key === 'm') toggleMute();
  else if (['1', '2', '3'].includes(key)) startLevel(Number(key) - 1);
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 16;
    if (key === 'arrowleft') moveCursor(-step, 0);
    if (key === 'arrowright') moveCursor(step, 0);
    if (key === 'arrowup') moveCursor(0, -step);
    if (key === 'arrowdown') moveCursor(0, step);
  } else if (key === 'enter' && state.cursor.active) {
    guess(1, state.cursor.x, state.cursor.y);
  }
});

function toggleMute() {
  setMuted(!isMuted());
  els.muteBtn.textContent = isMuted() ? 'Sound off' : 'Sound on';
  els.muteBtn.setAttribute('aria-pressed', String(isMuted()));
  if (!isMuted()) playClick();
}

els.tabs.forEach((tab) => tab.addEventListener('click', () => {
  playClick();
  startLevel(Number(tab.dataset.level));
}));
els.hintBtn.addEventListener('click', useHint);
els.pauseBtn.addEventListener('click', () => togglePause());
els.restartBtn.addEventListener('click', () => {
  playClick();
  state.score = state.scoreAtLevelStart;
  startLevel(state.level);
});
els.muteBtn.addEventListener('click', toggleMute);
els.replayBtn.addEventListener('click', () => {
  playClick();
  if (state.paused) { togglePause(false); return; }
  state.score = state.scoreAtLevelStart;
  startLevel(state.level);
});
els.nextBtn.addEventListener('click', () => {
  playClick();
  if (state.level >= LEVELS.length - 1) startLevel(0, false);
  else startLevel(state.level + 1);
});

/* ---------------- boot (URL presets help screenshots & testing) ---------------- */

function bootFromUrl() {
  const params = new URLSearchParams(location.search);
  const startAt = Math.min(Math.max((Number(params.get('level')) || 1) - 1, 0), LEVELS.length - 1);
  startLevel(startAt, false);
  const preFound = Math.min(Number(params.get('found')) || 0, level().differences.length - 1);
  for (let i = 0; i < preFound; i++) {
    const diff = level().differences[i];
    state.found.add(diff.id);
    state.score += 100 * (i + 1);
    addMarker(diff);
  }
  if (preFound > 0) {
    state.combo = preFound + 1;
    state.bestCombo = preFound;
    say(`${remaining()} differences still hiding — keep hunting!`);
  }
  if (params.has('time')) {
    state.secondsLeft = Math.max(1, Number(params.get('time')) || state.secondsLeft);
  }
  if (params.has('hint')) {
    state.hintReadyAt = 0;
    useHint(params.get('hint'));
  }
  if (params.get('state') === 'win') {
    level().differences.forEach((diff) => {
      if (!state.found.has(diff.id)) { state.found.add(diff.id); addMarker(diff); }
    });
    finishLevel(true);
  }
  if (params.get('cursor') === '1') moveCursor(60, -40);
  refreshHud();
}

bootFromUrl();

// Small handle for automated checks of the real game logic.
window.__twinPictures = { state, guess, useHint, startLevel, remaining };
