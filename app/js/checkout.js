document.addEventListener('DOMContentLoaded', () => {
    // 1. OBTENER CARRITO Y CUPÓN APLICADO
    let currentCart = [];
    if (typeof StorageManager !== 'undefined' && StorageManager.getCart) {
        currentCart = StorageManager.getCart();
    } else {
        currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    }

    // Leemos si hay un cupón guardado en LocalStorage desde el carrito
    const appliedCoupon = JSON.parse(localStorage.getItem('appliedCoupon')) || null;

    // 2. RENDERIZAR RESUMEN EN PANTALLA (CON DESCUENTO SI EXISTE)
    renderCheckoutSummary(currentCart, appliedCoupon);

    // 3. MANEJO DEL FORMULARIO DE CHECKOUT
    const checkoutForm = document.getElementById('checkout-form');

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const address = document.getElementById('checkout-address').value.trim();
            const city = document.getElementById('checkout-city').value.trim();
            const phone = document.getElementById('checkout-phone').value.trim();

            const addressErrorBox = document.getElementById('address-error-message');
            const cityErrorBox = document.getElementById('city-error-message');
            const phoneErrorBox = document.getElementById('phone-error-message');

            // Ocultamos todos los mensajes de error previos
            if (addressErrorBox) addressErrorBox.classList.add('hidden');
            if (cityErrorBox) cityErrorBox.classList.add('hidden');
            if (phoneErrorBox) phoneErrorBox.classList.add('hidden');

            // Regex: Debe contener al menos una letra
            const hasLetterRegex = /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/;

            // Regex: Únicamente dígitos numéricos entre 8 y 15 caracteres
            const phoneRegex = /^\d{8,15}$/;

            let isValid = true;

            // 1. VALIDACIÓN: Dirección de Entrega
            if (address === "") {
                if (addressErrorBox) {
                    addressErrorBox.textContent = "La dirección de entrega es obligatoria.";
                    addressErrorBox.classList.remove('hidden');
                }
                isValid = false;
            } else if (!hasLetterRegex.test(address)) {
                if (addressErrorBox) {
                    addressErrorBox.textContent = "La dirección debe incluir al menos una letra (ej. Calle o Av.). No puede ser solo números.";
                    addressErrorBox.classList.remove('hidden');
                }
                isValid = false;
            }

            // 2. VALIDACIÓN: Ciudad
            if (city === "") {
                if (cityErrorBox) {
                    cityErrorBox.textContent = "La ciudad es obligatoria.";
                    cityErrorBox.classList.remove('hidden');
                }
                isValid = false;
            } else if (!hasLetterRegex.test(city)) {
                if (cityErrorBox) {
                    cityErrorBox.textContent = "La ciudad debe contener al menos una letra.";
                    cityErrorBox.classList.remove('hidden');
                }
                isValid = false;
            }

            // 3. VALIDACIÓN: Teléfono de Contacto
            if (phone === "") {
                if (phoneErrorBox) {
                    phoneErrorBox.textContent = "El teléfono de contacto es obligatorio.";
                    phoneErrorBox.classList.remove('hidden');
                }
                isValid = false;
            } else if (!phoneRegex.test(phone)) {
                if (phoneErrorBox) {
                    phoneErrorBox.textContent = "El teléfono debe contener únicamente números (entre 8 y 15 dígitos).";
                    phoneErrorBox.classList.remove('hidden');
                }
                isValid = false;
            }

            // Si falla alguna validación, detenemos el proceso
            if (!isValid) {
                return;
            }

            // --- PROCESAR COMPRA SI TODO ES VÁLIDO ---

            // Calculamos subtotal, descuento y total final
            const subtotal = calcularSubtotal(currentCart);
            const discountAmount = calcularMontoDescuento(subtotal, appliedCoupon);
            const totalFinal = subtotal - discountAmount;

            // Armamos la orden con el desglose completo
            const newOrder = {
                id: '#' + Math.floor(100000 + Math.random() * 900000),
                customer: (typeof StorageManager !== 'undefined' && StorageManager.getCurrentUser && StorageManager.getCurrentUser())
                    ? StorageManager.getCurrentUser().name
                    : 'QA Default Tester',
                shipping: {
                    address: address,
                    city: city,
                    phone: phone
                },
                items: currentCart,
                subtotal: subtotal,
                discount: discountAmount,
                couponCode: appliedCoupon ? appliedCoupon.code : null,
                total: totalFinal,
                date: new Date().toLocaleDateString('es-AR')
            };

            // Guardamos la orden completa para confirmation.html
            localStorage.setItem('lastOrder', JSON.stringify(newOrder));

            // Limpiamos el carrito y el cupón activo
            if (typeof StorageManager !== 'undefined' && StorageManager.clearCart) {
                StorageManager.clearCart();
            } else {
                localStorage.removeItem('cart');
            }
            localStorage.removeItem('appliedCoupon');

            // Redirigimos a confirmación
            window.location.href = 'confirmation.html';
        });
    }
});

/**
 * Calcula el subtotal bruto del carrito sin cupones
 */
function calcularSubtotal(cartItems) {
    if (!Array.isArray(cartItems) || cartItems.length === 0) return 0;

    return cartItems.reduce((sum, item) => {
        let rawPrice = item.price;
        if (typeof rawPrice === 'string') {
            rawPrice = rawPrice.replace(/[^0-9]/g, '');
        }
        const price = parseFloat(rawPrice) || 0;
        const quantity = parseInt(item.quantity) || 1;

        return sum + (price * quantity);
    }, 0);
}

/**
 * Calcula el monto a descontar según el cupón
 */
function calcularMontoDescuento(subtotal, coupon) {
    if (!coupon || !subtotal) return 0;

    if (coupon.discountPercent) {
        return (subtotal * coupon.discountPercent) / 100;
    } else if (coupon.discountAmount) {
        return coupon.discountAmount;
    }
    return 0;
}

/**
 * Muestra los items, desglose de cupón y total en la pantalla de checkout
 */
function renderCheckoutSummary(cartItems, coupon) {
    const summaryContainer = document.getElementById('checkout-items-summary');
    const totalElement = document.getElementById('checkout-total');

    if (!summaryContainer || !totalElement) return;

    if (!cartItems || cartItems.length === 0) {
        summaryContainer.innerHTML = '<p class="text-muted">El carrito está vacío.</p>';
        totalElement.textContent = '$0';
        return;
    }

    const subtotal = calcularSubtotal(cartItems);
    const discount = calcularMontoDescuento(subtotal, coupon);
    const total = subtotal - discount;

    // Listado de productos
    let html = cartItems.map(item => {
        let rawPrice = item.price;
        if (typeof rawPrice === 'string') {
            rawPrice = rawPrice.replace(/[^0-9]/g, '');
        }
        const unitPrice = parseFloat(rawPrice) || 0;
        const itemSubtotal = unitPrice * (item.quantity || 1);

        return `
            <div class="summary-item" style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span>${item.name} (x${item.quantity || 1})</span>
                <span>$${itemSubtotal.toLocaleString('es-AR')}</span>
            </div>
        `;
    }).join('');

    // Si hay cupón, mostramos la línea del descuento antes del total
    if (discount > 0) {
        html += `
            <hr style="margin: 10px 0; border: 0; border-top: 1px dashed #ccc;">
            <div class="summary-item text-success" style="display: flex; justify-content: space-between; color: #28a745; font-weight: bold;">
                <span>Descuento (${coupon.code || 'Cupón'}):</span>
                <span>-$${discount.toLocaleString('es-AR')}</span>
            </div>
        `;
    }

    summaryContainer.innerHTML = html;
    totalElement.textContent = `$${total.toLocaleString('es-AR')}`;
}