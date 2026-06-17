const express = require('express');
const router = express.Router();
const AnimalRepository = require('../repositories'); // Aponta para a fábrica
const crypto = require('crypto'); // Para gerar UUID se não vier no body

// Rota para listar todos os animais
router.get('/animais', async (req, res) => {
  try {
    const animais = await AnimalRepository.listarAnimais();
    res.json(animais);
  } catch (error) {
    console.error('Erro ao listar animais:', error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

// Rota para adicionar um novo animal
router.post('/animais', async (req, res) => {
  try {
    const { nome, especie, raca, idade, porte, sexo, imagem, saude, temperamento, sociavelCom, descricao } = req.body;
    
    if (!nome || !especie) {
      return res.status(400).json({ error: 'Nome e espécie são obrigatórios' });
    }

    const novoAnimal = { 
      id: req.body.id || crypto.randomUUID(), 
      nome, 
      especie,
      raca: raca || 'SRD',
      idade,
      porte,
      sexo: sexo || 'Não informado',
      imagem: imagem || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80', // imagem default
      saude: saude || {},
      temperamento: temperamento || [],
      sociavelCom: sociavelCom || {},
      status: 'disponível',
      dataCadastro: new Date().toISOString(),
      descricao: descricao || ''
    };
    
    const animalCriado = await AnimalRepository.adicionarAnimal(novoAnimal);
    console.log(`Novo animal adicionado: ${novoAnimal.nome}`);
    res.status(201).json(animalCriado);
  } catch (error) {
    console.error('Erro ao adicionar animal:', error);
    console.error(error.stack);
    res.status(500).json({ error: 'Erro interno no servidor ao salvar o animal' });
  }
});

// Rota para atualizar um animal existente
router.put('/animais/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const dadosAtualizados = req.body;
    const animalAtualizado = await AnimalRepository.atualizarAnimal(id, dadosAtualizados);
    
    if (animalAtualizado) {
      res.json(animalAtualizado);
    } else {
      res.status(404).json({ error: 'Animal não encontrado' });
    }
  } catch (error) {
    console.error(`Erro ao atualizar animal ${req.params.id}:`, error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

// Rota para remover um animal
router.delete('/animais/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const animalRemovido = await AnimalRepository.removerAnimal(id);
    
    if (animalRemovido) {
      res.json({ message: 'Animal removido com sucesso', animal: animalRemovido });
    } else {
      res.status(404).json({ error: 'Animal não encontrado' });
    }
  } catch (error) {
    console.error(`Erro ao remover animal ${req.params.id}:`, error);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

module.exports = router;