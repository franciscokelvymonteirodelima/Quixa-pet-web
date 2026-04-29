const AnimalRepository = require('../repositories/AnimalRepository');

class AnimalServices {
    /*constructor() {
        this.animalRepository = new AnimalRepository();
    }*/
  listarAnimais() {
    return AnimalRepository.listarAnimais();
  }

  adicionarAnimal(animal) {
    AnimalRepository.adicionarAnimal(animal);
  }

  atualizarAnimal(id, dadosAtualizados) {
    return AnimalRepository.atualizarAnimal(id, dadosAtualizados);
  }

  removerAnimal(id) {
    return AnimalRepository.removerAnimal(id);
  }
}

module.exports = new AnimalServices();