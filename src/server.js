import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data:",
      "connect-src 'self'"
    ].join('; ')
  );
}

/**
 * Resolves a request pathname safely within publicDir, preventing directory traversal.
 */
export function resolveStaticPath(publicDir, requestPath) {
  const cleanPath = (requestPath || '/').split('?')[0];
  let decoded;
  try {
    decoded = decodeURIComponent(cleanPath);
  } catch {
    return null;
  }

  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const resolved = path.resolve(publicDir, relative);
  const rootWithSep = publicDir.endsWith(path.sep) ? publicDir : `${publicDir}${path.sep}`;

  if (resolved !== publicDir && !resolved.startsWith(rootWithSep)) {
    return null;
  }
  return resolved;
}

function matchesIfNoneMatch(header, etag) {
  if (typeof header !== 'string') {
    return false;
  }
  return header.split(',').some((candidate) => {
    const tag = candidate.trim();
    return tag === '*' || tag.replace(/^W\//, '') === etag;
  });
}

export function createServer({ publicDir = DEFAULT_PUBLIC_DIR } = {}) {
  const normalizedRoot = path.resolve(publicDir);

  return http.createServer(async (req, res) => {
    applySecurityHeaders(res);

    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    const rawPath = (req.url || '/').split('?')[0];
    if (rawPath === '/api/health') {
      const payload = JSON.stringify({ status: 'ok', service: 'asadullah-site' });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(method === 'HEAD' ? undefined : payload);
      return;
    }

    let filePath = resolveStaticPath(normalizedRoot, rawPath);
    if (!filePath) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    try {
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
    } catch {
      const hasExtension = path.extname(filePath) !== '';
      if (hasExtension) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      filePath = path.join(normalizedRoot, 'index.html');
    }

    try {
      const body = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const etag = `"${crypto.createHash('sha1').update(body).digest('hex')}"`;

      if (matchesIfNoneMatch(req.headers['if-none-match'], etag)) {
        res.writeHead(304);
        res.end();
        return;
      }

      res.writeHead(200, {
        'Content-Type': contentType,
        'ETag': etag,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
      });
      res.end(method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    }
  });
}

const MAX_PORT_ATTEMPTS = 20;

/**
 * Starts the HTTP server, optionally falling back to consecutive ports when PORT is unset.
 */
export function startServer({
  host = '127.0.0.1',
  port = 3000,
  allowPortFallback = true,
  publicDir = DEFAULT_PUBLIC_DIR
} = {}) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    return Promise.reject(new Error(`Invalid port: ${port}`));
  }

  const server = createServer({ publicDir });

  return new Promise((resolve, reject) => {
    let attempts = 0;

    const tryListen = (candidatePort) => {
      const onError = (err) => {
        server.off('listening', onListening);
        const canRetry =
          err.code === 'EADDRINUSE' &&
          allowPortFallback &&
          candidatePort > 0 &&
          candidatePort < 65535 &&
          attempts < MAX_PORT_ATTEMPTS;

        if (canRetry) {
          attempts += 1;
          const nextPort = candidatePort + 1;
          console.warn(`Port ${candidatePort} is already in use; trying port ${nextPort}...`);
          tryListen(nextPort);
          return;
        }
        reject(err);
      };

      const onListening = () => {
        server.off('error', onError);
        const addr = server.address();
        const boundPort = typeof addr === 'object' && addr ? addr.port : candidatePort;
        resolve({ server, host, port: boundPort });
      };

      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(candidatePort, host);
    };

    tryListen(port);
  });
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  const host = process.env.HOST || '127.0.0.1';
  const hasExplicitPort = process.env.PORT !== undefined && process.env.PORT !== '';
  const port = hasExplicitPort ? Number(process.env.PORT) : 3000;

  startServer({ host, port, allowPortFallback: !hasExplicitPort })
    .then(({ host: boundHost, port: boundPort }) => {
      console.log(`Personal site running at http://${boundHost}:${boundPort}`);
    })
    .catch((err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Run with another port, e.g. PORT=${port + 1} node src/server.js`);
      } else {
        console.error(`Failed to start server: ${err.message}`);
      }
      process.exit(1);
    });
}
