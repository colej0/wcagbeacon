import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.APP_URL || "https://wcagbeacon.onrender.com").replace(/\/$/, "");
  const routes = [
    "",
    "/pricing",
    "/wcag-checker",
    "/ada-compliance-checker",
    "/for/agencies",
    "/contrast-checker",
    "/eaa-compliance-checker",
    "/title-ii-accessibility-checker",
    "/vs/accessibe",
    "/vs/userway",
    "/vs/wave",
    "/privacy",
    "/terms",
    "/support",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
