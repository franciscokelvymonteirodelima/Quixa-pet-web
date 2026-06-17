const AnimalModel = require('../models/animais');
const fs = require('fs');
const path = require('path');

class AnimalRepository {
  constructor() {
    this.dataFile = path.join(__dirname, '../data/animais.json');
    this.animais = this._loadData();
  }

  _loadData() {
    try {
      if (fs.existsSync(this.dataFile)) {
        const data = fs.readFileSync(this.dataFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Erro ao ler arquivo de dados:', error);
    }
    return [];
  }

  _saveData() {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(this.animais, null, 2), 'utf8');
    } catch (error) {
      console.error('Erro ao salvar arquivo de dados:', error);
    }
  }

  async adicionarAnimal(animal) {
    this.animais.push(animal);
    this._saveData();
    return animal;
  }

  async listarAnimais() {
    return this.animais;
  }

  async encontrarAnimalPorId(id) {
    return this.animais.find(animal => String(animal.id) === String(id));
  }

  async atualizarAnimal(id, dadosAtualizados) {
    const animal = await this.encontrarAnimalPorId(id);
    if (animal) {
      Object.assign(animal, dadosAtualizados);
      this._saveData();
      return animal;
    }
    return null;
  }

  async removerAnimal(id) {
    const index = this.animais.findIndex(animal => String(animal.id) === String(id));
    if (index !== -1) {
      const removed = this.animais.splice(index, 1)[0];
      this._saveData();
      return removed;
    }
    return null;
  }
}

module.exports = new AnimalRepository();