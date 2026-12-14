import { Page } from '@playwright/test';
import { NEW_PACKAGE_STATUS, providerLocation } from '../../src/data/providerData';
import { LocationPage } from '../../src/pages/LocationPage';
import { PackagePage } from '../../src/pages/PackagePage';
import { ProviderHomePage } from '../../src/pages/ProviderHomePage';

export interface OpenPackage {
  ref: string;
  pkg: PackagePage;
  // the location page the package was found on, to come back and check its tabs
  locationUrl: string;
}

async function openLocation(page: Page): Promise<LocationPage> {
  const home = new ProviderHomePage(page);
  await home.goto();
  await home.openNewPackageRequests(providerLocation);
  const location = new LocationPage(page);
  await location.waitForLoaded();
  await location.openTab('New package requests');
  return location;
}

/**
 * Opens a package that is still waiting for a response at the test location.
 * The tests use packages already sent by a broker; they don't create them.
 * With requirementsPending set, only a package whose requirement questions
 * are still unanswered is picked.
 */
export async function openNewPackage(
  page: Page,
  options: { requirementsPending?: boolean } = {},
): Promise<OpenPackage> {
  let location = await openLocation(page);
  const locationUrl = page.url();
  const refs = await location.packageRefs(NEW_PACKAGE_STATUS);

  for (const ref of refs) {
    await location.openPackage(ref);
    const pkg = new PackagePage(page);
    await pkg.waitForLoaded(ref);
    if (!options.requirementsPending || (await pkg.hasUnansweredRequirements())) {
      return { ref, pkg, locationUrl };
    }
    await page.goto(locationUrl);
    location = new LocationPage(page);
    await location.waitForLoaded();
    await location.openTab('New package requests');
  }

  const wanted = options.requirementsPending ? ' with unanswered requirements' : '';
  throw new Error(
    `no new package request${wanted} at "${providerLocation}" (checked ${refs.length} on the first page) - ` +
      'send one from the broker module or by hand, then run again',
  );
}

/** Whether the package is still listed under the location's "New package requests" tab. */
export async function isStillNew(page: Page, open: OpenPackage): Promise<boolean> {
  await page.goto(open.locationUrl);
  const location = new LocationPage(page);
  await location.waitForLoaded();
  await location.openTab('New package requests');
  return (await location.packageRefs()).includes(open.ref);
}
