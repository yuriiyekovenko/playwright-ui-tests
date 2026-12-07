import { Page, Locator, expect } from '@playwright/test';
import { BaseAuthenticatedPage } from './base-authenticated-page';
import { ItemDetailsComponent } from './item-details-component';

export class ItemDetailsPage extends BaseAuthenticatedPage {
    readonly backToProductsButton: Locator;
    readonly item: ItemDetailsComponent;

    constructor(page: Page) {
        super(page);
        this.backToProductsButton = this.page.getByRole('button', { name: 'Back to products' });
        this.item = new ItemDetailsComponent(this.page.getByTestId('inventory-item'));
    }

    async expectOnPage() {
        await expect(this.page).toHaveURL(/inventory-item\.html\?id=\d+$/);
        await expect(this.backToProductsButton).toBeVisible();
    }

    async backToProducts() {
        await this.backToProductsButton.click();
    }
}
