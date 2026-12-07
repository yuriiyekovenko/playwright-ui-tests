import { Locator } from '@playwright/test';
import type { CartItemData, ItemData } from '../types/types';
import { parsePrice } from '../utils/price';

export class ItemDetailsComponent {
    readonly root: Locator;
    readonly name: Locator;
    readonly price: Locator;
    readonly description: Locator;
    readonly addButton: Locator;
    readonly removeButton: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.name = this.root.getByTestId('inventory-item-name');
        this.price = this.root.getByTestId('inventory-item-price');
        this.description = this.root.getByTestId('inventory-item-desc');
        this.addButton = this.root.getByRole('button', { name: 'Add to cart' });
        this.removeButton = this.root.getByRole('button', { name: 'Remove' });
    }

    async addToCart() {
        await this.addButton.click();
    }

    async removeFromCart() {
        await this.removeButton.click();
    }

    async getItemData(): Promise<ItemData> {
        const priceText = await this.price.innerText();
        return {
            name: await this.name.innerText(),
            priceText: priceText,
            price: parsePrice(priceText),
            description: await this.description.innerText(),
        };
    }

    async getCartItemData(quantity: number = 1): Promise<CartItemData> {
        return { itemData: await this.getItemData(), quantity };
    }
}
