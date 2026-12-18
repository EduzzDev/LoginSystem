# 🔐 Login System

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/EduzzDev/LoginSystem?style=social)](https://github.com/EduzzDev/LoginSystem/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/EduzzDev/LoginSystem?style=social)](https://github.com/EduzzDev/LoginSystem/network)
[![GitHub issues](https://img.shields.io/github/issues/EduzzDev/LoginSystem)](https://github.com/EduzzDev/LoginSystem/issues)
[![Last commit](https://img.shields.io/github/last-commit/EduzzDev/LoginSystem)](https://github.com/EduzzDev/LoginSystem/commits/main)

<br/>

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)

<br/>

> Aplicação web de autenticação e gestão de conta, com dashboard, tarefas, perfil, segurança de sessões e central de ajuda.

[![License: ISC](https://img.shields.io/badge/License-ISC-green.svg)](#-licença)
[![Status](https://img.shields.io/badge/Status-Em%20desenvolvimento-blue.svg)](#-estado-atual)

</div>

---

## 🧩 Visão geral

O Login System é uma aplicação full-stack com frontend React e API Node.js. Permite criar uma conta, iniciar sessão, gerir os dados do perfil, acompanhar e revogar sessões ativas e organizar tarefas.

O projeto está em desenvolvimento e serve também como base para evoluir uma experiência completa de autenticação e gestão de utilizadores.

## 🧰 Tecnologias utilizadas

### Frontend

- React 19 e React DOM
- Vite 8
- React Router DOM 7
- Tailwind CSS 4, PostCSS e Autoprefixer
- Material UI e Emotion
- Lucide React e Material Icons
- React Hot Toast
- Socket.IO Client

### Backend

- Node.js com módulos ES
- Express 5
- `express-rate-limit` para limitar tentativas malsucedidas de login e cadastro
- `better-sqlite3` para persistência local
- `bcrypt` para hash de passwords
- `jsonwebtoken` para autenticação e recuperação de password
- `cookie-parser` e cookies HTTP-only
- `cors` para comunicação entre frontend e API
- `multer` para upload de imagens de perfil
- Socket.IO para eventos de sessão
- EmailJS para envio de links de recuperação
- `dotenv` para configuração por variáveis de ambiente
- `ua-parser-js` para identificar o navegador e o sistema operativo das sessões

## 🔑 Funcionalidades principais

- Registo de utilizadores com validação de nome, email e password.
- Login com JWT, cookie HTTP-only e sessão associada ao dispositivo.
- Rotas protegidas para dashboard e páginas internas.
- Dashboard com navegação para as áreas principais da aplicação.
- Gestão de tarefas com criação, edição, data, prioridade e conclusão, numa interface responsiva com ações de exclusão mais visíveis.
- Persistência das tarefas no `localStorage` do navegador.
- Consulta e edição do perfil, incluindo nome, cargo, email, password e imagem, com apresentação adaptada a diferentes ecrãs.
- Upload de imagem de perfil limitado a 5 MB, com validação do formato declarado e do conteúdo real do ficheiro (PNG, JPEG, WebP ou GIF).
- Página de segurança com estado da conta, sessões ativas, informação do dispositivo e histórico de atividade.
- Revogação de sessões individuais, com atualização em tempo real através de Socket.IO.
- Recuperação de password através de link enviado por EmailJS e token com validade de uma hora.
- Central de notificações carregada pela API, ordenada da mais recente para a mais antiga, com contador de não lidas, ação para marcar todas como lidas, grupo expansível para as lidas e datas formatadas conforme a localidade do navegador.
- Criação de notificações quando uma tarefa ultrapassa a data definida.
- Central de ajuda com perguntas frequentes expansíveis e orientações passo a passo sobre a conta, tarefas e sessões.
- Interface responsiva com navegação lateral em desktop e barra de navegação mobile.
- Notificações de sucesso, carregamento e erro através de React Hot Toast.

## 🗺️ Páginas disponíveis

| Rota | Página | Acesso |
| --- | --- | --- |
| `/` | Login | Público |
| `/register` | Registo | Público |
| `/forgot` | Recuperação/alteração de password | Público, com token para redefinição |
| `/dashboard` | Dashboard | Protegido |
| `/tasks` | Gestão de tarefas | Protegido |
| `/myProfile` | Perfil do utilizador | Protegido |
| `/security` | Segurança e sessões | Protegido |
| `/help` | Central de ajuda | Protegido |

## 🚀 Como executar o projeto

### Pré-requisitos

- Node.js compatível com as dependências instaladas.
- pnpm 10 ou superior, conforme definido nos manifestos do projeto.
- Credenciais do EmailJS se o fluxo de recuperação de password for utilizado.

### 1. Clonar o repositório

```bash
git clone https://github.com/EduzzDev/LoginSystem.git
cd LoginSystem
```

### 2. Instalar as dependências

O backend e o frontend são pacotes independentes. Instale cada um no respetivo diretório:

```bash
cd backend
pnpm install

cd ../login_system
pnpm install
```

### 3. Configurar o backend

Crie `backend/.env` e preencha as variáveis necessárias:

```env
NODE_ENV=development
PORT=3000
DATABASE_PATH=LoginSystem.db
JWT_SECRET=uma-chave-secreta-para-sessoes
JWT_RESET_SECRET=uma-chave-secreta-para-reset
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000
EMAILJS_PUBLIC_KEY=...
EMAILJS_PRIVATE_KEY=...
EMAILJS_SERVICE_ID=...
EMAILJS_TEMPLATE_ID=...
```

`DATABASE_PATH` e `PORT` são opcionais, mas `JWT_SECRET` é necessário para login e sessões. `FRONTEND_URL` é a origem permitida no CORS e a base dos links de recuperação; `BACKEND_URL` é a URL pública da API. As quatro variáveis `EMAILJS_*` são necessárias para o envio de links de recuperação.

Configure também `login_system/.env.local` com `VITE_BACKEND_URL`, apontando para a mesma URL de `BACKEND_URL` (em desenvolvimento, `http://localhost:3000`). No ambiente de produção do frontend, defina `VITE_BACKEND_URL` com a URL pública do backend. No Render, configure `FRONTEND_URL` com a origem exata do frontend na Vercel; se omitida, o backend permite `https://login-system-eta-rose.vercel.app`.

### 4. Iniciar a aplicação

Abra dois terminais na raiz do projeto.

**Backend**

```bash
cd backend
pnpm dev
```

**Frontend**

```bash
cd login_system
pnpm dev
```

Com as portas predefinidas disponíveis, o frontend Vite fica em [http://localhost:5173](http://localhost:5173/) e a API em [http://localhost:3000](http://localhost:3000/). Se a porta `5173` estiver ocupada, o Vite pode iniciar noutra porta; a porta da API pode ser alterada pela variável `PORT` no `backend/.env`.

### Scripts disponíveis

No frontend:

```bash
pnpm dev       # inicia o servidor Vite
pnpm build     # gera a versão de produção
pnpm preview   # pré-visualiza o build de produção
pnpm lint      # executa o ESLint
pnpm test      # executa os testes automatizados com Vitest
```

No backend:

```bash
pnpm dev       # inicia a API com Node.js
pnpm start     # inicia a API
pnpm lint      # verifica a sintaxe dos ficheiros do backend
pnpm test      # executa os testes automatizados com node:test
```

### Integração contínua

O workflow do GitHub Actions é executado em `push` e `pull request` para a branch `main`. Verifica o lint e os testes do frontend e do backend, executa a auditoria de dependências e cria o build de produção do frontend.

### Executar com Docker Compose

O `compose.yaml` inicia o frontend e o backend em modo de desenvolvimento e monta os ficheiros locais nos respetivos containers. O Vite atualiza o frontend durante o desenvolvimento; o backend inicia com `node server.js`. Antes de iniciar, crie `backend/.env` com as variáveis de configuração indicadas acima; o Compose carrega esse ficheiro para o backend. A variável `VITE_BACKEND_URL` do frontend já é definida pelo Compose.

Com Docker Desktop ou Docker Engine e o plugin Docker Compose instalados, execute na raiz do repositório:

```bash
docker compose up --build
```

Depois, aceda ao frontend em [http://localhost:5173](http://localhost:5173/) e à API em [http://localhost:3000](http://localhost:3000/). Para parar os serviços, use `Ctrl+C` e execute:

```bash
docker compose down
```

O Compose usa volumes nomeados para manter a base de dados SQLite e os uploads entre reinícios, além de volumes para as dependências instaladas nos containers. Esta configuração destina-se ao desenvolvimento local, não a uma implantação de produção.

### Comandos do Makefile

Na raiz do projeto, o `Makefile` oferece atalhos para os comandos mais usados do Docker Compose. Com `make` instalado, também é possível consultar a lista completa com `make help`.

| Comando | Descrição |
| --- | --- |
| `make build` | Cria as imagens dos serviços. |
| `make up` | Inicia os serviços em primeiro plano. |
| `make up-d` | Inicia os serviços em segundo plano. |
| `make rebuild` | Reconstrói as imagens e inicia os serviços. |
| `make stop` / `make restart` | Para ou reinicia os serviços. |
| `make down` | Para e remove os containers. |
| `make logs` | Acompanha os logs de todos os serviços. |
| `make logs-backend` / `make logs-frontend` | Acompanha os logs do serviço indicado. |
| `make ps` | Mostra o estado dos containers. |
| `make config` | Valida e apresenta a configuração resolvida do Compose. |

Os comandos `make` substituem as chamadas equivalentes a `docker compose`; os pré-requisitos e a configuração de `backend/.env` continuam os mesmos.

## 📂 Estrutura do projeto

```text
LoginSystem/
├── .dockerignore
├── Makefile              # Atalhos para gerir os serviços Docker
├── compose.yaml          # Serviços locais de frontend e backend
├── backend/
│   ├── .dockerignore
│   ├── Dockerfile        # Imagem de desenvolvimento da API
│   ├── database/        # Recursos relacionados com a base de dados
│   ├── routes/          # Autenticação, perfil, sessões, notificações e reset de password
│   ├── uploads/         # Imagens de perfil carregadas
│   ├── server.js        # API Express e servidor HTTP
│   └── socket.js        # Configuração do Socket.IO
├── login_system/
│   ├── .dockerignore
│   ├── Dockerfile        # Imagem de desenvolvimento do frontend
│   ├── public/           # Recursos públicos
│   └── src/
│       ├── components/   # Componentes reutilizáveis
│       ├── context/      # Estados globais de autenticação e notificações
│       ├── pages/        # Páginas da aplicação
│       └── services/     # Comunicação com a API e Socket.IO
├── package.json
└── README.md
```

## 🖼️ Pré-visualização

Veja algumas das páginas da aplicação em desktop e mobile:

<p align="center">
  <img src="docs/screenshots/profile-desktop.png" width="85%" alt="Página de perfil do Login System em desktop" />
  <br />
  <em>Perfil do utilizador — desktop</em>
</p>

<table>
  <tr>
    <td align="center">
      <img src="docs/screenshots/security-mobile.png" width="220" alt="Página de segurança e sessões ativas em mobile" />
      <br />
      <em>Segurança e sessões — mobile</em>
    </td>
    <td align="center">
      <img src="docs/screenshots/help-mobile.png" width="220" alt="Central de ajuda e perguntas frequentes em mobile" />
      <br />
      <em>Central de ajuda — mobile</em>
    </td>
  </tr>
</table>

## 🔐 Notas de segurança e configuração

- Nunca publique `backend/.env`, tokens ou chaves privadas no repositório.
- Limite por IP: 10 tentativas mal sucedidas de login por janela de 15 minutos e 10 de cadastro por janela de uma hora.
- Em desenvolvimento, o backend aceita o frontend em `http://localhost:5173`.
- Em produção, reveja as origens CORS e os domínios definidos em `backend/server.js`.
- A base de dados SQLite e a pasta `uploads/` são criadas/utilizadas pelo backend localmente.

## 🚧 Estado atual

As funcionalidades principais de autenticação, perfil, tarefas, segurança, notificações e ajuda estão representadas no frontend. O projeto inclui configuração Docker Compose e comandos Makefile para desenvolvimento local. Continua em desenvolvimento, sobretudo no refinamento visual, na robustez da configuração de produção e na evolução das funcionalidades internas.

## 📄 Licença

O projeto declara a licença ISC nos manifestos `package.json`.

## 👨‍💻 Autor

Desenvolvido por Eduardo.
