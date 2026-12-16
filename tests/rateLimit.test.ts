import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('rate limit', () => {
    it('bloqueia o POST /users com 429 depois de estourar o limite', async () => {
        for (let i = 0; i < 100; i++) {
            await request(app).post('/users').send({});
        }

        const resposta = await request(app).post('/users').send({});

        expect(resposta.status).toBe(429);
        expect(resposta.body.error).toBe(
            'Muitas tentativas de cadastro. Tente novamente mais tarde.'
        );
    });

    it('bloqueia o POST /auth/login com 429 depois de estourar o limite', async () => {
        for(let i = 0; i< 100; i++) {
         await request(app).post('/auth/login').send({});
        }

        const resposta = await request(app).post('/auth/login').send({});

        expect(resposta.status).toBe(429);
        expect(resposta.body.error).toBe(
            'Muitas tentativas de login. Tente novamente mais tarde.'
        );

})
});