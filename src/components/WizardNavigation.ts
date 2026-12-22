import { Locator, Page } from '@playwright/test';

// clicking "Next" with a required field left blank opens a "Problem"
// dialog naming every missing field on the current page and blocks
// navigation until it's dismissed. Checking for it on every single
// "Next" click - rather than writing a one-off check per field - means
// any required field our fill logic misses surfaces immediately as a
// clear, correctly-diagnosed error, in any step of any form, instead of
// a confusing timeout on some unrelated field further down the page.
export class WizardNavigation {
  constructor(private readonly page: Page) {}

  // the final data-entry step of a wizard labels its advance button
  // "Continue to summary" instead of "Next" - both buttons are actually
  // present in the DOM on every step (confirmed from a real strict-mode
  // violation), only one ever visible, so this has to filter by
  // visibility rather than just matching either button's text
  private get advanceButton(): Locator {
    return this.page.locator('a.next:visible, a.to_summary:visible').first();
  }

  /** Waits for whatever step the wizard currently opens on to be ready to advance. */
  async waitForReady(): Promise<void> {
    await this.advanceButton.waitFor({ state: 'visible' });
  }

  async next(): Promise<void> {
    await this.advanceButton.click();

    const dialog = this.page.getByRole('dialog').filter({ hasText: 'Problem' });
    // the dialog usually never appears - that's the success case on
    // nearly every call. waitFor()'s own timeout would report as a failed
    // step in the trace/report even though we catch it, making a fully
    // passing run look like it has errors everywhere. polling isVisible()
    // (which never throws) avoids that noise entirely
    const blocked = await this.pollUntilVisible(dialog, 2000);

    if (!blocked) {
      return;
    }

    const missing = await dialog.locator('li').allTextContents();
    await dialog.getByRole('button', { name: 'Close' }).first().click();
    throw new Error(`Required field(s) not filled: ${missing.join(', ')}`);
  }

  private async pollUntilVisible(dialog: Locator, timeoutMs: number): Promise<boolean> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (await dialog.isVisible()) {
        return true;
      }
      // a plain timer, not page.waitForTimeout() - that's a Playwright
      // action Playwright itself discourages and flags in the trace/report,
      // even though it doesn't fail anything. this isn't tracked at all
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return dialog.isVisible();
  }
}
