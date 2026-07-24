import { RegisterPage } from "@pages/register/RegisterPage";
import { LoginPage } from "tests/pages/login/LoginPage"
import { test, expect } from "@playwright/test"
import { registerUserData } from "tests/data/users";
import { registerUser } from "tests/types/user";
import { getValidationMessage, hasInvalidEmailFormat, isFieldValid } from "tests/utils/formatValidation";
import { createUser } from "tests/helpers/userFactory";

let registerPage: RegisterPage
let loginPage: LoginPage

test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    await registerPage.goToRegister();
});

test.afterEach(async ({ page }, testInfo) => {
    await testInfo.attach("Screenshot", {
        body: await page.screenshot(),
        contentType: "image/png",
    });
});

test('should register a new user with valid data', async ({ page }) => {
    loginPage = new LoginPage(page)
    await registerPage.register(registerUserData.valid)

    await expect(page).toHaveURL(/login/);
    await loginPage.login({
        email: registerUserData.valid.email,
        password: registerUserData.valid.password
    })
    await expect(page).toHaveURL(/index/);
    await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
})

test('should not register a user when the email is already registered', async ({ page }) => {
    await registerPage.register({ ...registerUserData.valid, email: "tester@qa.com" })

    await expect(page.getByText('El correo ingresado ya se encuentra registrado.')).toBeVisible();
})

test('should not register a user when the Full Name field is empty', async () => {
    await registerPage.register({ ...registerUserData.valid, name: "" })

    expect(await isFieldValid(registerPage.getFullNameInput())).toBe(false);
    expect(await getValidationMessage(registerPage.getFullNameInput())).not.toBe("");
})

test('should not register a user when the Email field is empty', async () => {
    await registerPage.register({ ...registerUserData.valid, email: "" })

    expect(await isFieldValid(registerPage.getEmailInput())).toBe(false);
    expect(await getValidationMessage(registerPage.getEmailInput())).not.toBe("");
})

test('should not register a user when the Password field is empty', async () => {
    await registerPage.register({ ...registerUserData.valid, password: "" })

    expect(await isFieldValid(registerPage.getPasswordInput())).toBe(false);
    expect(await getValidationMessage(registerPage.getPasswordInput())).not.toBe("");
})

test('should not register a user when the Confirm Password field is empty', async () => {
    await registerPage.register({ ...registerUserData.valid, confirmPassword: "" })

    expect(await isFieldValid(registerPage.getConfirmPasswordInput())).toBe(false);
    expect(await getValidationMessage(registerPage.getConfirmPasswordInput())).not.toBe("");
})

test('should not register a user when all fields are empty', async () => {
    await registerPage.register(createUser({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    }))

    await expect(registerPage.getFullNameInput()).not.toHaveJSProperty("validationMessage", "");
    await expect(registerPage.getEmailInput()).toHaveValue("");
    await expect(registerPage.getPasswordInput()).toHaveValue("");
    await expect(registerPage.getConfirmPasswordInput()).toHaveValue("");
})

test('should not register a user when the password is shorter than 6 characters', async () => {
    await registerPage.register(createUser({
        password: "juanp",
        confirmPassword: "juanp"
    }))

    await expect(registerPage.getPasswordInput()).not.toHaveJSProperty('validationMessage', '')
})

test('should register a user when the password is exactly 6 characters', async ({ page }) => {
    loginPage = new LoginPage(page)
    const user: registerUser = createUser({
        password: "juan10",
        confirmPassword: "juan10"
    })
    await registerPage.register(user)

    await expect(page).toHaveURL(/login/);
    await loginPage.login({
        email: user.email,
        password: user.password
    })
    await expect(page).toHaveURL(/index/);
    await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
})

test('should not register a user when passwords do not match', async ({ page }) => {
    await registerPage.register(createUser({
        password: "juanp10",
        confirmPassword: "jorge100"
    }))

    await expect(page.getByText('Las contraseñas no coinciden. Inténtalo de nuevo.')).toBeVisible();
})

test('should reject email without @ character', async () => {
    await registerPage.register(createUser({
        ...registerUserData.valid,
        email: "juanp"
    }))

    expect(await hasInvalidEmailFormat(registerPage.getEmailInput())).toBe(true);
})

test('should reject email without domain', async () => {
    await registerPage.register(createUser({
        ...registerUserData.valid,
        email: "juanp@"
    }))

    expect(await hasInvalidEmailFormat(registerPage.getEmailInput())).toBe(true);
})

test('should reject email without domain extension', async ({ page }) => {
    await registerPage.register(createUser({
        ...registerUserData.valid,
        email: "juanp@gmail"
    }))

    await expect(page.getByText('El formato del correo electrónico no es válido')).toBeVisible();
})

test('should redirect to the registration page', async ({ page }) => {
    await registerPage.goToLogin()

    await expect(page).toHaveURL(/login/);
    await expect(page.getByRole('heading', { name: 'Iniciar Sesión' })).toBeVisible();
})

test('should disable the "Create Account" button while the registration request is in progress', async () => {
    await registerPage.register(registerUserData.valid)

    await expect(registerPage.getRegisterButton()).toBeDisabled();
    await expect(registerPage.getRegisterButton()).toHaveText("Registrando usuario...")
})

test('should not allow numeric characters in the Full Name field', async ({ page }) => {
    await registerPage.register(createUser({
        ...registerUserData.valid,
        name: "P@ablo-Perez"
    }))

    await expect(page.getByText("El nombre no puede contener valores numéricos ni caracteres especiales.")).toBeVisible()
})

test('should not allow special characters in the Full Name field', async ({ page }) => {
    await registerPage.register(createUser({
        ...registerUserData.valid,
        name: "123123"
    }))

    await expect(page.getByText("El nombre no puede contener valores numéricos ni caracteres especiales.")).toBeVisible()
})

test('should not allow more than 50 characters in the Full Name field', async ({ page }) => {
    await registerPage.register(createUser({
        ...registerUserData.valid,
        name: "abcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcde"
    }))

    await expect(page.getByText("El nombre no puede tener más de 50 caracteres.")).toBeVisible()
})

test('should register a user when the Full Name has exactly 50 characters', async ({ page }) => {
    loginPage = new LoginPage(page)
    const user: registerUser = createUser({
        name: "abcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcdeabcde"
    })

    await registerPage.register(user)

    await expect(page).toHaveURL(/login/);
    await loginPage.login({
        email: user.email,
        password: user.password
    })
    await expect(page).toHaveURL(/index/);
    await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
})


test('should move focus in the correct order when pressing the Tab key', async ({ page }) => {
    await registerPage.getFullNameInput().focus();

    await page.keyboard.press("Tab");
    await expect(registerPage.getEmailInput()).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(registerPage.getPasswordInput()).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(registerPage.getConfirmPasswordInput()).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(registerPage.getRegisterButton()).toBeFocused();
})

test('should not register a user when the Full Name contains only whitespace', async ({ page }) => {
    await registerPage.register(createUser({
        name: "           "
    }))

    await expect(page.getByText("El nombre no puede estar vacío.")).toBeVisible()
})

// Test email parametrizado
const emailCases = [
    {
        description: 'leading spaces',
        email: `   ${registerUserData.valid.email}`,
    },
    {
        description: 'trailing spaces',
        email: `${registerUserData.valid.email}   `,
    },
    {
        description: 'leading and trailing spaces',
        email: `   ${registerUserData.valid.email}   `,
    }
]


for (const testCase of emailCases) {
    test(`should allow login with ${testCase.description} in email`, async ({ page }) => {

        loginPage = new LoginPage(page)
        await registerPage.register(createUser({
            email: testCase.email
        }))

        await expect(page).toHaveURL(/login/);
        await loginPage.login({
            email: testCase.email,
            password: registerUserData.valid.password
        })
        await expect(page).toHaveURL(/index/);
        await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
    });
}


test('should reject an email address with spaces in the middle', async () => {
    await registerPage.register(createUser({
        ...registerUserData.valid,
        email: "juanp        10@gmail.com"
    }))

    expect(await hasInvalidEmailFormat(registerPage.getEmailInput())).toBe(true);
})

