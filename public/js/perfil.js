document.addEventListener('DOMContentLoaded', () => {
  const perfilEmail = document.getElementById('perfil-email');
  const perfilTotal = document.getElementById('perfil-total');
  const perfilTabela = document.getElementById('perfil-tabela');
  const perfilTabelaBody = document.getElementById('perfil-tabela-body');
  const perfilMensagem = document.getElementById('perfil-mensagem');
  const btnAtualizar = document.getElementById('btn-atualizar-solicitacoes');
  const btnAlterarEmail = document.getElementById('btn-alterar-email');
  const formEmail = document.getElementById('form-email');
  const btnCancelarEmail = document.getElementById('btn-cancelar-email');
  const perfilInputEmail = document.getElementById('perfil-input-email');

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('pt-BR');
  }

  function mostrarMensagens(total) {
    if (total === 0) {
      perfilTabela.hidden = true;
      perfilMensagem.hidden = false;
      perfilTotal.textContent = '0';
    } else {
      perfilTabela.hidden = false;
      perfilMensagem.hidden = true;
      perfilTotal.textContent = String(total);
    }
  }

  function renderSolicitacoes(solicitacoes) {
    perfilTabelaBody.innerHTML = '';
    if (!solicitacoes.length) {
      mostrarMensagens(0);
      return;
    }

    solicitacoes.forEach(s => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${s.animalNome || s.animalId}</td>
        <td>${s.status}</td>
        <td>${s.email}<br><small>${s.telefone}</small></td>
        <td>${formatDate(s.dataCriacao)}</td>
        <td><a class="btn-outline" href="detalhe.html?id=${encodeURIComponent(s.animalId)}">Ver animal</a></td>
      `;
      perfilTabelaBody.appendChild(row);
    });

    mostrarMensagens(solicitacoes.length);
  }

  function carregarEmail(email) {
    perfilEmail.textContent = email || 'Não disponível';
    perfilInputEmail.value = email || '';
  }

  async function fetchUser() {
    try {
      const res = await fetch('/api/usuarios/me');
      if (!res.ok) throw new Error('Não autenticado');
      return await res.json();
    } catch (error) {
      window.location.href = '/usuario.html?returnTo=/perfil.html';
      return null;
    }
  }

  function toast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast--success';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  async function fetchSolicitacoes() {
    perfilTabelaBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem 0;">Carregando...</td></tr>';
    perfilTabela.hidden = false;
    perfilMensagem.hidden = true;
    try {
      const res = await fetch('/api/usuarios/solicitacoes');
      if (!res.ok) throw new Error('Falha ao buscar solicitações');
      const solicitacoes = await res.json();
      renderSolicitacoes(solicitacoes);
    } catch (error) {
      console.error(error);
      perfilTabelaBody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#b54d24;padding:2rem 0;">Não foi possível carregar suas solicitações.</td></tr>';
      perfilTotal.textContent = '—';
    }
  }

  const btnLogout = document.getElementById('btn-logout');
  const perfilFavoritos = document.getElementById('perfil-favoritos');
  const btnVerFavoritos = document.getElementById('btn-ver-favoritos');

  btnAlterarEmail.addEventListener('click', () => {
    formEmail.hidden = false;
    perfilInputEmail.focus();
  });

  btnCancelarEmail.addEventListener('click', () => {
    formEmail.hidden = true;
  });

  formEmail.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const res = await fetch('/api/usuarios/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: perfilInputEmail.value.trim() })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Falha ao atualizar e-mail');
      }
      const data = await res.json();
      carregarEmail(data.email);
      toast('E-mail atualizado com sucesso');
    } catch (error) {
      console.error(error);
      alert(error.message || 'Erro ao atualizar e-mail');
    } finally {
      formEmail.hidden = true;
    }
  });

  btnAtualizar.addEventListener('click', () => {
    fetchSolicitacoes();
  });

  btnLogout.addEventListener('click', async () => {
    btnLogout.disabled = true;
    try {
      const res = await fetch('/api/usuarios/logout', { method: 'POST' });
      if (!res.ok) throw new Error('Falha ao sair');
      window.location.href = '/usuario.html';
    } catch (error) {
      console.error(error);
      alert('Não foi possível sair. Tente novamente.');
      btnLogout.disabled = false;
    }
  });

  btnVerFavoritos.addEventListener('click', () => {
    const favoritos = JSON.parse(localStorage.getItem('quixapetFavoritos') || '[]');
    if (!favoritos.length) {
      alert('Você ainda não salvou nenhum favorito.');
      return;
    }
    window.location.href = 'index.html#catalogo';
  });

  function atualizarFavoritos() {
    const favoritos = JSON.parse(localStorage.getItem('quixapetFavoritos') || '[]');
    perfilFavoritos.textContent = String(favoritos.length);
  }

  (async () => {
    const user = await fetchUser();
    if (!user) return;
    carregarEmail(user.email);
    atualizarFavoritos();
    fetchSolicitacoes();
  })();
});
