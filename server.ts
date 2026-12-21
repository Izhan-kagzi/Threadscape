import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getProviderStatus, queryDiscoveryProvider } from './server/discovery';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveDistDir(): string {
  const adjacent = path.resolve(__dirname, 'dist');
  if (fs.existsSync(adjacent)) return adjacent;
  const fromParent = path.resolve(__dirname, '../dist');
  if (fs.existsSync(fromParent)) return fromParent;
  return path.resolve(process.cwd(), 'dist');
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // Report provider availability as booleans only (never exposes key values)
  app.get('/api/discovery/status', (_req: Request, res: Response) => {
    res.json(getProviderStatus());
  });

  // Strict allowlisted proxy endpoints for supported image providers
  app.get('/api/discovery/:provider', async (req: Request, res: Response) => {
    const { status, body } = await queryDiscoveryProvider(req.params.provider, {
      category: req.query.category,
      q: req.query.q,
      page: req.query.page,
      per_page: req.query.per_page,
    });
    res.status(status).json(body);
  });

  // Never fall through unknown API routes to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = resolveDistDir();

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Threadscape server listening on http://0.0.0.0:${port}`);
  });
}

void createApp();
