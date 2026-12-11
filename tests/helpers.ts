import request from 'supertest';
import app from '../src/app';

export async function criarUsuarioEObterToken(email: string) {
  await request(app).post('/users').send({
    name: 'Usuário Teste',
    email,
    password: 'senha1234',
  });

  const login = await request(app).post('/auth/login').send({
    email,
    password: 'senha1234',
  });

  return login.body.token;
}