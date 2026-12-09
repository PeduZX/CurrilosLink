# CurriculosLink

Aplicação web para cadastro e consulta de currículos de profissionais de tecnologia. O projeto contém uma interface em React, uma API em Express e persistência em MySQL.

## Funcionalidades

- Página pública para explorar currículos, pesquisar e filtrar por área, disponibilidade, estado, cidade e linguagens.
- Cadastro e login de usuários, com senha armazenada usando bcrypt e sessão por token JWT.
- Perfil do candidato e formulário de currículo, com opção de selecionar linguagens já listadas.
- Upload de até 12 diplomas por perfil, em PDF, PNG ou JPG, com limite de 4 MB por arquivo.
- Áreas de recrutador e administração protegidas por tipo de conta.
- Tema claro/escuro e navegação responsiva.

## Requisitos

- Node.js e npm.
- MySQL em execução.
- Um banco chamado `CurriculosLink` com as tabelas e colunas esperadas pela API.

## Instalação e execução

Na pasta raiz do projeto, instale as dependências e prepare as variáveis locais:

```bash
npm install
```

Crie `backend/.env` com pelo menos uma chave JWT aleatória com 32 caracteres ou mais:

```env
JWT_SECRET=troque-por-uma-chave-aleatoria-com-32-caracteres-ou-mais
API_PORT=3000
```

O modelo está em `backend/.env.example`. A conexão MySQL é configurada em `backend/db/dbconfig.js` (host, usuário, senha e banco); ajuste esses valores para o MySQL da sua máquina. Não coloque credenciais reais em arquivos versionados.

Para iniciar a interface e a API juntas:

```bash
npm run dev
```

A interface do Vite costuma ficar em `http://localhost:5173` e a API em `http://localhost:3000`. O terminal mostra o endereço efetivo caso alguma porta esteja ocupada. Para iniciar cada parte separadamente, use `npm run dev:frontend` ou `npm run dev:backend`.

## Banco de dados

O script de referência do esquema atual está em [`backend/db/CurriculosLink_atualizado.sql`](backend/db/CurriculosLink_atualizado.sql). Ele cria as tabelas `usuario` e `infoUsuario`, incluindo `tipoConta` (`candidato`, `recrutador` ou `admin`). Confira o conteúdo e faça backup antes de executar scripts no seu MySQL. A aplicação não cria nem altera o banco automaticamente.

Para bancos já existentes, consulte [`backend/db/migrations/README.md`](backend/db/migrations/README.md) antes de qualquer migração. A migração `001_tipo_conta.sql` só deve ser aplicada se a coluna `tipoConta` ainda não existir. Não execute o script de esquema sobre um banco com dados sem antes avaliar o efeito.

## Contas e permissões

O cadastro público cria contas de candidato ou recrutador; não há criação pública de administrador. Para conceder acesso administrativo, use uma conta existente e altere seu papel diretamente no MySQL após confirmar o e-mail:

```sql
UPDATE usuario
SET tipoConta = 'admin'
WHERE email = 'seu-email@exemplo.com';
```

Depois, entre novamente para receber um token com o papel atualizado. As rotas `/admin` e `/recrutador` são protegidas também pela API.

## Rotas principais da API

| Método | Rota | Uso |
| --- | --- | --- |
| `POST` | `/users/register` | Cadastro de usuário |
| `POST` | `/users/login` | Login |
| `GET` | `/users/:id` | Consultar perfil autenticado |
| `PUT` | `/users/:id` | Atualizar dados do perfil |
| `POST` | `/users/:id/curriculo` | Criar/atualizar currículo e diplomas |
| `GET` | `/curriculos` | Listar currículos para exploração pública |
| `GET` | `/recrutador/curriculos` | Listagem para recrutador autenticado |
| `GET` | `/admin/usuarios` | Consultar contas (admin) |
| `PATCH` | `/admin/usuarios/:id` | Atualizar uma conta (admin) |

As rotas protegidas esperam `Authorization: Bearer <token>`. Consulte `backend/src/server.js` para validações, permissões e detalhes dos formatos de requisição.

## Scripts disponíveis

- `npm run dev`: inicia frontend e backend juntos.
- `npm run dev:frontend`: inicia apenas o Vite.
- `npm run dev:backend`: inicia a API com reinício automático via Nodemon.
- `npm run build`: gera a versão de produção em `dist/`.
- `npm run preview`: serve localmente a versão já compilada.
- `npm run lint`: executa o Oxlint.

## Organização das pastas

Cada pasta de código mantido pelo projeto contém um `README.txt` descrevendo seu conteúdo. Os diretórios gerados/locais `.git`, `node_modules`, `dist` e `backend/uploads` não recebem documentação própria; uploads são dados criados durante o uso e ficam ignorados pelo Git. `.github` contém arquivos auxiliares do ambiente e não faz parte da aplicação.

- `src/`: aplicação React.
- `backend/`: API Express e integração MySQL.
- `public/`: arquivos estáticos servidos diretamente.
- `scripts/`: scripts de desenvolvimento e suporte.

## Dependências

As dependências completas e suas versões ficam em `package.json` e `package-lock.json`. Principais grupos:

- Interface: React, React DOM, React Router, Lucide React, Vite e Tailwind CSS.
- API e autenticação: Express, CORS, dotenv, bcrypt e jsonwebtoken.
- Banco: mysql2 (conexão usada pela API); `mysql` também consta nas dependências do projeto.
- Desenvolvimento: Nodemon, Oxlint e plugin React do Vite.

O arquivo `backend/package.json` define o backend como CommonJS; as dependências atualmente são instaladas pelo `package.json` da raiz.
