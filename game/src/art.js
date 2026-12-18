// EMBERFALL DUEL — procedural card art. Every card face, card back, lantern
// and portrait is drawn with canvas paths at run time: no image files, no
// network, and the four elements are told apart by colour AND glyph shape
// (flame / drop / bolt / leaf) so a card reads at thumbnail size.

import { ELEMENTS } from './cards.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawGlyph(ctx, glyph, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  if (glyph === 'flame') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.7, s * 0.7, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.2, 0, -s);
  } else if (glyph === 'drop') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, s * 0.25, s * 0.6, s, 0, s);
    ctx.bezierCurveTo(-s * 0.6, s, -s * 0.85, s * 0.25, 0, -s);
  } else if (glyph === 'bolt') {
    ctx.moveTo(s * 0.35, -s);
    ctx.lineTo(-s * 0.55, s * 0.15);
    ctx.lineTo(-s * 0.05, s * 0.15);
    ctx.lineTo(-s * 0.35, s);
    ctx.lineTo(s * 0.55, -s * 0.15);
    ctx.lineTo(s * 0.05, -s * 0.15);
    ctx.closePath();
  } else { // leaf
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s, -s * 0.4, s * 0.8, s * 0.8, 0, s);
    ctx.bezierCurveTo(-s * 0.8, s * 0.8, -s, -s * 0.4, 0, -s);
  }
  ctx.fill();
  ctx.restore();
}

// A moonlit silhouette scene per creature kind: quadrupeds, winged things,
// hooded figures, giants, swimmers and spell bursts share five painters.
function paintCreature(ctx, card, x, y, w, h) {
  const el = ELEMENTS[card.element];
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, el.deep);
  sky.addColorStop(0.65, el.mid);
  sky.addColorStop(1, '#1a0f08');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // moon + drifting sparks
  ctx.fillStyle = 'rgba(255,240,210,.92)';
  ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.24, w * 0.11, 0, 7); ctx.fill();
  ctx.fillStyle = el.bright;
  for (let i = 0; i < 14; i++) {
    const px = x + ((i * 37 + card.id * 13) % 100) / 100 * w;
    const py = y + ((i * 53 + card.id * 7) % 100) / 100 * h;
    ctx.globalAlpha = 0.35 + (i % 4) * 0.15;
    ctx.beginPath(); ctx.arc(px, py, 1.6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // ground hill
  ctx.fillStyle = 'rgba(10,6,4,.85)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 1.08, w * 0.72, h * 0.34, 0, 0, 7);
  ctx.fill();

  const cx = x + w / 2, gy = y + h * 0.86, u = w / 100;
  ctx.fillStyle = '#120a06';
  ctx.strokeStyle = '#120a06';
  const kind = card.art;
  if (['fox', 'boar', 'cub'].includes(kind)) {
    ctx.beginPath(); ctx.ellipse(cx, gy - 16 * u, 30 * u, 15 * u, 0, 0, 7); ctx.fill(); // body
    ctx.beginPath(); ctx.arc(cx + 30 * u, gy - 26 * u, 11 * u, 0, 7); ctx.fill(); // head
    ctx.beginPath(); // ears + snout
    ctx.moveTo(cx + 24 * u, gy - 34 * u); ctx.lineTo(cx + 27 * u, gy - 46 * u); ctx.lineTo(cx + 32 * u, gy - 35 * u);
    ctx.moveTo(cx + 34 * u, gy - 35 * u); ctx.lineTo(cx + 40 * u, gy - 45 * u); ctx.lineTo(cx + 41 * u, gy - 33 * u);
    ctx.moveTo(cx + 38 * u, gy - 28 * u); ctx.lineTo(cx + 50 * u, gy - 21 * u); ctx.lineTo(cx + 38 * u, gy - 18 * u);
    ctx.fill();
    ctx.lineWidth = 7 * u; ctx.lineCap = 'round'; // tail + legs
    ctx.beginPath(); ctx.moveTo(cx - 28 * u, gy - 20 * u);
    ctx.quadraticCurveTo(cx - 48 * u, gy - 34 * u, cx - 44 * u, gy - 52 * u); ctx.stroke();
    for (const dx of [-20, -8, 14, 24]) {
      ctx.beginPath(); ctx.moveTo(cx + dx * u, gy - 8 * u); ctx.lineTo(cx + dx * u, gy + 4 * u); ctx.stroke();
    }
  } else if (['drake', 'roc', 'heron'].includes(kind)) {
    ctx.beginPath(); ctx.ellipse(cx, gy - 22 * u, 16 * u, 22 * u, 0.3, 0, 7); ctx.fill(); // body
    ctx.beginPath(); ctx.arc(cx + 16 * u, gy - 46 * u, 9 * u, 0, 7); ctx.fill(); // head
    ctx.beginPath(); // beak / horns
    ctx.moveTo(cx + 23 * u, gy - 48 * u); ctx.lineTo(cx + 40 * u, gy - 42 * u); ctx.lineTo(cx + 23 * u, gy - 40 * u);
    ctx.moveTo(cx + 10 * u, gy - 53 * u); ctx.lineTo(cx + 4 * u, gy - 66 * u); ctx.lineTo(cx + 17 * u, gy - 55 * u);
    ctx.fill();
    for (const s of [-1, 1]) { // great swept wings
      ctx.beginPath();
      ctx.moveTo(cx, gy - 34 * u);
      ctx.quadraticCurveTo(cx + s * 52 * u, gy - 72 * u, cx + s * 58 * u, gy - 30 * u);
      ctx.quadraticCurveTo(cx + s * 34 * u, gy - 40 * u, cx + s * 30 * u, gy - 16 * u);
      ctx.quadraticCurveTo(cx + s * 14 * u, gy - 26 * u, cx, gy - 18 * u);
      ctx.fill();
    }
    ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 6 * u, gy - 4 * u); ctx.lineTo(cx - 10 * u, gy + 6 * u);
    ctx.moveTo(cx + 6 * u, gy - 4 * u); ctx.lineTo(cx + 10 * u, gy + 6 * u); ctx.stroke();
  } else if (['golem', 'sentinel', 'treant', 'turtle'].includes(kind)) {
    ctx.beginPath(); ctx.ellipse(cx, gy - 26 * u, 34 * u, 30 * u, 0, 0, 7); ctx.fill(); // bulk
    ctx.beginPath(); ctx.arc(cx, gy - 62 * u, 13 * u, 0, 7); ctx.fill(); // head
    ctx.lineWidth = 13 * u; ctx.lineCap = 'round'; // arms
    ctx.beginPath(); ctx.moveTo(cx - 30 * u, gy - 40 * u); ctx.lineTo(cx - 46 * u, gy - 6 * u);
    ctx.moveTo(cx + 30 * u, gy - 40 * u); ctx.lineTo(cx + 46 * u, gy - 6 * u); ctx.stroke();
    if (kind === 'treant') { // branch crown
      ctx.lineWidth = 5 * u;
      for (const s of [-1, 0, 1]) {
        ctx.beginPath(); ctx.moveTo(cx, gy - 70 * u);
        ctx.quadraticCurveTo(cx + s * 22 * u, gy - 88 * u, cx + s * 34 * u, gy - 96 * u); ctx.stroke();
      }
    }
    if (kind === 'turtle') { // shell arcs
      ctx.strokeStyle = el.bright; ctx.lineWidth = 2.4 * u; ctx.globalAlpha = 0.8;
      for (const r of [14, 24, 33]) {
        ctx.beginPath(); ctx.ellipse(cx, gy - 26 * u, r * u, r * 0.85 * u, 0, Math.PI, 0); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  } else if (['fish', 'whale'].includes(kind)) {
    ctx.beginPath(); ctx.ellipse(cx, gy - 30 * u, 38 * u, 16 * u, -0.12, 0, 7); ctx.fill();
    ctx.beginPath(); // tail fluke
    ctx.moveTo(cx - 34 * u, gy - 32 * u); ctx.lineTo(cx - 56 * u, gy - 52 * u);
    ctx.lineTo(cx - 50 * u, gy - 30 * u); ctx.lineTo(cx - 56 * u, gy - 10 * u);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); // fin
    ctx.moveTo(cx, gy - 44 * u); ctx.lineTo(cx + 10 * u, gy - 62 * u); ctx.lineTo(cx + 16 * u, gy - 42 * u);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,240,255,.75)'; ctx.lineWidth = 2.2 * u;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx - 24 * u + i * 26 * u, gy - 2 * u, 12 * u, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  } else if (kind === 'spell') {
    const burst = ctx.createRadialGradient(cx, gy - 34 * u, 2, cx, gy - 34 * u, 46 * u);
    burst.addColorStop(0, '#fff6dd');
    burst.addColorStop(0.35, el.bright);
    burst.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = burst;
    ctx.beginPath(); ctx.arc(cx, gy - 34 * u, 46 * u, 0, 7); ctx.fill();
    drawGlyph(ctx, el.glyph, cx, gy - 34 * u, 20 * u, '#fff8e6');
  } else { // hooded figure: imp, sprite, archer, herald, wraith
    ctx.beginPath(); // cloak
    ctx.moveTo(cx, gy - 72 * u);
    ctx.quadraticCurveTo(cx + 24 * u, gy - 40 * u, cx + 20 * u, gy + 4 * u);
    ctx.lineTo(cx - 20 * u, gy + 4 * u);
    ctx.quadraticCurveTo(cx - 24 * u, gy - 40 * u, cx, gy - 72 * u);
    ctx.fill();
    ctx.beginPath(); ctx.arc(cx, gy - 58 * u, 12 * u, 0, 7); ctx.fill(); // hood
    if (kind === 'archer') {
      ctx.strokeStyle = '#120a06'; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.arc(cx + 30 * u, gy - 38 * u, 24 * u, -1.2, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 38 * u, gy - 60 * u); ctx.lineTo(cx + 38 * u, gy - 16 * u); ctx.stroke();
    }
    if (kind === 'sprite' || kind === 'wraith') { // little wings
      ctx.globalAlpha = 0.85;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + s * 26 * u, gy - 52 * u, 18 * u, 8 * u, s * -0.6, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
  // glowing eyes — the one warm detail on every silhouette
  ctx.fillStyle = el.pale;
  const eyeY = ['fox', 'boar', 'cub'].includes(kind) ? gy - 28 * u
    : ['drake', 'roc', 'heron'].includes(kind) ? gy - 48 * u
    : ['fish', 'whale'].includes(kind) ? gy - 34 * u
    : ['golem', 'sentinel', 'treant', 'turtle'].includes(kind) ? gy - 64 * u : gy - 59 * u;
  const eyeX = ['fox', 'boar', 'cub'].includes(kind) ? cx + 33 * u
    : ['drake', 'roc', 'heron', 'fish', 'whale'].includes(kind) ? cx + 20 * u : cx;
  if (kind !== 'spell') {
    ctx.beginPath(); ctx.arc(eyeX - 4 * u, eyeY, 2.1 * u, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(eyeX + 4 * u, eyeY, 2.1 * u, 0, 7); ctx.fill();
  }
}

// One card face. opts: {selected, playable, exhausted, glow}
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const el = ELEMENTS[card.element];
  ctx.save();
  if (opts.glow) { ctx.shadowColor = el.bright; ctx.shadowBlur = 26; }
  const frame = ctx.createLinearGradient(x, y, x, y + h);
  frame.addColorStop(0, el.mid);
  frame.addColorStop(0.5, el.deep);
  frame.addColorStop(1, '#170d06');
  roundRect(ctx, x, y, w, h, w * 0.09);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = opts.selected ? 4 : 2;
  ctx.strokeStyle = opts.selected ? '#ffe9a8' : 'rgba(255,220,160,.55)';
  ctx.stroke();

  // art window
  const ax = x + w * 0.07, ay = y + h * 0.16, aw = w * 0.86, ah = h * 0.46;
  ctx.save();
  roundRect(ctx, ax, ay, aw, ah, 6);
  ctx.clip();
  paintCreature(ctx, card, ax, ay, aw, ah);
  ctx.restore();
  roundRect(ctx, ax, ay, aw, ah, 6);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(0,0,0,.6)';
  ctx.stroke();

  // name banner
  ctx.fillStyle = 'rgba(12,7,4,.88)';
  roundRect(ctx, x + w * 0.05, y + h * 0.035, w * 0.9, h * 0.105, 6);
  ctx.fill();
  ctx.fillStyle = '#ffeec9';
  ctx.font = `bold ${Math.round(w * 0.098)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // shifted right so the cost gem never covers the first letters
  ctx.fillText(card.name, x + w * 0.55, y + h * 0.09, w * 0.6);

  // element ribbon + rules text
  ctx.fillStyle = el.pale;
  ctx.font = `bold ${Math.round(w * 0.082)}px Georgia, serif`;
  ctx.fillText(`${el.name}${card.spell ? ' Spell' : ''}${card.kindled ? ' · Kindled' : ''}`, x + w / 2, y + h * 0.675);
  ctx.fillStyle = '#f3e2c2';
  ctx.font = `${Math.round(w * 0.082)}px Georgia, serif`;
  wrapText(ctx, card.text, x + w / 2, y + h * 0.745, w * 0.84, h * 0.085);

  // cost gem (top-left, big) with element glyph
  gem(ctx, x + w * 0.13, y + h * 0.085, w * 0.115, '#2b6cb0', '#bfe3ff', String(card.cost));
  drawGlyph(ctx, el.glyph, x + w * 0.88, y + h * 0.085, w * 0.062, el.pale);

  if (!card.spell) {
    // attack (bottom-left, amber) and health (bottom-right, red)
    gem(ctx, x + w * 0.14, y + h * 0.915, w * 0.125, '#b45309', '#ffe1a8', String(card.attack));
    const hurt = card.health < card.maxHealth;
    gem(ctx, x + w * 0.86, y + h * 0.915, w * 0.125, hurt ? '#e11d48' : '#9f1239', '#ffd7de', String(card.health));
    ctx.font = `bold ${Math.round(w * 0.062)}px Georgia, serif`;
    ctx.fillStyle = '#ffd9a8';
    ctx.fillText('ATK', x + w * 0.14, y + h * 0.845);
    ctx.fillStyle = '#ffb3c0';
    ctx.fillText('HP', x + w * 0.86, y + h * 0.845);
  }
  if (opts.exhausted) {
    roundRect(ctx, x, y, w, h, w * 0.09);
    ctx.fillStyle = 'rgba(8,5,3,.45)';
    ctx.fill();
  }
  if (opts.playable) {
    roundRect(ctx, x - 2, y - 2, w + 4, h + 4, w * 0.1);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,214,120,.95)';
    ctx.stroke();
  }
  ctx.restore();
}

function gem(ctx, x, y, r, fill, ink, label) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, fill);
  g.addColorStop(1, '#140b06');
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,236,190,.9)'; ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `bold ${Math.round(r * 1.25)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 1);
}

function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, cx, y + i * lineH));
}

// Card back: deep indigo, a lit lantern, ember ring.
export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#2a1a4a');
  g.addColorStop(0.55, '#1b1033');
  g.addColorStop(1, '#0d0720');
  roundRect(ctx, x, y, w, h, w * 0.09);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,205,130,.65)'; ctx.stroke();
  roundRect(ctx, x + w * 0.08, y + h * 0.06, w * 0.84, h * 0.88, w * 0.06);
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,205,130,.35)'; ctx.stroke();
  drawLantern(ctx, x + w / 2, y + h * 0.46, w * 0.3, 1);
  ctx.fillStyle = '#e8d9ff';
  ctx.font = `bold ${Math.round(w * 0.1)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('EMBERFALL', x + w / 2, y + h * 0.82);
  ctx.restore();
}

// A hanging paper lantern with a warm core; flicker 0..1 scales the glow.
export function drawLantern(ctx, x, y, r, flicker) {
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 3.4);
  glow.addColorStop(0, `rgba(255,180,80,${0.5 * flicker})`);
  glow.addColorStop(0.5, `rgba(255,130,40,${0.16 * flicker})`);
  glow.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,12,6,.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - r * 2.6); ctx.lineTo(x, y - r * 0.95); ctx.stroke();
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  body.addColorStop(0, '#fff3cf');
  body.addColorStop(0.55, '#ffb45e');
  body.addColorStop(1, '#c75b12');
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, 7);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(120,50,10,.55)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) < 0.01 ? r * 0.1 : r * 0.82 * Math.cos(f * 1.4), r, 0, 0, 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(x - r * 0.34, y - r * 1.12, r * 0.68, r * 0.2);
  ctx.fillRect(x - r * 0.34, y + r * 0.92, r * 0.68, r * 0.2);
  drawGlyph(ctx, 'flame', x, y, r * 0.34, 'rgba(122,29,8,.85)');
  ctx.restore();
}

// Hero medallion: hooded keeper (you, warm) or ashen rival (cold).
export function drawHero(ctx, x, y, r, warm) {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  if (warm) { g.addColorStop(0, '#8a4a1c'); g.addColorStop(1, '#2a1508'); }
  else { g.addColorStop(0, '#4a4a5e'); g.addColorStop(1, '#14141f'); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = warm ? '#ffcf87' : '#aab4d8';
  ctx.stroke();
  ctx.fillStyle = 'rgba(8,5,10,.92)';
  ctx.beginPath(); // hood + shoulders
  ctx.moveTo(x, y - r * 0.72);
  ctx.quadraticCurveTo(x + r * 0.62, y - r * 0.3, x + r * 0.78, y + r * 0.85);
  ctx.lineTo(x - r * 0.78, y + r * 0.85);
  ctx.quadraticCurveTo(x - r * 0.62, y - r * 0.3, x, y - r * 0.72);
  ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - r * 0.28, r * 0.34, 0, 7); ctx.fill();
  ctx.fillStyle = warm ? '#ffd9a8' : '#cfe0ff';
  ctx.beginPath(); ctx.arc(x - r * 0.13, y - r * 0.3, r * 0.055, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.13, y - r * 0.3, r * 0.055, 0, 7); ctx.fill();
  drawLantern(ctx, x + r * 0.52, y + r * 0.42, r * 0.3, warm ? 1 : 0.35);
  ctx.restore();
}
