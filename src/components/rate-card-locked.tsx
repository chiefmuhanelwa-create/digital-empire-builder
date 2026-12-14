import { Lock, Check } from "lucide-react";
import { RR_CSS, RR_FONT } from "@/components/rr-style";

const SALES = "https://contentpreneur.africa/paid-properly";
const OPEN = "https://contentpreneur.africa/apps/rate-card";

// What a non-buyer sees where the rate card used to be. It sells the system, in the
// funnel's style, and gives buyers a one-tap way into the tool.
export function RateCardLocked({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <div className="pp-rr rr-dark min-h-screen text-white" style={{ fontFamily: RR_FONT }}>
      <style>{RR_CSS}</style>
      <header className="border-b border-white/10 py-3 text-center">
        <a href={SALES} style={{ textDecoration: "none" }} className="inline-block leading-none">
          <span className="block text-lg font-extrabold tracking-wide text-white">CONTENT<span className="text-gold">PRENEUR</span></span>
          <span className="mt-1 block text-[11px] tracking-[0.55em] text-white/90">AFRICA</span>
        </a>
      </header>
      <main className="mx-auto max-w-xl px-5 py-12 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold text-black"><Lock className="h-7 w-7" /></span>
        <h1 className="mt-5 text-3xl sm:text-4xl font-semibold leading-tight">
          Your Rate Card Is Inside <span className="gold-u">The Paid Properly System</span>
        </h1>
        <p className="mt-4 text-lg font-light text-white/85">
          {signedIn
            ? "Your account doesn't include it yet. It comes with The Paid Properly System."
            : "A brand asks your rate. You stop guessing — and answer with a number you can defend."}
        </p>
        <div className="rr-card mt-8 p-6 text-left">
          <ul className="space-y-3 font-light">
            {[
              "Your rate from your own numbers — followers, views, engagement, niche and platform",
              "Packages you can send a brand, not one lonely price",
              "What to charge when a brand puts your video in its own adverts",
              "A rate card PDF you can send straight to a brand",
              "Plus all 13 lessons: from unpaid creator to contentpreneur",
            ].map((t) => (
              <li key={t} className="flex gap-3"><Check className="mt-1 h-5 w-5 flex-shrink-0 text-gold" strokeWidth={3} />{t}</li>
            ))}
          </ul>
        </div>
        <a href={SALES} style={{ textDecoration: "none" }} className="rr-btn mt-8 flex w-full flex-col items-center px-6 py-4">
          <span className="text-lg font-bold">Unlock It — Start My Transformation</span>
          <span className="text-xs font-medium opacity-80">The rate card is included in the $97 system</span>
        </a>
        <a href={OPEN} className="mt-5 inline-block text-sm text-white/80 underline underline-offset-4">
          Already bought it? Sign in and open your rate card
        </a>
      </main>
    </div>
  );
}
