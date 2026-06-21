const DEFAULT_IMG = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80';

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const layout = document.getElementById('detalhe-layout');
  const titulo = document.getElementById('detalhe-titulo');
  const subtitulo = document.getElementById('detalhe-subtitulo');
  const breadcrumb = document.getElementById('breadcrumb-nome');

  if (!id) {
    layout.innerHTML = '<div class="empty-state"><h3>Animal não especificado</h3><p><a href="index.html#catalogo">Voltar ao catálogo</a></p></div>';
    return;
  }

  try {
    const res = await fetch(`/api/public/animais/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('Não encontrado');
    const animal = await res.json();

    document.title = `${animal.nome} — QuixaPet`;
    titulo.textContent = animal.nome;
    subtitulo.textContent = `${animal.especie} · ${animal.idade || ''} · ${animal.porte || ''}`;
    breadcrumb.textContent = animal.nome;

    const saudeItens = [];
    if (animal.saude?.castrado) saudeItens.push('Castrado');
    if (animal.saude?.vacinado) saudeItens.push('Vacinado');
    if (animal.saude?.vermifugado) saudeItens.push('Vermifugado');

    const sociabilidade = [];
    if (animal.sociavelCom?.caes) sociabilidade.push('Cães');
    if (animal.sociavelCom?.gatos) sociabilidade.push('Gatos');
    if (animal.sociavelCom?.criancas) sociabilidade.push('Crianças');

    layout.innerHTML = `
      <div class="detail-media">
        <img src="${animal.imagem || DEFAULT_IMG}" alt="${animal.nome}" width="600" height="450">
      </div>
      <div class="detail-info">
        <h2>Sobre ${animal.nome}</h2>
        <ul class="detail-meta pet-info__tags">
          <li>${animal.especie}</li>
          <li>${animal.raca || 'SRD'}</li>
          <li>${animal.sexo || ''}</li>
          <li>${animal.porte || ''}</li>
        </ul>
        <p class="detail-desc">${animal.descricao || 'Este animal está aguardando um lar. Entre em contato para saber mais sobre seu histórico e temperamento.'}</p>
        ${saudeItens.length ? `<ul class="saude-list">${saudeItens.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}
        ${sociabilidade.length ? `<p><strong>Compatível com:</strong> ${sociabilidade.join(', ')}</p>` : ''}
        ${animal.temperamento?.length ? `<p><strong>Temperamento:</strong> ${animal.temperamento.join(', ')}</p>` : ''}
        <div class="modal__footer">
          <a href="index.html#catalogo" class="btn-outline">← Voltar ao catálogo</a>
          <a href="solicitacao.html?animalId=${encodeURIComponent(animal.id)}" class="btn-detalhes" style="flex:1;margin:0;">Quero adotar</a>
        </div>
      </div>
      <section class="detail-similar">
        <h3>Animais similares</h3>
        <div id="similar-animals" class="similar-grid">Carregando...</div>
      </section>
    `;

    const similarContainer = document.getElementById('similar-animals');
    if (similarContainer) {
      fetch('/api/public/animais')
        .then(res => res.ok ? res.json() : Promise.reject('Falha'))
        .then(animais => {
          const similares = animais.filter(a => a.id !== animal.id && a.especie === animal.especie).slice(0, 3);
          if (!similares.length) {
            similarContainer.textContent = 'Não há outros pets similares no momento.';
            return;
          }
          similarContainer.innerHTML = similares.map(sim => `
            <article class="similar-card">
              <img src="${sim.imagem || DEFAULT_IMG}" alt="${sim.nome}" loading="lazy" width="160" height="120">
              <h4>${sim.nome}</h4>
              <p>${sim.idade || 'Idade não informada'} · ${sim.porte || ''}</p>
              <a href="detalhe.html?id=${encodeURIComponent(sim.id)}" class="btn-outline">Ver detalhes</a>
            </article>
          `).join('');
        })
        .catch(() => {
          similarContainer.textContent = 'Não foi possível carregar pets similares.';
        });
    }
  } catch (e) {
    titulo.textContent = 'Animal não encontrado';
    layout.innerHTML = '<div class="empty-state"><h3>Este animal não está mais disponível</h3><p><a href="index.html#catalogo" class="btn-detalhes" style="max-width:220px;margin:0 auto;display:block;text-align:center;">Ver catálogo</a></p></div>';
  }
});
