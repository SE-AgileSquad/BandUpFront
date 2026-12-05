import { pageMetadata } from "@/constants/dashboard-nav";
import { PurchaseHistory } from "../_components/history";

export const metadata = pageMetadata("Purchase history");
export default function Page() { return <PurchaseHistory />; }
