import { expect, Locator, Page } from '@playwright/test';

export type RequirementAnswer = 'Yes' | 'No';

/**
 * "Select Requirements" pop-up on a package request. Each requirement is a
 * Yes / No radio pair; the questions differ per package, so this works on
 * whatever radio groups the dialog contains rather than fixed wording.
 */
export class RequirementsDialog {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('dialog').filter({ hasText: 'Select Requirements' });
  }

  async waitForOpen(): Promise<void> {
    await expect(this.root).toBeVisible();
  }

  private async groupNames(): Promise<string[]> {
    const names = await this.root
      .locator('input[type="radio"]')
      .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).name));
    return [...new Set(names)];
  }

  private group(name: string): Locator {
    return this.root.locator(`input[type="radio"][name="${name}"]`);
  }

  /** Answer every requirement the same way. Returns how many were answered. */
  async answerAll(answer: RequirementAnswer): Promise<number> {
    const names = await this.groupNames();
    for (const name of names) {
      const texts = await this.group(name).evaluateAll((els) =>
        els.map((e) => {
          const i = e as HTMLInputElement;
          return (i.labels?.[0]?.innerText ?? i.nextSibling?.textContent ?? '').trim();
        }),
      );
      const index = texts.indexOf(answer);
      if (index < 0) throw new Error(`requirement "${name}" has no "${answer}" option, only: ${texts.join(', ')}`);
      await this.group(name).nth(index).check();
    }
    return names.length;
  }

  /** Current answer per requirement, null where nothing is ticked. */
  async answers(): Promise<(string | null)[]> {
    const result: (string | null)[] = [];
    for (const name of await this.groupNames()) {
      const checked = await this.group(name).evaluateAll((els) =>
        els
          .filter((e) => (e as HTMLInputElement).checked)
          .map((e) => {
            const i = e as HTMLInputElement;
            return (i.labels?.[0]?.innerText ?? i.nextSibling?.textContent ?? '').trim();
          }),
      );
      result.push(checked[0] ?? null);
    }
    return result;
  }

  async addComment(text: string): Promise<void> {
    await this.root.locator('textarea').fill(text);
  }

  async submit(): Promise<void> {
    await this.root.getByRole('button', { name: 'Submit' }).click();
    await expect(this.root).toBeHidden();
  }

  async close(): Promise<void> {
    await this.root.getByRole('button', { name: 'Close' }).click();
    await expect(this.root).toBeHidden();
  }
}
