import type { MetadataRoute } from "next";

// Built is a private app for a few people: ask search engines not to list it.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
