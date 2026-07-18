let currentViewingProductId = null;

document.addEventListener('DOMContentLoaded', () => {
    const currentUser = StorageManager.getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    renderSharedNavbar();
    renderProducts();
    setupModalEvents();
});

function renderProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    // Leemos del storage persistente
    const activeProducts = StorageManager.getProducts();

    grid.innerHTML = activeProducts.map(product => {
        const isOut = product.stock <= 0;
        // Inyección dinámica de clases CSS según stock
        const cardClass = isOut ? "product-card out-of-stock" : "product-card";
        const stockDisplay = isOut
            ? `<span class="stock-tag-out" data-qa="out-of-stock-label-${product.id}">⚠️ AGOTADO</span>`
            : `Stock disponible: <strong>${product.stock}</strong> u.`;

        return `
            <div class="${cardClass}" id="product-${product.id}" data-qa="product-card-${product.id}">
                <div class="product-image-container" data-qa="product-img-${product.id}" onclick="openProductDetail(${product.id})" style="cursor:pointer;">
                    ${product.imagePlaceholder}
                </div>
                <div class="product-body">
                    <div>
                        <h3 class="product-title" data-qa="product-title-${product.id}" onclick="openProductDetail(${product.id})" style="cursor:pointer; color: var(--primary);">${product.name}</h3>
                        <p class="product-stock" data-qa="product-stock-${product.id}" style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">
                            ${stockDisplay}
                        </p>
                    </div>
                    <div>
                        <div class="product-price" data-qa="product-price-${product.id}">$${product.price.toLocaleString('es-AR')}</div>
                        <button class="btn btn-primary btn-block" 
                                id="btn-add-${product.id}" 
                                data-qa="btn-add-${product.id}" 
                                ${isOut ? "disabled" : ""}
                                onclick="addToCart(${product.id})">${isOut ? "Sin Stock" : "Agregar al Carrito"}</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// MANTENEMOS FUNCIÓN AGREGAR AL CARRITO ORIGINAL
window.addToCart = function (id) {
    const productsList = StorageManager.getProducts();
    const product = productsList.find(p => p.id === id);
    if (!product || product.stock <= 0) {
        showToast('Este producto se encuentra agotado.', 'danger');
        return;
    }

    let cart = StorageManager.getCart();
    const itemIdx = cart.findIndex(item => item.id === id);
    const currentQtyInCart = itemIdx > -1 ? cart[itemIdx].qty : 0;

    if (currentQtyInCart + 1 > product.stock) {
        showToast(`No podés agregar más unidades. El límite en stock es de ${product.stock} u.`, 'warning');
        return;
    }

    if (itemIdx > -1) {
        cart[itemIdx].qty += 1;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }

    StorageManager.saveCart(cart);
    renderSharedNavbar();
    showToast('¡Producto agregado al carrito con éxito!', 'success');
};

// ... Mantené las funciones openProductDetail, renderComments y setupModalEvents sin cambios ...

// LÓGICA DEL MODAL DE DETALLE
window.openProductDetail = function (id) {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return;

    currentViewingProductId = id;
    const modal = document.getElementById('product-detail-modal');
    const body = document.getElementById('modal-product-body');

    body.innerHTML = `
        <div style="font-size: 3rem; text-align: center; margin-bottom: 1rem;">${product.imagePlaceholder}</div>
        <h2 data-qa="modal-product-title">${product.name}</h2>
        <p style="font-weight: bold; color: var(--primary); font-size: 1.25rem; margin: 0.5rem 0;">$${product.price.toLocaleString('es-AR')}</p>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">Stock: ${product.stock} unidades disponibles</p>
        <p data-qa="modal-product-long-desc" style="line-height: 1.6; color: var(--text-main);">${product.longDescription}</p>
    `;

    renderComments(id);
    modal.classList.remove('hidden');
    modal.style.display = 'flex'; // Fuerza comportamiento Flex si venía oculto
};

function renderComments(productId) {
    const list = document.getElementById('comments-list');
    const comments = StorageManager.getComments(productId);

    // Si la lista de la base de datos compartida está vacía
    if (comments.length === 0) {
        list.innerHTML = `<p id="no-comments-msg" style="font-size: 0.9rem; color: var(--text-muted); font-style: italic;">No hay comentarios todavía. ¡Sé el primero!</p>`;
        return;
    }

    // Muestra los comentarios de todos los usuarios que hayan aportado al producto
    list.innerHTML = comments.map((c, index) => `
        <div class="comment-item" data-qa="comment-item-${index}" style="background: #f1f3f5; padding: 0.6rem 0.8rem; border-radius: 0.35rem; border-left: 3px solid var(--secondary);">
            <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: bold; margin-bottom: 0.15rem;">
                👤 <span data-qa="comment-author-${index}">${c.author}</span> • <span style="font-weight:normal;">${c.date}</span>
            </div>
            <div data-qa="comment-text-${index}" style="font-size: 0.9rem; color: var(--text-main); word-break: break-word;">${c.text}</div>
        </div>
    `).join('');

    // Auto-scroll al último comentario para mejorar la UX
    list.scrollTop = list.scrollHeight;
}

function setupModalEvents() {
    const modal = document.getElementById('product-detail-modal');
    const closeBtn = document.getElementById('close-modal-btn');
    const commentForm = document.getElementById('comment-form');

    if (!modal) return;

    closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        modal.style.display = 'none';
        currentViewingProductId = null;
    });

    // Enviar nuevo comentario
    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const textarea = document.getElementById('comment-textarea');
        const text = textarea.value.trim();
        const user = StorageManager.getCurrentUser();

        if (!text || !currentViewingProductId) return;

        const newComment = {
            author: user ? user.name : "Anónimo",
            text: text,
            date: new Date().toLocaleDateString('es-AR') + ' ' + new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
        };

        StorageManager.saveComment(currentViewingProductId, newComment);
        textarea.value = ''; // Limpiar campo
        renderComments(currentViewingProductId);
        showToast('¡Comentario publicado con éxito!', 'success');
    });
}
