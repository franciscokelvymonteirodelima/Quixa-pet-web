# Quixa-pet-web 🐾

Sistema web de adoção de animais para a cidade de Quixadá-CE, facilitando a conexão entre animais de rua/abrigos e novos tutores na Terra dos Monólitos.

## 📋 Sumário

- [Objetivo](#-objetivo)
- [Tecnologias](#-tecnologias)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Configuração do Firebase](#-configuração-do-firebase)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Como Rodar Localmente](#-como-rodar-localmente)
- [Docker](#-docker)
- [API Endpoints](#-api-endpoints)
- [Autenticação](#-autenticação)
- [Segurança](#-segurança)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

---

## 🎯 Objetivo

Criar uma plataforma digital que:
- Cadastre animais disponíveis para adoção
- Permita que usuários solicitem adoções
- Facilite a gestão de solicitações por administradores
- Conecte tutores potenciais com animais que precisam de lar

---

## 🛠️ Tecnologias

### Backend
- **Node.js 20** — Runtime JavaScript
- **Express.js 5.x** — Framework web
- **Firebase Admin SDK** — Gerenciamento de banco de dados Firestore
- **Firebase Client SDK** — Autenticação e integração client-side
- **dotenv** — Gerenciamento de variáveis de ambiente

### Frontend
- **HTML5** — Marcação semântica
- **CSS3** — Estilos e responsividade
- **JavaScript Vanilla** — Interatividade sem dependências adicionais

### Banco de Dados
- **Google Firestore** — Banco de dados NoSQL em tempo real
- **JSON** — Suporte local opcional para dados

### DevOps
- **Docker** — Containerização da aplicação
- **npm** — Gerenciador de pacotes

---

## 📁 Estrutura do Projeto

```
meu-projeto-com-IA/
├── src/
│   └── server.js                          # Entrypoint da aplicação
├── public/
│   ├── index.html                         # Página inicial
│   ├── login.html                         # Página de login
│   ├── admin.html                         # Painel administrativo
│   ├── detalhe.html                       # Detalhes do animal
│   ├── solicitacao.html                   # Formulário de solicitação
│   ├── css/
│   │   └── style.css                      # Estilos globais
│   └── js/
│       ├── script.js                      # JavaScript global
│       ├── login.js                       # Lógica de login
│       ├── admin.js                       # Lógica do painel admin
│       ├── detalhe.js                     # Lógica de detalhes
│       └── solicitacao.js                 # Lógica de solicitações
├── config/
│   └── firebase.js                        # Configuração do Firebase
├── repositories/
│   ├── AnimalRepository.js                # Interface de dados (animais)
│   ├── FirebaseAnimalRepository.js        # Implementação Firebase (animais)
│   ├── FirebaseSolicitacaoRepository.js   # Implementação Firebase (solicitações)
│   └── index.js                           # Exportação de repositories
├── routers/
│   ├── PublicRouter.js                    # Rotas públicas
│   ├── AnimalRouter.js                    # Rotas de animais
│   └── SolicitacaoRouter.js               # Rotas de solicitações
├── services/
│   └── AnimalServices.js                  # Lógica de negócios (animais)
├── data/
│   └── animais.json                       # Dados de animais (opcional)
├── models/
│   └── animais.js                         # Modelo de dados
├── package.json                           # Dependências do projeto
├── .env.example                           # Exemplo de variáveis de ambiente
├── .gitignore                             # Arquivos ignorados pelo Git
├── Dockerfile                             # Configuração para Docker
├── instruções-de-como-rodar.txt          # Guia rápido
└── README.md                              # Este arquivo
```

---

## ✅ Pré-requisitos

Certifique-se de ter instalado:

- **Node.js 20+** — [Download](https://nodejs.org/)
- **npm 10+** — Instalado com Node.js
- **Git** — [Download](https://git-scm.com/)
- **Docker** (opcional para containerização) — [Download](https://www.docker.com/)

Verificar versões:
```bash
node --version
npm --version
```

---

## 📦 Instalação

1. **Clone o repositório:**
```bash
git clone https://github.com/franciscokelvymonteirodelima/Quixa-pet-web.git
cd Quixa-pet-web
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Configure o arquivo `.env`** (veja próxima seção)

---

## 🔑 Configuração do Firebase

### 1. Criar projeto no Firebase

- Acesse [Firebase Console](https://console.firebase.google.com/)
- Clique em "Criar projeto"
- Siga os passos para nomear e configurar

### 2. Ativar Firestore Database

- No console, vá para **Firestore Database**
- Clique em **Criar banco de dados**
- Escolha iniciar em **modo de teste** (para desenvolvimento)

### 3. Configurar autenticação

- Vá para **Authentication**
- Clique em **Configurar método de login**
- Ative **Email/Senha** (opcional para este projeto)

### 4. Gerar chave privada de serviço

- Vá para **Project Settings** → **Service Accounts**
- Clique em **Generate new private key**
- Salve o arquivo JSON baixado como `serviceAccountKey.json` na raiz do projeto
- **⚠️ Nunca commite este arquivo no Git!**

---

## 🔐 Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Tipo de banco de dados: "json" ou "firebase"
DB_TYPE=firebase

# Caminho para credenciais do Firebase
FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json

# Alternativa: usar variáveis de ambiente (sem arquivo JSON)
# FIREBASE_PROJECT_ID=seu-project-id
# FIREBASE_CLIENT_EMAIL=seu-email@seu-project.iam.gserviceaccount.com
# FIREBASE_PRIVATE_KEY=sua-chave-privada

# Ambiente (development, production)
NODE_ENV=development

# Porta da aplicação
PORT=3000

# Credenciais de administrador
ADMIN_EMAIL=admin@quixapet.com
ADMIN_PASSWORD=quixapet123
```

### Arquivo `.env.example`

Já incluído no projeto! Use como referência.

---

## 🚀 Como Rodar Localmente

### Modo Desenvolvimento (com auto-reload)

```bash
npm run dev
```

Acesse: **http://localhost:3000**

### Modo Produção

```bash
npm start
```

---

## 🐳 Docker

### Build da imagem

```bash
docker build -t meu-projeto-ia .
```

### Rodar container

```bash
docker run --rm -p 3000:3000 meu-projeto-ia
```

### Com variáveis de ambiente

```bash
docker run --rm -p 3000:3000 \
  -e DB_TYPE=firebase \
  -e FIREBASE_PROJECT_ID=seu-project-id \
  -e FIREBASE_CLIENT_EMAIL=seu-email \
  -e FIREBASE_PRIVATE_KEY="sua-chave" \
  -e ADMIN_EMAIL=admin@quixapet.com \
  -e ADMIN_PASSWORD=senha123 \
  meu-projeto-ia
```

---

## 🔌 API Endpoints

### Autenticação

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/login` | Login de administrador | ❌ |
| GET | `/api/me` | Dados do usuário logado | ✅ |
| GET | `/logout` | Deslogar | ✅ |

### Animais (Públicos)

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/api/public/animais` | Listar todos os animais | ❌ |
| GET | `/api/public/animais/:id` | Detalhes de um animal | ❌ |

### Animais (Admin)

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/animais` | Criar novo animal | ✅ |
| PUT | `/api/animais/:id` | Atualizar animal | ✅ |
| DELETE | `/api/animais/:id` | Deletar animal | ✅ |

### Solicitações de Adoção

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/solicitacoes` | Criar solicitação | ✅ |
| GET | `/api/solicitacoes` | Listar solicitações | ✅ |

---

## 🔐 Autenticação

O sistema usa **Session-based Authentication** com cookies HTTP-only:

1. **Login**: POST `/api/login` com email e senha
2. **Token gerado**: UUID armazenado em memória do servidor
3. **Cookie**: Enviado com `HttpOnly` e `SameSite=Lax`
4. **Validação**: Middleware `requireAuth` protege rotas privadas
5. **Logout**: Limpa o token e deleta o cookie

### Fluxo de Login

```
Usuário → Form HTML → POST /api/login 
→ Valida credenciais → Gera token UUID 
→ Armazena em memoria (Map) → Define cookie 
→ Redireciona para /admin.html
```

---

## 🛡️ Segurança

### ✅ Implementadas

- **Cookies HTTP-only** — Proteção contra XSS
- **SameSite=Lax** — Proteção contra CSRF
- **Secure flag** — Em produção (HTTPS)
- **Variáveis de ambiente** — Credenciais não expostas
- `.gitignore` protege arquivos sensíveis
- Usuário não-root no Docker
- Autenticação obrigatória em rotas protegidas

### ⚠️ Recomendações Futuras

- Implementar JWT tokens
- Adicionar Rate Limiting
- Implementar HTTPS/TLS
- Adicionar validação de email
- Implementar 2FA (Two-Factor Authentication)
- Audit logs de ações administrativas
- Criptografia de senhas (bcrypt)

---

## 🤝 Contribuindo

1. **Fork** o projeto
2. **Crie uma branch** para sua feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. **Push** para a branch (`git push origin feature/AmazingFeature`)
5. **Abra um Pull Request**

---

## 📝 Licença

Este projeto está sob a licença **ISC**.

---

## 👨‍💻 Autor

**Francisco Kelvy Monteiro de Lima**

- GitHub: [@franciscokelvymonteirodelima](https://github.com/franciscokelvymonteirodelima)

---

## 📞 Suporte

Encontrou um problema? Abra uma [issue](https://github.com/franciscokelvymonteirodelima/Quixa-pet-web/issues) no repositório.

---

## 🚀 Deploy

### Heroku (exemplo)

```bash
heroku create seu-app-name
git push heroku main
```

### Railway / Render / Vercel

Consulte a documentação de cada plataforma para deployar Node.js.

---

**Desenvolvido com ❤️ para os animais de Quixadá-CE**