import { faker } from '@faker-js/faker';
import { test, expect } from '../fixtures/fixtures';
import { env } from '../config/env';
import { extractPdfText } from '../utils/utils';
import { calculateTotalAmounts } from '../utils/price';
import type { CartItemData, CustomerInfo } from '../types/types';
import { PageManager } from '../pages/page-manager';
import { InventoryItemComponent } from '../pages/inventory-item-component';

function createCustomerInfo(overrides?: Partial<CustomerInfo>): CustomerInfo {
    const customerInfo = {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        zipCode: faker.location.zipCode(),
    };
    return { ...customerInfo, ...overrides };
}

async function prepareOrder(
    pages: PageManager,
    items: InventoryItemComponent[],
    customerInfo: CustomerInfo = createCustomerInfo(),
) {
    for (const item of items) {
        await item.addToCart();
    }
    await pages.inventory.gotoCart();
    await pages.cart.checkout();
    await pages.checkoutCustomerInfo.provideCustomerInfo(customerInfo);
    await pages.checkoutOverview.expectOnPage();
}

async function placeOrder(
    pages: PageManager,
    items: InventoryItemComponent[],
    customerInfo: CustomerInfo = createCustomerInfo(),
) {
    await prepareOrder(pages, items, customerInfo);
    await pages.checkoutOverview.completeCheckout();
    await pages.checkoutComplete.expectOnPage();
}

test.beforeEach('Login as standard user', async ({ pages }) => {
    await pages.login.open();
    await pages.login.login(env.username, env.password);
});

test('Buy single item', { tag: '@smoke' }, async ({ pages }) => {
    const item = pages.inventory.getItem(0);
    const cartItemData = await item.getCartItemData();
    await item.addToCart();
    await pages.inventory.gotoCart();
    await pages.cart.expectOnPage();

    await pages.cart.checkout();
    await pages.checkoutCustomerInfo.expectOnPage();
    await pages.checkoutCustomerInfo.provideCustomerInfo(createCustomerInfo());

    await pages.checkoutOverview.expectOnPage();
    await pages.checkoutOverview.list.expectToMatch([cartItemData]);
    await pages.checkoutOverview.expectSubtotal(cartItemData.itemData.price);
    await pages.checkoutOverview.completeCheckout();

    await pages.checkoutComplete.expectOnPage();
    await pages.checkoutComplete.expectHeading('Thank you for your order!');
});

test('Cart is empty after checkout is complete', async ({ pages }) => {
    await prepareOrder(pages, [pages.inventory.getItem(0)]);
    await pages.checkoutOverview.expectCartCount(1);
    await pages.checkoutOverview.completeCheckout();
    await pages.checkoutComplete.expectOnPage();
    await pages.checkoutComplete.expectCartToBeEmpty();
});

test('The buyer can return to Home page after checkout is complete', async ({ pages }) => {
    await placeOrder(pages, [pages.inventory.getItem(0)]);
    await pages.checkoutComplete.backHome();
    await pages.inventory.expectOnPage();
});

test('Cancel checkout from Customer Details step returns to Cart', async ({ pages }) => {
    await pages.inventory.getItem(1).addToCart();
    await pages.inventory.gotoCart();
    await pages.cart.checkout();
    await pages.checkoutCustomerInfo.expectOnPage();
    await pages.checkoutCustomerInfo.cancelCheckout();
    await pages.cart.expectOnPage();
    await pages.cart.expectCartCount(1);
});

test('Cancel checkout from Checkout Overview step returns to Inventory', async ({ pages }) => {
    await prepareOrder(pages, [pages.inventory.getItem(1)]);
    await pages.checkoutOverview.cancelCheckout();
    await pages.inventory.expectOnPage();
    await pages.inventory.expectCartCount(1);
});

const requiredFields: { field: keyof CustomerInfo; label: string }[] = [
    { field: 'firstName', label: 'First Name' },
    { field: 'lastName', label: 'Last Name' },
    { field: 'zipCode', label: 'Postal Code' },
];

for (const { field, label } of requiredFields) {
    test(`Checkout requires customer's ${label}`, async ({ pages }) => {
        await pages.inventory.getItem(1).addToCart();
        await pages.inventory.gotoCart();
        await pages.cart.checkout();
        await pages.checkoutCustomerInfo.expectOnPage();
        const incompleteInfo = createCustomerInfo({ [field]: '' });
        await pages.checkoutCustomerInfo.provideCustomerInfo(incompleteInfo);
        await pages.checkoutCustomerInfo.expectError(`${label} is required`);
        await pages.checkoutCustomerInfo.expectOnPage();
    });
}

test.fail(
    'Overview shows correct subtotal, tax and total for multiple items',
    {
        annotation: {
            type: 'issue',
            description: 'BUG-1002: Subtotal format is not limited to 2 digits after comma',
        },
    },
    async ({ pages }) => {
        const itemsCount = 4;
        const items = pages.inventory.getFirstItems(itemsCount);
        const cartItemsData: CartItemData[] = await Promise.all(
            items.map((item) => item.getCartItemData()),
        );

        await prepareOrder(pages, items);
        await pages.checkoutOverview.list.expectToMatch(cartItemsData);
        await pages.checkoutOverview.expectTotalAmounts(calculateTotalAmounts(cartItemsData));
    },
);

test('Total amount is recalculated after order changes in the middle of checkout', async ({
    pages,
}) => {
    const itemsCount = 3;
    const items = pages.inventory.getFirstItems(itemsCount);
    const customerInfo = createCustomerInfo();

    await items[0].addToCart();
    await items[1].addToCart();

    const expectedCartItems = [await items[0].getCartItemData(), await items[1].getCartItemData()];

    await pages.inventory.gotoCart();
    await pages.cart.checkout();
    await pages.checkoutCustomerInfo.provideCustomerInfo(customerInfo);
    await pages.checkoutOverview.expectOnPage();
    await pages.checkoutOverview.list.expectToMatch(expectedCartItems);
    await pages.checkoutOverview.expectTotalAmounts(calculateTotalAmounts(expectedCartItems));

    await pages.checkoutOverview.cancelCheckout();
    await pages.inventory.expectOnPage();

    await items[2].addToCart();
    expectedCartItems.push(await items[2].getCartItemData());
    await pages.inventory.gotoCart();
    await pages.cart.expectOnPage();
    await pages.cart.list.get(0).remove();
    expectedCartItems.shift();
    await pages.cart.checkout();

    await pages.checkoutCustomerInfo.provideCustomerInfo(customerInfo);
    await pages.checkoutOverview.expectOnPage();
    await pages.checkoutOverview.list.expectToMatch(expectedCartItems);
    await pages.checkoutOverview.expectTotalAmounts(calculateTotalAmounts(expectedCartItems));
});

test('Buy items and validate generated PDF order content', async ({ pages, page }, testInfo) => {
    const itemsCount = 3;
    const items = pages.inventory.getFirstItems(itemsCount);
    const cartItemsData = await Promise.all(items.map((item) => item.getCartItemData()));
    const customerInfo = createCustomerInfo();
    await placeOrder(pages, items, customerInfo);

    const [download] = await Promise.all([
        page.waitForEvent('download'),
        pages.checkoutComplete.generatePdfOrder(),
    ]);
    const pdfPath = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(pdfPath);
    await testInfo.attach('order.pdf', { path: pdfPath });

    const pdfText = await extractPdfText(pdfPath);
    const todayDate = new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date());

    expect(pdfText).toContain('Order Receipt');
    expect(pdfText).toContain(todayDate);
    expect(pdfText).toContain(`${customerInfo.firstName} ${customerInfo.lastName}`);
    expect(pdfText).toContain(customerInfo.zipCode);

    for (const { itemData } of cartItemsData) {
        expect(pdfText).toContain(`${itemData.name} ${itemData.priceText}`);
    }

    const totalAmounts = calculateTotalAmounts(cartItemsData);
    expect(pdfText).toContain(`Item total $${totalAmounts.subtotal.toFixed(2)}`);
    expect(pdfText).toContain(`Tax $${totalAmounts.tax.toFixed(2)}`);
    expect(pdfText).toContain(`Total $${totalAmounts.total.toFixed(2)}`);
});
