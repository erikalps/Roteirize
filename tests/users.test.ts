import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { email } from 'zod';
import { criarUsuarioEObterToken } from './helpers';


describe('POST /users', () => {
    it('cria usuário com dados válidos e retorna 201', async () => {
        const resposta = await request(app).post('/users').send({
            name: 'Ana',
            email: 'ana@test.com',
            password: 'senha1234'
        });

        expect(resposta.status).toBe(201);
        expect(resposta.body).toHaveProperty('id');
        expect(resposta.body.name).toBe('Ana');
        expect(resposta.body.email).toBe('ana@test.com');

    })

    it('normaliza email para maiusculo', async () => {
        const resposta = await request(app).post('/users').send({
            name: 'Bruno',
            email: 'BRUNO@TESTE.COM',
            password: 'senha1234',
        });

        expect(resposta.status).toBe(201);
        expect(resposta.body.email).toBe('bruno@teste.com');
    })

    it('retorna 409 quando o email já está cadastrado', async () => {
        await request(app).post('/users').send({
            name: 'Ana',
            email: 'ana@teste.com',
            password: 'senha1234',
        });

        const resposta = await request(app).post('/users').send({
            name: 'Ana',
            email: 'ana@teste.com',
            password: 'senha1234',
        });

        expect(resposta.status).toBe(409);
        expect(resposta.body.error).toBe('Este email já está cadastrado');
    });

    it('retorna 400 com os campos inválidos', async () => {
        const resposta = await request(app).post('/users').send({
            name: 'a',
            email: 'erro-email',
            password: '123',
        });


        expect(resposta.status).toBe(400);
        expect(resposta.body).toHaveProperty('error'),
            expect(resposta.body.fields).toHaveProperty('name');
        expect(resposta.body.fields).toHaveProperty('email');
        expect(resposta.body.fields).toHaveProperty('password');


    });
    it('retorna 400 quando a senha passa de 72 bytes', async () => {
        const resposta = await request(app).post('/users').send({
            name: 'Ana',
            email: 'ana@teste.com',
            password: 'a1'.repeat(36) + 'b',
        });

        expect(resposta.status).toBe(400);
        expect(resposta.body.fields.password).toContain('Senha muito longa');
    });

    it('retornqa 400 com fields.name quando o nome passa de 50 caracteres', async ()=>{
        const resposta = await request(app).post('/users').send({
            name:'a'.repeat(51),
            email:'a.teste@gmaoil.com',
            password:'a123456@'
        });

        expect(resposta.status).toBe(400)
        expect(resposta.body.fields.name).toContain('Nome deve ter no máximo 50 caracteres')
    })


});

describe('PATCH /users/me', () => {
    it('atualiza só o nome e mantém o email', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Ana Souza' });

        expect(resposta.status).toBe(200);
        expect(resposta.body.name).toBe('Ana Souza');
        expect(resposta.body.email).toBe('ana@teste.com');
    });

    it('atualiza o email normalizando para minúsculo', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me')
            .set('Authorization', `Bearer ${token}`)
            .send({ email: 'ANA2@TESTE.COM' });

        expect(resposta.status).toBe(200);
        expect(resposta.body.email).toBe('ana2@teste.com');
    });

    it('retorna 401 quando não há token', async () => {
        const resposta = await request(app)
            .patch('/users/me')
            .send({ name: 'Ana Souza' });

        expect(resposta.status).toBe(401);
    });

    it('retorna 400 quando o body está vazio', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(resposta.status).toBe(400);
        expect(resposta.body.error).toBe('Envie pelo menos um campo para atualizar');
    });

    it('retorna 400 com fields quando o nome é inválido', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'A' });

        expect(resposta.status).toBe(400);
        expect(resposta.body.fields).toHaveProperty('name');
    });

    it('retorna 409 quando o email pertence a outro usuário', async () => {
        const tokenAna = await criarUsuarioEObterToken('ana@teste.com');
        await criarUsuarioEObterToken('bruno@teste.com');

        const resposta = await request(app)
            .patch('/users/me')
            .set('Authorization', `Bearer ${tokenAna}`)
            .send({ email: 'bruno@teste.com' });

        expect(resposta.status).toBe(409);
        expect(resposta.body.error).toBe('Este email já está cadastrado');
    });
});

describe('PATCH /users/me/password', () => {
    it('troca a senha, retorna 204 e o login passa a usar a nova', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me/password')
            .set('Authorization', `Bearer ${token}`)
            .send({ current_password: 'senha1234', new_password: 'novaSenha123' });

        expect(resposta.status).toBe(204);

        const loginNovo = await request(app)
            .post('/auth/login')
            .send({ email: 'ana@teste.com', password: 'novaSenha123' });

        expect(loginNovo.status).toBe(200);

        const loginAntigo = await request(app)
            .post('/auth/login')
            .send({ email: 'ana@teste.com', password: 'senha1234' });

        expect(loginAntigo.status).toBe(401);
    });

    it('retorna 400 quando a senha atual está errada', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me/password')
            .set('Authorization', `Bearer ${token}`)
            .send({ current_password: 'senhaErrada1', new_password: 'novaSenha123' });

        expect(resposta.status).toBe(400);
        expect(resposta.body.fields.current_password).toContain('senha atual incorreta');
    });

    it('retorna 400 quando a nova senha é fraca', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me/password')
            .set('Authorization', `Bearer ${token}`)
            .send({ current_password: 'senha1234', new_password: 'curta' });

        expect(resposta.status).toBe(400);
        expect(resposta.body.fields).toHaveProperty('new_password');
    });

    it('retorna 400 quando a nova senha é igual à atual', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me/password')
            .set('Authorization', `Bearer ${token}`)
            .send({ current_password: 'senha1234', new_password: 'senha1234' });

        expect(resposta.status).toBe(400);
        expect(resposta.body.fields.new_password).toContain(
            'A nova senha deve ser diferente da atual'
        );
    });

    it('retorna 401 quando não há token', async () => {
        const resposta = await request(app)
            .patch('/users/me/password')
            .send({ current_password: 'senha1234', new_password: 'novaSenha123' });

        expect(resposta.status).toBe(401);
    });
    it('retorna 400 quando a nova senha passa de 72 bytes', async () => {
        const token = await criarUsuarioEObterToken('ana@teste.com');

        const resposta = await request(app)
            .patch('/users/me/password')
            .set('Authorization', `Bearer ${token}`)
            .send({ current_password: 'senha1234', new_password: 'a1'.repeat(36) + 'b' });

        expect(resposta.status).toBe(400);
        expect(resposta.body.fields.new_password).toContain('Senha muito longa');
    });
});