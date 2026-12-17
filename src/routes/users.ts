import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { db } from '../config/db';
import { validate } from '../middlewares/validate';
import { createUserSchema, updateUserSchema, updatePasswordSchema } from '../schemas/userSchema';
import { isUniqueViolation } from '../utils/db-errors';
import { authenticate } from '../middlewares/authenticate';
import { signupLimiter } from '../middlewares/rateLimit';
import { BCRYPT_COST } from '../config/bcrypt';

const router = Router();

router.post(
  '/',
  signupLimiter, validate(createUserSchema),
  async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    try {
      const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

      const result = await db.query(
        `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, name, email, created_at`,
        [name, email, passwordHash]
      );

      const user = result.rows[0];

      return res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.created_at,
      });
    } catch (error: unknown) {
      if (isUniqueViolation(error)) {
        return res.status(409).json({ error: 'Este email já está cadastrado' });
      }

      console.error('Erro ao criar usuário:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
);

router.patch('/me', authenticate, validate(updateUserSchema),
  async (req: Request, res: Response) => {
    const { name, email } = req.body

    try {
      const result = await db.query(
        `UPDATE users
            SET name = COALESCE($1, name),
            email = COALESCE($2, email)
            WHERE id = $3 
            RETURNING id, name, email, created_at
          `,
        [name ?? null, email ?? null, req.userId]

      );

      if (result.rowCount === 0) {
        return res.status(401).json({ error: 'Usuário não encontrado' });
      }

      const user = result.rows[0]

      return res.status(200).json({
        id: user.id,
        name: user.name,
        email: user.email,
        createAt: user.created_at,
      });



    } catch (error: unknown) {
      if (isUniqueViolation(error)) {
        return res.status(409).json({ error: 'Este email já está cadastrado' })
      }

      console.error('Erro ao atualizar usuário:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
)

router.patch('/me/password', authenticate, validate(updatePasswordSchema),
  async (req: Request, res: Response) => {

    const { current_password, new_password } = req.body;

    try {
      const result = await db.query(
        'SELECT password_hash from users WHERE id = $1',
        [req.userId]
      )

      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Usuário não encontrado' })
      }

      const isPasswordValid = await bcrypt.compare(
        current_password,
        result.rows[0].password_hash
      )

      if (!isPasswordValid) {
        return res.status(400).json({
          error: 'Dados inválidos',
          fields: { current_password: ['senha atual incorreta'] }
        })
      }

      const newPasswordHash = await bcrypt.hash(new_password, BCRYPT_COST);

      await db.query(
        'UPDATE users SET password_hash = $1 WHERE id = $2',
        [newPasswordHash, req.userId]
      )

      return res.status(204).send();


    } catch (error: unknown) {
      console.error('Erro ao atualizar senha:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' })
    }
  }


)

export default router;
