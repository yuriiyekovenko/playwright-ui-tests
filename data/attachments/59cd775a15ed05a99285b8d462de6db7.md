# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: checkout.spec.ts >> Overview shows correct subtotal, tax and total for multiple items
- Location: tests/checkout.spec.ts:118:6

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('subtotal-label')
Expected: "Item total: $105.96"
Received: "Item total: $105.96000000000001"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for getByTestId('subtotal-label')
    14 × locator resolved to <div data-test="subtotal-label" class="summary_subtotal_label">Item total: $105.96000000000001</div>
       - unexpected value "Item total: $105.96000000000001"

```

```yaml
- text: "Item total: $105.96000000000001"
```

# Test source

```ts
  1  | import { Page, Locator, expect } from '@playwright/test';
  2  | import { BaseAuthenticatedPage } from './base-authenticated-page';
  3  | import { CartListComponent } from './cart-list-component';
  4  | import type { TotalAmounts } from '../types/types';
  5  | 
  6  | export class CheckoutOverviewPage extends BaseAuthenticatedPage {
  7  |     readonly finishButton: Locator;
  8  |     readonly cancelButton: Locator;
  9  |     readonly subtotalLabel: Locator;
  10 |     readonly taxLabel: Locator;
  11 |     readonly totalLabel: Locator;
  12 |     readonly list: CartListComponent;
  13 | 
  14 |     constructor(page: Page) {
  15 |         super(page);
  16 |         this.finishButton = this.page.getByRole('button', { name: 'Finish' });
  17 |         this.cancelButton = this.page.getByRole('button', { name: 'Cancel' });
  18 |         this.subtotalLabel = this.page.getByTestId('subtotal-label');
  19 |         this.taxLabel = this.page.getByTestId('tax-label');
  20 |         this.totalLabel = this.page.getByTestId('total-label');
  21 |         this.list = new CartListComponent(this.page.getByTestId('cart-list'));
  22 |     }
  23 | 
  24 |     async completeCheckout() {
  25 |         await this.finishButton.click();
  26 |     }
  27 | 
  28 |     async cancelCheckout() {
  29 |         await this.cancelButton.click();
  30 |     }
  31 | 
  32 |     async expectSubtotal(subtotalAmount: number) {
> 33 |         await expect(this.subtotalLabel).toHaveText(`Item total: $${subtotalAmount.toFixed(2)}`);
     |                                          ^ Error: expect(locator).toHaveText(expected) failed
  34 |     }
  35 | 
  36 |     async expectTax(tax: number) {
  37 |         await expect(this.taxLabel).toHaveText(`Tax: $${tax.toFixed(2)}`);
  38 |     }
  39 | 
  40 |     async expectTotal(totalAmount: number) {
  41 |         await expect(this.totalLabel).toHaveText(`Total: $${totalAmount.toFixed(2)}`);
  42 |     }
  43 | 
  44 |     async expectTotalAmounts(expectedAmounts: TotalAmounts) {
  45 |         await this.expectSubtotal(expectedAmounts.subtotal);
  46 |         await this.expectTax(expectedAmounts.tax);
  47 |         await this.expectTotal(expectedAmounts.total);
  48 |     }
  49 | 
  50 |     async expectOnPage() {
  51 |         await this.expectTitle('Checkout: Overview');
  52 |     }
  53 | }
  54 | 
```