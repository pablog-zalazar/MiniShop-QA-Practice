import { Locator, Page } from "@playwright/test"
import { registerUser } from "tests/types/user"

export class RegisterPage {
    private readonly page: Page
    private readonly fullNameINput: Locator
    private readonly emailInput: Locator
    private readonly passwordInput: Locator
    private readonly confirmPasswordinput: Locator
    private readonly registerButton: Locator
    private readonly loginLink: Locator



    constructor(page: Page) {
        this.page = page
        this.fullNameINput = page.getByTestId('register-name-input')
        this.emailInput = page.getByTestId('register-email-input')
        this.passwordInput = page.getByTestId('register-password-input')
        this.confirmPasswordinput = page.getByTestId('register-confirm-password-input')
        this.registerButton = page.getByTestId('btn-register-submit')
        this.loginLink = page.getByTestId('link-to-login')
    }

    async goToRegister() {
        await this.page.goto('http://127.0.0.1:5500/register.html')
    }

    async goToLogin() {
        await this.loginLink.click()
    }

    getFullNameInput() {
        return this.fullNameINput
    }

    getEmailInput() {
        return this.emailInput
    }

    getPasswordInput() {
        return this.passwordInput
    }

    getConfirmPasswordInput() {
        return this.confirmPasswordinput
    }

    getRegisterButton() {
        return this.registerButton
    }

    async register(user: registerUser) {
        await this.fullNameINput.fill(user.name)
        await this.emailInput.fill(user.email)
        await this.passwordInput.fill(user.password)
        await this.confirmPasswordinput.fill(user.confirmPassword)
        await this.registerButton.click()
    }

}