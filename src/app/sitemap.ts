import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "http://localhost:3000";
  return ["", "/sale", "/purchase", "/newbuilding", "/record", "/auction", "/services", "/news", "/conference", "/help", "/about"].map(
    (path) => ({ url: `${base}${path}`, changeFrequency: "daily", priority: path === "" ? 1 : 0.7 }),
  );
}
