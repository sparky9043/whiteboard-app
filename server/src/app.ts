import express from 'express';
import usersRouter from './routes/users.router.ts';
import middleware from './utils/middleware.ts';

const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
  res.send('ok');
});

app.use('/api/users', usersRouter);

app.use(middleware.errorHandler);

export default app;
