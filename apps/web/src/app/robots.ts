import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/app/", "/login", "/register", "/verify", "/forgot-password", "/reset-password", "/track/"],
      },
    ],
    sitemap: "https://www.globex.ug/sitemap.xml",
  };
}