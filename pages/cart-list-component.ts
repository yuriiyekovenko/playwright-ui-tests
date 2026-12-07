import { Locator, expect } from '@playwright/test';
import { CartItemComponent } from './cart-item-component';
import { CartItemData } from '../types/types';

export class CartListComponent {
    readonly root: Locator;
    readonly items: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.items = this.root.getByTestId('inventory-item');
    }

    get(index: number): CartItemComponent {
        return new CartItemComponent(this.items.nth(index));
    }

    getByName(name: string): CartItemComponent {
        const item = this.items.filter({
            has: this.root
                .getByTestId('inventory-item-name')
                .and(this.root.getByText(name, { exact: true })),
        });
        return new CartItemComponent(item);
    }

    async expectToMatch(cartItemsData: CartItemData[]) {
        await expect(this.items).toHaveCount(cartItemsData.length);
        for (const [i, expectedItemData] of cartItemsData.entries()) {
            const actualItem = this.get(i);
            await actualItem.expectToMatch(expectedItemData);
        }
    }

    async expectToBeEmpty() {
        await expect(this.items).toHaveCount(0);
    }
}
