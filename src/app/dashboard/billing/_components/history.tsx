"use client";

import { useState } from "react";
import Link from "next/link";
import { Heading, Empty, Pagination, Pending } from "@/app/admin/_components/ui";
import { useBillingQuery, type BillingPage, type CreditTransaction, type PurchaseOrder } from "@/lib/billing";
import { billingBack, BillingCell, billingDate, BillingError, BillingTable, creditReason, orderHref, OrdersTable } from "./billing-ui";

export function PurchaseHistory() {
  const [page, setPage] = useState(1);
  const orders = useBillingQuery<BillingPage<PurchaseOrder>>("orders", page, 10);
  return <>
    <Heading title="Purchase history" description="Your orders, newest first." back={billingBack} />
    {orders.isPending ? <Pending label="Loading purchases…" /> : orders.isError ?
      <BillingError error={orders.error} retry={() => void orders.refetch()} /> : <>
        <OrdersTable orders={orders.data.items} />
        <Pagination result={orders.data} setPage={setPage} />
      </>}
  </>;
}

export function CreditHistory() {
  const [page, setPage] = useState(1);
  const entries = useBillingQuery<BillingPage<CreditTransaction>>("credits/transactions", page, 10);
  return <>
    <Heading title="Credit history" description="Every credit change on your account, newest first." back={billingBack} />
    {entries.isPending ? <Pending label="Loading credit history…" /> : entries.isError ?
      <BillingError error={entries.error} retry={() => void entries.refetch()} /> : <>
        {entries.data.items.length ? <BillingTable label="Credit transactions" columns={["Date", "Reason", "Change", "Reference"]}>
          {entries.data.items.map((entry) => <tr key={entry.id} className="grid grid-cols-2 items-center gap-3 p-4 md:table-row">
            <BillingCell label="Date">{billingDate(entry.createdAt)}</BillingCell>
            <BillingCell label="Reason"><span className="font-semibold">{creditReason(entry.reason)}</span></BillingCell>
            <BillingCell label="Change"><span className={entry.delta > 0 ? "font-semibold text-success" : "font-semibold text-destructive"}>{entry.delta > 0 ? "+" : ""}{entry.delta}</span></BillingCell>
            <BillingCell label="Reference">{entry.reason === "PurchaseGrant" && entry.referenceId ?
              <Link className="font-medium text-accent-foreground underline-offset-4 hover:underline" href={orderHref(entry.referenceId)}>View order</Link> :
              entry.referenceId ? <span title={entry.referenceId} className="font-mono text-xs">{entry.referenceId.slice(0, 8)}</span> : "—"}</BillingCell>
          </tr>)}
        </BillingTable> : <Empty title="No credit activity yet" />}
        <Pagination result={entries.data} setPage={setPage} />
      </>}
  </>;
}
