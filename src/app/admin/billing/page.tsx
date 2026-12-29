"use client";

import { useState } from "react";
import { usePersian, useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAdminQuery } from "../_lib/api";
import type { AdminUser, Page } from "../_lib/contracts";
import { SearchField, useListSearch } from "../_components/content-list";
import { Empty, Field, Filters, Heading, Pagination, Panel, Pending, Pill, QueryError } from "../_components/ui";

const states = ["Pending", "Succeeded", "Failed", "Cancelled", "Expired"];
type Report = {
  period: { from: string; to: string; timeZone: string };
  orders: number; successfulPurchases: number; buyers: number;
  statuses: { status: string; count: number }[];
  sales: { provider: string; currency: string; amountMinor: number; fulfilledCredits: number; awaitingFulfillment: number }[];
};
type Order = {
  id: string; displayName: string; email: string; packageName: string; credits: number;
  currency: string; amountMinor: number; provider: string; paymentStatus: string; isFulfilled: boolean;
  createdAt: string; paymentResolvedAt: string | null; fulfilledAt: string | null; reportedAt: string;
};

function BuyerFilter({ select }: { select: (user: AdminUser) => void }) {
  const t = useTranslate();
  const { input, search, setInput } = useListSearch();
  const [active, setActive] = useState(true);
  const [page, setPage] = useState(1);
  const users = useAdminQuery<Page<AdminUser>>("users", { search, page, pageSize: 5, isActive: active }, !!search);
  return <div className="space-y-2">
    <SearchField label={t("Filter by user")} placeholder={t("Search by name or email…")} value={input} onChange={v => { setInput(v); setPage(1); }} />
    {input.trim() && <>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!active} onChange={e => { setActive(!e.target.checked); setPage(1); }} />{t("Deactivated")}</label>
      {users.isError ? <QueryError error={users.error} retry={() => void users.refetch()} /> :
        !users.data || search !== input.trim() ? <Pending /> : <>
          {users.data.items.map(u => <button key={u.id} onClick={() => select(u)} className="block w-full rounded-lg p-2 text-start text-sm break-all hover:bg-muted">{u.displayName} · <bdi>{u.email}</bdi></button>)}
          {!users.data.totalCount && <p>{t("Try another search or filter.")}</p>}
          <Pagination result={users.data} setPage={setPage} />
        </>}
    </>}
  </div>;
}

export default function BillingPage() {
  const t = useTranslate();
  const locale = usePersian() ? "fa-IR" : "en-US";
  const [buyer, setBuyer] = useState<AdminUser>();
  const [dates, setDates] = useState({ from: "", to: "" });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [term, setTerm] = useState("");
  function reset(next = 1) { setPage(next); setStatus(""); setTerm(""); }
  const invalid = dates.from && dates.to && (dates.from > dates.to ||
    Date.parse(dates.to) - Date.parse(dates.from) >= 366 * 86400000);
  const params = { userId: buyer?.id, from: dates.from || undefined, to: dates.to || undefined, timeZone: "Asia/Tehran" };
  const report = useAdminQuery<Report>("billing/report", params, !invalid);
  const purchases = useAdminQuery<{ orders: Page<Order> }>("billing/purchases", { ...params, page, pageSize: 8 }, !invalid);
  const data = report.data;
  const orders = purchases.data?.orders;
  const rows = orders?.items.filter(o => (!status || o.paymentStatus === status) &&
    [o.id, o.email, o.displayName].join(" ").toLowerCase().includes(term.trim().replace(/^#/, "").toLowerCase()));
  const price = (o: { currency: string; amountMinor: number }) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: o.currency }).format(o.amountMinor / 100);
  const date = (value: string | null) => value ? new Date(value).toLocaleString(locale, { timeZone: params.timeZone, dateStyle: "medium", timeStyle: "short" }) : "—";
  const pending = data?.statuses.find(s => s.status === "Pending")?.count ?? 0;
  return <>
    <Heading title={t("Billing")} description={t("Read-only sales and orders · Tehran time")} />
    <Panel className="grid items-start gap-4 md:grid-cols-2">
      {buyer ? <div className="flex flex-wrap items-center gap-2 text-sm break-all"><bdi>{buyer.email}</bdi>
        <Button variant="outline" onClick={() => { setBuyer(undefined); reset(); }}>{t("All users")}</Button></div> :
        <BuyerFilter select={user => { setBuyer(user); reset(); }} />}
      <div className="grid gap-3 sm:grid-cols-2">
        {(["from", "to"] as const).map(key => <Field key={key} name={key} label={t(key === "from" ? "From" : "To")}>{props =>
          <input {...props} type="date" dir="ltr" value={dates[key]} onChange={e => { setDates({ ...dates, [key]: e.target.value }); reset(); }} />}</Field>)}
      </div>
      <Button className="w-fit" variant="outline" onClick={() => { setBuyer(undefined); setDates({ from: "", to: "" }); reset(); }}>{t("Reset filters")}</Button>
      {data && !invalid && <bdi className="text-sm text-muted-foreground">{data.period.from} – {data.period.to}</bdi>}
    </Panel>
    {invalid ? <p role="alert">{t("Select a valid range of up to 366 days.")}</p> : <>
      {report.isError ? <QueryError error={report.error} retry={() => void report.refetch()} /> : !data ? <Pending /> : <>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[["Total orders", data.orders], ["Succeeded", data.successfulPurchases], ["Pending", pending],
            ["Failed · Cancelled · Expired", data.orders - data.successfulPurchases - pending]].map(([label, count]) =>
            <Panel key={label}><p className="text-sm text-muted-foreground">{t(String(label))}</p><strong className="mt-2 block text-2xl">{count.toLocaleString(locale)}</strong></Panel>)}
        </div>
        {data.sales.map(s => <Panel key={s.provider + s.currency} className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <strong>{s.provider} · {price(s)}</strong><span>{t("Credits delivered")} · {s.fulfilledCredits.toLocaleString(locale)}</span>
          <span>{t("Awaiting fulfillment")} · {s.awaitingFulfillment.toLocaleString(locale)}</span>
        </Panel>)}
      </>}
      {purchases.isError ? <QueryError error={purchases.error} retry={() => void purchases.refetch()} /> : !orders ? <Pending /> :
        !orders.totalCount ? <Empty title={t("No orders in this period")} /> : <>
          <Panel className="space-y-4">
            <SearchField label={t("Search and filter this page")} placeholder={t("Order ID or email")} value={term} onChange={setTerm} />
            <Filters label={t("Payment status")} value={status} choices={[{ value: "", label: "All" }, ...states.map(value => ({ value, label: value }))]} onChange={setStatus} />
            <div className="divide-y">
              {!rows?.length && <p>{t("No matches on this page")}</p>}
              {rows?.map(o => <article key={o.id} className="grid items-center gap-3 py-4 text-sm sm:grid-cols-2 xl:grid-cols-[2fr_1.2fr_1fr_1fr_auto]">
                <div className="min-w-0"><bdi className="block font-semibold break-all">{o.email}</bdi><bdi className="text-muted-foreground">#{o.id.slice(0,8)}</bdi></div>
                <div>{o.packageName}<p className="text-muted-foreground">{t("{0} credits", o.credits.toLocaleString(locale))}</p></div>
                <div>{price(o)}<p className="text-xs text-muted-foreground">{date(o.reportedAt)}</p></div>
                <Pill tone={o.paymentStatus === "Succeeded" ? "success" : o.paymentStatus === "Pending" ? "warning" : "neutral"}>{t(o.paymentStatus)}</Pill>
                <Dialog><DialogTrigger asChild><Button variant="outline">{t("View order")}</Button></DialogTrigger>
                  <DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{t("Order details")}</DialogTitle>
                    <DialogDescription className="break-all">{o.displayName} · {o.email}</DialogDescription></DialogHeader>
                    <dl className="divide-y text-sm">{[["Order ID", o.id], ["Package", o.packageName], ["Credits", o.credits.toLocaleString(locale)],
                      ["Price", price(o)], ["Provider", o.provider], ["Payment status", t(o.paymentStatus)], ["Created", date(o.createdAt)],
                      ["Payment resolved", date(o.paymentResolvedAt)], ["Credits delivered", o.isFulfilled ? date(o.fulfilledAt) : t("No")]].map(([label, value]) =>
                      <div key={label} className="flex flex-wrap justify-between gap-2 py-3"><dt>{t(label)}</dt><dd className="font-medium break-all"><bdi>{value}</bdi></dd></div>)}</dl>
                  </DialogContent></Dialog>
              </article>)}
            </div>
          </Panel>
          <Pagination result={orders} setPage={reset} />
        </>}
    </>}
  </>;
}
