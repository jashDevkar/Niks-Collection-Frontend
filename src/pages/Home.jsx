import { homeSections } from "@/data/home";
import { sectionComponents } from "@/components/home";

import useDocumentTitle from "@/hooks/useDocumentTitle";

// The home page is assembled from src/data/home.js. Edit that file to reorder or change sections.
export default function Home() {
  useDocumentTitle();
  return homeSections.map((section, i) => {
    const Component = sectionComponents[section.type];
    if (!Component) {
      if (import.meta.env.DEV) console.warn(`Unknown home section type "${section.type}"`);
      return null;
    }
    return <Component key={`${section.type}-${i}`} {...section} />;
  });
}
