import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildAboutCommitsCard,
  buildFooterCard,
  buildHeroCard,
  buildProjectCard,
  buildSocialCard,
  buildTechStackCard
} from './cards.mjs';
import { renderAvatarMosaic } from './svg-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');

function buildReadme(config) {
  const projectRows = [];
  for (let i = 0; i < config.projects.length; i += 2) {
    const pair = config.projects.slice(i, i + 2);
    const cells = pair
      .map(
        (proj) =>
          `    <td align="center" width="50%">\n      <a href="${proj.url}">\n        <img src="./assets/${proj.id}.svg" alt="${proj.name}" width="100%" />\n      </a>\n    </td>`
      )
      .join('\n');
    projectRows.push(`  <tr>\n${cells}\n  </tr>`);
  }

  const socialCells = config.socials
    .map(
      (soc) =>
        `    <td align="center" width="50%">\n      <a href="${soc.url}">\n        <img src="./assets/social-${soc.id}.svg" alt="${soc.label}" width="100%" />\n      </a>\n    </td>`
    )
    .join('\n');

  return `<div align="center">

<img src="./assets/hero.svg" alt="${config.profile.displayName} - ${config.profile.role}" width="100%" />

<br />

<img src="./assets/about-commits.svg" alt="About Me - Git Commit Log" width="100%" />

<br />

<img src="./assets/tech-stack.svg" alt="Tech Stack Contribution Matrix" width="100%" />

<br />

<table>
${projectRows.join('\n')}
</table>

<br />

<table>
  <tr>
${socialCells}
  </tr>
</table>

<br />

<img src="./assets/footer.svg" alt="${config.profile.displayName} Footer" width="100%" />

</div>
`;
}

async function main() {
  const rawConfig = await readFile(path.join(ROOT_DIR, 'config.json'), 'utf8');
  const config = JSON.parse(rawConfig);

  await mkdir(ASSETS_DIR, { recursive: true });

  const avatarFullPath = path.resolve(ROOT_DIR, config.profile.avatarPath);
  const avatarMosaic = await renderAvatarMosaic(avatarFullPath, 53, 56, 20, 7, 2);

  const outputs = [
    ['hero.svg', buildHeroCard(config, avatarMosaic)],
    ['about-commits.svg', buildAboutCommitsCard(config)],
    ['tech-stack.svg', buildTechStackCard(config)],
    ...config.projects.map((proj, idx) => [
      `${proj.id}.svg`,
      buildProjectCard(proj, idx)
    ]),
    ...config.socials.map((soc, idx) => [
      `social-${soc.id}.svg`,
      buildSocialCard(soc, idx)
    ]),
    ['footer.svg', buildFooterCard(config)]
  ];

  for (const [filename, content] of outputs) {
    await writeFile(path.join(ASSETS_DIR, filename), content, 'utf8');
  }

  await writeFile(path.join(ROOT_DIR, 'README.md'), buildReadme(config), 'utf8');

  console.log(`Generated ${outputs.length} SVG cards in ./assets and updated README.md`);
}

main().catch((err) => {
  console.error('Failed to generate profile README:', err);
  process.exitCode = 1;
});
