document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.auth-tab-button');
  const panels = document.querySelectorAll('.auth-panel');
  const formLogin = document.getElementById('form-login-user');
  const formRegister = document.getElementById('form-register-user');
  const loginError = document.getElementById('login-error');
  const registerError = document.getElementById('register-error');
  const navMeuPerfil = document.getElementById('nav-meu-perfil');
  const authState = document.getElementById('auth-state');

  function showTab(tab) {
    tabs.forEach(button => button.classList.toggle('is-active', button.dataset.tab === tab));
    panels.forEach(panel => panel.classList.toggle('is-active', panel.id === `panel-${tab}`));
  }

  tabs.forEach(button => {
    button.addEventListener('click', () => {
      showTab(button.dataset.tab);
    });
  });

  async function fetchJson(url, options) {
    const res = await fetch(url, options);
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  }

  async function getCurrentUser() {
    const res = await fetch('/api/usuarios/me');
    if (!res.ok) throw new Error('Não autenticado');
    return res.json();
  }

  const params = new URLSearchParams(window.location.search);
  const returnTo = params.get('returnTo') || 'perfil.html';

  getCurrentUser()
    .then(user => {
      if (navMeuPerfil) navMeuPerfil.hidden = false;
      if (authState) authState.hidden = false;
      if (returnTo && !returnTo.includes('usuario.html')) {
        window.location.href = returnTo;
      }
    })
    .catch(() => {
      if (navMeuPerfil) navMeuPerfil.hidden = true;
      if (authState) authState.hidden = true;
    });

  formLogin.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginError.textContent = '';
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
      await fetchJson('/api/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      window.location.href = returnTo;
    } catch (error) {
      loginError.textContent = error.error || 'Falha ao entrar. Verifique suas credenciais.';
    }
  });

  formRegister.addEventListener('submit', async (event) => {
    event.preventDefault();
    registerError.textContent = '';
    const nome = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;

    try {
      await fetchJson('/api/usuarios/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, password })
      });
      window.location.href = returnTo;
    } catch (error) {
      registerError.textContent = error.error || 'Falha ao cadastrar. Tente novamente.';
    }
  });
});
