import { Locator, Page } from "@playwright/test";

export class LoginPage {
    private readonly page: Page
    private readonly emailTextBox: Locator
    private readonly passwordTextBox: Locator
    private readonly loginButton: Locator

    constructor(page: Page) {
        this.page = page
        this.emailTextBox = page.getByPlaceholder('ejemplo@qa.com')
        this.passwordTextBox = page.getByPlaceholder('••••••••')
        this.loginButton = page.getByRole('button', { name: 'Ingresar' })
    }

    async goToLogin() {
        await this.page.goto('http://127.0.0.1:5500/login.html')
    }

    async login(email: string, password: string) {
        await this.emailTextBox.fill(email)
        await this.passwordTextBox.fill(password)
        await this.loginButton.click()
    }
}