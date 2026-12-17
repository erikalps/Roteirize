import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(2, { error: 'Nome deve ter no mínimo 2 caracteres' })
  .max(50, {error:'Nome deve ter no máximo 50 caracteres'}),
  email: z
    .email({ error: 'Email inválido' })
    .transform((val) => val.toLowerCase().trim()),
  password: z
    .string()
    .min(8, { error: 'Senha deve ter pelo menos 8 caracteres' })
    .regex(/\d/, { error: 'Senha deve conter pelo menos 1 número' })
    .refine((val) => Buffer.byteLength(val, 'utf8') <= 72, {
      error: 'Senha muito longa',
    }),

});

export const updateUserSchema = createUserSchema
  .pick({ name: true, email: true })
  .partial()
  .refine((data) => data.name !== undefined || data.email !== undefined, {
    error: 'Envie pelo menos um campo para atualizar',
  });


export const updatePasswordSchema = z
  .object({
    current_password: z
      .string({ error: 'Senha atual é obrigatória' })
      .min(1, { error: 'Senha atual é obrigatória' }),
    new_password: createUserSchema.shape.password,
  })
  .refine((data) => data.new_password !== data.current_password, {
    error: 'A nova senha deve ser diferente da atual',
    path: ['new_password'],
  });

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
