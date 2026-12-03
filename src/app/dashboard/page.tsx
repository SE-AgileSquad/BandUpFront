import { DashboardHome } from "@/features/dashboard/dashboard-home";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";

export const metadata = pageMetadata(DASHBOARD_PAGE_TITLES.home);

export default function DashboardPage() {
    return <DashboardHome />;
}
