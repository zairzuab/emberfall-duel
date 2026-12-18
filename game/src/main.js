// EMBERFALL DUEL — input, animation, sound and staged screenshot states.
// Click a glowing hand card to play it; click a READY creature then a red-
// outlined target to attack; Space or the button ends your turn and the
// Ashen Rival answers one readable step at a time.

import { cardByName } from './cards.js';
import {
  aiNextAttack, aiNextPlay, attackTargets, canPlay, createDuel,
  playCard, resolveAttack, startTurn,
} from './duel.js';
import {
  AGAIN_BUTTON, END_TURN, H, HERO_POS, PLAY_BUTTON, W,
  boardRect, drawDuel, drawEnd, drawTitle, handRect,
} from './render.js';

const canvas = document.getElementById('table');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'title',
  duel: createDuel(20261218),
  time: 0,
  hoverHand: -1,
  hoverButton: false,
  selected: null,
  targets: [],
  banner: null,
  bannerUntil: 0,
  busy: false,
  lunge: null,
  particles: [],
  floaters: [],
  stats: { played: 0, kindled: 0, damage: 0 },
};

const showcase = ['Ember Fox', 'Moonlit Leviathan', 'Thunder Roc', 'Elder Treant'].map(cardByName);
showcase[0].kindled = true;

// ---------- sound: tiny WebAudio chimes, created on first click ----------
let audio = null;
function chime(freq, dur = 0.14, type = 'sine', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* silence is fine */ }
}

// ---------- effects ----------
function burst(x, y, color, n = 22) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 0.6 + Math.random() * 2.6;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.1,
      r: 1.6 + Math.random() * 3.2, life: 1, color,
    });
  }
}

function floater(text, x, y, color = '#ffd166', size = 34) {
  state.floaters.push({ text, x, y, color, size, life: 1.4 });
}

function say(text, ms = 1900) {
  state.banner = text;
  state.bannerUntil = performance.now() + ms;
}

function cardCenter(who, card) {
  const board = state.duel[who].board;
  const i = board.indexOf(card);
  if (i < 0) return { x: W / 2, y: H / 2 };
  const r = boardRect(who, i, board.length);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function showEvents(events, who) {
  for (const ev of events) {
    if (ev.kind === 'burn' || ev.kind === 'hit-hero' || ev.kind === 'strike') {
      if (ev.target === 'you' || ev.target === 'foe') {
        const p = HERO_POS[ev.target];
        floater(`-${ev.amount}`, p.x + 40, p.y - 56, '#ff6b5e', 40);
        burst(p.x, p.y, '#ff8a3c', 26);
        if (who === 'you') state.stats.damage += ev.amount;
      } else {
        const p = cardCenter(who === 'you' ? 'foe' : 'you', ev.target);
        floater(`-${ev.amount}`, p.x, p.y - 60, '#ff6b5e', 34);
        burst(p.x, p.y, '#b79cff', 18);
      }
      chime(160, 0.18, 'sawtooth', 0.035);
    } else if (ev.kind === 'hit-card') {
      const owner = state.duel.you.board.includes(ev.target) ? 'you' : 'foe';
      const p = cardCenter(owner, ev.target);
      floater(`-${ev.amount}`, p.x, p.y - 62, '#ffb3a0', 32);
      burst(p.x, p.y, '#ffd166', 14);
    } else if (ev.kind === 'mend') {
      const p = HERO_POS[ev.target];
      floater(`+${ev.amount}`, p.x + 40, p.y - 56, '#93e07a', 36);
      burst(p.x, p.y, '#93c75f', 18);
      chime(660, 0.2);
    } else if (ev.kind === 'draw') {
      const p = HERO_POS[ev.target];
      floater('+1 card', p.x + 30, p.y - 56, '#9fdcf2', 26);
    } else if (ev.kind === 'summon') {
      const p = cardCenter(who, ev.card);
      burst(p.x, p.y + 50, ev.kindled ? '#ffd166' : '#ffb45e', ev.kindled ? 30 : 16);
      if (ev.kindled) floater('KINDLED +1/+1', p.x, p.y - 78, '#ffd166', 26);
      chime(ev.kindled ? 880 : 520, 0.16);
    }
  }
}

function checkEnd() {
  if (!state.duel.over) return false;
  state.screen = 'end';
  state.selected = null;
  state.targets = [];
  const win = state.duel.over === 'win';
  say(win ? 'Victory!' : 'Defeat…', 3000);
  for (let i = 0; i < 5; i++) {
    burst(240 + i * 200, 240 + (i % 2) * 90, win ? '#ffd166' : '#8fa3ff', 30);
  }
  chime(win ? 784 : 196, 0.5, 'triangle', 0.07);
  if (win) setTimeout(() => chime(1046, 0.5, 'triangle', 0.06), 220);
  return true;
}

// ---------- player actions ----------
function playFromHand(index) {
  const duel = state.duel;
  const card = duel.you.hand[index];
  if (!card || state.busy || !canPlay(duel, 'you', card)) {
    if (card && card.cost > duel.you.mana) say(`Not enough mana for ${card.name} (cost ${card.cost})`);
    return;
  }
  const kindled = duel.you.lastElement === card.element;
  const events = playCard(duel, 'you', card);
  state.stats.played += 1;
  if (kindled) state.stats.kindled += 1;
  say(kindled ? `${card.name} — Kindled!` : `You play ${card.name}`);
  showEvents(events, 'you');
  state.selected = null;
  state.targets = [];
  checkEnd();
}

function attackWith(attacker, target) {
  state.lunge = { card: attacker, k: 1 };
  setTimeout(() => { state.lunge = null; }, 320);
  const events = resolveAttack(state.duel, 'you', attacker, target);
  say(target === 'hero'
    ? `${attacker.name} strikes the Ashen Rival!`
    : `${attacker.name} attacks ${target.name}!`);
  showEvents(events, 'you');
  state.selected = null;
  state.targets = [];
  chime(220, 0.16, 'square', 0.03);
  checkEnd();
}

function endTurn() {
  const duel = state.duel;
  if (state.busy || duel.over || duel.active !== 'you') return;
  state.selected = null;
  state.targets = [];
  state.busy = true;
  startTurn(duel, 'foe');
  say('Ashen Rival’s turn');
  let delay = 750;
  const step = () => {
    if (duel.over) { state.busy = false; checkEnd(); return; }
    const play = aiNextPlay(duel);
    if (play) {
      say(play.card.kindled
        ? `Rival plays ${play.card.name} — Kindled!`
        : `Rival plays ${play.card.name}`);
      showEvents(play.events, 'foe');
      setTimeout(step, delay);
      return;
    }
    const attack = aiNextAttack(duel);
    if (attack) {
      state.lunge = { card: attack.attacker, k: 1 };
      setTimeout(() => { state.lunge = null; }, 320);
      say(attack.target === 'hero'
        ? `${attack.attacker.name} strikes you!`
        : `${attack.attacker.name} attacks ${attack.target.name}!`);
      showEvents(attack.events, 'foe');
      setTimeout(step, delay);
      return;
    }
    state.busy = false;
    if (!checkEnd()) {
      startTurn(duel, 'you');
      say(`Your turn — mana ${duel.you.mana}. Kindle a chain!`);
      chime(587, 0.15);
    }
  };
  setTimeout(step, delay);
}

function newDuel() {
  state.duel = createDuel((Math.random() * 1e9) | 0);
  state.screen = 'duel';
  state.selected = null;
  state.targets = [];
  state.busy = false;
  state.stats = { played: 0, kindled: 0, damage: 0 };
  say('Your turn — play a glowing card, then end turn.');
}

// ---------- input ----------
function pos(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener('mousemove', (ev) => {
  const p = pos(ev);
  state.hoverHand = -1;
  if (state.screen === 'duel') {
    const hand = state.duel.you.hand;
    for (let i = hand.length - 1; i >= 0; i--) {
      if (inside(p, handRect(i, hand.length, false))) { state.hoverHand = i; break; }
    }
    state.hoverButton = inside(p, END_TURN);
  } else if (state.screen === 'title') state.hoverButton = inside(p, PLAY_BUTTON);
  else state.hoverButton = inside(p, AGAIN_BUTTON);
});

canvas.addEventListener('click', (ev) => {
  const p = pos(ev);
  chime(440, 0.05, 'sine', 0.015);
  if (state.screen === 'title') {
    if (inside(p, PLAY_BUTTON)) newDuel();
    return;
  }
  if (state.screen === 'end') {
    if (inside(p, AGAIN_BUTTON)) newDuel();
    return;
  }
  const duel = state.duel;
  if (state.busy || duel.over) return;
  if (inside(p, END_TURN)) { endTurn(); return; }
  // attack target?
  if (state.selected) {
    const foeBoard = duel.foe.board;
    for (let i = 0; i < foeBoard.length; i++) {
      if (inside(p, boardRect('foe', i, foeBoard.length)) && state.targets.includes(foeBoard[i])) {
        attackWith(state.selected, foeBoard[i]);
        return;
      }
    }
    const hp = HERO_POS.foe;
    if (Math.hypot(p.x - hp.x, p.y - hp.y) < 72 && state.targets.includes('hero')) {
      attackWith(state.selected, 'hero');
      return;
    }
  }
  // select own ready creature?
  const myBoard = duel.you.board;
  for (let i = 0; i < myBoard.length; i++) {
    if (inside(p, boardRect('you', i, myBoard.length))) {
      const card = myBoard[i];
      if (card.ready && card.attack > 0) {
        state.selected = state.selected === card ? null : card;
        state.targets = state.selected ? attackTargets(duel, 'you') : [];
        if (state.selected) {
          say(duel.foe.board.some((c) => c.keyword === 'guard')
            ? `${card.name} ready — a Guard blocks the way!`
            : `${card.name} ready — choose a target!`);
        }
      } else say(`${card.name} is exhausted this turn.`);
      return;
    }
  }
  // play from hand (topmost first)
  const hand = duel.you.hand;
  for (let i = hand.length - 1; i >= 0; i--) {
    if (inside(p, handRect(i, hand.length, state.hoverHand === i))) {
      playFromHand(i);
      return;
    }
  }
  state.selected = null;
  state.targets = [];
});

window.addEventListener('keydown', (ev) => {
  if (ev.code === 'Space') {
    ev.preventDefault();
    if (state.screen === 'title' || state.screen === 'end') newDuel();
    else endTurn();
  }
  if (ev.key === 'r' || ev.key === 'R') newDuel();
  const n = Number(ev.key);
  if (state.screen === 'duel' && n >= 1 && n <= state.duel.you.hand.length) playFromHand(n - 1);
});

// ---------- staged screenshot states: real duels, arranged mid-story ----------
function stage(shot) {
  const duel = createDuel(777);
  state.duel = duel;
  const put = (side, name, ready = true) => {
    const c = cardByName(name);
    c.ready = ready;
    duel[side].board.push(c);
    return c;
  };
  if (shot === 'title') { state.screen = 'title'; return; }
  duel.turn = 6;
  duel.you.life = 14; duel.foe.life = 11;
  duel.you.mana = 4; duel.you.manaCap = 7;
  duel.foe.mana = 1; duel.foe.manaCap = 6;
  duel.you.lastElement = 'fire';
  duel.you.hand = ['Ashwing Drake', 'Mist Heron', 'Chain Lightning', 'Thornback Boar', 'Lantern Wraith'].map(cardByName);
  duel.foe.hand = ['Cinder Imp', 'Spark Sprite', 'Mossback Cub', 'Tide Minnow', 'Ember Fox'].map(cardByName);
  put('foe', 'Gale Archer');
  const guard = put('foe', 'Reef Guardian');
  put('foe', 'Cinder Imp');
  const fox = put('you', 'Ember Fox');
  fox.kindled = true; fox.attack = 4; fox.health = 3; fox.maxHealth = 3;
  put('you', 'Stone Sentinel');
  put('you', 'Mist Heron', false);
  duel.you.deck.splice(0, 9);
  duel.foe.deck.splice(0, 10);
  state.stats = { played: 9, kindled: 4, damage: 13 };
  if (shot === 'play') {
    state.screen = 'duel';
    state.selected = fox;
    state.targets = [guard];
    state.lunge = { card: fox, k: 0.75 };
    state.banner = 'Kindled Ember Fox (4/3) strikes — Reef Guardian guards!';
    state.bannerUntil = Infinity;
    floater('-3', HERO_POS.foe.x + 44, HERO_POS.foe.y - 64, '#ff6b5e', 42);
    burst(W / 2, 300, '#ff8a3c', 34);
    burst(HERO_POS.foe.x, HERO_POS.foe.y, '#ffb45e', 22);
  } else if (shot === 'win' || shot === 'loss') {
    state.screen = 'end';
    duel.over = shot === 'win' ? 'win' : 'loss';
    if (shot === 'win') { duel.foe.life = 0; duel.you.life = 9; }
    else { duel.you.life = 0; duel.foe.life = 6; }
    burst(W / 2 - 220, 220, '#ffd166', 26);
    burst(W / 2 + 220, 220, '#ff8a3c', 26);
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stage(shot);

// ---------- main loop: ambient embers, effects, banner expiry ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  state.time = now;
  if (Math.random() < 0.35) {
    state.particles.push({
      x: Math.random() * W, y: H + 6, vx: (Math.random() - 0.5) * 0.35,
      vy: -0.5 - Math.random() * 0.8, r: 1.2 + Math.random() * 2.2,
      life: 1, color: Math.random() < 0.7 ? '#ffb45e' : '#ffd166',
    });
  }
  for (const p of state.particles) {
    p.x += p.vx * dt / 16; p.y += p.vy * dt / 16; p.life -= dt / 2600;
  }
  state.particles = state.particles.filter((p) => p.life > 0 && p.y > -12);
  for (const f of state.floaters) { f.y -= dt / 34; f.life -= dt / 1500; }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  if (state.banner && now > state.bannerUntil) state.banner = null;

  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'title') drawTitle(ctx, state, showcase);
  else if (state.screen === 'end') drawEnd(ctx, state);
  else drawDuel(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
