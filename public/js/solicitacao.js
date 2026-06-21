document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const animalId = params.get('animalId');
  const form = document.getElementById('form-solicitacao');
  const sucesso = document.getElementById('form-sucesso');
  const sucessoTexto = document.getElementById('sucesso-texto');
  const erro = document.getElementById('form-erro');
  const btnEnviar = document.getElementById('btn-enviar');
  const animalLabel = document.getElementById('solicitacao-animal');

  const idInput = document.getElementById('animal-id');
  const nomeInput = document.getElementById('animal-nome');
  const emailInput = document.getElementById('email');

  async function fetchUser() {
    try {
      const res = await fetch('/api/usuarios/me');
      if (!res.ok) {
        throw new Error('Não autenticado');
      }
      return await res.json();
    } catch (err) {
      const returnTo = `solicitacao.html?animalId=${encodeURIComponent(animalId || '')}`;
      window.location.href = `usuario.html?returnTo=${encodeURIComponent(returnTo)}`;
      return null;
    }
  }

  const user = await fetchUser();
  if (!user) return;

  emailInput.value = user.email;
  emailInput.disabled = true;
  nomeInput.value = user.nome || '';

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
    animalLabel.textContent = 'Não foi possível verificar o animal. Tente novamente mais tarde.';
    btnEnviar.disabled = true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    erro.classList.remove('is-visible');
    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando...';

    const payload = {
      nome: document.getElementById('nome').value.trim(),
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
        throw new Error(data.error || 'Erro ao enviar a solicitação');
      }

      localStorage.setItem('quixapetUserEmail', emailInput.value.trim());
      form.hidden = true;
      sucesso.hidden = false;
      sucessoTexto.textContent = `Solicitação para ${payload.animalNome} enviada com sucesso. Você pode acompanhar o status em Meu perfil.`;
    } catch (err) {
      erro.textContent = err.message || 'Não foi possível enviar. Tente novamente.';
      erro.classList.add('is-visible');
      btnEnviar.disabled = false;
      btnEnviar.textContent = 'Enviar solicitação';
    }
  });
});
