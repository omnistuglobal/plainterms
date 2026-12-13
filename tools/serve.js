/* Local dev server. It does not reimplement anything: it builds the Worker with
   esbuild and hands every request to the Worker's own fetch handler, so what the
   browser tests locally is the same code that deploys. */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const dist = path.join(root, 'dist', 'worker.js');

if (!fs.existsSync(dist) || process.argv.includes('--build')) {
  execFileSync('npx', ['esbuild', 'worker.js', '--bundle', '--format=esm',
    '--loader:.html=text', '--outfile=dist/worker.js'], { cwd: root, stdio: 'inherit' });
}

const { default: worker } = await import(path.join(root, 'dist', 'worker.js'));
const PORT = process.env.PORT || 8080;

http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const url = `http://localhost:${PORT}${req.url}`;
  const request = new Request(url, {
    method: req.method,
    headers: req.headers,
    body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body
  });
  try {
    const response = await worker.fetch(request, { GEMINI_API_KEY: process.env.GEMINI_API_KEY });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end(String(e && e.stack || e));
  }
}).listen(PORT, () => console.log('http://localhost:' + PORT));
