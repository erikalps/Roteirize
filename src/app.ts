import 'dotenv/config';
import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import { db } from './config/db';
import usersRouter from './routes/users';
import authRouter from './routes/auth';
import { env } from './config/env';
import tripsRouter from './routes/trips';
import helmet from 'helmet';
import activitiesRouter from './routes/activities';


const app = express();



app.set('trust proxy', env.TRUST_PROXY);

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,
  })
);



app.use(express.json());
app.use('/users', usersRouter);
app.use('/auth', authRouter);
app.use('/trips', tripsRouter);
app.use('/trips/:tripId/activities', activitiesRouter);

app.get('/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (error) {
    console.error('DB connection error:', error);
    res.status(500).json({ status: 'error', db: 'disconnected' });
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'JSON inválido no corpo da requisição' })
    return
  }

  console.error('Erro não tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
};

app.use(errorHandler);

export default app;
