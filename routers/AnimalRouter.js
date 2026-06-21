const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const AnimalRepository = require('../repositories'); // Aponta para a fábrica
const crypto = require('crypto'); // Para gerar UUID se não vier no body

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../public/assets'),
    filename: (req, file, cb) => {
      const safeName = file.originalname
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9_\-\.]/g, '');
      cb(null, `${Date.now()}-${safeName}`);
    }
  }),
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Apenas arquivos de imagem são permitidos'));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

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
router.post('/animais', upload.single('imagemUpload'), async (req, res) => {
  try {
    const { nome, especie, raca, idade, porte, sexo, imagem, descricao, status } = req.body;
    const temperamentoRaw = req.body.temperamento || '';
    const temperamento = typeof temperamentoRaw === 'string'
      ? temperamentoRaw.split(',').map(item => item.trim()).filter(Boolean)
      : Array.isArray(temperamentoRaw) ? temperamentoRaw : [];

    const saude = {
      castrado: String(req.body.castrado) === 'true' || req.body.castrado === 'on',
      vacinado: String(req.body.vacinado) === 'true' || req.body.vacinado === 'on',
      vermifugado: String(req.body.vermifugado) === 'true' || req.body.vermifugado === 'on'
    };

    const sociavelCom = {
      caes: String(req.body.sociavelCaes) === 'true' || req.body.sociavelCaes === 'on',
      gatos: String(req.body.sociavelGatos) === 'true' || req.body.sociavelGatos === 'on',
      criancas: String(req.body.sociavelCriancas) === 'true' || req.body.sociavelCriancas === 'on'
    };

    const imagemFinal = req.file
      ? `/assets/${req.file.filename}`
      : imagem || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80';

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
      imagem: imagemFinal,
      saude,
      temperamento,
      sociavelCom,
      status: status || 'disponível',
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
router.put('/animais/:id', upload.single('imagemUpload'), async (req, res) => {
  try {
    const { id } = req.params;
    const dadosAtualizados = { ...req.body };

    if (req.file) {
      dadosAtualizados.imagem = `/assets/${req.file.filename}`;
    }

    if (dadosAtualizados.imagem === '') {
      delete dadosAtualizados.imagem;
    }

    if (typeof dadosAtualizados.temperamento === 'string') {
      dadosAtualizados.temperamento = dadosAtualizados.temperamento
        .split(',')
        .map(item => item.trim())
        .filter(Boolean);
    }

    dadosAtualizados.saude = {
      castrado: String(req.body.castrado) === 'true' || req.body.castrado === 'on',
      vacinado: String(req.body.vacinado) === 'true' || req.body.vacinado === 'on',
      vermifugado: String(req.body.vermifugado) === 'true' || req.body.vermifugado === 'on'
    };

    dadosAtualizados.sociavelCom = {
      caes: String(req.body.sociavelCaes) === 'true' || req.body.sociavelCaes === 'on',
      gatos: String(req.body.sociavelGatos) === 'true' || req.body.sociavelGatos === 'on',
      criancas: String(req.body.sociavelCriancas) === 'true' || req.body.sociavelCriancas === 'on'
    };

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