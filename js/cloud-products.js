// Lê os produtos do Firestore e os apresenta em uma seção independente da vitrine CSV.
(function () {
    const container = document.getElementById('cloudProductsContainer');
    const status = document.getElementById('cloudProductsStatus');

    if (!container || !status) return;

    if (!window.isFirebaseConfigured()) {
        status.textContent = 'Configure as chaves do Firebase em js/firebase-config.js para carregar os produtos cadastrados.';
        return;
    }

    try {
        const firebaseApp = firebase.apps.length
            ? firebase.app()
            : firebase.initializeApp(window.FIREBASE_CONFIG);
        const database = firebaseApp.firestore();

        database.collection('products')
            .orderBy('createdAt', 'desc')
            .onSnapshot((snapshot) => {
                container.replaceChildren();

                if (snapshot.empty) {
                    status.textContent = 'Nenhum produto cadastrado ainda.';
                    return;
                }

                snapshot.forEach((documentSnapshot) => {
                    const product = documentSnapshot.data();
                    container.appendChild(createProductCard(product));
                });
                status.textContent = `${snapshot.size} produto(s) cadastrado(s).`;
            }, (error) => {
                console.error('Erro ao carregar produtos do Firestore:', error);
                status.textContent = 'Não foi possível carregar os produtos. Verifique a conexão e as regras do Firestore.';
            });
    } catch (error) {
        console.error('Erro ao inicializar o Firebase:', error);
        status.textContent = 'Não foi possível inicializar o Firebase. Confira a configuração em js/firebase-config.js.';
    }

    function createProductCard(product) {
        const card = document.createElement('article');
        card.className = 'product-card';

        const imageWrapper = document.createElement('div');
        imageWrapper.className = 'product-image-wrapper';
        const image = document.createElement('img');
        image.className = 'product-image loaded';
        image.src = product.imageUrl;
        image.alt = product.name || 'Produto';
        image.loading = 'lazy';
        imageWrapper.appendChild(image);

        const content = document.createElement('div');
        content.className = 'product-content';
        const title = document.createElement('h3');
        title.className = 'product-title';
        title.textContent = product.name || 'Produto sem nome';
        content.appendChild(title);

        const price = document.createElement('p');
        price.className = 'product-price-current';
        price.textContent = product.price === null || product.price === undefined
            ? 'Consulte o preço na Shopee'
            : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price);
        content.appendChild(price);

        const buyLink = document.createElement('a');
        buyLink.className = 'buy-button';
        buyLink.textContent = 'Comprar na Shopee';
        buyLink.target = '_blank';
        buyLink.rel = 'noopener noreferrer';
        if (isWebUrl(product.affiliateUrl)) {
            buyLink.href = product.affiliateUrl;
        } else {
            buyLink.textContent = 'Link indisponível';
            buyLink.setAttribute('aria-disabled', 'true');
        }
        content.appendChild(buyLink);

        card.append(imageWrapper, content);
        return card;
    }

    function isWebUrl(value) {
        try {
            const url = new URL(value);
            return url.protocol === 'https:' || url.protocol === 'http:';
        } catch (_error) {
            return false;
        }
    }
})();
