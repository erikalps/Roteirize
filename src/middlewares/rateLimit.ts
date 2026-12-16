import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
const isTest = process.env.NODE_ENV === 'test';

export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: isTest ? 100 : 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de cadastro. Tente novamente mais tarde.' },
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: isTest ? 100 : 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de login. Tente novamente mais tarde.' },
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const ip = ipKeyGenerator(req.ip ?? '');
    const email = String(req.body?.email ?? '').toLowerCase().trim();
    return `${ip}:${email}`;
  },
});