import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { SshHostKeyRejection } from 'uiSrc/utils/ssh-host-key'
import type { RootState } from '../store'

export type SshHostKeyRequest = { id: string } & SshHostKeyRejection

export interface SshHostKeyState {
  // The prompt on screen; the rest wait in `queue` until it closes.
  request: SshHostKeyRequest | null
  queue: SshHostKeyRequest[]
}

export const initialState: SshHostKeyState = {
  request: null,
  queue: [],
}

const sshHostKeySlice = createSlice({
  name: 'appSshHostKey',
  initialState,
  reducers: {
    openSshHostKeyDialog: (
      state,
      { payload }: PayloadAction<SshHostKeyRequest>,
    ) => {
      if (state.request) {
        state.queue.push(payload)
      } else {
        state.request = payload
      }
    },
    closeSshHostKeyDialog: (state, { payload }: PayloadAction<string>) => {
      if (state.request?.id !== payload) return

      state.request = state.queue.shift() ?? null
    },
  },
})

export const { openSshHostKeyDialog, closeSshHostKeyDialog } =
  sshHostKeySlice.actions

export const sshHostKeySelector = (state: RootState) => state.app.sshHostKey

export default sshHostKeySlice.reducer
