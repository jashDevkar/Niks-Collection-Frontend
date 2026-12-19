import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

// Scroll to the top on new navigations (links), but not when filters replace the URL
// or when going back, so the browser can restore the previous position.
export default function ScrollToTop() {
  const { pathname, search } = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    if (type === "PUSH") window.scrollTo(0, 0);
  }, [pathname, search, type]);

  return null;
}
