// 2026-12-14 founder instruction: the rate card is part of The Paid Properly System ($97).
// This public URL — still the RATE keyword's ManyChat destination — now shows a locked page
// that sells the system. The tool itself lives behind the paid gate at
// contentpreneur.africa/apps/rate-card (src/routes/_authenticated/apps.rate-card.tsx).
import { createFileRoute } from "@tanstack/react-router";
import { RateCardLocked } from "@/components/rate-card-locked";
import { RR_FONT_LINKS } from "@/components/rr-style";

export const Route = createFileRoute("/rate-card")({
  head: () => ({
    meta: [
      { title: "Your Rate Card — inside The Paid Properly System" },
      {
        name: "description",
        content:
          "Stop guessing your rate. The rate card calculator — your price from your own numbers, packages and a PDF for brands — is included in The Paid Properly System.",
      },
      { property: "og:title", content: "Your Rate Card — inside The Paid Properly System" },
    ],
    links: RR_FONT_LINKS,
  }),
  component: () => <RateCardLocked />,
});
