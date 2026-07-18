document.addEventListener('DOMContentLoaded', () => {
    renderSharedNavbar();

    const user = StorageManager.getCurrentUser();
    const cart = StorageManager.getCart();

    // Bloqueo directo de seguridad si se accede sin sesión o sin items
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    if (cart.length === 0) {
        window.location.href = 'index.html';
        return;
    }

    renderCheckoutSummary();

    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const address = document.getElementById('checkout-address').value.trim();
            const city = document.getElementById('checkout-city').value.trim();
            const phone = document.getElementById('checkout-phone').value.trim();

            const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
            const orderNumber = Math.floor(100000 + Math.random() * 900000); // Generación de nro aleatorio

            const lastOrder = {
                orderNumber,
                address,
                city,
                phone,
                total,
                items: cart
            };

            // 1. MODIFICADO: Primero descontamos el inventario basándonos en el carrito actual
            descontarStockDeCompra(cart);

            // 2. Se persiste el resultado de la compra para la vista confirmation.html
            StorageManager.set('lastOrder', lastOrder);

            // 3. Ahora sí, limpiamos el carrito actual de la sesión
            StorageManager.clearCart();

            // 4. Vamos a la pantalla de éxito
            window.location.href = 'confirmation.html';
        });
    }
});

function renderCheckoutSummary() {
    const summaryList = document.getElementById('checkout-items-summary');
    const checkoutTotal = document.getElementById('checkout-total');
    if (!summaryList) return;

    const cart = StorageManager.getCart();
    let sumTotal = 0;

    summaryList.innerHTML = cart.map(item => {
        const rowPrice = item.price * item.qty;
        sumTotal += rowPrice;
        return `
            <div class="checkout-item-summary-row" data-qa="summary-item-${item.id}">
                <span>${item.name} (x${item.qty})</span>
                <span>$${rowPrice.toLocaleString('es-AR')}</span>
            </div>
        `;
    }).join('');

    checkoutTotal.textContent = `$${sumTotal.toLocaleString('es-AR')}`;
}

// NUEVA FUNCIÓN OPTIMIZADA: Procesa y guarda los cambios de stock en LocalStorage
function descontarStockDeCompra(cartItems) {
    let storeProducts = StorageManager.getProducts();

    // Recorremos los ítems que se van a comprar y restamos del inventario maestro
    cartItems.forEach(item => {
        const target = storeProducts.find(p => p.id === item.id);
        if (target) {
            // Aseguramos con Math.max que nunca queden números negativos en el stock
            target.stock = Math.max(0, target.stock - item.qty);
        }
    });

    // Impactamos la base de datos de productos de forma persistente
    StorageManager.saveProducts(storeProducts);
}