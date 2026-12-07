import { Page } from '@playwright/test';
import { LoginPage } from './login-page';
import { InventoryPage } from './inventory-page';
import { ItemDetailsPage } from './item-details-page';
import { CartPage } from './cart-page';
import { CheckoutCustomerInfoPage } from './checkout-customer-info-page';
import { CheckoutOverviewPage } from './checkout-overview-page';
import { CheckoutCompletePage } from './checkout-complete-page';

export class PageManager {
    private _login?: LoginPage;
    private _inventory?: InventoryPage;
    private _itemDetails?: ItemDetailsPage;
    private _cart?: CartPage;
    private _checkoutCustomerInfo?: CheckoutCustomerInfoPage;
    private _checkoutOverview?: CheckoutOverviewPage;
    private _checkoutComplete?: CheckoutCompletePage;

    constructor(private page: Page) {}

    get login(): LoginPage {
        return (this._login ??= new LoginPage(this.page));
    }

    get inventory(): InventoryPage {
        return (this._inventory ??= new InventoryPage(this.page));
    }

    get itemDetails(): ItemDetailsPage {
        return (this._itemDetails ??= new ItemDetailsPage(this.page));
    }

    get cart(): CartPage {
        return (this._cart ??= new CartPage(this.page));
    }

    get checkoutCustomerInfo(): CheckoutCustomerInfoPage {
        return (this._checkoutCustomerInfo ??= new CheckoutCustomerInfoPage(this.page));
    }

    get checkoutOverview(): CheckoutOverviewPage {
        return (this._checkoutOverview ??= new CheckoutOverviewPage(this.page));
    }

    get checkoutComplete(): CheckoutCompletePage {
        return (this._checkoutComplete ??= new CheckoutCompletePage(this.page));
    }
}
