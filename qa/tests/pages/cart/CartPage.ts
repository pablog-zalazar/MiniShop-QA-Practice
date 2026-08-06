import { Locator, Page } from "@playwright/test";


export class CartPage {
    private readonly page: Page
    private readonly cartLink: Locator
    private readonly cartTable: Locator
    private readonly cartRows: Locator
    private readonly couponInput: Locator
    private readonly applyCouponButton: Locator
    private readonly cartSubTotal: Locator
    private readonly cartTotal: Locator
    private readonly cartDiscount: Locator

    constructor(page: Page) {
        this.page = page
        this.cartLink = page.getByRole('link', { name: 'Carrito' })
        this.cartTable = this.page.getByTestId('cart-table');
        this.cartRows = this.page.locator('[data-qa^="cart-row-"]');

        this.cartSubTotal = this.page.getByTestId('cart-subtotal');
        this.cartDiscount = this.page.getByTestId('cart-discount');
        this.cartTotal = this.page.getByTestId('cart-total');

        this.couponInput = this.page.getByTestId('coupon-input');
        this.applyCouponButton = this.page.getByTestId('btn-apply-coupon');

    }

    async openCart() {
        await this.cartLink.click()
    }

    async addProductToCart(productName: string) {
        await this.page
            .locator('.product-card')
            .filter({ hasText: productName })
            .getByRole('button', { name: 'Agregar al Carrito' })
            .click();
    }

    async decreaseProductQuantity(productName: string) {
        await this.getCartRow(productName)
            .locator('[data-qa^="qty-dec-"]')
            .click();
    }

    async increaseProductQuantity(productName: string) {
        await this.getCartRow(productName)
            .locator('[data-qa^="qty-inc-"]')
            .click();
    }

    async deleteProduct(productName: string) {
        await this.getCartRow(productName)
            .locator('[data-qa^="btn-remove-"]')
            .click();
    }

    getAddToCartButton(productName: string) {
        return this.page
            .locator('.product-card')
            .filter({ hasText: productName })
            .getByRole('button');
    }

    getCartRow(productName: string) {
        return this.cartRows.filter({
            has: this.page.getByText(productName, { exact: true })
        });
    }

    getProductPrice(productName: string) {
        return this.getCartRow(productName)
            .locator('[data-qa^="cart-item-price-"]');
    }

    getProductQuantity(productName: string) {
        return this.getCartRow(productName)
            .locator('[data-qa^="qty-val-"]');
    }

    getProductSubtotal(productName: string) {
        return this.getCartRow(productName)
            .locator('[data-qa^="cart-item-subtotal-"]');
    }

    getAllCartRows() {
        return this.cartRows;
    }

    getCartSubTotal() {
        return this.cartSubTotal;
    }

    getCartTotal() {
        return this.cartTotal;
    }

    getCartDiscount() {
        return this.cartDiscount;
    }

    getCartTable() {
        return this.cartTable;
    }

    async setCouponCode(couponCode: string) {
        await this.couponInput.fill(couponCode);
    }

    async applyCoupon() {
        await this.applyCouponButton.click();
    }

}