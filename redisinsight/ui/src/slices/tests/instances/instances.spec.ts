import { AxiosError } from 'axios'
import { faker } from '@faker-js/faker'
import { cloneDeep, map, omit } from 'lodash'

import {
  cleanup,
  initialStateDefault,
  mockedStore,
} from 'uiSrc/utils/test-utils'
import { CustomErrorCodes, apiErrors } from 'uiSrc/constants'
import { apiService } from 'uiSrc/services'
import successMessages from 'uiSrc/components/notifications/success-messages'
import { checkRediStack } from 'uiSrc/utils'
import * as sshHostKey from 'uiSrc/utils/ssh-host-key/sshHostKey'
import { INFINITE_MESSAGES } from 'uiSrc/components/notifications/components'
import { setAppContextInitialState } from 'uiSrc/slices/app/context'
import { resetKeys } from 'uiSrc/slices/browser/keys'
import reducer, {
  initialState,
  instancesSelector,
  loadInstances,
  loadInstancesSuccess,
  loadInstancesFailure,
  fetchInstancesAction,
  createInstanceStandaloneAction,
  defaultInstanceChanging,
  defaultInstanceChangingSuccess,
  defaultInstanceChangingFailure,
  testConnection,
  testConnectionSuccess,
  testConnectionFailure,
  updateInstanceAction,
  deleteInstancesAction,
  setDefaultInstance,
  setDefaultInstanceSuccess,
  setDefaultInstanceFailure,
  checkConnectToInstanceAction,
  getDatabaseConfigInfo,
  getDatabaseConfigInfoSuccess,
  getDatabaseConfigInfoFailure,
  getDatabaseConfigInfoAction,
  changeInstanceAlias,
  changeInstanceAliasFailure,
  changeInstanceAliasSuccess,
  changeInstanceAliasAction,
  resetConnectedInstance,
  setEditedInstance,
  fetchEditedInstanceAction,
  setConnectedInstanceId,
  setConnectedInstance,
  setConnectedInstanceFailure,
  setConnectedInstanceSuccess,
  importInstancesFromFile,
  importInstancesFromFileSuccess,
  importInstancesFromFileFailure,
  resetImportInstances,
  importInstancesSelector,
  uploadInstancesFile,
  checkDatabaseIndexFailure,
  checkDatabaseIndexSuccess,
  checkDatabaseIndex,
  checkDatabaseIndexAction,
  setConnectedInfoInstance,
  setConnectedInfoInstanceSuccess,
  fetchConnectedInstanceAction,
  fetchConnectedInstanceInfoAction,
  testInstanceStandaloneAction,
  updateEditedInstance,
  exportInstancesAction,
  autoCreateAndConnectToInstanceAction,
  cloneInstanceAction,
  setConnectedInstanceDangerousCommands,
  resetConnectedInstanceDangerousCommands,
  fetchConnectedInstanceDangerousCommandsAction,
  connectedInstanceDangerousCommandsSelector,
  isArraySupportedSelector,
  withSshHostKeyPrompt,
} from '../../instances/instances'
import { Environment } from 'apiClient'
import {
  addErrorNotification,
  addInfiniteNotification,
  addMessageNotification,
  IAddInstanceErrorPayload,
} from '../../app/notifications'
import {
  ConnectionType,
  InitialStateInstances,
  Instance,
} from '../../interfaces'
import { loadMastersSentinel } from '../../instances/sentinel'

jest.mock('uiSrc/services', () => ({
  ...jest.requireActual('uiSrc/services'),
}))

let store: typeof mockedStore
let instances: Instance[]

beforeEach(() => {
  cleanup()
  store = cloneDeep(mockedStore)
  store.clearActions()

  instances = [
    {
      id: 'e37cc441-a4f2-402c-8bdb-fc2413cbbaff',
      version: '6.2.6',
      host: 'localhost',
      port: 6379,
      name: 'localhost',
      username: null,
      password: null,
      connectionType: ConnectionType.Standalone,
      nameFromProvider: null,
      modules: [],
      lastConnection: new Date('2021-04-22T09:03:56.917Z'),
      environment: Environment.Unspecified,
    },
    {
      id: 'a0db1bc8-a353-4c43-a856-b72f4811d2d4',
      host: 'localhost',
      port: 12000,
      name: 'oea123123',
      username: null,
      password: null,
      connectionType: ConnectionType.Standalone,
      nameFromProvider: null,
      modules: [],
      tls: {
        verifyServerCert: true,
        caCertId: '70b95d32-c19d-4311-bb24-e684af12cf15',
        clientCertPairId: '70b95d32-c19d-4311-b23b24-e684af12cf15',
      },
      environment: Environment.Unspecified,
    },
    {
      id: 'b83a3932-e95f-4f09-9d8a-55079f400186',
      version: '6.2.6',
      host: 'localhost',
      port: 5005,
      name: 'sentinel',
      username: null,
      password: null,
      connectionType: ConnectionType.Sentinel,
      nameFromProvider: null,
      lastConnection: new Date('2021-04-22T18:40:44.031Z'),
      modules: [],
      endpoints: [
        {
          host: 'localhost',
          port: 5005,
        },
        {
          host: '127.0.0.1',
          port: 5006,
        },
      ],
      sentinelMaster: {
        name: 'mymaster',
      },
      environment: Environment.Unspecified,
    },
  ]
})

describe('instances slice', () => {
  describe('reducer, actions and selectors', () => {
    it('should return the initial state on first run', () => {
      // Arrange
      const nextState = initialState

      // Act
      const result = reducer(undefined, { type: '' })

      // Assert
      expect(result).toEqual(nextState)
    })
  })

  describe('loadInstances', () => {
    it('should properly set loading = true', () => {
      // Arrange
      const state = {
        ...initialState,
        loading: true,
      }

      // Act
      const nextState = reducer(initialState, loadInstances())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('defaultInstanceChanging', () => {
    it('should properly set loading = true', () => {
      // Arrange

      const state = {
        ...initialState,
        loadingChanging: true,
      }

      // Act
      const nextState = reducer(initialState, defaultInstanceChanging())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('testConnection', () => {
    it('should properly set loading = true', () => {
      // Arrange

      const state = {
        ...initialState,
        loadingChanging: true,
      }

      // Act
      const nextState = reducer(initialState, testConnection())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('testConnectionSuccess', () => {
    it('should properly set loading = false', () => {
      // Arrange
      const prevState: InitialStateInstances = {
        ...initialState,
        loadingChanging: true,
      }
      const state = {
        ...initialState,
        loadingChanging: false,
      }

      // Act
      const nextState = reducer(prevState, testConnectionSuccess())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('testConnectionFailure', () => {
    it('should properly set the error', () => {
      // Arrange
      const data = 'some error'
      const state = {
        ...initialState,
        loadingChanging: false,
        errorChanging: data,
      }

      // Act
      const nextState = reducer(initialState, testConnectionFailure(data))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('changeInstanceAlias', () => {
    it('should properly set loading = true', () => {
      // Arrange

      const state = {
        ...initialState,
        loadingChanging: true,
        errorChanging: '',
      }

      // Act
      const nextState = reducer(initialState, changeInstanceAlias())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('changeInstanceAliasSuccess', () => {
    it('should properly set the state', () => {
      // Arrange
      const prevState: InitialStateInstances = {
        ...initialState,
        data: [instances[0], instances[1]],
      }
      const state = {
        ...initialState,
        loadingChanging: false,
        data: [{ ...instances[0], name: 'newAlias' }, instances[1]],
      }

      // Act
      const nextState = reducer(
        prevState,
        changeInstanceAliasSuccess({ id: instances[0].id, name: 'newAlias' }),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('changeInstanceAliasFailure', () => {
    it('should properly set the error', () => {
      // Arrange
      const data = 'some error'
      const state = {
        ...initialState,
        loadingChanging: false,
        errorChanging: data,
      }

      // Act
      const nextState = reducer(initialState, changeInstanceAliasFailure(data))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('loadInstancesSuccess', () => {
    it('should properly set the state with fetched data', () => {
      // Arrange

      const state = {
        ...initialState,
        loading: false,
        data: checkRediStack(instances),
      }

      // Act
      const nextState = reducer(initialState, loadInstancesSuccess(instances))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })

    it('should properly set the state with empty data', () => {
      // Arrange
      const data: any = []

      const state = {
        ...initialState,
        loading: false,
        data,
      }

      // Act
      const nextState = reducer(initialState, loadInstancesSuccess(data))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('loadInstancesFailure', () => {
    it('should properly set the error', () => {
      // Arrange
      const data = 'some error'
      const state = {
        ...initialState,
        loading: false,
        error: data,
        data: [],
      }

      // Act
      const nextState = reducer(initialState, loadInstancesFailure(data))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('getDatabaseConfigInfo', () => {
    it('should properly set state before fetch data', () => {
      // Arrange
      const state = {
        ...initialState,
      }

      // Act
      const nextState = reducer(initialState, getDatabaseConfigInfo())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('getDatabaseConfigInfoSuccess', () => {
    it('should properly set state after fetch data', () => {
      // Arrange
      const data = {
        version: '6.2',
        totalKeys: 10,
        usedMemory: 5,
        connectedClients: 1,
        opsPerSecond: 2,
        networkInKbps: 0,
        networkOutKbps: 0,
        cpuUsagePercentage: null,
      }
      const state = {
        ...initialState,
        instanceOverview: data,
      }

      // Act
      const nextState = reducer(
        initialState,
        getDatabaseConfigInfoSuccess(data),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('getDatabaseConfigInfoFailure', () => {
    it('should properly set error', () => {
      // Arrange
      const error = 'some error'
      const state = {
        ...initialState,
        error,
      }

      // Act
      const nextState = reducer(
        initialState,
        getDatabaseConfigInfoFailure(error),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setConnectedInstanceId', () => {
    it('should keep a loaded environment when the id does not change', () => {
      // Arrange
      const id = 'id'
      const loadedState: InitialStateInstances = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          id,
          isEnvironmentPending: false,
        },
      }

      // Act
      const nextState = reducer(loadedState, setConnectedInstanceId(id))

      // Assert
      expect(nextState.connectedInstance.isEnvironmentPending).toBe(false)
    })

    it('should mark the environment as pending when the id changes', () => {
      // Arrange
      const loadedState: InitialStateInstances = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          id: 'previous-id',
          isEnvironmentPending: false,
        },
      }

      // Act
      const nextState = reducer(loadedState, setConnectedInstanceId('next-id'))

      // Assert
      expect(nextState.connectedInstance.isEnvironmentPending).toBe(true)
    })

    it('should properly set "id"', () => {
      // Arrange
      const id = 'id'
      const state: InitialStateInstances = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          id,
          isEnvironmentPending: true,
        },
      }

      // Act
      const nextState = reducer(initialState, setConnectedInstanceId(id))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setConnectedInstance', () => {
    it('should properly set loading = "true"', () => {
      // Arrange
      const state: InitialStateInstances = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          loading: true,
          isEnvironmentPending: true,
        },
      }

      // Act
      const nextState = reducer(initialState, setConnectedInstance())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setConnectedInstanceSuccess', () => {
    it('should properly set error', () => {
      // Arrange
      const instance = { ...instances[1] }
      const state: InitialStateInstances = {
        ...initialState,
        connectedInstance: {
          ...instance,
          loading: false,
          isEnvironmentPending: false,
          isRediStack: false,
          isFreeDb: false,
          db: undefined,
        },
      }

      // Act
      const nextState = reducer(
        initialState,
        setConnectedInstanceSuccess(instance),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setConnectedInstanceFailure', () => {
    it('should keep the environment pending after a failed load', () => {
      // Arrange
      const pendingState: InitialStateInstances = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          loading: true,
          isEnvironmentPending: true,
        },
      }

      // Act
      const nextState = reducer(pendingState, setConnectedInstanceFailure())

      // Assert
      expect(nextState.connectedInstance.isEnvironmentPending).toBe(true)
    })

    it('should properly set loading = "false"', () => {
      // Arrange
      const state = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          loading: false,
        },
      }

      // Act
      const nextState = reducer(initialState, setConnectedInstanceFailure())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setConnectedInfoInstance', () => {
    it('should properly set initial state', () => {
      // Arrange
      const currentState = {
        ...initialState,
        instanceInfo: {
          version: '6.12.0',
          databases: 12,
          server: {},
        },
      }
      const state: InitialStateInstances = {
        ...initialState,
        instanceInfo: initialState.instanceInfo,
      }

      // Act
      const nextState = reducer(currentState, setConnectedInfoInstance())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setConnectedInfoInstanceSuccess', () => {
    it('should properly set state', () => {
      // Arrange
      const payload = {
        version: '6.12.0',
        databases: 12,
        server: {},
      }
      const state: InitialStateInstances = {
        ...initialState,
        instanceInfo: payload,
      }

      // Act
      const nextState = reducer(
        initialState,
        setConnectedInfoInstanceSuccess(payload),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setEditedInstance', () => {
    it('should properly set state', () => {
      // Arrange
      const data = instances[1]
      const state = {
        ...initialState,
        editedInstance: {
          ...initialState.editedInstance,
          data,
        },
      }

      // Act
      const nextState = reducer(initialState, setEditedInstance(data))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('updateEditedInstance', () => {
    it('should properly set state', () => {
      // Arrange
      const data = instances[1]
      const state = {
        ...initialState,
        editedInstance: {
          ...initialState.editedInstance,
          data,
        },
      }

      // Act
      const nextState = reducer(initialState, updateEditedInstance(data))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('importInstancesFromFile', () => {
    it('should properly set state', () => {
      // Arrange
      const state = {
        ...initialState.importInstances,
        loading: true,
        error: '',
      }

      // Act
      const nextState = reducer(initialState, importInstancesFromFile())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(importInstancesSelector(rootState)).toEqual(state)
    })
  })

  describe('importInstancesFromFileSuccess', () => {
    it('should properly set state', () => {
      // Arrange
      const mockedError = {
        statusCode: 400,
        message: 'message',
        error: 'error',
      }
      const data = {
        total: 3,
        fail: [{ index: 0, status: 'fail', errors: [mockedError] }],
        partial: [{ index: 2, status: 'fail', errors: [mockedError] }],
        success: [
          { index: 1, status: 'success', port: 1233, host: 'localhost' },
        ],
      }
      const state = {
        ...initialState.importInstances,
        loading: false,
        data,
      }

      // Act
      const nextState = reducer(
        initialState,
        importInstancesFromFileSuccess(data),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(importInstancesSelector(rootState)).toEqual(state)
    })
  })

  describe('importInstancesFromFileFailure', () => {
    it('should properly set state', () => {
      // Arrange
      const error = 'Some error'
      const state = {
        ...initialState.importInstances,
        loading: false,
        error,
      }

      // Act
      const nextState = reducer(
        initialState,
        importInstancesFromFileFailure(error),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(importInstancesSelector(rootState)).toEqual(state)
    })
  })

  describe('resetImportInstances', () => {
    it('should properly set state', () => {
      // Arrange
      const mockedError = {
        statusCode: 400,
        message: 'message',
        error: 'error',
      }
      const currentState = {
        ...initialState,
        importInstances: {
          ...initialState.importInstances,
          data: {
            total: 3,
            fail: [{ index: 0, status: 'fail', errors: [mockedError] }],
            partial: [{ index: 2, status: 'fail', errors: [mockedError] }],
            success: [
              { index: 1, status: 'success', port: 1233, host: 'localhost' },
            ],
          },
        },
      }

      const state = {
        ...initialState.importInstances,
      }

      // Act
      const nextState = reducer(currentState, resetImportInstances())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(importInstancesSelector(rootState)).toEqual(state)
    })
  })

  describe('checkDatabaseIndex', () => {
    it('should properly set state', () => {
      // Arrange
      const state = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          loading: true,
        },
      }

      // Act
      const nextState = reducer(initialState, checkDatabaseIndex())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('checkDatabaseIndexSuccess', () => {
    it('should properly set state', () => {
      // Arrange
      const state = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          loading: false,
          db: 5,
        },
      }

      // Act
      const nextState = reducer(initialState, checkDatabaseIndexSuccess(5))

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('checkDatabaseIndexFailure', () => {
    it('should properly set state', () => {
      // Arrange
      const state = {
        ...initialState,
        connectedInstance: {
          ...initialState.connectedInstance,
          loading: false,
        },
      }

      // Act
      const nextState = reducer(initialState, checkDatabaseIndexFailure())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: {
          instances: nextState,
        },
      })
      expect(instancesSelector(rootState)).toEqual(state)
    })
  })

  describe('setConnectedInstanceDangerousCommands', () => {
    it('should store commands in uppercase', () => {
      // Act
      const nextState = reducer(
        initialState,
        setConnectedInstanceDangerousCommands(['flushdb', 'KEYS', 'flushAll']),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: { instances: nextState },
      })
      expect(connectedInstanceDangerousCommandsSelector(rootState)).toEqual([
        'FLUSHDB',
        'KEYS',
        'FLUSHALL',
      ])
    })
  })

  describe('resetConnectedInstanceDangerousCommands', () => {
    it('should clear the list', () => {
      // Arrange
      const seeded = reducer(
        initialState,
        setConnectedInstanceDangerousCommands(['FLUSHDB']),
      )

      // Act
      const nextState = reducer(
        seeded,
        resetConnectedInstanceDangerousCommands(),
      )

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: { instances: nextState },
      })
      expect(connectedInstanceDangerousCommandsSelector(rootState)).toEqual([])
    })
  })

  describe('resetConnectedInstance', () => {
    it('also clears dangerousCommands so they do not leak across connections', () => {
      // Arrange
      const seeded = reducer(
        initialState,
        setConnectedInstanceDangerousCommands(['FLUSHDB']),
      )

      // Act
      const nextState = reducer(seeded, resetConnectedInstance())

      // Assert
      const rootState = Object.assign(initialStateDefault, {
        connections: { instances: nextState },
      })
      expect(connectedInstanceDangerousCommandsSelector(rootState)).toEqual([])
    })
  })

  describe('thunks', () => {
    describe('fetchInstances', () => {
      it('call both fetchInstances and loadInstancesSuccess when fetch is successed', async () => {
        // Arrange
        const responsePayload = { data: instances, status: 200 }

        apiService.get = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(fetchInstancesAction())

        // Assert
        const expectedActions = [
          loadInstances(),
          loadInstancesSuccess(responsePayload.data),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })

      it('call both fetchInstances and loadInstancesFailure when fetch is fail', async () => {
        // Arrange
        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.get = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(fetchInstancesAction())

        // Assert
        const expectedActions = [
          loadInstances(),
          loadInstancesFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('createInstanceStandaloneAction', () => {
      it('call both createInstanceStandaloneAction and defaultInstanceChangingSuccess when fetch is successed', async () => {
        // Arrange
        const requestData = {
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const responsePayload = { status: 201 }

        apiService.post = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          createInstanceStandaloneAction(requestData, jest.fn()),
        )

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          defaultInstanceChangingSuccess(),
          loadInstances(),
          addMessageNotification(
            successMessages.ADDED_NEW_INSTANCE(requestData.name),
          ),
        ]

        expect(store.getActions().splice(0, expectedActions.length)).toEqual(
          expectedActions,
        )
      })

      it('call both createInstanceStandaloneAction and defaultInstanceChangingFailure when fetch is fail', async () => {
        // Arrange
        const requestData = {
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(
          createInstanceStandaloneAction(requestData, () => ({})),
        )

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          defaultInstanceChangingFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })

      it('redirect to sentinel flow when user try connect to Sentinel like Stanalone createInstanceStandaloneAction', async () => {
        // Arrange
        const requestData = {
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          response: {
            status: 400,
            data: {
              message: errorMessage,
              error: apiErrors.SentinelParamsRequired,
            },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(
          createInstanceStandaloneAction(requestData, () => ({})),
        )

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          defaultInstanceChangingFailure(responsePayload.response.data.message),
          loadMastersSentinel(),
        ]

        expect(store.getActions().splice(0, 3)).toEqual(expectedActions)
      })

      it('should call proper actions on fail with errorCode=11_200 (Database already exists)', async () => {
        // Arrange
        const mockId = '123'
        const mockName = 'name'
        const requestData = {
          name: mockName,
          host: 'localhost',
          port: 6379,
        }

        const errorMessage = 'some error'
        const responsePayload = {
          response: {
            status: 500,
            data: {
              message: errorMessage,
              errorCode: CustomErrorCodes.DatabaseAlreadyExists,
              resource: {
                databaseId: mockId,
              },
            },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(createInstanceStandaloneAction(requestData))

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          resetKeys(),
          setAppContextInitialState(),
          setConnectedInstanceId(mockId),
          setDefaultInstance(),
          resetConnectedInstance(),
        ]
        expect(store.getActions().slice(0, expectedActions.length)).toEqual(
          expectedActions,
        )
      })
    })

    describe('deleteInstances', () => {
      it('call both deleteInstances and setDefaultInstanceSuccess when fetch is successed for only one instance', async () => {
        // Arrange
        const requestData = [instances[0]]

        const responsePayload = { status: 200 }

        apiService.delete = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(deleteInstancesAction(requestData))

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          setDefaultInstanceSuccess(),
          loadInstances(),
          addMessageNotification(
            successMessages.DELETE_INSTANCE(requestData[0].name ?? ''),
          ),
        ]

        const actions = store.getActions()
        // skip thunk action
        const testActions = [
          ...actions.slice(0, expectedActions.length - 1),
          actions[expectedActions.length],
        ]

        expect(testActions).toEqual(expectedActions)
      })

      it('call both deleteInstances and setDefaultInstanceSuccess when fetch is successed for several instances', async () => {
        // Arrange
        const requestData = instances.slice(0, 3)

        const responsePayload = { status: 200 }

        apiService.delete = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(deleteInstancesAction(requestData))

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          setDefaultInstanceSuccess(),
          loadInstances(),
          addMessageNotification(
            successMessages.DELETE_INSTANCES(map(requestData, 'name')),
          ),
        ]

        const actions = store.getActions()
        // skip thunk action
        const testActions = [
          ...actions.slice(0, expectedActions.length - 1),
          actions[expectedActions.length],
        ]

        expect(testActions).toEqual(expectedActions)
      })

      it('call both deleteInstances and setDefaultInstanceFailure when fetch is fail', async () => {
        // Arrange
        const requestData = instances.slice(0, 3)

        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.delete = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(deleteInstancesAction(requestData))

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          setDefaultInstanceFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('exportInstancesAction', () => {
      it('should call proper actions on success', async () => {
        // Arrange

        const responsePayload = { status: 200 }

        apiService.post = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          exportInstancesAction(map(instances, 'id'), true),
        )

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          setDefaultInstanceSuccess(),
        ]

        expect(store.getActions()).toEqual(expectedActions)
      })

      it('should call proper actions on fail', async () => {
        // Arrange
        const errorMessage = 'Some Error'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(
          exportInstancesAction(map(instances, 'id'), false),
        )

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          setDefaultInstanceFailure(errorMessage),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('updateInstance', () => {
      it('call both updateInstance and defaultInstanceChangingSuccess when fetch is successed', async () => {
        // Arrange
        const requestData = {
          id: '123',
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const responsePayload = { status: 201 }

        apiService.patch = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(updateInstanceAction(requestData))

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          defaultInstanceChangingSuccess(),
        ]

        expect(store.getActions().splice(0, 2)).toEqual(expectedActions)
      })

      it('call both updateInstance and defaultInstanceChangingFailure when fetch is fail', async () => {
        // Arrange
        const requestData = {
          id: '123',
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.patch = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(updateInstanceAction(requestData))

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          defaultInstanceChangingFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('checkConnectToInstance', () => {
      it('call both checkConnectToInstance and setDefaultInstanceSuccess when connection is successed', async () => {
        // Arrange
        const requestId = '123'

        const onSuccessAction = jest.fn()
        const onFailAction = jest.fn()

        const responsePayload = { status: 201 }

        apiService.get = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          checkConnectToInstanceAction(
            requestId,
            onSuccessAction,
            onFailAction,
          ),
        )

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          resetConnectedInstance(),
          setDefaultInstanceSuccess(),
        ]

        expect(store.getActions().splice(0, expectedActions.length)).toEqual(
          expectedActions,
        )
      })

      it('call both checkConnectToInstance and setDefaultInstanceFailure when fetch is fail', async () => {
        // Arrange
        const requestId = '123'

        const onSuccessAction = jest.fn()
        const onFailAction = jest.fn()

        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          instanceId: requestId,
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.get = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(
          checkConnectToInstanceAction(
            requestId,
            onSuccessAction,
            onFailAction,
          ),
        )

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          resetConnectedInstance(),
          setDefaultInstanceFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as IAddInstanceErrorPayload),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('getDatabaseConfigInfoAction', () => {
      it('succeed to get database config info', async () => {
        // Arrange
        const requestId = '123'
        const data = {
          databases: 1,
          server: {},
          modules: [],
          version: '6.52',
        }
        const responsePayload = { status: 200, data }

        apiService.get = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          getDatabaseConfigInfoAction(requestId, jest.fn()),
        )

        // Assert
        const expectedActions = [
          getDatabaseConfigInfo(),
          getDatabaseConfigInfoSuccess(data),
        ]

        expect(store.getActions()).toEqual(expectedActions)
      })

      it('failed to get database config info', async () => {
        // Arrange
        const requestId = '123'
        const errorMessage = 'Something was wrong!'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.get = jest.fn().mockRejectedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          getDatabaseConfigInfoAction(requestId, jest.fn(), jest.fn()),
        )

        // Assert
        const expectedActions = [
          getDatabaseConfigInfo(),
          getDatabaseConfigInfoFailure(errorMessage),
        ]

        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('fetchConnectedInstanceInfoAction', () => {
      it('succeed to get database instance info', async () => {
        // Arrange
        const requestId = '123'
        const data = {
          databases: 12,
          server: {},
          modules: [],
          version: '6.52',
        }
        const responsePayload = { status: 200, data }

        apiService.get = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          fetchConnectedInstanceInfoAction(requestId, jest.fn()),
        )

        // Assert
        const expectedActions = [
          setConnectedInfoInstance(),
          setConnectedInfoInstanceSuccess(data),
        ]

        expect(store.getActions()).toEqual(expectedActions)
      })

      it('failed to get database config info', async () => {
        // Arrange
        const requestId = '123'
        const errorMessage = 'Something was wrong!'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.get = jest.fn().mockRejectedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          fetchConnectedInstanceInfoAction(requestId, jest.fn()),
        )

        // Assert
        const expectedActions = [setConnectedInfoInstance()]

        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('fetchConnectedInstanceAction', () => {
      it('dispatches setConnectedInstanceDangerousCommands after a successful connect', async () => {
        // Arrange
        const instanceData = instances[0]
        const dangerousCommands = ['FLUSHDB', 'FLUSHALL']

        apiService.get = jest.fn().mockImplementation((url: string) => {
          if (url.endsWith('/dangerous-commands')) {
            return Promise.resolve({ status: 200, data: dangerousCommands })
          }
          return Promise.resolve({ status: 200, data: instanceData })
        })

        // Act
        await store.dispatch<any>(fetchConnectedInstanceAction(instanceData.id))
        // Flush microtasks so the fire-and-forget dangerous-commands thunk resolves.
        await Promise.resolve()
        await Promise.resolve()

        // Assert
        expect(store.getActions()).toEqual(
          expect.arrayContaining([
            setDefaultInstance(),
            setConnectedInstance(),
            setConnectedInstanceSuccess(instanceData),
            setDefaultInstanceSuccess(),
            setConnectedInstanceDangerousCommands(dangerousCommands),
          ]),
        )
      })

      it('dispatches setConnectedInstanceFailure when fetch fails', async () => {
        const errorMessage = 'Not Found!'
        const responsePayload = {
          response: {
            status: 404,
            data: { message: errorMessage },
          },
        }
        apiService.get = jest.fn().mockRejectedValue(responsePayload)

        await store.dispatch<any>(fetchConnectedInstanceAction(instances[0].id))

        expect(store.getActions()).toEqual(
          expect.arrayContaining([
            setDefaultInstance(),
            setConnectedInstance(),
            setConnectedInstanceFailure(),
            setDefaultInstanceFailure(errorMessage),
            addErrorNotification(responsePayload as AxiosError),
          ]),
        )
      })
    })

    describe('changeInstanceAliasAction', () => {
      const requestPayload = {
        id: 'e37cc441-a4f2-402c-8bdb-fc2413cbbaff',
        name: 'newAlias',
      }
      it('succeed to change database alias', async () => {
        // Arrange
        const data = {
          oldName: 'databaseAlias',
          newName: 'newAlias',
        }
        const responsePayload = { status: 200, data }
        apiService.patch = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          changeInstanceAliasAction(requestPayload.id, requestPayload.name),
        )

        // Assert
        const expectedActions = [
          changeInstanceAlias(),
          changeInstanceAliasSuccess(requestPayload),
        ]

        expect(store.getActions()).toEqual(expectedActions)
      })
      it('failed to change database alias', async () => {
        // Arrange
        const errorMessage = 'Not Found!'
        const responsePayload = {
          response: {
            status: 404,
            data: { message: errorMessage },
          },
        }
        apiService.patch = jest.fn().mockRejectedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          changeInstanceAliasAction(requestPayload.id, requestPayload.name),
        )

        // Assert
        const expectedActions = [
          changeInstanceAlias(),
          changeInstanceAliasFailure(errorMessage),
          addErrorNotification(responsePayload as AxiosError),
        ]

        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('fetchEditedInstanceAction', () => {
      it('call both setEditedInstance and setDefaultInstanceSuccess when fetch is successed', async () => {
        // Arrange
        const editedInstance = {
          id: 'instanceId',
          host: '1',
          port: 1,
          modules: [],
        }
        const data = instances[1]
        const responsePayload = { data, status: 200 }

        apiService.get = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(fetchEditedInstanceAction(editedInstance))

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          setEditedInstance(editedInstance),
          updateEditedInstance(responsePayload.data),
          setDefaultInstanceSuccess(),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })

      it('call both setDefaultInstance and setDefaultInstanceFailure when fetch is fail', async () => {
        // Arrange
        const editedInstance = {
          id: 'instanceId',
          host: '1',
          port: 1,
          modules: [],
        }
        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.get = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(fetchEditedInstanceAction(editedInstance))

        // Assert
        const expectedActions = [
          setDefaultInstance(),
          setEditedInstance(editedInstance),
          setEditedInstance(null),
          setConnectedInstanceFailure(),
          setDefaultInstanceFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('checkDatabaseIndexAction', () => {
      it('should call proper actions on success', async () => {
        // Arrange
        const id = 'instanceId'
        const index = 3
        const responsePayload = { status: 200 }

        apiService.get = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(checkDatabaseIndexAction(id, index))

        // Assert
        const expectedActions = [
          checkDatabaseIndex(),
          checkDatabaseIndexSuccess(index),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })

      it('should call proper actions on fail', async () => {
        // Arrange
        const id = 'instanceId'
        const errorMessage = 'some error'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.get = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(checkDatabaseIndexAction(id, 3))

        // Assert
        const expectedActions = [
          checkDatabaseIndex(),
          checkDatabaseIndexFailure(),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('uploadInstancesFile', () => {
      it('should call proper actions on success', async () => {
        // Arrange
        const formData = new FormData()
        const mockedError = {
          statusCode: 400,
          message: 'message',
          error: 'error',
        }
        const data = {
          total: 3,
          fail: [{ index: 0, status: 'fail', errors: [mockedError] }],
          partial: [{ index: 2, status: 'fail', errors: [mockedError] }],
          success: [
            { index: 1, status: 'success', port: 1233, host: 'localhost' },
          ],
        }

        const responsePayload = { data, status: 200 }

        apiService.post = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(uploadInstancesFile(formData))

        // Assert
        const expectedActions = [
          importInstancesFromFile(),
          importInstancesFromFileSuccess(responsePayload.data),
        ]
        const actions = store.getActions()
        // skip thunk action
        const testActions = [
          ...actions.slice(0, expectedActions.length - 1),
          actions[expectedActions.length],
        ]

        expect(testActions).toEqual(expectedActions)
      })

      it('should call proper actions on fail', async () => {
        // Arrange
        const formData = new FormData()
        const errorMessage = 'Some error'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(uploadInstancesFile(formData))

        // Assert
        const expectedActions = [
          importInstancesFromFile(),
          importInstancesFromFileFailure(responsePayload.response.data.message),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('testInstanceStandaloneAction', () => {
      it('call axios with proper url with id', async () => {
        // Arrange
        const requestData = {
          id: '123',
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        apiService.post = jest.fn()

        // Act
        await store.dispatch<any>(testInstanceStandaloneAction(requestData))

        expect(apiService.post).toBeCalledWith(
          'databases/test/123',
          omit(requestData, 'id'),
        )
      })

      it('call axios with proper url with id', async () => {
        // Arrange
        const requestData = {
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        apiService.post = jest.fn()

        // Act
        await store.dispatch<any>(testInstanceStandaloneAction(requestData))

        expect(apiService.post).toBeCalledWith('databases/test', requestData)
      })

      it('call proper actions on success', async () => {
        // Arrange
        const requestData = {
          id: '123',
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const responsePayload = { status: 201 }

        apiService.post = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(testInstanceStandaloneAction(requestData))

        // Assert
        const expectedActions = [
          testConnection(),
          testConnectionSuccess(),
          addMessageNotification(successMessages.TEST_CONNECTION()),
        ]

        expect(store.getActions().splice(0, 3)).toEqual(expectedActions)
      })

      it('should call proper actions on fail', async () => {
        // Arrange
        const requestData = {
          id: '123',
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const errorMessage = 'some error'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(testInstanceStandaloneAction(requestData))

        // Assert
        const expectedActions = [
          testConnection(),
          testConnectionFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('autoCreateAndConnectToInstanceAction', () => {
      it('call proper actions on success', async () => {
        // Arrange
        const mockId = '123'
        const mockName = 'name'
        const requestData = {
          name: mockName,
          host: 'localhost',
          port: 6379,
        }

        const responsePayload = {
          status: 201,
          data: { id: mockId, name: mockName },
        }

        apiService.post = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(
          autoCreateAndConnectToInstanceAction(requestData),
        )

        // Assert
        const expectedActions = [
          addInfiniteNotification(INFINITE_MESSAGES.AUTO_CREATING_DATABASE()),
          resetKeys(),
          setAppContextInitialState(),
          setConnectedInstanceId(mockId),
          setDefaultInstance(),
          resetConnectedInstance(),
        ]

        expect(store.getActions().slice(0, expectedActions.length)).toEqual(
          expectedActions,
        )
      })

      it('should call proper actions on fail with errorCode=11_200 (Database already exists)', async () => {
        // Arrange
        const mockId = '123'
        const mockName = 'name'
        const requestData = {
          name: mockName,
          host: 'localhost',
          port: 6379,
        }

        const errorMessage = 'some error'
        const responsePayload = {
          response: {
            status: 500,
            data: {
              message: errorMessage,
              errorCode: CustomErrorCodes.DatabaseAlreadyExists,
              resource: {
                databaseId: mockId,
              },
            },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(
          autoCreateAndConnectToInstanceAction(requestData),
        )

        // Assert
        const expectedActions = [
          addInfiniteNotification(INFINITE_MESSAGES.AUTO_CREATING_DATABASE()),
          resetKeys(),
          setAppContextInitialState(),
          setConnectedInstanceId(mockId),
          setDefaultInstance(),
          resetConnectedInstance(),
        ]
        expect(store.getActions().slice(0, expectedActions.length)).toEqual(
          expectedActions,
        )
      })
    })

    describe('cloneInstanceAction', () => {
      it('call proper actions on success', async () => {
        // Arrange
        const mockId = '123'
        const mockName = 'name'
        const requestData = {
          id: mockId,
          name: mockName,
          timeout: 45_000,
        }

        const responsePayload = { status: 201, data: { name: mockName } }

        apiService.post = jest.fn().mockResolvedValue(responsePayload)

        // Act
        await store.dispatch<any>(cloneInstanceAction(requestData))

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          defaultInstanceChangingSuccess(),
          loadInstances(),
          addMessageNotification(
            successMessages.ADDED_NEW_INSTANCE(requestData.name),
          ),
        ]

        expect(store.getActions().slice(0, expectedActions.length)).toEqual(
          expectedActions,
        )
      })
      it('call both createInstanceStandaloneAction and defaultInstanceChangingFailure when fetch is fail', async () => {
        // Arrange
        const requestData = {
          name: 'db',
          host: 'localhost',
          port: 6379,
        }

        const errorMessage =
          'Could not connect to aoeu:123, please check the connection details.'
        const responsePayload = {
          response: {
            status: 500,
            data: { message: errorMessage },
          },
        }

        apiService.post = jest.fn().mockRejectedValueOnce(responsePayload)

        // Act
        await store.dispatch<any>(cloneInstanceAction(requestData, () => ({})))

        // Assert
        const expectedActions = [
          defaultInstanceChanging(),
          defaultInstanceChangingFailure(responsePayload.response.data.message),
          addErrorNotification(responsePayload as AxiosError),
        ]
        expect(store.getActions()).toEqual(expectedActions)
      })
    })

    describe('fetchConnectedInstanceDangerousCommandsAction', () => {
      it('dispatches setConnectedInstanceDangerousCommands on success', async () => {
        // Arrange
        const data = ['FLUSHDB', 'KEYS']
        apiService.get = jest.fn().mockResolvedValue({ status: 200, data })

        // Act
        const onSuccess = jest.fn()
        await store.dispatch<any>(
          fetchConnectedInstanceDangerousCommandsAction('db-1', onSuccess),
        )

        // Assert
        expect(store.getActions()).toEqual([
          setConnectedInstanceDangerousCommands(data),
        ])
        expect(onSuccess).toHaveBeenCalledWith(data)
      })

      it('calls onFailAction and dispatches nothing on error', async () => {
        // Arrange
        apiService.get = jest.fn().mockRejectedValue(new Error('boom'))

        // Act
        const onFail = jest.fn()
        await store.dispatch<any>(
          fetchConnectedInstanceDangerousCommandsAction(
            'db-1',
            undefined,
            onFail,
          ),
        )

        // Assert
        expect(store.getActions()).toEqual([])
        expect(onFail).toHaveBeenCalled()
      })
    })

    describe('isArraySupportedSelector', () => {
      const buildRootState = (version: string) =>
        Object.assign(cloneDeep(initialStateDefault), {
          connections: {
            instances: {
              ...initialState,
              instanceOverview: {
                ...initialState.instanceOverview,
                version,
              },
            },
          },
        })

      it('returns false when version is empty', () => {
        expect(isArraySupportedSelector(buildRootState(''))).toBe(false)
      })

      it('returns false for versions below 8.8', () => {
        expect(isArraySupportedSelector(buildRootState('7.4.0'))).toBe(false)
        expect(isArraySupportedSelector(buildRootState('8.0.0'))).toBe(false)
        expect(isArraySupportedSelector(buildRootState('8.7.99'))).toBe(false)
      })

      it('returns true for 8.8.0 and above', () => {
        expect(isArraySupportedSelector(buildRootState('8.8'))).toBe(true)
        expect(isArraySupportedSelector(buildRootState('8.8.0'))).toBe(true)
        expect(isArraySupportedSelector(buildRootState('8.8.5'))).toBe(true)
        expect(isArraySupportedSelector(buildRootState('9.0.0'))).toBe(true)
      })
    })
  })
  describe('SSH host key', () => {
    let askToTrust: jest.SpyInstance

    const buildResource = () => ({
      host: faker.internet.ip(),
      port: faker.internet.port(),
      keyType: faker.helpers.arrayElement(['ssh-ed25519', 'ssh-rsa']),
      fingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
      expectedFingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
    })

    const buildRejection = (
      errorCode: CustomErrorCodes,
      resource = buildResource(),
    ) => ({
      response: { status: 400, data: { errorCode, resource } },
    })

    const sshOptions = {
      host: faker.internet.domainName(),
      port: faker.internet.port(),
      username: faker.internet.userName(),
    }

    const buildSshInstance = (): Instance =>
      ({
        name: faker.word.noun(),
        host: faker.internet.domainName(),
        port: faker.internet.port(),
        ssh: true,
        sshOptions: { ...sshOptions },
      }) as Instance

    const fingerprintOf = (resource: { fingerprint: string }) => ({
      ...sshOptions,
      hostKeyFingerprint: resource.fingerprint,
    })

    const hasNotification = () =>
      store
        .getActions()
        .some((action) => action.type === addErrorNotification.type)

    beforeEach(() => {
      askToTrust = jest.spyOn(sshHostKey, 'askToTrustSshHostKey')
    })

    afterEach(() => {
      askToTrust.mockRestore()
    })

    describe('withSshHostKeyPrompt', () => {
      it('sets hostKeyPrompt on a copy', () => {
        const payload = buildSshInstance()
        const result = withSshHostKeyPrompt(payload)

        expect(result.sshOptions?.hostKeyPrompt).toBe(true)
        expect(payload.sshOptions?.hostKeyPrompt).toBeUndefined()
        expect(result).not.toBe(payload)
      })

      it('leaves a payload without sshOptions unchanged', () => {
        const payload = { name: faker.word.noun(), sshOptions: undefined }

        expect(withSshHostKeyPrompt(payload)).toEqual(payload)
      })
    })

    describe.each([
      [CustomErrorCodes.SshHostKeyUnknown],
      [CustomErrorCodes.SshHostKeyChanged],
    ])('createInstanceStandaloneAction with code %s', (code) => {
      it('sends hostKeyPrompt, retries with the fingerprint on Trust', async () => {
        const resource = buildResource()
        const onSuccess = jest.fn()
        const onTrusted = jest.fn()
        askToTrust.mockResolvedValue(true)
        apiService.get = jest.fn().mockResolvedValue({ status: 200, data: [] })
        apiService.post = jest
          .fn()
          .mockRejectedValueOnce(buildRejection(code, resource))
          .mockResolvedValueOnce({ status: 201, data: { id: 'new' } })

        await store.dispatch<any>(
          createInstanceStandaloneAction(
            buildSshInstance(),
            undefined,
            onSuccess,
            onTrusted,
          ),
        )

        const calls = (apiService.post as jest.Mock).mock.calls
        expect(calls[0][1].sshOptions.hostKeyPrompt).toBe(true)
        expect(calls[1][1].sshOptions.hostKeyFingerprint).toBe(
          resource.fingerprint,
        )
        expect(onTrusted).toHaveBeenCalledWith(resource.fingerprint)
        expect(onSuccess).toHaveBeenCalledWith('new')
        expect(hasNotification()).toBe(false)
      })

      it('fails without a notification or retry on Cancel', async () => {
        askToTrust.mockResolvedValue(false)
        apiService.post = jest.fn().mockRejectedValue(buildRejection(code))

        await store.dispatch<any>(
          createInstanceStandaloneAction(buildSshInstance()),
        )

        expect(apiService.post).toHaveBeenCalledTimes(1)
        expect(store.getActions()).toContainEqual(
          defaultInstanceChangingFailure(''),
        )
        expect(hasNotification()).toBe(false)
      })

      it('does not prompt twice when the retry is rejected', async () => {
        askToTrust.mockResolvedValue(true)
        apiService.post = jest.fn().mockRejectedValue(buildRejection(code))

        await store.dispatch<any>(
          createInstanceStandaloneAction(buildSshInstance()),
        )

        expect(apiService.post).toHaveBeenCalledTimes(2)
        expect(askToTrust).toHaveBeenCalledTimes(1)
        expect(hasNotification()).toBe(true)
      })

      it('connects to the existing database when the retry hits DatabaseAlreadyExists', async () => {
        const databaseId = faker.string.uuid()
        askToTrust.mockResolvedValue(true)
        apiService.get = jest.fn().mockResolvedValue({ status: 200, data: [] })
        apiService.post = jest
          .fn()
          .mockRejectedValueOnce(buildRejection(code))
          .mockRejectedValueOnce({
            response: {
              status: 409,
              data: {
                errorCode: CustomErrorCodes.DatabaseAlreadyExists,
                resource: { databaseId },
              },
            },
          })

        await store.dispatch<any>(
          createInstanceStandaloneAction(buildSshInstance()),
        )

        expect(store.getActions()).toContainEqual(
          setConnectedInstanceId(databaseId),
        )
        expect(hasNotification()).toBe(false)
      })

      it('redirects to the Sentinel flow when the retry needs Sentinel params', async () => {
        const onRedirectToSentinel = jest.fn()
        askToTrust.mockResolvedValue(true)
        apiService.post = jest
          .fn()
          .mockRejectedValueOnce(buildRejection(code))
          .mockRejectedValueOnce({
            response: {
              status: 400,
              data: { error: apiErrors.SentinelParamsRequired },
            },
          })
          .mockResolvedValueOnce({ status: 200, data: [] })

        await store.dispatch<any>(
          createInstanceStandaloneAction(
            buildSshInstance(),
            onRedirectToSentinel,
          ),
        )

        expect(store.getActions()).toContainEqual(loadMastersSentinel())
        expect(onRedirectToSentinel).toHaveBeenCalled()
        expect(hasNotification()).toBe(false)
      })
    })

    describe.each([
      ['new', undefined, 'databases/test'],
      ['existing', 'abc', 'databases/test/abc'],
    ])('testInstanceStandaloneAction %s', (_label, id, url) => {
      it('sends hostKeyPrompt and retries with the fingerprint on Trust', async () => {
        const resource = buildResource()
        const onTrusted = jest.fn()
        askToTrust.mockResolvedValue(true)
        apiService.post = jest
          .fn()
          .mockRejectedValueOnce(
            buildRejection(CustomErrorCodes.SshHostKeyChanged, resource),
          )
          .mockResolvedValueOnce({ status: 200 })

        await store.dispatch<any>(
          testInstanceStandaloneAction(
            { ...buildSshInstance(), id },
            undefined,
            onTrusted,
          ),
        )

        const calls = (apiService.post as jest.Mock).mock.calls
        expect(calls[0][0]).toBe(url)
        expect(calls[0][1].sshOptions.hostKeyPrompt).toBe(true)
        expect(calls[1][1].sshOptions).toMatchObject(fingerprintOf(resource))
        expect(onTrusted).toHaveBeenCalledWith(resource.fingerprint)
        expect(store.getActions()).toContainEqual(testConnectionSuccess())
      })

      it('fails without a notification or retry on Cancel', async () => {
        askToTrust.mockResolvedValue(false)
        apiService.post = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyUnknown))

        await store.dispatch<any>(
          testInstanceStandaloneAction({ ...buildSshInstance(), id }),
        )

        expect(apiService.post).toHaveBeenCalledTimes(1)
        expect(store.getActions()).toContainEqual(testConnectionFailure(''))
        expect(hasNotification()).toBe(false)
      })

      it('does not prompt twice when the retry is rejected', async () => {
        askToTrust.mockResolvedValue(true)
        apiService.post = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyUnknown))

        await store.dispatch<any>(
          testInstanceStandaloneAction({ ...buildSshInstance(), id }),
        )

        expect(askToTrust).toHaveBeenCalledTimes(1)
        expect(hasNotification()).toBe(true)
      })
    })

    describe('updateInstanceAction', () => {
      it('sends hostKeyPrompt and retries with the fingerprint on Trust', async () => {
        const resource = buildResource()
        const onSuccess = jest.fn()
        askToTrust.mockResolvedValue(true)
        apiService.patch = jest
          .fn()
          .mockRejectedValueOnce(
            buildRejection(CustomErrorCodes.SshHostKeyUnknown, resource),
          )
          .mockResolvedValueOnce({ status: 200 })

        await store.dispatch<any>(
          updateInstanceAction({ ...buildSshInstance(), id: '1' }, onSuccess),
        )

        const calls = (apiService.patch as jest.Mock).mock.calls
        expect(calls[0][1].sshOptions.hostKeyPrompt).toBe(true)
        expect(calls[1][1].sshOptions.hostKeyFingerprint).toBe(
          resource.fingerprint,
        )
        expect(onSuccess).toHaveBeenCalled()
      })

      it('fails without a notification on Cancel and does not loop', async () => {
        askToTrust.mockResolvedValue(false)
        apiService.patch = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyUnknown))

        await store.dispatch<any>(
          updateInstanceAction({ ...buildSshInstance(), id: '1' }),
        )

        expect(apiService.patch).toHaveBeenCalledTimes(1)
        expect(store.getActions()).toContainEqual(
          defaultInstanceChangingFailure(''),
        )
        expect(hasNotification()).toBe(false)
      })

      it('shows the error when the retry is rejected', async () => {
        askToTrust.mockResolvedValue(true)
        apiService.patch = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyChanged))

        await store.dispatch<any>(
          updateInstanceAction({ ...buildSshInstance(), id: '1' }),
        )

        expect(askToTrust).toHaveBeenCalledTimes(1)
        expect(hasNotification()).toBe(true)
      })
    })

    describe('cloneInstanceAction', () => {
      it('sends hostKeyPrompt and retries with the fingerprint on Trust', async () => {
        const resource = buildResource()
        askToTrust.mockResolvedValue(true)
        apiService.post = jest
          .fn()
          .mockRejectedValueOnce(
            buildRejection(CustomErrorCodes.SshHostKeyChanged, resource),
          )
          .mockResolvedValueOnce({
            status: 201,
            data: { name: faker.word.noun() },
          })

        await store.dispatch<any>(
          cloneInstanceAction({ ...buildSshInstance(), id: '1' }),
        )

        const calls = (apiService.post as jest.Mock).mock.calls
        expect(calls[0][1].sshOptions.hostKeyPrompt).toBe(true)
        expect(calls[1][1].sshOptions.hostKeyFingerprint).toBe(
          resource.fingerprint,
        )
      })

      it('fails without a notification on Cancel', async () => {
        askToTrust.mockResolvedValue(false)
        apiService.post = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyChanged))

        await store.dispatch<any>(
          cloneInstanceAction({ ...buildSshInstance(), id: '1' }),
        )

        expect(apiService.post).toHaveBeenCalledTimes(1)
        expect(hasNotification()).toBe(false)
      })

      it('shows the error when the retry is rejected', async () => {
        askToTrust.mockResolvedValue(true)
        apiService.post = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyChanged))

        await store.dispatch<any>(
          cloneInstanceAction({ ...buildSshInstance(), id: '1' }),
        )

        expect(askToTrust).toHaveBeenCalledTimes(1)
        expect(hasNotification()).toBe(true)
      })
    })

    describe('checkConnectToInstanceAction', () => {
      it.each([
        [CustomErrorCodes.SshHostKeyChanged],
        [CustomErrorCodes.SshHostKeyUnknown],
      ])(
        'pins the fingerprint with a PATCH and reconnects on Trust (code %s)',
        async (code) => {
          const resource = buildResource()
          const onSuccess = jest.fn()
          askToTrust.mockResolvedValue(true)
          apiService.get = jest
            .fn()
            .mockRejectedValueOnce(buildRejection(code, resource))
            .mockResolvedValueOnce({ status: 200 })
          apiService.patch = jest.fn().mockResolvedValue({ status: 200 })

          await store.dispatch<any>(
            checkConnectToInstanceAction('1', onSuccess),
          )

          expect(apiService.patch).toHaveBeenCalledWith('databases/1', {
            sshOptions: { hostKeyFingerprint: resource.fingerprint },
          })
          expect(apiService.get).toHaveBeenCalledTimes(2)
          expect(
            JSON.stringify((apiService.get as jest.Mock).mock.calls),
          ).not.toContain('hostKeyPrompt')
          expect(onSuccess).toHaveBeenCalledWith('1')
          expect(hasNotification()).toBe(false)
        },
      )

      it('dispatches setDefaultInstanceSuccess after the reconnect on Trust', async () => {
        askToTrust.mockResolvedValue(true)
        apiService.get = jest
          .fn()
          .mockRejectedValueOnce(
            buildRejection(CustomErrorCodes.SshHostKeyUnknown),
          )
          .mockResolvedValueOnce({ status: 200 })
        apiService.patch = jest.fn().mockResolvedValue({ status: 200 })

        await store.dispatch<any>(checkConnectToInstanceAction('1', jest.fn()))

        expect(store.getActions()).toContainEqual(setDefaultInstanceSuccess())
      })

      it('calls onFailAction without a notification or loading on Cancel', async () => {
        const onFail = jest.fn()
        askToTrust.mockResolvedValue(false)
        apiService.get = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyChanged))
        apiService.patch = jest.fn()

        await store.dispatch<any>(
          checkConnectToInstanceAction('1', jest.fn(), onFail),
        )

        expect(onFail).toHaveBeenCalled()
        expect(apiService.patch).not.toHaveBeenCalled()
        expect(apiService.get).toHaveBeenCalledTimes(1)
        expect(store.getActions()).toContainEqual(setDefaultInstanceFailure(''))
        expect(hasNotification()).toBe(false)
      })

      it('runs the failure path when the PATCH fails', async () => {
        const onFail = jest.fn()
        askToTrust.mockResolvedValue(true)
        apiService.get = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyChanged))
        apiService.patch = jest
          .fn()
          .mockRejectedValue({ response: { status: 500, data: {} } })

        await store.dispatch<any>(
          checkConnectToInstanceAction('1', jest.fn(), onFail),
        )

        expect(apiService.get).toHaveBeenCalledTimes(1)
        expect(onFail).toHaveBeenCalled()
        expect(hasNotification()).toBe(true)
      })

      it('does not prompt twice when the reconnect is rejected', async () => {
        const onFail = jest.fn()
        askToTrust.mockResolvedValue(true)
        apiService.get = jest
          .fn()
          .mockRejectedValue(buildRejection(CustomErrorCodes.SshHostKeyChanged))
        apiService.patch = jest.fn().mockResolvedValue({ status: 200 })

        await store.dispatch<any>(
          checkConnectToInstanceAction('1', jest.fn(), onFail),
        )

        expect(askToTrust).toHaveBeenCalledTimes(1)
        expect(onFail).toHaveBeenCalledTimes(1)
        expect(hasNotification()).toBe(true)
      })
    })
  })
})
