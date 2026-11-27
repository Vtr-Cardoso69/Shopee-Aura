// Credenciais fixas conforme solicitado: adequadas apenas para demonstração.
const ADMIN_USERNAME = 'vitorcl';
const ADMIN_PASSWORD = 'vitorclpro';
const ADMIN_SESSION_KEY = 'auraAdminSession';
const LOGIN_GATE_KEY = 'auraLoginAccess';

if (sessionStorage.getItem(LOGIN_GATE_KEY) !== 'granted') {
    window.location.replace('index.html');
} else {
    // O acesso ao login é de uso único e só é liberado pelo atalho na vitrine.
    sessionStorage.removeItem(LOGIN_GATE_KEY);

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
}
