// Ruled 2026-12-13: AdSense loads on the /tools hub and the FREE tool pages only.
// Never on checkout, cart, products, sales pages, the members area or premium tools.
export const ADSENSE_SCRIPT = {
  src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4757941322425613",
  async: true,
  crossOrigin: "anonymous" as const,
};
