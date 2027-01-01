/**
 * Interaktív, kódból generált SVG társasjáték-tábla ("Közös Út")
 * DOM nélkül is futtatható tiszta string-renderelő, 0 NaN, XSS-biztos XML escape.
 */

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const TILE_COORDS = Object.freeze([
  // Top row (left -> right): 0..4
  { x: 46, y: 46 },
  { x: 113, y: 46 },
  { x: 180, y: 46 },
  { x: 247, y: 46 },
  { x: 314, y: 46 },
  // Right column (top -> bottom): 5..7
  { x: 314, y: 114 },
  { x: 314, y: 182 },
  { x: 314, y: 250 },
  // Bottom row (right -> left): 8..12
  { x: 247, y: 250 },
  { x: 180, y: 250 },
  { x: 113, y: 250 },
  { x: 46, y: 250 },
  // Left column (bottom -> top): 12..15 (inner loop finish)
  { x: 46, y: 182 },
  { x: 113, y: 182 },
  { x: 113, y: 114 },
  { x: 46, y: 114 }
]);

const TYPE_STYLE = Object.freeze({
  start: { fill: 'var(--accent-calm-soft)', stroke: 'var(--accent-calm)', badge: 'S' },
  quiz: { fill: 'var(--accent-warm-soft)', stroke: 'var(--accent-warm)', badge: 'K' },
  question: { fill: 'var(--bg-elevated)', stroke: 'var(--accent-warm)', badge: '?' },
  challenge: { fill: 'var(--accent-calm-soft)', stroke: 'var(--accent-calm)', badge: '!' },
  knowledge: { fill: 'var(--bg-surface)', stroke: 'var(--text-muted)', badge: 'i' },
  bonus: { fill: 'var(--accent-warm-soft)', stroke: 'var(--accent-warm)', badge: '+' }
});

export function renderCoupleBoardSvg({
  posA = 0,
  posB = 0,
  activeProfile = 'partner_a',
  nameA = 'Partner A',
  nameB = 'Partner B',
  tiles = [],
  centerTitle = 'Közös Út',
  centerSubtitle = '16 mezős páros kaland'
} = {}) {
  const count = TILE_COORDS.length;
  const safeA = ((Math.floor(Number(posA) || 0) % count) + count) % count;
  const safeB = ((Math.floor(Number(posB) || 0) % count) + count) % count;
  const initialA = escapeXml((String(nameA || 'A').trim()[0] || 'A').toUpperCase());
  const initialB = escapeXml((String(nameB || 'B').trim()[0] || 'B').toUpperCase());

  const pathPoints = TILE_COORDS.map((pt) => `${pt.x},${pt.y}`).join(' ');
  const loopPath = `${pathPoints} ${TILE_COORDS[0].x},${TILE_COORDS[0].y}`;

  const tilesMarkup = TILE_COORDS.map((pt, idx) => {
    const tile = tiles[idx] || { type: idx === 0 ? 'start' : 'question', index: idx };
    const style = TYPE_STYLE[tile.type] || TYPE_STYLE.question;
    const isOccupied = idx === safeA || idx === safeB;
    return `
      <g class="board-tile" data-tile-index="${idx}" data-tile-type="${escapeXml(tile.type)}">
        <rect x="${pt.x - 24}" y="${pt.y - 22}" width="48" height="44" rx="12"
          fill="${style.fill}" stroke="${style.stroke}" stroke-width="${isOccupied ? 2.4 : 1.3}" />
        <text x="${pt.x - 14}" y="${pt.y - 7}" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="9.5" font-weight="600" fill="var(--text-muted)">${idx + 1}</text>
        <text x="${pt.x + 12}" y="${pt.y + 13}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="13" font-weight="600" fill="${style.stroke}">${escapeXml(style.badge)}</text>
      </g>
    `;
  }).join('');

  const sameTile = safeA === safeB;
  const ptA = TILE_COORDS[safeA];
  const ptB = TILE_COORDS[safeB];
  const ax = sameTile ? ptA.x - 10 : ptA.x;
  const ay = sameTile ? ptA.y + 2 : ptA.y + 2;
  const bx = sameTile ? ptB.x + 10 : ptB.x;
  const by = sameTile ? ptB.y + 2 : ptB.y + 2;

  return `<svg class="couple-board-svg" viewBox="0 0 360 296" role="img" aria-label="${escapeXml(centerTitle)}">
  <rect x="4" y="4" width="352" height="288" rx="18" fill="var(--bg-surface)" stroke="var(--border-subtle)" stroke-width="1.2" />
  <polyline points="${loopPath}" fill="none" stroke="var(--border-subtle)" stroke-width="3" stroke-dasharray="5 5" stroke-linejoin="round" />
  <g class="board-center">
    <rect x="150" y="96" width="128" height="104" rx="14" fill="var(--bg-elevated)" stroke="var(--border-subtle)" stroke-width="1" />
    <text x="214" y="138" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="16" font-weight="600" fill="var(--text-primary)">${escapeXml(centerTitle)}</text>
    <text x="214" y="160" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10.5" fill="var(--text-muted)">${escapeXml(centerSubtitle)}</text>
  </g>
  ${tilesMarkup}
  <g class="board-token board-token-a ${activeProfile === 'partner_a' ? 'is-active-token' : ''}" data-player="partner_a">
    ${activeProfile === 'partner_a' ? `<circle cx="${ax}" cy="${ay}" r="14" fill="none" stroke="var(--accent-warm)" stroke-width="2" stroke-dasharray="3 2" />` : ''}
    <circle cx="${ax}" cy="${ay}" r="10.5" fill="var(--accent-warm)" stroke="var(--bg-surface)" stroke-width="2" />
    <text x="${ax}" y="${ay + 3.5}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10" font-weight="700" fill="#FFFDF9">${initialA}</text>
  </g>
  <g class="board-token board-token-b ${activeProfile === 'partner_b' ? 'is-active-token' : ''}" data-player="partner_b">
    ${activeProfile === 'partner_b' ? `<circle cx="${bx}" cy="${by}" r="14" fill="none" stroke="var(--accent-calm)" stroke-width="2" stroke-dasharray="3 2" />` : ''}
    <circle cx="${bx}" cy="${by}" r="10.5" fill="var(--accent-calm)" stroke="var(--bg-surface)" stroke-width="2" />
    <text x="${bx}" y="${by + 3.5}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="10" font-weight="700" fill="#FFFDF9">${initialB}</text>
  </g>
</svg>`;
}

const DICE_PIPS = Object.freeze({
  1: [[22, 22]],
  2: [[13, 13], [31, 31]],
  3: [[13, 13], [22, 22], [31, 31]],
  4: [[13, 13], [31, 13], [13, 31], [31, 31]],
  5: [[13, 13], [31, 13], [22, 22], [13, 31], [31, 31]],
  6: [[13, 12], [31, 12], [13, 22], [31, 22], [13, 32], [31, 32]]
});

export function renderDiceSvg(value = 6) {
  const face = Math.min(6, Math.max(1, Math.floor(Number(value) || 6)));
  const pips = (DICE_PIPS[face] || DICE_PIPS[6])
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.4" fill="var(--accent-warm)" />`)
    .join('');
  return `<svg class="dice-svg" viewBox="0 0 44 44" width="44" height="44" role="img" aria-label="${face}">
  <rect x="2" y="2" width="40" height="40" rx="10" fill="var(--bg-surface)" stroke="var(--accent-warm)" stroke-width="1.8" />
  ${pips}
</svg>`;
}
