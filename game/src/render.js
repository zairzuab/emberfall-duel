// EMBERFALL DUEL — drawing the lantern-lit table. Layout lives here and is
// exported so main.js hit-tests exactly what was drawn. Screenshots are
// staged real states (title / mid-duel / victory / defeat), never mock-ups.

import { ELEMENTS } from './cards.js';
import { drawCard, drawCardBack, drawGlyph, drawHero, drawLantern, roundRect } from './art.js';

export const W = 1280;
export const H = 800;
export const HAND_W = 140, HAND_H = 198;
export const BOARD_W = 116, BOARD_H = 164;

export function handRect(i, n, hovered) {
  const step = Math.min(134, 820 / Math.max(1, n));
  const total = step * (n - 1) + HAND_W;
  const x = (W - total) / 2 + i * step;
  const lift = hovered ? 34 : 0;
  const arc = Math.abs(i - (n - 1) / 2) * 5;
  return { x, y: H - HAND_H - 14 + arc - lift, w: HAND_W, h: HAND_H };
}

export function boardRect(side, i, n) {
  const step = BOARD_W + 16;
  const total = step * n - 16;
  const x = (W - total) / 2 + i * step;
  return { x, y: side === 'foe' ? 158 : 402, w: BOARD_W, h: BOARD_H };
}

export function foeHandRect(i, n) {
  const step = 56;
  const total = step * (n - 1) + 76;
  return { x: (W - total) / 2 + i * step, y: 10, w: 76, h: 108 };
}

export const HERO_POS = { foe: { x: 108, y: 216 }, you: { x: 108, y: 478 } };
export const END_TURN = { x: 1096, y: 338, w: 152, h: 56 };
export const PLAY_BUTTON = { x: 490, y: 612, w: 300, h: 68 };
export const AGAIN_BUTTON = { x: 490, y: 560, w: 300, h: 64 };

function drawTable(ctx, time) {
  const wood = ctx.createLinearGradient(0, 0, 0, H);
  wood.addColorStop(0, '#2b170b');
  wood.addColorStop(0.5, '#3d2110');
  wood.addColorStop(1, '#241207');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, W, H);
  // planks
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 2;
  for (let y = 66; y < H; y += 66) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,190,110,.06)';
  for (let i = 0; i < 46; i++) {
    const y = (i * 173) % H;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(W * 0.3, y + 7, W * 0.7, y - 7, W, y + 3);
    ctx.stroke();
  }
  // woven duel mat
  const mat = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 560);
  mat.addColorStop(0, 'rgba(122,52,20,.55)');
  mat.addColorStop(0.75, 'rgba(74,32,14,.5)');
  mat.addColorStop(1, 'rgba(40,18,8,0)');
  ctx.fillStyle = mat;
  ctx.beginPath(); ctx.ellipse(W / 2, 386, 560, 262, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(W / 2, 386, 520, 238, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(W / 2, 386, 300, 128, 0, 0, 7); ctx.stroke();
  drawGlyph(ctx, 'flame', W / 2, 386, 34, 'rgba(255,170,80,.20)');
  // corner lanterns, gently flickering
  const flick = 0.9 + Math.sin(time / 240) * 0.08 + Math.sin(time / 97) * 0.04;
  drawLantern(ctx, 56, 86, 30, flick);
  drawLantern(ctx, W - 56, 86, 30, flick * 0.94);
  drawLantern(ctx, 56, H - 92, 26, flick * 0.9);
  drawLantern(ctx, W - 56, H - 92, 26, flick);
}

function drawHeroPanel(ctx, side, who, targetable) {
  const { x, y } = HERO_POS[who];
  if (targetable) {
    ctx.beginPath(); ctx.arc(x, y, 66, 0, 7);
    ctx.lineWidth = 4; ctx.strokeStyle = '#ff5a4e'; ctx.stroke();
  }
  drawHero(ctx, x, y, 56, who === 'you');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffeec9';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(side.name, x, y + 76);
  ctx.fillStyle = 'rgba(255,226,180,.75)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(side.title, x, y + 97);
  // big life heart
  const lx = x + 52, ly = y + 44;
  ctx.save();
  ctx.translate(lx, ly);
  ctx.fillStyle = '#c9184a';
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.bezierCurveTo(-30, -2, -22, -26, -8, -26);
  ctx.bezierCurveTo(-2, -26, 0, -20, 0, -16);
  ctx.bezierCurveTo(0, -20, 2, -26, 8, -26);
  ctx.bezierCurveTo(22, -26, 30, -2, 0, 20);
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,220,225,.9)'; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(String(side.life), 0, -6);
  ctx.restore();
  // mana crystals, centred under the name; label on its own line below
  for (let i = 0; i < side.manaCap; i++) {
    const mx = x - (side.manaCap - 1) * 9.5 + i * 19, my = y + 120;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < side.mana ? '#3fb6d9' : 'rgba(70,90,110,.45)';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(200,240,255,.8)';
    ctx.strokeRect(-6, -6, 12, 12);
    ctx.restore();
  }
  ctx.fillStyle = '#bfe9f7';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Mana ${side.mana}/${side.manaCap}`, x, y + 144);
  // deck pile
  const dx = W - 118, dy = who === 'foe' ? 150 : 452;
  drawCardBack(ctx, dx, dy, 74, 104);
  ctx.fillStyle = '#ffeec9';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`${side.deck.length} cards`, dx + 37, dy + 120);
}

function drawButton(ctx, rect, label, hot) {
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  g.addColorStop(0, hot ? '#e07b24' : '#9a5218');
  g.addColorStop(1, hot ? '#a34a0c' : '#6e380c');
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd98f'; ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.font = `bold ${Math.round(rect.h * 0.4)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

export function drawDuel(ctx, state) {
  const { duel, time } = state;
  drawTable(ctx, time);
  const yourTurn = duel.active === 'you' && !duel.over && !state.busy;

  // opponent hand: face-down backs across the top
  duel.foe.hand.forEach((_, i) => {
    const r = foeHandRect(i, duel.foe.hand.length);
    drawCardBack(ctx, r.x, r.y, r.w, r.h);
  });
  ctx.fillStyle = 'rgba(255,236,201,.85)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Ashen Rival holds ${duel.foe.hand.length} cards`, W / 2, 134);

  drawHeroPanel(ctx, duel.foe, 'foe', state.selected && state.targets.includes('hero'));
  drawHeroPanel(ctx, duel.you, 'you', false);

  // boards
  for (const who of ['foe', 'you']) {
    const board = duel[who].board;
    board.forEach((card, i) => {
      const r = boardRect(who, i, board.length);
      const lunge = state.lunge && state.lunge.card === card ? state.lunge.k : 0;
      const dy = who === 'you' ? -lunge * 46 : lunge * 46;
      const targetable = who === 'foe' && state.selected && state.targets.includes(card);
      const mine = who === 'you' && yourTurn && card.ready && card.attack > 0;
      drawCard(ctx, card, r.x, r.y + dy, r.w, r.h, {
        selected: state.selected === card,
        playable: mine,
        exhausted: who === 'you' && !card.ready,
        glow: targetable || state.selected === card,
      });
      if (targetable) {
        roundRect(ctx, r.x - 3, r.y + dy - 3, r.w + 6, r.h + 6, 12);
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#ff5a4e'; ctx.stroke();
      }
      if (mine && state.selected !== card) {
        ctx.fillStyle = '#ffe9a8';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.fillText('READY', r.x + r.w / 2, r.y + dy - 12);
      }
    });
    if (board.length === 0) {
      ctx.fillStyle = 'rgba(255,230,190,.4)';
      ctx.font = 'italic 17px Georgia, serif';
      ctx.fillText(who === 'foe' ? '— rival board empty —' : '— play a creature from your hand —',
        W / 2, who === 'foe' ? 240 : 484);
    }
  }

  // centre strip: turn, kindle chain, banner
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffeec9';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Turn ${duel.turn}`, 108, 390);
  const last = duel.you.lastElement;
  ctx.textAlign = 'left';
  if (last) {
    const el = ELEMENTS[last];
    drawGlyph(ctx, el.glyph, 36, 658, 13, el.bright);
    ctx.fillStyle = el.pale;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`Kindle: play ${el.name} for +1/+1`, 56, 658);
  } else {
    ctx.fillStyle = 'rgba(255,230,190,.65)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Kindling: repeat an element for +1/+1', 24, 658);
  }
  ctx.textAlign = 'center';
  if (state.banner) {
    ctx.fillStyle = 'rgba(16,8,4,.82)';
    const bw = Math.min(760, 40 + state.banner.length * 11);
    roundRect(ctx, W / 2 - bw / 2, 330, bw, 46, 12);
    ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,205,130,.7)'; ctx.stroke();
    ctx.fillStyle = '#ffe9bd';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(state.banner, W / 2, 354, bw - 30);
  }

  if (yourTurn) drawButton(ctx, END_TURN, 'END TURN', state.hoverButton);
  else if (!duel.over) {
    ctx.fillStyle = 'rgba(255,230,190,.7)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Rival is thinking…', END_TURN.x + END_TURN.w / 2, END_TURN.y + 28);
  }

  // your hand, big across the bottom; playable cards glow
  duel.you.hand.forEach((card, i) => {
    const hovered = state.hoverHand === i;
    const r = handRect(i, duel.you.hand.length, hovered);
    const playable = yourTurn && card.cost <= duel.you.mana &&
      (card.spell || duel.you.board.length < 5);
    drawCard(ctx, card, r.x, r.y, r.w, r.h, { playable, glow: hovered });
  });
  ctx.fillStyle = 'rgba(255,236,201,.9)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('YOUR HAND — click a glowing card', 24, H - 18);
  ctx.textAlign = 'right';
  ctx.fillText('READY creature → click a target', W - 24, H - 18);

  drawEffects(ctx, state);
}

function drawEffects(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.font = `bold ${f.size}px Georgia, serif`;
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(10,5,2,.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state, showcase) {
  drawTable(ctx, state.time);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,190,110,.9)';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('· A LANTERN-LIT CARD DUEL ·', W / 2, 84);
  ctx.save();
  ctx.shadowColor = 'rgba(255,130,40,.8)';
  ctx.shadowBlur = 34;
  ctx.fillStyle = '#ffedbe';
  ctx.font = 'bold 104px Georgia, serif';
  ctx.fillText('EMBERFALL', W / 2, 168);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillStyle = '#ffb45e';
  ctx.fillText('D U E L', W / 2, 248);
  ctx.restore();
  // the four elements fanned as real cards
  showcase.forEach((card, i) => {
    const x = W / 2 - 320 + i * 168;
    ctx.save();
    ctx.translate(x + 75, 448);
    ctx.rotate((i - 1.5) * 0.07);
    drawCard(ctx, card, -75, -106, 150, 212, { glow: true });
    ctx.restore();
  });
  ctx.fillStyle = '#f7e3bc';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Outwit the Ashen Rival: chain one element to Kindle +1/+1, guard your life, strike when ready.', W / 2, 592);
  drawButton(ctx, PLAY_BUTTON, 'LIGHT THE LANTERN', state.hoverButton);
  ctx.fillStyle = 'rgba(255,230,190,.75)';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('Mouse: click cards to play & attack · Space: end turn · R: new duel', W / 2, 724);
  drawEffects(ctx, state);
}

export function drawEnd(ctx, state) {
  drawDuel(ctx, { ...state, banner: null, selected: null, targets: [] });
  const win = state.duel.over === 'win';
  ctx.fillStyle = win ? 'rgba(46,26,4,.72)' : 'rgba(8,8,18,.78)';
  ctx.fillRect(0, 0, W, H);
  const flick = 0.95 + Math.sin(state.time / 200) * 0.05;
  drawLantern(ctx, W / 2 - 330, 250, 44, win ? flick : 0.3);
  drawLantern(ctx, W / 2 + 330, 250, 44, win ? flick : 0.3);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save();
  ctx.shadowColor = win ? 'rgba(255,170,60,.9)' : 'rgba(120,140,255,.7)';
  ctx.shadowBlur = 36;
  ctx.fillStyle = win ? '#ffe9a8' : '#c9d4ff';
  ctx.font = 'bold 110px Georgia, serif';
  ctx.fillText(win ? 'VICTORY' : 'DEFEAT', W / 2, 252);
  ctx.restore();
  ctx.fillStyle = '#f7e3bc';
  ctx.font = '24px Georgia, serif';
  ctx.fillText(win
    ? 'The Ashen Rival bows. Your lantern burns brightest tonight.'
    : 'Your lantern gutters out… but embers remember. Duel again.', W / 2, 348);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffeec9';
  ctx.fillText(`Final life — You ${Math.max(0, state.duel.you.life)}  ·  Ashen Rival ${Math.max(0, state.duel.foe.life)}  ·  Turn ${state.duel.turn}`, W / 2, 412);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = 'rgba(247,227,188,.85)';
  ctx.fillText(`Cards played ${state.stats.played} · Kindled ${state.stats.kindled} · Damage dealt ${state.stats.damage}`, W / 2, 456);
  drawButton(ctx, AGAIN_BUTTON, 'DUEL AGAIN', state.hoverButton);
  drawEffects(ctx, state);
}
