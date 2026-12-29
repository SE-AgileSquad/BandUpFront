import { Check, CircleAlert, LockKeyhole } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Panel } from "../_components/ui";
import type { Recording } from "./contracts";

export const parts = ["Everyday conversation", "Social monologue", "Academic discussion", "Academic lecture"];
export const steps = ["Details", "Audio", "Transcript", "Questions", "Review & publish"];
const checks = [
  ["Audio is ready", 1], ["Transcript is timed", 2], ["10 questions added", 3],
  ["Answer keys verified", 3], ["Evidence ranges set", 3], ["Source note added", 0],
  ["Usage basis recorded", 0], ["Reviewed by an admin", 4],
] as const;

export function readiness(item: Recording) {
  const issues = item.readiness.issues;
  const valid = (field: string) => !issues.some(i => i.field === field);
  const ten = item.questions.length === 10 && valid("questions");
  return [
    item.audio?.status === "Ready" && valid("audio"), !!item.transcript.length && valid("transcript"), ten,
    ten && item.questions.every(q => q.isVerified) && !issues.some(i => i.field.startsWith("questions.") && !i.field.endsWith(".evidence")),
    ten && !issues.some(i => i.field.endsWith(".evidence")), !!item.sourceNote.trim(), !!item.usageBasis?.trim(), item.finalReviewConfirmed,
  ];
}

export function Gauge({ item, compact }: { item: Recording; compact?: boolean }) {
  const t = useTranslate();
  const count = readiness(item).filter(Boolean).length;
  return <div title={t("{0} of 8 checks", count)} className={compact ? "" : "flex items-center gap-3 rounded-2xl border bg-card px-4 py-2"}>
    <div className="grid size-12 place-items-center rounded-full" style={{ background: `conic-gradient(var(--${count === 8 ? "success" : "primary"}) ${count * 45}deg, var(--muted) 0)` }}>
      <b dir="ltr" className="grid size-10 place-items-center rounded-full bg-card text-xs">{count}/8</b>
    </div>
    {!compact && <div className="text-xs text-muted-foreground">{t("Readiness")}<strong className="block text-sm text-foreground">{t("{0} of 8 checks", count)}</strong></div>}
  </div>;
}

export function Progress({ item, step, select }: { item?: Recording; step: number; select?: (n: number) => void }) {
  const t = useTranslate();
  const done = item && readiness(item);
  const complete = done && [done[5] && done[6],done[0],done[1],done[3] && done[4],item?.readiness.canPublish];
  const hints = item ? ["Saved", item.audio?.status ?? "No audio", t("{0} segments", item.transcript.length),
    t("{0} of 10 verified", item.questions.filter(q => q.isVerified).length), t("{0} of 8 checks", done?.filter(Boolean).length)] : [];
  return <Panel className="grid gap-1 p-2 sm:p-3 xl:sticky xl:top-4">
    <h2 className="hidden p-2 text-sm font-bold xl:block">{t("Progress")}</h2>
    <div className="flex flex-wrap gap-1 xl:grid">{steps.map((label,i) =>
      <button key={label} type="button" disabled={!item && i > 0} aria-current={step === i ? "step" : undefined} onClick={() => select?.(i)}
        className="flex grow items-center gap-2 rounded-xl p-2 text-start text-xs transition hover:bg-muted disabled:opacity-50 aria-[current=step]:bg-primary-soft aria-[current=step]:text-accent-foreground sm:p-3 sm:text-sm">
        <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs ${step === i ? "bg-primary text-primary-foreground" : complete?.[i] ? "bg-success-bg text-success" : "border"}`}>
          {!item && i > 0 ? <LockKeyhole size={12}/> : complete?.[i] ? <Check size={14}/> : i+1}
        </span>
        <span className="font-semibold">{t(label)}<span className="hidden text-xs font-normal text-muted-foreground xl:block">{t(hints[i] ?? (i ? "Locked" : "Not saved"))}</span></span>
      </button>)}</div>
  </Panel>;
}

export function Checklist({ item, select }: { item: Recording; select: (n: number) => void }) {
  const t = useTranslate();
  const done = readiness(item);
  return <div className="grid gap-2">{checks.map(([label,step],i) =>
    <button key={label} onClick={() => select(step)} className="flex items-center gap-3 rounded-xl border p-3 text-start text-sm hover:bg-muted">
      {done[i] ? <Check className="size-5 shrink-0 text-success"/> : <CircleAlert className="size-5 shrink-0 text-amber-500"/>}
      <span className="flex-1 font-medium">{t(label)}</span>
      {!done[i] && step !== 4 && <span className="text-xs text-accent-foreground">{t(steps[step])}</span>}
    </button>)}</div>;
}

export function timeLabel(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2,"0")).join(":");
}
