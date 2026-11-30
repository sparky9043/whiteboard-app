import express from 'express';
import usersRouter from './routes/users.router.ts';

const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
  res.send('ok');
});

app.use('/api/users', usersRouter);

export default app;
