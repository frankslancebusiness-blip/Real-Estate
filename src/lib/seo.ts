import { useEffect } from "react";
import { site } from "./site";

/** Title, description and share tags for one page. */
export function seo(title: string, description: string) {
  const full = `${title} | ${site.name}`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

/** Updates browser document title and meta description in React pages. */
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | ${site.name}`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", description);
    }
  }, [title, description]);
}
