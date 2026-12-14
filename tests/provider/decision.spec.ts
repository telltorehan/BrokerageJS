import { expect, test } from '../support/fixtures';
import { buildRejection, testComment } from '../../src/data/providerData';
import { isStillNew, openNewPackage } from './helpers';

// each of these uses up a package request, so a run needs a few new ones at
// the test location; the backend team clears them afterwards
test.describe('provider - accept or reject a package request', () => {
  test('rejects a package request with a reason and detail', { tag: '@PROV-AC2' }, async ({ page }) => {
    const open = await openNewPackage(page);
    const rejection = buildRejection();
    test.info().annotations.push({ type: 'rejection', description: `${open.ref}: ${rejection.reason} / ${rejection.detail}` });

    const dialog = await open.pkg.openReject();
    await dialog.chooseReason(rejection.reason, rejection.detail);
    await dialog.addComment(rejection.comment);
    await dialog.confirmReject();
    await expect(dialog.root).toBeHidden();

    expect(await isStillNew(page, open), `${open.ref} is still a new request after rejecting it`).toBe(false);
  });

  test('cannot reject a package request without a reason', { tag: '@PROV-AC2' }, async ({ page }) => {
    const open = await openNewPackage(page);

    const dialog = await open.pkg.openReject();
    await dialog.confirmReject();

    expect(await isStillNew(page, open), `${open.ref} was rejected with no reason given`).toBe(true);
  });

  test('accepts a package once its requirements are answered', { tag: '@PROV-AC3' }, async ({ page }) => {
    const open = await openNewPackage(page, { requirementsPending: true });

    const requirements = await open.pkg.openRequirements();
    await requirements.answerAll('Yes');
    await requirements.submit();

    const dialog = await open.pkg.openAccept();
    await dialog.addComment(testComment());
    await dialog.confirmAccept();
    await expect(dialog.root).toBeHidden();

    expect(await isStillNew(page, open), `${open.ref} is still a new request after accepting it`).toBe(false);
  });

  // in the provider recording the accept pop-up opened while the page still
  // said the requirements had to be filled in first. this checks that
  // confirming it does not actually accept the package.
  test('cannot accept a package before its requirements are answered', { tag: '@PROV-AC3' }, async ({ page }) => {
    const open = await openNewPackage(page, { requirementsPending: true });

    // go as far as the app lets us: the button may be disabled, or the
    // pop-up may never open
    if (await open.pkg.acceptButton.isEnabled()) {
      await open.pkg.acceptButton.click();
      const opened = await open.pkg.decision.root
        .waitFor({ state: 'visible', timeout: 5_000 })
        .then(
          () => true,
          () => false,
        );
      if (opened) await open.pkg.decision.confirmAccept();
    }

    expect(await isStillNew(page, open), `${open.ref} was accepted with its requirements unanswered`).toBe(true);
  });
});
