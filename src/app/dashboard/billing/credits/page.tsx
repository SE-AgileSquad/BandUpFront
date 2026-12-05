import { pageMetadata } from "@/constants/dashboard-nav";
import { CreditHistory } from "../_components/history";

export const metadata = pageMetadata("Credit history");
export default function Page() { return <CreditHistory />; }
