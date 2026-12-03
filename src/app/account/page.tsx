import { redirect } from "next/navigation";

// Customer accounts are not used: shoppers check out as guests and track orders by order ID.
export default function AccountPage() {
  redirect("/track");
}
