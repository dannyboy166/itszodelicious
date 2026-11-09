import ServicePage, { serviceMetadata } from "@/components/ServicePage";

const slug = "baby-shower-cupcakes-northern-beaches";

export const metadata = serviceMetadata(slug);

export default function Page() {
  return <ServicePage slug={slug} />;
}
