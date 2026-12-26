"use client";

import { UploadCloud } from "lucide-react";
import { Player } from "./player";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useTranslate } from "@/i18n/language";
import { api } from "@/lib/axios";
import { Confirm, ErrorNotice, Field, Panel, Pending, QueryError } from "../_components/ui";
import { useAdminAction, writeAdmin } from "../_lib/api";
import { useUnsavedChanges } from "../_lib/use-unsaved";
import { recordings, type Recording, type Segment } from "./contracts";

export type EditorProps = { path: string; item: Recording; locked: boolean };

export function Media({ path, item, locked, step, onTime }: EditorProps & { step: number; onTime: (ms: number) => void }) {
  const t = useTranslate();
  const endpoint = "/api/admin/" + path + "/audio";
  const [file, setFile] = useState<File>();
  const input = useRef<HTMLInputElement>(null);
  const audio = useQuery({
    queryKey: ["admin-audio", path, item.audio?.audioAssetId],
    queryFn: async ({ signal }) => (await api.get<Blob>(endpoint, { signal, responseType: "blob" })).data,
    enabled: item.audio?.status === "Ready" && (locked || (step >= 1 && step <= 3)), retry: false, staleTime: Infinity, gcTime: 0,
  });
  const [drag, setDrag] = useState(false);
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
      audio.data ? <Player key={item.audio.audioAssetId} source={audio.data} name={item.title} asset={item.audio.audioAssetId} duration={item.audio.durationMs} onTime={onTime} /> : <Pending />}
    <div hidden={locked || step !== 1} className="space-y-3">
      <div className={`grid justify-items-center gap-3 rounded-2xl border-2 border-dashed p-5 text-center ${drag ? "border-primary bg-primary-soft" : "bg-muted/40"}`}
        onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={e => {
          e.preventDefault(); setDrag(false);
          if (!busy && e.dataTransfer.files.length) {
            setFile(e.dataTransfer.files[0]); upload.reset(); setReservation(undefined);
            if (input.current) input.current.value = "";
          }
        }}>
      <UploadCloud className="size-10 text-primary" /><strong className="max-w-full break-all">{file?.name ?? t("Drop your audio here")}</strong>
      <p className="text-sm text-muted-foreground">{t("MP3 or M4A · up to 30 MB and 15 minutes")}</p>
      <Button variant="outline" type="button" disabled={busy} onClick={() => input.current?.click()}>{t("Choose audio")}</Button>
        <input hidden ref={input} type="file" accept=".mp3,.m4a" disabled={busy} onChange={e => { setFile(e.target.files?.[0]); setReservation(undefined); upload.reset(); }} />
      </div>
      {item.audio && <p className="rounded-xl bg-warning-soft p-3 text-sm text-warning-soft-foreground">{t("Check transcript timing and evidence after replacing audio.")}</p>}
      {invalid && <p role="alert">{t("Choose a valid MP3 or M4A under 30 MB.")}</p>}
      <ErrorNotice error={upload.error} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy || !file || !!invalid} onClick={() => file && upload.mutate(file)}>{t(upload.isPending ? "Uploading…" : item.audio ? "Replace audio" : "Upload audio")}</Button>
        {reservation && <Button variant="outline" disabled={busy} onClick={() => upload.mutate(reservation)}>{t("Retry processing")}</Button>}
        {item.audio && <Confirm label="Remove audio" title="Remove audio?" description={item.title} destructive disabled={busy} action={() => remove.mutateAsync()} />}
      </div>
    </div>
  </Panel>;
}

export function Transcript({ path, item, locked, clock }: EditorProps & { clock: React.RefObject<number> }) {
  const t = useTranslate();
  const [script, setScript] = useState("");
  const [rows, setRows] = useState<Segment[]>(item.transcript);
  const dirty = !!script.trim() || JSON.stringify(rows) !== JSON.stringify(item.transcript);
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
    <fieldset data-unsaved={dirty} disabled={locked || save.isPending} className="space-y-3">
      {!rows.length && !locked && <div className="grid gap-3 rounded-xl bg-muted/40 p-4">
        <Field name="script" label="Paste transcript" hint={t("Review the suggested times before saving.")}>{p =>
          <textarea {...p} rows={6} value={script} onChange={e => setScript(e.target.value)} />}</Field>
        <Button variant="outline" disabled={!script.trim()} onClick={() => {
          const lines = script.trim().split(/\n+|(?<=[.!?؟])\s+/).map(s => s.trim()).filter(Boolean);
          const length = item.audio?.durationMs ?? Math.min(900000,lines.length*5000);
          setRows(lines.map((text,i) => ({ id:null,order:i+1,text,startMs:Math.round(length*i/lines.length),endMs:Math.round(length*(i+1)/lines.length) })));
          setScript("");
        }}>{t("Split into segments")}</Button>
      </div>}
      {rows.map((r,i) => <div key={r.id ?? i} className="grid grid-cols-2 items-end gap-3 rounded-xl bg-muted/50 p-3 lg:grid-cols-[7rem_7rem_1fr_auto]">
        {(["startMs","endMs"] as const).map(key => <Field key={key} name={key} label={key === "startMs" ? "Start (ms)" : "End (ms)"}>{p =>
          <input {...p} type="number" min={0} max={duration} value={Number.isNaN(r[key]) ? "" : r[key]} onChange={e => update(i, { [key]: e.target.valueAsNumber })} />}</Field>)}
        <div className="col-span-2 lg:col-span-1"><Field name="text" label={t("Segment {0}", i+1)}>{p =>
          <textarea {...p} maxLength={10000} rows={2} value={r.text} onChange={e => update(i,{ text: e.target.value })} />}</Field></div>
        {!locked && <Button variant="outline" onClick={() => setRows(rows.filter((_,j) => j !== i))}>{t("Remove")}</Button>}
        {!locked && <div className="col-span-full flex flex-wrap gap-2">
          {item.audio && <>
            <Button size="sm" variant="outline" onClick={() => update(i,{startMs:clock.current})}>{t("Stamp start")}</Button>
            <Button size="sm" variant="outline" onClick={() => update(i,{endMs:clock.current})}>{t("Stamp end")}</Button>
          </>}
          <Button size="sm" variant="ghost" disabled={r.text.trim().split(/\s+/).length < 2 || r.endMs-r.startMs < 2 || rows.length >= 1000} onClick={() => {
            const words = r.text.trim().split(/\s+/);
            const cut = Math.ceil(words.length/2);
            const mid = Math.floor((r.startMs+r.endMs)/2);
            setRows([...rows.slice(0,i),{ ...r,text:words.slice(0,cut).join(" "),endMs:mid },
              { ...r,id:null,text:words.slice(cut).join(" "),startMs:mid },...rows.slice(i+1)]);
          }}>{t("Split")}</Button>
          {rows[i+1] && <Button size="sm" variant="ghost" onClick={() => setRows([...rows.slice(0,i),
            { ...r,text:r.text+" "+rows[i+1].text,endMs:rows[i+1].endMs },...rows.slice(i+2)])}>{t("Merge with next")}</Button>}
        </div>}
      </div>)}
      {!locked && <>
        {invalid && <p role="alert" className="text-sm">{t("Supply non-overlapping, ordered transcript segments within the audio duration.")}</p>}
        <ErrorNotice error={save.error} />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={!!script.trim() || rows.length >= 1000} onClick={() => {
            const startMs = rows.at(-1)?.endMs || 0;
            setRows([...rows, { id: null, order: rows.length+1, text: "", startMs, endMs: Math.min(duration, startMs+5000) }]);
          }}>{t("Add segment")}</Button>
          <Button disabled={!dirty || !!script.trim() || rows.length > 1000 || invalid || rows.some(r => !Number.isInteger(r.startMs) || !Number.isInteger(r.endMs))} onClick={() => save.mutate()}>{t("Save transcript")}</Button>
        </div>
      </>}
    </fieldset>
  </Panel>;
}
