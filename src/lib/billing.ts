"use client";

import { useQuery, type QueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/axios";
import { authKeys } from "@/lib/auth-api";
import { ApiError } from "@/types/api";

export type BillingPage<T> = { items: T[]; page: number; pageSize: number; totalCount: number };
export type CreditPackage = { id: string; name: string; credits: number; amountMinor: number; currency: string };
export type PaymentOutcome = "Succeeded" | "Failed" | "Cancelled";
export type PaymentStatus = PaymentOutcome | "Pending" | "Expired";
export type PurchaseOrder = {
  id: string; packageName: string; credits: number; amountMinor: number; currency: string;
  provider: string; paymentStatus: PaymentStatus; isFulfilled: boolean;
  createdAt: string; expiresAt: string; paymentResolvedAt: string | null; fulfilledAt: string | null;
};
export type CreditTransaction = { id: string; delta: number; reason: string; referenceId: string | null; createdAt: string };

export function useBillingQuery<T>(path: string, page?: number, pageSize?: number, enabled = true) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["billing", user?.id, path, page, pageSize],
    queryFn: async ({ signal }) =>
      (await api.get<T>(`/api/billing/${path}`, { params: { page, pageSize }, signal })).data,
    enabled: Boolean(user && enabled),
    retry: false,
  });
}

export async function createOrder(packageId: string, requestId: string) {
  return (await api.post<{ order: PurchaseOrder }>("/api/billing/orders", { packageId, requestId }, { timeout: 15000 })).data.order;
}

export async function completeOrder(id: string, outcome: PaymentOutcome) {
  return (await api.post<PurchaseOrder>(`/api/billing/mock/orders/${id}/complete`, { outcome }, { timeout: 15000 })).data;
}

export async function refreshCredits(client: QueryClient) {
  await Promise.all([
    client.invalidateQueries({ queryKey: ["billing"] }),
    client.invalidateQueries({ queryKey: authKeys.me }),
  ]);
}

export function isUncertain(error: unknown) {
  return !(error instanceof ApiError) || error.status === 0 || error.status === 408 || error.status >= 500;
}

export const isBillingUnavailable = (error: unknown) => error instanceof ApiError && error.status === 404;

export function formatPrice({ amountMinor, currency }: Pick<CreditPackage, "amountMinor" | "currency">) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountMinor / 100);
}

const reasonLabels = new Map([
  ["SignupBonus", "Sign-up bonus"], ["PurchaseGrant", "Credit purchase"],
  ["AdminGrant", "Admin credit grant"], ["AdminAdjust", "Admin adjustment"],
  ["WritingCharge", "Writing check"], ["WritingRefund", "Writing refund"],
]);

export const creditReason = (reason: string) => reasonLabels.get(reason) ?? reason;

// Keep the same intent after reloads when a response was lost.
export function readPurchaseIntent(key: string) {
  try { return window.sessionStorage.getItem(key); } catch { return null; }
}

export function savePurchaseIntent(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch { /* The active checkout still retains its intent in memory. */ }
}
