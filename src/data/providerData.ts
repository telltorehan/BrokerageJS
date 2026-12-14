import { faker } from '@faker-js/faker';

export const providerEmail = process.env.PROVIDER_EMAIL ?? '';
export const providerPassword = process.env.PROVIDER_PASSWORD ?? '';

// the location card on the provider home page whose packages the tests use
export const providerLocation = process.env.PROVIDER_LOCATION || 'Signature at Weybridge';

// optional direct document links for the access checks
export const unpublishedDocumentUrl = process.env.PROVIDER_UNPUBLISHED_DOC_URL ?? '';
export const withdrawnDocumentUrl = process.env.PROVIDER_WITHDRAWN_DOC_URL ?? '';

// status text a package shows in the location's package table
export const NEW_PACKAGE_STATUS = 'New (response required)';

export const REFERRAL_TYPES = ['Residential', 'SIL', 'Nursing'] as const;
export type ReferralType = (typeof REFERRAL_TYPES)[number];

// "Reason for rejection" and its dependent "Detail" options, copied from the
// provider portal recording. An empty list means the recording never opened
// that reason's detail list, so tests don't pick it until it's confirmed.
export const REJECTION_REASONS: Record<string, string[]> = {
  'Physical needs beyond service scope': [
    'Mobility (falls)',
    'No wheelchair access',
    'Level of need 1:1',
    'Level of need 2:1',
    'No suitable equipment available',
  ],
  'Resource availability and service suitability': [
    'Alternative service proposed',
    'Current age dynamic of home',
    'No current vacancies',
    'No smoking permitted',
    'Staffing levels',
    'Staffing skills/ training',
    'Unable to accommodate pets',
    'Unable to assess in required timeframe',
    'Unable to meet required start date',
    'Client is over 65 years old',
    'Client is under 65 years old',
    'Could consider if more packages in the area',
    'Could consider if start date was',
    'No current capacity',
    'Unable to meet the specific visit times',
    'Unable to offer requested call duration',
    'Unable to take on a short term package',
  ],
  'Unable to agree funding': ['Delay in funding agreement', 'Unable to accept rate', 'No guarantee of FNC'],
  'Unable to take a respite request': [],
  'Rejection reason not listed': [],
};

export interface Rejection {
  reason: string;
  detail: string;
  comment: string;
}

export function buildRejection(): Rejection {
  const reason = faker.helpers.arrayElement(
    Object.keys(REJECTION_REASONS).filter((r) => REJECTION_REASONS[r].length > 0),
  );
  return { reason, detail: faker.helpers.arrayElement(REJECTION_REASONS[reason]), comment: testComment() };
}

// every comment a test writes starts with the same marker, so records the
// suite created are easy to find and remove from the backend
export function testComment(): string {
  return `Automated test - ${faker.lorem.sentence()}`;
}
