// EMBERFALL DUEL — duel state and rules. Pure logic, no drawing: main.js
// animates what these functions decide, so a staged screenshot and a real
// game run the exact same rules.
//
// The heart of the game is KINDLING: play a card whose element matches the
// last element you played and it lands Kindled (+1/+1, or +1 effect for a
// spell). Chaining one element is strong; splashing all four is flexible.
// Every hand is that decision again.

import { buildDeck } from './cards.js';

export const MAX_BOARD = 5;
export const MAX_HAND = 8;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSide(name, title, deck) {
  return {
    name, title, life: 20, maxLife: 20, mana: 0, manaCap: 0,
    deck, hand: [], board: [], lastElement: null, fatigue: 0,
  };
}

export function createDuel(seed) {
  const rand = mulberry(seed);
  const you = makeSide('You', 'Lantern Keeper', buildDeck(rand));
  const foe = makeSide('Ashen Rival', 'Keeper of Cold Ash', buildDeck(rand));
  for (let i = 0; i < 4; i++) drawCard(you);
  for (let i = 0; i < 4; i++) drawCard(foe);
  const duel = { you, foe, turn: 0, active: 'you', over: null, log: [] };
  startTurn(duel, 'you');
  return duel;
}

export function drawCard(side) {
  if (side.deck.length === 0) {
    side.fatigue += 1;
    side.life -= side.fatigue;
    return null;
  }
  const card = side.deck.pop();
  if (side.hand.length < MAX_HAND) side.hand.push(card);
  return card;
}

export function startTurn(duel, who) {
  const side = duel[who];
  duel.active = who;
  if (who === 'you') duel.turn += 1;
  side.manaCap = Math.min(10, side.manaCap + 1);
  side.mana = side.manaCap;
  side.lastElement = null;
  for (const c of side.board) c.ready = true;
  drawCard(side);
}

export function canPlay(duel, who, card) {
  const side = duel[who];
  if (duel.over || duel.active !== who) return false;
  if (card.cost > side.mana) return false;
  if (!card.spell && side.board.length >= MAX_BOARD) return false;
  return true;
}

// Plays a card from hand. Returns an event list main.js turns into banners,
// damage numbers and particles: {kind:'burn'|'strike'|'mend'|'draw'|'summon',
// target:'you'|'foe'|card, amount}.
export function playCard(duel, who, card) {
  const side = duel[who];
  const other = duel[who === 'you' ? 'foe' : 'you'];
  const events = [];
  side.hand = side.hand.filter((c) => c !== card);
  side.mana -= card.cost;
  const kindled = side.lastElement === card.element;
  side.lastElement = card.element;
  card.kindled = kindled;
  const bonus = kindled ? 1 : 0;

  if (!card.spell) {
    card.attack += bonus;
    card.health += bonus;
    card.maxHealth += bonus;
    card.ready = card.keyword === 'swift';
    side.board.push(card);
    events.push({ kind: 'summon', card, kindled });
  }
  const kw = card.keyword;
  if (kw === 'burn' || kw === 'spell-burn') {
    const amount = (kw === 'burn' ? 2 : 3) + bonus;
    other.life -= amount;
    events.push({ kind: 'burn', target: who === 'you' ? 'foe' : 'you', amount });
  } else if (kw === 'strike' || kw === 'spell-strike') {
    const amount = (kw === 'strike' ? 2 : 4) + bonus;
    const victim = pickStrikeTarget(other);
    if (victim) {
      victim.health -= amount;
      events.push({ kind: 'strike', target: victim, amount });
    } else {
      other.life -= amount;
      events.push({ kind: 'strike', target: who === 'you' ? 'foe' : 'you', amount });
    }
  } else if (kw === 'tide') {
    drawCard(side);
    events.push({ kind: 'draw', target: who, amount: 1 });
  } else if (kw === 'mend' || kw === 'spell-mend') {
    const amount = (kw === 'mend' ? 4 : 5) + bonus;
    side.life = Math.min(side.maxLife, side.life + amount);
    events.push({ kind: 'mend', target: who, amount });
    if (card.spell) { drawCard(side); events.push({ kind: 'draw', target: who, amount: 1 }); }
  }
  sweepDead(duel);
  checkOver(duel);
  return events;
}

function pickStrikeTarget(side) {
  // Lightning finds the biggest threat it can kill, else the biggest threat.
  const sorted = [...side.board].sort((a, b) => b.attack - a.attack);
  return sorted.find((c) => c.health <= 4) || sorted[0] || null;
}

export function sweepDead(duel) {
  for (const who of ['you', 'foe']) {
    duel[who].board = duel[who].board.filter((c) => c.health > 0);
  }
}

export function checkOver(duel) {
  if (duel.foe.life <= 0 && duel.you.life > 0) duel.over = 'win';
  else if (duel.you.life <= 0) duel.over = 'loss';
  return duel.over;
}

// Legal attack targets for a ready creature: Guards first, else anything.
export function attackTargets(duel, who) {
  const other = duel[who === 'you' ? 'foe' : 'you'];
  const guards = other.board.filter((c) => c.keyword === 'guard');
  return guards.length ? guards : [...other.board, 'hero'];
}

export function resolveAttack(duel, who, attacker, target) {
  const other = duel[who === 'you' ? 'foe' : 'you'];
  attacker.ready = false;
  const events = [];
  if (target === 'hero') {
    other.life -= attacker.attack;
    events.push({ kind: 'hit-hero', target: who === 'you' ? 'foe' : 'you', amount: attacker.attack });
  } else {
    target.health -= attacker.attack;
    attacker.health -= target.attack;
    events.push({ kind: 'hit-card', target, amount: attacker.attack });
    events.push({ kind: 'hit-card', target: attacker, amount: target.attack });
  }
  sweepDead(duel);
  checkOver(duel);
  return events;
}

// The Ashen Rival thinks in the open: planAiTurn returns readable steps and
// main.js shows each one ("Rival plays Ember Fox — Kindled!") before it
// lands, so you can read its intent and counter next turn. It values
// kindling chains, trades up, and goes for the hero when ahead on board.
export function planAiTurn(duel) {
  const steps = [];
  let step;
  while ((step = aiNextPlay(duel))) steps.push(step);
  while ((step = aiNextAttack(duel))) steps.push(step);
  return steps;
}

// One readable rival action at a time, so main.js can banner and animate
// each play and attack before the next lands.
export function aiNextPlay(duel) {
  const foe = duel.foe;
  if (duel.over) return null;
  const playable = foe.hand
    .filter((c) => canPlay(duel, 'foe', c))
    .sort((a, b) => scorePlay(duel, b) - scorePlay(duel, a));
  if (!playable.length || scorePlay(duel, playable[0]) < 0) return null;
  const card = playable[0];
  return { type: 'play', card, events: playCard(duel, 'foe', card) };
}

export function aiNextAttack(duel) {
  if (duel.over) return null;
  const attacker = duel.foe.board.find((c) => c.ready && c.attack > 0);
  if (!attacker) return null;
  const target = chooseAiTarget(duel, attacker);
  return { type: 'attack', attacker, target, events: resolveAttack(duel, 'foe', attacker, target) };
}

function scorePlay(duel, card) {
  const foe = duel.foe;
  let score = card.cost * 2 + (card.spell ? 1 : card.attack + card.health);
  if (foe.lastElement === card.element) score += 4; // kindle chain
  if (card.keyword === 'guard' && duel.you.board.length >= 2) score += 3;
  if (card.keyword === 'tide' && foe.hand.length <= 2) score += 3;
  if ((card.keyword === 'mend' || card.keyword === 'spell-mend') && foe.life > 14) score -= 6;
  if (card.spell && duel.you.board.length === 0 && card.keyword === 'spell-strike') score -= 4;
  return score;
}

function chooseAiTarget(duel, attacker) {
  const targets = attackTargets(duel, 'foe');
  const cards = targets.filter((t) => t !== 'hero');
  // Lethal first, then a trade that kills and survives, then face.
  if (targets.includes('hero') && attacker.attack >= duel.you.life) return 'hero';
  const goodTrade = cards
    .filter((t) => attacker.attack >= t.health && t.attack < attacker.health)
    .sort((a, b) => b.attack - a.attack)[0];
  if (goodTrade) return goodTrade;
  const mustKill = cards.filter((t) => t.keyword === 'guard')[0];
  if (mustKill) return mustKill;
  if (targets.includes('hero')) return 'hero';
  return cards.sort((a, b) => a.health - b.health)[0];
}
