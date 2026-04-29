const express = require('express');
const router = express.Router();
const AnimalRepository = require('../repositories/AnimalRepository');

// Rota para listar todos os animais
router.get('/animais', (req, res) => {
  const animais = AnimalRepository.listarAnimais();
  res.json(animais);
});

// Rota para adicionar um novo animal
router.post('/animais', (req, res) => {
  const { id, nome, especie } = req.body;
  const novoAnimal = { id, nome, especie };
  AnimalRepository.adicionarAnimal(novoAnimal);
  res.status(201).json(novoAnimal);
});

// Rota para atualizar um animal existente
router.put('/animais/:id', (req, res) => {
  const { id } = req.params;
  const dadosAtualizados = req.body;
  const animalAtualizado = AnimalRepository.atualizarAnimal(id, dadosAtualizados);
  if (animalAtualizado) {
    res.json(animalAtualizado);
  } else {
    res.status(404).json({ message: 'Animal não encontrado' });
  }
});

// Rota para remover um animal
router.delete('/animais/:id', (req, res) => {
  const { id } = req.params;
  const animalRemovido = AnimalRepository.removerAnimal(id);
  if (animalRemovido) {
    res.json(animalRemovido);
  } else {
    res.status(404).json({ message: 'Animal não encontrado' });
  }
});

module.exports = router;