document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const animalId = params.get('animalId');
  const form = document.getElementById('form-solicitacao');
  const sucesso = document.getElementById('form-sucesso');
  const erro = document.getElementById('form-erro');
  const btnEnviar = document.getElementById('btn-enviar');
  const animalLabel = document.getElementById('solicitacao-animal');

  const idInput = document.getElementById('animal-id');
  const nomeInput = document.getElementById('animal-nome');

  if (!animalId) {
    animalLabel.textContent = 'Selecione um animal no catálogo antes de solicitar.';
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  idInput.value = animalId;

  try {
    const res = await fetch(`/api/public/animais/${encodeURIComponent(animalId)}`);
    if (res.ok) {
      const animal = await res.json();
      nomeInput.value = animal.nome;
      animalLabel.textContent = `Você está solicitando a adoção de ${animal.nome}.`;
    } else {
      animalLabel.textContent = 'Animal não encontrado. Volte ao catálogo e escolha outro.';
      btnEnviar.disabled = true;
    }
  } catch (e) {
    console.error(e);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    erro.classList.remove('is-visible');
    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando...';

    const payload = {
      nome: document.getElementById('nome').value.trim(),
      email: document.getElementById('email').value.trim(),
      telefone: document.getElementById('telefone').value.trim(),
      mensagem: document.getElementById('mensagem').value.trim(),
      animalId: idInput.value,
      animalNome: nomeInput.value
    };

    try {
      const res = await fetch('/api/public/solicitacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao enviar');
      }

      form.hidden = true;
      sucesso.hidden = false;
    } catch (err) {
      erro.textContent = err.message || 'Não foi possível enviar. Tente novamente.';
      erro.classList.add('is-visible');
      btnEnviar.disabled = false;
      btnEnviar.textContent = 'Enviar solicitação';
    }
  });
});
