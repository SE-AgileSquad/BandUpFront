import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslate } from "@/i18n/language";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { authKeys } from "@/lib/auth-api";
import { ApiError } from "@/types/api";
import type { AuthUser } from "@/types/auth";

type Params = Record<string, string | number | boolean | undefined>;
export type AdminActionEntry = { id: string; createdAt: string; message: string; target?: string; resource: string };
export const activityKey = (userId?: string) => ["admin-session-activity", userId] as const;

export function adminQueryKey(path: string, params?: Params) {
  return ["admin", path, params] as const;
}

export function useAdminQuery<T>(path: string, params?: Params, enabled = true, options?: { staleTime?: number }) {
  return useQuery({
    queryKey: adminQueryKey(path, params),
    queryFn: async ({ signal }) => (await api.get<T>(`/api/admin/${path}`, { params, signal })).data,
    enabled,
    retry: false,
    ...options,
  });
}

export async function writeAdmin<T = void>(method: "post" | "put" | "patch" | "delete", path: string, data: object = {}) {
  return (await api.request<T>({ method, url: `/api/admin/${path}`, data, timeout: 20000 })).data;
}

export function useAdminAction<T, Input>(
  action: (input: Input) => Promise<T>,
  resources: string[],
  success?: string,
  complete?: (result: T) => void,
  target?: string | ((input: Input) => string | undefined),
) {
  const t = useTranslate();
  const client = useQueryClient();
  const actor = client.getQueryData<AuthUser | null>(authKeys.me)?.id;
  return useMutation({
    mutationFn: action,
    onSuccess: async (result, input) => {
      if (actor && success && client.getQueryData<AuthUser | null>(authKeys.me)?.id === actor) {
        const entry = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), message: success, resource: resources[0], target: typeof target === "function" ? target(input) : target };
        client.setQueryDefaults(activityKey(actor), { gcTime: Infinity });
        client.setQueryData<AdminActionEntry[]>(activityKey(actor), (entries = []) => [entry, ...entries].slice(0, 40));
      }
      await client.invalidateQueries({
        predicate: ({ queryKey: [scope, key] }) =>
          scope === "admin" && typeof key === "string" &&
          resources.some((resource) => key === resource || key.startsWith(`${resource}/`)),
      });
      if (success) toast.success(t(success));
      complete?.(result);
    },
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        void client.invalidateQueries({ queryKey: authKeys.me });
      }
    },
  });
}

export function errorFields(error: unknown): Record<string, string[]> {
  if (!(error instanceof ApiError) || !error.details || typeof error.details !== "object") return {};
  const { errors } = error.details as { errors?: Record<string, string[]> };
  return errors ?? {};
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 0) return "Could not reach the server. Check your connection and try again.";
    if (error.status === 401) return "Your session has expired. Sign in again to continue.";
    if (error.status === 403) return "You don’t have permission to perform this action.";
    if (error.status === 404) return "This item could not be found.";
    if (error.status >= 500) return "The server could not complete the request. Try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}
