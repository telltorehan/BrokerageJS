import { expect, test } from '../support/fixtures';
import { testComment } from '../../src/data/providerData';
import { openNewPackage } from './helpers';

test.describe('provider - requirement questions', () => {
  test('answers every requirement question and the answers are kept', { tag: '@PROV-AC1' }, async ({ page }) => {
    const { pkg } = await openNewPackage(page, { requirementsPending: true });

    const dialog = await pkg.openRequirements();
    const answered = await dialog.answerAll('Yes');
    expect(answered, 'the requirements pop-up had no questions to answer').toBeGreaterThan(0);
    await dialog.addComment(testComment());
    await dialog.submit();

    // reload so the answers come from the server, not the open pop-up
    await page.reload();
    const reopened = await pkg.openRequirements();
    expect(await reopened.answers()).toEqual(Array(answered).fill('Yes'));
    await reopened.close();
  });
});
