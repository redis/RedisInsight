import { createSlice } from '@reduxjs/toolkit'
import { remove } from 'lodash'
import { AxiosError } from 'axios'
import { ApiEndpoints } from 'uiSrc/constants'
import { getUrl, isStatusSuccessful } from 'uiSrc/utils'
import { apiService } from 'uiSrc/services'
import {
  IBulkActionOverview,
  StateWorkbenchBulkUpload,
} from 'uiSrc/slices/interfaces'

import {
  addErrorNotification,
  addMessageNotification,
} from 'uiSrc/slices/app/notifications'
import successMessages from 'uiSrc/components/notifications/success-messages'
import { getFileNameFromPath } from 'uiSrc/utils/pathUtil'
import { AppDispatch, RootState } from '../store'

export const initialState: StateWorkbenchBulkUpload = {
  pathsInProgress: [],
}

const workbenchBulkUploadSlice = createSlice({
  name: 'workbenchBulkUpload',
  initialState,
  reducers: {
    uploadDataBulk: (state, { payload }) => {
      state.pathsInProgress.push(payload)
    },
    uploadDataBulkSuccess: (state, { payload }) => {
      remove(state.pathsInProgress, (p) => p === payload)
    },
    uploadDataBulkFailed: (state, { payload }) => {
      remove(state.pathsInProgress, (p) => p === payload)
    },
  },
})

export const bulkUploadSelector = (state: RootState) =>
  state.workbench.bulkUpload

export const { uploadDataBulk, uploadDataBulkSuccess, uploadDataBulkFailed } =
  workbenchBulkUploadSlice.actions

export default workbenchBulkUploadSlice.reducer

export function uploadDataBulkAction(
  instanceId: string,
  path: string,
  onSuccessAction?: () => void,
  onFailAction?: () => void,
) {
  return async (dispatch: AppDispatch) => {
    dispatch(uploadDataBulk(path))
    try {
      const { status, data } = await apiService.post(
        getUrl(instanceId, ApiEndpoints.BULK_ACTIONS_IMPORT_TUTORIAL_DATA),
        { path },
      )

      if (isStatusSuccessful(status)) {
        dispatch(uploadDataBulkSuccess(path))
        dispatch(
          addMessageNotification(
            successMessages.UPLOAD_DATA_BULK(
              data as IBulkActionOverview,
              getFileNameFromPath(path),
            ),
          ),
        )
        onSuccessAction?.()
      }
    } catch (error) {
      dispatch(uploadDataBulkFailed(path))
      dispatch(addErrorNotification(error as AxiosError))
      onFailAction?.()
    }
  }
}
