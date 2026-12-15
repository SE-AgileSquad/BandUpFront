"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BadgeDollarSign, CreditCard, Flame, Gem, History, List, ShoppingCart, Star, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Empty, ErrorNotice, Pending } from "@/app/admin/_components/ui";
import { useAuth } from "@/hooks/use-auth";
import { createOrder, formatPrice, isBillingUnavailable, isUncertain, readPurchaseIntent, savePurchaseIntent, useBillingQuery, type BillingPage, type CreditPackage, type PurchaseOrder } from "@/lib/billing";
import { billing, BillingError, BillingUnavailable, OrdersTable, orderHref, TestCheckout } from "./billing-ui";

export function BillingOverview() {
  const t = useTranslate();
  const { user } = useAuth();
  const packs = useBillingQuery<CreditPackage[]>("packages");
  const balance = useBillingQuery<{ balance: number }>("credits");
  const orders = useBillingQuery<BillingPage<PurchaseOrder>>("orders", 1, 3);
  const offers = packs.data ?? [];
  const displayOffers = [...offers].sort((a, b) => a.credits - b.credits);
  const popularId = displayOffers.length > 1 ? displayOffers[Math.floor(displayOffers.length / 2)]?.id : null;

  return <div className="flex flex-col gap-7">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-[20px] bg-primary-soft text-primary shadow-sm">
          <CreditCard className="size-8" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("Billing")}</h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">{t("Buy credits and review your purchases.")}</p>
        </div>
      </div>
      <div className="grid w-full gap-2 sm:flex sm:w-auto">
        <Button variant="outline" className="h-11 rounded-full bg-card px-4 shadow-sm" asChild>
          <Link href={`${billing}/purchases`}><History className="size-4 text-primary" aria-hidden="true" />{t("Purchase history")}</Link>
        </Button>
        <Button variant="outline" className="h-11 rounded-full bg-card px-4 shadow-sm" asChild>
          <Link href={`${billing}/credits`}><List className="size-4 text-primary" aria-hidden="true" />{t("Credit history")}</Link>
        </Button>
      </div>
    </header>
    {isBillingUnavailable(packs.error) ? <BillingUnavailable /> : <>
      <section className="relative isolate min-h-[176px] rounded-[26px] bg-linear-to-r rtl:bg-linear-to-l from-[#4320bd] via-[#6438ed] to-[#8458ff] p-6 text-white shadow-[0_16px_38px_-24px_rgba(74,42,197,0.65)] sm:min-h-[190px] sm:p-8">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full rtl:-scale-x-100" viewBox="0 0 1200 220" preserveAspectRatio="none">
          <path d="M0 220V178C180 166 232 103 400 124C550 143 585 210 746 176C898 144 930 58 1050 67C1111 72 1152 97 1200 80V220Z" fill="white" fillOpacity=".09" />
          <path d="M520 220C654 172 693 101 830 106C948 110 1024 190 1200 145V220Z" fill="white" fillOpacity=".12" />
          <path d="M690 0H1200V132C1083 152 1018 117 925 77C843 41 782 31 690 0Z" fill="white" fillOpacity=".07" />
        </svg>
        <Image
          src="/images/billing/balance.png"
          alt=""
          width={340}
          height={220}
          priority
          className="pointer-events-none absolute end-0 bottom-0 z-0 w-[40%] max-w-[300px] object-contain drop-shadow-lg sm:end-[3%] sm:-bottom-6"
        />
        <div className="relative z-10 grid min-h-[124px] max-w-[56%] content-center justify-items-start gap-2 sm:min-h-[132px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm"><BadgeDollarSign className="size-4" aria-hidden="true" />{t("Credit balance")}</span>
          <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-3 wrap-anywhere text-4xl font-extrabold leading-none tabular-nums sm:text-6xl">
            {balance.data?.balance.toLocaleString("en-US") ?? (balance.isPending ? "…" : "—")} <span className="text-lg font-medium sm:text-xl">{t("credits")}</span>
          </p>
          {balance.isError ? <Button size="sm" variant="outline" className="border-white/60 bg-white/95 text-[#4426bd] hover:bg-white" onClick={() => void balance.refetch()}>{t("Retry balance")}</Button> :
            <p className="text-sm text-white/95 sm:text-base">{t("Choose a package to top up your balance.")}</p>}
        </div>
      </section>
      <section aria-labelledby="buy-credits" className="space-y-3">
        <div className="flex items-start gap-3">
          <ShoppingCart className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
          <div><h2 id="buy-credits" className="text-xl font-bold">{t("Buy credits")}</h2><p className="text-sm text-muted-foreground">{t("Compare packages and choose how many credits to add.")}</p></div>
        </div>
        {packs.isPending ? <Pending label={t("Loading packages…")} /> : packs.isError ?
          <BillingError error={packs.error} retry={() => void packs.refetch()} /> : offers.length === 0 ?
            <Empty title={t("No packages available")} description={t("Check back when credit sales reopen.")} /> :
            <div className="grid gap-4 pt-2 md:grid-cols-2 xl:grid-cols-3">
              {displayOffers.map((offer, index) => <PackageCard
                key={offer.id}
                offer={offer}
                userId={user?.id}
                imageSrc={PACKAGE_IMAGES[Math.min(index, PACKAGE_IMAGES.length - 1)]}
                icon={PACKAGE_ICONS[Math.min(index, PACKAGE_ICONS.length - 1)]}
                popular={offer.id === popularId}
              />)}
            </div>}
      </section>
      <section aria-labelledby="recent-purchases" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-3">
            <History className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
            <div><h2 id="recent-purchases" className="text-xl font-bold">{t("Recent purchases")}</h2><p className="text-sm text-muted-foreground">{t("View your latest transactions.")}</p></div>
          </div>
          <Button variant="outline" className="h-10 rounded-full bg-card px-4" asChild><Link href={`${billing}/purchases`}>{t("View all")}<ArrowRight aria-hidden /></Link></Button>
        </div>
        {orders.isPending ? <Pending label={t("Loading purchases…")} /> : orders.isError ?
          <BillingError error={orders.error} retry={() => void orders.refetch()} /> : <OrdersTable orders={orders.data.items} />}
      </section>
    </>}
  </div>;
}

const PACKAGE_IMAGES = [
  "/images/billing/small.png",
  "/images/billing/medium.png",
  "/images/billing/large.png",
] as const;

const PACKAGE_ICONS = [Star, Zap, Gem] as const;

function PackageCard({ offer, userId, imageSrc, icon: PackageIcon, popular }: {
  offer: CreditPackage;
  userId: string | undefined;
  imageSrc: string;
  icon: typeof Star | typeof Zap | typeof Gem;
  popular: boolean;
}) {
  const t = useTranslate();
  return <article className={`relative mt-3 flex min-h-[218px] min-w-0 flex-col overflow-visible rounded-[24px] border bg-card p-5 shadow-[0_10px_28px_-22px_rgba(50,35,130,0.55)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-22px_rgba(50,35,130,0.55)] ${popular ? "border-primary bg-linear-to-br from-primary-soft/35 via-card to-card ring-1 ring-primary/60" : "border-border"}`}>
    {popular && <span className="absolute -top-4 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-linear-to-r from-[#754dff] to-[#5c35e8] px-3 py-1.5 text-xs font-bold text-white shadow-md"><Flame className="size-3.5 fill-amber-300 text-amber-300" aria-hidden="true" />{t("Most popular")}</span>}
    <Image src={imageSrc} alt="" width={180} height={160} className="pointer-events-none absolute top-3 end-2 z-0 h-[132px] w-[38%] max-w-[155px] object-contain sm:h-[145px]" />
    <span className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-bold text-primary"><PackageIcon className="size-3.5 fill-current" aria-hidden="true" />{offer.name}</span>
    <div className="relative z-10 mt-3 max-w-[65%]">
      <p className="text-3xl font-extrabold leading-none tracking-tight text-foreground tabular-nums">{offer.credits.toLocaleString("en-US")} <span className="text-sm font-semibold tracking-normal text-muted-foreground">{t("credits")}</span></p>
      <p className="mt-3 text-base font-bold text-foreground">{formatPrice(offer)} <span className="font-medium text-muted-foreground">{offer.currency}</span></p>
    </div>
    <div className="relative z-10 mt-auto pt-4">
      {userId && <BuyPackage offer={offer} userId={userId} popular={popular} />}
    </div>
  </article>;
}

function BuyPackage({ offer, userId, popular }: { offer: CreditPackage; userId: string; popular: boolean }) {
  const t = useTranslate();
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
    <DialogTrigger asChild>
      <Button
        variant={popular ? "default" : "outline"}
        className={`h-11 w-full rounded-full font-semibold ${popular ? "border-0 bg-linear-to-r from-[#7148f5] to-[#5835df] text-white shadow-sm hover:brightness-105" : "border-primary/65 bg-card text-primary hover:bg-primary-soft"}`}
        aria-label={t("Buy {0} credits", offer.name)}
      >
        {t("Buy credits")}
      </Button>
    </DialogTrigger>
    <DialogContent showCloseButton={!purchase.isPending} className="max-h-[90dvh] overflow-auto rounded-card">
      <DialogHeader><DialogTitle>{t("Confirm package")}</DialogTitle><DialogDescription>{t("Review the package before creating your order.")}</DialogDescription></DialogHeader>
      <TestCheckout />
      <dl className="grid grid-cols-2 gap-3 rounded-xl border p-4 text-sm">
        <dt>{t("Package")}</dt><dd className="text-end font-semibold wrap-break-word">{offer.name}</dd>
        <dt>{t("Credits")}</dt><dd className="text-end font-semibold">{offer.credits}</dd>
        <dt>{t("Total")}</dt><dd className="text-end font-semibold">{formatPrice(offer)} {offer.currency}</dd>
      </dl>
      <ErrorNotice error={purchase.error} />
      {purchase.isError && isUncertain(purchase.error) && <p className="text-sm text-muted-foreground">{t("Retry to recover this same order.")}</p>}
      <DialogFooter>
        <Button variant="outline" disabled={purchase.isPending} onClick={() => setOpen(false)}>{t("Back")}</Button>
        <Button disabled={purchase.isPending} onClick={confirm}>{purchase.isPending ? t("Creating order…") : purchase.isError ? t("Retry") : t("Continue to checkout")}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
