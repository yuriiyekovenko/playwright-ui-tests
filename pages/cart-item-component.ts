import { Locator, expect } from '@playwright/test';
import { CartItemData } from '../types/types';

export class CartItemComponent {
    readonly root: Locator;
    readonly name: Locator;
    readonly price: Locator;
    readonly description: Locator;
    readonly quantity: Locator;
    readonly removeButton: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.name = this.root.getByTestId('inventory-item-name');
        this.price = this.root.getByTestId('inventory-item-price');
        this.description = this.root.getByTestId('inventory-item-desc');
        this.quantity = this.root.getByTestId('item-quantity');
        this.removeButton = this.root.getByRole('button', { name: 'Remove' });
    }

    async expectToMatch({ itemData, quantity }: CartItemData) {
        await expect(this.name).toHaveText(itemData.name);
        await expect(this.description).toHaveText(itemData.description);
        await expect(this.price).toHaveText(itemData.priceText);
        await expect(this.quantity).toHaveText(String(quantity));
    }

    async remove() {
        await this.removeButton.click();
    }
}
