import { Page, Locator, expect } from '@playwright/test';
import { BaseAuthenticatedPage } from './base-authenticated-page';
import { InventoryItemComponent } from './inventory-item-component';
import { ItemData, SortOrder } from '../types/types';

export class InventoryPage extends BaseAuthenticatedPage {
    readonly inventoryItems: Locator;
    readonly sortSelect: Locator;

    constructor(page: Page) {
        super(page);
        this.inventoryItems = this.page.getByTestId('inventory-item');
        this.sortSelect = this.page.getByTestId('product-sort-container');
    }

    async expectItemCountAtLeast(minItemCount: number) {
        await expect.poll(() => this.inventoryItems.count()).toBeGreaterThanOrEqual(minItemCount);
    }

    getItem(index: number): InventoryItemComponent {
        return new InventoryItemComponent(this.inventoryItems.nth(index));
    }

    getItemByName(name: string): InventoryItemComponent {
        const item = this.inventoryItems.filter({
            has: this.page
                .getByTestId('inventory-item-name')
                .and(this.page.getByText(name, { exact: true })),
        });
        return new InventoryItemComponent(item);
    }

    getFirstItems(count: number): InventoryItemComponent[] {
        return Array.from({ length: count }, (_, i) => this.getItem(i));
    }

    async getAllItems(): Promise<InventoryItemComponent[]> {
        const items = await this.inventoryItems.all();
        return items.map((item) => new InventoryItemComponent(item));
    }

    async getAllItemsData(): Promise<ItemData[]> {
        const inventoryItems = await this.getAllItems();
        return Promise.all(inventoryItems.map((item) => item.getItemData()));
    }

    async sortItems(sortOrder: SortOrder) {
        await this.sortSelect.selectOption(sortOrder);
    }

    async expectOnPage() {
        await this.expectTitle('Products');
    }
}
