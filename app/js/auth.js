document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const forgotPasswordForm = document.getElementById('forgot-password-form');
    const confirmOrder = document.getElementById('btn-place-order')

    // REGISTRO
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('register-name').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            const confirmPassword = document.getElementById('register-confirm-password').value;
            const errorBox = document.getElementById('register-error-message');

            const submitBtn = registerForm.querySelector('button[type="submit"]');

            errorBox.classList.add('hidden');

            // VALIDACIÓN: Formato del nombre
            if (name.trim() === "") {
                errorBox.textContent = "El nombre no puede estar vacío.";
                errorBox.classList.remove('hidden');
                return;
            }

            const onlyTextRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
            if (!onlyTextRegex.test(name)) {
                errorBox.textContent = "El nombre no puede contener valores numéricos ni caracteres especiales.";
                errorBox.classList.remove('hidden');
                return;
            }

            if (name.length > 50) {
                errorBox.textContent = "El nombre no puede tener más de 50 caracteres.";
                errorBox.classList.remove('hidden');
                return;
            }

            // VALIDACIÓN: Formato de Email 
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                errorBox.textContent = "El formato del correo electrónico no es válido (ejemplo: usuario@dominio.com).";
                errorBox.classList.remove('hidden');
                return;
            }

            // VALIDACIÓN: Coincidencia de contraseñas
            if (password !== confirmPassword) {
                errorBox.textContent = "Las contraseñas no coinciden. Inténtalo de nuevo.";
                errorBox.classList.remove('hidden');
                return;
            }

            let users = StorageManager.getUsers();

            // VALIDACIÓN: Existencia previa
            if (users.find(u => u.email === email)) {
                errorBox.textContent = "El correo ingresado ya se encuentra registrado.";
                errorBox.classList.remove('hidden');
                return;
            }

            if (submitBtn) {
                submitBtn.textContent = "Registrando usuario..."
                setTimeout(() => {
                    submitBtn.disabled = true;
                }, 1);
            }

            // Registrar usuario si todo pasa
            users.push({ name, email, password, failedAttempts: 0, isBlocked: false });
            StorageManager.saveUsers(users);

            showToast('Registro exitoso. Redirigiendo al login...', 'success');

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        });
    }

    // LOGIN
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            const errorBox = document.getElementById('login-error-message');

            errorBox.classList.add('hidden');

            let users = StorageManager.getUsers();

            // VALIDACIÓN: Email vacío 
            if (email == "") {
                errorBox.textContent = "El Correo Electrónico es obligatorio";
                errorBox.classList.remove('hidden');
                return;
            }

            // VALIDACIÓN: Formato de Email 
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

            if (!emailRegex.test(email)) {
                errorBox.textContent = "El formato del correo electrónico no es válido (ejemplo: usuario@dominio.com).";
                errorBox.classList.remove('hidden');
                return;
            }

            // VALIDACIÓN: Contraseña vacía 
            if (password == "") {
                errorBox.textContent = "La Contraseña es obligatoria";
                errorBox.classList.remove('hidden');
                return;
            }

            // VALIDACIÓN: Longitud de la Contraseña 
            if (password.length < 6) {
                errorBox.textContent = "La contraseña debe tener al menos 6 caracteres";
                errorBox.classList.remove('hidden');
                return;
            }

            // 1. Buscamos primero si el usuario existe por correo
            const user = users.find(u => u.email === email);

            // MENSAJE GENÉRICO UNIFICADO para evitar enumeración de usuarios
            const mensajeErrorGenerico = "Usuario o contraseña incorrectos.";

            if (!user) {
                errorBox.textContent = mensajeErrorGenerico;
                errorBox.classList.remove('hidden');
                return;
            }

            // 2. ¿La cuenta ya está bloqueada?
            if (user.isBlocked) {
                errorBox.textContent = "Esta cuenta esta bloqueada.";
                errorBox.classList.remove('hidden');
                return;
            }

            // 3. Validamos la contraseña
            if (user.password === password) {
                // Éxito: Reseteamos los intentos fallidos
                user.failedAttempts = 0;
                StorageManager.saveUsers(users);

                StorageManager.setCurrentUser({ name: user.name, email: user.email });
                window.location.href = 'index.html';
            } else {
                // Error: Incrementamos el contador de forma silenciosa
                user.failedAttempts = (user.failedAttempts || 0) + 1;

                if (user.failedAttempts >= 3) {
                    user.isBlocked = true;
                    errorBox.textContent = "Esta cuenta ha sido bloqueada debido a múltiples intentos fallidos de inicio de sesión.";
                } else {
                    // No decimos cuántos intentos quedan ni qué falló específicamente
                    errorBox.textContent = mensajeErrorGenerico;
                }

                // Guardamos los cambios silenciosamente en el localStorage
                StorageManager.saveUsers(users);
                errorBox.classList.remove('hidden');
            }
        });
    }

    // CAMBIO DE CONTRASEÑA
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('reset-email').value.trim();
            const newPassword = document.getElementById('new-password').value;
            const errorBox = document.getElementById('forgot-password-error-message');

            // 1. Limpiamos y ocultamos la caja de error al iniciar el intento
            errorBox.classList.add('hidden');

            let users = StorageManager.getUsers();
            const userIndex = users.findIndex(user => user.email === email);

            if (userIndex !== -1) {
                // 2. Validación de longitud de contraseña
                if (newPassword.length < 6) {
                    errorBox.textContent = "La nueva contraseña debe tener al menos 6 caracteres.";
                    errorBox.classList.remove('hidden');
                    return;
                }

                // 3. Validación de estado de cuenta
                if (users[userIndex].isBlocked == true) {
                    errorBox.textContent = "La cuenta está bloqueada y no es posible cambiar la contraseña.";
                    errorBox.classList.remove('hidden');
                    return;
                }

                // 4. Guardar nueva contraseña en el localStorage mediante tu StorageManager
                users[userIndex].password = newPassword;
                StorageManager.saveUsers(users);

                // Toast nativo de éxito antes de redirigir
                showToast('Contraseña actualizada con éxito. Redirigiendo...', 'success');

                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } else {
                // 4. ERROR VISIBLE EN PANTALLA (Igual que en el Login)
                errorBox.textContent = "El correo electrónico ingresado no está registrado.";
                errorBox.classList.remove('hidden');
            }
        });
    }
});