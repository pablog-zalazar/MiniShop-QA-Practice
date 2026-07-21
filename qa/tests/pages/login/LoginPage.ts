import { Locator, Page } from "@playwright/test";
import { User } from "tests/types/user";

export class LoginPage {
    private readonly page: Page
    emailInput: Locator
    private readonly passwordInput: Locator
    private readonly loginButton: Locator
    private readonly registerButton: Locator

    constructor(page: Page) {
        this.page = page
        this.emailInput = page.getByTestId('login-email-input')
        this.passwordInput = page.getByTestId('login-password-input')
        this.loginButton = page.getByRole('button', { name: 'Ingresar' })
        this.registerButton = page.getByRole('link', { name: 'Regístrate aquí' })
    }

    async goToLogin() {
        await this.page.goto('http://127.0.0.1:5500/login.html')
    }

    async goToRegister() {
        await this.registerButton.click()
    }

    async login(user: User) {
        await this.emailInput.fill(user.email)
        await this.passwordInput.fill(user.password)
        await this.loginButton.click()
    }


    async isEmailValid() {
        return this.emailInput.evaluate(
            (input: HTMLInputElement) => input.checkValidity()
        );
    }

    async getEmailValidationMessage() {
        return this.emailInput.evaluate(
            (input: HTMLInputElement) => input.validationMessage
        );
    }

    async hasInvalidEmailFormat() {
        return await this.emailInput.evaluate(
            (input: HTMLInputElement) =>
                !input.validity.valid
        );
    }

    async isPasswordValid() {
        return this.passwordInput.evaluate(
            (input: HTMLInputElement) => input.checkValidity()
        );
    }

    async getPasswordValidationMessage() {
        return this.passwordInput.evaluate(
            (input: HTMLInputElement) => input.validationMessage
        );
    }

}