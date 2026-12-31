import { Page, Locator } from '@playwright/test';

/**
 * Component Page Object for the SSH host key trust dialog, shown when the
 * server key is unknown or differs from the expected one.
 */
export class SshHostKeyDialog {
  readonly dialog: Locator;
  readonly fingerprint: Locator;
  readonly expectedFingerprint: Locator;
  readonly trustButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.dialog = page.getByTestId('ssh-host-key-dialog');
    this.fingerprint = page.getByTestId('ssh-host-key-fingerprint');
    this.expectedFingerprint = page.getByTestId('ssh-host-key-expected-fingerprint');
    this.trustButton = page.getByTestId('ssh-host-key-trust-btn');
    this.cancelButton = page.getByTestId('ssh-host-key-cancel-btn');
  }

  async trust(): Promise<void> {
    await this.trustButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
