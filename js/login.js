// Registra o bloqueio de envio nativo antes de inicializar Firebase para que
// um erro de configuração nunca faça o navegador colocar os campos na URL.
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const loginButton = loginForm.querySelector('button[type="submit"]');
let auth = null;
let loginInProgress = false;

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    console.info('[AURA login] Envio interceptado; iniciando autenticação.');

    if (!auth) {
        loginError.textContent = 'O login não foi inicializado. Verifique a conexão e o console.';
        console.error('[AURA login] Firebase Authentication não está disponível.');
        return;
    }

    if (loginInProgress) return;
    loginInProgress = true;
    loginButton.disabled = true;
    loginError.textContent = '';

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
        await auth.signInWithEmailAndPassword(email, password);
        console.info('[AURA login] Autenticação concluída; redirecionando para o painel.');
        window.location.assign('./admin.html');
    } catch (error) {
        console.error('[AURA login] Falha ao autenticar:', error);
        loginError.textContent = getLoginErrorMessage(error.code);
    } finally {
        loginInProgress = false;
        loginButton.disabled = false;
    }
});

try {
    if (!window.firebase || !window.FIREBASE_CONFIG) {
        throw new Error('SDK ou configuração do Firebase não carregada.');
    }

    const app = firebase.apps.length
        ? firebase.app()
        : firebase.initializeApp(window.FIREBASE_CONFIG);
    auth = app.auth();
    console.info('[AURA login] Firebase Authentication inicializado.');

    auth.onAuthStateChanged((user) => {
        if (user) {
            console.info('[AURA login] Usuário já autenticado; abrindo painel.');
            window.location.replace('./admin.html');
        }
    }, (error) => {
        console.error('[AURA login] Erro ao verificar a sessão:', error);
        loginError.textContent = 'Não foi possível verificar a sessão. Atualize a página e tente novamente.';
    });
} catch (error) {
    console.error('[AURA login] Erro ao inicializar Firebase Authentication:', error);
    loginError.textContent = 'Não foi possível iniciar o login. Verifique sua conexão e a configuração do Firebase.';
}

function getLoginErrorMessage(code) {
    const messages = {
        'auth/invalid-credential': 'E-mail ou senha incorretos.',
        'auth/user-not-found': 'E-mail ou senha incorretos.',
        'auth/wrong-password': 'E-mail ou senha incorretos.',
        'auth/invalid-email': 'Informe um endereço de e-mail válido.',
        'auth/too-many-requests': 'Muitas tentativas. Aguarde um momento e tente novamente.',
        'auth/network-request-failed': 'Falha de conexão com o Firebase. Verifique sua internet e tente novamente.',
        'auth/unauthorized-domain': 'Este domínio não está autorizado no Firebase Authentication.'
    };

    return messages[code] || 'Não foi possível entrar. Verifique os dados e tente novamente.';
}
