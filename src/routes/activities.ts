import { Router, Request, Response } from 'express';
import { db } from '../config/db';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import { createActivitySchema, updateActivitySchema } from '../schemas/activitySchema';
import {
  isInvalidTextRepresentation,
  isCheckViolation,
} from '../utils/db-errors';

type ActivityRow = {
  id: string;
  trip_id: string;
  title: string;
  date: string;
  start_time: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
};

function toActivityResponse(activity: ActivityRow) {
  return {
    id: activity.id,
    tripId: activity.trip_id,
    title: activity.title,
    date: activity.date,
    startTime: activity.start_time?.slice(0, 5) ?? null,
    notes: activity.notes,
    create_at: activity.created_at,
    updated_at: activity.updated_at,
  };
}

const router = Router({ mergeParams: true });

router.post(
  '/',
  authenticate,
  validate(createActivitySchema),
  async (req: Request, res: Response) => {
    const { tripId } = req.params;
    const { title, date, start_time, notes } = req.body;

    try {
      const tripResult = await db.query(
        `SELECT start_date, end_date FROM trips 
                 WHERE id = $1 AND user_id = $2 `,
        [tripId, req.userId]
      );

      if (tripResult.rows.length === 0) {
        return res.status(404).json({ error: 'viagem não encontrada' });
      }

      const trip = tripResult.rows[0];

      if (date < trip.start_date || date > trip.end_date) {
        return res.status(400).json({
          error: 'Dados inválidos',
          fields: { date: ['A data deve estar dentro do período de viagem'] },
        });
      }

      const activityResult = await db.query(
        `INSERT INTO activities (trip_id, title, date, start_time, notes)
                 VALUES($1, $2, $3, $4, $5)
                 RETURNING id, trip_id, title, date, start_time, notes, created_at, updated_at
                `,
        [tripId, title, date, start_time ?? null, notes ?? null]
      );

      return res.status(201).json(toActivityResponse(activityResult.rows[0]));
    } catch (error: unknown) {
      if (isInvalidTextRepresentation(error)) {
        return res.status(404).json({ error: 'Viagem não encontrada' });
      }
      console.error('Erro ao criar atividade', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
);

router.get('/', authenticate, async (req: Request, res: Response) => {
  const { tripId } = req.params;
  try {
    const tripResult = await db.query(
      `SELECT id FROM trips WHERE id = $1 AND user_id = $2`,
      [tripId, req.userId]
    );

    if (tripResult.rows.length === 0) {
      return res.status(404).json({ error: 'Viagem não encontrada' });
    }

    const activitiesResult = await db.query(
      `SELECT id, trip_id, title, date, start_time, notes, created_at, updated_at
        FROM activities
        WHERE trip_id = $1
        ORDER BY date, start_time NULLS LAST, created_at, id
            `,
      [tripId]
    );

    return res.status(200).json(activitiesResult.rows.map(toActivityResponse));
  } catch (error: unknown) {
    if (isInvalidTextRepresentation(error)) {
      return res.status(404).json({ error: 'Viagem não encontrada' });
    }

    console.error('Erro ao listar atividades:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

router.delete('/:activityId', authenticate, async(req:Request, res:Response)=>{
    const{tripId, activityId} = req.params;

    try {
        const tripResult = await db.query(
            `SELECT id FROM trips WHERE id = $1 AND  user_id = $2`,
            [tripId, req.userId]
        );

        if(tripResult.rows.length === 0){
            return res.status(404).json({error:'Viagem não encontrada'})
        }

        const result =await db.query(
            `DELETE FROM activities
            WHERE trip_id = $1 AND  id = $2`,
            [tripId,activityId]
        )

        if(result.rowCount === 0){
            return res.status(404).json({error:'Atividade não encontrada'})
        }

        return res.status(204).send();

    } catch (error) {
        if (isInvalidTextRepresentation(error)) {
            return res.status(404).json({ error: 'Viagem não encontrada' })
        }

        console.error('Erro ao excluir viagem', error);
        return res.status(500).json({ error: 'Erro interno de servidor' })
    }
})

router.patch('/:activityId', authenticate, validate(updateActivitySchema), async(req:Request, res:Response)=>{
    const { tripId, activityId } = req.params;
    const { title, date, start_time, notes} = req.body;

    try {
        
        const tripResult = await db.query(  
            `SELECT start_date, end_date FROM trips WHERE id = $1 AND user_id = $2`,
            [tripId, req.userId] 
        )
        
        if(tripResult.rows.length === 0){
            return res.status(404).json({error: 'Viagem não encontrada'})
        }
        
        const trip = tripResult.rows[0];

        if (date && (date < trip.start_date || date > trip.end_date)) {
             return res.status(400).json({
             error: 'Dados inválidos',
            fields: { date: ['A data deve estar dentro do período da viagem'] },
        });
      }


        const updateResult = await db.query(
            `UPDATE activities
            SET title = COALESCE($1, title),
             date = COALESCE($2, date),
             start_time = CASE WHEN $3::boolean THEN $4 ELSE start_time END,
             notes = CASE WHEN $5::boolean THEN $6 ELSE notes END,
             updated_at = NOW()
             WHERE id = $7 AND trip_id = $8
             RETURNING id, trip_id, title, date, start_time, notes, created_at, updated_at`,
            [title ?? null,date ?? null,'start_time' in req.body,start_time ?? null,'notes' in req.body,notes ?? null,activityId,tripId,]
        );
        
        if(updateResult.rowCount === 0){
            return res.status(404).json({error: 'Atividade não realizada'})
        }

        return res.status(200).json(toActivityResponse(updateResult.rows[0]))
    } 
    catch (error) {
         if (isInvalidTextRepresentation(error)) {
            return res.status(404).json({ error: 'Atividade não encontrada' })

            }
             console.error('erro ao atualizar viagem', error);
            return res.status(500).json({ error: 'Erro interno de servidor' })
    }
} )

export default router;
