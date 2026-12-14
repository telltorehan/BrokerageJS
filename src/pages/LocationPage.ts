import { Locator, Page } from '@playwright/test';

export type LocationTab =
  | 'New package requests'
  | 'Pending package requests'
  | 'All package requests'
  | 'Capacity & Frameworks'
  | 'Location details';

/** /providers/locations/... - tabs of package tables for one location. */
export class LocationPage {
  constructor(private readonly page: Page) {}

  async waitForLoaded(): Promise<void> {
    await this.page.waitForURL(/\/providers\/locations\//i);
    await this.tab('New package requests').waitFor({ state: 'visible' });
  }

  tab(name: LocationTab): Locator {
    return this.page.getByText(name, { exact: true });
  }

  async openTab(name: LocationTab): Promise<void> {
    await this.tab(name).click();
  }

  private get rows(): Locator {
    // every tab keeps its own table in the page, only the open one is visible
    return this.page.locator('table:visible tbody tr');
  }

  /** Package references in the open tab, optionally only rows with a given status. */
  async packageRefs(status?: string): Promise<string[]> {
    await this.page.locator('table:visible').first().waitFor({ state: 'visible' });
    const refs: string[] = [];
    for (const row of await this.rows.all()) {
      const text = (await row.innerText()).trim();
      if (status && !text.includes(status)) continue;
      const ref = text.match(/\b[A-Z]{2,}-\d+-\d+\b/)?.[0];
      if (ref) refs.push(ref);
    }
    return refs;
  }

  async hasPackage(ref: string): Promise<boolean> {
    return (await this.packageRefs()).includes(ref);
  }

  async openPackage(ref: string): Promise<void> {
    await this.rows.filter({ hasText: ref }).getByText(ref, { exact: true }).click();
    await this.page.waitForURL(/\/provider\/placements\/\d+/i);
  }
}
