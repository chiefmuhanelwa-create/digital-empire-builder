// Shared look for the contentpreneur.africa funnel pages (sales page + checkout):
// textured charcoal, gold #D4A82F, Raleway. Scoped under .pp-rr so it never leaks into
// the rest of the app. Unlayered on purpose — it must beat the global h1/h2 base styles.
export const RR_FONT_LINKS = [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,500;1,700&display=swap",
  },
];

export const RR_FONT = "Raleway, ui-sans-serif, system-ui, sans-serif";

export const RR_CSS = `
.pp-rr { background:#141414; }
.pp-rr h1, .pp-rr h2, .pp-rr h3 { color: inherit; font-family: inherit; letter-spacing: normal; }
.pp-rr .rr-dark {
  background-color:#161616;
  background-image:
    radial-gradient(120% 60% at 15% 0%, rgba(255,255,255,0.06), transparent 60%),
    radial-gradient(100% 50% at 90% 100%, rgba(255,255,255,0.04), transparent 60%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
.pp-rr .text-gold { color:#D4A82F; }
.pp-rr .text-gold-dark { color:#B8891F; }
.pp-rr .bg-gold { background:#D4A82F; }
.pp-rr .border-gold\\/70 { border-color:rgba(212,168,47,.7); }
.pp-rr .border-gold\\/40 { border-color:rgba(212,168,47,.4); }
.pp-rr .border-gold\\/30 { border-color:rgba(212,168,47,.3); }
.pp-rr .gold-u { color:#D4A82F; text-decoration:underline; text-decoration-color:#D4A82F; text-decoration-thickness:3px; text-underline-offset:6px; }
.pp-rr .gold-u-dark { color:#B8891F; text-decoration:underline; text-decoration-thickness:3px; text-underline-offset:6px; }
.pp-rr .u-white { text-decoration:underline; text-underline-offset:4px; text-decoration-thickness:1px; }
.pp-rr .rr-card {
  background:#1c1c1c; border:1px solid rgba(212,168,47,.45); border-radius:1rem;
  box-shadow:0 5px 0 -1px rgba(212,168,47,.35), 0 12px 30px -12px rgba(0,0,0,.8);
}
.pp-rr .rr-btn { background:#D4A82F; color:#111; border-radius:.4rem; box-shadow:0 8px 24px -8px rgba(212,168,47,.55); transition:transform .15s, filter .15s; }
.pp-rr .rr-btn:hover { filter:brightness(1.07); transform:translateY(-1px); }
`;
