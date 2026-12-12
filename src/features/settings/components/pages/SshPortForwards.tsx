import { Select } from "../../../../shared/ui/select";
import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useI18n } from "../../../../shared/i18n/index";
import type { SshHost } from "../../../../shared/types/index";
import { buildSshConnectionSpec } from "../../../remote/api/ssh";

interface ForwardInfo {
  id: string;
  hostId: string;
  local: number;
  remote: number;
  exited: boolean;
}

export function SshPortForwards({ hosts }: { hosts: SshHost[] }) {
  const { t } = useI18n();
  const [hostId, setHostId] = useState("");
  const [local, setLocal] = useState("");
  const [remote, setRemote] = useState("");
  const [rows, setRows] = useState<ForwardInfo[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const revision = useRef(0);
  const host = hosts.find((item) => item.id === hostId);
  const valid = [local, remote].every(value => /^\d{1,5}$/.test(value) && +value > 0 && +value <= 65535);

  // Refresh only while expanded. A late status reply must not undo Start or Stop.
  useEffect(() => {
    let cancelled = false;
    let pending = false;
    const refresh = async () => {
      if (pending || busy) return;
      const current = revision.current;
      pending = true;
      try {
        const next = await invoke<ForwardInfo[]>("ssh_forward_list");
        if (!cancelled && current === revision.current) setRows(next);
      } catch {
        if (!cancelled && current === revision.current) setError("failed");
      } finally {
        pending = false;
      }
    };
    void refresh();
    const timer = open ? window.setInterval(refresh, 2500) : undefined;
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [open, busy]);

  const change = async (id?: string) => {
    if (busy) return;
    revision.current++;
    setBusy(true);
    setError("");
    try {
      if (id) {
        await invoke("ssh_forward_stop", { id });
        setRows(items => items.filter(item => item.id !== id));
      } else if (host && valid) {
        const info = await invoke<ForwardInfo>("ssh_forward_start", {
          spec: buildSshConnectionSpec(host, hosts), hostId, local: +local, remote: +remote,
        });
        setRows(items => [...items.filter(item => item.local !== info.local), info]);
      }
    } catch (cause) {
      setError(String(cause));
    } finally {
      setBusy(false);
    }
  };
  const inputClass = "h-8 min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-text-primary";
  return (
    <details className="settings-template-panel p-3 text-xs" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer text-sm font-semibold">{t("ssh.forward.title")} · {rows.length}</summary>
      <p className="my-2 text-text-muted">{t("ssh.forward.hint")}</p>
      <div className="flex flex-wrap items-end gap-2">
        <Select className={`${inputClass} flex-1`} aria-label={t("ssh.forward.host")} value={host?.id ?? ""}
          onChange={event => setHostId(event.target.value)} disabled={busy}>
          <option value="">{t("ssh.forward.host")}</option>
          {hosts.map(item => <option key={item.id} value={item.id}>{item.name} · {item.config_alias || item.host}</option>)}
        </Select>
        {([ ["ssh.forward.local", local, setLocal], ["ssh.forward.remote", remote, setRemote] ] as const).map(([key, value, set]) => (
          <label key={key} className="grid gap-1">{t(key)}
            <input className={`${inputClass} w-28`} inputMode="numeric" maxLength={5} placeholder="1–65535"
              value={value} onChange={event => set(event.target.value)} disabled={busy} />
          </label>
        ))}
        <button type="button" disabled={!host || !valid || busy} onClick={() => void change()}
          className="settings-ssh-btn settings-ssh-btn--primary">{t("ssh.forward.start")}</button>
      </div>
      {error && <p role="alert" className="mt-2 text-danger">{t(error === "ssh_forward_busy" ? "ssh.forward.busy"
        : error === "ssh_forward_auth" ? "ssh.forward.auth" : error === "ssh_forward_limit" ? "ssh.forward.limit" : "ssh.forward.failed")}</p>}
      {rows.map(row => (
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border pt-2" key={row.id}>
          <code>127.0.0.1:{row.local} → {hosts.find(item => item.id === row.hostId)?.name ?? t("ssh.forward.removed")}:{row.remote}</code>
          <span className={row.exited ? "text-danger" : "text-text-muted"}>{t(row.exited ? "ssh.forward.exited" : "ssh.forward.running")}</span>
          <button className="settings-ssh-btn settings-ssh-btn--secondary ml-auto" type="button" disabled={busy}
            onClick={() => void change(row.id)}>{t(row.exited ? "common.delete" : "ssh.forward.stop")}</button>
        </div>
      ))}
    </details>
  );
}
