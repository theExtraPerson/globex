import type { MetadataRoute } from "next";

const BASE = "https://www.globex.ug";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/services", priority: 0.9, freq: "monthly" },
    { path: "/services/air-freight", priority: 0.8, freq: "monthly" },
    { path: "/services/sea-freight", priority: 0.8, freq: "monthly" },
    { path: "/calculator", priority: 0.9, freq: "weekly" },
    { path: "/track", priority: 0.8, freq: "weekly" },
    { path: "/shop-for-me", priority: 0.8, freq: "monthly" },
    { path: "/rates", priority: 0.7, freq: "weekly" },
    { path: "/help", priority: 0.7, freq: "monthly" },
    { path: "/about", priority: 0.6, freq: "yearly" },
    { path: "/contact", priority: 0.6, freq: "yearly" },
    { path: "/prohibited-items", priority: 0.5, freq: "yearly" },
    { path: "/duties-and-customs", priority: 0.5, freq: "yearly" },
    { path: "/terms", priority: 0.3, freq: "yearly" },
    { path: "/privacy", priority: 0.3, freq: "yearly" },
    { path: "/refunds", priority: 0.3, freq: "yearly" },
    { path: "/cookies", priority: 0.3, freq: "yearly" },
  ];
  return routes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: new Date(),
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}