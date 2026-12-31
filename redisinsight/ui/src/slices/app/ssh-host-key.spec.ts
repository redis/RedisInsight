import { faker } from '@faker-js/faker'

import reducer, {
  closeSshHostKeyDialog,
  initialState,
  openSshHostKeyDialog,
  SshHostKeyRequest,
} from './ssh-host-key'

const buildRequest = (): SshHostKeyRequest => ({
  id: faker.string.uuid(),
  kind: 'unknown',
  details: {
    host: faker.internet.domainName(),
    port: faker.internet.port(),
    keyType: 'ssh-ed25519',
    fingerprint: `SHA256:${faker.string.alphanumeric(43)}`,
  },
})

describe('ssh host key slice', () => {
  it('shows the first request', () => {
    const a = buildRequest()

    expect(reducer(initialState, openSshHostKeyDialog(a))).toEqual({
      request: a,
      queue: [],
    })
  })

  it('queues a request opened while another is shown', () => {
    const [a, b] = [buildRequest(), buildRequest()]
    const state = [a, b].reduce(
      (acc, r) => reducer(acc, openSshHostKeyDialog(r)),
      initialState,
    )

    expect(state).toEqual({ request: a, queue: [b] })
  })

  it('promotes the queue head on close', () => {
    const [a, b, c] = [buildRequest(), buildRequest(), buildRequest()]
    const opened = [a, b, c].reduce(
      (acc, r) => reducer(acc, openSshHostKeyDialog(r)),
      initialState,
    )

    expect(reducer(opened, closeSshHostKeyDialog(a.id))).toEqual({
      request: b,
      queue: [c],
    })
  })

  it('clears the request when closing with an empty queue', () => {
    const a = buildRequest()
    const opened = reducer(initialState, openSshHostKeyDialog(a))

    expect(reducer(opened, closeSshHostKeyDialog(a.id)).request).toBeNull()
  })

  it('never shows a closed request again', () => {
    const [a, b] = [buildRequest(), buildRequest()]
    let state = [a, b].reduce(
      (acc, r) => reducer(acc, openSshHostKeyDialog(r)),
      initialState,
    )
    state = reducer(state, closeSshHostKeyDialog(a.id))
    state = reducer(state, closeSshHostKeyDialog(a.id))

    expect(state).toEqual({ request: b, queue: [] })
  })
})
