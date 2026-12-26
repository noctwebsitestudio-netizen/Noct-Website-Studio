/**
 * NOCT WEBSITES - Local Development & Static File Server
 * 
 * Zero external dependencies. Runs directly with standard Node.js:
 *   node server.js
 * 
 * Features:
 * - Serves all HTML, CSS, JavaScript, and SVG assets with proper MIME types.
 * - Handles clean URLs (/services -> services.html, /work -> work.html, etc.).
 * - Provides server-side submission endpoint (/api/submissions) to persist
 *   customer inquiries into data/submissions.json.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env if present (built into Node.js v20+)
try {
  if (typeof process.loadEnvFile === 'function') {
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
      process.loadEnvFile(envPath);
    }
  }
} catch (e) {
  // Safe to proceed with defaults
}

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// MIME Types Map
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = parsedUrl.pathname;

  // Set CORS headers for local API flexibility
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // --- API ROUTES ---
  if (pathname === '/api/config') {
    // Expose only public client configuration; NEVER expose service_role or DB passwords!
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      supabaseUrl: process.env.SUPABASE_URL || '',
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ''
    }));
    return;
  }

  if (pathname === '/api/submissions') {
    if (req.method === 'GET') {
      try {
        if (!fs.existsSync(SUBMISSIONS_FILE)) {
          fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify([], null, 2));
        }
        const data = fs.readFileSync(SUBMISSIONS_FILE, 'utf-8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to read submissions' }));
      }
      return;
    }

    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const submission = JSON.parse(body);
          let currentList = [];
          if (fs.existsSync(SUBMISSIONS_FILE)) {
            const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf-8');
            currentList = raw ? JSON.parse(raw) : [];
          }
          currentList.unshift(submission);
          fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(currentList, null, 2));

          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, message: 'Submission saved to server', id: submission.id }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
        }
      });
      return;
    }
  }

  // --- STATIC FILE SERVING ---
  if (pathname === '/') {
    pathname = '/index.html';
  }

  // Clean URL resolution: /services -> /services.html
  let filePath = path.join(__dirname, pathname);
  if (!path.extname(filePath)) {
    if (fs.existsSync(filePath + '.html')) {
      filePath += '.html';
    }
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Serve 404 page if static file not found
      const notFoundPath = path.join(__dirname, '404.html');
      fs.readFile(notFoundPath, (err404, content404) => {
        if (!err404) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(content404);
        } else {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('404 Not Found');
        }
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Server Error');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  NOCT WEBSITES - Local Development Server Running`);
  console.log(`  URL: http://localhost:${PORT}`);
  console.log(`  Owner Portal: http://localhost:${PORT}/admin.html`);
  console.log(`======================================================\n`);
});
