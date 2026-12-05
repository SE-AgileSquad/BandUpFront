"use client";

import Link from "next/link";
import { ChevronRight, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { creditReason, formatPrice, isBillingUnavailable, type PaymentStatus, type PurchaseOrder } from "@/lib/billing";
import { Empty, Pill, QueryError } from "@/app/admin/_components/ui";

export const billing = DASHBOARD_ROUTES.BILLING;
export const billingBack = { href: billing, label: "Billing" };
export const orderHref = (id: string) => `${billing}/orders/${id}`;
export { creditReason };

export function billingDate(date: string, withTime = false) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: withTime ? "short" : undefined }).format(new Date(date));
}

export function BillingUnavailable() {
  return <Empty title="Billing is currently unavailable" description="Credit purchases and billing history are unavailable on this server." />;
}

export function BillingError({ error, retry }: { error: unknown; retry: () => void }) {
  return isBillingUnavailable(error) ? <BillingUnavailable /> : <QueryError error={error} retry={retry} />;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  if (status === "Failed") return <span className="inline-flex w-fit rounded-full bg-destructive-bg px-3 py-1 text-xs font-semibold text-destructive">{status}</span>;
  return <Pill tone={status === "Succeeded" ? "success" : status === "Pending" ? "warning" : "neutral"}>{status}</Pill>;
}

export function BillingTable({ label, columns, children }: { label: string; columns: string[]; children: React.ReactNode }) {
  return <div className="overflow-hidden rounded-card border bg-card">
    <table className="block w-full text-left text-sm md:table">
      <caption className="sr-only">{label}</caption>
      <thead className="sr-only md:not-sr-only md:table-header-group">
        <tr className="border-b bg-primary-soft/40">{columns.map((column) => <th key={column} scope="col" className="px-4 py-3 text-xs font-medium text-muted-foreground">{column}</th>)}</tr>
      </thead>
      <tbody className="block divide-y md:table-row-group">{children}</tbody>
    </table>
  </div>;
}

export function BillingCell({ label, children }: { label: string; children: React.ReactNode }) {
  return <td className="min-w-0 wrap-break-word md:px-4 md:py-3">
    <span className="block pb-1 text-xs text-muted-foreground md:hidden">{label}</span>{children}
  </td>;
}

export function OrdersTable({ orders }: { orders: PurchaseOrder[] }) {
  if (!orders.length) return <Empty title="No purchases yet" description="Your orders will appear here after you choose a package." />;
  return <BillingTable label="Purchase orders" columns={["Date", "Package", "Credits", "Price", "Status", "Details"]}>
    {orders.map((order) => <tr key={order.id} className="grid grid-cols-2 items-center gap-3 p-4 md:table-row">
      <BillingCell label="Date">{billingDate(order.createdAt)}</BillingCell>
      <BillingCell label="Package"><span className="font-semibold">{order.packageName}</span></BillingCell>
      <BillingCell label="Credits">{order.credits.toLocaleString("en-US")}</BillingCell>
      <BillingCell label="Price">{formatPrice(order)} {order.currency}</BillingCell>
      <BillingCell label="Status"><PaymentBadge status={order.paymentStatus} /></BillingCell>
      <td className="justify-self-end md:px-3 md:py-3 md:text-right">
        <Button variant="ghost" asChild className="text-accent-foreground"><Link href={orderHref(order.id)} aria-label={`View order for ${order.packageName}`}>View details<ChevronRight aria-hidden /></Link></Button>
      </td>
    </tr>)}
  </BillingTable>;
}

export function TestCheckout() {
  return <div className="flex items-start gap-3 rounded-card border border-primary/35 bg-primary-soft p-4 text-sm">
    <CreditCard className="mt-0.5 size-5 shrink-0 text-accent-foreground" aria-hidden />
    <div><p className="font-semibold">Test checkout</p><p className="mt-1 text-muted-foreground">Payments are simulated. No money is charged and no card details are needed.</p></div>
  </div>;
}
