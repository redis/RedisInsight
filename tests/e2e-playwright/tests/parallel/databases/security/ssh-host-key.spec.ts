import { faker } from '@faker-js/faker';
import { test, expect } from 'e2eSrc/fixtures/base';
import { StandaloneConfigFactory, TEST_DB_PREFIX } from 'e2eSrc/test-data/databases';
import { redisConfig } from 'e2eSrc/config/databases';
import { ApiHelper } from 'e2eSrc/helpers';
import { DatabaseInstance } from 'e2eSrc/types';

const FINGERPRINT_PATTERN = /^SHA256:[A-Za-z0-9+/]{43}$/;
const STALE_FINGERPRINT = `SHA256:${'A'.repeat(43)}`;

/**
 * SSH host key verification: the user is asked to trust an unknown key and is
 * warned when a saved key changed.
 * These tests require the SSH infrastructure in docker-compose.
 */
test.describe('SSH host key verification', () => {
  const { sshTunnel, sshRedis } = redisConfig;
  const createdDatabaseNames: string[] = [];

  test.skip(
    !sshTunnel.host || !sshTunnel.port || !sshTunnel.username || !sshRedis.host || !sshRedis.port,
    'SSH infrastructure not configured',
  );

  test.beforeEach(async ({ databasesPage }) => {
    await databasesPage.goto();
  });

  test.afterEach(async ({ apiHelper }) => {
    const databases = await apiHelper.getDatabases();
    for (const name of createdDatabaseNames) {
      for (const database of databases.filter((db) => db.name === name)) {
        await apiHelper.deleteDatabase(database.id);
      }
    }
    createdDatabaseNames.length = 0;
  });

  const findDatabase = async (apiHelper: ApiHelper, name: string): Promise<DatabaseInstance | undefined> =>
    (await apiHelper.getDatabases()).find((db) => db.name === name);

  test('prompts to trust an unknown SSH host on test connection and saves the trusted key', async ({
    databasesPage,
    apiHelper,
  }) => {
    const { addDatabaseDialog } = databasesPage;
    const { sshHostKeyDialog } = addDatabaseDialog;
    const config = StandaloneConfigFactory.build({ host: sshRedis.host!, port: sshRedis.port! });
    createdDatabaseNames.push(config.name);

    await databasesPage.openAddDatabaseDialog();
    await addDatabaseDialog.openConnectionSettings();
    await addDatabaseDialog.fillForm(config);
    await addDatabaseDialog.configureSsh({
      host: sshTunnel.host!,
      port: sshTunnel.port!,
      username: sshTunnel.username!,
      password: sshTunnel.password,
    });

    await addDatabaseDialog.testConnection();

    await expect(sshHostKeyDialog.dialog).toBeVisible();
    await expect(sshHostKeyDialog.fingerprint).toHaveText(FINGERPRINT_PATTERN);
    const fingerprint = (await sshHostKeyDialog.fingerprint.textContent())!.trim();

    await sshHostKeyDialog.trust();

    await expect(sshHostKeyDialog.dialog).toBeHidden();
    await expect(databasesPage.page.getByText(/connection is successful/i)).toBeVisible();
    await expect(addDatabaseDialog.sshHostKeyFingerprintInput).toHaveValue(fingerprint);

    await addDatabaseDialog.submit();
    await addDatabaseDialog.waitForHidden();
    await expect(sshHostKeyDialog.dialog).toBeHidden();

    await expect
      .poll(async () => {
        const saved = await findDatabase(apiHelper, config.name);
        return saved && (await apiHelper.getDatabase(saved.id))?.sshOptions?.hostKeyFingerprint;
      })
      .toBe(fingerprint);
  });

  test('cancelling the trust prompt saves nothing', async ({ page, databasesPage, apiHelper }) => {
    const { addDatabaseDialog } = databasesPage;
    const { sshHostKeyDialog } = addDatabaseDialog;
    const config = StandaloneConfigFactory.build({ host: sshRedis.host!, port: sshRedis.port! });
    createdDatabaseNames.push(config.name);

    await databasesPage.openAddDatabaseDialog();
    await addDatabaseDialog.openConnectionSettings();
    await addDatabaseDialog.fillForm(config);
    await addDatabaseDialog.configureSsh({
      host: sshTunnel.host!,
      port: sshTunnel.port!,
      username: sshTunnel.username!,
      password: sshTunnel.password,
    });

    const addResponse = page.waitForResponse(
      (response) => response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/databases',
    );
    await addDatabaseDialog.submit();
    await addResponse;

    await expect(sshHostKeyDialog.dialog).toBeVisible();
    await sshHostKeyDialog.cancel();

    await expect(sshHostKeyDialog.dialog).toBeHidden();
    await expect(addDatabaseDialog.dialog).toBeVisible();
    await expect(addDatabaseDialog.addRedisDatabaseButton).toBeEnabled();
    await expect(databasesPage.toastError).toBeHidden();
    expect(await findDatabase(apiHelper, config.name)).toBeUndefined();
  });

  test.describe('saved database with a changed host key', () => {
    let name: string;
    let databaseId: string;

    test.beforeEach(async ({ databasesPage, apiHelper }) => {
      name = `${TEST_DB_PREFIX}ssh-hostkey-${faker.string.alphanumeric(8)}`;
      createdDatabaseNames.push(name);

      await apiHelper.importDatabases([
        {
          name,
          host: sshRedis.host,
          port: sshRedis.port,
          connectionType: 'STANDALONE',
          ssh: true,
          sshOptions: {
            host: sshTunnel.host,
            port: sshTunnel.port,
            username: sshTunnel.username,
            password: sshTunnel.password,
            hostKeyFingerprint: STALE_FINGERPRINT,
          },
        },
      ]);
      databaseId = (await findDatabase(apiHelper, name))!.id;

      await databasesPage.goto();
      await databasesPage.databaseList.expectDatabaseVisible(name, { searchFirst: true });
    });

    test('warns when a saved database SSH host key changed and trusts the new key', async ({
      databasesPage,
      browserPage,
      apiHelper,
    }) => {
      const { sshHostKeyDialog } = databasesPage.addDatabaseDialog;

      await databasesPage.databaseList.connect(name);

      await expect(sshHostKeyDialog.dialog).toBeVisible();
      await expect(sshHostKeyDialog.expectedFingerprint).toHaveText(STALE_FINGERPRINT);
      await expect(sshHostKeyDialog.fingerprint).toHaveText(FINGERPRINT_PATTERN);
      await expect(sshHostKeyDialog.fingerprint).not.toHaveText(STALE_FINGERPRINT);
      const fingerprint = (await sshHostKeyDialog.fingerprint.textContent())!.trim();

      await sshHostKeyDialog.trust();

      await browserPage.waitForLoad();
      await expect
        .poll(async () => (await apiHelper.getDatabase(databaseId))?.sshOptions?.hostKeyFingerprint)
        .toBe(fingerprint);
    });

    test('keeps a database with a changed key blocked on cancel', async ({ page, databasesPage, apiHelper }) => {
      const { sshHostKeyDialog } = databasesPage.addDatabaseDialog;

      const connectResponse = page.waitForResponse(
        (response) => new URL(response.url()).pathname === `/api/databases/${databaseId}/connect`,
      );
      await databasesPage.databaseList.connect(name);
      await connectResponse;

      await expect(sshHostKeyDialog.dialog).toBeVisible();
      await sshHostKeyDialog.cancel();

      await expect(sshHostKeyDialog.dialog).toBeHidden();
      await databasesPage.databaseList.expectDatabaseVisible(name);

      // A second connect is prompted again, which shows the first cancel fully
      // settled before the absence checks below.
      const retryResponse = page.waitForResponse(
        (response) => new URL(response.url()).pathname === `/api/databases/${databaseId}/connect`,
      );
      await databasesPage.databaseList.connect(name);
      await retryResponse;
      await expect(sshHostKeyDialog.dialog).toBeVisible();
      await sshHostKeyDialog.cancel();
      await expect(sshHostKeyDialog.dialog).toBeHidden();

      await expect(page).not.toHaveURL(new RegExp(`/${databaseId}/`));
      await expect(databasesPage.toastError).toBeHidden();
      expect((await apiHelper.getDatabase(databaseId))?.sshOptions?.hostKeyFingerprint).toBe(STALE_FINGERPRINT);
    });
  });
});
