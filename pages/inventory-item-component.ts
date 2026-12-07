import { ItemDetailsComponent } from './item-details-component';

export class InventoryItemComponent extends ItemDetailsComponent {

    async openItemDetails() {
        await this.name.click();
    }
}
