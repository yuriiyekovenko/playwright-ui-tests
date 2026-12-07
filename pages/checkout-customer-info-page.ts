import { Page, Locator, expect } from '@playwright/test';
import { BaseAuthenticatedPage } from './base-authenticated-page';
import type { CustomerInfo } from '../types/types';

export class CheckoutCustomerInfoPage extends BaseAuthenticatedPage {
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly zipInput: Locator;
    readonly continueButton: Locator;
    readonly cancelButton: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page);
        this.firstNameInput = this.page.getByPlaceholder('First Name');
        this.lastNameInput = this.page.getByPlaceholder('Last Name');
        this.zipInput = this.page.getByPlaceholder('Zip/Postal Code');
        this.continueButton = this.page.getByRole('button', { name: 'Continue' });
        this.cancelButton = this.page.getByRole('button', { name: 'Cancel' });
        this.errorMessage = this.page.getByTestId('error');
    }

    async fillCustomerInfo({ firstName, lastName, zipCode }: CustomerInfo) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.zipInput.fill(zipCode);
    }

    async continueCheckout() {
        await this.continueButton.click();
    }

    async provideCustomerInfo(customerInfo: CustomerInfo) {
        await this.fillCustomerInfo(customerInfo);
        await this.continueCheckout();
    }

    async cancelCheckout() {
        await this.cancelButton.click();
    }

    async expectError(message: string) {
        await expect(this.errorMessage).toContainText(message);
    }

    async expectOnPage(): Promise<void> {
        await this.expectTitle('Checkout: Your Information');
    }
}
