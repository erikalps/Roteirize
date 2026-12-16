import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { db } from './config/db';
import usersRouter from './routes/users';
import authRouter from './routes/auth';
import { env } from './config/env';
import tripsRouter from './routes/trips';
import helmet from 'helmet';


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

app.get('/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (error) {
    console.error('DB connection error:', error);
    res.status(500).json({ status: 'error', db: 'disconnected' });
  }
});


// TEMPORÁRIO (#80): só para descobrir o valor do TRUST_PROXY no Render. Remover depois.
app.get('/ip', (req, res) => {
  res.json({
    ip: req.ip,
    forwardedFor: req.headers['x-forwarded-for'],
  });
});

export default app;
