// ⛔ FACT-LOCK — LIVE PUBLIC SALES COPY. Every figure on this page is in the CLAUDE.md
// verified table. Never add one that is not. Never name the employer, workplace or
// industry. Never name a private person (Article IV). Awards: name one, state no total.
// Never date the 780,000-follower loss.
//
// STYLE (founder instruction 2026-12-14): dark textured charcoal, gold accents, Raleway,
// gold-underlined key words, flat gold buttons with a second line, dark cards with a gold
// edge, light "part" cards — modelled on a reference page the founder supplied. Only the
// look was taken. Its struck-through price anchor, media logos and named testimonials are
// deliberately absent: none of them would be true or consented here.
//
// COPY follows the Sales Mind tools in order — hook and reality check (16, 22), Taste It
// (48), the reasons (20 POV), seen · understood · helped on freedom from fear, status and
// belonging (5–7, 14, 39), the free formula (15 Logos, 24), what this isn't (23, 26),
// receipts (15 Ethos), objections (Ch. 11), the ladder of small yeses (47) and one CTA.
//
// PHOTOS: the founder's own, from ~/Desktop/Proofs. Photos showing a private person's face
// (book signing, workshop) are not used — no consent on record.

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useCanonicalDomain } from "@/lib/canonical-domain";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/gardens";
import { useCountry } from "@/lib/currency";
import { Check, Play, Volume2, AlertTriangle, ArrowRight, Calculator } from "lucide-react";
import { RR_CSS } from "@/components/rr-style";

const SLUG = "paid-properly";
const CHECKOUT = "/checkout/paid-properly";
const CALL = "paid-properly-1on1";
const GROUP = "paid-properly-group";
const ACCELERATOR = "contentpreneur-90day-cohort";
const LADDER_SLUGS = [CALL, GROUP, ACCELERATOR] as const;
const HERO_VIDEO =
  "https://customer-esnxfwirm3atddsc.cloudflarestream.com/56b0f5e5f145674f4b9ecdc8444184e0/iframe?preload=metadata";
const P = "/paid-properly/photos";

export const Route = createFileRoute("/paid-properly")({
  head: () => ({
    meta: [
      { title: "From Unpaid Creator To Contentpreneur — The Paid Properly System" },
      {
        name: "description",
        content:
          "Famous is not paid. 13 lessons, 7 stages: from a creator who posts and hopes to a contentpreneur — a business person who creates, with a price, a booking path and people you own.",
      },
      // Share cards (WhatsApp, Instagram, Facebook) otherwise inherit the root's
      // "CHKPLT — …" title on a contentpreneur.africa link.
      { property: "og:title", content: "From Unpaid Creator To Contentpreneur" },
      {
        property: "og:description",
        content: "My first brand deal paid R350. I guessed. 13 lessons to price your next deal properly and get paid before you post.",
      },
      { property: "og:url", content: "https://contentpreneur.africa/paid-properly" },
      { property: "og:image", content: "https://contentpreneur.africa/paid-properly/course-preview.jpg" },
      { name: "author", content: "Contentpreneur Africa" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,500;1,700&display=swap",
      },
    ],
  }),
  component: PaidProperly,
});

const STAGES = [
  ["Discovery", "Who am I, and what do I already have?", "Your SWOT statement and your Mindset × Skillset × Toolset score. Anything multiplied by zero is zero — find your zero first."],
  ["Positioning", "I help who, with what?", "One line for your bio that tells the right brands and clients exactly what you're for. Stop competing with every creator."],
  ["Content", "One paid job = seven posts", "You don't make content. You keep the content your paid work already made. Entertain gets attention, educate earns respect, encourage builds trust, earn gets you paid."],
  ["System", "How a post becomes a booking", "Post → call to action → WhatsApp → price list → booking. It works while you sleep, on the WhatsApp Business you already have."],
  ["Community", "Own your people", "Followers are rented — an account can be taken away. Numbers and emails are owned. Move your people somewhere no algorithm can reach."],
  ["PAIDS", "Five ways to get paid", "Products, ads and affiliates, information, deals, services. Stop living on one kind of income."],
  ["Pricing", "The formula and the deposit rule", "(Time × Rate + Costs) × Skill × Client Use. Then: no deposit, no date — and the exact WhatsApp message to send."],
] as const;

function PaidProperly() {
  const country = useCountry();
  useCanonicalDomain();
  const { data: product } = useQuery({
    queryKey: ["product", SLUG],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("slug,title,price_cents,currency,is_free")
        .eq("slug", SLUG)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  // No hardcoded fallback (CLAUDE.md rule 7): the price renders once the row loads.
  const price = product
    ? formatPrice(product.price_cents, product.currency, product.is_free, product.slug, country)
    : "";

  // The ladder's other rungs. Draft rows are invisible to the public client, so a rung
  // that is not published yet shows "Opening soon" instead of a price.
  const { data: rungs } = useQuery({
    queryKey: ["products", ...LADDER_SLUGS],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("slug,price_cents,currency,is_free")
        .in("slug", [...LADDER_SLUGS]);
      if (error) throw error;
      return data;
    },
  });
  const rungPrice = (slug: string) => {
    const r = rungs?.find((x) => x.slug === slug);
    return r ? formatPrice(r.price_cents, r.currency, r.is_free, r.slug, country) : null;
  };

  return (
    <div className="pp-rr min-h-screen text-white" style={{ fontFamily: "Raleway, ui-sans-serif, system-ui, sans-serif" }}>
      <style>{RR_CSS}</style>

      {/* Wordmark header */}
      <header className="rr-dark border-b border-white/10">
        <div className="mx-auto max-w-5xl px-4 py-2.5 sm:py-3 text-center">
          <Link to="/" style={{ textDecoration: "none" }} className="inline-block leading-none">
            <span className="block text-lg sm:text-xl font-extrabold tracking-wide text-white">
              CONTENT<span className="text-gold">PRENEUR</span>
            </span>
            <span className="block mt-1 text-[11px] sm:text-xs font-medium tracking-[0.55em] text-white/90">AFRICA</span>
          </Link>
        </div>
      </header>

      {/* ── HERO: Feeler first (16 hook, 22 reality check), then Taste It (48), then one CTA ── */}
      <section className="rr-dark pb-14 sm:pb-20">
        <div className="mx-auto max-w-3xl px-4 pt-3 sm:pt-10 text-center">
          <p className="text-[11px] sm:text-sm font-bold uppercase tracking-[0.22em] text-gold">Famous is not paid.</p>
          <h1 className="mt-1 text-[1.75rem] sm:text-5xl font-bold leading-[1.1]">
            From Unpaid Creator To <span className="gold-u italic">Contentpreneur</span>
          </h1>
          <p className="mt-2 sm:mt-4 text-[15px] sm:text-xl font-medium text-white/90 leading-snug">
            You create every day. The app gets paid. The brand gets paid. <b className="font-bold text-white">You get exposure.</b>
          </p>

          <div className="relative mt-5 sm:mt-7">
            <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold px-4 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-black inline-flex items-center gap-1.5">
              <Play className="h-3 w-3 fill-current" /> Tap play · turn your sound on <Volume2 className="h-3.5 w-3.5" />
            </span>
            <div className="relative overflow-hidden rounded-lg border-2 border-gold/70 bg-black aspect-[1920/1342] shadow-[0_10px_40px_-10px_rgba(212,168,47,0.45)]">
              <iframe
                src={HERO_VIDEO}
                title="Be a business person creating content — one minute from lesson 2"
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                loading="eager"
              />
            </div>
          </div>

          <div className="mt-4 sm:mt-6">
            <GoldButton to={CHECKOUT} label={`Start My Transformation — ${price}`} sub="From unpaid creator to contentpreneur" />
            <p className="mt-2 text-xs sm:text-sm text-white/70">Instant access · paid once · do-the-work refund</p>
          </div>
        </div>
      </section>

      {/* ── THE REASONS (Tool 20 · the challenger POV) ── */}
      <section className="rr-dark py-12 sm:py-16">
        <div className="mx-auto max-w-2xl px-5 text-lg sm:text-xl font-light leading-relaxed space-y-6">
          <p>
            What if <i className="font-medium">everything you've been told</i> about growing as a creator is
            actually what keeps you <b className="font-bold">unpaid?</b>
          </p>
          <p>
            <span className="u-white">There's a reason</span> a brand asks for your rate before it tells you the budget.
            Your guess becomes their ceiling…
          </p>
          <p>
            <span className="u-white">There's a reason</span> a post with 50,000 views can pay you nothing at all…
          </p>
          <p>
            <span className="u-white">And there's a reason</span> one switched-off account can wipe out years of
            work overnight — and nobody answers the phone.
          </p>
          <p>
            The system isn't broken. It's working exactly as designed:{" "}
            <b className="font-bold">somebody else decides what you earn, and you find out afterwards.</b>
          </p>
          <p>
            But what if you stopped being a creator who hopes — and became a{" "}
            <b className="text-gold font-semibold">contentpreneur</b>: a business person who creates? Same phone. Same
            talent. A different way of working — so plain that once you see it, you'll wonder why nobody showed you before.
          </p>
          <p>
            <b className="font-bold">In 13 short lessons (1 hour 42),</b> recorded live with working creatives, I break
            down the <span className="u-white">exact 7 stages</span> I went through myself —
          </p>
          <div className="grid grid-cols-5 gap-4 items-center">
            <img src={`${P}/bathroom.jpg`} alt="Ndivhuwo in the university bathroom he once slept in" width={900} height={1200}
              loading="lazy" className="col-span-2 rounded-lg border border-gold/40 object-cover aspect-[3/4]" />
            <p className="col-span-3 text-base sm:text-lg">
              from sleeping in a university bathroom, to a first brand deal that paid <b className="font-bold">R350</b> because
              I guessed, to <b className="font-bold">over R450,000</b> into a business account across eight years. I can
              show you every line.
            </p>
          </div>
          <p>
            Together, these lessons show you why posting harder is <i className="font-medium">quietly keeping you
            unpaid</i> — and what a contentpreneur does instead.
          </p>
          <div className="pt-2 text-center">
            <GoldButton to={CHECKOUT} label={`Yes! Start My Transformation — ${price}`} sub="And stop creating for free" />
          </div>
        </div>
      </section>

      {/* ── WARNING (Tool 27 · energy) ── */}
      <section className="bg-[#232323] py-8">
        <p className="mx-auto max-w-2xl px-5 text-base sm:text-lg font-light leading-relaxed">
          <AlertTriangle className="inline h-5 w-5 -mt-1 mr-1 text-gold fill-gold/20" />
          <b className="font-bold">WARNING:</b> When you finish this system, you won't think like a creator who hopes
          again. You'll have a bio line, a price list, a booking path and people you own. You will never type a number
          into a DM the same way again.
        </p>
      </section>

      {/* ── RECOGNITION STRIP — names only, no borrowed logos ── */}
      <section className="rr-dark py-8 border-y border-white/10">
        <div className="mx-auto max-w-4xl px-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            ["Sunday Times", "22 Nov 2025"],
            ["News24", "27 Feb 2026"],
            ["HUMANZ", "Top 20 Creators 2026"],
            ["SASMA", "Social Media Personality of the Year"],
          ].map(([a, b]) => (
            <div key={a} className="rounded-full border border-white/25 px-3 py-3">
              <p className="text-sm sm:text-base font-extrabold tracking-wide">{a}</p>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-white/60">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHAT IS A CONTENTPRENEUR? Plain speech: name it, say what it means, say what to do.
          Tool 9 de-chunk, Tool 24 Input → Process → Output, Tool 23 contrast. ── */}
      <section className="rr-dark py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="text-center text-3xl sm:text-4xl font-medium leading-tight">
            So What Is A <span className="gold-u">Contentpreneur?</span>
          </h2>
          <div className="mt-6 space-y-4 text-lg font-light leading-relaxed">
            <p>
              <b className="font-bold">A contentpreneur is a business person who creates content.</b> Not a creator who
              posts and hopes someone notices.
            </p>
            <p>
              That means every post leads somewhere: to a price, a booking and a payment. And the people who follow you
              are yours — their numbers and emails — not the app's.
            </p>
            <p>
              Here's what you do: find what you already have, say who you help, post with a purpose, build the path from a
              post to a booking, own your people, open more than one door to income, and price your work properly.{" "}
              <b className="font-bold">That's the 7 stages.</b>
            </p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-2 text-center">
            {[["You start", "A creator who posts and hopes"], ["You go through", "7 stages · 13 lessons · 7 days to act"], ["You become", "A contentpreneur — priced, booked, owned"]].map(([h, b], i) => (
              <div key={h} className={`rr-card px-2 py-4 ${i === 2 ? "border-[#D4A82F]" : ""}`}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold">{h}</p>
                <p className="mt-1 text-sm sm:text-base font-semibold">{b}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-2xl font-extrabold text-gold">Create. Own. Get paid.</p>
          <div className="mt-8 overflow-hidden rounded-2xl border border-white/15">
            <div className="grid grid-cols-2 bg-white/5 text-center text-sm font-bold uppercase tracking-wider">
              <p className="p-3 text-red-300">The creator</p><p className="p-3 text-gold">The contentpreneur</p>
            </div>
            {[
              ["Posts everything, waits for brands to notice", "One line in the bio — the right brands know what you're for"],
              ["Prices by follower count and feelings", "Prices from a formula, and can defend every rand"],
              ["Says yes to the first offer, then waits to be paid", "Gets a deposit before posting"],
              ["Lets brands use the video in their adverts for free", "Charges more when the brand uses it to sell"],
              ["Followers on an app that can switch them off", "Numbers and emails nobody can take"],
              ["One kind of income — usually deals", "Five doors: products, ads and affiliates, information, deals, services"],
            ].map(([a, b]) => (
              <div key={a} className="grid grid-cols-2 border-t border-white/10 text-sm sm:text-base">
                <p className="p-3 font-light text-white/70">{a}</p><p className="p-3 font-semibold">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHAT YOU'LL GAIN — the transformation's outputs, one per stage (Tool 10, Tool 19) ── */}
      <section className="bg-black py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-5">
          <h2 className="text-3xl sm:text-4xl font-medium">
            What You'll <span className="gold-u">Walk Away With:</span>
          </h2>
          <ul className="mt-6 space-y-4 text-base sm:text-lg font-light">
            {[
              "Clarity on what you already have — your strengths, your zero, and what to fix first.",
              "One line for your bio that tells the right brands and clients exactly what you're for.",
              "Content with a purpose: one paid job turned into seven posts.",
              "A path from a post to a booking, on the WhatsApp you already have.",
              "People you own — numbers and emails — so one switched-off account can't end you.",
              "Five doors to income, and which one to open first.",
              "A price from a formula, a deposit before you post, and the exact message to send.",
              "The rate card calculator: your rate from your own numbers, packages, and a PDF to send brands.",
            ].map((t) => (
              <li key={t} className="flex gap-3"><Check className="mt-1 h-5 w-5 flex-shrink-0 text-white" strokeWidth={3} />{t}</li>
            ))}
          </ul>
          <figure className="mt-10">
            <img src={`${P}/meta-stage.jpg`} alt="Ndivhuwo speaking on stage at the Meta Youth Summit" width={1400} height={932}
              loading="lazy" className="w-full rounded-xl border border-gold/40 object-cover" />
            <figcaption className="mt-2 text-center text-xs text-white/60">Speaking at Meta's Youth Summit</figcaption>
          </figure>
        </div>
      </section>

      {/* ── ARE YOU FEELING THE SQUEEZE? (Tool 22 reality check) ── */}
      <section className="bg-black pb-14 sm:pb-20">
        <div className="mx-auto max-w-2xl px-5">
          <h2 className="text-center text-3xl sm:text-4xl font-medium leading-tight">
            Are You Feeling <span className="block text-gold font-semibold">The Squeeze?</span>
          </h2>
          <ul className="mt-6 space-y-4 text-base sm:text-lg font-light">
            {[
              "Freezing when a brand asks your rate — then typing a smaller number than you wanted.",
              "Checking your bank app after every post, and seeing nothing change.",
              "Lying awake about SARS, a switched-off account, and whether this can ever feed your family.",
              "Hearing “so when does this content thing start paying?” at home.",
              "Figuring it all out alone, with nobody to phone when it goes wrong.",
            ].map((t) => (
              <li key={t} className="flex gap-3"><span className="mt-1 h-5 w-5 flex-shrink-0 rounded-sm border-2 border-white/80" />{t}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── SEEN · UNDERSTOOD · HELPED — fear, status, belonging (Tools 5–7, 14, 39) ── */}
      <section className="rr-dark py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4">
          <p className="text-center text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-gold">I see you. I've been you.</p>
          <h2 className="mt-3 text-center text-3xl sm:text-4xl font-medium leading-tight">
            You're Not Lazy. You're Not Too Small. <span className="block gold-u mt-1">You're Unprotected.</span>
          </h2>
          <p className="mt-4 text-center text-base sm:text-lg font-light text-white/85">
            Every creator I talk to wants the same three things. Most never say them out loud.
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                want: "freedom from fear",
                feel: "You freeze when a brand asks your rate. Tax season scares you. One switched-off account and it's all gone. Under all of it: can this ever feed your family?",
                why: "Nobody gave you a number, a rule or a reserve. So every deal feels like a gamble.",
                hope: "A price you can say without your voice shaking. A deposit before you post. A slice put aside the day the money lands — so SARS is a plan, not a shock.",
              },
              {
                want: "to be taken seriously",
                feel: "Brands treat you like a favour, not a supplier. They send freebies instead of money.",
                why: "You show up as a creator who hopes. Business people show up with a price list.",
                hope: "One line in your bio, one price list, one booking message. You look like a business before you say a word — and you get treated like one.",
              },
              {
                want: "not to do this alone",
                feel: "Every course was built for Americans with dollar ad rates. When it goes wrong, there's nobody to phone.",
                why: "Creators here don't share their real numbers. So everyone guesses, alone.",
                hope: "A system built in Africa — rands, WhatsApp, local brands. And when you're ready, a small group where I check your numbers every week.",
              },
            ].map((c) => (
              <div key={c.want} className="rr-card h-full p-6">
                  <h3 className="text-xl font-bold">You want <span className="text-gold">{c.want}</span></h3>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-white/50">What it feels like</p>
                  <p className="mt-1 font-light">{c.feel}</p>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-white/50">Why it happens</p>
                  <p className="mt-1 font-light">{c.why}</p>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-gold">What changes</p>
                  <p className="mt-1 font-semibold">{c.hope}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <p className="text-xl sm:text-2xl font-semibold">You want to be seen. Understood. Helped. <span className="text-gold">It's not too late.</span></p>
            <p className="mt-2 font-light text-white/85">Start with your phone. Start with your next deal.</p>
            <div className="mt-6"><GoldButton to={CHECKOUT} label={`Start My Transformation — ${price}`} sub="Instant access, on any phone" /></div>
          </div>
        </div>
      </section>

      {/* ── LIGHT: TASTE IT — the formula, free (Tools 48, 15 Logos, 24) ── */}
      <section className="bg-white text-neutral-900 py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-4">
          <img src={`${P}/speaking.jpg`} alt="Ndivhuwo teaching with a microphone" width={900} height={1350} loading="lazy"
            className="mx-auto w-full max-w-sm rounded-xl object-cover aspect-[4/5]" />
          <h2 className="mt-8 text-center text-2xl sm:text-3xl font-semibold leading-tight">
            Everything You Need To <span className="text-gold-dark">Become A Contentpreneur…</span>
          </h2>
          <p className="mt-2 text-center text-lg font-semibold">…Even If Nobody Ever Taught You</p>
          <p className="mt-3 text-center text-neutral-700">
            Here's a taste of stage 7, pricing — free, right now. Take your last job and run it through four parts.
          </p>
          <div className="mt-8 space-y-5">
            {[
              ["Part #1", "Your Rate", "That's what one hour of your work costs. Take what you need in a month and divide it by the hours a client can actually book.", "R5,000 a month ÷ 20 hours = R250 an hour"],
              ["Part #2", "Time And Costs", "Time is every hour the job takes — shoot, travel, edit, admin. Costs is what the job costs you — transport, data, food.", "6 hours × R250 = R1,500, plus R500 costs = R2,000"],
              ["Part #3", "Your Skill", "Starting is × 1. Growing — solid work, on time, reviews — is × 1.25. Proven — repeat clients, known for one thing — is × 1.5.", "Growing: R2,000 × 1.25 = R2,500"],
              ["Part #4", "Client Use", "This is where creators lose the most. Personal use is × 1. The brand uses it to sell, × 1.25. The brand puts your video in its own adverts, × 1.5.", "In their adverts: R2,500 × 1.5 = R3,750"],
            ].map(([n, h, b, ex]) => (
              <div key={n} className="rounded-2xl bg-[#F1F1F1] px-6 py-6 text-center">
                <p className="text-gold-dark font-semibold">{n}</p>
                <h3 className="text-2xl font-bold">{h}</h3>
                <p className="mt-2 text-neutral-700">{b}</p>
                <p className="mt-3 font-semibold text-neutral-900">Example: {ex}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <p className="text-lg font-semibold">Now put that next to what you charged last time.</p>
            <p className="mt-1 text-neutral-700">Same job. Same hours. The difference isn't your followers. It's the method.</p>
            <p className="mt-3 text-3xl font-extrabold text-gold-dark">Guess. Price. Paid.</p>
            <a href="https://chkplt.com/price-it" style={{ textDecoration: "none" }}
              className="mt-4 inline-flex items-center gap-2 rounded-md border-2 border-neutral-900 px-5 py-3 font-bold text-neutral-900">
              <Calculator className="h-5 w-5" /> Do it in the free calculator
            </a>
            <div className="mt-6"><GoldButton to={CHECKOUT} label={`Yes! Start My Transformation — ${price}`} sub="All 7 stages, not just the price" /></div>
          </div>
        </div>
      </section>

      {/* ── INSIDE: the seven stages ── */}
      <section className="rr-dark py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-center text-3xl sm:text-4xl font-medium leading-tight">
            The 7 Stages From <span className="gold-u">Creator To Contentpreneur</span>
          </h2>
          <p className="mt-3 text-center font-light text-white/85">7 stages from "what are your rates?" to booked and paid upfront · 13 lessons · 1 hour 42</p>
          <div className="mt-8 space-y-3">
            {STAGES.map(([stage, q, d], i) => (
              <div key={stage} className="rr-card flex gap-4 p-5">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gold font-extrabold text-black">{i + 1}</span>
                <div>
                  <p className="font-bold">{stage} <span className="font-light text-white/70">— {q}</span></p>
                  <p className="mt-1 text-sm sm:text-base font-light text-white/85">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BUT WHAT IF… (Ch. 11 objections) + what this isn't (Tool 23, 26) ── */}
      <section className="rr-dark py-14 sm:py-20 border-t border-white/10">
        <div className="mx-auto max-w-2xl px-5 space-y-10">
          {[
            ["I only have a few hundred followers…", "Followers are not the price. The formula works on your hours, your costs, your skill and how the client uses the work — not your follower count. A creator with 1,200 followers that people remember beats one with 50,000 that nobody can describe — lesson 6 shows you why."],
            ["I've been scammed before…", "Check me before you pay me. NOCHILL PTY LTD, registration 2016/507839/07. The Sunday Times and News24. Try the formula free on this page first. And the do-the-work refund stands."],
            ["I can't afford another course right now…", "My first deal paid R350. I know that feeling. But you're already paying — every deal you price by guessing. The worked example on this page prices one ordinary job at R3,750. One job priced properly covers this."],
            ["I've bought courses before and nothing changed…", "Then don't buy a course. Buy a number. You finish with a price you can say out loud, a deposit message saved on your phone, and one real client you've sent it to."],
          ].map(([q, a]) => (
            <div key={q}>
              <p className="text-2xl sm:text-3xl font-medium">"But <span className="gold-u">What If…</span>"</p>
              <p className="mt-1 text-xl sm:text-2xl font-medium">"<span className="u-white">{q}</span>"</p>
              <p className="mt-3 font-light text-white/85 leading-relaxed">{a}</p>
            </div>
          ))}
          <div>
            <p className="text-2xl sm:text-3xl font-medium">What This <span className="text-red-400 font-semibold">Isn't</span></p>
            <p className="mt-2 font-light text-white/85">
              Followers are rented land. You farm it every day, and the platform keeps the harvest. A price, a deposit and
              your own list are land you own.
            </p>
            <ul className="mt-4 space-y-2 font-light">
              {[
                ["A course on going viral", "A price for the audience you already have"],
                ["Built for American creators and dollar ad rates", "Built in Africa — rands, WhatsApp, local brands, SARS"],
                ["Motivation that feels good on Sunday night", "A formula, a message to send, and a 7-day plan"],
                ["For beginners chasing their first likes", "For creators already getting paid — just not properly"],
              ].map(([not, is]) => (
                <li key={not} className="rr-card p-4">
                  <span className="text-white/60 line-through decoration-red-400/70">{not}</span>
                  <span className="block font-semibold text-white">{is}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── RECEIPTS (Tool 15 · Ethos) — real documents, figures from the verified table ── */}
      <section className="bg-black py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="text-center text-3xl sm:text-4xl font-medium leading-tight">
            This Isn't Theory. <span className="gold-u">These Are Receipts.</span>
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <figure className="rr-card overflow-hidden">
              <img src={`${P}/receipt-affiliate.jpg`} alt="Affiliate network email asking for an invoice of R23,524 for March 2019 commission"
                width={900} height={865} loading="lazy" className="w-full object-cover" />
              <figcaption className="p-4 text-sm font-light"><b className="font-bold">R23,524</b> in affiliate commission — one month, March 2019.</figcaption>
            </figure>
            <figure className="rr-card overflow-hidden">
              <img src={`${P}/receipt-meta.jpg`} alt="Meta payout screen showing $2,780.71 paid on 22 September 2021"
                width={1000} height={750} loading="lazy" className="w-full object-cover" />
              <figcaption className="p-4 text-sm font-light">One Meta payout: <b className="font-bold">$2,780.71</b>, September 2021. Meta remitted <b className="font-bold">$22,180.93</b> across 2021–2025.</figcaption>
            </figure>
          </div>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[["R350", "My first brand deal. I guessed."], ["R15K → R45K", "Same me. One job priced properly."], ["2 books", "Published author"], ["Night shifts", "Built while working a full-time job"]].map(([big, small]) => (
              <div key={big} className="rr-card px-3 py-4">
                <p className="text-xl font-extrabold text-gold">{big}</p>
                <p className="mt-1 text-xs font-light text-white/80">{small}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rr-card p-5 text-center font-light">
            <b className="font-bold">The report nobody asked for.</b> In 2019–2020 I sent unprompted performance reports to
            three agencies after their campaigns. One replied that I was the only influencer who had ever done it.
          </div>
        </div>
      </section>

      {/* ── ABOUT YOUR HOST (Tool 8 passive impression, Tool 23) ── */}
      <section className="rr-dark py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-5">
          <img src={`${P}/sasma.jpg`} alt="Ndivhuwo on stage receiving the SASMA Social Media Personality of the Year award" width={1000} height={1000}
            loading="lazy" className="w-full rounded-2xl border border-gold/40 object-cover aspect-square" />
          <p className="mt-6 font-light text-white/85">About Your Host:</p>
          <h2 className="text-3xl sm:text-4xl font-bold">Ndivhuwo <span className="text-gold">Muhanelwa</span></h2>
          <div className="mt-3 space-y-4 text-base sm:text-lg font-light leading-relaxed">
            <p>
              From a village in Venda to sleeping in a university bathroom, to <b className="font-bold">over R450,000</b> in
              bank-confirmed receipts across eight years — built on night shifts while working a full-time job.
            </p>
            <p>
              Named <b className="font-bold">SASMA Social Media Personality of the Year</b>. Named one of HUMANZ South Africa's{" "}
              <b className="font-bold">Top 20 Creators Worth Following 2026</b>. A judge at the South African Music Awards. Two
              published books. Featured in the Sunday Times and News24.
            </p>
            <p>
              I've also lost an Instagram account of 780,000 followers and had an ad account terminated, with two appeals
              refused. <b className="font-bold">I know what it costs to build on land somebody else owns.</b> That's why I teach
              you to price it, keep it, and own it.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <figure>
              <img src={`${P}/vusi-1.jpg`} alt="Ndivhuwo with Vusi Thembekwayo" width={1400} height={933} loading="lazy"
                className="w-full rounded-xl border border-gold/30 object-cover aspect-[3/2]" />
            </figure>
            <figure>
              <img src={`${P}/vusi-2.jpg`} alt="Ndivhuwo with Vusi Thembekwayo" width={1400} height={933} loading="lazy"
                className="w-full rounded-xl border border-gold/30 object-cover aspect-[3/2]" />
            </figure>
          </div>
          <p className="mt-2 text-center text-xs text-white/60">With Vusi Thembekwayo</p>
          <figure className="mt-6">
            <img src="/paid-properly/humanz-top20.jpg" alt="Ndivhuwo holding his framed HUMANZ Top 20 Creators Worth Following 2026 portrait"
              width={733} height={1100} loading="lazy" className="mx-auto w-full max-w-xs rounded-xl border border-gold/30 object-cover" />
            <figcaption className="mt-2 text-center text-xs text-white/60">HUMANZ Top 20 Creators Worth Following 2026 · Photo: Stephen Obi / SLS Media</figcaption>
          </figure>
        </div>
      </section>

      {/* ── MORE DETAILS (Tool 21 Story Star, Tool 30 Squeeze) ── */}
      <section className="rr-dark pb-14 sm:pb-20">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="text-center text-2xl sm:text-3xl font-bold">More Details On The Paid Properly System:</h2>
          <div className="mt-6 space-y-4">
            <div className="rr-card p-6">
              <Dots items={["13 video lessons, 1 hour 42 — watch on any phone", "Lifetime access to the course", "Includes the Paid Properly Workbook — 21 fill-in pages", "Includes the rate card calculator — a PDF you can send brands"]} />
            </div>
            <div className="rr-card p-6">
              <Dots items={[`One-time payment of ${price || "…"}`, "No recurring charges", "Do-the-work refund"]} />
            </div>
          </div>
        </div>
      </section>

      {/* ── LIGHT: GET ACCESS + THE LADDER (Tool 47, Tool 19) ── */}
      <section id="access" className="bg-[#F4F4F4] text-neutral-900 py-14 sm:py-20 scroll-mt-4">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-3xl sm:text-4xl font-semibold">
            <span className="text-gold-dark">Get</span> Instant Access Now
          </h2>
          <p className="mt-2 text-center text-4xl font-extrabold">{price}</p>
          <p className="text-center text-sm text-neutral-600">Paid once in US dollars by card, through Stripe</p>
          <div className="mx-auto mt-6 max-w-md"><GoldButton to={CHECKOUT} label="Yes! Start My Transformation" sub="Instant access — start lesson 1 tonight" full /></div>

          <h3 className="mt-14 text-center text-2xl sm:text-3xl font-semibold">What Each Price <span className="text-gold-dark">Gets You</span></h3>
          <p className="mt-2 text-center text-neutral-700">Start where you are. Every step costs less than the deal it fixes.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Rung step="Free" price="Free" title="Find your number"
              gets={["The Price It calculator", "The SARS reserve calculator", "Lesson 1 of the course"]}
              why="Know what to charge before you spend a rand."
              cta={{ href: "https://chkplt.com/price-it", label: "Open the calculator" }} />
            <Rung step="Start here" price={price} title="The Paid Properly System" featured
              gets={["13 lessons, 1 hour 42 — yours to keep", "The rate card calculator — your rate, packages and a PDF for brands", "The pricing formula", "The deposit message to send", "Your next 7 days, planned"]}
              extra={rungPrice(CALL) ? `Add a 1:1 call with me after checkout: ${rungPrice(CALL)}` : undefined}
              why="My first deal paid R350. The second paid R750, the same month. I wasn't worth more. I guessed higher."
              cta={{ to: CHECKOUT, label: `Get it — ${price}` }} />
            <Rung step="Do it with me" price={rungPrice(GROUP)} title="4-week group"
              gets={["Everything in the System", "4 live calls with me", "Your prices checked every week", "What to charge when a brand puts your video in its own adverts", "What to set aside for SARS from every payment"]}
              why="I quoted R15,000 for years. One job, I priced the work instead of guessing: R45,000." />
            <Rung step="Own it" price={rungPrice(ACCELERATOR)} title="The Accelerator — 90 days"
              gets={["Your own list, off the platform", "One thing you sell, on your own checkout", "The reporting habit brands remember", "Me, every week, for 90 days"]}
              extra="Application only. We talk first."
              why="Meta paid me $22,180.93. Then they terminated my ad account. Two appeals, both refused. The money was real. The ground was rented."
              cta={{ to: "/apply", label: "Apply" }} />
          </div>
        </div>
      </section>

      {/* ── GUARANTEE (risk reversal) ── */}
      <section className="bg-white text-neutral-900 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl px-5 text-center">
          <h2 className="text-2xl sm:text-3xl font-semibold">100% Do-The-Work <span className="gold-u-dark">Guarantee:</span></h2>
          <p className="mt-4 text-neutral-700 leading-relaxed">
            Watch the 13 lessons. Run your next deal through the formula. Send your price and the deposit message to one
            real brand or client. If you do all of that and you still don't have a price you'd actually send — email me
            your numbers, and I'll refund every cent.
          </p>
          <p className="mt-3 italic text-neutral-600">You understand? Because you understand.</p>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="rr-dark py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="text-center text-3xl font-medium">Common Questions <span className="text-gold">Answered</span></h2>
          <div className="mt-8 space-y-4">
            {[
              ["I've never been paid for my content. Is this for me?", "Yes — if you're already creating. This is for creators whose content gets attention but not money: views with no pay, freebies instead of fees, or deals priced by guessing. If you haven't started creating yet, start first — follow @nochill_god for free — then come back."],
              ["The lessons use shoots and screenings as examples. Does it work for brand deals?", "Yes. It was recorded with photographers, videographers and creators, so the examples are shoots — but a reel is a job like any other. Your hours, your costs, your skill and how the brand uses the video."],
              ["Is it live or recorded?", "Recorded — a live masterclass cut into 13 lessons, 1 hour 42 minutes. If you want me live, add the 1:1 call after checkout."],
              ["Do I pay in dollars?", "Yes. Prices are in US dollars and you pay in dollars by card, through Stripe — the same price anywhere in Africa. Your bank converts it."],
              ["What if I don't have time?", "Each lesson is 2 to 16 minutes. Watch one a night. The 7-day plan is built for people with a full-time job — I built mine on night shifts."],
            ].map(([q, a]) => (
              <div key={q} className="rr-card p-5">
                <h3 className="font-bold">{q}</h3>
                <p className="mt-2 font-light text-white/85">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA (Tool 47 rung 6–7, hope on fear · status · belonging) ── */}
      <section className="bg-black py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-5">
          <p className="text-lg font-light">You already <b className="font-bold">have</b> what it takes, but the question is…</p>
          <h2 className="mt-2 text-4xl sm:text-5xl font-semibold leading-tight">
            Are You Ready To <span className="block text-gold">Become A Contentpreneur?</span>
          </h2>
          <div className="mt-5 space-y-2 font-light text-white/90">
            <p>What if you could name your price without your voice shaking — and the money landed before you posted?</p>
            <p>What if brands treated you like a business, because you showed up like one?</p>
            <p>What if you didn't have to figure this out alone?</p>
          </div>
          <p className="mt-4 text-sm font-light text-white/70">
            There's no timer on this page. Your deadline is the next brand that asks for your rate.
          </p>
          <div className="mt-6"><GoldButton to={CHECKOUT} label="Yes! Make Me A Contentpreneur" sub={`${price} once — and the path to owning what you earn`} /></div>
        </div>
      </section>

      <footer className="bg-black border-t border-white/10 py-10 text-center">
        <span className="block text-lg font-extrabold tracking-wide">CONTENT<span className="text-gold">PRENEUR</span></span>
        <span className="block mt-1 text-xs tracking-[0.55em]">AFRICA</span>
        <p className="mt-5 text-xs text-white/70">Copyright © {new Date().getFullYear()} NOCHILL PTY LTD (2016/507839/07) | All Rights Reserved</p>
        <p className="mt-1 text-xs text-white/70">
          <Link to="/refund-policy" className="text-white/70">Returns Policy</Link> | <Link to="/privacy" className="text-white/70">Privacy Policy</Link> |{" "}
          <Link to="/terms" className="text-white/70">Terms Of Use</Link> | info@nochill.co.za
        </p>
      </footer>
    </div>
  );
}


function GoldButton({ to, label, sub, full = false }: { to: string; label: string; sub?: string; full?: boolean }) {
  return (
    <Link
      to={to}
      style={{ textDecoration: "none" }}
      className={`rr-btn ${full ? "flex w-full" : "inline-flex w-full sm:w-auto"} flex-col items-center justify-center px-6 sm:px-10 py-3.5 min-h-[56px] max-w-xl mx-auto`}
    >
      <span className="text-lg sm:text-xl font-bold leading-tight">{label}</span>
      {sub && <span className="mt-0.5 text-[11px] sm:text-xs font-medium opacity-80">{sub}</span>}
    </Link>
  );
}

function Dots({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 font-light">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3">
          <span className="mt-1.5 h-3.5 w-3.5 flex-shrink-0 rounded-full border-[3px] border-white" />
          <span className="text-base sm:text-lg">{t}</span>
        </li>
      ))}
    </ul>
  );
}

type RungCta = { label: string } & ({ to: string; href?: never } | { href: string; to?: never });

function Rung({
  step, price, title, gets, extra, why, cta, featured = false,
}: {
  step: string; price: string | null; title: string; gets: string[]; extra?: string; why: string; cta?: RungCta; featured?: boolean;
}) {
  const ctaClass = "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-bold min-h-[48px]";
  return (
    <div className={`h-full rounded-2xl bg-white p-6 flex flex-col shadow-sm ${featured ? "border-2 border-[#D4A82F] shadow-lg" : "border border-neutral-200"}`}>
      <p className="text-xs font-bold uppercase tracking-wider text-[#B8891F]">{step}</p>
      <p className="mt-2 text-3xl font-extrabold">{price || "Opening soon"}</p>
      <p className="mt-1 text-lg font-bold">{title}</p>
      <ul className="mt-4 space-y-2 text-sm text-neutral-700">
        {gets.map((g) => (
          <li key={g} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />{g}</li>
        ))}
      </ul>
      {extra && <p className="mt-3 text-xs font-bold text-neutral-800">{extra}</p>}
      <p className="mt-4 text-sm italic text-neutral-600 flex-1">{why}</p>
      {cta && price && (cta.to ? (
        <Link to={cta.to} style={{ textDecoration: "none" }}
          className={`${ctaClass} ${featured ? "bg-[#D4A82F] text-black" : "border-2 border-neutral-900 text-neutral-900"}`}>
          {cta.label} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <a href={cta.href} style={{ textDecoration: "none" }} className={`${ctaClass} border-2 border-neutral-900 text-neutral-900`}>
          {cta.label} <ArrowRight className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

