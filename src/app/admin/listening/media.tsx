"use client";

import { useCallback, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useTranslate } from "@/i18n/language";
import { api } from "@/lib/axios";
import { Confirm, ErrorNotice, Field, Panel, Pending, QueryError } from "../_components/ui";
import { useAdminAction, writeAdmin } from "../_lib/api";
import { useUnsavedChanges } from "../_lib/use-unsaved";
import { recordings, type Recording, type Segment } from "./contracts";

export type EditorProps = { path: string; item: Recording; locked: boolean };

export function Media({ path, item, locked }: EditorProps) {
  const t = useTranslate();
  const endpoint = "/api/admin/" + path + "/audio";
  const [file, setFile] = useState<File>();
  const input = useRef<HTMLInputElement>(null);
  const audio = useQuery({
    queryKey: ["admin-audio", path, item.audio?.audioAssetId],
    queryFn: async ({ signal }) => (await api.get<Blob>(endpoint, { signal, responseType: "blob" })).data,
    enabled: item.audio?.status === "Ready", retry: false, staleTime: Infinity, gcTime: 0,
  });
  const attach = useCallback((player: HTMLAudioElement | null) => {
    if (!player || !audio.data) return;
    const url = URL.createObjectURL(audio.data);
    player.src = url;
    return () => URL.revokeObjectURL(url);
  }, [audio.data]);
  const [reservation, setReservation] = useState<string>();
  type Asset = NonNullable<Recording["audio"]>;
  function ensureReady(asset: Asset) {
    if (asset.status !== "Ready") {
      setReservation(asset.audioAssetId);
      throw new Error(t("Audio processing failed. Retry or select another file."));
    }
    setReservation(undefined);
  }
  const upload = useAdminAction(async (selected: File | string) => {
    if (typeof selected === "string") {
      return ensureReady(await writeAdmin<Asset>("post", path + "/audio/" + selected + "/retry"));
    }
    const data = new FormData();
    data.append("file", selected);
    ensureReady((await api.post<Asset>(endpoint, data, { headers: { "Content-Type": false }, timeout: 120000 })).data);
  }, [recordings], "Audio saved.", () => {
    setFile(undefined);
    if (input.current) input.current.value = "";
  });
  const remove = useAdminAction(() => writeAdmin("delete", path + "/audio"), [recordings], "Audio removed.");
  const invalid = file && (!file.size || file.size > 30000000 || !/\.(mp3|m4a)$/i.test(file.name));
  const busy = upload.isPending || remove.isPending;
  return <Panel id="audio" className="space-y-4">
    <h2 className="text-xl font-semibold">{t("Audio")}</h2>
    {!item.audio ? <p>{t("No audio")}</p> : item.audio.status !== "Ready" ? <p>{t(item.audio.status)}</p> :
      audio.isError ? <QueryError error={audio.error} retry={() => void audio.refetch()} /> :
      audio.data ? <audio className="w-full" controls ref={attach} aria-label={item.title} /> : <Pending />}
    {!locked && <>
      <Field label="Choose audio" name="file" hint={t("MP3 or M4A · up to 30 MB and 15 minutes")}>{p =>
        <input {...p} ref={input} type="file" accept=".mp3,.m4a" disabled={busy} onChange={e => { setFile(e.target.files?.[0]); setReservation(undefined); upload.reset(); }} />}</Field>
      {invalid && <p role="alert">{t("Choose a valid MP3 or M4A under 30 MB.")}</p>}
      <ErrorNotice error={upload.error} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy || !file || !!invalid} onClick={() => file && upload.mutate(file)}>{t(upload.isPending ? "Uploading…" : item.audio ? "Replace audio" : "Upload audio")}</Button>
        {reservation && <Button variant="outline" disabled={busy} onClick={() => upload.mutate(reservation)}>{t("Retry processing")}</Button>}
        {item.audio && <Confirm label="Remove audio" title="Remove audio?" description={item.title} destructive disabled={busy} action={() => remove.mutateAsync()} />}
      </div>
    </>}
  </Panel>;
}

export function Transcript({ path, item, locked }: EditorProps) {
  const t = useTranslate();
  const [rows, setRows] = useState<Segment[]>(item.transcript);
  const dirty = JSON.stringify(rows) !== JSON.stringify(item.transcript);
  useUnsavedChanges(dirty && !locked);
  const save = useAdminAction(() => writeAdmin("put", path + "/transcript", {
    segments: rows.map((row, i) => ({ ...row, order: i + 1, text: row.text.trim() })),
  }), [recordings], "Transcript saved.");
  const duration = item.audio?.durationMs || 900000;
  const invalid = rows.some((r,i) => r.startMs < (rows[i-1]?.endMs ?? 0) || r.endMs <= r.startMs || r.endMs > duration || !r.text.trim());
  function update(i: number, patch: Partial<Segment>) {
    setRows(rows.map((r,j) => i === j ? { ...r, ...patch } : r));
  }
  return <Panel id="transcript" className="space-y-4">
    <h2 className="text-xl font-semibold">{t("Transcript")} · {rows.length}</h2>
    <fieldset disabled={locked || save.isPending} className="space-y-3">
      {rows.map((r,i) => <div key={r.id ?? i} className="grid grid-cols-2 items-end gap-3 rounded-xl bg-muted/50 p-3 lg:grid-cols-[7rem_7rem_1fr_auto]">
        {(["startMs","endMs"] as const).map(key => <Field key={key} name={key} label={key === "startMs" ? "Start (ms)" : "End (ms)"}>{p =>
          <input {...p} type="number" min={0} max={duration} value={Number.isNaN(r[key]) ? "" : r[key]} onChange={e => update(i, { [key]: e.target.valueAsNumber })} />}</Field>)}
        <div className="col-span-2 lg:col-span-1"><Field name="text" label={t("Segment {0}", i+1)}>{p =>
          <textarea {...p} maxLength={10000} rows={2} value={r.text} onChange={e => update(i,{ text: e.target.value })} />}</Field></div>
        {!locked && <Button variant="outline" onClick={() => setRows(rows.filter((_,j) => j !== i))}>{t("Remove")}</Button>}
      </div>)}
      {!locked && <>
        {invalid && <p role="alert" className="text-sm">{t("Supply non-overlapping, ordered transcript segments within the audio duration.")}</p>}
        <ErrorNotice error={save.error} />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={rows.length >= 1000} onClick={() => {
            const startMs = rows.at(-1)?.endMs || 0;
            setRows([...rows, { id: null, order: rows.length+1, text: "", startMs, endMs: Math.min(duration, startMs+5000) }]);
          }}>{t("Add segment")}</Button>
          <Button disabled={!dirty || invalid || rows.some(r => !Number.isInteger(r.startMs) || !Number.isInteger(r.endMs))} onClick={() => save.mutate()}>{t("Save transcript")}</Button>
        </div>
      </>}
    </fieldset>
  </Panel>;
}
