import sharp from 'sharp';

export const PALETTE = {
  bg: '#0d1117',
  surface: '#161b22',
  surfaceElevated: '#1c2128',
  border: '#30363d',
  borderSubtle: '#21262d',
  textPrimary: '#e6edf3',
  textSecondary: '#8b949e',
  textMuted: '#6e7681',
  accentBlue: '#58a6ff',
  accentPurple: '#a371f7',
  contrib: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353']
};

/**
 * Escapes special XML characters for safe SVG text/attribute interpolation.
 * @param {string} value
 * @returns {string}
 */
export function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Deterministic pseudo-random generator (Mulberry32) so SVG grids stay stable across builds.
 * @param {number} seed
 * @returns {() => number}
 */
export function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Word-wraps a string into lines of at most `maxChars`.
 * @param {string} text
 * @param {number} maxChars
 * @returns {string[]}
 */
export function wrapText(text, maxChars) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

/**
 * Renders a subtle animated contribution-square background grid for a card.
 * @param {{ width: number, height: number, cell?: number, gap?: number, seed?: number, prefix?: string }} opts
 * @returns {string}
 */
export function renderContribBackdrop({
  width,
  height,
  cell = 11,
  gap = 4,
  seed = 42,
  prefix = 'bg'
}) {
  const rng = createRng(seed);
  const step = cell + gap;
  const cols = Math.floor((width - 24) / step);
  const rows = Math.floor((height - 24) / step);
  const startX = Math.floor((width - (cols * step - gap)) / 2);
  const startY = Math.floor((height - (rows * step - gap)) / 2);

  const rects = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const roll = rng();
      // Keep backdrop subtle so foreground text stays crisp
      let fill = '#161b22';
      let animClass = `${prefix}-c0`;
      if (roll > 0.94) {
        fill = '#006d32';
        animClass = `${prefix}-c2`;
      } else if (roll > 0.84) {
        fill = '#0e4429';
        animClass = `${prefix}-c1`;
      }
      const x = startX + c * step;
      const y = startY + r * step;
      const delay = (((c + r) % 7) * 0.45).toFixed(2);
      rects.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}" class="${animClass}" style="animation-delay:${delay}s"/>`
      );
    }
  }

  return `<g opacity="0.45">${rects.join('')}</g>`;
}

/**
 * Renders a 5-square GitHub contribution legend bar (Less [][][][][] More).
 * @param {number} x
 * @param {number} y
 * @param {number} size
 * @param {number} gap
 * @returns {string}
 */
export function renderContribLegend(x, y, size = 10, gap = 3) {
  return PALETTE.contrib
    .map((color, idx) => {
      const cx = x + idx * (size + gap);
      return `<rect x="${cx}" y="${y}" width="${size}" height="${size}" rx="2" fill="${color}" stroke="#30363d" stroke-width="0.6"/>`;
    })
    .join('');
}

/**
 * Converts avatar.jpg into a crisp contribution-square mosaic portrait.
 * @param {string} avatarPath
 * @param {number} originX
 * @param {number} originY
 * @param {number} gridSize
 * @param {number} cellSize
 * @param {number} gap
 * @returns {Promise<string>}
 */
export async function renderAvatarMosaic(
  avatarPath,
  originX,
  originY,
  gridSize = 22,
  cellSize = 7,
  gap = 2
) {
  const { data } = await sharp(avatarPath)
    .resize(gridSize, gridSize, { fit: 'cover', position: 'attention' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const step = cellSize + gap;
  const cells = [];

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const idx = (y * gridSize + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      // Perceived luminance normalized 0..1
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Map luminance to 5-level GitHub contribution green scale
      let color = '#0d1117';
      if (lum > 0.78) {
        color = '#39d353';
      } else if (lum > 0.58) {
        color = '#26a641';
      } else if (lum > 0.38) {
        color = '#006d32';
      } else if (lum > 0.2) {
        color = '#0e4429';
      } else {
        color = '#161b22';
      }

      const px = originX + x * step;
      const py = originY + y * step;
      const delay = ((x + y) * 0.05).toFixed(2);
      cells.push(
        `<rect x="${px}" y="${py}" width="${cellSize}" height="${cellSize}" rx="1.8" fill="${color}" class="avatar-cell" style="animation-delay:${delay}s"/>`
      );
    }
  }

  return `<g>${cells.join('')}</g>`;
}
