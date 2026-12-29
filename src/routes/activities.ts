import {Router, Request, Response} from 'express'
import { db } from '../config/db'
import { authenticate } from '../middlewares/authenticate'
import { validate } from '../middlewares/validate'
import { createActivitySchema } from '../schemas/activitySchema'
import { isInvalidTextRepresentation, isCheckViolation } from '../utils/db-errors'




type ActivityRow ={
    id:string;
    trip_id:string;
    title:string,
    date:string;
    start_time: string | null;
    notes: string | null;
    created_at: Date;
    updated_at: Date;
};


function toActivityResponse(activity: ActivityRow){
    return{
        id: activity.id,
        tripId: activity.trip_id,
        title: activity.title,
        date: activity.date,
        startTime: activity.date,
        notes: activity.notes,
        create_at: activity.created_at,
        updated_at: activity.updated_at,
    };
}




const router = Router({mergeParams:true})

router.post('/', authenticate, validate(createActivitySchema),
    async(req:Request, res:Response) =>{
        const {tripId} = req.params;
        const {title, date, start_time, notes} = req.body;

        try {
            const tripResult = await db.query(
                `SELECT start_date, end_date FROM trips 
                 WHERE id = $1 AND user_id = $2 `,
                 [tripId, req.userId]
            )

            if(tripResult.rows.length === 0){
                return res.status(404).json({error:'viagem não encontrada'})
            }

            const trip = tripResult.rows[0];
            
            if(date < trip.start_date || date > trip.end_date){
                return res.status(400).json({
                    error:'Dados inválidos',
                    fields:{date:['A data deve estar dentro do período de viagem']}
                });
            }

            const activityResult = await db.query(
                `INSERT INTO activities (trip_id, title, date, start_time, notes)
                 VALUES($1, $2, $3, $4, $5)
                 RETURNING id, trip_id, title, date, start_time, notes, created_at, updated_at
                `,
                [tripId, title, date, start_time ?? null, notes ?? null]

            );

            return res.status(201).json(toActivityResponse(activityResult.rows[0]))


        } catch (error: unknown) {

            if(isInvalidTextRepresentation(error)){
                return res.status(404).json({ error: 'Viagem não encontrada' });
            }
            console.error('Erro ao criar atividade', error)
            return res.status(500).json({error: 'Erro interno do servidor'})
        }
    });
    
    export default router;