import { Page, Locator } from '@playwright/test';
import { BasePage } from '../BasePage';
import { HelpMenu } from './components/HelpMenu';
import { NotificationCenter } from './components/NotificationCenter';

/**
 * Page Object for Navigation elements (sidebar, help menu, notifications, panels)
 * Extends BasePage since this handles global navigation elements
 */
export class SidebarPanel extends BasePage {
  // Main navigation
  readonly mainNavigation: Locator;
  readonly cloudLink: Locator;
  readonly settingsButton: Locator;
  readonly githubLink: Locator;

  // Help menu component
  readonly helpMenu: HelpMenu;

  // Notification center component
  readonly notificationCenter: NotificationCenter;

  constructor(page: Page) {
    super(page);

    // Main navigation (redisLogo inherited from BasePage)
    this.mainNavigation = page.getByRole('navigation', { name: 'Main navigation' });
    this.cloudLink = page.getByTestId('create-cloud-db-link');
    this.settingsButton = page
      .getByTestId('settings-page-btn')
      .or(page.locator('[data-testid="Settings page button"]'));
    this.githubLink = page.getByTestId('github-repo-btn');

    // Help menu component
    this.helpMenu = new HelpMenu(page);

    // Notification center component
    this.notificationCenter = new NotificationCenter(page);
  }

  /**
   * Navigate to home page
   */
  async goto(): Promise<void> {
    await this.gotoHome();
  }

  async waitForLoad(): Promise<void> {
    await this.mainNavigation.waitFor({ state: 'visible' });
  }
}
