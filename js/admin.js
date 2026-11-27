// A sessão do navegador é apenas uma barreira visual, não autenticação segura.
const ADMIN_SESSION_KEY = 'auraAdminSession';
if (sessionStorage.getItem(ADMIN_SESSION_KEY) !== 'authenticated') {
    window.location.replace('login.html');
} else {
    initializeAdmin();
}

function initializeAdmin() {
    const form = document.getElementById('productForm');
    const formMessage = document.getElementById('formMessage');
    const productList = document.getElementById('adminProductsList');
    const productsStatus = document.getElementById('productsStatus');
    const submitButton = document.getElementById('submitButton');

    document.getElementById('logoutButton').addEventListener('click', () => {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        window.location.replace('index.html');
    });

    if (!window.isFirebaseConfigured()) {
        productsStatus.textContent = 'Configure as chaves do Firebase em js/firebase-config.js.';
        formMessage.textContent = 'O cadastro está indisponível até configurar o Firebase.';
        form.querySelector('button[type="submit"]').disabled = true;
        return;
    }

    let database;
    try {
        const firebaseApp = firebase.apps.length
            ? firebase.app()
            : firebase.initializeApp(window.FIREBASE_CONFIG);
        database = firebaseApp.firestore();
    } catch (error) {
        console.error('Erro ao inicializar o Firebase:', error);
        productsStatus.textContent = 'Não foi possível inicializar o Firebase. Confira a configuração.';
        form.querySelector('button[type="submit"]').disabled = true;
        return;
    }

    database.collection('products')
        .orderBy('createdAt', 'desc')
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
            console.error('Erro ao listar produtos do Firestore:', error);
            productsStatus.textContent = 'Não foi possível listar produtos. Verifique as regras e a conexão.';
        });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        formMessage.textContent = '';

        const name = document.getElementById('productName').value.trim();
        const affiliateUrl = document.getElementById('affiliateUrl').value.trim();
        const imageUrl = document.getElementById('imageUrl').value.trim();
        const priceInput = document.getElementById('productPrice').value;
        const price = priceInput === '' ? null : Number(priceInput);

        if (!name || !isWebUrl(affiliateUrl) || !isWebUrl(imageUrl) || (price !== null && (!Number.isFinite(price) || price < 0))) {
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
        } catch (error) {
            console.error('Erro ao cadastrar produto:', error);
            formMessage.textContent = 'Não foi possível cadastrar. Verifique as regras do Firestore e tente novamente.';
        } finally {
            submitButton.disabled = false;
        }
    });

    async function deleteProduct(productId, button) {
        button.disabled = true;
        try {
            await database.collection('products').doc(productId).delete();
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            formMessage.textContent = 'Não foi possível excluir o produto. Verifique as regras do Firestore.';
            button.disabled = false;
        }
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
