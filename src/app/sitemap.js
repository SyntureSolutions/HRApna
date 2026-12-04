import { MODULE_PAGES } from "@/components/landing/modules";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://workaxis.in";

export default function sitemap() {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/hr-software`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/pricing`, changeFrequency: "monthly", priority: 0.9 },
    ...MODULE_PAGES.map((m) => ({ url: `${SITE_URL}/hr-software/${m.slug}`, changeFrequency: "monthly", priority: 0.8 })),
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/auth/register`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/login`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
