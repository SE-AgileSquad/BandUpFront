"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import Link from "next/link";
import { Heading, Empty, Pagination, Pending } from "@/app/admin/_components/ui";
import { useBillingQuery, type BillingPage, type CreditTransaction, type PurchaseOrder } from "@/lib/billing";
import { billingBack, BillingCell, billingDate, BillingError, BillingTable, creditReason, orderHref, OrdersTable } from "./billing-ui";

export function PurchaseHistory() {
  const t = useTranslate();
  const [page, setPage] = useState(1);
  const orders = useBillingQuery<BillingPage<PurchaseOrder>>("orders", page, 10);
  return <>
    <Heading title={t("Purchase history")} description={t("Your orders, newest first.")} back={billingBack} />
    {orders.isPending ? <Pending label={t("Loading purchases…")} /> : orders.isError ?
      <BillingError error={orders.error} retry={() => void orders.refetch()} /> : <>
        <OrdersTable orders={orders.data.items} />
        <Pagination result={orders.data} setPage={setPage} />
      </>}
  </>;
}

export function CreditHistory() {
  const t = useTranslate();
  const [page, setPage] = useState(1);
  const entries = useBillingQuery<BillingPage<CreditTransaction>>("credits/transactions", page, 10);
  return <>
    <Heading title={t("Credit history")} description={t("Every credit change on your account, newest first.")} back={billingBack} />
    {entries.isPending ? <Pending label="Loading credit history…" /> : entries.isError ?
      <BillingError error={entries.error} retry={() => void entries.refetch()} /> : <>
        {entries.data.items.length ? <BillingTable label={t("Credit transactions")} columns={["Date", "Reason", "Change", "Reference"]}>
          {entries.data.items.map((entry) => <tr key={entry.id} className="grid grid-cols-2 items-center gap-3 p-4 md:table-row">
            <BillingCell label={t("Date")}>{billingDate(entry.createdAt)}</BillingCell>
            <BillingCell label={t("Reason")}><span className="font-semibold">{t(creditReason(entry.reason))}</span></BillingCell>
            <BillingCell label="Change"><span className={entry.delta > 0 ? "font-semibold text-success" : "font-semibold text-destructive"}>{entry.delta > 0 ? "+" : ""}{entry.delta}</span></BillingCell>
            <BillingCell label="Reference">{entry.reason === "PurchaseGrant" && entry.referenceId ?
              <Link className="font-medium text-accent-foreground underline-offset-4 hover:underline" href={orderHref(entry.referenceId)}>{t("View order")}</Link> :
              entry.referenceId ? <span title={entry.referenceId} className="font-mono text-xs">{entry.referenceId.slice(0, 8)}</span> : "—"}</BillingCell>
          </tr>)}
        </BillingTable> : <Empty title={t("No credit activity yet")} />}
        <Pagination result={entries.data} setPage={setPage} />
      </>}
  </>;
}
