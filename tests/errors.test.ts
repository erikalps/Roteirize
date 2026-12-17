import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('erros gerais', () => {
    it('responde 404 em JSON para rota inexistente', async () => {
        const resposta = await request(app).get('/naoexiste');

        expect(resposta.status).toBe(404);
        expect(resposta.headers['content-type']).toMatch(/json/);
        expect(resposta.body).toEqual({ error: 'Rota não encontrada' });
    });


    it('responde 400 em JSON para corpo mal formado', async () => {
        const resposta = await request(app)
            .post('/users')
            .set('Content-Type', 'application/json')
            .send('{ "name": "Ana",');

        expect(resposta.status).toBe(400);
        expect(resposta.headers['content-type']).toMatch(/json/);
        expect(resposta.body).toEqual({ error: 'JSON inválido no corpo da requisição' });
    })
})