export interface WebBridgeWork {
  terminalReady: boolean;
  operationSeq: number;
}

interface BridgePollingCallbacks {
  getStatus: () => Promise<{ connected: boolean; paired: boolean }>;
  waitBridgeWork: (operationSeq: number) => Promise<WebBridgeWork>;
  drainTerminalCommands: (isCurrent: () => boolean) => Promise<void>;
  drainOperations: () => Promise<void>;
  syncControlModes: () => Promise<void>;
  onConnected: () => void;
  onError: (error: unknown) => void;
}

/** The native wait, not a WebView timer, drives input even when minimized. */
export function startWebBridgePolling(callbacks: BridgePollingCallbacks) {
  let disposed = false;
  let online = false;
  let checking = false;
  let checkAgain = false;
  let operationWakePending = false;
  let statusTimer: ReturnType<typeof setTimeout> | undefined;
  let waiting = false;
  let connection = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let operationSeq = 0;
  let drainingOperations = false;

  async function drainOperationsNow() {
    if (!online || disposed) return;
    if (drainingOperations) {
      operationWakePending = true;
      return;
    }
    drainingOperations = true;
    try {
      await callbacks.drainOperations();
    } catch (error) {
      if (!disposed) callbacks.onError(error);
    } finally {
      drainingOperations = false;
      if (!disposed && operationWakePending) {
        operationWakePending = false;
        void drainOperationsNow();
      }
    }
  }

  async function waitForWork() {
    if (waiting || disposed || !online) return;
    waiting = true;
    try {
      while (online && !disposed) {
        const current = connection;
        const isCurrent = () => !disposed && online && current === connection;
        const work = await callbacks.waitBridgeWork(operationSeq);
        // Waiting is non-consuming. Ignore late replies after disconnect or unmount.
        if (!isCurrent()) continue;
        if (work.operationSeq !== operationSeq) {
          operationSeq = work.operationSeq;
          void drainOperationsNow();
        }
        if (work.terminalReady) await callbacks.drainTerminalCommands(isCurrent);
      }
    } catch (error) {
      if (!disposed && online) {
        callbacks.onError(error);
        retryTimer = setTimeout(() => void waitForWork(), 1_000);
      }
    } finally {
      waiting = false;
    }
  }

  async function checkStatus() {
    if (disposed) return;
    if (checking) { checkAgain = true; return; }
    checking = true;
    try {
      const status = await callbacks.getStatus();
      if (disposed) return;
      const connected = status.connected && status.paired;
      const becameConnected = connected && !online;
      online = connected;
      if (becameConnected) {
        connection++;
        operationSeq = 0;
        clearTimeout(retryTimer);
        void waitForWork();
        callbacks.onConnected();
      }
      if (connected && operationWakePending) {
        operationWakePending = false;
        void drainOperationsNow();
      }
    } catch (error) {
      online = false;
      if (!disposed) callbacks.onError(error);
    } finally {
      checking = false;
      if (!disposed) {
        statusTimer = setTimeout(() => void checkStatus(), checkAgain ? 0 : 3_000);
        checkAgain = false;
      }
    }
  }

  const controlTimer = setInterval(() => {
    if (!online || disposed) return;
    void callbacks.syncControlModes().catch((error) => { if (!disposed) callbacks.onError(error); });
  }, 100);
  const operationTimer = setInterval(() => void drainOperationsNow(), 5_000);
  void checkStatus();

  return {
    wake() {
      clearTimeout(statusTimer);
      void checkStatus();
    },
    wakeOperations() {
      operationWakePending = true;
      if (online) {
        operationWakePending = false;
        void drainOperationsNow();
        return;
      }
      clearTimeout(statusTimer);
      void checkStatus();
    },
    stop() {
      disposed = true;
      online = false;
      operationWakePending = false;
      clearTimeout(statusTimer);
      clearTimeout(retryTimer);
      clearInterval(controlTimer);
      clearInterval(operationTimer);
    },
  };
}
