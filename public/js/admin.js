document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.getElementById('admin-table-body');
  const recentesBody = document.getElementById('admin-recentes-body');
  const solicitacoesBody = document.getElementById('solicitacoes-body');
  const formAnimal = document.getElementById('form-animal');
  const editIdInput = document.getElementById('animal-edit-id');
  const btnCancelar = document.getElementById('btn-cancelar-edicao');
  const btnSalvar = document.getElementById('btn-salvar-animal');
  const formTitulo = document.getElementById('form-animal-titulo');
  const toastContainer = document.getElementById('toast-container');

  let animaisCache = [];
  let solicitacoesCache = [];

  function toast(msg, tipo = '') {
    const el = document.createElement('div');
    el.className = `toast${tipo ? ` toast--${tipo}` : ''}`;
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function pillClass(status) {
    if (status === 'disponível' || status === 'aprovada') return 'admin-pill--ok';
    if (status === 'pendente' || status === 'em análise') return 'admin-pill--pending';
    if (status === 'recusada') return 'admin-pill--reject';
    return 'admin-pill--done';
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('pt-BR');
  }

  async function fetchUser() {
    try {
      const res = await fetch('/api/me');
      if (!res.ok) return;
      const { email } = await res.json();
      document.getElementById('admin-nome').textContent = email;
      document.getElementById('admin-avatar').textContent = email.charAt(0).toUpperCase();
    } catch (e) {
      console.error(e);
    }
  }

  function updateKPIs(animais, solicitacoes) {
    const disponiveis = animais.filter(a => a.status === 'disponível');
    const adotados = animais.filter(a => a.status === 'adotado');
    const emAnalise = animais.filter(a => a.status === 'em análise');
    const pendentes = solicitacoes.filter(s => s.status === 'pendente');
    const caes = disponiveis.filter(a => {
      const e = (a.especie || '').toLowerCase();
      return e === 'cão' || e === 'cachorro';
    });
    const gatos = disponiveis.filter(a => (a.especie || '').toLowerCase() === 'gato');

    document.getElementById('kpi-disponiveis').textContent = disponiveis.length;
    document.getElementById('kpi-pendentes').textContent = pendentes.length;
    document.getElementById('kpi-adotados').textContent = adotados.length;
    document.getElementById('kpi-total').textContent = animais.length;
    document.getElementById('kpi-disponiveis-hint').textContent = `${caes.length} cães · ${gatos.length} gatos`;

    document.getElementById('rel-caes').textContent = caes.length;
    document.getElementById('rel-gatos').textContent = gatos.length;
    document.getElementById('rel-analise').textContent = emAnalise.length;
    document.getElementById('rel-solicitacoes').textContent = solicitacoes.length;
  }

  function renderTable(animais) {
    tableBody.innerHTML = '';
    if (!animais.length) {
      tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Nenhum animal cadastrado.</td></tr>';
      return;
    }

    animais.forEach(animal => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${animal.nome}</strong></td>
        <td>${animal.especie}</td>
        <td>${animal.sexo || '—'}</td>
        <td>${animal.saude?.castrado ? 'Sim' : 'Não'}</td>
        <td>${formatDate(animal.dataCadastro)}</td>
        <td><span class="admin-pill ${pillClass(animal.status)}">${animal.status}</span></td>
        <td>
          <div class="admin-actions">
            <button type="button" class="admin-actions__btn admin-actions__btn--edit" data-edit="${animal.id}">Editar</button>
            <button type="button" class="admin-actions__btn admin-actions__btn--delete" data-delete="${animal.id}">Excluir</button>
          </div>
        </td>
      `;
      tableBody.appendChild(tr);
    });

    tableBody.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => iniciarEdicao(btn.dataset.edit));
    });
    tableBody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => removerAnimal(btn.dataset.delete));
    });
  }

  function renderRecentes(animais) {
    recentesBody.innerHTML = '';
    const recentes = [...animais]
      .sort((a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro))
      .slice(0, 5);

    if (!recentes.length) {
      recentesBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Sem cadastros.</td></tr>';
      return;
    }

    recentes.forEach(animal => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${animal.nome}</strong></td>
        <td>${animal.especie}</td>
        <td><span class="admin-pill ${pillClass(animal.status)}">${animal.status}</span></td>
        <td>${formatDate(animal.dataCadastro)}</td>
      `;
      recentesBody.appendChild(tr);
    });
  }

  function renderSolicitacoes(solicitacoes) {
    solicitacoesBody.innerHTML = '';
    if (!solicitacoes.length) {
      solicitacoesBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Nenhuma solicitação ainda.</td></tr>';
      return;
    }

    solicitacoes.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${s.nome}</strong></td>
        <td>${s.animalNome || s.animalId}</td>
        <td>${s.email}<br><small>${s.telefone}</small></td>
        <td>${formatDate(s.dataCriacao)}</td>
        <td><span class="admin-pill ${pillClass(s.status)}">${s.status}</span></td>
        <td>
          ${s.status === 'pendente' ? `
            <div class="admin-actions">
              <button type="button" class="admin-actions__btn admin-actions__btn--edit" data-aprovar="${s.id}">Aprovar</button>
              <button type="button" class="admin-actions__btn admin-actions__btn--delete" data-recusar="${s.id}">Recusar</button>
            </div>
          ` : '—'}
        </td>
      `;
      solicitacoesBody.appendChild(tr);
    });

    solicitacoesBody.querySelectorAll('[data-aprovar]').forEach(btn => {
      btn.addEventListener('click', () => atualizarSolicitacao(btn.dataset.aprovar, 'aprovada'));
    });
    solicitacoesBody.querySelectorAll('[data-recusar]').forEach(btn => {
      btn.addEventListener('click', () => atualizarSolicitacao(btn.dataset.recusar, 'recusada'));
    });
  }

  async function fetchAnimais() {
    tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Carregando...</td></tr>';
    try {
      const res = await fetch('/api/animais');
      animaisCache = await res.json();
      renderTable(animaisCache);
      renderRecentes(animaisCache);
      updateKPIs(animaisCache, solicitacoesCache);
    } catch (e) {
      tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#b54d24;">Erro ao carregar.</td></tr>';
    }
  }

  async function fetchSolicitacoes() {
    try {
      const res = await fetch('/api/solicitacoes');
      solicitacoesCache = await res.json();
      renderSolicitacoes(solicitacoesCache);
      updateKPIs(animaisCache, solicitacoesCache);
    } catch (e) {
      console.error(e);
    }
  }

  function getFormData() {
    const formData = new FormData();
    formData.append('nome', document.getElementById('add-nome').value.trim());
    formData.append('especie', document.getElementById('add-especie').value);
    formData.append('raca', document.getElementById('add-raca').value.trim() || 'SRD');
    formData.append('idade', document.getElementById('add-idade').value.trim());
    formData.append('sexo', document.getElementById('add-sexo').value);
    formData.append('porte', document.getElementById('add-porte').value);
    formData.append('status', document.getElementById('add-status').value);
    formData.append('imagem', document.getElementById('add-imagem').value.trim());
    formData.append('descricao', document.getElementById('add-descricao').value.trim());
    formData.append('temperamento', document.getElementById('add-temperamento').value);
    formData.append('castrado', document.getElementById('add-castrado').checked);
    formData.append('vacinado', document.getElementById('add-vacinado').checked);
    formData.append('vermifugado', document.getElementById('add-vermifugado').checked);
    formData.append('sociavelCaes', document.getElementById('add-sociavel-caes').checked);
    formData.append('sociavelGatos', document.getElementById('add-sociavel-gatos').checked);
    formData.append('sociavelCriancas', document.getElementById('add-sociavel-criancas').checked);

    const uploadFile = document.getElementById('add-imagem-upload').files[0];
    if (uploadFile) {
      formData.append('imagemUpload', uploadFile);
    }

    return formData;
  }

  function preencherForm(animal) {
    editIdInput.value = animal.id;
    document.getElementById('add-nome').value = animal.nome || '';
    document.getElementById('add-especie').value = animal.especie || '';
    document.getElementById('add-raca').value = animal.raca || '';
    document.getElementById('add-idade').value = animal.idade || '';
    document.getElementById('add-sexo').value = animal.sexo || '';
    document.getElementById('add-porte').value = animal.porte || '';
    document.getElementById('add-status').value = animal.status || 'disponível';
    document.getElementById('add-imagem').value = animal.imagem || '';
    document.getElementById('add-descricao').value = animal.descricao || '';
    document.getElementById('add-temperamento').value = (animal.temperamento || []).join(', ');
    document.getElementById('add-sociavel-caes').checked = !!animal.sociavelCom?.caes;
    document.getElementById('add-sociavel-gatos').checked = !!animal.sociavelCom?.gatos;
    document.getElementById('add-sociavel-criancas').checked = !!animal.sociavelCom?.criancas;
    document.getElementById('add-castrado').checked = !!animal.saude?.castrado;
    document.getElementById('add-vacinado').checked = !!animal.saude?.vacinado;
    document.getElementById('add-vermifugado').checked = !!animal.saude?.vermifugado;

    formTitulo.textContent = `Editar: ${animal.nome}`;
    btnSalvar.textContent = 'Salvar alterações';
    btnCancelar.hidden = false;
    navegarPara('cadastro');
    document.getElementById('form-animal').scrollIntoView({ behavior: 'smooth' });
  }

  function limparEdicao() {
    editIdInput.value = '';
    formAnimal.reset();
    document.getElementById('add-imagem-upload').value = '';
    formTitulo.textContent = 'Adicionar novo animal';
    btnSalvar.textContent = 'Cadastrar';
    btnCancelar.hidden = true;
  }

  function iniciarEdicao(id) {
    const animal = animaisCache.find(a => a.id === id);
    if (animal) preencherForm(animal);
  }

  formAnimal.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dados = getFormData();
    const editId = editIdInput.value;

    try {
      const url = editId ? `/api/animais/${editId}` : '/api/animais';
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        body: dados
      });

      if (!res.ok) throw new Error('Falha ao salvar');
      limparEdicao();
      toast(editId ? 'Animal atualizado!' : 'Animal cadastrado!', 'success');
      fetchAnimais();
    } catch (err) {
      toast('Erro ao salvar animal.', 'error');
    }
  });


  btnCancelar.addEventListener('click', limparEdicao);

  async function removerAnimal(id) {
    if (!confirm('Tem certeza que deseja excluir este animal?')) return;
    try {
      const res = await fetch(`/api/animais/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast('Animal excluído.', 'success');
      fetchAnimais();
    } catch (e) {
      toast('Erro ao excluir.', 'error');
    }
  }

  async function atualizarSolicitacao(id, status) {
    try {
      const res = await fetch(`/api/solicitacoes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error();
      toast(status === 'aprovada' ? 'Solicitação aprovada!' : 'Solicitação recusada.', 'success');
      fetchSolicitacoes();
      fetchAnimais();
    } catch (e) {
      toast('Erro ao atualizar solicitação.', 'error');
    }
  }

  function navegarPara(section) {
    document.querySelectorAll('.admin-section').forEach(s => {
      s.classList.toggle('is-active', s.dataset.section === section);
    });
    document.querySelectorAll('.admin-nav__link').forEach(link => {
      link.classList.toggle('is-active', link.dataset.section === section);
    });
    document.getElementById('admin-layout').classList.remove('is-sidebar-open');
  }

  document.querySelectorAll('.admin-nav__link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navegarPara(link.dataset.section);
    });
  });

  document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.getElementById('admin-layout').classList.toggle('is-sidebar-open');
  });

  fetchUser();
  fetchAnimais();
  fetchSolicitacoes();
});
