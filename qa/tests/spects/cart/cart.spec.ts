import { test, expect } from "@playwright/test"
import { LoginPage } from "@pages/login/LoginPage";
import { loginUsersData } from "tests/data/users";
import { CartPage } from "@pages/cart/CartPage";
import { outStockProduct1, product1, product2 } from "tests/data/products";
import { product } from "tests/types/product";

let loginPage: LoginPage;
let cartPage: CartPage;

async function expectProductInCart(product: product) {
    await expect(cartPage.getProductPrice(product.name))
        .toHaveText(`$${product.price.toFixed(3)}`);

    await expect(cartPage.getProductQuantity(product.name))
        .toHaveText(`${product.quantity}`);

    await expect(cartPage.getProductSubtotal(product.name))
        .toHaveText(`$${(product.price * product.quantity).toFixed(3)}`);
}

async function openCartWithProducts(...productNames: string[]) {
    for (const name of productNames) {
        await cartPage.addProductToCart(name);
    }

    await cartPage.openCart();
}

function calculateTotal(...products: product[]) {
    return products.reduce(
        (total, product) => total + product.price * product.quantity,
        0
    );
}

test.beforeEach(async ({ page }) => {
    cartPage = new CartPage(page);
    loginPage = new LoginPage(page);
    await loginPage.goToLogin();
    await loginPage.login(loginUsersData.validation.valid)
    await expect(page.getByText('Bienvenido a MiniShop QA Practice')).toBeVisible();
});

test.afterEach(async ({ page }, testInfo) => {
    await testInfo.attach("Screenshot", {
        body: await page.screenshot(),
        contentType: "image/png",
    });
});

test('Should add products to the cart', async ({ page }) => {
    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await expect(page).toHaveURL(/cart/);
    await expect(page.getByText('Tu Carrito de Compras')).toBeVisible();
    await expect(cartPage.getCartTable()).toBeVisible();

    await expectProductInCart({ ...product1, quantity: 1 });
    await expectProductInCart({ ...product2, quantity: 1 });

    await expect(cartPage.getCartTotal())
        .toHaveText(`$${calculateTotal(
            { ...product1, quantity: 1 },
            { ...product2, quantity: 1 }
        ).toFixed(3)}`);
})

test('Should not add out-of-stock products to the cart', async ({ page }) => {
    await expect(
        cartPage.getAddToCartButton(outStockProduct1.name)
    ).toBeDisabled();

    await cartPage.openCart();
    await expect(page).toHaveURL(/cart/);
    await expect(page.getByText('Tu Carrito de Compras')).toBeVisible();
    await expect(cartPage.getAllCartRows()).toHaveCount(0);
})

test('Should allow modifying the quantity of a product in the cart', async () => {
    const quantityToAdd = 2

    await openCartWithProducts(product1.name);
    await cartPage.openCart();

    for (let i = 0; i < quantityToAdd; i++) {
        await cartPage.increaseProductQuantity(product1.name);
    }
    await expectProductInCart({ ...product1, quantity: 1 + quantityToAdd });

    await expect(cartPage.getCartTotal())
        .toHaveText(`$${calculateTotal(
            { ...product1, quantity: 1 + quantityToAdd }
        ).toFixed(3)}`);
})

test('Should allow increasing the quantity of a product in the cart up to the available stock limit', async ({ page }) => {
    const quantityToAdd = product1.quantity

    await openCartWithProducts(product1.name);
    await cartPage.openCart();

    for (let i = 0; i < quantityToAdd - 1; i++) {
        await cartPage.increaseProductQuantity(product1.name);
    }

    await cartPage.increaseProductQuantity(product1.name);
    await expect(page.getByText('No puedes agregar más unidades. El stock total es de 5 u.')).toBeVisible();
})

test('Should allow emptying the cart', async ({ page }) => {
    await openCartWithProducts(product1.name);
    await cartPage.openCart();

    await expectProductInCart({ ...product1, quantity: 1 });
    await cartPage.deleteProduct(product1.name);
    await expect(page.getByText('Producto eliminado del carrito.')).toBeVisible();
    await expect(page.getByText('El carrito está vacío.')).toBeVisible();
})

test('Should apply a valid discount coupon', async ({ page }) => {
    const subtotal = calculateTotal(
        { ...product1, quantity: 1 },
        { ...product2, quantity: 1 }
    )
    const discount = subtotal * 0.10;
    const total = subtotal - discount;

    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await cartPage.setCouponCode('DESCUENTO10');
    await cartPage.applyCoupon();
    await expect(page.getByText('¡Cupón DESCUENTO10 aplicado! Se descontará el 10%.')).toBeVisible();

    await expect(cartPage.getCartSubTotal())
        .toHaveText(`$${subtotal.toFixed(3)}`);

    await expect(cartPage.getCartDiscount())
        .toHaveText(`-$${discount.toFixed(3)}`);

    await expect(cartPage.getCartTotal())
        .toHaveText(`$${total.toFixed(3)}`);
})

test('Should not allow applying the same valid discount coupon more than once to the same cart', async ({ page }) => {
    const subtotal = calculateTotal(
        { ...product1, quantity: 1 },
        { ...product2, quantity: 1 }
    )
    const discount = subtotal * 0.10;
    const total = subtotal - discount;

    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await cartPage.setCouponCode('DESCUENTO10');
    await cartPage.applyCoupon();

    await expect(page.getByText('¡Cupón DESCUENTO10 aplicado! Se descontará el 10%.')).toBeVisible();

    await expect(cartPage.getCartSubTotal())
        .toHaveText(`$${subtotal.toFixed(3)}`);
    await expect(cartPage.getCartDiscount())
        .toHaveText(`-$${discount.toFixed(3)}`);
    await expect(cartPage.getCartTotal())
        .toHaveText(`$${total.toFixed(3)}`);

    await cartPage.setCouponCode('DESCUENTO10');
    await cartPage.applyCoupon();
    await expect(page.getByText('El cupón DESCUENTO10 ya se encuentra aplicado en este carrito.')).toBeVisible();

    await expect(cartPage.getCartSubTotal())
        .toHaveText(`$${subtotal.toFixed(3)}`);
    await expect(cartPage.getCartDiscount())
        .toHaveText(`-$${discount.toFixed(3)}`);
    await expect(cartPage.getCartTotal())
        .toHaveText(`$${total.toFixed(3)}`);
})

test('Should not allow applying an invalid discount coupon', async ({ page }) => {
    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await cartPage.setCouponCode('CUPONFALSO');
    await cartPage.applyCoupon();
    await expect(page.getByText('El cupón ingresado no existe o no es válido.')).toBeVisible();
    await expect(cartPage.getCartTotal()).toHaveText(`$${calculateTotal(
        { ...product1, quantity: 1 },
        { ...product2, quantity: 1 }
    ).toFixed(3)}`);
})

test('Should not allow applying an expired discount coupon', async ({ page }) => {
    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await cartPage.setCouponCode('VENCIDO2025 ');
    await cartPage.applyCoupon();
    await expect(page.getByText('El cupón ingresado ya ha vencido.')).toBeVisible();
    await expect(cartPage.getCartTotal()).toHaveText(`$${calculateTotal(
        { ...product1, quantity: 1 },
        { ...product2, quantity: 1 }
    ).toFixed(3)}`);
})

test('Should not allow applying an empty discount coupon', async ({ page }) => {
    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await cartPage.setCouponCode('');
    await cartPage.applyCoupon();
    await expect(page.getByText('Por favor, ingresá un código de cupón.')).toBeVisible();
    await expect(cartPage.getCartTotal()).toHaveText(`$${calculateTotal(
        { ...product1, quantity: 1 },
        { ...product2, quantity: 1 }
    ).toFixed(3)}`);
})

test('Should allow decreasing the quantity of a product in the cart', async () => {
    const quantityChanges = 2
    await openCartWithProducts(product1.name);
    await cartPage.openCart();

    for (let i = 0; i < quantityChanges; i++) {
        await cartPage.increaseProductQuantity(product1.name);
    }

    await expectProductInCart({ ...product1, quantity: quantityChanges + 1 });
    await expect(cartPage.getCartTotal()).toHaveText(`$${calculateTotal({ ...product1, quantity: quantityChanges + 1 }).toFixed(3)}`);

    for (let i = 0; i < quantityChanges; i++) {
        await cartPage.decreaseProductQuantity(product1.name);
    }

    await expectProductInCart({ ...product1, quantity: quantityChanges - 1 });
    await expect(cartPage.getCartTotal()).toHaveText(`$${calculateTotal({ ...product1, quantity: quantityChanges - 1 }).toFixed(3)}`);
})

test('Should remove a product from the cart when its quantity is decreased from one to zero', async ({ page }) => {
    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await expectProductInCart({ ...product1, quantity: 1 });
    await expectProductInCart({ ...product2, quantity: 1 });

    await cartPage.decreaseProductQuantity(product1.name);
    await expect(page.getByText('Producto eliminado del carrito.')).toBeVisible();
    await expect(cartPage.getCartRow(product1.name)).toHaveCount(0);
})

test('Should allow removing a product from the cart without emptying the cart', async ({ page }) => {
    await openCartWithProducts(product1.name, product2.name);
    await cartPage.openCart();

    await expectProductInCart({ ...product1, quantity: 1 });
    await expectProductInCart({ ...product2, quantity: 1 });

    await expect(cartPage.getCartRow(product1.name)).toHaveCount(1);
    await expect(cartPage.getCartRow(product2.name)).toHaveCount(1);

    await cartPage.deleteProduct(product1.name);
    await expect(page.getByText('Producto eliminado del carrito.')).toBeVisible();
    await expect(cartPage.getCartRow(product1.name)).toHaveCount(0);
    await expect(cartPage.getCartRow(product2.name)).toHaveCount(1);
})

test('Should allow accessing the cart when it is empty', async ({ page }) => {
    await cartPage.openCart();
    await expect(page.getByText('Tu Carrito de Compras')).toBeVisible();
    await expect(page.getByText('El carrito está vacío.')).toBeVisible();
})

test('Should persist the cart state after refreshing the page', async ({ page }) => {
    await openCartWithProducts(product1.name);
    await cartPage.openCart();
    await expect(cartPage.getAllCartRows()).toHaveCount(1);
    await expectProductInCart({ ...product1, quantity: 1 });
    await page.reload();
    await expect(cartPage.getAllCartRows()).toHaveCount(1);
    await expectProductInCart({ ...product1, quantity: 1 });
})

test('Should not create duplicate cart items when adding the same product multiple times', async () => {
    await openCartWithProducts(product1.name, product1.name);
    await cartPage.openCart();
    await expect(cartPage.getAllCartRows()).toHaveCount(1);
    await expectProductInCart({ ...product1, quantity: 2 });
})

