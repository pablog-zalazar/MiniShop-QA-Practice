import { LoginPage } from "tests/pages/login/LoginPage"
import { test, expect } from "@playwright/test"
import { loginUsersData } from "tests/data/users";
import { getValidationMessage, hasInvalidEmailFormat, isFieldValid } from "tests/utils/formatValidation";

let loginPage: LoginPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goToLogin();
});

test.afterEach(async ({ page }, testInfo) => {
    await testInfo.attach("Screenshot", {
        body: await page.screenshot(),
        contentType: "image/png",
    });
});

test('should login successfully with valid credentials', async ({ page }) => {
    await loginPage.login(loginUsersData.validation.valid)

    await expect(page).toHaveURL(/index/);
    await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
})

test('should display an error for invalid credentials', async ({ page }) => {
    await loginPage.login(loginUsersData.validation.invalid)
    await expect(page.getByText('Usuario o contraseña incorrectos.')).toBeVisible();
})

test('should lock the account after three failed login attempts', async ({ page }) => {

    for (let i = 0; i < 3; i++) {
        await loginPage.login(loginUsersData.security.lockAttempt);
    }
    await expect(page.getByText('Esta cuenta ha sido bloqueada debido a múltiples intentos fallidos de inicio de sesión.')).toBeVisible();
})

test('should prevent login with a locked account', async ({ page }) => {
    await loginPage.login(loginUsersData.security.alreadyBlocked)
    await expect(page.getByText('Esta cuenta esta bloqueada.')).toBeVisible();
})

test('should treat the email field as case-sensitive', async ({ page }) => {
    await loginPage.login({
        email: loginUsersData.validation.valid.email.toUpperCase(),
        password: loginUsersData.validation.valid.password
    })
    await expect(page.getByText('Usuario o contraseña incorrectos.')).toBeVisible();
})

test('should treat the password field as case-sensitive', async ({ page }) => {
    await loginPage.login({
        email: loginUsersData.validation.valid.email,
        password: loginUsersData.validation.valid.password.toUpperCase()
    })
    await expect(page.getByText('Usuario o contraseña incorrectos.')).toBeVisible();
})

// Test email parametrizado
const emailCases = [
    {
        description: 'leading spaces',
        email: `   ${loginUsersData.validation.valid.email}`,
    },
    {
        description: 'trailing spaces',
        email: `${loginUsersData.validation.valid.email}   `,
    },
    {
        description: 'leading and trailing spaces',
        email: `   ${loginUsersData.validation.valid.email}   `,
    }
]

for (const testCase of emailCases) {
    test(`should allow login with ${testCase.description} in email`, async ({ page }) => {
        await loginPage.login({
            email: testCase.email,
            password: loginUsersData.validation.valid.password,
        });

        await expect(page).toHaveURL(/index/);
        await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
    });
}

// Test password parametrizado
const invalidPasswords = [
    {
        description: 'leading spaces',
        password: `   ${loginUsersData.validation.valid.password}`,
    },
    {
        description: 'trailing spaces',
        password: `${loginUsersData.validation.valid.password}   `,
    },
    {
        description: 'leading and trailing spaces',
        password: `   ${loginUsersData.validation.valid.password}   `,
    },
];

for (const testCase of invalidPasswords) {
    test(`should allow login with ${testCase.description} in password`, async ({ page }) => {

        await loginPage.login({
            email: loginUsersData.validation.valid.email,
            password: testCase.password,
        });

        await expect(page.getByText('Usuario o contraseña incorrectos.')).toBeVisible();
    });
}

test('should redirect the user to the registration page', async ({ page }) => {
    await loginPage.goToRegister()

    await expect(page).toHaveURL(/register/);
    await expect(page.getByRole('heading', { name: 'Crear Cuenta' })).toBeVisible();
})

// Test longitud password con partición de equivalencia y análisis de valores límite
// por debajo del limite
const invalidLenghtPasswords = [
    { length: 1, password: "a" },
    { length: 5, password: "abcde" },
];

for (const testCase of invalidLenghtPasswords) {
    test(`should reject password with ${testCase.length} characters`, async ({ page }) => {
        await loginPage.login({
            email: loginUsersData.validation.valid.email,
            password: testCase.password,
        });

        await expect(page.getByText('La contraseña debe tener al menos 6 caracteres')).toBeVisible();
    });
}

// Justo y 1 por encima del limite
const validLenghtPasswords = [
    { length: 6, password: "abcdef" },
    { length: 7, password: "abcdefg" },
];

for (const testCase of validLenghtPasswords) {
    test(`should reject password with ${testCase.length} characters`, async ({ page }) => {
        await loginPage.login({
            email: loginUsersData.validation.valid.email,
            password: testCase.password,
        });

        await expect(page.getByText('Usuario o contraseña incorrectos.')).toBeVisible();
    });
}

test('should require the email address', async () => {
    await loginPage.login({
        email: "",
        password: loginUsersData.validation.valid.password
    });


    expect(await isFieldValid(loginPage.getEmailInput())).toBe(false);
    expect(await getValidationMessage(loginPage.getEmailInput())).not.toBe("");
})

test('should require the password', async () => {
    await loginPage.login({
        email: loginUsersData.validation.valid.email,
        password: ""
    });

    expect(await isFieldValid(loginPage.getPasswordInput())).toBe(false);
    expect(await getValidationMessage(loginPage.getPasswordInput())).not.toBe("");
})

//Test formato del email
test('should reject email without @ character', async () => {
    await loginPage.login({
        email: "Pedro",
        password: "asdasdasd"
    });

    expect(await hasInvalidEmailFormat(loginPage.getEmailInput())).toBe(true);
})

test('should reject email without domain', async () => {
    await loginPage.login({
        email: "Pedro@",
        password: "asdasdasd"
    });

    expect(await hasInvalidEmailFormat(loginPage.getEmailInput())).toBe(true);
})

test('should reject email without domain extension', async ({ page }) => {
    await loginPage.login({
        email: "Pedro@gmail",
        password: "asdasdasd"
    });

    await expect(page.getByText('El formato del correo electrónico no es válido')).toBeVisible();
})
