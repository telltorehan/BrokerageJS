import { expect, Locator, Page } from '@playwright/test';

/**
 * "Confirm" pop-up shown by both Accept and Reject on a package request.
 * Reject adds a "Reason for rejection" dropdown, then a "Detail" dropdown
 * whose options depend on the reason. Both are plain <select> elements, so
 * they are picked by visible text.
 */
export class DecisionDialog {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('dialog').filter({ hasText: /Are you sure you want to (accept|reject) this request\?/ });
  }

  async waitForOpen(): Promise<void> {
    await expect(this.root).toBeVisible();
  }

  // the label text isn't tied to its select, so use their order in the dialog
  private get reasonSelect(): Locator {
    return this.root.locator('select').nth(0);
  }

  private get detailSelect(): Locator {
    return this.root.locator('select').nth(1);
  }

  async chooseReason(reason: string, detail?: string): Promise<void> {
    await this.reasonSelect.selectOption({ label: reason });
    if (detail) await this.detailSelect.selectOption({ label: detail });
  }

  async addComment(text: string): Promise<void> {
    await this.root.locator('textarea').fill(text);
  }

  async confirmReject(): Promise<void> {
    await this.root.getByRole('button', { name: 'Yes, reject' }).click();
  }

  async confirmAccept(): Promise<void> {
    await this.root.getByRole('button', { name: 'Yes, accept' }).click();
  }

  async close(): Promise<void> {
    await this.root.getByRole('button', { name: 'Close' }).click();
    await expect(this.root).toBeHidden();
  }
}
