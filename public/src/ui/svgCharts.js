export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function clampText(text, maxLen = 78) {
  const clean = String(text ?? '').trim();
  if (!clean) return '—';
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

function splitTwoLines(text, lineMax = 34) {
  const clean = clampText(text, lineMax * 2);
  if (clean.length <= lineMax) return [clean, ''];
  const cut = clean.lastIndexOf(' ', lineMax);
  const idx = cut > 8 ? cut : lineMax;
  return [clean.slice(0, idx).trim(), clean.slice(idx).trim()];
}

export function renderPatternMapSvg({
  surface = '',
  hiddenNeed = '',
  oldPattern = '',
  firstStep = '',
  labels = {}
} = {}) {
  const nodeLabels = {
    surface: labels.surface || 'Felszín',
    hiddenNeed: labels.hiddenNeed || 'Rejtett igény',
    oldPattern: labels.oldPattern || 'Régi minta',
    firstStep: labels.firstStep || 'Első lépés',
    ariaLabel: labels.ariaLabel || 'Minta-térkép négy csomóponttal'
  };

  const nodes = [
    { x: 18, y: 18, w: 294, h: 112, title: nodeLabels.surface, value: surface, accent: 'var(--accent-warm, #B85D3B)' },
    { x: 348, y: 18, w: 294, h: 112, title: nodeLabels.hiddenNeed, value: hiddenNeed, accent: 'var(--accent-calm, #5C7262)' },
    { x: 18, y: 162, w: 294, h: 112, title: nodeLabels.oldPattern, value: oldPattern, accent: 'var(--accent-warm, #B85D3B)' },
    { x: 348, y: 162, w: 294, h: 112, title: nodeLabels.firstStep, value: firstStep, accent: 'var(--accent-calm, #5C7262)' }
  ];

  const cards = nodes.map((node) => {
    const [line1, line2] = splitTwoLines(node.value);
    const title = escapeXml(node.title);
    const l1 = escapeXml(line1);
    const l2 = escapeXml(line2);
    return [
      `<g class="pattern-node">`,
      `<rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="14" fill="var(--bg-surface, #FFFDF9)" stroke="${node.accent}" stroke-width="1.5" />`,
      `<circle cx="${node.x + 20}" cy="${node.y + 24}" r="5" fill="${node.accent}" />`,
      `<text x="${node.x + 34}" y="${node.y + 29}" font-family="Fraunces, Georgia, serif" font-size="14" font-weight="600" fill="var(--text-primary, #2C2621)">${title}</text>`,
      `<text x="${node.x + 18}" y="${node.y + 60}" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="13" fill="var(--text-primary, #2C2621)">${l1}</text>`,
      line2
        ? `<text x="${node.x + 18}" y="${node.y + 82}" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="13" fill="var(--text-primary, #2C2621)">${l2}</text>`
        : '',
      `</g>`
    ].join('');
  }).join('');

  return [
    `<svg class="pattern-map-svg" viewBox="0 0 660 292" width="100%" role="img" aria-label="${escapeXml(nodeLabels.ariaLabel)}" xmlns="http://www.w3.org/2000/svg">`,
    `<line x1="312" y1="74" x2="348" y2="74" stroke="var(--accent-warm, #B85D3B)" stroke-width="1.5" stroke-dasharray="4 4" />`,
    `<line x1="165" y1="130" x2="165" y2="162" stroke="var(--accent-calm, #5C7262)" stroke-width="1.5" stroke-dasharray="4 4" />`,
    `<line x1="312" y1="218" x2="348" y2="218" stroke="var(--accent-calm, #5C7262)" stroke-width="1.5" />`,
    `<line x1="495" y1="130" x2="495" y2="162" stroke="var(--accent-calm, #5C7262)" stroke-width="1.5" stroke-dasharray="4 4" />`,
    cards,
    `</svg>`
  ].join('');
}

function toFiniteMood(val, fallback = 5) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(10, Math.max(1, num));
}

export function renderMoodTrendSvg(points = [], labels = {}) {
  const list = Array.isArray(points) ? points : [];
  const copy = {
    empty: labels.empty || 'Még nincs rögzített érzelmi hőmérő mérés.',
    before: labels.before || 'Előtte',
    after: labels.after || 'Utána',
    ariaLabel: labels.ariaLabel || 'Érzelmi hőmérő trendgrafikon'
  };

  const width = 640;
  const height = 220;
  const padLeft = 42;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yFor = (val) => {
    const clamped = toFiniteMood(val, 5);
    const ratio = (clamped - 1) / 9;
    return Number((padTop + plotH - ratio * plotH).toFixed(2));
  };

  const gridLines = [1, 5, 10].map((tick) => {
    const y = yFor(tick);
    return [
      `<line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="var(--bg-elevated, #EFE8DC)" stroke-width="1" />`,
      `<text x="${padLeft - 10}" y="${y + 4}" text-anchor="end" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="11" fill="var(--text-muted, #6E6257)">${tick}</text>`
    ].join('');
  }).join('');

  if (list.length === 0) {
    return [
      `<svg class="mood-trend-svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${escapeXml(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg">`,
      gridLines,
      `<text x="${width / 2}" y="${height / 2}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="14" fill="var(--text-muted, #6E6257)">${escapeXml(copy.empty)}</text>`,
      `</svg>`
    ].join('');
  }

  const coords = list.map((pt, idx) => {
    const x = list.length === 1
      ? Number((padLeft + plotW / 2).toFixed(2))
      : Number((padLeft + (idx / (list.length - 1)) * plotW).toFixed(2));
    const before = toFiniteMood(pt?.before ?? pt?.scoreBefore, 5);
    const after = toFiniteMood(pt?.after ?? pt?.scoreAfter, before);
    return {
      idx,
      x,
      yBefore: yFor(before),
      yAfter: yFor(after),
      before,
      after,
      label: escapeXml(pt?.label || `#${idx + 1}`)
    };
  });

  const afterLine = coords.length >= 2
    ? `<polyline fill="none" stroke="var(--accent-calm, #5C7262)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${coords.map((c) => `${c.x},${c.yAfter}`).join(' ')}" />`
    : '';

  const beforeLine = coords.length >= 2
    ? `<polyline fill="none" stroke="var(--accent-warm, #B85D3B)" stroke-width="1.5" stroke-dasharray="4 4" stroke-linecap="round" stroke-linejoin="round" points="${coords.map((c) => `${c.x},${c.yBefore}`).join(' ')}" />`
    : '';

  const markers = coords.map((c) => {
    const aria = `${c.label} ${copy.before} ${c.before} ${copy.after} ${c.after}`;
    return [
      `<g class="mood-point-group">`,
      `<line x1="${c.x}" y1="${c.yBefore}" x2="${c.x}" y2="${c.yAfter}" stroke="var(--bg-elevated, #EFE8DC)" stroke-width="2" />`,
      `<circle cx="${c.x}" cy="${c.yBefore}" r="4.5" fill="var(--bg-surface, #FFFDF9)" stroke="var(--accent-warm, #B85D3B)" stroke-width="2" />`,
      `<circle class="mood-point" data-point-index="${c.idx}" tabindex="0" role="button" aria-label="${escapeXml(aria)}" cx="${c.x}" cy="${c.yAfter}" r="${coords.length === 1 ? 8 : 6}" fill="var(--accent-calm, #5C7262)" stroke="var(--bg-surface, #FFFDF9)" stroke-width="2" />`,
      `<text x="${c.x}" y="${height - 12}" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="11" fill="var(--text-muted, #6E6257)">${c.label}</text>`,
      `</g>`
    ].join('');
  }).join('');

  return [
    `<svg class="mood-trend-svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${escapeXml(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg">`,
    gridLines,
    beforeLine,
    afterLine,
    markers,
    `</svg>`
  ].join('');
}
