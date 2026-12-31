import { isUndefined, toString } from 'lodash'
import React from 'react'
import { FormikErrors } from 'formik'
import { Environment, RedisConnectionFamily } from 'apiClient'
import { InstanceType } from 'uiSrc/slices/interfaces'
import {
  ADD_NEW,
  ADD_NEW_CA_CERT,
  DEFAULT_ALIAS,
  DEFAULT_HOST,
  DEFAULT_PORT,
  DEFAULT_TIMEOUT,
  fieldDisplayNames,
  NO_CA_CERT,
  NONE,
  SshPassType,
} from 'uiSrc/pages/home/constants'
import { DbConnectionInfo } from 'uiSrc/pages/home/interfaces'
import { Nullable, parseRedisUrl } from 'uiSrc/utils'
import i18n from 'uiSrc/i18n'

export const getTlsSettings = (values: DbConnectionInfo) => ({
  useTls: values.tls,
  servername: (values.sni && values.servername) || undefined,
  verifyServerCert: values.verifyServerTlsCert,
  caCert:
    !values.tls || values.selectedCaCertName === NO_CA_CERT
      ? undefined
      : values.selectedCaCertName === ADD_NEW_CA_CERT
        ? {
            new: {
              name: values.newCaCertName,
              certificate: values.newCaCert,
            },
          }
        : {
            name: values.selectedCaCertName,
          },
  clientAuth: values.tls && values.tlsClientAuthRequired,
  clientCert: !values.tls
    ? undefined
    : typeof values.selectedTlsClientCertId === 'string' &&
        values.tlsClientAuthRequired &&
        values.selectedTlsClientCertId !== ADD_NEW
      ? { id: values.selectedTlsClientCertId }
      : values.selectedTlsClientCertId === ADD_NEW &&
          values.tlsClientAuthRequired
        ? {
            new: {
              name: values.newTlsCertPairName,
              certificate: values.newTlsClientCert,
              key: values.newTlsClientKey,
            },
          }
        : undefined,
})

export const applyTlSDatabase = (database: any, tlsSettings: any) => {
  const {
    useTls,
    verifyServerCert,
    servername,
    caCert,
    clientAuth,
    clientCert,
  } = tlsSettings
  if (!useTls) return

  database.tls = useTls
  database.tlsServername = servername
  database.verifyServerCert = !!verifyServerCert
  database.clientCert = clientCert

  if (!isUndefined(caCert?.new)) {
    database.caCert = {
      name: caCert?.new.name,
      certificate: caCert?.new.certificate,
    }
  }

  if (!isUndefined(caCert?.name)) {
    database.caCert = { id: caCert?.name }
  }

  if (clientAuth) {
    if (!isUndefined(clientCert?.new)) {
      database.clientCert = {
        name: clientCert.new.name,
        certificate: clientCert.new.certificate,
        key: clientCert.new.key,
      }
    }

    if (!isUndefined(clientCert?.id)) {
      database.clientCert = { id: clientCert.id }
    }
  }
}

export const applySSHDatabase = (
  database: any,
  values: DbConnectionInfo,
  isEditMode = false,
) => {
  const {
    ssh,
    sshPassType,
    sshHost,
    sshPort,
    sshPassword,
    sshUsername,
    sshPassphrase,
    sshPrivateKey,
    sshHostKeyFingerprint,
  } = values

  if (ssh) {
    database.ssh = true
    database.sshOptions = {
      host: sshHost,
      port: sshPort ? +sshPort : undefined,
      username: sshUsername,
    }

    const fingerprint = sshHostKeyFingerprint?.trim()
    if (fingerprint) {
      database.sshOptions.hostKeyFingerprint = fingerprint
    } else if (isEditMode) {
      database.sshOptions.hostKeyFingerprint = null
    }

    if (sshPassType === SshPassType.Password) {
      database.sshOptions.password = sshPassword
      database.sshOptions.passphrase = null
      database.sshOptions.privateKey = null
    }

    if (sshPassType === SshPassType.PrivateKey) {
      database.sshOptions.password = null
      database.sshOptions.passphrase = sshPassphrase
      database.sshOptions.privateKey = sshPrivateKey
    }
  }
}

export const getFormErrors = (values: DbConnectionInfo) => {
  const errs: FormikErrors<DbConnectionInfo> = {}

  if (!values.host) {
    errs.host = i18n.t(fieldDisplayNames.host)
  }
  if (!values.port) {
    errs.port = i18n.t(fieldDisplayNames.port)
  }

  if (
    values.tls &&
    values.verifyServerTlsCert &&
    values.selectedCaCertName === NO_CA_CERT
  ) {
    errs.selectedCaCertName = i18n.t(fieldDisplayNames.selectedCaCertName)
  }

  if (
    values.tls &&
    values.selectedCaCertName === ADD_NEW_CA_CERT &&
    values.newCaCertName === ''
  ) {
    errs.newCaCertName = i18n.t(fieldDisplayNames.newCaCertName)
  }

  if (
    values.tls &&
    values.selectedCaCertName === ADD_NEW_CA_CERT &&
    values.newCaCert === ''
  ) {
    errs.newCaCert = i18n.t(fieldDisplayNames.newCaCert)
  }

  if (values.tls && values.sni && values.servername === '') {
    errs.servername = i18n.t(fieldDisplayNames.servername)
  }

  if (
    values.tls &&
    values.tlsClientAuthRequired &&
    values.selectedTlsClientCertId === ADD_NEW
  ) {
    if (values.newTlsCertPairName === '') {
      errs.newTlsCertPairName = i18n.t(fieldDisplayNames.newTlsCertPairName)
    }
    if (values.newTlsClientCert === '') {
      errs.newTlsClientCert = i18n.t(fieldDisplayNames.newTlsClientCert)
    }
    if (values.newTlsClientKey === '') {
      errs.newTlsClientKey = i18n.t(fieldDisplayNames.newTlsClientKey)
    }
  }

  if (values.ssh) {
    if (!values.sshHost) {
      errs.sshHost = i18n.t(fieldDisplayNames.sshHost)
    }
    if (!values.sshPort) {
      errs.sshPort = i18n.t(fieldDisplayNames.sshPort)
    }
    if (!values.sshUsername) {
      errs.sshUsername = i18n.t(fieldDisplayNames.sshUsername)
    }
    if (
      values.sshPassType === SshPassType.PrivateKey &&
      !values.sshPrivateKey
    ) {
      errs.sshPrivateKey = i18n.t(fieldDisplayNames.sshPrivateKey)
    }
  }

  return errs
}

export const autoFillFormDetails = (
  content: string,
  initialValues: any,
  setInitialValues: (data: any) => void,
  instanceType: InstanceType,
): boolean => {
  try {
    const details = parseRedisUrl(content)

    if (!details) return false

    const getUpdatedInitialValues = () => {
      switch (instanceType) {
        case InstanceType.RedisEnterpriseCluster: {
          return {
            host: details.host || initialValues.host || 'localhost',
            port: `${details.port || initialValues.port || 9443}`,
            username: details.username || '',
            password: details.password || '',
          }
        }

        case InstanceType.Sentinel: {
          return getFormValues({
            host: details.host || initialValues.host || 'localhost',
            port: `${details.port || initialValues.port || 9443}`,
            username: details.username || '',
            password: details.password,
            tls: details.protocol === 'rediss',
          })
        }

        case InstanceType.Standalone: {
          return getFormValues({
            name: details.hostname || initialValues.name || 'localhost:6379',
            host: details.host || initialValues.host || 'localhost',
            port: `${details.port || initialValues.port || 9443}`,
            username: details.username || '',
            password: details.password,
            tls: details.protocol === 'rediss',
            db: details.dbNumber,
            ssh: false,
            sshPassType: SshPassType.Password,
          })
        }
        default: {
          return {}
        }
      }
    }
    setInitialValues(getUpdatedInitialValues())
    /*
     * autofill was successfull so return true
     */
    return true
  } catch (err) {
    /* The pasted content is not a connection URI so ignore. */
    return false
  }
}

export const getSubmitButtonContent = (
  errors: FormikErrors<DbConnectionInfo>,
  submitIsDisabled?: boolean,
) => {
  const maxErrorsCount = 5
  const errorsArr = Object.values(errors).map((err) => [
    err,
    <br key={err as string} />,
  ])

  if (errorsArr.length > maxErrorsCount) {
    errorsArr.splice(maxErrorsCount, errorsArr.length, ['...'])
  }
  return submitIsDisabled ? <span>{errorsArr}</span> : null
}

export const getFormValues = (instance?: Nullable<Record<string, any>>) => ({
  ...instance,
  host: instance?.host ?? (instance ? '' : DEFAULT_HOST),
  port: instance?.port?.toString() ?? (instance ? '' : DEFAULT_PORT),
  timeout: instance?.timeout
    ? toString(instance?.timeout / 1_000)
    : toString(DEFAULT_TIMEOUT / 1_000),
  name: instance?.name ?? (instance ? '' : DEFAULT_ALIAS),
  username: instance?.username ?? '',
  password: instance?.password ?? '',
  tls: instance?.tls ?? false,
  db: instance?.db,
  compressor: instance?.compressor ?? NONE,
  environment: instance?.environment ?? Environment.Unspecified,
  connectionFamily: instance?.connectionFamily ?? RedisConnectionFamily.Auto,
  modules: instance?.modules,
  showDb: !!instance?.db,
  forceStandalone: instance?.forceStandalone ?? false,
  showCompressor:
    instance && instance.compressor && instance.compressor !== NONE,
  sni: !!instance?.tlsServername,
  servername: instance?.tlsServername,
  newCaCert: '',
  newCaCertName: '',
  selectedCaCertName: instance?.caCert?.id ?? NO_CA_CERT,
  tlsClientAuthRequired: instance?.clientCert?.id ?? false,
  verifyServerTlsCert: instance?.verifyServerCert ?? false,
  newTlsCertPairName: '',
  selectedTlsClientCertId: instance?.clientCert?.id ?? ADD_NEW,
  newTlsClientCert: '',
  newTlsClientKey: '',
  sentinelMasterName: instance?.sentinelMaster?.name || '',
  sentinelMasterUsername: instance?.sentinelMaster?.username,
  sentinelMasterPassword: instance?.sentinelMaster?.password,
  ssh: instance?.ssh ?? false,
  sshPassType: instance?.sshOptions
    ? instance.sshOptions.privateKey
      ? SshPassType.PrivateKey
      : SshPassType.Password
    : SshPassType.Password,
  sshHost: instance?.sshOptions?.host ?? '',
  sshPort: instance?.sshOptions?.port ?? 22,
  sshUsername: instance?.sshOptions?.username ?? '',
  sshPassword: instance?.sshOptions?.password ?? '',
  sshPrivateKey: instance?.sshOptions?.privateKey ?? '',
  sshPassphrase: instance?.sshOptions?.passphrase ?? '',
  sshHostKeyFingerprint: instance?.sshOptions?.hostKeyFingerprint ?? '',
})
