export interface AutosaveScheduler {
  /** Request a debounced save of the latest pending state. */
  schedule(): void
  /** Cancel the pending timer and run the save immediately if one is pending. */
  flush(): void
  /** Drop any pending save without running it. */
  cancel(): void
  readonly pending: boolean
}

/**
 * Debounced save scheduler. Coalesces rapid successive schedule() calls into a
 * single save of the latest state, and lets callers flush synchronously
 * (e.g. before navigation or beforeunload).
 */
export function createAutosaveScheduler(save: () => void, delayMs = 800): AutosaveScheduler {
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending = false

  const run = () => {
    timer = undefined
    pending = false
    save()
  }

  return {
    schedule() {
      pending = true
      if (timer !== undefined) clearTimeout(timer)
      timer = setTimeout(run, delayMs)
    },
    flush() {
      if (timer !== undefined) clearTimeout(timer)
      timer = undefined
      if (pending) run()
    },
    cancel() {
      if (timer !== undefined) clearTimeout(timer)
      timer = undefined
      pending = false
    },
    get pending() {
      return pending
    },
  }
}
