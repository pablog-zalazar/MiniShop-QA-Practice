import { LoginPage } from "@pages/login/LoginPage"
import { test, expect } from "@playwright/test"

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
    console.log(await page.evaluate(() => localStorage));
    await loginPage.login("tester@qa.com", "Password123")
    await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
})

test('should display an error for invalid credentials', async ({ page }) => {
    await loginPage.login("InvalidEmail@qa.com", "Pass123")
    await expect(page.getByText('Usuario o contraseña incorrectos.')).toBeVisible();
})

test('should lock the account after three failed login attempts', async ({ page }) => {
    const email = "tester@qa.com"
    const password = "Pasd123"
    for (let i = 0; i < 3; i++) {
        await loginPage.login(email, password);
    }
    await expect(page.getByText('Esta cuenta ha sido bloqueada debido a múltiples intentos fallidos de inicio de sesión.')).toBeVisible();
})

test('should prevent login with a locked account', async ({ page }) => {
    await loginPage.login("blocked_tester@qa.com", "Password123")
    await expect(page.getByText('Esta cuenta esta bloqueada.')).toBeVisible();
})

test('should treat the email field as case-sensitive', async ({ page }) => {

})

test('should treat the password field as case-sensitive', async ({ page }) => {

})

test('should allow login with leading or trailing spaces in the email address', async ({ page }) => {

})

test('should prevent login with leading or trailing spaces in the password', async ({ page }) => {

})

test('should redirect the user to the registration page', async ({ page }) => {

})

test('should validate the password length requirements', async ({ page }) => {

})

test('should require the email address', async ({ page }) => {

})

test('should require the password', async ({ page }) => {

})

test('should validate the email address format', async ({ page }) => {

})
