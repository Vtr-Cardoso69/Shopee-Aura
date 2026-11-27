// Credenciais fixas conforme solicitado: adequadas apenas para demonstração.
const ADMIN_USERNAME = 'vitorcl';
const ADMIN_PASSWORD = 'vitorclpro';
const ADMIN_SESSION_KEY = 'auraAdminSession';

document.getElementById('loginForm').addEventListener('submit', (event) => {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('loginError');

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
        window.location.assign('admin.html');
        return;
    }

    errorMessage.textContent = 'Usuário ou senha incorretos.';
});
