import fs from 'node:fs';                                        // ADDED
import path from 'node:path';
import express from 'express';
import usersRouter from './routes/users.router.ts';
import loginRouter from './routes/login.router.ts';
import boardsRouter from './routes/boards.router.ts';
import middleware from './utils/middleware.ts';
import { NotFoundError } from './errors/http.errors.ts';          // ADDED
import morgan from 'morgan';

const distPath = path.join(import.meta.dirname, '../dist');

const app = express();

if (process.env.NODE_ENV === 'dev') {
  app.use(morgan('dev'));
}

app.use(express.json());
app.use(middleware.tokenExtractor);

app.get('/api/health', (_req, res) => {                           // CHANGED: was app.get('/')
  res.send('ok');
});

app.use('/api/users', usersRouter);
app.use('/api/login', loginRouter);
app.use('/api/boards', boardsRouter);

// ADDED: any other /api path is a JSON 404, like every other API error
app.use('/api', () => {
  throw new NotFoundError('Unknown endpoint');
});

// CHANGED: only serve the frontend when the build exists (on Render, not in dev/tests)
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // Any other GET gets the React app, so React Router can handle the URL
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use(middleware.errorHandler);

export default app;