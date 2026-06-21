require('dotenv').config();
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const app = express();
const PORT = 3000;

const { sessions, getSession } = require('./sessionStore');
const UsuarioRepository = require('../repositories/FirebaseUsuarioRepository');
const SolicitacaoRepository = require('../repositories/FirebaseSolicitacaoRepository');

function requireAuth(req, res, next) {
  const session = getSession(req, 'authToken');
  if (!session || session.type !== 'admin') {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(401).json({ error: 'Não autorizado' });
    }
    return res.redirect('/login.html?error=unauthorized');
  }
  next();
}

function requireUserAuth(req, res, next) {
  const session = getSession(req, 'userToken');
  if (!session || session.type !== 'user') {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(401).json({ error: 'Não autorizado' });
    }

    const returnTo = encodeURIComponent(req.originalUrl);
    return res.redirect(`/usuario.html?returnTo=${returnTo}`);
  }
  req.userSession = session;
  next();
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const animalRouter = require('../routers/AnimalRouter');
const publicRouter = require('../routers/PublicRouter');
const solicitacaoRouter = require('../routers/SolicitacaoRouter');

app.use('/api/public', publicRouter);

app.post('/api/usuarios/register', async (req, res) => {
  try {
    const { nome, email, password } = req.body;
    if (!nome || !email || !password) {
      return res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios' });
    }

    const emailNormalized = String(email).trim().toLowerCase();
    const existing = await UsuarioRepository.encontrarPorEmail(emailNormalized);
    if (existing) {
      return res.status(409).json({ error: 'Já existe uma conta com este e-mail' });
    }

    const usuario = await UsuarioRepository.adicionar({
      nome: String(nome).trim(),
      email: emailNormalized,
      passwordHash: hashPassword(password),
      dataCriacao: new Date().toISOString()
    });

    const token = crypto.randomUUID();
    sessions.set(token, {
      userId: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      type: 'user',
      createdAt: Date.now()
    });

    const cookieParts = ['userToken=' + token, 'HttpOnly', 'Path=/', 'SameSite=Lax'];
    if (process.env.NODE_ENV === 'production') {
      cookieParts.push('Secure');
    }

    res.setHeader('Set-Cookie', cookieParts.join('; '));
    return res.status(201).json({ message: 'Conta criada com sucesso' });
  } catch (error) {
    console.error('Erro ao cadastrar usuário:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

app.post('/api/usuarios/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios' });
    }

    const emailNormalized = String(email).trim().toLowerCase();
    const usuario = await UsuarioRepository.encontrarPorEmail(emailNormalized);
    if (!usuario || usuario.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos' });
    }

    const token = crypto.randomUUID();
    sessions.set(token, {
      userId: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      type: 'user',
      createdAt: Date.now()
    });

    const cookieParts = ['userToken=' + token, 'HttpOnly', 'Path=/', 'SameSite=Lax'];
    if (process.env.NODE_ENV === 'production') {
      cookieParts.push('Secure');
    }

    res.setHeader('Set-Cookie', cookieParts.join('; '));
    return res.json({ message: 'Login realizado com sucesso' });
  } catch (error) {
    console.error('Erro ao efetuar login:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

app.get('/api/usuarios/me', requireUserAuth, (req, res) => {
  const { userId, nome, email } = req.userSession;
  res.json({ id: userId, nome, email });
});

app.post('/api/usuarios/logout', requireUserAuth, (req, res) => {
  const session = req.userSession;
  if (session) {
    for (const [token, value] of sessions.entries()) {
      if (value.userId === session.userId && value.type === 'user') {
        sessions.delete(token);
      }
    }
  }
  res.setHeader('Set-Cookie', 'userToken=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  res.json({ message: 'Logout realizado' });
});

app.put('/api/usuarios/me', requireUserAuth, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'O e-mail é obrigatório' });
    }
    const emailNormalized = String(email).trim().toLowerCase();
    const existing = await UsuarioRepository.encontrarPorEmail(emailNormalized);
    if (existing && existing.id !== req.userSession.userId) {
      return res.status(409).json({ error: 'Já existe uma conta com este e-mail' });
    }

    const usuarioAtualizado = await UsuarioRepository.atualizar(req.userSession.userId, { email: emailNormalized });
    if (!usuarioAtualizado) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    req.userSession.email = usuarioAtualizado.email;
    res.json({ message: 'E-mail atualizado com sucesso', email: usuarioAtualizado.email });
  } catch (error) {
    console.error('Erro ao atualizar email do usuário:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

app.get('/perfil.html', requireUserAuth, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/perfil.html'));
});

app.get('/api/usuarios/solicitacoes', requireUserAuth, async (req, res) => {
  try {
    const solicitacoes = await SolicitacaoRepository.listarTodas();
    const resultados = solicitacoes.filter(s => s.userId === req.userSession.userId);
    res.json(resultados);
  } catch (error) {
    console.error('Erro ao listar solicitações do usuário:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@quixapet.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'quixapet123';

  if (email === adminEmail && password === adminPassword) {
    const token = crypto.randomUUID();
    sessions.set(token, { email, createdAt: Date.now(), type: 'admin' });

    const cookieParts = ['authToken=' + token, 'HttpOnly', 'Path=/', 'SameSite=Lax'];
    if (process.env.NODE_ENV === 'production') {
      cookieParts.push('Secure');
    }

    res.setHeader('Set-Cookie', cookieParts.join('; '));
    return res.redirect('/admin.html');
  }

  return res.redirect('/login.html?error=1');
});

app.get('/admin.html', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin.html'));
});

app.use('/api', requireAuth, animalRouter);
app.use('/api', requireAuth, solicitacaoRouter);

app.use(express.static(path.join(__dirname, '../public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
