import { Locator, Page } from '@playwright/test';

/** /providerhome - one card per location the provider manages. */
export class ProviderHomePage {
  constructor(private readonly page: Page) {}

  get locationSearch(): Locator {
    return this.page.getByPlaceholder('Search for a location');
  }

  async goto(): Promise<void> {
    await this.page.goto('/providerhome');
    await this.locationSearch.waitFor({ state: 'visible' });
  }

  private card(location: string): Locator {
    // each card holds the location name plus three tiles. nested divs all
    // match the filter, and in document order the innermost match comes
    // last, so last() is the card itself rather than the whole page
    return this.page
      .locator('div')
      .filter({ has: this.page.getByText(location, { exact: true }) })
      .filter({ hasText: 'New package requests' })
      .last();
  }

  async openNewPackageRequests(location: string): Promise<void> {
    await this.card(location).getByText('New package requests').click();
    await this.page.waitForURL(/\/providers\/locations\//i);
  }
}
