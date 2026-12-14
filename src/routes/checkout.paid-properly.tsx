// ⛔ FACT-LOCK — LIVE CHECKOUT COPY. No figure here that is not in the verified table.
// Layout mirrors the Mocha CheckoutStarterKit page (founder instruction 2026-11-28):
// progress steps, "Your Order", form, three colour-coded order bumps, sticky summary.
// Not carried over: "SAVE 90%", the struck-through "$197", "6,000+ copies sold" and
// "only available on this page" — none of them is true of these products.
//
// Bumps go through the existing initializeCheckout / initializeStripeCheckout, which
// already accept up to three bumpSlugs and fulfil each as its own grant.

import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import { TurnstileGate, type TurnstileGateHandle } from "@/components/TurnstileGate";
import { supabase } from "@/integrations/supabase/client";
import { initializeCheckout, initializeStripeCheckout } from "@/lib/checkout.functions";
import { formatPrice, USD_DISPLAY } from "@/lib/gardens";
import { useAuth } from "@/lib/auth-context";
import { useCountry } from "@/lib/currency";
import { useCanonicalDomain } from "@/lib/canonical-domain";
import { RR_CSS, RR_FONT, RR_FONT_LINKS } from "@/components/rr-style";

const MAIN = "paid-properly";

const BUMPS = [
  {
    // Sales Mind Tool 18 · Magnify: the course is one stage of the system; the book is
    // the whole map behind it, at half the course price.
    slug: "contentpreneur-ebook",
    tag: "MY NEW BOOK",
    title: "YES! Add my book — Contentpreneur: From Memes to Millions",
    body: "The whole system the course comes from, in one place — from a campus bathroom to a business that pays me. PAIDS, DARES and the content engine, with the receipts.",
    points: ["328 pages · eBook (PDF)", "Instant download — read it on your phone tonight"],
    note: "(the full map behind the 7 stages)",
    image: "/paid-properly/book-cover.jpg",
    tone: { box: "from-amber-500/10 to-yellow-500/10 border-amber-500/40", chip: "bg-amber-500/20 border-amber-500/40 text-amber-800", check: "border-amber-500 accent-amber-500", line: "text-amber-700" },
  },
  {
    slug: "first-brand-deal-script",
    tag: "FOR CREATORS",
    title: "YES! Add Your First Brand Deal Script",
    body: "4 fill-in scripts that turn one clear message into your first paid brand deal — no big following required.",
    points: ["4 fill-in scripts", "For when brands engage but nothing pays"],
    note: "(pairs with lesson 11)",
    tone: { box: "from-blue-500/10 to-purple-500/10 border-blue-500/30", chip: "bg-blue-500/20 border-blue-500/40 text-blue-700", check: "border-blue-500 accent-blue-500", line: "text-blue-700" },
  },
  // influencers-code-ebook removed 2026-12-07: its live description claims "R600K+/year",
  // against R453,710.37 bank-confirmed lifetime. Do not re-add until that copy is fixed.
  {
    slug: "sars-creator-income",
    tag: "KEEP WHAT YOU EARN",
    title: "YES! Add SARS & Creator Income",
    body: "Getting paid properly means SARS will notice. The tax conversation nobody has with you before the SARS letter arrives.",
    points: ["What's taxable", "What you can deduct", "How provisional tax actually works for this income"],
    note: "(pairs with the deposit rule)",
    tone: { box: "from-yellow-500/10 to-orange-500/10 border-yellow-500/30", chip: "bg-yellow-500/20 border-yellow-500/40 text-amber-700", check: "border-yellow-500 accent-yellow-500", line: "text-amber-700" },
  },
] as const;

export const Route = createFileRoute("/checkout/paid-properly")({
  head: () => ({ meta: [{ title: "Checkout — The Paid Properly System" }, { name: "robots", content: "noindex" }], links: RR_FONT_LINKS }),
  component: PaidProperlyCheckout,
});

type Row = { slug: string; title: string; price_cents: number; currency: string; is_free: boolean };

function PaidProperlyCheckout() {
  const { user } = useAuth();
  const country = useCountry();
  // 2026-12-07 founder instruction: the funnel is priced and paid in US dollars for
  // buyers anywhere in Africa, so every Paid Properly order goes through Stripe.
  const stripe = true;
  useCanonicalDomain();
  const initFn = useServerFn(initializeCheckout);
  const initStripeFn = useServerFn(initializeStripeCheckout);

  const { data: rows } = useQuery({
    queryKey: ["checkout-rows", MAIN],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("slug,title,price_cents,currency,is_free")
        .in("slug", [MAIN, ...BUMPS.map((b) => b.slug)]);
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });
  const bySlug = new Map((rows ?? []).map((r) => [r.slug, r]));
  const label = (slug: string, fallback: string) => {
    const r = bySlug.get(slug);
    return r ? formatPrice(r.price_cents, r.currency, r.is_free, r.slug, country) : fallback;
  };
  const main = bySlug.get(MAIN);
  // A bump that is not published (or not loaded) is never offered — no dead checkbox.
  const bumps = BUMPS.filter((b) => bySlug.has(b.slug));

  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const chosen = bumps.filter((b) => picked[b.slug]).map((b) => b.slug);
  // Display total in USD, from the same map that sets the Stripe charge.
  const usd = (slug: string) => (USD_DISPLAY[slug] ?? 0) / 100;
  const total = usd(MAIN) + chosen.reduce((s, slug) => s + usd(slug), 0);

  const [email, setEmail] = useState<string>(user?.email ?? "");
  const [fullName, setFullName] = useState<string>((user?.user_metadata?.full_name as string) ?? "");
  const [tsToken, setTsToken] = useState<string | null>(null);
  const tsRef = useRef<TurnstileGateHandle>(null);

  const mut = useMutation({
    mutationFn: stripe ? initStripeFn : initFn,
    onSuccess: (res: { authorizationUrl: string }) => {
      window.location.href = res.authorizationUrl;
    },
    onError: (e: Error) => toast.error(e.message ?? "Could not start checkout"),
    onSettled: () => tsRef.current?.reset(),
  });

  const pay = () =>
    mut.mutate({
      data: {
        productSlug: MAIN,
        email: user?.email ?? email,
        fullName: fullName || undefined,
        turnstileToken: tsToken ?? undefined,
        bumpSlugs: chosen.length ? chosen : undefined,
      },
    });

  const ready = !!main && !!(user?.email ?? email) && !!tsToken && !mut.isPending;

  return (
    <div className="pp-rr rr-dark min-h-screen text-white" style={{ fontFamily: RR_FONT }}>
      <style>{RR_CSS}</style>

      <header className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link to="/paid-properly" className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white" style={{ textDecoration: "none" }}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <Link to="/paid-properly" style={{ textDecoration: "none" }} className="text-center leading-none">
            <span className="block text-base sm:text-lg font-extrabold tracking-wide text-white">CONTENT<span className="text-gold">PRENEUR</span></span>
            <span className="block mt-1 text-[10px] tracking-[0.55em] text-white/90">AFRICA</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-xs text-white/70"><Lock className="h-3.5 w-3.5" /> Secure</span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        {/* The transformation, restated at the moment of decision (Tool 24 · Input → Process → Output). */}
        <div className="text-center">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-gold">One step left</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold leading-tight">
            From Unpaid Creator <span className="block gold-u mt-1">To Contentpreneur</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-light text-white/85">
            You're not buying videos. You're becoming a business person who creates — with a price, a system and people you own.
          </p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 sm:gap-3 max-w-xl mx-auto">
          <Step state="done" n={1} label="Your system" />
          <div className="h-0.5 flex-1 bg-gold min-w-[20px]" />
          <Step state="now" n={2} label="Your details" />
          <div className="h-0.5 flex-1 bg-white/20 min-w-[20px]" />
          <Step state="next" n={3} label="Instant access" />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          {/* Form card — light, like the reference "reserve your spot" box */}
          <div className="lg:col-span-3 rounded-2xl bg-[#F4F4F4] text-neutral-900 p-5 sm:p-8 shadow-2xl">
            <h2 className="text-center text-2xl sm:text-3xl font-semibold">
              <span className="text-gold-dark">Start</span> Your Transformation
            </h2>
            <p className="mt-1 text-center text-3xl font-extrabold">{label(MAIN, "")}</p>
            <p className="text-center text-sm text-neutral-600">Paid once · instant access · do-the-work refund</p>

            <div className="mt-6 space-y-3">
              {user ? (
                <div className="flex items-center gap-3 rounded-xl border border-green-600/30 bg-green-600/10 p-4">
                  <Check className="h-6 w-6 text-green-700" />
                  <p className="text-sm"><b>You're logged in</b> — buying as {user.email}. Access is added to your account.</p>
                </div>
              ) : (
                <>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email — your access goes here"
                    className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3.5 text-neutral-900 placeholder-neutral-400 focus:border-[#D4A82F] focus:outline-none" />
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name"
                    className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3.5 text-neutral-900 placeholder-neutral-400 focus:border-[#D4A82F] focus:outline-none" />
                </>
              )}
            </div>

            <h3 className="mt-7 text-center text-xl font-semibold">Your Order</h3>
            <div className="mt-3 rounded-lg bg-white p-4 text-sm">
              <div className="flex justify-between gap-4 font-semibold">
                <span>The Paid Properly System — 13 lessons, all 7 stages</span><span>{label(MAIN, "")}</span>
              </div>
              <p className="mt-1 text-neutral-600">Includes the rate card calculator, the Paid Properly Workbook · lifetime access</p>
            </div>

            {/* Order bumps — the classic dashed box (Tool 18 · Magnify) */}
            <div className="mt-5 space-y-4">
              {bumps.map((b) => (
                <label key={b.slug} className="block cursor-pointer rounded-lg border-2 border-dashed border-[#D4A82F] bg-[#FFFCE9]">
                  <div className="flex items-center gap-3 rounded-t-md bg-[#F6E7B8] px-4 py-2.5">
                    <input type="checkbox" checked={!!picked[b.slug]} onChange={(e) => setPicked((p) => ({ ...p, [b.slug]: e.target.checked }))}
                      className="h-5 w-5 flex-shrink-0 cursor-pointer accent-[#B8891F]" />
                    <span className="font-bold text-neutral-900 text-sm sm:text-base">{b.title}</span>
                  </div>
                  <div className="flex items-start gap-3 p-4">
                    {"image" in b && (
                      <img src={b.image} alt="" width={80} height={121} loading="lazy" className="w-14 sm:w-16 rounded shadow-md flex-shrink-0" />
                    )}
                    <div className="min-w-0 text-sm text-neutral-800">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B8891F]">{b.tag}</p>
                      <p className="mt-1">{b.body}</p>
                      <p className="mt-2 text-neutral-600">{b.points.join(" · ")}</p>
                      <p className="mt-2"><b className="text-lg">{label(b.slug, "")}</b> <span className="text-neutral-600">{b.note}</span></p>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <div className="mt-6 flex justify-between border-t border-neutral-300 pt-4 text-lg">
              <span className="font-semibold">Total today</span>
              <span className="text-2xl font-extrabold">${total.toFixed(0)}</span>
            </div>

            {/* "allow": a widget that cannot load must never be the reason a sale is lost. */}
            <div className="mt-4"><TurnstileGate ref={tsRef} onToken={setTsToken} unavailablePolicy="allow" /></div>

            <button type="button" disabled={!ready} onClick={pay}
              className="rr-btn mt-4 flex w-full flex-col items-center justify-center px-6 py-4 min-h-[60px] disabled:opacity-60 disabled:cursor-not-allowed">
              {mut.isPending ? (
                <span className="text-lg font-bold">Starting…</span>
              ) : (
                <>
                  <span className="text-lg sm:text-xl font-bold leading-tight">Complete My Order — Get Instant Access</span>
                  <span className="mt-0.5 text-[11px] sm:text-xs font-medium opacity-80">And start becoming a contentpreneur tonight</span>
                </>
              )}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-neutral-600">
              <Lock className="h-3.5 w-3.5" /> Secure checkout via Stripe · charged in US dollars
            </p>
          </div>

          {/* Right column — reassurance on the dark background */}
          <div className="lg:col-span-2 space-y-5">
            <div className="rr-card p-6">
              <h3 className="text-lg font-bold">Where you are → where you'll be</h3>
              <ul className="mt-4 space-y-3 text-sm font-light">
                {[
                  ["Posting and hoping", "Posting with a price list and a booking path"],
                  ["Guessing your rate in the DMs", "Saying a number from a formula — without your voice shaking"],
                  ["Paid after you post, if at all", "A deposit before you post"],
                  ["Followers on rented land", "People you own: numbers and emails"],
                ].map(([from, to]) => (
                  <li key={from}>
                    <span className="text-white/55 line-through decoration-red-400/70">{from}</span>
                    <span className="block font-semibold text-white">→ {to}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rr-card p-6">
              <h3 className="text-lg font-bold">100% Do-The-Work <span className="text-gold">Guarantee</span></h3>
              <p className="mt-2 text-sm font-light text-white/85">
                Watch the lessons, run one job through the formula, send the deposit message. If you still don't have a price you'd send, I refund every cent.
              </p>
            </div>

            <div className="rr-card p-6">
              <h3 className="text-lg font-bold">What happens next</h3>
              <ol className="mt-3 space-y-2.5 text-sm font-light">
                {["Complete your payment", "Your login arrives by email — straight into the course", "Watch lesson 1 tonight", "Run your next job through the formula", "Send your first deposit message"].map((t, i) => (
                  <li key={t} className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gold text-xs font-extrabold text-black">{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
            </div>

            <p className="text-center text-sm font-light text-white/70">Questions? <span className="select-all text-gold">info@nochill.co.za</span></p>
          </div>
        </div>
      </div>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-white/60">
        Copyright © {new Date().getFullYear()} NOCHILL PTY LTD (2016/507839/07) | All Rights Reserved
      </footer>
    </div>
  );
}

function Step({ state, n, label }: { state: "done" | "now" | "next"; n: number; label: string }) {
  const dot = state === "done" ? "bg-green-600 text-white" : state === "now" ? "bg-gold text-black" : "bg-white/15 text-white/60";
  return (
    <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
      <div className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full text-xs sm:text-sm font-extrabold ${dot}`}>
        {state === "done" ? <Check className="h-4 w-4" /> : n}
      </div>
      <span className={`hidden sm:inline text-sm font-semibold ${state === "next" ? "text-white/60" : "text-white"}`}>{label}</span>
    </div>
  );
}
