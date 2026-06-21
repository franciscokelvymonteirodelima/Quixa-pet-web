const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const AnimalRepository = require('../repositories');
const SolicitacaoRepository = require('../repositories/FirebaseSolicitacaoRepository');
const { getSession } = require('../src/sessionStore');

function requireUserAuth(req, res, next) {
  const session = getSession(req, 'userToken');
  if (!session || session.type !== 'user') {
    return res.status(401).json({ error: 'Não autorizado' });
  }
  req.userSession = session;
  next();
}

router.get('/animais', async (req, res) => {
  try {
    const animais = await AnimalRepository.listarAnimais();
    const disponiveis = animais.filter(a => a.status === 'disponível');
    res.json(disponiveis);
  } catch (error) {
    console.error('Erro ao listar animais públicos:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

router.get('/animais/:id', async (req, res) => {
  try {
    const animal = await AnimalRepository.encontrarAnimalPorId(req.params.id);
    if (!animal || animal.status !== 'disponível') {
      return res.status(404).json({ error: 'Animal não encontrado' });
    }
    res.json(animal);
  } catch (error) {
    console.error('Erro ao buscar animal:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const animais = await AnimalRepository.listarAnimais();
    const disponiveis = animais.filter(a => a.status === 'disponível');
    const adotados = animais.filter(a => a.status === 'adotado');
    const caes = disponiveis.filter(a => {
      const e = (a.especie || '').toLowerCase();
      return e === 'cão' || e === 'cachorro';
    });
    const gatos = disponiveis.filter(a => (a.especie || '').toLowerCase() === 'gato');

    res.json({
      totalCadastrados: animais.length,
      disponiveis: disponiveis.length,
      adotados: adotados.length,
      caes: caes.length,
      gatos: gatos.length
    });
  } catch (error) {
    console.error('Erro ao calcular estatísticas:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

router.get('/solicitacoes', async (req, res) => {
  try {
    const { email } = req.query;
    const solicitacoes = await SolicitacaoRepository.listarTodas();
    const resultados = email
      ? solicitacoes.filter(s => (s.email || '').toLowerCase() === String(email).toLowerCase())
      : solicitacoes;

    res.json(resultados);
  } catch (error) {
    console.error('Erro ao listar solicitações públicas:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

router.post('/solicitacoes', requireUserAuth, async (req, res) => {
  try {
    const { nome, telefone, mensagem, animalId, animalNome } = req.body;
    const userSession = req.userSession;

    if (!nome || !telefone || !animalId) {
      return res.status(400).json({ error: 'Nome, telefone e animal são obrigatórios' });
    }

    const animal = await AnimalRepository.encontrarAnimalPorId(animalId);
    if (!animal || animal.status !== 'disponível') {
      return res.status(400).json({ error: 'O animal não está disponível para adoção no momento' });
    }

    const solicitacoesExistentes = await SolicitacaoRepository.listarTodas();
    const solicitacaoDuplicada = solicitacoesExistentes.find(s =>
      s.userId === userSession.userId &&
      s.animalId === animalId &&
      ['pendente', 'aprovada'].includes((s.status || '').toLowerCase())
    );

    if (solicitacaoDuplicada) {
      return res.status(409).json({ error: 'Você já fez uma solicitação para este animal. Aguarde a resposta antes de enviar outra.' });
    }

    const solicitacao = {
      id: crypto.randomUUID(),
      nome: String(nome).trim(),
      email: userSession.email,
      telefone: String(telefone).trim(),
      mensagem: mensagem || '',
      animalId,
      animalNome: animalNome || animal.nome || '',
      userId: userSession.userId,
      status: 'pendente',
      dataCriacao: new Date().toISOString()
    };

    const criada = await SolicitacaoRepository.adicionar(solicitacao);
    res.status(201).json(criada);
  } catch (error) {
    console.error('Erro ao criar solicitação:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

module.exports = router;
