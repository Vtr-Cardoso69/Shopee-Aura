const adminPanel = document.getElementById('adminPanel');
const accessStatus = document.getElementById('adminAccessStatus');
const form = document.getElementById('productForm');
const formMessage = document.getElementById('formMessage');
const productList = document.getElementById('adminProductsList');
const productsStatus = document.getElementById('productsStatus');
const submitButton = document.getElementById('submitButton');
let auth = null;
let database = null;
let currentUser = null;
let stopProductsListener = null;

// Intercepta o submit mesmo antes de confirmar a sessão, evitando o envio da
// página para a própria URL caso a autenticação ainda esteja carregando.
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!currentUser || !database) {
        formMessage.textContent = 'Aguarde a verificação de acesso ou entre novamente.';
        console.warn('[AURA admin] Cadastro bloqueado: sessão ainda não autenticada.');
        return;
    }

    formMessage.textContent = '';
    const name = document.getElementById('productName').value.trim();
    const affiliateUrl = document.getElementById('affiliateUrl').value.trim();
    const imageUrl = document.getElementById('imageUrl').value.trim();
    const priceInput = document.getElementById('productPrice').value;
    const price = priceInput === '' ? null : Number(priceInput);

    if (!name || !isWebUrl(affiliateUrl) || !isWebUrl(imageUrl) ||
        (price !== null && (!Number.isFinite(price) || price < 0))) {
        formMessage.textContent = 'Confira o nome, o preço e os links (use URLs HTTP ou HTTPS válidas).';
        return;
    }

    submitButton.disabled = true;
    try {
        await database.collection('products').add({
            name,
            price,
            affiliateUrl,
            imageUrl,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        form.reset();
        formMessage.textContent = 'Produto cadastrado com sucesso.';
        console.info('[AURA admin] Produto cadastrado no Firestore.');
    } catch (error) {
        console.error('[AURA admin] Erro ao cadastrar produto:', error);
        formMessage.textContent = 'Não foi possível cadastrar. Verifique as regras e a conexão com o Firestore.';
    } finally {
        submitButton.disabled = false;
    }
});

document.getElementById('logoutButton').addEventListener('click', async () => {
    if (!auth) return;

    try {
        await auth.signOut();
        console.info('[AURA admin] Sessão encerrada.');
        window.location.replace('./login.html');
    } catch (error) {
        console.error('[AURA admin] Erro ao sair:', error);
        formMessage.textContent = 'Não foi possível sair. Tente novamente.';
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
    database = app.firestore();
    console.info('[AURA admin] Firebase Authentication e Firestore inicializados.');

    auth.onAuthStateChanged((user) => {
        if (!user) {
            currentUser = null;
            accessStatus.textContent = 'Acesso não autenticado. Redirecionando para o login...';
            console.info('[AURA admin] Nenhuma sessão ativa; redirecionando para login.');
            window.location.replace('./login.html');
            return;
        }

        currentUser = user;
        accessStatus.hidden = true;
        adminPanel.hidden = false;
        console.info('[AURA admin] Acesso autorizado para:', user.email);
        listenForProducts();
    }, (error) => {
        console.error('[AURA admin] Erro ao verificar autenticação:', error);
        accessStatus.textContent = 'Não foi possível verificar o acesso. Confira sua conexão e tente novamente.';
        window.location.replace('./login.html');
    });
} catch (error) {
    console.error('[AURA admin] Erro ao inicializar Firebase:', error);
    accessStatus.textContent = 'Não foi possível iniciar o painel. Verifique a conexão e a configuração do Firebase.';
}

function listenForProducts() {
    if (stopProductsListener) return;

    stopProductsListener = database.collection('products')
        .onSnapshot((snapshot) => {
            productList.replaceChildren();

            if (snapshot.empty) {
                productsStatus.textContent = 'Nenhum produto cadastrado.';
                return;
            }

            snapshot.forEach((productDocument) => {
                const product = productDocument.data();
                const item = document.createElement('li');
                const name = document.createElement('span');
                name.textContent = product.name || 'Produto sem nome';

                const deleteButton = document.createElement('button');
                deleteButton.type = 'button';
                deleteButton.className = 'delete-button';
                deleteButton.textContent = 'Excluir';
                deleteButton.addEventListener('click', () => deleteProduct(productDocument.id, deleteButton));

                item.append(name, deleteButton);
                productList.appendChild(item);
            });
            productsStatus.textContent = `${snapshot.size} produto(s) cadastrado(s).`;
        }, (error) => {
            console.error('[AURA admin] Erro ao listar produtos:', error);
            productsStatus.textContent = 'Não foi possível listar produtos. Verifique as regras e a conexão.';
        });
}

async function deleteProduct(productId, button) {
    button.disabled = true;
    formMessage.textContent = '';

    try {
        await database.collection('products').doc(productId).delete();
        console.info('[AURA admin] Produto excluído:', productId);
    } catch (error) {
        console.error('[AURA admin] Erro ao excluir produto:', error);
        formMessage.textContent = 'Não foi possível excluir o produto. Verifique as regras do Firestore.';
        button.disabled = false;
    }
}

function isWebUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch (_error) {
        return false;
    }
}
