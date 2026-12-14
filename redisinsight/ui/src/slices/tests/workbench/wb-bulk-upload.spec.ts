import { cloneDeep } from 'lodash'
import { AxiosError } from 'axios'
import { cleanup, mockedStore } from 'uiSrc/utils/test-utils'
import { IBulkActionOverview } from 'uiSrc/slices/interfaces'
import { apiService } from 'uiSrc/services'

import {
  addErrorNotification,
  addMessageNotification,
} from 'uiSrc/slices/app/notifications'
import successMessages from 'uiSrc/components/notifications/success-messages'
import { getFileNameFromPath } from 'uiSrc/utils/pathUtil'
import reducer, {
  initialState,
  uploadDataBulk,
  uploadDataBulkSuccess,
  uploadDataBulkFailed,
  uploadDataBulkAction,
} from '../../workbench/wb-bulk-upload'

let store: typeof mockedStore
beforeEach(() => {
  cleanup()
  store = cloneDeep(mockedStore)
  store.clearActions()
})

describe('wb-bulk-upload slice', () => {
  it('should return the initial state on first run', () => {
    expect(reducer(undefined, { type: '' })).toEqual(initialState)
  })

  it('should add the path to pathsInProgress on uploadDataBulk', () => {
    const path = 'data/data'

    const nextState = reducer(initialState, uploadDataBulk(path))

    expect(nextState.pathsInProgress).toEqual([path])
  })

  it.each([
    ['uploadDataBulkSuccess', uploadDataBulkSuccess],
    ['uploadDataBulkFailed', uploadDataBulkFailed],
  ])('should remove the path from pathsInProgress on %s', (_, action) => {
    const path = 'data/data'
    const currentState = { pathsInProgress: [path, 'other/path'] }

    const nextState = reducer(currentState, action(path))

    expect(nextState.pathsInProgress).toEqual(['other/path'])
  })

  describe('uploadDataBulkAction', () => {
    it('succeed to upload data', async () => {
      const instanceId = '1'
      const path = 'data/data'
      const data = {}
      apiService.post = jest.fn().mockResolvedValue({ status: 200, data })

      await store.dispatch<any>(uploadDataBulkAction(instanceId, path))

      expect(mockedStore.getActions()).toEqual([
        uploadDataBulk(path),
        uploadDataBulkSuccess(path),
        addMessageNotification(
          successMessages.UPLOAD_DATA_BULK(
            data as IBulkActionOverview,
            getFileNameFromPath(path),
          ),
        ),
      ])
    })

    it('failed to upload data', async () => {
      const instanceId = '1'
      const path = 'data/data'
      const responsePayload = {
        response: {
          status: 500,
          data: { message: 'Something was wrong!' },
        },
      }
      apiService.post = jest.fn().mockRejectedValue(responsePayload)

      await store.dispatch<any>(uploadDataBulkAction(instanceId, path))

      expect(mockedStore.getActions()).toEqual([
        uploadDataBulk(path),
        uploadDataBulkFailed(path),
        addErrorNotification(responsePayload as AxiosError),
      ])
    })
  })
})
