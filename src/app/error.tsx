"use client";

import { ErrorScreen } from "@/components/layout/error-screen";

export default function AppError({ error, reset, unstable_retry }: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  return <ErrorScreen
    code="500"
    title="Something went wrong"
    description="Try loading this page again."
    reference={error.digest}
    action={{ label: "Try again", retry: unstable_retry ?? reset }}
  />;
}
