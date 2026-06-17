require('dotenv').config();
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const app = express();
const PORT = 3000;

const sessions = new Map();

function parseCookies(req) {
  const header = req.headers.cookie || '';
  return header.split(';').reduce((cookies, cookie) => {
    const [name, ...rest] = cookie.trim().split('=');
    if (!name) return cookies;
    cookies[name] = decodeURIComponent(rest.join('='));
    return cookies;
  }, {});
}

function getSession(req) {
  const cookies = parseCookies(req);
  const token = cookies.authToken;
  if (!token || !sessions.has(token)) return null;
  return sessions.get(token);
}

function requireAuth(req, res, next) {
  if (!getSession(req)) {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(401).json({ error: 'Não autorizado' });
    }
    return res.redirect('/login.html?error=unauthorized');
  }
  next();
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const animalRouter = require('../routers/AnimalRouter');
const publicRouter = require('../routers/PublicRouter');
const solicitacaoRouter = require('../routers/SolicitacaoRouter');

app.use('/api/public', publicRouter);

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@quixapet.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'quixapet123';

  if (email === adminEmail && password === adminPassword) {
    const token = crypto.randomUUID();
    sessions.set(token, { email, createdAt: Date.now() });

    const cookieParts = ['authToken=' + token, 'HttpOnly', 'Path=/', 'SameSite=Lax'];
    if (process.env.NODE_ENV === 'production') {
      cookieParts.push('Secure');
    }

    res.setHeader('Set-Cookie', cookieParts.join('; '));
    return res.redirect('/admin.html');
  }

  return res.redirect('/login.html?error=1');
});

app.get('/api/me', requireAuth, (req, res) => {
  const session = getSession(req);
  res.json({ email: session.email });
});

app.get('/logout', (req, res) => {
  const cookies = parseCookies(req);
  const token = cookies.authToken;

  if (token) {
    sessions.delete(token);
  }

  res.setHeader('Set-Cookie', 'authToken=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  return res.redirect('/login.html');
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
