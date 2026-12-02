import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // One canonical host. Serving www separately split SEO signals and made
      // FormSubmit treat www as a brand-new site needing re-activation, so
      // customer enquiries from www silently went nowhere.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.itszodelicious.com.au" }],
        destination: "https://itszodelicious.com.au/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
