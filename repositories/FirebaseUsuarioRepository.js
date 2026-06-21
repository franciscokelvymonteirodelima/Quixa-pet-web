const crypto = require('crypto');
const { initFirebase } = require('../config/firebase');

class FirebaseUsuarioRepository {
  constructor() {
    this.db = initFirebase();
    this.collection = this.db.collection('usuarios');
  }

  async adicionar(usuario) {
    const novoUsuario = {
      ...usuario,
      id: usuario.id || crypto.randomUUID()
    };

    await this.collection.doc(novoUsuario.id).set(novoUsuario);
    return novoUsuario;
  }

  async encontrarPorEmail(email) {
    const snapshot = await this.collection.where('email', '==', email).limit(1).get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data();
  }

  async encontrarPorId(id) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return doc.data();
  }

  async atualizar(id, dadosAtualizados) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return null;
    await docRef.update(dadosAtualizados);
    const updated = await docRef.get();
    return updated.data();
  }

  async listarTodos() {
    const snapshot = await this.collection.get();
    const usuarios = [];
    snapshot.forEach(doc => usuarios.push(doc.data()));
    return usuarios;
  }
}

module.exports = new FirebaseUsuarioRepository();
