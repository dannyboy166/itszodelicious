import type { Metadata } from "next";
import GalleryClient from "./GalleryClient";

export const metadata: Metadata = {
  title: "Cake & Cupcake Gallery — Northern Beaches Custom Cakes",
  description:
    "Browse our gallery of homemade cupcakes, custom cakes, number cakes, cookies and dessert boxes made on Sydney's Northern Beaches. Find inspiration for your next celebration.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return <GalleryClient />;
}
