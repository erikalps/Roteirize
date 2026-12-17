import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app';
import { email } from 'zod';

describe('POST/auth/login', () => {
    it('retorna 200 e um token válido com credenciais corretas', async () => {
        await request(app).post('/users').send({
            name: 'Ana',
            email: 'ana@teste.com',
            password: 'senha1234',
        });


        const resposta = await request(app).post('/auth/login').send({
            email: 'ana@teste.com',
            password: 'senha1234',
        })

        expect(resposta.status).toBe(200);
        expect(resposta.body.user.email).toBe('ana@teste.com');


        const payload = jwt.verify(
            resposta.body.token,
            process.env.JWT_SECRET as string
        ) as { userId: string };

        expect(payload.userId).toBe(resposta.body.user.id);
    });

    it('retorna 401 quando a senha está incorreta', async () => {
        await request(app).post('/users').send({
            name: 'ana',
            email: 'ana@teste.com',
            password: 'senha1234'
        });

        const resposta = await request(app).post('/auth/login').send({
            email: 'ana@teste.com',
            password: 'ana123'
        });


        expect(resposta.status).toBe(401);
        expect(resposta.body.error).toBe('Credenciais inválidas');
    })

    it('retorna 401 quando o email não existe', async () => {
        const resposta = await request(app).post('/auth/login').send({
            email: 'ninguem@test.com',
            password: 'senha1234',
        });


        expect(resposta.status).toBe(401)
        expect(resposta.body.error).toBe('Credenciais inválidas');
    })


    it('leva tempo parecido com email existente e inexistente', async () => {
        const cadastro = await request(app).post('/users').send({
            name: 'Bia',
            email: 'bia@teste.com',
            password: 'senha1234',
        });
     
        const medir = async (email: string) => {
            const tempos: number[] = [];
            for (let i = 0; i < 5; i++) {
                const inicio = performance.now();
                const r = await request(app).post('/auth/login').send({ email, password: 'errada123' });
                
                tempos.push(performance.now() - inicio);
            }

            tempos.sort((a, b) => a - b);
            return tempos[2]; // mediana
        };


        const existente = await medir('bia@teste.com');
        const inexistente = await medir('naoexiste@teste.com');

        expect(existente / inexistente).toBeLessThan(3);
    })



});

describe('GET /auth/me', () => {
    it('retorna 200 com os dados do usuário quando o token é válido', async () => {
        await request(app).post('/users').send({
            name: 'Ana',
            email: 'ana@teste.com',
            password: 'senha1234',
        });

        const login = await request(app).post('/auth/login').send({
            email: 'ana@teste.com',
            password: 'senha1234',
        });

        const resposta = await request(app)
            .get('/auth/me')
            .set('Authorization', `Bearer ${login.body.token}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body.email).toBe('ana@teste.com');
        expect(resposta.body.name).toBe('Ana');
    });


    it('retorna 401 1quando não há header de autorização', async () => {
        const resposta = await request(app).get('/auth/me');

        expect(resposta.status).toBe(401);

    });

    it('retorna 401 quando o token é malformado', async () => {
        const resposta = await request(app).get('/auth/me')
            .set('Authorization', 'Bearer token-invalido')

        expect(resposta.status).toBe(401);
    })


    it('retorna 401 quando o token está expirado', async () => {
        const tokenExpirado = jwt.sign(
            { userId: 'qualquer-id' },
            process.env.JWT_SECRET as string,
            { expiresIn: '-1h' }
        );


        const resposta = await request(app)
            .get('/auth/me')
            .set('Authorization', `Bearer ${tokenExpirado}`);


        expect(resposta.status).toBe(401);
    })
});