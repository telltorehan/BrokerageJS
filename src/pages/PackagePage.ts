import { expect, Locator, Page } from '@playwright/test';
import { DecisionDialog } from '../components/DecisionDialog';
import { RequirementsDialog } from '../components/RequirementsDialog';

/** /provider/placements/<id> - one package request sent to a location. */
export class PackagePage {
  readonly requirements: RequirementsDialog;
  readonly decision: DecisionDialog;

  constructor(private readonly page: Page) {
    this.requirements = new RequirementsDialog(page);
    this.decision = new DecisionDialog(page);
  }

  get heading(): Locator {
    return this.page.getByText(/^Package reference \S+ for /);
  }

  // shown until every requirement question has been answered
  get requirementsBanner(): Locator {
    return this.page.getByText('Requirements are required to be filled out before proceeding to accept this package');
  }

  get viewRequirementsLink(): Locator {
    return this.page.getByText('View requirements');
  }

  get viewDocumentsButton(): Locator {
    return this.page.getByRole('button', { name: 'View Documents' });
  }

  get acceptButton(): Locator {
    return this.page.getByRole('button', { name: 'Accept request for assessment' });
  }

  get rejectButton(): Locator {
    return this.page.getByRole('button', { name: 'Reject request for assessment' });
  }

  async waitForLoaded(ref: string): Promise<void> {
    await this.page.waitForURL(/\/provider\/placements\/\d+/i);
    await expect(this.heading).toContainText(ref);
  }

  async hasUnansweredRequirements(): Promise<boolean> {
    return this.requirementsBanner.isVisible();
  }

  async openRequirements(): Promise<RequirementsDialog> {
    await this.viewRequirementsLink.click();
    await this.requirements.waitForOpen();
    return this.requirements;
  }

  async openAccept(): Promise<DecisionDialog> {
    await this.acceptButton.click();
    await this.decision.waitForOpen();
    return this.decision;
  }

  async openReject(): Promise<DecisionDialog> {
    await this.rejectButton.click();
    await this.decision.waitForOpen();
    return this.decision;
  }

  /** The tooltip text shown when hovering View Documents before anything is published. */
  async documentsTooltip(): Promise<Locator> {
    await this.viewDocumentsButton.hover({ force: true });
    return this.page.getByText('Documents will be available when the broker publishes a file.');
  }
}
