# Roteirize

![CI](https://github.com/erikalps/Roteirize/actions/workflows/ci.yml/badge.svg)

App colaborativo de planejamento de viagens em grupo.

**Acesse:** https://roteirize-ten.vercel.app

> O primeiro acesso pode levar até um minuto. A API roda no plano gratuito do Render, que suspende o serviço depois de 15 minutos sem uso. As telas de login e cadastro avisam quando isso acontece.

## Telas

### Cadastro

![Cadastro com validação por campo](docs/img/cadastro.gif)

### Minhas viagens

Depois do login, o dashboard lista as viagens do usuário e permite criar novas sem sair da página.

![Criação de viagens no dashboard](docs/img/dashboard.gif)

### Detalhes e edição

Cada viagem tem uma página própria, com edição e exclusão.

![Edição de uma viagem](docs/img/viagem.gif)

## O que já funciona

- Cadastro e login com JWT, com rotas protegidas no front-end
- Criação, listagem, edição e exclusão de viagens, cada usuário vendo só as próprias
- Perfil do usuário com alteração de nome e email e troca de senha
- Testes automatizados no back-end e no front-end, rodando no CI a cada push
- Deploy contínuo em produção (Vercel · Render · Neon)

## Destaques técnicos

- **SQL puro, sem ORM.** Todas as queries usam o driver `pg` com parâmetros (`$1`, `$2`). O schema evolui por migrations versionadas com `node-pg-migrate`, cada uma com `up` e `down`.
- **Validação em um lugar só.** Os schemas Zod definem as regras de cada rota, e o schema de troca de senha reaproveita a regra do cadastro em vez de copiá-la. Erros de validação seguem um contrato único, `{ error, fields }`, que o front usa para mostrar cada mensagem embaixo do campo certo.
- **Segurança de conta.** Senhas guardadas com bcrypt, com limite de 72 bytes validado no schema (o bcrypt ignora o que passa disso). A troca de senha exige a senha atual, e as rotas `/me` identificam o usuário pelo token, nunca por um id na URL.
- **Isolamento de dados.** Toda query de viagem filtra pelo dono, então um usuário não consegue ler, editar ou excluir a viagem de outro. Os testes cobrem esse caso.
- **Testes de integração com banco real.** Vitest + Supertest contra um PostgreSQL separado. O setup recusa rodar em qualquer banco cujo nome não termine em `_test`, e cada teste começa com as tabelas vazias. No front, Testing Library com a API simulada.
- **Acessibilidade.** Todo campo tem nome acessível (`label` ou `aria-label`). No perfil, a confirmação de sucesso é anunciada por leitor de tela (`role="status"`) e os erros gerais usam `role="alert"`.

## Onde cada parte roda

| Parte | Serviço |
| --- | --- |
| Front-end | Vercel |
| API | Render |
| Banco de dados | Neon (PostgreSQL) |

Cada push na `main` dispara um deploy novo nos dois serviços.

## Stack

**Back-end:** Node.js 20+ · TypeScript · Express 5 · PostgreSQL 16 · JWT · bcrypt · Zod v4 · Vitest · Supertest

**Front-end:** React 19 · Vite · TypeScript · Axios · React Router 7 · Vitest · Testing Library

## Pré-requisitos

- Node.js 20+
- Docker e Docker Compose

## Como rodar

Clonar o repositório:

```bash
git clone https://github.com/erikalps/Roteirize.git
cd Roteirize
```

Subir o banco de dados:

```bash
docker compose up -d
```

Configurar variáveis de ambiente:

```bash
cp .env.example .env
```

Instalar dependências:

```bash
npm install
```

Criar o schema do banco:

```bash
npm run migrate:up
```

Rodar o back-end:

```bash
npm run dev
```

Configurar variáveis de ambiente do front-end:

```bash
cd web
cp .env.example .env
```

Instalar dependências e rodar o front-end:

```bash
npm install
npm run dev
```

Back-end em `http://localhost:3001`, front-end em `http://localhost:5173`.

## Como rodar os testes

### Back-end

Os testes usam um banco separado (`roteirize_test`) para não afetar os dados de desenvolvimento. O `tests/setup.ts` recusa rodar em qualquer banco cujo nome não termine em `_test`.

Com o Docker rodando, crie o banco de teste:

```bash
docker compose exec postgres psql -U postgres -c "CREATE DATABASE roteirize_test;"
```

Crie o arquivo `.env.test` na raiz, apontando para esse banco:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/roteirize_test
JWT_SECRET=qualquer-valor-para-testes
CORS_ORIGIN=http://localhost:5173
```

Aplique as migrations no banco de teste:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/roteirize_test npm run migrate:up
```

Rodar os testes:

```bash
npm test              # roda uma vez
npm run test:watch    # reexecuta a cada alteração
npm run test:coverage # gera relatório de cobertura
```

### Front-end

Os testes do front não precisam de banco nem de back-end, porque a API é simulada:

```bash
cd web
npm test
```

## Endpoints disponíveis

| Método | Rota | Autenticação | Descrição |
| ------ | ---- | ------------ | --------- |
| GET | `/health` | Não | Verifica servidor e conexão com o banco |
| POST | `/users` | Não | Cadastro de usuário |
| PATCH | `/users/me` | Sim | Altera nome e/ou email do usuário logado |
| PATCH | `/users/me/password` | Sim | Troca a senha (exige a senha atual) |
| POST | `/auth/login` | Não | Login (retorna JWT) |
| GET | `/auth/me` | Sim | Dados do usuário autenticado |
| POST | `/trips` | Sim | Cria uma viagem |
| GET | `/trips` | Sim | Lista as viagens do usuário |
| GET | `/trips/:id` | Sim | Detalhes de uma viagem |
| PATCH | `/trips/:id` | Sim | Edita uma viagem |
| DELETE | `/trips/:id` | Sim | Exclui uma viagem |

Erros de validação respondem `400` com `{ error, fields }`, onde `fields` traz as mensagens de cada campo inválido.

## Banco de dados

O schema é gerenciado por migrations com [node-pg-migrate](https://github.com/salsita/node-pg-migrate). Os arquivos ficam em `migrations/`, em SQL puro, com as seções separadas pelos marcadores `-- Up Migration` e `-- Down Migration`.

```bash
npm run migrate:up              # aplica as migrations pendentes
npm run migrate:down            # desfaz a última migration
npm run migrate:create nome-da-migration   # gera um novo arquivo .sql em migrations/
```

O runner registra o que já foi aplicado na tabela `pgmigrations`, criada por ele no primeiro `migrate:up`. Ela é controle interno da ferramenta e não deve ser consultada nem alterada pela aplicação.

Migration já aplicada nunca é editada — qualquer mudança de schema entra como uma migration nova.

## Estrutura do projeto

```
Roteirize/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── middlewares/
│   │   ├── authenticate.ts
│   │   └── validate.ts
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── trips.ts
│   │   └── users.ts
│   ├── schemas/
│   │   ├── authSchema.ts
│   │   ├── tripSchema.ts
│   │   └── userSchema.ts
│   ├── types/
│   │   └── express.d.ts
│   ├── utils/
│   │   └── db-errors.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── auth.test.ts
│   ├── health.test.ts
│   ├── helpers.ts
│   ├── setup.ts
│   ├── trips.test.ts
│   └── users.test.ts
├── migrations/
├── requests/
├── docs/
│   └── img/
├── web/
│   ├── src/
│   │   ├── features/
│   │   │   └── auth/
│   │   │       ├── AuthContext.tsx
│   │   │       └── ProtectedRoute.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Profile.tsx
│   │   │   ├── SignUp.tsx
│   │   │   └── TripDetails.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── styles/
│   │   │   └── forms.css
│   │   ├── types/
│   │   │   └── trip.ts
│   │   ├── utils/
│   │   │   ├── format.ts
│   │   │   └── validation.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vercel.json
│   └── vite.config.ts
├── .github/
│   └── workflows/
│       └── ci.yml
├── docker-compose.yml
├── vitest.config.ts
├── tsconfig.json
└── README.md
```

Os testes do front ficam ao lado do arquivo testado (`Login.test.tsx` junto de `Login.tsx`).

## Roadmap

- [x] Cadastro de usuário
- [x] Login com JWT
- [x] Rotas protegidas no front-end
- [x] Testes automatizados do back-end
- [x] Deploy em produção (Vercel · Render · Neon)
- [x] CRUD de viagens
- [x] Testes automatizados do front-end
- [x] Perfil do usuário (dados e troca de senha)
- [ ] Componentes de interface reutilizáveis
- [ ] Grupos e convites
- [ ] Itinerário
- [ ] Colaboração em tempo real
- [ ] Camada de IA

## Licença

Projeto pessoal de portfólio.
