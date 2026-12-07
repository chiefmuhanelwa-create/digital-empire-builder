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
  head: () => ({ meta: [{ title: "Checkout — The Paid Properly System" }, { name: "robots", content: "noindex" }] }),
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
    <div className="funnel pp-light bg-[#FAFAF7] text-neutral-900 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/paid-properly" className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 mb-6" style={{ textDecoration: "none" }}>
          <ArrowLeft className="w-4 h-4" /> Back to the system
        </Link>

        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-black grad-gold" style={{ textDecoration: "none" }}>NOCHILL</Link>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-1 sm:gap-3 mb-8 sm:mb-12 max-w-2xl mx-auto px-4">
          <Step state="done" n={1} label="Your System" />
          <div className="flex-1 h-0.5 bg-yellow-500 min-w-[20px]" />
          <Step state="now" n={2} label="Payment Details" />
          <div className="flex-1 h-0.5 bg-neutral-200 min-w-[20px]" />
          <Step state="next" n={3} label="Access" />
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-3">
            <h2 className="text-2xl sm:text-3xl font-black mb-6">You're One Step Away From Getting Paid Properly</h2>

            <div className="bg-gradient-to-br from-white to-neutral-50 border border-neutral-200 rounded-2xl p-6 mb-8">
              <h3 className="text-xl font-black mb-4">Your Order</h3>
              <div className="flex justify-between items-start gap-4 pb-3 border-b border-neutral-200">
                <div>
                  <p className="font-bold">The Paid Properly System</p>
                  <ul className="text-sm text-neutral-600 mt-1 space-y-0.5">
                    <li>• 13 video lessons — all 7 stages</li>
                    <li>• The pricing formula + the deposit message</li>
                    <li>• Your 7-day action plan</li>
                  </ul>
                </div>
                <span className="font-bold text-amber-700">{label(MAIN, "")}</span>
              </div>
              {bumps.filter((b) => picked[b.slug]).map((b) => (
                <div key={b.slug} className="flex justify-between items-start gap-4 py-3 border-b border-neutral-200">
                  <p className="font-bold">{bySlug.get(b.slug)?.title}</p>
                  <span className={`font-bold ${b.tone.line}`}>{label(b.slug, "")}</span>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              {user ? (
                <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-2xl p-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center"><Check className="w-6 h-6 text-white" /></div>
                  <div>
                    <p className="font-bold text-lg">You're logged in</p>
                    <p className="text-sm text-neutral-700">Buying as {user.email}. Access is added to your account.</p>
                  </div>
                </div>
              ) : (
                <>
                  <Field label="Email address — where your access is sent">
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                      className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder-neutral-400 focus:border-yellow-500 focus:outline-none" />
                  </Field>
                  <Field label="Full name">
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name"
                      className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder-neutral-400 focus:border-yellow-500 focus:outline-none" />
                  </Field>
                </>
              )}

              {/* Order Bumps */}
              {bumps.map((b) => (
                <div key={b.slug} className={`bg-gradient-to-br ${b.tone.box} border-2 rounded-2xl p-4 sm:p-6`}>
                  <label className="flex items-start gap-3 sm:gap-4 cursor-pointer">
                    <input type="checkbox" checked={!!picked[b.slug]} onChange={(e) => setPicked((p) => ({ ...p, [b.slug]: e.target.checked }))}
                      className={`w-5 h-5 sm:w-6 sm:h-6 mt-1 rounded border-2 ${b.tone.check} cursor-pointer flex-shrink-0`} />
                    {"image" in b && (
                      <img src={b.image} alt="" width={80} height={121} loading="lazy"
                        className="w-16 sm:w-20 rounded-md shadow-lg flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                        <span className={`px-2 py-1 border rounded text-xs font-bold w-fit ${b.tone.chip}`}>{b.tag}</span>
                        <span className="text-base sm:text-xl font-black">{b.title}</span>
                      </div>
                      <p className="text-neutral-700 mb-3">{b.body}</p>
                      <ul className="space-y-1 text-sm text-neutral-600 mb-3">
                        {b.points.map((p) => <li key={p}>• {p}</li>)}
                      </ul>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <span className="text-xl sm:text-2xl font-black grad-gold">{label(b.slug, "")}</span>
                        <span className={`text-xs sm:text-sm font-bold ${b.tone.line}`}>{b.note}</span>
                      </div>
                    </div>
                  </label>
                </div>
              ))}

              {/* "allow": a widget that cannot load must never be the reason a sale is lost. */}
              <TurnstileGate ref={tsRef} onToken={setTsToken} unavailablePolicy="allow" />

              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-600 justify-center">
                <Lock className="w-4 h-4 flex-shrink-0" />
                <span className="text-center">Secure checkout via Stripe · charged in US dollars</span>
              </div>

              <button type="button" disabled={!ready} onClick={pay}
                className="w-full px-6 sm:px-8 py-4 sm:py-5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-black font-black text-base sm:text-xl flex items-center justify-center gap-2 sm:gap-3 glow-gold transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed min-h-[56px]">
                {mut.isPending ? "Starting…" : (<><span>Complete My Order — Get Instant Access</span><ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" /></>)}
              </button>

              <p className="text-center text-sm text-neutral-600">
                Questions? Email <span className="text-amber-700 select-all">info@nochill.co.za</span>
              </p>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-8 space-y-6">
              <div className="bg-gradient-to-br from-white to-neutral-50 border border-neutral-200 rounded-2xl p-6">
                <h3 className="text-xl font-black mb-4">Order Summary</h3>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center gap-3"><span>The Paid Properly System</span><span className="font-bold">{label(MAIN, "")}</span></div>
                  {bumps.filter((b) => picked[b.slug]).map((b) => (
                    <div key={b.slug} className={`flex justify-between items-center gap-3 ${b.tone.line}`}>
                      <span>{bySlug.get(b.slug)?.title}</span><span className="font-bold">{label(b.slug, "")}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t-2 border-yellow-500/30 pt-4 flex justify-between items-center">
                  <span className="text-xl font-black">Total:</span>
                  <span className="text-3xl font-black grad-gold">${total.toFixed(0)}</span>
                </div>
                {!stripe && <p className="mt-2 text-right text-xs text-neutral-600">Billed in rand at checkout</p>}
              </div>

              <div className="bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-3"><Check className="w-6 h-6 text-green-500" /><h4 className="font-black">Do-the-work refund</h4></div>
                <p className="text-sm text-neutral-700">Watch the lessons, run one job through the formula, send the deposit message. If you still don't have a price you'd send, I refund you.</p>
              </div>

              <div className="space-y-4">
                <h4 className="font-black">What Happens Next:</h4>
                <ul className="space-y-3">
                  {["Complete your payment", "Your login arrives by email", "Watch lesson 1 tonight", "Run your next job through the formula", "Send your first deposit message"].map((t, i) => (
                    <li key={t} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-xs font-bold text-amber-700">{i + 1}</span></div>
                      <span className="text-sm text-neutral-700">{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <footer className="border-t border-neutral-200 py-6 mt-12 text-center text-sm text-neutral-500">
          © {new Date().getFullYear()} NOCHILL PTY LTD. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

function Step({ state, n, label }: { state: "done" | "now" | "next"; n: number; label: string }) {
  const dot = state === "done" ? "bg-green-500" : state === "now" ? "bg-yellow-500" : "bg-neutral-200";
  const text = state === "done" ? "text-green-700" : state === "now" ? "text-amber-700" : "text-neutral-500";
  return (
    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
      <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full ${dot} flex items-center justify-center`}>
        {state === "done" ? <Check className="w-3 h-3 sm:w-5 sm:h-5 text-white" /> : <span className={`font-bold text-xs sm:text-base ${state === "now" ? "text-black" : "text-neutral-500"}`}>{n}</span>}
      </div>
      <span className={`text-xs sm:text-sm font-semibold ${text} hidden sm:inline`}>{label}</span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-2">{label}</label>
      {children}
    </div>
  );
}
