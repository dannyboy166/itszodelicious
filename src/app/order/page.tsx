import type { Metadata } from "next";
import OrderClient from "./OrderClient";

export const metadata: Metadata = {
  title: "Order Now — Custom Cupcakes & Cakes",
  description:
    "Place your order for custom cupcakes, cakes, number cakes, cookies or dessert boxes from It's Zo Delicious on Sydney's Northern Beaches. Tell us the details and we'll send a quote.",
  alternates: { canonical: "/order" },
};

export default function OrderPage() {
  return <OrderClient />;
}
