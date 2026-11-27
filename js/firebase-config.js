window.FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBy8ZIjMLji9HYtJwQpOZ9OLAjrslWxFdU',
    authDomain: 'aura-shopee-2027.firebaseapp.com',
    projectId: 'aura-shopee-2027',
    storageBucket: 'aura-shopee-2027.firebasestorage.app',
    messagingSenderId: '198618759874',
    appId: '1:198618759874:web:556b806594366da81f715b'
};

window.isFirebaseConfigured = function () {
    const config = window.FIREBASE_CONFIG;
    return Boolean(
        config &&
        config.apiKey &&
        config.projectId &&
        !config.apiKey.startsWith('COLE_') &&
        !config.projectId.startsWith('SEU_')
    );
};