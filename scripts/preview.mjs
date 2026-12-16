import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function buildPreviewHtml(readmeContent) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GitHub Profile README Preview — Dark &amp; Light Themes</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      background: #010409;
      color: #e6edf3;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 24px;
      background: #161b22;
      border-bottom: 1px solid #30363d;
    }
    .topbar h1 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
    }
    .controls {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .btn {
      padding: 6px 12px;
      border-radius: 6px;
      border: 1px solid #30363d;
      background: #21262d;
      color: #e6edf3;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn.active {
      border-color: #39d353;
      color: #39d353;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      padding: 20px;
      max-width: 1840px;
      margin: 0 auto;
    }
    .grid.single {
      grid-template-columns: minmax(0, 940px);
      justify-content: center;
    }
    .pane {
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #30363d;
    }
    .pane.hidden {
      display: none;
    }
    .pane-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 16px;
      font-size: 12px;
      font-weight: 600;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    .pane.dark {
      background: #0d1117;
      color: #e6edf3;
      border-color: #30363d;
    }
    .pane.dark .pane-header {
      background: #161b22;
      border-bottom: 1px solid #30363d;
      color: #e6edf3;
    }
    .pane.light {
      background: #ffffff;
      color: #1f2328;
      border-color: #d0d7de;
    }
    .pane.light .pane-header {
      background: #f6f8fa;
      border-bottom: 1px solid #d0d7de;
      color: #1f2328;
    }
    .readme-body {
      padding: 24px;
    }
    .readme-body table {
      width: 100%;
      border-collapse: collapse;
      border-spacing: 0;
    }
    .readme-body td {
      padding: 6px;
      border: none;
    }
    .readme-body img {
      display: block;
      max-width: 100%;
      height: auto;
    }
    .readme-body a {
      text-decoration: none;
    }
    @media (max-width: 1100px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <h1>thevedantrajeshgawade8 / README.md — Local Preview</h1>
    <div class="controls">
      <button class="btn active" data-mode="both">Both Themes</button>
      <button class="btn" data-mode="dark">Dark Only</button>
      <button class="btn" data-mode="light">Light Only</button>
    </div>
  </header>

  <main id="grid" class="grid">
    <section id="pane-dark" class="pane dark">
      <div class="pane-header">
        <span>GitHub Dark Default (#0d1117)</span>
        <span>README.md</span>
      </div>
      <article class="readme-body">
        ${readmeContent}
      </article>
    </section>

    <section id="pane-light" class="pane light">
      <div class="pane-header">
        <span>GitHub Light Default (#ffffff)</span>
        <span>README.md</span>
      </div>
      <article class="readme-body">
        ${readmeContent}
      </article>
    </section>
  </main>

  <script>
    const grid = document.getElementById('grid');
    const darkPane = document.getElementById('pane-dark');
    const lightPane = document.getElementById('pane-light');
    const buttons = document.querySelectorAll('.btn[data-mode]');

    for (const btn of buttons) {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        for (const b of buttons) b.classList.toggle('active', b === btn);
        grid.classList.toggle('single', mode !== 'both');
        darkPane.classList.toggle('hidden', mode === 'light');
        lightPane.classList.toggle('hidden', mode === 'dark');
      });
    }
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/' || pathname === '/index.html') {
      const readme = await readFile(path.join(ROOT_DIR, 'README.md'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(buildPreviewHtml(readme));
      return;
    }

    const safeRel = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
    const filePath = path.join(ROOT_DIR, safeRel);
    if (!filePath.startsWith(ROOT_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const data = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`GitHub Profile README preview server running at http://localhost:${PORT}`);
});
