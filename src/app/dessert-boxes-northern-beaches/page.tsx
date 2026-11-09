import ServicePage, { serviceMetadata } from "@/components/ServicePage";

const slug = "dessert-boxes-northern-beaches";

export const metadata = serviceMetadata(slug);

export default function Page() {
  return <ServicePage slug={slug} />;
}
