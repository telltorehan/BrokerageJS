import { test } from '../support/fixtures';
import { REFERRAL_TYPES } from '../../src/data/providerData';

// the assessment comes after a package is accepted, and the provider
// recording stops before that. These stay as fixme until the accept and
// reject assessment screens are recorded for each referral type, so no
// selector here is guessed.
test.describe('provider - assessment', () => {
  for (const type of REFERRAL_TYPES) {
    test.fixme(`accepts the assessment with its completion date - ${type}`, { tag: '@PROV-AC7' }, async () => {
      // no date rules are agreed yet: once the screen is known, also try a
      // future date, a date before the request was sent and an empty date,
      // and record what the app allows as findings
    });

    test.fixme(`rejects the assessment - ${type}`, { tag: '@PROV-AC8' }, async () => {});
  }
});
