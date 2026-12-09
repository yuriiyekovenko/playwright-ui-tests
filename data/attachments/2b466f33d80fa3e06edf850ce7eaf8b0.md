# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cart.spec.ts >> Removing the last item disables checkout button
- Location: tests/cart.spec.ts:53:6

# Error details

```
Error: expect(locator).toBeDisabled() failed

Locator:  getByRole('button', { name: 'Checkout' })
Expected: disabled
Received: enabled
Timeout:  5000ms

Call log:
  - Expect "toBeDisabled" with timeout 5000ms
  - waiting for getByRole('button', { name: 'Checkout' })
    14 × locator resolved to <button id="checkout" name="checkout" data-test="checkout" class="btn btn_action btn_medium checkout_button ">Checkout</button>
       - unexpected value "enabled"

```

```yaml
- button "Checkout"
```

# Test source

```ts
  1  | import { test, expect } from '../fixtures/fixtures';
  2  | import { env } from '../config/env';
  3  | import { CartItemData } from '../types/types';
  4  | 
  5  | test.beforeEach('Login as standard user', async ({ pages }) => {
  6  |     await pages.login.open();
  7  |     await pages.login.login(env.username, env.password);
  8  | });
  9  | 
  10 | test('Selected items are visible in cart', async ({ pages, page }) => {
  11 |     const item1 = pages.inventory.getItem(0);
  12 |     const item2 = pages.inventory.getItem(1);
  13 |     await item1.addToCart();
  14 |     await item2.addToCart();
  15 |     const expectedCartItemsData: CartItemData[] = [
  16 |         await item1.getCartItemData(),
  17 |         await item2.getCartItemData(),
  18 |     ];
  19 | 
  20 |     await pages.inventory.gotoCart();
  21 |     await pages.cart.expectOnPage();
  22 |     await pages.cart.list.expectToMatch(expectedCartItemsData);
  23 |     // ensure the cart content is still fine after page reload
  24 |     await page.reload();
  25 |     await pages.cart.list.expectToMatch(expectedCartItemsData);
  26 | });
  27 | 
  28 | test('Continue shopping from cart', async ({ pages }) => {
  29 |     await pages.inventory.getItem(0).addToCart();
  30 |     await pages.inventory.gotoCart();
  31 |     await pages.cart.expectOnPage();
  32 |     await pages.cart.expectCartCount(1);
  33 |     await pages.cart.continueShopping();
  34 |     await pages.inventory.expectOnPage();
  35 |     await pages.inventory.expectCartCount(1);
  36 | });
  37 | 
  38 | test.fail(
  39 |     'Checkout button is disabled if cart is empty',
  40 |     {
  41 |         annotation: {
  42 |             type: 'issue',
  43 |             description: 'BUG-1001: Checkout is enabled when cart is empty',
  44 |         },
  45 |     },
  46 |     async ({ pages }) => {
  47 |         await pages.inventory.gotoCart();
  48 |         await pages.cart.expectOnPage();
  49 |         await expect(pages.cart.checkoutButton).toBeDisabled();
  50 |     },
  51 | );
  52 | 
  53 | test.fail(
  54 |     'Removing the last item disables checkout button',
  55 |     {
  56 |         annotation: {
  57 |             type: 'issue',
  58 |             description: 'BUG-1001: Checkout is enabled when cart is empty',
  59 |         },
  60 |     },
  61 |     async ({ pages }) => {
  62 |         await pages.inventory.getItem(0).addToCart();
  63 |         await pages.inventory.gotoCart();
  64 |         await expect(pages.cart.checkoutButton).toBeEnabled();
  65 |         await pages.cart.list.get(0).remove();
  66 |         await pages.cart.list.expectToBeEmpty();
> 67 |         await expect(pages.cart.checkoutButton).toBeDisabled();
     |                                                 ^ Error: expect(locator).toBeDisabled() failed
  68 |     },
  69 | );
  70 | 
  71 | test('Removing the last item clears the cart badge', async ({ pages }) => {
  72 |     await pages.inventory.getItem(0).addToCart();
  73 |     await pages.inventory.gotoCart();
  74 |     await pages.cart.expectCartCount(1);
  75 |     await pages.cart.list.get(0).remove();
  76 |     await pages.cart.expectCartToBeEmpty();
  77 | });
  78 | 
```