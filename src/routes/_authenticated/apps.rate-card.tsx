// The rate card, behind the paid gate. Included in The Paid Properly System ($97) and in
// every higher tier (kit, Accelerator). Signed-out visitors never reach this file — the
// _authenticated layout sends them to /login first.
import { createFileRoute } from "@tanstack/react-router";
import { RateCardTool } from "@/components/rate-card-tool";
import { RateCardLocked } from "@/components/rate-card-locked";
import { useRateCardAccess } from "@/lib/use-kit-access";

export const Route = createFileRoute("/_authenticated/apps/rate-card")({
  head: () => ({ meta: [{ title: "Your Rate Card — The Paid Properly System" }, { name: "robots", content: "noindex" }] }),
  component: RateCardApp,
});

function RateCardApp() {
  const { access, loading } = useRateCardAccess();
  if (loading) return <div className="min-h-screen grid place-items-center text-sm text-neutral-500">Checking your access…</div>;
  if (!access) return <RateCardLocked signedIn />;
  return <RateCardTool />;
}
