import { expect, Locator, Page } from "@playwright/test";
import { loginUser } from "tests/types/user";

export class LoginPage {
    private readonly page: Page
    private readonly emailInput: Locator
    private readonly passwordInput: Locator
    private readonly loginButton: Locator
    private readonly registerLink: Locator

    constructor(page: Page) {
        this.page = page
        this.emailInput = page.getByTestId('login-email-input')
        this.passwordInput = page.getByTestId('login-password-input')
        this.loginButton = page.getByRole('button', { name: 'Ingresar' })
        this.registerLink = page.getByRole('link', { name: 'Regístrate aquí' })
    }

    async goToLogin() {
        await this.page.goto('http://127.0.0.1:5500/login.html')
    }

    async goToRegister() {
        await this.registerLink.click()
    }

    async login(user: loginUser) {
        await this.emailInput.fill(user.email)
        await this.passwordInput.fill(user.password)
        await this.loginButton.click()
    }

    getEmailInput() {
        return this.emailInput
    }

    getPasswordInput() {
        return this.passwordInput
    }

}