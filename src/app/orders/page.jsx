import { redirect } from "next/navigation";

// "My Orders" in the account menu linked here, but no page existed (404).
export default function OrdersPage() {
  redirect("/profile?tab=orders");
}
