import { useEffect } from "react";

// The Paid Properly funnel's public home is contentpreneur.africa (founder, 2026-11-28).
// The same Worker also answers on chkplt.com, so a visitor who lands there is moved
// across with the path and query (UTMs) intact. Client-side, because the page renders
// identically on both domains until this runs.
export function useCanonicalDomain() {
  useEffect(() => {
    const { hostname, pathname, search, hash } = window.location;
    if (hostname === "chkplt.com" || hostname === "www.chkplt.com") {
      window.location.replace(`https://contentpreneur.africa${pathname}${search}${hash}`);
    }
  }, []);
}
