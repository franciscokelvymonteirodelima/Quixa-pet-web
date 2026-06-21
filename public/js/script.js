const DEFAULT_IMG = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80';

document.addEventListener('DOMContentLoaded', () => {
  const gridContainer = document.getElementById('grid-animais');
  const filterBtns = document.querySelectorAll('.quick-filters__btn');
  const searchInput = document.getElementById('catalog-search');
  const filterPorte = document.getElementById('catalog-filter-porte');
  const filterStatus = document.getElementById('catalog-filter-status');
  const showFavoritesBtn = document.getElementById('catalog-show-favorites');
  const modal = document.getElementById('modal-detalhe');
  const modalTitulo = document.getElementById('modal-titulo');
  const modalConteudo = document.getElementById('modal-conteudo');
  const modalFechar = document.getElementById('modal-fechar');

  let allAnimais = [];
  let filtroAtual = 'todos';
  let filtroPorte = 'todos';
  let filtroStatus = 'todos';
  let favoritosAtivos = false;
  let favoritos = new Set(JSON.parse(localStorage.getItem('quixapetFavoritos') || '[]'));

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

  function isNovo(dataCadastro) {
    return (Date.now() - new Date(dataCadastro).getTime()) < 7 * 24 * 60 * 60 * 1000;
  }

  function filtrarPorEspecie(animais, tipo) {
    if (tipo === 'todos') return animais;
    if (tipo === 'cachorros') {
      return animais.filter(a => {
        const e = (a.especie || '').toLowerCase();
        return e === 'cão' || e === 'cachorro';
      });
    }
    if (tipo === 'gatos') {
      return animais.filter(a => (a.especie || '').toLowerCase() === 'gato');
    }
    return animais;
  }

  function filtrarPorPorte(animais, porte) {
    if (porte === 'todos') return animais;
    return animais.filter(a => (a.porte || '').toLowerCase() === porte.toLowerCase());
  }

  function filtrarPorStatus(animais, status) {
    if (status === 'todos') return animais;
    return animais.filter(a => (a.status || '').toLowerCase() === status.toLowerCase());
  }

  function filtrarPorFavoritos(animais) {
    if (!favoritosAtivos) return animais;
    return animais.filter(a => favoritos.has(String(a.id)));
  }

  function filtrarPorBusca(animais, termo) {
    if (!termo) return animais;
    const q = termo.toLowerCase();
    return animais.filter(a =>
      (a.nome || '').toLowerCase().includes(q) ||
      (a.raca || '').toLowerCase().includes(q) ||
      (a.especie || '').toLowerCase().includes(q)
    );
  }

  function aplicarFiltros() {
    let resultado = filtrarPorEspecie(allAnimais, filtroAtual);
    resultado = filtrarPorPorte(resultado, filtroPorte.value);
    resultado = filtrarPorStatus(resultado, filterStatus.value);
    resultado = filtrarPorBusca(resultado, searchInput.value.trim());
    resultado = filtrarPorFavoritos(resultado);
    renderAnimais(resultado);
  }

  function renderEmptyState(mensagem, comRetry) {
    gridContainer.innerHTML = `
      <div class="empty-state">
        <p class="empty-state__icon" aria-hidden="true">🐾</p>
        <h3>${escapeHtml(mensagem)}</h3>
        <p>Tente outro filtro ou volte mais tarde.</p>
        ${comRetry ? '<button type="button" class="btn-detalhes" id="btn-retry" style="max-width:200px;margin:0 auto;">Tentar novamente</button>' : ''}
      </div>
    `;
    const retry = document.getElementById('btn-retry');
    if (retry) retry.addEventListener('click', fetchAnimais);
  }

  function buildTags(animal) {
    const tags = [animal.especie, animal.porte].filter(Boolean);
    if (animal.saude?.castrado) tags.push('Castrado');
    if (animal.saude?.vacinado) tags.push('Vacinado');
    return tags.map(t => `<li>${escapeHtml(t)}</li>`).join('');
  }

  function criarBotaoFavorito(animal) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn-favorite ${favoritos.has(String(animal.id)) ? 'is-active' : ''}`;
    btn.setAttribute('aria-label', favoritos.has(String(animal.id)) ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
    btn.textContent = favoritos.has(String(animal.id)) ? '♥ Favorito' : '♡ Favoritar';
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const animalId = String(animal.id);
      if (favoritos.has(animalId)) {
        favoritos.delete(animalId);
      } else {
        favoritos.add(animalId);
      }
      localStorage.setItem('quixapetFavoritos', JSON.stringify([...favoritos]));
      aplicarFiltros();
      btn.classList.toggle('is-active');
      btn.textContent = favoritos.has(animalId) ? '♥ Favorito' : '♡ Favoritar';
      btn.setAttribute('aria-label', favoritos.has(animalId) ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
    });
    return btn;
  }

  function abrirModal(animal) {
    const saude = [];
    if (animal.saude?.castrado) saude.push('Castrado');
    if (animal.saude?.vacinado) saude.push('Vacinado');
    if (animal.saude?.vermifugado) saude.push('Vermifugado');

    modalTitulo.textContent = animal.nome;
    modalConteudo.innerHTML = `
      <img class="modal__img" src="${escapeHtml(animal.imagem || DEFAULT_IMG)}" alt="${escapeHtml(animal.nome)}">
      <p class="modal__desc">${escapeHtml(animal.descricao || 'Sem descrição disponível.')}</p>
      <ul class="modal__tags pet-info__tags">
        <li>${escapeHtml(animal.especie)}</li>
        <li>${escapeHtml(animal.idade || 'Idade não informada')}</li>
        <li>${escapeHtml(animal.sexo || '')}</li>
        <li>${escapeHtml(animal.porte || '')}</li>
        ${saude.map(s => `<li>${s}</li>`).join('')}
      </ul>
      <div class="modal__footer">
        <a href="detalhe.html?id=${encodeURIComponent(animal.id)}" class="btn-outline">Página completa</a>
        <a href="solicitacao.html?animalId=${encodeURIComponent(animal.id)}" class="btn-detalhes" style="flex:1;margin:0;">Quero adotar</a>
      </div>
    `;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function fecharModal() {
    modal.classList.remove('is-open');
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  function renderAnimais(animais) {
    gridContainer.innerHTML = '';

    if (animais.length === 0) {
      renderEmptyState('Nenhum animal encontrado', false);
      return;
    }

    animais.forEach(animal => {
      const article = document.createElement('article');
      article.className = 'pet-card';
      article.innerHTML = `
        <div class="pet-card__media">
          ${isNovo(animal.dataCadastro) ? '<span class="badge">Novo</span>' : ''}
          <img src="${escapeHtml(animal.imagem || DEFAULT_IMG)}" alt="${escapeHtml(animal.nome)}" width="320" height="240" loading="lazy" decoding="async">
        </div>
        <div class="pet-info">
          <h3>${escapeHtml(animal.nome)}</h3>
          <p class="pet-info__meta">
            <span class="pet-info__pin" aria-hidden="true">🐾</span>
            <span>${escapeHtml(animal.especie)} · ${escapeHtml(animal.idade || '')}</span>
          </p>
          <ul class="pet-info__tags" aria-label="Características">
            ${buildTags(animal)}
          </ul>
          <div class="pet-card__actions">
            <button type="button" class="btn-detalhes btn-ver-detalhes">Ver detalhes</button>
            <a href="solicitacao.html?animalId=${encodeURIComponent(animal.id)}" class="btn-outline">Quero adotar</a>
            <button type="button" class="btn-favorite-card" aria-label="Adicionar aos favoritos">${favoritos.has(String(animal.id)) ? '♥ Favorito' : '♡ Favoritar'}</button>
          </div>
        </div>
      </article>`;

      const detalhar = article.querySelector('.btn-ver-detalhes');
      const favoritoBtn = article.querySelector('.btn-favorite-card');
      if (detalhar) {
        detalhar.addEventListener('click', () => abrirModal(animal));
      }
      if (favoritoBtn) {
        favoritoBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          const animalId = String(animal.id);
          if (favoritos.has(animalId)) {
            favoritos.delete(animalId);
          } else {
            favoritos.add(animalId);
          }
          localStorage.setItem('quixapetFavoritos', JSON.stringify([...favoritos]));
          favoritoBtn.textContent = favoritos.has(animalId) ? '♥ Favorito' : '♡ Favoritar';
          favoritoBtn.setAttribute('aria-label', favoritos.has(animalId) ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
          favoritoBtn.classList.toggle('is-active', favoritos.has(animalId));
          aplicarFiltros();
        });
        favoritoBtn.classList.toggle('is-active', favoritos.has(String(animal.id)));
      }

      gridContainer.appendChild(article);
    });
  }

  async function fetchStats() {
    try {
      const res = await fetch('/api/public/stats');
      if (!res.ok) return;
      const stats = await res.json();
      document.getElementById('stat-disponiveis').textContent = stats.disponiveis;
      document.getElementById('stat-adotados').textContent = stats.adotados;
      const lede = document.getElementById('hero-lede');
      if (lede && stats.disponiveis > 0) {
        lede.textContent = `${stats.disponiveis} animais aguardando um lar seguro, com triagem e acompanhamento das nossas ONGs parceiras.`;
      }
    } catch (e) {
      console.error(e);
    }
  }

  function showLoading() {
    gridContainer.innerHTML = `
      <div class="loading-grid">
        <div class="skeleton-card"><div class="skeleton-card__media"></div><div class="skeleton-card__body"><div class="skeleton-line"></div><div class="skeleton-line skeleton-line--short"></div><div class="skeleton-line skeleton-line--btn"></div></div></div>
        <div class="skeleton-card"><div class="skeleton-card__media"></div><div class="skeleton-card__body"><div class="skeleton-line"></div><div class="skeleton-line skeleton-line--short"></div><div class="skeleton-line skeleton-line--btn"></div></div></div>
        <div class="skeleton-card"><div class="skeleton-card__media"></div><div class="skeleton-card__body"><div class="skeleton-line"></div><div class="skeleton-line skeleton-line--short"></div><div class="skeleton-line skeleton-line--btn"></div></div></div>
      </div>
    `;
  }

  async function fetchAnimais() {
    showLoading();
    try {
      const response = await fetch('/api/public/animais');
      if (!response.ok) throw new Error('Falha ao carregar');
      allAnimais = await response.json();
      aplicarFiltros();
    } catch (error) {
      console.error(error);
      renderEmptyState('Não foi possível carregar os animais', true);
    }
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filtroAtual = btn.dataset.filter;
      aplicarFiltros();
    });
  });

  searchInput.addEventListener('input', aplicarFiltros);
  filterPorte.addEventListener('change', () => {
    filtroPorte = filterPorte.value;
    aplicarFiltros();
  });
  filterStatus.addEventListener('change', () => {
    filtroStatus = filterStatus.value;
    aplicarFiltros();
  });
  showFavoritesBtn.addEventListener('click', () => {
    favoritosAtivos = !favoritosAtivos;
    showFavoritesBtn.textContent = favoritosAtivos ? 'Ver todos' : 'Meus favoritos';
    showFavoritesBtn.classList.toggle('is-active', favoritosAtivos);
    aplicarFiltros();
  });

  modalFechar.addEventListener('click', fecharModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) fecharModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) fecharModal();
  });

  fetchAnimais();
  fetchStats();
});
