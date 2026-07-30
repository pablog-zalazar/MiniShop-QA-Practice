document.addEventListener('DOMContentLoaded', () => {
    renderSharedNavbar();
    renderCart();

    const btnClear = document.getElementById('btn-clear-cart');
    const btnCheckout = document.getElementById('btn-go-to-checkout');
    const btnApplyCoupon = document.getElementById('btn-apply-coupon');

    // BOTÓN: Vaciar Carrito
    if (btnClear) {
        btnClear.addEventListener('click', () => {
            StorageManager.clearCart();
            // Borramos también el cupón activo en localStorage
            localStorage.removeItem('appliedCoupon');

            renderCart();
            renderSharedNavbar();
            showToast('Carrito vaciado con éxito.', 'info');
        });
    }

    // BOTÓN: Aplicar Cupón
    if (btnApplyCoupon) {
        btnApplyCoupon.addEventListener('click', () => {
            const couponInput = document.getElementById('coupon-input');
            const code = couponInput ? couponInput.value.trim().toUpperCase() : '';

            if (!code) {
                showToast('Por favor, ingresá un código de cupón.', 'warning');
                return;
            }

            // Obtenemos el cupón que ya pueda estar aplicado en localStorage
            const currentCoupon = JSON.parse(localStorage.getItem('appliedCoupon')) || null;

            if (currentCoupon && currentCoupon.code === code) {
                showToast(`El cupón ${code} ya se encuentra aplicado en este carrito.`, 'warning');
                return;
            }

            if (code === 'DESCUENTO10') {
                const couponData = {
                    code: 'DESCUENTO10',
                    discountPercent: 10
                };
                // Persistimos el cupón en localStorage
                localStorage.setItem('appliedCoupon', JSON.stringify(couponData));

                showToast('¡Cupón DESCUENTO10 aplicado! Se descontará el 10%.', 'success');
                renderCart();
            } else if (code === 'VENCIDO2025') {
                localStorage.removeItem('appliedCoupon');
                showToast('El cupón ingresado ya ha vencido.', 'danger');
                renderCart();
            } else {
                localStorage.removeItem('appliedCoupon');
                showToast('El cupón ingresado no existe o no es válido.', 'danger');
                renderCart();
            }
        });
    }

    // BOTÓN: Ir al Checkout
    if (btnCheckout) {
        btnCheckout.addEventListener('click', () => {
            const user = StorageManager.getCurrentUser();
            const cart = StorageManager.getCart();

            if (!cart || cart.length === 0) {
                showToast('Tu carrito está vacío.', 'warning');
                return;
            }

            if (!user) {
                showToast('Debes iniciar sesión para proceder al checkout.', 'danger');
                window.location.href = 'login.html';
                return;
            }

            // Redirige directo a la pantalla de pago (el cupón ya está seguro en localStorage)
            window.location.href = 'checkout.html';
        });
    }
});

function renderCart() {
    const itemsBody = document.getElementById('cart-items-body');
    const cartTable = document.getElementById('cart-table');
    const emptyMsg = document.getElementById('empty-cart-message');
    const summaryCard = document.getElementById('cart-summary');

    const subtotalText = document.getElementById('cart-subtotal');
    const rowDiscount = document.getElementById('row-discount');
    const discountText = document.getElementById('cart-discount');
    const totalText = document.getElementById('cart-total');

    if (!itemsBody) return;

    const cart = StorageManager.getCart();

    if (!cart || cart.length === 0) {
        cartTable.classList.add('hidden');
        summaryCard.classList.add('hidden');
        emptyMsg.classList.remove('hidden');
        return;
    }

    cartTable.classList.remove('hidden');
    summaryCard.classList.remove('hidden');
    emptyMsg.classList.add('hidden');

    let subtotalAccumulator = 0;

    itemsBody.innerHTML = cart.map(item => {
        // Leemos la cantidad soportando tanto 'qty' como 'quantity'
        const quantity = item.qty || item.quantity || 1;
        const itemSubtotal = item.price * quantity;
        subtotalAccumulator += itemSubtotal;

        return `
            <tr id="cart-row-${item.id}" data-qa="cart-row-${item.id}">
                <td><strong data-qa="cart-item-name-${item.id}">${item.name}</strong></td>
                <td data-qa="cart-item-price-${item.id}">$${item.price.toLocaleString('es-AR')}</td>
                <td>
                    <div class="qty-control">
                        <button class="qty-btn" id="qty-dec-${item.id}" data-qa="qty-dec-${item.id}" onclick="updateQty(${item.id}, -1)">-</button>
                        <span id="qty-val-${item.id}" data-qa="qty-val-${item.id}">${quantity}</span>
                        <button class="qty-btn" id="qty-inc-${item.id}" data-qa="qty-inc-${item.id}" onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                </td>
                <td id="subtotal-${item.id}" data-qa="cart-item-subtotal-${item.id}">$${itemSubtotal.toLocaleString('es-AR')}</td>
                <td>
                    <button class="btn btn-danger" id="btn-remove-${item.id}" data-qa="btn-remove-${item.id}" onclick="removeCartItem(${item.id})">Eliminar</button>
                </td>
            </tr>
        `;
    }).join('');

    subtotalText.textContent = `$${subtotalAccumulator.toLocaleString('es-AR')}`;

    // Leemos el cupón persistido en localStorage
    const activeCoupon = JSON.parse(localStorage.getItem('appliedCoupon')) || null;

    if (activeCoupon && activeCoupon.discountPercent > 0) {
        const discountAmount = subtotalAccumulator * (activeCoupon.discountPercent / 100);
        const totalWithDiscount = subtotalAccumulator - discountAmount;

        if (discountText) discountText.textContent = `-$${discountAmount.toLocaleString('es-AR')}`;
        if (rowDiscount) rowDiscount.classList.remove('hidden');
        if (totalText) totalText.textContent = `$${totalWithDiscount.toLocaleString('es-AR')}`;
    } else {
        if (rowDiscount) rowDiscount.classList.add('hidden');
        if (totalText) totalText.textContent = `$${subtotalAccumulator.toLocaleString('es-AR')}`;
    }
}

window.updateQty = function (id, offset) {
    let cart = StorageManager.getCart();
    const itemIdx = cart.findIndex(i => i.id === id);

    if (itemIdx > -1) {
        const productRef = (typeof PRODUCTS !== 'undefined') ? PRODUCTS.find(p => p.id === id) : null;
        let currentQty = cart[itemIdx].qty || cart[itemIdx].quantity || 1;

        if (offset > 0 && productRef && currentQty + offset > productRef.stock) {
            showToast(`No puedes agregar más unidades. El stock total es de ${productRef.stock} u.`, 'warning');
            return;
        }

        currentQty += offset;

        // Mantenemos sincronizadas ambas propiedades por compatibilidad
        cart[itemIdx].qty = currentQty;
        cart[itemIdx].quantity = currentQty;

        if (currentQty <= 0) {
            cart = cart.filter(i => i.id !== id);
            showToast('Producto eliminado del carrito.', 'info');
        }

        StorageManager.saveCart(cart);

        // Si el carrito queda totalmente vacío al restar, limpiamos el cupón
        if (cart.length === 0) {
            localStorage.removeItem('appliedCoupon');
        }

        renderCart();
        renderSharedNavbar();
    }
};

window.removeCartItem = function (id) {
    let cart = StorageManager.getCart();
    cart = cart.filter(i => i.id !== id);
    StorageManager.saveCart(cart);

    if (cart.length === 0) {
        localStorage.removeItem('appliedCoupon');
    }

    renderCart();
    renderSharedNavbar();
    showToast('Producto eliminado del carrito.', 'info');
};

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
    toast.setAttribute('data-qa', `toast-notification-${type}`);
    toast.innerHTML = `<span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOutRight 0.3s ease-in forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, duration);
}