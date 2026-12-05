"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Coins, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Empty, ErrorNotice, Heading, Panel, Pending, Pill } from "@/app/admin/_components/ui";
import { useAuth } from "@/hooks/use-auth";
import { createOrder, formatPrice, isBillingUnavailable, isUncertain, readPurchaseIntent, savePurchaseIntent, useBillingQuery, type BillingPage, type CreditPackage, type PurchaseOrder } from "@/lib/billing";
import { billing, BillingError, BillingUnavailable, OrdersTable, orderHref, TestCheckout } from "./billing-ui";

export function BillingOverview() {
  const { user } = useAuth();
  const packs = useBillingQuery<CreditPackage[]>("packages");
  const balance = useBillingQuery<{ balance: number }>("credits");
  const orders = useBillingQuery<BillingPage<PurchaseOrder>>("orders", 1, 3);
  const offers = packs.data ?? [];
  const ranked = [...offers].sort((a, b) => a.amountMinor / a.credits - b.amountMinor / b.credits);
  const [lowest] = ranked;
  const highest = ranked.at(-1);
  const best = lowest && highest && ranked.every((item) => item.currency === lowest.currency) &&
    lowest.amountMinor / lowest.credits < highest.amountMinor / highest.credits ? lowest.id : null;

  return <>
    <Heading title="Billing" description="Buy credits and review your purchases." action={<div className="grid w-full gap-2 sm:flex sm:w-auto">
      <Button variant="outline" className="h-11" asChild><Link href={`${billing}/purchases`}>Purchase history</Link></Button>
      <Button variant="outline" className="h-11" asChild><Link href={`${billing}/credits`}>Credit history</Link></Button>
    </div>} />
    {isBillingUnavailable(packs.error) ? <BillingUnavailable /> : <>
      <section className="relative isolate overflow-hidden rounded-card bg-linear-to-br from-[#6545ed] via-[#5834e3] to-[#4426bd] p-5 text-white sm:p-7 dark:from-[#4d31c7] dark:via-[#39248e] dark:to-[#281961]">
        <div className="relative z-10 grid min-h-32 max-w-[70%] content-center justify-items-start gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold"><Coins className="size-4" aria-hidden />Credit balance</span>
          <p aria-live="polite" className="text-4xl font-bold tabular-nums sm:text-5xl">
            {balance.data?.balance.toLocaleString("en-US") ?? (balance.isPending ? "…" : "—")} <span className="text-sm font-medium sm:text-base">credits</span>
          </p>
          {balance.isError ? <Button size="sm" variant="outline" className="bg-white text-[#4426bd]" onClick={() => void balance.refetch()}>Retry balance</Button> :
            <p className="text-sm text-white/90">Choose a package to top up your balance.</p>}
        </div>
        <Image src="/images/auth/img_mascot_celebrating.png" alt="" width={164} height={164} preload className="absolute top-1/2 right-2 w-24 -translate-y-1/2 object-contain drop-shadow-lg sm:right-6 sm:w-37" />
      </section>
      <section aria-labelledby="buy-credits" className="space-y-4">
        <div><h2 id="buy-credits" className="text-xl font-semibold">Buy credits</h2><p className="text-sm text-muted-foreground">Compare packages and choose how many credits to add.</p></div>
        {packs.isPending ? <Pending label="Loading packages…" /> : packs.isError ?
          <BillingError error={packs.error} retry={() => void packs.refetch()} /> : offers.length === 0 ?
            <Empty title="No packages available" description="Check back when credit sales reopen." /> :
            <div className={`grid gap-4 sm:grid-cols-2 ${offers.length > 2 ? "xl:grid-cols-3" : ""}`}>
              {offers.map((offer) => <Panel key={offer.id} className={`flex flex-col gap-3 ${best === offer.id ? "border-primary/55 bg-linear-to-b from-primary-soft/45 to-card" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold wrap-break-word">{offer.name}</h3>
                  {best === offer.id && <Pill tone="brand"><Sparkles className="mr-1 size-3" aria-hidden />Best value per credit</Pill>}
                </div>
                <p className="text-3xl font-bold tabular-nums">{offer.credits.toLocaleString("en-US")} <span className="text-sm font-medium text-muted-foreground">credits</span></p>
                <p className="mt-auto text-lg font-semibold">{formatPrice(offer)} <span className="text-sm font-medium text-muted-foreground">{offer.currency}</span></p>
                {user && <BuyPackage key={user.id} offer={offer} userId={user.id} />}
              </Panel>)}
            </div>}
      </section>
      <section aria-labelledby="recent-purchases" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="recent-purchases" className="text-xl font-semibold">Recent purchases</h2>
          <Button variant="ghost" asChild><Link href={`${billing}/purchases`}>View all<ArrowRight aria-hidden /></Link></Button></div>
        {orders.isPending ? <Pending label="Loading purchases…" /> : orders.isError ?
          <BillingError error={orders.error} retry={() => void orders.refetch()} /> : <OrdersTable orders={orders.data.items} />}
      </section>
    </>}
  </>;
}

function BuyPackage({ offer, userId }: { offer: CreditPackage; userId: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const client = useQueryClient();
  const key = `bandup:purchase:${userId}:${offer.id}`;
  const [intent, setIntent] = useState<string | null>(null);
  const purchase = useMutation({
    mutationFn: (id: string) => createOrder(offer.id, id),
    onSuccess: (order) => {
      savePurchaseIntent(key, null);
      setIntent(null);
      void client.invalidateQueries({ queryKey: ["billing", userId, "orders"] });
      router.push(orderHref(order.id));
      setOpen(false);
    },
    onError: (error) => {
      if (!isUncertain(error)) {
        savePurchaseIntent(key, null);
        setIntent(null);
      }
    },
  });

  function confirm() {
    if (purchase.isPending) return;
    const requestId = intent ?? readPurchaseIntent(key) ?? crypto.randomUUID();
    savePurchaseIntent(key, requestId);
    setIntent(requestId);
    purchase.mutate(requestId);
  }

  return <Dialog open={open} onOpenChange={(next) => {
    if (purchase.isPending) return;
    if (next) purchase.reset();
    setOpen(next);
  }}>
    <DialogTrigger asChild><Button className="h-11 w-full rounded-xl bg-[#6341e8] text-white" aria-label={`Buy ${offer.name} credits`}>Buy credits</Button></DialogTrigger>
    <DialogContent showCloseButton={!purchase.isPending} className="max-h-[90dvh] overflow-auto rounded-card">
      <DialogHeader><DialogTitle>Confirm package</DialogTitle><DialogDescription>Review the package before creating your order.</DialogDescription></DialogHeader>
      <TestCheckout />
      <dl className="grid grid-cols-2 gap-3 rounded-xl border p-4 text-sm">
        <dt>Package</dt><dd className="text-right font-semibold wrap-break-word">{offer.name}</dd>
        <dt>Credits</dt><dd className="text-right font-semibold">{offer.credits}</dd>
        <dt>Total</dt><dd className="text-right font-semibold">{formatPrice(offer)} {offer.currency}</dd>
      </dl>
      <ErrorNotice error={purchase.error} />
      {purchase.isError && isUncertain(purchase.error) && <p className="text-sm text-muted-foreground">Retry to recover this same order.</p>}
      <DialogFooter>
        <Button variant="outline" disabled={purchase.isPending} onClick={() => setOpen(false)}>Back</Button>
        <Button disabled={purchase.isPending} onClick={confirm}>{purchase.isPending ? "Creating order…" : purchase.isError ? "Retry" : "Continue to checkout"}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
