import type { Metadata } from "next";
import EnquireClient from "./EnquireClient";

export const metadata: Metadata = {
  title: "Enquire — Questions & Custom Requests",
  description:
    "Have a question or a custom request? Get in touch with It's Zo Delicious, homemade cupcakes and cakes on Sydney's Northern Beaches.",
  alternates: { canonical: "/enquire" },
};

export default function EnquirePage() {
  return <EnquireClient />;
}
