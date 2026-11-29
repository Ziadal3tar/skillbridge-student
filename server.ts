import { SET_RENDER_STATUS } from './src/app/services/render-status';
import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const publicOrigin = process.env['PUBLIC_ORIGIN'] ? new URL(process.env['PUBLIC_ORIGIN']).origin : undefined;
  const commonEngine = new CommonEngine({
    allowedHosts: publicOrigin ? [new URL(publicOrigin).hostname] : ['localhost', '127.0.0.1']
  });

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // Serve static files from /browser
  server.get('*.*', express.static(browserDistFolder, {
    maxAge: '1y'
  }));

  // All regular routes use the Angular engine
  server.get('*', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;
    if (!originalUrl.startsWith('/')) {
      res.sendStatus(400);
      return;
    }
    // Browser sessions live in per-tab storage. Private shells must not be cached.
    if (/^\/(dashboard|learn|quizzes|profile)(?:\/|$)/.test(req.path)) {
      res.set('Cache-Control', 'private, no-store');
    }

    commonEngine
      .render({
        bootstrap,
        inlineCriticalCss: false,
        documentFilePath: indexHtml,
        url: (publicOrigin || protocol + '://' + headers.host) + originalUrl,
        publicPath: browserDistFolder,
        providers: [{ provide: APP_BASE_HREF, useValue: baseUrl },
          { provide: SET_RENDER_STATUS, useValue: (status: number) => res.status(status) }],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;
}

function run(): void {
  const port = Number(process.env['PORT'] || 4000);
  const host = process.env['HOST'] || '127.0.0.1';

  // Start up the Node server
  const server = app();
  server.listen(port, host, () => {
    console.log(`Node Express server listening on http://${host}:${port}`);
  });
}

if (isMainModule(import.meta.url)) run();
