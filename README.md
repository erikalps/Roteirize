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
# Roteirize

Aplicação web para organizar viagens — ainda em evolução, mas já com autenticação, gerenciamento de perfil e CRUD completo de viagens. Cada pessoa vê e gerencia apenas os próprios roteiros.

## O que já funciona

- Cadastro e login com JWT, com rotas protegidas no front-end
- Criação, listagem, edição e exclusão de viagens (com isolamento por usuário)
- Perfil com alteração de nome, e-mail e troca de senha
- Testes automatizados no back-end e no front-end rodando no CI a cada push
- Deploy contínuo em produção (Vercel · Render · Neon)

## Decisões técnicas

- **SQL puro, sem ORM:** todas as consultas usam o driver `pg` com parâmetros (`$1`, `$2`). O schema evolui por migrations versionadas com `node-pg-migrate`, cada uma com `up` e `down`.
- **Validação centralizada:** schemas Zod definem as regras de cada rota, e a troca de senha reaproveita a base do cadastro em vez de duplicar lógica. Erros seguem o formato `{ error, fields }`, permitindo exibir cada mensagem direto no campo correspondente.
- **Segurança de conta:** senhas são salvas com `bcrypt` e limite de 72 bytes validado no schema (já que o algoritmo ignora o que excede isso). Trocar a senha exige a senha atual, e as rotas `/me` sempre resolvem o usuário pelo token — nunca por ID na URL.
- **Isolamento de dados:** toda consulta de viagem filtra pelo dono, impedindo leitura, edição ou exclusão cruzada. Os testes cobrem esse cenário.
- **Testes de integração com banco real:** Vitest + Supertest contra um PostgreSQL separado. O setup bloqueia qualquer banco cujo nome não termine em `_test` e limpa as tabelas antes de cada teste. No front-end, Testing Library roda com a API simulada.
- **Acessibilidade:** campos têm rótulos acessíveis (`label` ou `aria-label`), confirmações no perfil usam `role="status"` para leitores de tela e erros gerais usam `role="alert"`.

## Onde cada parte roda

| Parte | Serviço |
| :--- | :--- |
| Front-end | Vercel |
| API | Render |
| Banco de dados | Neon (PostgreSQL) |

Cada push na `main` dispara um novo deploy no front-end e na API.

## Stack

- **Back-end:** Node.js 20+ · TypeScript · Express 5 · PostgreSQL 16 · JWT · bcrypt · Zod v4 · Vitest · Supertest
- **Front-end:** React 19 · Vite · TypeScript · Axios · React Router 7 · Vitest · Testing Library

## Pré-requisitos

- Node.js 20+
- Docker e Docker Compose

## Como rodar

1. Clone o repositório:
   ```bash
   git clone [https://github.com/erikalps/Roteirize.git](https://github.com/erikalps/Roteirize.git)
   cd Roteirize
   ```
2. Suba o banco de dados:
   ```bash
   docker compose up -d
   ```
3. Configure as variáveis de ambiente do back-end:
   ```bash
   cp .env.example .env
   ```
4. Instale as dependências e aplique as migrations:
   ```bash
   npm install
   npm run migrate:up
   ```
5. Inicie o back-end:
   ```bash
   npm run dev
   ```
6. Em outro terminal, configure e suba o front-end:
   ```bash
   cd web
   cp .env.example .env
   npm install
   npm run dev
   ```

A API fica em `http://localhost:3001` e o front-end em `http://localhost:5173`.

## Como rodar os testes

### Back-end

Os testes usam um banco isolado (`roteirize_test`) para não sujar o ambiente de desenvolvimento. O `tests/setup.ts` recusa execução em qualquer banco cujo nome não termine em `_test`.

1. Com o Docker ativo, crie o banco de teste:
   ```bash
   docker compose exec postgres psql -U postgres -c "CREATE DATABASE roteirize_test;"
   ```
2. Crie `.env.test` na raiz do projeto:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5433/roteirize_test
   JWT_SECRET=qualquer-valor-para-testes
   CORS_ORIGIN=http://localhost:5173
   ```
3. Rode as migrations no banco de teste:
   ```bash
   DATABASE_URL=postgresql://postgres:postgres@localhost:5433/roteirize_test npm run migrate:up
   ```
4. Execute a suíte:
   ```bash
   npm test              # execução única
   npm run test:watch    # reexecuta ao salvar
   npm run test:coverage # relatório de cobertura
   ```

### Front-end

Não depende de banco nem de API rodando (a camada HTTP é simulada):

```bash
cd web
npm test
```

## Endpoints

| Método | Rota | Auth | Descrição |
| :--- | :--- | :---: | :--- |
| `GET` | `/health` | Não | Verifica servidor e conexão com o banco |
| `POST` | `/users` | Não | Cadastro de usuário |
| `PATCH` | `/users/me` | Sim | Atualiza nome e/ou e-mail do usuário autenticado |
| `PATCH` | `/users/me/password` | Sim | Altera a senha (exige a senha atual) |
| `POST` | `/auth/login` | Não | Autentica e retorna JWT |
| `GET` | `/auth/me` | Sim | Retorna dados do usuário autenticado |
| `POST` | `/trips` | Sim | Cria uma viagem |
| `GET` | `/trips` | Sim | Lista as viagens do usuário |
| `GET` | `/trips/:id` | Sim | Detalhes de uma viagem |
| `PATCH` | `/trips/:id` | Sim | Atualiza uma viagem |
| `DELETE` | `/trips/:id` | Sim | Remove uma viagem |

Falhas de validação retornam `400` com `{ error, fields }`, mapeando as mensagens por campo.

## Banco de dados

O schema é controlado por migrations em SQL puro dentro de `migrations/`, com blocos `-- Up Migration` e `-- Down Migration` gerenciados pelo `node-pg-migrate`:

```bash
npm run migrate:up                          # aplica migrations pendentes
npm run migrate:down                        # reverte a última migration
npm run migrate:create nome-da-migration    # cria um novo arquivo .sql
```

- **Tipos de data e hora:** colunas com instante usam `TIMESTAMPTZ` (nunca `TIMESTAMP`), evitando leituras ambíguas de fuso horário conforme o ambiente onde a API roda. Datas sem horário (como `start_date` e `end_date`) usam `DATE`.
- **Tabela de controle:** o `pgmigrations` é criado na primeira execução do `migrate:up` para rastrear o que já foi aplicado — trate como estado interno da ferramenta, sem consultar ou alterar na aplicação.
- **Imutabilidade:** migration já aplicada não se edita; qualquer ajuste vira uma nova migration.

## Estrutura do projeto

```text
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

Os testes do front-end ficam colocalizados ao lado do arquivo testado (ex.: `Login.test.tsx` junto de `Login.tsx`).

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