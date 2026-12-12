export const TERMINAL_INPUT_BOUNDARY_MS = 50;

const CONTROL_ONLY_BYTES = /^[\x00-\x1f\x7f]+$/;
const BRACKETED_PASTE_SEQUENCE = /\x1b\[20[01]~/;

export function isInputBoundaryFrame(data: string): boolean {
  return CONTROL_ONLY_BYTES.test(data) || BRACKETED_PASTE_SEQUENCE.test(data);
}

/** Space control/paste boundaries when WebView2 throttling coalesces adjacent Web PTY writes. */
export function shouldSpaceTerminalInput(
  previous: { sessionId: string; data: string } | null,
  next: { sessionId: string; data: string },
): boolean {
  if (!previous || previous.sessionId !== next.sessionId || !previous.data || !next.data) {
    return false;
  }
  return isInputBoundaryFrame(previous.data) || isInputBoundaryFrame(next.data);
}
