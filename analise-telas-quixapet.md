# Análise das Telas — QuixaPet

**Data:** 15/06/2026  
**Escopo:** Telas públicas e administrativas (`public/`) — HTML, CSS e JavaScript  
**Objetivo:** Identificar o que já está bom, o que precisa melhorar e o que falta para o sistema ficar completo.

---

## 1. Visão geral do projeto

O **QuixaPet** é uma plataforma de adoção de animais em Quixadá com três telas principais:

| Tela | Arquivo | Função |
|------|---------|--------|
| Catálogo público | `index.html` + `script.js` | Listar animais disponíveis para adoção |
| Login | `login.html` | Acesso restrito da equipe |
| Painel admin | `admin.html` + `admin.js` | Gestão de cadastros |

O design visual está **acima da média** para um projeto acadêmico: paleta coerente (sertão/Quixadá), tipografia (DM Sans + Fraunces), layout responsivo e boa preocupação com acessibilidade (skip links, `aria-label`, `lang="pt-BR"`).

---

## 2. Pontos fortes (o que já está bem feito)

### 2.1 Design e CSS (`style.css`)

- **Design system** organizado com variáveis CSS (`--color-*`, `--space-*`, `--radius-*`).
- **Responsividade** em header, hero, galeria, footer, login e admin.
- **Acessibilidade:** `prefers-reduced-motion`, `:focus-visible`, classes `.visually-hidden`.
- **Componentes reutilizáveis:** `.pet-card`, `.btn-detalhes`, `.admin-kpi`, `.admin-table`, etc.
- **Identidade visual** consistente entre as três telas.

### 2.2 HTML semântico

- Uso correto de `<header>`, `<main>`, `<section>`, `<article>`, `<nav>`, `<footer>`.
- Meta tags de descrição e `theme-color`.
- `noindex` nas páginas administrativas.

### 2.3 Integração parcial com API

- **`script.js`:** busca animais, renderiza cards dinamicamente e filtra por espécie.
- **`admin.js`:** lista animais, cadastra novos, exclui registros e atualiza um KPI.
- **Login funcional** com redirecionamento e mensagens de erro via query string.

---

## 3. Problemas críticos (corrigir primeiro)

### 3.1 Catálogo público não carrega os animais

No `src/server.js`, **todas** as rotas `/api/*` exigem autenticação:

```js
app.use('/api', requireAuth, animalRouter);
```

Porém, `script.js` na página pública chama `GET /api/animais` **sem estar logado**. Resultado: o catálogo exibe a mensagem de erro em vez dos animais.

**Solução sugerida:** criar uma rota pública somente leitura, por exemplo:

- `GET /api/public/animais` — sem `requireAuth`, retornando apenas animais com `status: 'disponível'`
- Manter `POST`, `PUT` e `DELETE` protegidos no painel admin

### 3.2 Bug no CSS do menu mobile

Em `style.css` (por volta da linha 172), o seletor `.menu-toggle {` está **ausente**. As propriedades do botão hambúrguer ficaram soltas, o que pode quebrar o menu em telas pequenas.

**Correção:** adicionar `.menu-toggle {` antes do bloco de estilos.

### 3.3 Pasta de assets inexistente

O HTML referencia imagens que **não existem** no repositório:

- `assets/dog-exemplo.jpg`
- `assets/cat-exemplo.jpg`
- `assets/galinha-choca.jpg` (hero)
- `assets/logo-quixapet.png` (login)
- `assets/default.jpg` (fallback no JS)

**Ação:** criar `public/assets/` com as imagens ou usar apenas URLs do backend (Unsplash já configurado no router).

### 3.4 Mensagens contraditórias no admin

- Subtítulo do painel: *"dados ilustrativos até integração com a API"*
- Aviso no rodapé: *"Painel conectado à API em tempo real"*

Atualizar os textos para refletir o estado real e evitar confusão na apresentação do projeto.

---

## 4. Melhorias por tela

### 4.1 Página inicial (`index.html` + `script.js`)

#### O que funciona
- Hero com filtros rápidos (Cachorros / Gatos / Ver todos).
- Cards dinâmicos com badge "Novo" (últimos 7 dias).
- Animação `fadeIn` nos cards.

#### O que melhorar

| Item | Situação atual | Sugestão |
|------|----------------|----------|
| Cards estáticos no HTML | Dois `<article>` hardcoded que o JS substitui | Remover do HTML; deixar só um placeholder de "Carregando..." |
| Estatísticas (50+, 12 ONGs) | Valores fixos | Calcular a partir da API (`animais.length`, etc.) |
| "Ver detalhes" | `alert()` com texto cru | Modal ou página `detalhe.html?id=...` com layout bonito |
| Filtros ativos | Classe `.active` sem estilo no CSS | Adicionar estilo visual ao botão selecionado |
| Localização | Modelo tem dados, tela não mostra bairro/cidade | Exibir localização nos cards (como no HTML estático original) |
| Busca | Não existe | Campo de busca por nome/raça |
| Estado vazio / erro | Texto simples centralizado | Componente visual (ícone + mensagem + botão "Tentar novamente") |
| Loading | Nenhum feedback | Skeleton cards ou spinner enquanto carrega |
| Adoção | Botão só mostra detalhes | Botão "Quero adotar" → formulário de interesse |

#### Campos do modelo não usados na tela pública

O backend suporta: `raca`, `descricao`, `temperamento`, `sociavelCom`, `saude` (vacinado, vermifugado). Nenhum aparece na interface pública — são essenciais para adoção responsável.

---

### 4.2 Login (`login.html`)

#### O que funciona
- Layout dividido (aside + formulário).
- Validação HTML5 (`required`, `minlength`, `type="email"`).
- Mensagens de erro para credenciais inválidas e acesso negado.

#### O que melhorar

| Item | Sugestão |
|------|----------|
| Estilos inline no erro | Mover para `.login-error` no CSS |
| Feedback ao enviar | Estado "Entrando..." no botão + desabilitar submit |
| Mostrar/ocultar senha | Ícone no campo de senha |
| Script inline | Mover lógica para `login.js` (consistência com outras telas) |
| Validação visual | Borda vermelha + mensagem abaixo do campo inválido |
| Favicon | Adicionar ícone 🐾 na aba do navegador |

> "Esqueci minha senha" e cadastro de usuários só fazem sentido se o projeto evoluir para múltiplos administradores.

---

### 4.3 Painel admin (`admin.html` + `admin.js`)

#### O que funciona
- Layout com sidebar, topbar, KPIs e tabela.
- CRUD parcial: **criar**, **listar** e **excluir** animais.
- Integração com Firebase via API.

#### O que melhorar

| Item | Situação atual | Sugestão |
|------|----------------|----------|
| Menu lateral | Links com `href="#"` (Animais, Solicitações, ONGs, Relatórios) | Implementar seções ou páginas separadas |
| Editar animal | Rota `PUT` existe, UI não | Botão "Editar" + modal ou formulário pré-preenchido |
| Formulário de cadastro | Estilos inline (`style="..."`) | Classes CSS (`.admin-form`, `.admin-form__field`) |
| Campos do formulário | Só nome, espécie, idade, sexo, castrado, porte | Adicionar: imagem (URL), descrição, raça, vacinado, vermifugado, status |
| Upload de foto | Não existe | URL por enquanto; depois Firebase Storage |
| KPIs | Só "Animais ativos" é dinâmico | Demais KPIs dependem de módulos ainda inexistentes |
| Usuário logado | Texto fixo "Administrador" | Exibir e-mail da sessão (endpoint `GET /api/me`) |
| Confirmações | `alert()` e `confirm()` | Toasts ou modais estilizados |
| Tabela | Sem paginação/busca | Busca e ordenação quando houver muitos registros |
| Mobile | Sidebar sempre visível | Menu colapsável ou drawer no admin |
| Feedback de sucesso | Silencioso após cadastro | Toast: "Animal cadastrado com sucesso!" |

---

## 5. O que falta para o sistema ficar completo

Organizado por prioridade, do essencial ao desejável.

### Prioridade ALTA — MVP funcional

- [ ] **Rota pública de leitura** para o catálogo funcionar sem login
- [ ] **Corrigir CSS** do `.menu-toggle`
- [ ] **Adicionar assets** ou remover referências quebradas
- [ ] **Página ou modal de detalhes** do animal (substituir `alert()`)
- [ ] **Editar animal** no painel admin (usar `PUT /api/animais/:id`)
- [ ] **Estilizar formulário admin** (remover inline styles)
- [ ] **Campos completos** no cadastro: descrição, imagem, saúde (vacinas)
- [ ] **Estados de loading e erro** consistentes em todas as telas
- [ ] **Atualizar textos** contraditórios no admin

### Prioridade MÉDIA — Experiência completa

- [ ] **Formulário de solicitação de adoção** na página pública
  - Nome, telefone, e-mail, mensagem, animal escolhido
  - Salvar no Firebase (coleção `solicitacoes`)
- [ ] **Tela "Solicitações"** no admin para aprovar/recusar pedidos
- [ ] **Alterar status** do animal: disponível → em análise → adotado
- [ ] **KPIs dinâmicos** ligados aos dados reais
- [ ] **Seção ONGs** com listagem real (nome, contato, animais vinculados)
- [ ] **Busca e filtros avançados** (porte, sexo, castrado, status)
- [ ] **Estatísticas dinâmicas** na home (substituir 50+ e 12 fixos)
- [ ] **Favicon** e imagem Open Graph para compartilhamento
- [ ] **Página 404** personalizada

### Prioridade BAIXA — Polimento e extras

- [ ] **Relatórios** (adoções por mês, animais por espécie) — gráficos simples
- [ ] **Upload de imagens** via Firebase Storage
- [ ] **Múltiplos usuários admin** com papéis (coordenador, voluntário)
- [ ] **PWA** (instalar no celular, offline básico)
- [ ] **Dark mode** opcional
- [ ] **Testes automatizados** (E2E do fluxo login → cadastro → catálogo)
- [ ] **Internacionalização** (se necessário)

---

## 6. Fluxo ideal do usuário (quando completo)

```
Visitante                          Administrador
    |                                    |
    v                                    v
 index.html                         login.html
 (catálogo API)                          |
    |                                    v
    +---> Filtrar / Buscar          admin.html
    |                                    |
    +---> Ver detalhes              Listar / Cadastrar
    |     (modal/página)            / Editar / Excluir
    |                                    |
    +---> Solicitar adoção          Gerenciar solicitações
          (formulário)                     |
          |                                v
          v                          Alterar status
    Aguarda contato                 Marcar como adotado
    da ONG                               |
                                         v
                                   Relatórios / KPIs
```

Hoje o fluxo está **pela metade**: o admin gerencia animais, mas o visitante não consegue ver o catálogo (bloqueio de API), não há detalhes adequados nem solicitação de adoção.

---

## 7. Checklist técnico rápido

### Arquivos a criar

```
public/
  assets/                    ← imagens e logo
  detalhe.html               ← página de detalhes do animal (opcional)
  js/
    login.js                 ← lógica do login (hoje inline)
  solicitacao.html           ← formulário de adoção (opcional)
```

### Arquivos a ajustar

```
public/css/style.css         ← .menu-toggle, .quick-filters__btn.active, .admin-form
public/index.html            ← remover cards estáticos, placeholder loading
public/js/script.js          ← modal de detalhes, stats dinâmicos
public/admin.html            ← formulário com classes CSS, botão editar
public/js/admin.js           ← editar, toasts, dados do usuário
src/server.js                ← rota pública GET animais
```

### Endpoints sugeridos (backend)

| Método | Rota | Auth | Uso na tela |
|--------|------|------|-------------|
| GET | `/api/public/animais` | Não | Catálogo público |
| GET | `/api/public/animais/:id` | Não | Detalhes |
| POST | `/api/solicitacoes` | Não | Formulário de adoção |
| GET | `/api/solicitacoes` | Sim | Admin — solicitações |
| PATCH | `/api/solicitacoes/:id` | Sim | Aprovar/recusar |
| GET | `/api/me` | Sim | Nome/e-mail no topbar |

---

## 8. Ordem sugerida de implementação

Para terminar o projeto de forma organizada, siga esta sequência:

1. **Correções urgentes** (1–2 dias)
   - Rota pública, CSS do menu, assets, textos do admin

2. **Catálogo público completo** (2–3 dias)
   - Detalhes do animal, loading/erro, stats dinâmicos, filtros visuais

3. **Admin CRUD completo** (2–3 dias)
   - Editar, formulário estilizado, todos os campos, feedback visual

4. **Fluxo de adoção** (3–4 dias)
   - Formulário público + tela de solicitações no admin + status do animal

5. **Módulos complementares** (3–5 dias)
   - ONGs, relatórios, busca avançada, polish final

**Estimativa total:** 2 a 3 semanas trabalhando de forma consistente.

---

## 9. Resumo executivo

| Aspecto | Nota | Comentário |
|---------|------|------------|
| Visual / UI | ⭐⭐⭐⭐ | Design profissional, paleta e tipografia coerentes |
| HTML / Acessibilidade | ⭐⭐⭐⭐ | Boa base semântica e ARIA |
| CSS / Responsivo | ⭐⭐⭐½ | Sólido, mas com bug no menu mobile |
| JavaScript | ⭐⭐⭐ | Integração iniciada; falta detalhes, edição e UX |
| Completude funcional | ⭐⭐ | Admin parcial; público bloqueado; sem adoção |
| Consistência dados ↔ telas | ⭐⭐ | Modelo rico, telas usam poucos campos |

**Conclusão:** O QuixaPet tem uma **base visual e estrutural muito boa**. O que falta é conectar as peças (API pública, detalhes, adoção, edição no admin) e corrigir bugs que impedem o catálogo de funcionar. Com as correções da Prioridade ALTA e o fluxo de adoção da Prioridade MÉDIA, o projeto estará **completo e apresentável** para entrega acadêmica ou demonstração real.

---

*Documento gerado com base na análise dos arquivos em `public/` e integração com `src/server.js` e `routers/AnimalRouter.js`.*
