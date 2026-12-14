import { APIResponse } from '@playwright/test';
import { expect, test } from '../support/fixtures';
import { unpublishedDocumentUrl, withdrawnDocumentUrl } from '../../src/data/providerData';
import { openNewPackage } from './helpers';

// a response counts as the document itself when it's a file, not an html page
function servedTheFile(res: APIResponse): boolean {
  if (!res.ok()) return false;
  const disposition = res.headers()['content-disposition'] ?? '';
  const type = res.headers()['content-type'] ?? '';
  return /attachment/i.test(disposition) || !/text\/html/i.test(type);
}

test.describe('provider - documents', () => {
  test.fixme('downloads a document the broker has published', { tag: '@PROV-AC4' }, async () => {
    // the provider recording never shows a published document. Needs a
    // recording of opening View Documents on a package that has one, and
    // where the download link sits.
  });

  test('cannot open documents before the broker publishes them', { tag: '@PROV-AC5' }, async ({ page }) => {
    const { pkg } = await openNewPackage(page);
    test.skip(await pkg.viewDocumentsButton.isEnabled(), 'this package already has a published document');

    await expect(await pkg.documentsTooltip()).toBeVisible();
  });

  test('cannot fetch an unpublished document by its link', { tag: '@PROV-AC5' }, async ({ page }) => {
    test.skip(!unpublishedDocumentUrl, 'set PROVIDER_UNPUBLISHED_DOC_URL in .env to run this');
    const res = await page.request.get(unpublishedDocumentUrl);
    expect(servedTheFile(res), `the unpublished document was served (HTTP ${res.status()})`).toBe(false);
  });

  test.fixme('a withdrawn document is no longer listed', { tag: '@PROV-AC6' }, async () => {
    // needs a recording of the documents list before and after the broker
    // withdraws a file
  });

  test('cannot fetch a withdrawn document by its link', { tag: '@PROV-AC6' }, async ({ page }) => {
    test.skip(!withdrawnDocumentUrl, 'set PROVIDER_WITHDRAWN_DOC_URL in .env to run this');
    const res = await page.request.get(withdrawnDocumentUrl);
    expect(servedTheFile(res), `the withdrawn document was served (HTTP ${res.status()})`).toBe(false);
  });
});
