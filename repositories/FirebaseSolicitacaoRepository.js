const crypto = require('crypto');
const { initFirebase } = require('../config/firebase');

class FirebaseSolicitacaoRepository {
  constructor() {
    this.db = initFirebase();
    this.collection = this.db.collection('solicitacoes');
  }

  async adicionar(solicitacao) {
    const nova = {
      ...solicitacao,
      id: solicitacao.id || crypto.randomUUID()
    };
    await this.collection.doc(nova.id).set(nova);
    return nova;
  }

  async listarTodas() {
    const snapshot = await this.collection.get();
    const lista = [];
    snapshot.forEach(doc => lista.push(doc.data()));
    return lista.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
  }

  async encontrarPorId(id) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return doc.data();
  }

  async atualizar(id, dados) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return null;
    await docRef.update(dados);
    const updated = await docRef.get();
    return updated.data();
  }
}

module.exports = new FirebaseSolicitacaoRepository();
