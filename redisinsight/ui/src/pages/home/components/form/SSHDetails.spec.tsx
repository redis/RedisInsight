import React from 'react'
import { useFormik } from 'formik'
import { faker } from '@faker-js/faker'
import { act, fireEvent, render, screen } from 'uiSrc/utils/test-utils'
import { SshPassType } from 'uiSrc/pages/home/constants'
import { DbConnectionInfo } from 'uiSrc/pages/home/interfaces'
import SSHDetails from './SSHDetails'

const FINGERPRINT_TEST_ID = 'sshHostKeyFingerprint'

const storedFingerprint = `SHA256:${faker.string.alphanumeric(43)}`
const storedHost = faker.internet.domainName()

const initialValues = {
  ssh: true,
  sshPassType: SshPassType.Password,
  sshHost: storedHost,
  sshPort: '22',
  sshUsername: faker.internet.userName(),
  sshPassword: faker.internet.password(),
  sshHostKeyFingerprint: storedFingerprint,
} as DbConnectionInfo

const Harness = ({ values = initialValues }: { values?: DbConnectionInfo }) => {
  const formik = useFormik({
    initialValues: values,
    onSubmit: jest.fn(),
    enableReinitialize: true,
  })
  return <SSHDetails formik={formik} />
}

const renderComponent = (values?: DbConnectionInfo) =>
  render(<Harness values={values} />)

const getFingerprint = () =>
  screen.getByTestId(FINGERPRINT_TEST_ID) as HTMLInputElement

const type = async (testId: string, value: string) => {
  await act(async () => {
    fireEvent.change(screen.getByTestId(testId), { target: { value } })
  })
}

describe('SSHDetails host key fingerprint', () => {
  it('should show the saved fingerprint', () => {
    renderComponent()

    expect(getFingerprint().value).toBe(storedFingerprint)
  })

  it('should clear the fingerprint when the SSH host changes', async () => {
    renderComponent()

    await type('sshHost', faker.internet.domainName())

    expect(getFingerprint().value).toBe('')
  })

  it('should clear the fingerprint when the SSH port changes', async () => {
    renderComponent()

    await type('sshPort', '2222')

    expect(getFingerprint().value).toBe('')
  })

  it('should restore the saved fingerprint when the host is changed back', async () => {
    renderComponent()

    await type('sshHost', faker.internet.domainName())
    expect(getFingerprint().value).toBe('')

    await type('sshHost', storedHost)
    expect(getFingerprint().value).toBe(storedFingerprint)
  })

  it('should keep the fingerprint when only the password changes', async () => {
    renderComponent()

    await type('sshPassword', faker.internet.password())

    expect(getFingerprint().value).toBe(storedFingerprint)
  })

  it('should trim the typed fingerprint', async () => {
    renderComponent({ ...initialValues, sshHostKeyFingerprint: '' })

    await type(FINGERPRINT_TEST_ID, `  ${storedFingerprint} `)

    expect(getFingerprint().value).toBe(storedFingerprint)
  })

  describe('create mode without a baseline', () => {
    const createValues = {
      ...initialValues,
      sshHost: '',
      sshPort: '22',
      sshHostKeyFingerprint: '',
    } as DbConnectionInfo

    it('should keep a typed fingerprint when the host and port change', async () => {
      renderComponent(createValues)

      await type(FINGERPRINT_TEST_ID, storedFingerprint)
      await type('sshHost', faker.internet.domainName())
      await type('sshPort', '2222')

      expect(getFingerprint().value).toBe(storedFingerprint)
    })
  })
})
