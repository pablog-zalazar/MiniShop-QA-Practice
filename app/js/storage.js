// Storage Manager encapsulado para aislar operaciones con localStorage
const StorageManager = {
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error de lectura en LocalStorage para la key: ${key}`, error);
            return null;
        }
    },

    set(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
        } catch (error) {
            console.error(`Error al escribir en LocalStorage para la key: ${key}`, error);
        }
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    getUsers() {
        return this.get('users') || [];
    },

    saveUsers(users) {
        this.set('users', users);
    },

    getCurrentUser() {
        return this.get('currentUser') || null;
    },

    setCurrentUser(user) {
        this.set('currentUser', user);
    },

    clearSession() {
        this.remove('currentUser');
    },

    getCart() {
        return this.get('cart') || [];
    },

    saveCart(cart) {
        this.set('cart', cart);
    },

    clearCart() {
        this.remove('cart');
    },

    // NUEVO: Métodos para manejar comentarios en LocalStorage
    getComments(productId) {
        return this.get(`comments_${productId}`) || [];
    },

    saveComment(productId, commentObj) {
        const comments = this.getComments(productId);
        comments.push(commentObj);
        this.set(`comments_${productId}`, comments);
    },

    // NUEVO: Persistencia de stock e inventario de productos
    getProducts() {
        let stored = this.get('store_products');
        if (!stored && typeof INITIAL_PRODUCTS !== 'undefined') {
            this.set('store_products', INITIAL_PRODUCTS);
            return INITIAL_PRODUCTS;
        }
        return stored || [];
    },

    saveProducts(productsList) {
        this.set('store_products', productsList);
    },
};

// ==========================================
// TOAST NOTIFICATION SYSTEM (NUEVO)
// ==========================================
function showToast(message, type = 'success', duration = 3500) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    // Agregamos data-qa dinámico para automatizar validaciones de alertas con Playwright
    toast.setAttribute('data-qa', `toast-notification-${type}`);
    toast.innerHTML = `
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Animación de salida antes de remover del DOM
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-in forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, duration);
}

// NAVBAR GLOBAL DINÁMICA
function renderSharedNavbar() {
    const navMenu = document.getElementById('nav-menu');
    if (!navMenu) return;

    const user = StorageManager.getCurrentUser();
    const cart = StorageManager.getCart();
    const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);

    if (user) {
        navMenu.innerHTML = `
            <span class="nav-user" id="nav-user-greeting" data-qa="nav-user-greeting">Hola, <strong id="nav-username" data-qa="nav-username">${user.name}</strong></span>
            <a href="cart.html" class="nav-link" id="nav-cart" data-qa="nav-cart">🛒 Carrito (<span id="nav-cart-count" data-qa="nav-cart-count">${cartCount}</span>)</a>
            <button class="btn btn-secondary" id="btn-logout" data-qa="btn-logout">Cerrar Sesión</button>
        `;

        document.getElementById('btn-logout').addEventListener('click', () => {
            StorageManager.clearSession();
            window.location.href = 'login.html';
        });
    } else {
        navMenu.innerHTML = `
            <a href="cart.html" class="nav-link" id="nav-cart" data-qa="nav-cart">🛒 Carrito (<span id="nav-cart-count" data-qa="nav-cart-count">${cartCount}</span>)</a>
            <a href="login.html" class="btn btn-secondary" id="nav-login-btn" data-qa="nav-login-btn">Iniciar Sesión</a>
            <a href="register.html" class="btn btn-primary" id="nav-register-btn" data-qa="nav-register-btn">Registrarse</a>
        `;
    }
}

// ==========================================
// USUARIOS POR DEFECTO PARA PRUEBAS QA (MODIFICADO)
// ==========================================
(function injectDefaultUsers() {
    let users = StorageManager.getUsers();
    let cambiosRealizados = false;

    const defaultEmail = "tester@qa.com";
    const blockedEmail = "blocked_tester@qa.com";
    const lockEmail = "locktester@qa.com";

    // 1. Inyectamos el usuario normal si no existe
    if (!users.find(u => u.email === defaultEmail)) {
        users.push({
            name: "QA Default Tester",
            email: defaultEmail,
            password: "Password123",
            failedAttempts: 0,
            isBlocked: false
        });
        cambiosRealizados = true;
        console.log("🟢 Usuario por defecto inyectado: tester@qa.com / Password123");
    }

    // 2. Inyectamos el usuario normal para probar bloquearlo
    if (!users.find(u => u.email === lockEmail)) {
        users.push({
            name: "QA Lock Tester",
            email: lockEmail,
            password: "Password123",
            failedAttempts: 0,
            isBlocked: false
        });
        cambiosRealizados = true;
        console.log("🟢 Usuario por defecto inyectado: tester@qa.com / Password123");
    }

    // 3. Inyectamos el usuario bloqueado por defecto si no existe
    if (!users.find(u => u.email === blockedEmail)) {
        users.push({
            name: "QA Blocked Tester",
            email: blockedEmail,
            password: "Password123",
            failedAttempts: 3, // Nace con los intentos al límite
            isBlocked: true    // Nace bloqueado de forma estricta
        });
        cambiosRealizados = true;
        console.log("🔴 Usuario bloqueado por defecto inyectado: blocked_tester@qa.com / Password123");
    }

    // Guardamos en LocalStorage únicamente si se agregó algún usuario nuevo
    if (cambiosRealizados) {
        StorageManager.saveUsers(users);
    }
})();

