//! A level-triggered wake-up for both Web device transports. Waiting never claims work:
//! an abandoned WebView invocation must not consume another bridge's commands.
use cli_manager_web_protocol::TerminalCommand;
use serde::{Deserialize, Serialize};
use std::collections::VecDeque;
use std::sync::{Condvar, Mutex, MutexGuard};
use std::time::Duration;

// Leave headroom under the five-second loopback read deadline.
const MAX_WAIT_MS: u64 = 4_000;

#[derive(Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct BridgeWork {
    pub terminal_ready: bool,
    pub operation_seq: u32,
}

#[derive(Default)]
struct Pending {
    commands: VecDeque<TerminalCommand>,
    // Operations are snapshots retained until acknowledgement, not a drainable FIFO.
    // Wake on insertion rather than spinning while a long operation remains pending.
    operation_seq: u32,
}

#[derive(Default)]
pub(crate) struct BridgeInbox<const LIMIT: usize> {
    pending: Mutex<Pending>,
    ready: Condvar,
}

impl<const LIMIT: usize> BridgeInbox<LIMIT> {
    fn lock(&self) -> Result<MutexGuard<'_, Pending>, String> {
        self.pending
            .lock()
            .map_err(|_| "web bridge inbox lock poisoned".into())
    }

    pub(crate) fn push(&self, command: TerminalCommand) -> Result<(), String> {
        let mut pending = self.lock()?;
        if pending.commands.len() >= LIMIT {
            pending.commands.pop_front();
        }
        pending.commands.push_back(command);
        self.ready.notify_all();
        Ok(())
    }

    pub(crate) fn take(&self) -> Result<Vec<TerminalCommand>, String> {
        Ok(self.lock()?.commands.drain(..).collect())
    }

    pub(crate) fn operation_inserted(&self) -> Result<(), String> {
        let mut pending = self.lock()?;
        pending.operation_seq = pending.operation_seq.wrapping_add(1);
        self.ready.notify_all();
        Ok(())
    }

    pub(crate) fn wait(&self, timeout_ms: u64, operation_seq: u32) -> Result<BridgeWork, String> {
        let timeout = Duration::from_millis(timeout_ms.min(MAX_WAIT_MS));
        let (pending, _) = self
            .ready
            .wait_timeout_while(self.lock()?, timeout, |pending| {
                pending.commands.is_empty() && pending.operation_seq == operation_seq
            })
            .map_err(|_| "web bridge inbox lock poisoned")?;
        Ok(BridgeWork {
            terminal_ready: !pending.commands.is_empty(),
            operation_seq: pending.operation_seq,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Arc;
    use std::thread;
    use std::time::Instant;

    fn input(data: &str) -> TerminalCommand {
        TerminalCommand::Input {
            session_id: "s".into(),
            data: data.into(),
        }
    }

    #[test]
    fn queued_commands_wake_even_if_wait_was_abandoned_and_keep_fifo_limit() {
        let inbox = BridgeInbox::<2>::default();
        for data in ["old", "paste", "\r"] {
            inbox.push(input(data)).unwrap();
        }
        assert!(inbox.wait(0, 0).unwrap().terminal_ready);
        assert!(inbox.wait(0, 0).unwrap().terminal_ready);
        assert_eq!(inbox.take().unwrap(), [input("paste"), input("\r")]);
        assert!(!inbox.wait(0, 0).unwrap().terminal_ready);
    }

    #[test]
    fn operation_sequence_wakes_once_instead_of_polling_the_snapshot() {
        let inbox = BridgeInbox::<2>::default();
        inbox.operation_inserted().unwrap();
        let work = inbox.wait(0, 0).unwrap();
        assert_eq!(work.operation_seq, 1);
        assert!(!work.terminal_ready);
        let start = Instant::now();
        assert_eq!(inbox.wait(30, 1).unwrap(), work);
        assert!(start.elapsed() >= Duration::from_millis(20));
    }

    #[test]
    fn producers_wake_sleeping_consumers_without_waiting_for_timeout() {
        for terminal in [false, true] {
            let inbox = Arc::new(BridgeInbox::<2>::default());
            let waiter = inbox.clone();
            let worker = thread::spawn(move || waiter.wait(4_000, 0).unwrap());
            thread::sleep(Duration::from_millis(25));
            let start = Instant::now();
            if terminal {
                inbox.push(input("a")).unwrap();
            } else {
                inbox.operation_inserted().unwrap();
            }
            let work = worker.join().unwrap();
            assert_eq!(work.terminal_ready, terminal);
            assert_eq!(work.operation_seq, u32::from(!terminal));
            assert!(start.elapsed() < Duration::from_secs(2));
        }
    }
}
