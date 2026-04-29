const AnimalModel = require('../models/animais');

class AnimalRepository {
  constructor() {
    this.animais = [];
  }

  adicionarAnimal(animal) {
    this.animais.push(animal);
  }

  listarAnimais() {
    return this.animais;
  }

  encontrarAnimalPorId(id) {
    return this.animais.find(animal => animal.id === id);
  }

  atualizarAnimal(id, dadosAtualizados) {
    const animal = this.encontrarAnimalPorId(id);
    if (animal) {
      Object.assign(animal, dadosAtualizados);
      return animal;
    }
    return null;
  }

  removerAnimal(id) {
    const index = this.animais.findIndex(animal => animal.id === id);
    if (index !== -1) {
      return this.animais.splice(index, 1)[0];
    }
    return null;
  }
}

module.exports = new AnimalRepository();