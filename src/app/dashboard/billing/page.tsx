import { pageMetadata } from "@/constants/dashboard-nav";
import { BillingOverview } from "./_components/overview";

export const metadata = pageMetadata("Billing");
export default function BillingPage() { return <BillingOverview />; }
