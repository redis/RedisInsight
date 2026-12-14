import { useEffect, useRef, useState } from 'react'
import { Nullable } from 'uiSrc/utils'

const workerHandler = (fn: (...args: any) => any) => {
  onmessage = (event) => {
    postMessage(fn(event.data))
  }
}

export const useDisposableWebworker = (fn: (...args: any) => any) => {
  const [result, setResult] = useState<Nullable<any>>(null)
  const [error, setError] = useState<Nullable<ErrorEvent>>(null)
  const latestWorker = useRef<Nullable<Worker>>(null)

  useEffect(
    () => () => {
      latestWorker.current?.terminate()
      latestWorker.current = null
    },
    [],
  )

  const run = (value: any) => {
    // Only the latest job may report back: an older one can finish after a newer one
    latestWorker.current?.terminate()

    const worker = new Worker(
      URL.createObjectURL(new Blob([`(${workerHandler})(${fn})`])),
    )
    latestWorker.current = worker

    worker.onmessage = (event) => {
      if (latestWorker.current !== worker) return

      setResult(event.data)
      worker.terminate()
    }
    worker.onerror = (error: ErrorEvent) => {
      if (latestWorker.current !== worker) return

      setError(error)
      worker.terminate()
    }
    worker.postMessage(value)
  }

  return {
    result,
    error,
    run,
  }
}
