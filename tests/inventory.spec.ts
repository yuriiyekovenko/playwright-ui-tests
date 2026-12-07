import { test, expect } from '../fixtures/fixtures';
import { env } from '../config/env';
import type { ItemData, SortOrder } from '../types/types';

const sortOrders: SortOrder[] = ['az', 'za', 'hilo', 'lohi'];
const oppositeSortOrder: Record<SortOrder, SortOrder> = {
    az: 'za',
    za: 'az',
    hilo: 'lohi',
    lohi: 'hilo',
};

function getItemsInExpectedOrder(actualItems: ItemData[], sortOrder: SortOrder): ItemData[] {
    switch (sortOrder) {
        case 'az':
            return actualItems.toSorted((a, b) => a.name.localeCompare(b.name));
        case 'za':
            return actualItems.toSorted((a, b) => b.name.localeCompare(a.name));
        case 'lohi':
            return actualItems.toSorted((a, b) => a.price - b.price);
        case 'hilo':
            return actualItems.toSorted((a, b) => b.price - a.price);
    }
}

test.beforeEach('Login as standard user', async ({ pages }) => {
    await pages.login.open();
    await pages.login.login(env.username, env.password);
});

test('Every inventory item has name, description and price', async ({ pages }) => {
    await pages.inventory.expectOnPage();
    await pages.inventory.expectItemCountAtLeast(1);
    for (const item of await pages.inventory.getAllItems()) {
        await expect(item.name).toHaveText(/\S/);
        await expect(item.description).toHaveText(/\S/);
        await expect(item.price).toHaveText(/^\$\d+\.\d{2}$/);
    }
});

test('Add multiple products to cart', async ({ pages }) => {
    await pages.inventory.expectCartToBeEmpty();

    const firstItem = pages.inventory.getItem(0);
    await firstItem.addToCart();
    await expect(firstItem.removeButton).toBeVisible();
    await pages.inventory.expectCartCount(1);

    const secondItem = pages.inventory.getItem(1);
    await secondItem.addToCart();
    await expect(secondItem.removeButton).toBeVisible();
    await pages.inventory.expectCartCount(2);
});

test('Removing one item keeps remaining cart count', async ({ pages }) => {
    const firstItem = pages.inventory.getItem(0);
    const secondItem = pages.inventory.getItem(1);
    await firstItem.addToCart();
    await secondItem.addToCart();
    await pages.inventory.expectCartCount(2);

    await firstItem.removeFromCart();
    await expect(firstItem.addButton).toBeVisible();
    await pages.inventory.expectCartCount(1);
    await secondItem.removeFromCart();
    await expect(secondItem.addButton).toBeVisible();
    await pages.inventory.expectCartToBeEmpty();
});

test('Inventory details page provides item name, description and price', async ({ pages }) => {
    const inventoryItem = pages.inventory.getItem(0);
    const itemData = await inventoryItem.getItemData();
    await inventoryItem.openItemDetails();
    await pages.itemDetails.expectOnPage();

    await expect(pages.itemDetails.item.name).toHaveText(itemData.name);
    await expect(pages.itemDetails.item.description).toHaveText(itemData.description);
    await expect(pages.itemDetails.item.price).toHaveText(itemData.priceText);
});

test('Item can be added and removed from the cart via item details page', async ({ pages }) => {
    await pages.inventory.expectCartToBeEmpty();
    const inventoryItem = pages.inventory.getItem(0);
    await inventoryItem.openItemDetails();
    await pages.itemDetails.expectOnPage();

    await pages.itemDetails.item.addToCart();
    await pages.itemDetails.expectCartCount(1);
    await expect(pages.itemDetails.item.removeButton).toBeVisible();
    await pages.itemDetails.backToProducts();
    await pages.inventory.expectOnPage();
    await pages.inventory.expectCartCount(1);
    await expect(inventoryItem.removeButton).toBeVisible();

    await inventoryItem.openItemDetails();
    await pages.itemDetails.item.removeFromCart();
    await pages.itemDetails.expectCartToBeEmpty();
    await expect(pages.itemDetails.item.addButton).toBeVisible();
    await pages.itemDetails.backToProducts();
    await pages.inventory.expectCartToBeEmpty();
    await expect(inventoryItem.addButton).toBeVisible();
});

for (const sortOrder of sortOrders) {
    test(`Inventory items are sorted correctly by ${sortOrder}`, async ({ pages }) => {
        await pages.inventory.expectItemCountAtLeast(2);
        await pages.inventory.sortItems(oppositeSortOrder[sortOrder]);
        const expectedItemsData = getItemsInExpectedOrder(
            await pages.inventory.getAllItemsData(),
            sortOrder,
        );

        await pages.inventory.sortItems(sortOrder);
        await expect.poll(() => pages.inventory.getAllItemsData()).toEqual(expectedItemsData);
    });
}
