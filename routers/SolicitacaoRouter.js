const express = require('express');
const router = express.Router();
const SolicitacaoRepository = require('../repositories/FirebaseSolicitacaoRepository');
const AnimalRepository = require('../repositories');

router.get('/solicitacoes', async (req, res) => {
  try {
    const solicitacoes = await SolicitacaoRepository.listarTodas();
    res.json(solicitacoes);
  } catch (error) {
    console.error('Erro ao listar solicitações:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

router.patch('/solicitacoes/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const validos = ['pendente', 'aprovada', 'recusada'];
    if (!validos.includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }

    const solicitacao = await SolicitacaoRepository.atualizar(req.params.id, { status });
    if (!solicitacao) {
      return res.status(404).json({ error: 'Solicitação não encontrada' });
    }

    if (status === 'aprovada' && solicitacao.animalId) {
      await AnimalRepository.atualizarAnimal(solicitacao.animalId, { status: 'em análise' });
    }

    res.json(solicitacao);
  } catch (error) {
    console.error('Erro ao atualizar solicitação:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

module.exports = router;
