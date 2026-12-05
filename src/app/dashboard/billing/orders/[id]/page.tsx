import { pageMetadata } from "@/constants/dashboard-nav";
import { OrderDetails } from "../../_components/order-details";

export const metadata = pageMetadata("Purchase order");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <OrderDetails id={(await params).id} />;
}
