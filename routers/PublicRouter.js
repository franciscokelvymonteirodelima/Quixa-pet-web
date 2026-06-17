const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const AnimalRepository = require('../repositories');
const SolicitacaoRepository = require('../repositories/FirebaseSolicitacaoRepository');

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

router.post('/solicitacoes', async (req, res) => {
  try {
    const { nome, email, telefone, mensagem, animalId, animalNome } = req.body;

    if (!nome || !email || !telefone || !animalId) {
      return res.status(400).json({ error: 'Nome, e-mail, telefone e animal são obrigatórios' });
    }

    const solicitacao = {
      id: crypto.randomUUID(),
      nome,
      email,
      telefone,
      mensagem: mensagem || '',
      animalId,
      animalNome: animalNome || '',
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
