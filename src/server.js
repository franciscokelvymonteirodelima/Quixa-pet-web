const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware para processar JSON
app.use(express.json());

// Importar rotas da API
const animalRouter = require('../routers/AnimalRouter');

// Usar as rotas da API com prefixo /api
app.use('/api', animalRouter);

// Servir arquivos estáticos da pasta public
app.use(express.static(path.join(__dirname, '../public')));

// Rota principal redireciona para index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
