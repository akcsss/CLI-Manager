import { isInputBoundaryFrame, TERMINAL_INPUT_BOUNDARY_MS } from "./webTerminalInputSpacing.ts";

/** One writer per attached session. Remember timing across drains, never the input text. */
export function createWebTerminalInputWriter(
  write: (data: string) => Promise<void>,
  waitNative: (delayMs: number) => Promise<void>,
  isCurrent: () => boolean,
  now = () => performance.now(),
) {
  let lastWrite: number | undefined;
  let lastBoundary = false;
  return async (data: string) => {
    const boundary = isInputBoundaryFrame(data);
    if (data && lastWrite !== undefined && (lastBoundary || boundary)) {
      const remaining = Math.ceil(TERMINAL_INPUT_BOUNDARY_MS - (now() - lastWrite));
      if (remaining > 0) await waitNative(remaining);
    }
    if (!isCurrent()) return false;
    await write(data);
    if (data) {
      lastWrite = now();
      lastBoundary = boundary;
    }
    return true;
  };
}

/** Coalesce foreground output for one frame. In the background the preceding
 * publication supplies the batching window, even if a visible timer was armed. */
export function createWebTerminalFlushScheduler(
  flush: () => void,
  published: () => Promise<void>,
  page: Document = document,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let queued = false;
  let generation = 0;

  function schedule() {
    if (queued) return;
    if (page.hidden) {
      clearTimeout(timer);
      timer = undefined;
      queued = true;
      const current = generation;
      void published().then(() => {
        if (current !== generation) return;
        queued = false;
        flush();
      });
    } else if (timer === undefined) {
      timer = setTimeout(() => {
        timer = undefined;
        flush();
      }, 16);
    }
  }

  function onVisibilityChange() {
    if (page.hidden && timer !== undefined) schedule();
  }

  function reset() {
    generation++;
    queued = false;
    clearTimeout(timer);
    timer = undefined;
  }

  page.addEventListener("visibilitychange", onVisibilityChange);
  return {
    schedule,
    reset,
    dispose() {
      reset();
      page.removeEventListener("visibilitychange", onVisibilityChange);
    },
  };
}
