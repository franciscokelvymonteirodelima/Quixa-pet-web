class AnimalModel {
  constructor(id, nome, especie, raca, idade, porte, sexo, imagem) {
    // Identificação Básica
    this.id = id;
    this.nome = nome;
    this.especie = especie; // Ex: 'Cão', 'Gato'
    this.raca = raca || "SRD";
    this.idade = idade; // Pode ser string (ex: '2 anos') ou objeto
    this.porte = porte; // Pequeno, Médio, Grande
    this.sexo = sexo;
    this.imagem = imagem; // URL da foto principal

    // Saúde e Cuidados
    this.saude = {
      castrado: false,
      vacinado: false,
      vermifugado: false,
      condicoesEspeciais: ""
    };

    // Comportamento e Socialização
    this.temperamento = []; // Ex: ['Dócil', 'Energético']
    this.sociavelCom = {
      caes: true,
      gatos: true,
      criancas: true
    };

    // Gestão da Adoção
    this.status = "disponível"; // disponível, adotado, em análise
    this.dataCadastro = new Date();
    this.descricao = ""; // Breve história do animal
  }

  // Exemplo de método para atualizar status de saúde
  atualizarSaude(dados) {
    this.saude = { ...this.saude, ...dados };
  }
}

module.exports = AnimalModel;