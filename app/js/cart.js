// Variables globales para mantener el estado del cupón aplicado en la sesión actual
let appliedDiscountPercent = 0;
let activeCouponCode = '';

document.addEventListener('DOMContentLoaded', () => {
    renderSharedNavbar();
    renderCart();

    const btnClear = document.getElementById('btn-clear-cart');
    const btnCheckout = document.getElementById('btn-go-to-checkout'); // Este es tu botón de finalizar/checkout
    const btnApplyCoupon = document.getElementById('btn-apply-coupon');

    if (btnClear) {
        btnClear.addEventListener('click', () => {
            StorageManager.clearCart();
            appliedDiscountPercent = 0;
            activeCouponCode = '';
            renderCart();
            renderSharedNavbar();
            showToast('Carrito vaciado con éxito.', 'info');
        });
    }

    if (btnApplyCoupon) {
        btnApplyCoupon.addEventListener('click', () => {
            const couponInput = document.getElementById('coupon-input');
            const code = couponInput.value.trim().toUpperCase();

            if (!code) {
                showToast('Por favor, ingresá un código de cupón.', 'warning');
                return;
            }

            if (code === activeCouponCode) {
                showToast(`El cupón ${code} ya se encuentra aplicado en este carrito.`, 'warning');
                return;
            }

            if (code === 'DESCUENTO10') {
                appliedDiscountPercent = 10;
                activeCouponCode = 'DESCUENTO10';
                showToast('¡Cupón DESCUENTO10 aplicado! Se descontará el 10%.', 'success');
                renderCart();
            } else if (code === 'VENCIDO2025') {
                appliedDiscountPercent = 0;
                activeCouponCode = '';
                showToast('El cupón ingresado ya ha vencido.', 'danger');
                renderCart();
            } else {
                appliedDiscountPercent = 0;
                activeCouponCode = '';
                showToast('El cupón ingresado no existe o no es válido.', 'danger');
                renderCart();
            }
        });
    }

    if (btnCheckout) {
        btnCheckout.addEventListener('click', () => {
            const user = StorageManager.getCurrentUser();
            const cart = StorageManager.getCart();

            if (cart.length === 0) {
                showToast('Tu carrito está vacío.', 'warning');
                return;
            }

            if (!user) {
                showToast('Debes iniciar sesión para proceder al checkout.', 'danger');
                window.location.href = 'login.html';
                return;
            }

            // Redirige directo a la pantalla de pago sin tocar el stock ni el carrito todavía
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

    if (cart.length === 0) {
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
        const itemSubtotal = item.price * item.qty;
        subtotalAccumulator += itemSubtotal;

        return `
            <tr id="cart-row-${item.id}" data-qa="cart-row-${item.id}">
                <td><strong data-qa="cart-item-name-${item.id}">${item.name}</strong></td>
                <td data-qa="cart-item-price-${item.id}">$${item.price.toLocaleString('es-AR')}</td>
                <td>
                    <div class="qty-control">
                        <button class="qty-btn" id="qty-dec-${item.id}" data-qa="qty-dec-${item.id}" onclick="updateQty(${item.id}, -1)">-</button>
                        <span id="qty-val-${item.id}" data-qa="qty-val-${item.id}">${item.qty}</span>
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

    if (appliedDiscountPercent > 0) {
        const discountAmount = subtotalAccumulator * (appliedDiscountPercent / 100);
        const totalWithDiscount = subtotalAccumulator - discountAmount;

        discountText.textContent = `-$${discountAmount.toLocaleString('es-AR')}`;
        rowDiscount.classList.remove('hidden');
        totalText.textContent = `$${totalWithDiscount.toLocaleString('es-AR')}`;
    } else {
        rowDiscount.classList.add('hidden');
        totalText.textContent = `$${subtotalAccumulator.toLocaleString('es-AR')}`;
    }
}

window.updateQty = function (id, offset) {
    let cart = StorageManager.getCart();
    const itemIdx = cart.findIndex(i => i.id === id);

    if (itemIdx > -1) {
        const productRef = (typeof PRODUCTS !== 'undefined') ? PRODUCTS.find(p => p.id === id) : null;

        if (offset > 0 && productRef && cart[itemIdx].qty + offset > productRef.stock) {
            showToast(`No puedes agregar más unidades. El stock total es de ${productRef.stock} u.`, 'warning');
            return;
        }

        cart[itemIdx].qty += offset;
        if (cart[itemIdx].qty <= 0) {
            cart = cart.filter(i => i.id !== id);
            showToast('Producto eliminado del carrito.', 'info');
        }
        StorageManager.saveCart(cart);
        renderCart();
        renderSharedNavbar();
    }
};

window.removeCartItem = function (id) {
    let cart = StorageManager.getCart();
    cart = cart.filter(i => i.id !== id);
    StorageManager.saveCart(cart);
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