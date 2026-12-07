"use client";

import { useCallback, useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, CircleAlert, Clock3 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Empty, ErrorNotice, Heading, Panel, Pending, QueryError } from "@/app/admin/_components/ui";
import { isResourceId } from "@/app/admin/_lib/contracts";
import { useAuth } from "@/hooks/use-auth";
import { completeOrder, formatPrice, isUncertain, readPurchaseIntent, refreshCredits, savePurchaseIntent, useBillingQuery, type PaymentOutcome, type PurchaseOrder } from "@/lib/billing";
import { ApiError } from "@/types/api";
import { billing, billingBack, billingDate, PaymentBadge, TestCheckout } from "./billing-ui";

const outcomes = [
  { value: "Succeeded", label: "Simulate success" },
  { value: "Failed", label: "Simulate failure" },
  { value: "Cancelled", label: "Simulate cancellation" },
] as const;

export function OrderDetails({ id }: { id: string }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const valid = isResourceId(id);
  const query = useBillingQuery<PurchaseOrder>(`orders/${id}`, undefined, undefined, valid);
  const refetch = query.refetch;
  const check = useCallback(() => {
    void refetch().then(({ data, isSuccess }) => {
      if (isSuccess && data.isFulfilled) void refreshCredits(client);
    });
  }, [refetch, client]);
  const unavailable = !valid || (query.error instanceof ApiError && query.error.status === 404);
  if (unavailable) return <><Heading title="Order details" back={billingBack} /><Empty title="Order unavailable" description="Open an order from your purchase history." action={<Button asChild variant="outline"><Link href={`${billing}/purchases`}>Purchase history</Link></Button>} /></>;
  if (!query.data || !user) return <><Heading title="Order details" back={billingBack} />{query.isError ?
    <QueryError error={query.error} retry={check} /> : <Pending label="Loading order…" />}</>;
  return <OrderView key={`${user.id}:${id}`} userId={user.id} order={query.data} check={check} checking={query.isFetching} checkError={query.error} />;
}

function OrderView({ userId, order, check, checking, checkError }: {
  userId: string; order: PurchaseOrder; check: () => void; checking: boolean; checkError: unknown;
}) {
  const client = useQueryClient();
  const [intent, setIntent] = useState<PaymentOutcome | null>(() => {
    const saved = readPurchaseIntent(`bandup:payment:${userId}:${order.id}`);
    return outcomes.find(({ value }) => value === saved)?.value ?? null;
  });
  const key = `bandup:payment:${userId}:${order.id}`;
  const pending = order.paymentStatus === "Pending";
  const recoverable = order.paymentStatus === "Succeeded" && !order.isFulfilled;
  const balance = useBillingQuery<{ balance: number }>("credits", undefined, undefined, order.isFulfilled);
  useEffect(() => {
    if (!pending) {
      savePurchaseIntent(key, null);
      return;
    }
    const remaining = Date.parse(order.expiresAt) - Date.now();
    if (!Number.isFinite(remaining)) return;
    const timer = window.setTimeout(check, Math.max(1000, remaining + 1000));
    return () => window.clearTimeout(timer);
  }, [check, key, order.expiresAt, pending]);
  const payment = useMutation({
    mutationFn: (outcome: PaymentOutcome) => completeOrder(order.id, outcome),
    onSuccess: async (resolved) => {
      savePurchaseIntent(key, null);
      setIntent(null);
      client.setQueryData(["billing", userId, `orders/${order.id}`, undefined, undefined], resolved);
      await refreshCredits(client);
    },
    onError: (error) => {
      if (!isUncertain(error)) {
        savePurchaseIntent(key, null);
        setIntent(null);
      }
      check();
    },
  });

  function submit(outcome: PaymentOutcome) {
    if (payment.isPending || checking) return;
    const chosen = recoverable ? "Succeeded" : intent ?? outcome;
    savePurchaseIntent(key, chosen);
    setIntent(chosen);
    payment.mutate(chosen);
  }

  if (pending) return <>
    <Heading title="Review order" description="Review the order and choose a test payment result." back={billingBack} />
    {order.provider === "Mock" && <TestCheckout />}
    <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.9fr)]">
      <OrderSummary order={order} />
      <Panel className="grid content-start gap-3 rounded-[26px] border-primary/10 p-5 shadow-[0_12px_34px_-26px_rgba(47,32,118,0.45)] sm:p-6">
        <h2 className="text-xl font-semibold">Payment</h2>
        {order.provider === "Mock" && <>
          <p className="mb-1 text-sm leading-6 text-muted-foreground" aria-live="polite">{payment.isPending ? "Submitting payment result…" : intent ? "Confirm the result of your previous payment attempt." : "Credits are added after a successful payment."}</p>
          {intent ? <Button className="min-h-14 rounded-2xl text-base" disabled={payment.isPending || checking} onClick={() => submit(intent)}>Retry {intent.toLowerCase()} result</Button> :
            outcomes.map(({ label, value }) => <Button key={value} className={`min-h-14 rounded-2xl text-base font-semibold ${value === "Succeeded" ? "bg-primary text-primary-foreground shadow-sm" : "border-primary/20 bg-card text-primary hover:bg-primary-soft"}`} variant={value === "Succeeded" ? "default" : "outline"}
              disabled={payment.isPending || checking} onClick={() => submit(value)}>{label}</Button>)}
        </>}
        <ErrorNotice error={payment.error ?? checkError} />
        <Button variant="ghost" className="mt-1 min-h-11 text-foreground" disabled={payment.isPending || checking} onClick={check}>{checking ? "Checking…" : "Check payment status"}</Button>
      </Panel>
    </div>
  </>;

  const result = {
    Succeeded: order.isFulfilled
      ? ["Credits added", "Your payment succeeded and your order is fulfilled."]
      : ["Payment received", "Your payment succeeded. Credit fulfillment is still pending."],
    Failed: ["Payment failed", "This order did not add credits to your account."],
    Cancelled: ["Payment cancelled", "This order did not add credits to your account."],
    Expired: ["Order expired", "The payment deadline passed. Choose a package to start a new order."],
  }[order.paymentStatus as Exclude<PurchaseOrder["paymentStatus"], "Pending">];
  const Icon = order.isFulfilled ? Check : recoverable ? Clock3 : CircleAlert;
  return <div className="mx-auto grid w-full max-w-xl gap-5">
    <header className="grid justify-items-center gap-3 py-3 text-center" aria-live="polite">
      <span className={`grid size-16 place-items-center rounded-full ${order.isFulfilled ? "bg-success-bg text-success" : "bg-primary-soft text-accent-foreground"}`}><Icon className="size-8" aria-hidden /></span>
      <h1 className="text-3xl font-bold tracking-tight">{result[0]}</h1>
      <p className="text-muted-foreground">{result[1]}</p>
    </header>
    {order.isFulfilled && <Panel className="grid grid-cols-2 divide-x">
      <div><p className="text-sm text-muted-foreground">Credits added</p><p className="text-3xl font-bold text-success">+{order.credits}</p></div>
      <div className="pl-4"><p className="text-sm text-muted-foreground">Current balance</p><p className="text-3xl font-bold">{balance.data?.balance ?? (balance.isPending ? "…" : "—")}</p>
        {balance.isError && <Button variant="ghost" size="sm" onClick={() => void balance.refetch()}>Retry balance</Button>}</div>
    </Panel>}
    <OrderSummary order={order} />
    {recoverable && <div className="grid gap-3">
      <ErrorNotice error={payment.error ?? checkError} />
      {order.provider === "Mock" && <Button disabled={payment.isPending || checking} onClick={() => submit("Succeeded")}>{payment.isPending ? "Processing…" : "Retry credit fulfillment"}</Button>}
      <Button variant="outline" onClick={check} disabled={checking || payment.isPending}>Check payment status</Button>
    </div>}
    <div className="flex flex-wrap justify-center gap-2">
      <Button asChild><Link href={`${billing}/purchases`}>View purchase history</Link></Button>
      <Button asChild variant="outline"><Link href={billing}>Back to Billing</Link></Button>
    </div>
  </div>;
}

function OrderSummary({ order }: { order: PurchaseOrder }) {
  return <Panel className="grid items-stretch gap-5 rounded-[26px] border-primary/10 p-4 shadow-[0_12px_34px_-26px_rgba(47,32,118,0.45)] sm:grid-cols-[minmax(130px,0.72fr)_minmax(0,1.5fr)] sm:gap-6 sm:p-6">
    <div className="relative min-h-[150px] overflow-hidden rounded-[20px] bg-linear-to-br from-primary-soft via-card to-primary-soft/60 sm:min-h-full">
      <Image
        src="/images/billing/payment.png"
        alt=""
        fill
        sizes="(min-width: 640px) 25vw, 100vw"
        className="object-contain p-3"
      />
    </div>
    <div className="min-w-0 space-y-4 py-1">
      <h2 className="text-xl font-semibold">Order summary</h2>
      <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-x-3 gap-y-3 text-sm sm:gap-y-4 [&_dd]:text-right [&_dd]:font-semibold [&_dt]:text-muted-foreground">
        <dt>Package</dt><dd className="wrap-break-word">{order.packageName}</dd>
        <dt>Credits</dt><dd>{order.credits}</dd>
        <dt className="border-t pt-3">Total</dt><dd className="border-t pt-3">{formatPrice(order)} {order.currency}</dd>
        <dt>Created</dt><dd>{billingDate(order.createdAt, true)}</dd>
        <dt>Payment deadline</dt><dd>{billingDate(order.expiresAt, true)}</dd>
        {order.paymentResolvedAt && <><dt>Payment resolved</dt><dd>{billingDate(order.paymentResolvedAt, true)}</dd></>}
        {order.fulfilledAt && <><dt>Credits granted</dt><dd>{billingDate(order.fulfilledAt, true)}</dd></>}
        <dt>Status</dt><dd><PaymentBadge status={order.paymentStatus} /></dd>
        <dt>Order ID</dt><dd className="wrap-break-word font-mono text-xs">{order.id}</dd>
      </dl>
    </div>
  </Panel>;
}
