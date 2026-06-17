const crypto = require('crypto');
const { initFirebase } = require('../config/firebase');

class FirebaseAnimalRepository {
  constructor() {
    this.db = initFirebase();
    this.collection = this.db.collection('animais');
  }

  async adicionarAnimal(animal) {
    const novoAnimal = {
      ...animal,
      id: animal.id || crypto.randomUUID()
    };

    await this.collection.doc(novoAnimal.id).set(novoAnimal);
    return novoAnimal;
  }

  async listarAnimais() {
    const snapshot = await this.collection.get();
    const animais = [];
    snapshot.forEach(doc => animais.push(doc.data()));
    return animais;
  }

  async encontrarAnimalPorId(id) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return doc.data();
  }

  async atualizarAnimal(id, dadosAtualizados) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return null;

    await docRef.update(dadosAtualizados);
    const updatedDoc = await docRef.get();
    return updatedDoc.data();
  }

  async removerAnimal(id) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return null;

    const animalRemovido = doc.data();
    await docRef.delete();
    return animalRemovido;
  }
}

module.exports = new FirebaseAnimalRepository();
