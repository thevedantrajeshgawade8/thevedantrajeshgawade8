import { resolveIcon } from './icons.mjs';
import {
  PALETTE,
  escapeXml,
  renderContribBackdrop,
  renderContribLegend,
  wrapText
} from './svg-utils.mjs';

const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const FONT_MONO =
  "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

function cardShell({ width, height, prefix, seed, children }) {
  const backdrop = renderContribBackdrop({
    width,
    height,
    cell: 12,
    gap: 4,
    seed,
    prefix
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <style>
    .${prefix}-c0 { animation: ${prefix}-breathe0 6s ease-in-out infinite; }
    .${prefix}-c1 { animation: ${prefix}-breathe1 5s ease-in-out infinite; }
    .${prefix}-c2 { animation: ${prefix}-breathe2 4.2s ease-in-out infinite; }
    .${prefix}-pulse { animation: ${prefix}-dot 2.4s ease-in-out infinite; }
    .${prefix}-fade { animation: ${prefix}-appear 0.7s ease-out both; }
    .avatar-cell { animation: ${prefix}-shimmer 5.5s ease-in-out infinite; }
    @keyframes ${prefix}-breathe0 {
      0%, 100% { opacity: 0.35; }
      50% { opacity: 0.65; }
    }
    @keyframes ${prefix}-breathe1 {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 0.9; }
    }
    @keyframes ${prefix}-breathe2 {
      0%, 100% { opacity: 0.55; }
      50% { opacity: 1; }
    }
    @keyframes ${prefix}-dot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; }
    }
    @keyframes ${prefix}-appear {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes ${prefix}-shimmer {
      0%, 100% { opacity: 0.92; }
      50% { opacity: 1; }
    }
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="1"/>
  ${backdrop}
  <rect x="12" y="12" width="${width - 24}" height="${height - 24}" rx="9" fill="${PALETTE.surface}" fill-opacity="0.88" stroke="${PALETTE.borderSubtle}" stroke-width="1"/>
  ${children}
</svg>`;
}

/**
 * Hero card: Contribution-square portrait + identity, role, location, current focus.
 */
export function buildHeroCard(config, avatarMosaic) {
  const { profile } = config;
  const width = 880;
  const height = 310;

  // 20x20 grid of 7px cells + 2px gap = 178px square
  const portraitBoxSize = 214;
  const portraitX = 36;
  const portraitY = 49;

  const rightX = 276;
  const focusLines = wrapText(profile.focus, 56);

  // Decorative contribution-square header accent
  const accentSquares = [0, 1, 2, 3, 4]
    .map((i) => {
      const color = PALETTE.contrib[i];
      return `<rect x="${rightX + i * 14}" y="98" width="10" height="10" rx="2" fill="${color}" class="hero-c${i % 3}" style="animation-delay:${(i * 0.25).toFixed(2)}s"/>`;
    })
    .join('');

  const learningChips = profile.learning
    .map((topic, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const chipX = rightX + col * 190;
      const chipY = 216 + row * 28;
      const dotColor = PALETTE.contrib[2 + (idx % 3)];
      return `
        <g>
          <rect x="${chipX}" y="${chipY}" width="180" height="22" rx="5" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="0.9"/>
          <rect x="${chipX + 8}" y="${chipY + 6}" width="10" height="10" rx="2" fill="${dotColor}" class="hero-c${idx % 3}" style="animation-delay:${(idx * 0.3).toFixed(2)}s"/>
          <text x="${chipX + 25}" y="${chipY + 15}" font-family="${FONT_MONO}" font-size="11" fill="${PALETTE.textPrimary}">${escapeXml(topic)}</text>
        </g>`;
    })
    .join('');

  return cardShell({
    width,
    height,
    prefix: 'hero',
    seed: 101,
    children: `
      <!-- Portrait Frame -->
      <rect x="${portraitX}" y="${portraitY}" width="${portraitBoxSize}" height="${portraitBoxSize}" rx="10" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="1"/>
      ${avatarMosaic}
      <rect x="${portraitX + 10}" y="${portraitY + portraitBoxSize - 24}" width="192" height="18" rx="4" fill="${PALETTE.surface}" fill-opacity="0.9" stroke="${PALETTE.borderSubtle}" stroke-width="0.8"/>
      <rect x="${portraitX + 16}" y="${portraitY + portraitBoxSize - 19}" width="8" height="8" rx="2" fill="#39d353" class="hero-pulse"/>
      <text x="${portraitX + 30}" y="${portraitY + portraitBoxSize - 11.5}" font-family="${FONT_MONO}" font-size="10" fill="${PALETTE.textSecondary}">${escapeXml(profile.username)}</text>

      <!-- Breadcrumb & Status -->
      <rect x="${rightX}" y="38" width="9" height="9" rx="2" fill="#39d353" class="hero-pulse"/>
      <text x="${rightX + 16}" y="46" font-family="${FONT_MONO}" font-size="12" fill="${PALETTE.textSecondary}">${escapeXml(profile.username)} / <tspan fill="${PALETTE.textPrimary}">README.md</tspan></text>

      <rect x="698" y="32" width="146" height="22" rx="5" fill="${PALETTE.bg}" stroke="#26a641" stroke-width="0.9"/>
      <rect x="707" y="38" width="9" height="9" rx="2" fill="#39d353" class="hero-pulse"/>
      <text x="722" y="47" font-family="${FONT_MONO}" font-size="10.5" fill="#39d353">AI BUILDER MODE</text>

      <!-- Display Name -->
      <text x="${rightX}" y="86" font-family="${FONT_SANS}" font-size="34" font-weight="800" letter-spacing="2" fill="${PALETTE.textPrimary}">${escapeXml(profile.displayName)}</text>
      ${accentSquares}
      <text x="${rightX + 78}" y="107" font-family="${FONT_MONO}" font-size="11.5" fill="${PALETTE.textSecondary}">${escapeXml(profile.location)}</text>

      <!-- Role -->
      <text x="${rightX}" y="136" font-family="${FONT_SANS}" font-size="15.5" font-weight="600" fill="#39d353">${escapeXml(profile.role)}</text>

      <!-- Current Focus -->
      <text x="${rightX}" y="160" font-family="${FONT_MONO}" font-size="11" fill="${PALETTE.textMuted}">CURRENT FOCUS</text>
      ${focusLines
        .map(
          (line, idx) =>
            `<text x="${rightX}" y="${178 + idx * 17}" font-family="${FONT_SANS}" font-size="13" fill="${PALETTE.textPrimary}">${escapeXml(line)}</text>`
        )
        .join('')}

      <!-- Learning Matrix -->
      <text x="${rightX}" y="208" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textMuted}">LEARNING STACK</text>
      ${learningChips}
    `
  });
}

/**
 * About Me as Git Commits card (newest first).
 */
export function buildAboutCommitsCard(config) {
  const width = 880;
  const height = 330;
  const commits = config.commits;

  const railX = 48;
  const startY = 82;
  const rowStep = 56;

  // Vertical contribution-square rail segments
  const railSquares = [];
  for (let y = startY + 8; y < startY + (commits.length - 1) * rowStep; y += 11) {
    railSquares.push(
      `<rect x="${railX - 2}" y="${y}" width="4" height="7" rx="1.5" fill="#21262d"/>`
    );
  }

  const commitRows = commits
    .map((commit, idx) => {
      const y = startY + idx * rowStep;
      const nodeColor = PALETTE.contrib[4 - Math.min(idx, 3)];
      const isHead = idx === 0;
      const lines = wrapText(commit.message, 68);

      return `
        <g class="commits-fade" style="animation-delay:${(idx * 0.12).toFixed(2)}s">
          <!-- Commit node as contribution square -->
          <rect x="${railX - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="${nodeColor}" stroke="${PALETTE.bg}" stroke-width="2" class="${isHead ? 'commits-pulse' : ''}"/>
          <!-- Horizontal square connector -->
          <rect x="${railX + 12}" y="${y - 2}" width="6" height="4" rx="1" fill="#30363d"/>
          <!-- Hash badge -->
          <rect x="${railX + 24}" y="${y - 11}" width="68" height="22" rx="4" fill="${PALETTE.bg}" stroke="${isHead ? '#26a641' : PALETTE.border}" stroke-width="0.9"/>
          <text x="${railX + 58}" y="${y + 4}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="${isHead ? '#39d353' : PALETTE.accentBlue}">${escapeXml(commit.hash)}</text>
          <!-- Branch tag -->
          <rect x="${railX + 100}" y="${y - 11}" width="92" height="22" rx="4" fill="${PALETTE.bg}" stroke="${PALETTE.borderSubtle}" stroke-width="0.9"/>
          <text x="${railX + 146}" y="${y + 4}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textSecondary}">${escapeXml(commit.tag)}</text>
          <!-- Commit message -->
          ${lines
            .map(
              (line, lIdx) =>
                `<text x="${railX + 206}" y="${y + 4 + lIdx * 16}" font-family="${FONT_SANS}" font-size="13.5" font-weight="${isHead ? '600' : '400'}" fill="${PALETTE.textPrimary}">${escapeXml(line)}</text>`
            )
            .join('')}
        </g>`;
    })
    .join('');

  return cardShell({
    width,
    height,
    prefix: 'commits',
    seed: 202,
    children: `
      <!-- Header -->
      <rect x="36" y="34" width="12" height="12" rx="2.5" fill="#39d353" class="commits-pulse"/>
      <text x="56" y="45" font-family="${FONT_MONO}" font-size="13" font-weight="700" fill="${PALETTE.textPrimary}">ABOUT ME — GIT COMMIT LOG</text>
      <text x="844" y="45" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${PALETTE.textSecondary}">git log --oneline --graph (newest first)</text>
      <line x1="36" y1="58" x2="844" y2="58" stroke="${PALETTE.borderSubtle}" stroke-width="1"/>

      ${railSquares.join('')}
      ${commitRows}

      <!-- Footer legend -->
      <text x="36" y="299" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textMuted}">4 commits in engineering journey</text>
      <text x="738" y="299" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textMuted}">Less</text>
      ${renderContribLegend(770, 290, 10, 3)}
      <text x="836" y="299" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textMuted}">More</text>
    `
  });
}

/**
 * Tech Stack card: 16 tools in a 4x4 contribution-square grid.
 */
export function buildTechStackCard(config) {
  const width = 880;
  const height = 384;
  const items = config.techStack;

  const cols = 4;
  const tileW = 194;
  const tileH = 64;
  const gapX = 12;
  const gapY = 12;
  const startX = 34;
  const startY = 74;

  const tiles = items
    .map((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (tileW + gapX);
      const y = startY + row * (tileH + gapY);
      const { path, isStroke } = resolveIcon(item.icon);
      const levelColor = PALETTE.contrib[1 + (idx % 4)];

      const iconSvg = isStroke
        ? `<path d="${path}" fill="none" stroke="${escapeXml(item.color)}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${path}" fill="${escapeXml(item.color)}"/>`;

      // 3-square contribution meter per tile
      const meter = [0, 1, 2]
        .map((m) => {
          const filled = m <= (idx % 3);
          return `<rect x="${x + tileW - 38 + m * 10}" y="${y + 10}" width="7" height="7" rx="1.5" fill="${filled ? levelColor : '#21262d'}"/>`;
        })
        .join('');

      return `
        <g class="tech-fade" style="animation-delay:${(idx * 0.05).toFixed(2)}s">
          <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="1"/>
          <rect x="${x + 12}" y="${y + 14}" width="36" height="36" rx="7" fill="${PALETTE.surface}" stroke="${PALETTE.borderSubtle}" stroke-width="0.9"/>
          <g transform="translate(${x + 19}, ${y + 21}) scale(0.92)">
            ${iconSvg}
          </g>
          <text x="${x + 58}" y="${y + 37}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${PALETTE.textPrimary}">${escapeXml(item.name)}</text>
          ${meter}
        </g>`;
    })
    .join('');

  return cardShell({
    width,
    height,
    prefix: 'tech',
    seed: 303,
    children: `
      <rect x="34" y="32" width="12" height="12" rx="2.5" fill="#26a641" class="tech-pulse"/>
      <text x="54" y="43" font-family="${FONT_MONO}" font-size="13" font-weight="700" fill="${PALETTE.textPrimary}">TECH STACK — CONTRIBUTION MATRIX</text>
      <text x="846" y="43" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${PALETTE.textSecondary}">${items.length} tools &amp; domains</text>
      <line x1="34" y1="56" x2="846" y2="56" stroke="${PALETTE.borderSubtle}" stroke-width="1"/>
      ${tiles}
    `
  });
}

/**
 * Individual clickable Project card (430x215).
 */
export function buildProjectCard(project, index) {
  const width = 430;
  const height = 215;
  const prefix = `proj${index + 1}`;

  const descLines = wrapText(project.description, 46);
  const accentColors = ['#39d353', '#58a6ff', '#26a641', '#a371f7'];
  const accent = accentColors[index % accentColors.length];

  // Top-right 4-square contribution badge
  const cornerSquares = [0, 1, 2, 3]
    .map((i) => {
      const c = i === 3 ? accent : PALETTE.contrib[1 + i];
      return `<rect x="${width - 78 + i * 12}" y="30" width="9" height="9" rx="2" fill="${c}" class="${prefix}-c${i % 3}" style="animation-delay:${(i * 0.2).toFixed(2)}s"/>`;
    })
    .join('');

  // Tech pills
  let pillCursorX = 28;
  const techPills = project.technologies
    .map((tech, idx) => {
      const pillW = Math.max(58, tech.length * 7.5 + 26);
      const x = pillCursorX;
      pillCursorX += pillW + 8;
      const dotColor = PALETTE.contrib[2 + (idx % 3)];
      return `
        <g>
          <rect x="${x}" y="138" width="${pillW}" height="22" rx="5" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="0.9"/>
          <rect x="${x + 8}" y="145" width="8" height="8" rx="2" fill="${dotColor}"/>
          <text x="${x + 21}" y="153" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textPrimary}">${escapeXml(tech)}</text>
        </g>`;
    })
    .join('');

  return cardShell({
    width,
    height,
    prefix,
    seed: 400 + index * 17,
    children: `
      <!-- Header -->
      <rect x="28" y="29" width="11" height="11" rx="2.5" fill="${accent}" class="${prefix}-pulse"/>
      <text x="47" y="39" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textSecondary}">PROJECT 0${index + 1}</text>
      ${cornerSquares}

      <!-- Title & Subtitle -->
      <text x="28" y="68" font-family="${FONT_SANS}" font-size="20" font-weight="700" fill="${PALETTE.textPrimary}">${escapeXml(project.name)}</text>
      <text x="28" y="88" font-family="${FONT_MONO}" font-size="11.5" fill="${accent}">${escapeXml(project.subtitle)}</text>

      <!-- Description -->
      ${descLines
        .map(
          (line, idx) =>
            `<text x="28" y="${112 + idx * 17}" font-family="${FONT_SANS}" font-size="13" fill="${PALETTE.textSecondary}">${escapeXml(line)}</text>`
        )
        .join('')}

      <!-- Tech Pills -->
      ${techPills}

      <!-- Footer -->
      <line x1="28" y1="173" x2="${width - 28}" y2="173" stroke="${PALETTE.borderSubtle}" stroke-width="1"/>
      <text x="28" y="191" font-family="${FONT_MONO}" font-size="10.5" fill="${PALETTE.textMuted}">GitHub Repository</text>
      <text x="${width - 28}" y="191" text-anchor="end" font-family="${FONT_MONO}" font-size="11" font-weight="600" fill="${accent}">Open Repo -&gt;</text>
    `
  });
}

/**
 * Individual clickable Social Link card (430x76).
 */
export function buildSocialCard(social, index) {
  const width = 430;
  const height = 76;
  const prefix = `soc${index + 1}`;
  const { path, isStroke } = resolveIcon(social.icon);

  const iconSvg = isStroke
    ? `<path d="${path}" fill="none" stroke="${escapeXml(social.accent)}" stroke-width="1.8"/>`
    : `<path d="${path}" fill="${escapeXml(social.accent)}"/>`;

  return cardShell({
    width,
    height,
    prefix,
    seed: 500 + index * 29,
    children: `
      <rect x="24" y="20" width="36" height="36" rx="7" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="1"/>
      <g transform="translate(31, 27) scale(0.92)">
        ${iconSvg}
      </g>
      <text x="72" y="35" font-family="${FONT_SANS}" font-size="14.5" font-weight="700" fill="${PALETTE.textPrimary}">${escapeXml(social.label)}</text>
      <text x="72" y="52" font-family="${FONT_MONO}" font-size="11" fill="${PALETTE.textSecondary}">${escapeXml(social.handle)}</text>
      <rect x="${width - 96}" y="27" width="72" height="22" rx="5" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="0.9"/>
      <text x="${width - 60}" y="42" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${escapeXml(social.accent)}">Connect</text>
    `
  });
}

/**
 * Animated contribution-wave footer banner (880x72).
 */
export function buildFooterCard(config) {
  const width = 880;
  const height = 72;

  const waveSquares = Array.from({ length: 34 }, (_, i) => {
    const x = 36 + i * 14;
    const shade = PALETTE.contrib[1 + ((i * 3) % 4)];
    const delay = ((i % 9) * 0.2).toFixed(2);
    return `<rect x="${x}" y="30" width="10" height="10" rx="2" fill="${shade}" class="foot-c${i % 3}" style="animation-delay:${delay}s"/>`;
  }).join('');

  return cardShell({
    width,
    height,
    prefix: 'foot',
    seed: 606,
    children: `
      ${waveSquares}
      <text x="844" y="40" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" fill="${PALETTE.textSecondary}">${escapeXml(config.profile.displayName)} • ${escapeXml(config.profile.location)} • Built with Node.js &amp; SVG</text>
    `
  });
}
