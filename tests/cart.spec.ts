import { test, expect } from '../fixtures/fixtures';
import { env } from '../config/env';
import { CartItemData } from '../types/types';

test.beforeEach('Login as standard user', async ({ pages }) => {
    await pages.login.open();
    await pages.login.login(env.username, env.password);
});

test('Selected items are visible in cart', async ({ pages, page }) => {
    const item1 = pages.inventory.getItem(0);
    const item2 = pages.inventory.getItem(1);
    await item1.addToCart();
    await item2.addToCart();
    const expectedCartItemsData: CartItemData[] = [
        await item1.getCartItemData(),
        await item2.getCartItemData(),
    ];

    await pages.inventory.gotoCart();
    await pages.cart.expectOnPage();
    await pages.cart.list.expectToMatch(expectedCartItemsData);
    // ensure the cart content is still fine after page reload
    await page.reload();
    await pages.cart.list.expectToMatch(expectedCartItemsData);
});

test('Continue shopping from cart', async ({ pages }) => {
    await pages.inventory.getItem(0).addToCart();
    await pages.inventory.gotoCart();
    await pages.cart.expectOnPage();
    await pages.cart.expectCartCount(1);
    await pages.cart.continueShopping();
    await pages.inventory.expectOnPage();
    await pages.inventory.expectCartCount(1);
});

test.fail(
    'Checkout button is disabled if cart is empty',
    {
        annotation: {
            type: 'issue',
            description: 'BUG-1001: Checkout is enabled when cart is empty',
        },
    },
    async ({ pages }) => {
        await pages.inventory.gotoCart();
        await pages.cart.expectOnPage();
        await expect(pages.cart.checkoutButton).toBeDisabled();
    },
);

test.fail(
    'Removing the last item disables checkout button',
    {
        annotation: {
            type: 'issue',
            description: 'BUG-1001: Checkout is enabled when cart is empty',
        },
    },
    async ({ pages }) => {
        await pages.inventory.getItem(0).addToCart();
        await pages.inventory.gotoCart();
        await expect(pages.cart.checkoutButton).toBeEnabled();
        await pages.cart.list.get(0).remove();
        await pages.cart.list.expectToBeEmpty();
        await expect(pages.cart.checkoutButton).toBeDisabled();
    },
);

test('Removing the last item clears the cart badge', async ({ pages }) => {
    await pages.inventory.getItem(0).addToCart();
    await pages.inventory.gotoCart();
    await pages.cart.expectCartCount(1);
    await pages.cart.list.get(0).remove();
    await pages.cart.expectCartToBeEmpty();
});
