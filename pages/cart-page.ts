import { Page, Locator } from '@playwright/test';
import { BaseAuthenticatedPage } from './base-authenticated-page';
import { CartListComponent } from './cart-list-component';

export class CartPage extends BaseAuthenticatedPage {
    readonly checkoutButton: Locator;
    readonly continueShoppingButton: Locator;
    readonly list: CartListComponent;

    constructor(page: Page) {
        super(page);
        this.checkoutButton = this.page.getByRole('button', { name: 'Checkout' });
        this.continueShoppingButton = this.page.getByRole('button', { name: 'Continue Shopping' });
        this.list = new CartListComponent(this.page.getByTestId('cart-list'));
    }

    async checkout() {
        await this.checkoutButton.click();
    }

    async continueShopping() {
        await this.continueShoppingButton.click();
    }

    async expectOnPage() {
        await this.expectTitle('Your Cart');
    }
}
