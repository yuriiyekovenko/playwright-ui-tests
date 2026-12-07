import { Page, Locator, expect } from '@playwright/test';
import { BaseAuthenticatedPage } from './base-authenticated-page';
import { CartListComponent } from './cart-list-component';
import type { TotalAmounts } from '../types/types';

export class CheckoutOverviewPage extends BaseAuthenticatedPage {
    readonly finishButton: Locator;
    readonly cancelButton: Locator;
    readonly subtotalLabel: Locator;
    readonly taxLabel: Locator;
    readonly totalLabel: Locator;
    readonly list: CartListComponent;

    constructor(page: Page) {
        super(page);
        this.finishButton = this.page.getByRole('button', { name: 'Finish' });
        this.cancelButton = this.page.getByRole('button', { name: 'Cancel' });
        this.subtotalLabel = this.page.getByTestId('subtotal-label');
        this.taxLabel = this.page.getByTestId('tax-label');
        this.totalLabel = this.page.getByTestId('total-label');
        this.list = new CartListComponent(this.page.getByTestId('cart-list'));
    }

    async completeCheckout() {
        await this.finishButton.click();
    }

    async cancelCheckout() {
        await this.cancelButton.click();
    }

    async expectSubtotal(subtotalAmount: number) {
        await expect(this.subtotalLabel).toHaveText(`Item total: $${subtotalAmount.toFixed(2)}`);
    }

    async expectTax(tax: number) {
        await expect(this.taxLabel).toHaveText(`Tax: $${tax.toFixed(2)}`);
    }

    async expectTotal(totalAmount: number) {
        await expect(this.totalLabel).toHaveText(`Total: $${totalAmount.toFixed(2)}`);
    }

    async expectTotalAmounts(expectedAmounts: TotalAmounts) {
        await this.expectSubtotal(expectedAmounts.subtotal);
        await this.expectTax(expectedAmounts.tax);
        await this.expectTotal(expectedAmounts.total);
    }

    async expectOnPage() {
        await this.expectTitle('Checkout: Overview');
    }
}
