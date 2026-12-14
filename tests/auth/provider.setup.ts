import { expect, test as setup } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { providerEmail, providerPassword } from '../../src/data/providerData';
import { ProviderHomePage } from '../../src/pages/ProviderHomePage';

export const PROVIDER_AUTH_FILE = '.auth/provider.json';

// signs in once as the provider user and saves the session, so every
// provider test starts already logged in
setup('log in as provider', async ({ page }) => {
  expect(providerEmail, 'PROVIDER_EMAIL is missing from .env').not.toBe('');
  expect(providerPassword, 'PROVIDER_PASSWORD is missing from .env').not.toBe('');

  const login = new LoginPage(page);
  await login.goto();
  await login.login(providerEmail, providerPassword);

  await new ProviderHomePage(page).goto();
  await page.context().storageState({ path: PROVIDER_AUTH_FILE });
});
