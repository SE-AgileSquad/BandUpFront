"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { creditReason, isUncertain, refreshCredits, type CreditTransaction } from "@/lib/billing";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import type { AdminUser, Page } from "../_lib/contracts";
import { dateLabel, ErrorNotice, Field, Pagination, Pending, QueryError } from "./ui";

type CreditBalance = { userId: string; displayName: string; email: string; balance: number | null };
type LedgerItem = CreditTransaction & { createdByAdminId: string | null; note: string | null };
type Adjustment = { delta: number; note: string | null; requestId: string };
type AdjustmentResult = { balance: number; delta: number; adjustmentId: string; isReplay: boolean };
const max = 2147483647;

export function AccountCredits({ account }: { account: AdminUser }) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<Adjustment | null>(null);
  const [pending, setPending] = useState(false);
  return <Dialog open={open} onOpenChange={(next) => {
    if (!pending) setOpen(next);
  }}>
    <DialogTrigger asChild><Button type="button" variant="outline"><Coins aria-hidden />{t("Credits")}</Button></DialogTrigger>
    <DialogContent showCloseButton={!pending} className="max-h-[90dvh] overflow-auto rounded-card sm:max-w-2xl">
      <DialogHeader><DialogTitle>{t("Manage credits")}</DialogTitle><DialogDescription>{account.displayName} · {account.email}</DialogDescription></DialogHeader>
      {open && <CreditsForm account={account} intent={intent} setIntent={setIntent} setPending={setPending} />}
    </DialogContent>
  </Dialog>;
}

function CreditsForm({ account, intent, setIntent, setPending }: {
  account: AdminUser; intent: Adjustment | null; setIntent: (intent: Adjustment | null) => void; setPending: (pending: boolean) => void;
}) {
  const t = useTranslate();
  const client = useQueryClient();
  const [deltaText, setDelta] = useState(intent ? String(intent.delta) : "");
  const [note, setNote] = useState(intent?.note ?? "");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<AdjustmentResult | null>(null);
  const path = `users/${account.id}/credits`;
  const balance = useAdminQuery<CreditBalance>(path, undefined, true, { staleTime: 0 });
  const history = useAdminQuery<Page<LedgerItem>>(`${path}/history`, { page, pageSize: 5 });
  const save = useAdminAction((input: Adjustment) => writeAdmin<AdjustmentResult>("post", `${path}/adjustments`, input),
    ["users"], "Credits updated.", (response) => {
      setResult(response);
      setIntent(null);
      setDelta("");
      setNote("");
      setPage(1);
      void refreshCredits(client);
    }, account.email);
  const current = balance.data?.balance;
  const delta = Number(deltaText);
  const validDelta = /^[-+]?\d+$/.test(deltaText) && Number.isInteger(delta) && delta !== 0 && Math.abs(delta) <= max;
  const preview = current != null && validDelta ? current + delta : null;
  const validPreview = preview != null && preview >= 0 && preview <= max;

  function submit() {
    if (save.isPending || (!intent && (!validPreview || balance.isFetching || balance.isError))) return;
    const request = intent ?? { delta, note: note.trim() || null, requestId: crypto.randomUUID() };
    setIntent(request);
    setResult(null);
    setPending(true);
    void save.mutateAsync(request).catch((error: unknown) => {
      if (!isUncertain(error)) {
        setIntent(null);
        void balance.refetch();
      }
    }).finally(() => setPending(false));
  }

  return <>
    {balance.isPending ? <Pending label={t("Loading balance…")} /> : balance.isError ?
      <QueryError error={balance.error} retry={() => void balance.refetch()} /> :
      <p className="rounded-xl bg-primary-soft p-3 text-sm">{t("Current balance")} <strong className="ms-1">{current == null ? t("No credit account") : t("{0} credits", current.toLocaleString("en-US"))}</strong></p>}
    {(current != null || intent) && <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); submit(); }}>
      <fieldset disabled={Boolean(intent) || save.isPending} className="grid gap-3">
        <div className="flex flex-wrap gap-2" aria-label={t("Suggested amounts")}>{[1, 3, 5].map((amount) =>
          <Button type="button" key={amount} variant={delta === amount ? "default" : "outline"} aria-pressed={delta === amount}
            className="rounded-full" onClick={() => setDelta(String(amount))}>+{amount}</Button>)}</div>
        <Field label={t("Credit adjustment")} name="delta" error={save.error} hint={t("Use a positive number to add credits or a negative number to deduct them.")}>
          {(props) => <input {...props} type="number" step={1} min={-max} max={max} value={deltaText} onChange={(event) => setDelta(event.target.value)} required />}
        </Field>
        <Field label={t("Note (optional)")} name="note" error={save.error}>{(props) =>
          <input {...props} maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} />}</Field>
      </fieldset>
      {preview != null && !intent && <p className={`rounded-xl border p-3 text-sm ${validPreview ? "bg-primary-soft" : "bg-destructive-bg text-destructive"}`} role="status">
        {validPreview ? t("Balance after adjustment · {0} credits", preview.toLocaleString("en-US")) : t("The resulting balance must be between 0 and 2,147,483,647.")}</p>}
      <ErrorNotice error={save.error} omitFields={["delta", "note"]} />
      {intent && !save.isPending && <p className="text-sm text-muted-foreground">{t("Retry to confirm the same adjustment. Its request ID prevents duplicate credits.")}</p>}
      <Button type="submit" disabled={save.isPending || (!intent && (!validPreview || balance.isFetching || balance.isError))}>
        {save.isPending ? t("Saving adjustment…") : intent ? t("Retry adjustment") : validDelta ? `${delta > 0 ? t("Add") : t("Deduct")} ${Math.abs(delta)} ${Math.abs(delta) === 1 ? t("credit") : t("credits")}` : t("Apply adjustment")}
      </Button>
    </form>}
    {result && <p role="status" className="rounded-xl bg-success-bg p-3 text-sm font-medium text-success">{t("Credits updated. Confirmed balance ·")} {result.balance.toLocaleString("en-US")}</p>}
    <section className="space-y-3 border-t pt-4">
      <h3 className="font-semibold">{t("Credit activity log")}</h3>
      {history.isPending ? <Pending label={t("Loading credit history…")} /> : history.isError ?
        <QueryError error={history.error} retry={() => void history.refetch()} /> : <>
          {history.data.items.length ? <ul className="divide-y rounded-xl border">
            {history.data.items.map((entry) => <li key={entry.id} className="grid gap-1 p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2"><strong>{creditReason(entry.reason)}</strong>
                <span className={entry.delta > 0 ? "text-success" : "text-destructive"}>{entry.delta > 0 ? "+" : ""}{entry.delta}</span></div>
              <p className="text-xs text-muted-foreground">{dateLabel(entry.createdAt)}</p>
              {entry.note && <p className="wrap-break-word">{entry.note}</p>}
              {entry.createdByAdminId && <p className="wrap-break-word text-xs text-muted-foreground">{t("Admin")} {entry.createdByAdminId}</p>}
              {entry.referenceId && <p className="wrap-break-word text-xs text-muted-foreground">{t("Reference")} {entry.referenceId}</p>}
            </li>)}
          </ul> : <p className="text-sm text-muted-foreground">{t("No credit activity yet.")}</p>}
          <Pagination result={history.data} setPage={setPage} />
        </>}
    </section>
  </>;
}
