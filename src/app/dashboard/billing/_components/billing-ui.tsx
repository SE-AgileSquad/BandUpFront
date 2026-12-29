"use client";

import { useTranslate } from "@/i18n/language";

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
  const t = useTranslate();
  return <Empty title={t("Billing is currently unavailable")} description={t("Credit purchases and billing history are unavailable on this server.")} />;
}

export function BillingError({ error, retry }: { error: unknown; retry: () => void }) {
  return isBillingUnavailable(error) ? <BillingUnavailable /> : <QueryError error={error} retry={retry} />;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const t = useTranslate();
  if (status === "Failed") return <span className="inline-flex w-fit rounded-full bg-destructive-bg px-3 py-1 text-xs font-semibold text-destructive">{t(status)}</span>;
  return <Pill tone={status === "Succeeded" ? "success" : status === "Pending" ? "warning" : "neutral"}>{t(status)}</Pill>;
}

export function BillingTable({ label, columns, children }: { label: string; columns: string[]; children: React.ReactNode }) {
  const t = useTranslate();
  return <div className="overflow-hidden rounded-card border bg-card">
    <table className="block w-full text-start text-sm md:table">
      <caption className="sr-only">{t(label)}</caption>
      <thead className="sr-only md:not-sr-only md:table-header-group">
        <tr className="border-b bg-primary-soft/40">{columns.map((column) => <th key={column} scope="col" className="px-4 py-3 text-xs font-medium text-muted-foreground">{t(column)}</th>)}</tr>
      </thead>
      <tbody className="block divide-y md:table-row-group">{children}</tbody>
    </table>
  </div>;
}

export function BillingCell({ label, children }: { label: string; children: React.ReactNode }) {
  const t = useTranslate();
  return <td className="min-w-0 wrap-break-word md:px-4 md:py-3">
    <span className="block pb-1 text-xs text-muted-foreground md:hidden">{t(label)}</span>{children}
  </td>;
}

export function OrdersTable({ orders }: { orders: PurchaseOrder[] }) {
  const t = useTranslate();
  if (!orders.length) return <Empty title={t("No purchases yet")} description={t("Your orders will appear here after you choose a package.")} />;
  return <BillingTable label={t("Purchase orders")} columns={["Date", "Package", "Credits", "Price", "Status", "Details"]}>
    {orders.map((order) => <tr key={order.id} className="grid grid-cols-2 items-center gap-3 p-4 md:table-row">
      <BillingCell label={t("Date")}>{billingDate(order.createdAt)}</BillingCell>
      <BillingCell label={t("Package")}><span className="font-semibold">{order.packageName}</span></BillingCell>
      <BillingCell label={t("Credits")}>{order.credits.toLocaleString("en-US")}</BillingCell>
      <BillingCell label={t("Price")}>{formatPrice(order)} {order.currency}</BillingCell>
      <BillingCell label={t("Status")}><PaymentBadge status={order.paymentStatus} /></BillingCell>
      <td className="justify-self-end md:px-3 md:py-3 md:text-end">
        <Button variant="ghost" asChild className="text-accent-foreground"><Link href={orderHref(order.id)} aria-label={t("View order for {0}", order.packageName)}>View details<ChevronRight aria-hidden /></Link></Button>
      </td>
    </tr>)}
  </BillingTable>;
}

export function TestCheckout() {
  const t = useTranslate();
  return <div className="flex items-start gap-3 rounded-card border border-primary/35 bg-primary-soft p-4 text-sm">
    <CreditCard className="mt-0.5 size-5 shrink-0 text-accent-foreground" aria-hidden />
    <div><p className="font-semibold">{t("Test checkout")}</p><p className="mt-1 text-muted-foreground">{t("Payments are simulated. No money is charged and no card details are needed.")}</p></div>
  </div>;
}
