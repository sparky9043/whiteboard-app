import express from 'express';
import usersRouter from './routes/users.router.ts';
import loginRouter from './routes/login.router.ts';
import boardsRouter from './routes/boards.router.ts';
import middleware from './utils/middleware.ts';
import morgan from 'morgan';

const app = express();

if (process.env.NODE_ENV === 'dev') {
  app.use(morgan('dev'));
}

app.use(express.static('dist'));

app.use(express.json());
app.use(middleware.tokenExtractor);

app.get('/', (_req, res) => {
  res.send('ok');
});

app.use('/api/users', usersRouter);
app.use('/api/login', loginRouter);
app.use('/api/boards', boardsRouter);

app.use(middleware.errorHandler);

export default app;
