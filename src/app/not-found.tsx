import { ErrorScreen } from "@/components/layout/error-screen";
import { ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      title="Page not found"
      description="The page may have moved or the address may be incorrect."
      action={{ href: ROUTES.HOME, label: "Back to home" }}
    />
  );
}
