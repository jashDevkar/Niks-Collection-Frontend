import { useEffect } from "react";

const SITE = "Niks Collection";
const DEFAULT_TITLE = `${SITE} | Handmade rakhis, bracelets & baby shower decor`;

// Sets the browser tab title for the current page. No title gives the site default.
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : DEFAULT_TITLE;
  }, [title]);
}
