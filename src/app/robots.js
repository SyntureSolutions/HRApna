const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://workaxis.in";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/payroll", "/admin"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
