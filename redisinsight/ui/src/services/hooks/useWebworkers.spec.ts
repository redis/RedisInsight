import { act, renderHook } from 'uiSrc/utils/test-utils'
import { useDisposableWebworker } from './useWebworkers'

class MockWorker {
  static instances: MockWorker[] = []

  onmessage: Nullable<(event: { data: unknown }) => void> = null

  onerror: Nullable<(event: ErrorEvent) => void> = null

  postMessage = jest.fn()

  terminate = jest.fn()

  constructor() {
    MockWorker.instances.push(this)
  }
}

type Nullable<T> = T | null

describe('useDisposableWebworker', () => {
  beforeEach(() => {
    MockWorker.instances = []
    ;(global as any).Worker = MockWorker
    global.URL.createObjectURL = jest.fn(() => 'blob:mock')
  })

  it('should return the result of the job', () => {
    const { result } = renderHook(() => useDisposableWebworker(() => {}))

    act(() => result.current.run('input'))
    act(() => MockWorker.instances[0].onmessage?.({ data: 'tree' }))

    expect(result.current.result).toEqual('tree')
  })

  it('should terminate the previous worker when a new job starts', () => {
    const { result } = renderHook(() => useDisposableWebworker(() => {}))

    act(() => result.current.run('first'))
    act(() => result.current.run('second'))

    expect(MockWorker.instances[0].terminate).toHaveBeenCalled()
    expect(MockWorker.instances[1].terminate).not.toHaveBeenCalled()
  })

  it('should ignore the result of an older job that finishes after a newer one', () => {
    const { result } = renderHook(() => useDisposableWebworker(() => {}))

    act(() => result.current.run('first'))
    act(() => result.current.run('second'))
    const [first, second] = MockWorker.instances

    act(() => second.onmessage?.({ data: 'second result' }))
    act(() => first.onmessage?.({ data: 'first result' }))

    expect(result.current.result).toEqual('second result')
  })

  it('should ignore the error of an older job', () => {
    const { result } = renderHook(() => useDisposableWebworker(() => {}))

    act(() => result.current.run('first'))
    act(() => result.current.run('second'))

    act(() =>
      MockWorker.instances[0].onerror?.({ message: 'old' } as ErrorEvent),
    )

    expect(result.current.error).toBeNull()
  })

  it('should terminate the worker and ignore its result after unmount', () => {
    const { result, unmount } = renderHook(() =>
      useDisposableWebworker(() => {}),
    )

    act(() => result.current.run('input'))
    const [worker] = MockWorker.instances
    unmount()

    expect(worker.terminate).toHaveBeenCalled()
    expect(() => worker.onmessage?.({ data: 'late' })).not.toThrow()
  })
})
