import express from 'express';
import usersRouter from './routes/users.router.ts';
import loginRouter from './routes/login.router.ts';
import middleware from './utils/middleware.ts';
import morgan from 'morgan';

const app = express();

if (process.env.NODE_ENV === 'dev') {
  app.use(morgan('dev'));
}

app.use(express.json());


app.get('/', (_req, res) => {
  res.send('ok');
});

app.use('/api/users', usersRouter);
app.use('/api/login', loginRouter);

app.use(middleware.errorHandler);

export default app;
