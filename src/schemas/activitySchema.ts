import {nullish, z} from 'zod'

const activityFields = z.object({
    title: z
        .string()
        .min(2, {error: 'Título é obrigatório'})
        .max(120, {error: 'Título deve ter no máximo 120 caracters'}),
    date:z.iso.date({error:'Data inválida'}),
        start_time: z.iso
        .time({precision:-1, error:'Horário inválido'})
        .nullish(),
    
    notes: z
        .string()
        .max(1000, {error: 'Notas devem ter no máximo 1000 caracteres'})
        .nullish(),

})

export const createActivitySchema = activityFields;

export const updateActivitySchema = activityFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'Envie ao menos um campo para atualizar',
  });

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
export type UpdateActivityInput = z.infer<typeof updateActivitySchema>;

