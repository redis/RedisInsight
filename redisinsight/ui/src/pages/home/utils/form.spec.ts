import { faker } from '@faker-js/faker'
import { getFormUpdates } from 'uiSrc/utils'
import { DbConnectionInfo } from 'uiSrc/pages/home/interfaces'
import { SshPassType } from 'uiSrc/pages/home/constants'
import { Instance } from 'uiSrc/slices/interfaces'
import { applySSHDatabase, getFormValues } from './form'

const fingerprint = `SHA256:${faker.string.alphanumeric(43)}`

const getSshValues = (
  overrides: Partial<DbConnectionInfo> = {},
): DbConnectionInfo =>
  ({
    ssh: true,
    sshPassType: SshPassType.Password,
    sshHost: faker.internet.domainName(),
    sshPort: '22',
    sshUsername: faker.internet.userName(),
    sshPassword: faker.internet.password(),
    sshHostKeyFingerprint: '',
    ...overrides,
  }) as DbConnectionInfo

describe('form utils - SSH host key fingerprint', () => {
  describe('getFormValues', () => {
    it('should map the stored fingerprint', () => {
      const values = getFormValues({
        ssh: true,
        sshOptions: { host: 'h', port: 22, hostKeyFingerprint: fingerprint },
      } as Instance)

      expect(values.sshHostKeyFingerprint).toBe(fingerprint)
    })

    it('should default to an empty string when nothing is stored', () => {
      expect(getFormValues().sshHostKeyFingerprint).toBe('')
      expect(
        getFormValues({
          ssh: true,
          sshOptions: { host: 'h', hostKeyFingerprint: null },
        } as Instance).sshHostKeyFingerprint,
      ).toBe('')
    })
  })

  describe('applySSHDatabase', () => {
    it('should omit an empty fingerprint on create', () => {
      const database: any = {}
      applySSHDatabase(database, getSshValues())

      expect(database.sshOptions).not.toHaveProperty('hostKeyFingerprint')
    })

    it('should send the trimmed fingerprint', () => {
      const database: any = {}
      applySSHDatabase(
        database,
        getSshValues({ sshHostKeyFingerprint: `  ${fingerprint} ` }),
      )

      expect(database.sshOptions.hostKeyFingerprint).toBe(fingerprint)
    })

    it('should send null for an empty fingerprint in edit mode', () => {
      const database: any = {}
      applySSHDatabase(database, getSshValues(), true)

      expect(database.sshOptions.hostKeyFingerprint).toBeNull()
    })
  })

  describe('edit payload diff', () => {
    it('should send the new host and a null fingerprint when the field is cleared', () => {
      const stored = {
        ssh: true,
        sshOptions: {
          host: 'old.host',
          port: 22,
          username: 'user',
          password: 'pass',
          passphrase: null,
          privateKey: null,
          hostKeyFingerprint: fingerprint,
        },
      }
      const database: any = { ssh: true }
      applySSHDatabase(
        database,
        getSshValues({
          sshHost: 'new.host',
          sshPort: '22',
          sshUsername: 'user',
          sshPassword: 'pass',
        }),
        true,
      )

      expect(getFormUpdates(database, stored).sshOptions).toEqual({
        host: 'new.host',
        hostKeyFingerprint: null,
      })
    })

    it('should send nothing for an empty field equal to a stored null', () => {
      const stored = {
        ssh: true,
        sshOptions: {
          host: 'h',
          port: 22,
          username: 'user',
          password: 'pass',
          passphrase: null,
          privateKey: null,
          hostKeyFingerprint: null,
        },
      }
      const database: any = { ssh: true }
      applySSHDatabase(
        database,
        getSshValues({
          sshHost: 'h',
          sshUsername: 'user',
          sshPassword: 'pass',
        }),
        true,
      )

      expect(getFormUpdates(database, stored)).toEqual({})
    })
  })
})
