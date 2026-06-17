document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const error = params.get('error');
  const errorElement = document.getElementById('login-error');
  const form = document.getElementById('form-login');
  const btnLogin = document.getElementById('btn-login');
  const passwordInput = document.getElementById('password');
  const togglePassword = document.getElementById('toggle-password');

  const messages = {
    '1': 'Usuário ou senha incorretos. Tente novamente.',
    unauthorized: 'Acesso negado. Faça login para continuar.'
  };

  if (error && messages[error]) {
    errorElement.textContent = messages[error];
    errorElement.classList.add('is-visible');
  }

  togglePassword.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePassword.textContent = isPassword ? 'Ocultar' : 'Ver';
    togglePassword.setAttribute('aria-label', isPassword ? 'Ocultar senha' : 'Mostrar senha');
  });

  form.addEventListener('submit', () => {
    btnLogin.disabled = true;
    btnLogin.textContent = 'Entrando...';
  });
});
