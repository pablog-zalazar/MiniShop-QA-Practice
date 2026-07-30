document.addEventListener('DOMContentLoaded', () => {
    // 1. Leemos la orden guardada desde el checkout
    const orderDataRaw = localStorage.getItem('lastOrder');

    if (!orderDataRaw) {
        console.warn("No se encontró ninguna orden en LocalStorage. Redirigiendo...");
        window.location.href = 'index.html';
        return;
    }

    const order = JSON.parse(orderDataRaw);
    console.log("Orden cargada en confirmación:", order);

    // 2. Mapeamos los elementos del DOM
    const orderIdEl = document.getElementById('conf-order-id');
    const customerEl = document.getElementById('conf-customer');
    const addressEl = document.getElementById('conf-address');
    const cityEl = document.getElementById('conf-city');
    const phoneEl = document.getElementById('conf-phone');
    const itemsListEl = document.getElementById('conf-items-list');
    const totalEl = document.getElementById('conf-total');

    // 3. Inyectamos los datos básicos
    if (orderIdEl) orderIdEl.textContent = order.id || '#000000';
    if (customerEl) customerEl.textContent = order.customer || 'Comprador';

    // Soportamos tanto estructura anidada (order.shipping) como directa
    const shipping = order.shipping || order;
    if (addressEl) addressEl.textContent = shipping.address || 'N/A';
    if (cityEl) cityEl.textContent = shipping.city || 'N/A';
    if (phoneEl) phoneEl.textContent = shipping.phone || 'N/A';

    // 4. Inyectamos los items comprados
    if (itemsListEl && Array.isArray(order.items) && order.items.length > 0) {
        itemsListEl.innerHTML = order.items.map(item => `
            <div class="summary-item" style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span>${item.name} (x${item.quantity || 1})</span>
                <span>$${((item.price || 0) * (item.quantity || 1)).toLocaleString('es-AR')}</span>
            </div>
        `).join('');
    } else if (itemsListEl) {
        itemsListEl.innerHTML = '<p class="text-muted">No hay detalles de productos.</p>';
    }

    // 5. Inyectamos el total abonado
    if (totalEl) {
        const totalEl = document.getElementById('conf-total');

        if (order.discount && order.discount > 0) {
            totalEl.innerHTML = `
            <small style="text-decoration: line-through; color: #888;">$${order.subtotal.toLocaleString('es-AR')}</small>
            <br>
            <strong>$${order.total.toLocaleString('es-AR')}</strong> 
            <span style="color: #28a745; font-size: 0.85em;">(Ahorro: -$${order.discount.toLocaleString('es-AR')})</span>
        `;
        } else {
            totalEl.textContent = `$${order.total.toLocaleString('es-AR')}`;
        }
    }
});