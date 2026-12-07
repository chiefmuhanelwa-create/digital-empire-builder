// ⛔ FACT-LOCK — LIVE PUBLIC SALES COPY. Every figure on this page is in the CLAUDE.md
// verified table or the R18 ruling (DECISIONS.md 2026-11-28). Never add one that is not.
// Never name the employer, workplace or industry. Never name a real person (Article IV).
// Award claims: say "award-winning", state no total. Never date the 780,000-follower loss.
//
// LAYOUT mirrors the Mocha "Turn Content Into Cash" starter-kit page section for section
// (founder instruction 2026-11-28: "feel, look and be like this one exactly").
// Deliberately NOT carried over from that page, because each one is banned or invented:
// the cross-platform follower total, the Netflix/Samsung/Coca-Cola/Red Bull logo line,
// "100K+ subscribers", "5,000+ copies", the three named testimonials, the resetting
// countdown, "347 joined this week", the struck-through "normally $497" anchors, the
// income-in-67-days promise and the SAVE10 exit popup. Real receipts sit in those slots.

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useCanonicalDomain } from "@/lib/canonical-domain";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/gardens";
import { useCountry } from "@/lib/currency";
import { Reveal } from "@/components/funnel";
import {
  ArrowRight,
  Check,
  X,
  Clock,
  TrendingDown,
  DollarSign,
  Users,
  BookOpen,
  FileText,
  MessageCircle,
  Calculator,
  Award,
  Newspaper,
  Moon,
  Receipt,
  ShieldCheck,
  Play,
  Volume2,
} from "lucide-react";

const SLUG = "paid-properly";
const CHECKOUT = "/checkout/paid-properly";
const CALL = "paid-properly-1on1";
const GROUP = "paid-properly-group";
const ACCELERATOR = "contentpreneur-90day-cohort";
const LADDER_SLUGS = [CALL, GROUP, ACCELERATOR] as const;
const HERO_VIDEO =
  "https://customer-esnxfwirm3atddsc.cloudflarestream.com/f9ad3ccf291c6d6d40fd4faddc33e85c/iframe?preload=metadata";

export const Route = createFileRoute("/paid-properly")({
  head: () => ({
    meta: [
      { title: "Famous Is Not Paid — The Paid Properly System" },
      {
        name: "description",
        content:
          "13 lessons for creators who are already getting paid — just not properly. Price your next deal from a formula and get paid upfront, without needing more followers.",
      },
      // Share cards (WhatsApp, Instagram, Facebook) otherwise inherit the root's
      // "CHKPLT — …" title on a contentpreneur.africa link.
      { property: "og:title", content: "Famous Is Not Paid — The Paid Properly System" },
      {
        property: "og:description",
        content: "My first brand deal paid R350. I guessed. 13 lessons to price your next deal properly and get paid before you post.",
      },
      { property: "og:url", content: "https://contentpreneur.africa/paid-properly" },
      { property: "og:image", content: "https://contentpreneur.africa/paid-properly/course-preview.jpg" },
      { name: "author", content: "Contentpreneur Africa" },
    ],
  }),
  component: PaidProperly,
});

const STAGES = [
  {
    t: "Discovery — Who Am I, and What Do I Have?",
    d: "Your SWOT statement and your Mindset × Skillset × Toolset score. Anything multiplied by zero is zero — find your zero first.",
  },
  {
    t: "Positioning — I Help Who, With What",
    d: "One line for your bio that tells the right brands and clients exactly what you're for. Stop competing with every creator.",
  },
  {
    t: "Content — One Paid Job = Seven Posts",
    d: "You don't make content. You keep the content your paid work already made — behind the scenes, before-and-after, the reaction. Posting with a purpose, not posting for likes.",
    points: ["Entertain gets attention", "Educate earns respect", "Encourage builds trust", "Earn gets you paid"],
  },
  {
    t: "System — How a Post Becomes a Booking",
    d: "Post → call to action → WhatsApp → price list → booking. It works while you sleep, using WhatsApp Business you already have.",
  },
  {
    t: "Community — Own Your People",
    d: "Followers are rented — an account can be taken away. Numbers and emails are owned. Move your people somewhere no algorithm can take them.",
  },
  {
    t: "PAIDS — Five Ways to Get Paid",
    d: "Products, ads and affiliates, information, deals, services. Stop living on one kind of income.",
  },
  {
    t: "Pricing — The Formula and the Deposit Rule",
    d: "(Time × Rate + Costs) × Skill × Client Use. Client use is where creators lose the most — when a brand puts your video in its adverts, the price goes up. Then: no deposit, no date, and the exact WhatsApp message to send.",
  },
];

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
    <div className="funnel pp-light bg-[#FAFAF7] text-neutral-900 min-h-screen">
      {/* Logo Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80" style={{ textDecoration: "none" }}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-black" />
            </div>
            <span className="text-xl sm:text-2xl font-black grad-gold">CONTENTPRENEUR</span>
          </Link>
          <Link
            to={CHECKOUT}
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 px-5 py-2.5 text-sm font-black text-black"
            style={{ textDecoration: "none" }}
          >
            Get it — {price}
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      {/* Hero, in Sales Mind order: Feeler first (Tool 16 hook + Tool 22 reality check, in
          the second person), then Taste It (Tool 48: the video, inside the first phone
          screen), then the Thinker (promise, receipt, price, one CTA). */}
      <section className="pt-[76px] pb-14 sm:pt-32 sm:pb-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50 via-white to-[#FAFAF7]" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-10">
            <p className="text-[11px] sm:text-sm font-bold uppercase tracking-[0.14em] text-amber-700 mb-1 sm:mb-4">
              For creators already getting paid
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.05] sm:leading-tight">
              Famous Is <span className="grad-gold">Not Paid.</span>
            </h1>
            <p className="mt-1 sm:mt-4 text-base sm:text-xl md:text-2xl font-bold leading-snug text-neutral-700 max-w-3xl mx-auto">
              A brand asked your rate. You guessed. They said yes too fast.
            </p>

            <p className="mt-2 mb-2 inline-flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-xs sm:text-sm font-bold text-white">
              <Play className="w-4 h-4 fill-current text-yellow-400" />
              Tap play · turn your sound on
              <Volume2 className="w-4 h-4 text-yellow-400" />
              · 54 sec
            </p>

            <div className="relative max-w-3xl mx-auto mb-10">
              {/* Tool 48 · Taste It — 54 seconds from lesson 4: his face in the corner while he works
                  the personal-brand formula out by hand on the slide. */}
              <div className="relative w-full overflow-hidden rounded-3xl shadow-2xl border border-neutral-200 bg-black aspect-[1920/1342]">
                <iframe
                  src={HERO_VIDEO}
                  title="Mindset × Skillset × Toolset — 54 seconds from lesson 4"
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  loading="eager"
                />
              </div>
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white border border-yellow-500/40 px-4 py-1.5 text-xs sm:text-sm font-bold text-amber-700">
                One zero kills the whole brand · lesson 4
              </span>
            </div>

            {/* The call to action sits straight under the video, inside the first phone
                screen — Tool 47 rung 7: one link, one action, one decision. */}
            <div className="-mt-3 mb-10">
              <BuyButton price={price} label={`Get The Full System — ${price}`} />
              <p className="mt-2 text-xs sm:text-sm text-neutral-600">
                Instant access · paid once · do-the-work refund
              </p>
            </div>

            <Reveal>
              <p className="text-xl sm:text-2xl md:text-3xl font-black text-neutral-800 max-w-3xl mx-auto">
                Price your next deal properly — and get paid before you post.
              </p>
              <p className="mt-2 text-base sm:text-lg text-neutral-600 max-w-3xl mx-auto">
                Without more followers, begging brands, or waiting to go viral.
              </p>
              <p className="mt-5 text-base sm:text-lg text-neutral-600 max-w-3xl mx-auto px-2">
                My first brand deal paid R350. I guessed that number. This is the 13-lesson system I
                wish someone had handed me — one formula for your price, one rule for getting paid,
                one path from a post to a booking. <span className="font-bold text-amber-700">{price}</span>, once.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* The Problem - Agitation */}
      <section className="py-16 sm:py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAFAF7] via-red-50/70 to-[#FAFAF7]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-6 leading-tight px-4">
              You're Not Underpaid Because You're Not Famous Enough…
              <span className="text-red-600 block mt-2">You're Underpaid Because Nobody Taught You The Business</span>
            </h2>
          </Reveal>

          <div className="max-w-4xl mx-auto mb-12 px-4 space-y-5 text-base sm:text-lg md:text-xl text-neutral-700">
            <Reveal><p>A brand slides into your DMs. "Love your content! What are your rates?"</p></Reveal>
            <Reveal><p>You freeze. You don't have a rate card. You think about your follower count. You think about the creator with double yours. You type a number and hope.</p></Reveal>
            <Reveal><p className="text-xl sm:text-2xl font-bold text-neutral-900">They say yes. Immediately.</p></Reveal>
            <Reveal><p>That's how you know. <span className="text-red-600 font-bold">You went too low.</span></p></Reveal>
            <Reveal><p>Then it's "post on Friday, send us the stats, we'll pay within 30 days." And your video ends up in their adverts for months. You were paid once.</p></Reveal>
            <Reveal><p>Here's the truth nobody tells creators:</p></Reveal>
            <Reveal><p className="text-lg sm:text-xl md:text-2xl font-black grad-gold">Famous is not paid. Views are not paid.</p></Reveal>
            <Reveal><p>Somebody else decides what you earn — and you find out afterwards. The brand asks for your rate before it tells you its budget, so your guess becomes the ceiling. You say yes because you're scared they'll go to someone else.</p></Reveal>
            <Reveal>
              <p>
                The creators who get paid properly aren't more famous. They stopped being creators
                who hope, and became <span className="font-bold text-amber-700">business people who create</span>.
              </p>
            </Reveal>
            {/* Tool 4 · The Pen — a question the reader has to answer in their head. */}
            <Reveal>
              <p className="text-xl sm:text-2xl font-bold text-neutral-900">
                So be honest. What did you charge for your last job — and how did you get to that number?
              </p>
            </Reveal>
          </div>

          {/* Comparison Graphic */}
          <div className="grid md:grid-cols-2 gap-8">
            <Reveal>
              <div className="h-full bg-red-500/5 border-2 border-red-500/30 rounded-3xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <X className="w-10 h-10 text-red-500" />
                  <h3 className="text-2xl font-black text-red-600">The Guesser</h3>
                </div>
                <ul className="space-y-3 text-neutral-700">
                  <Li icon={<TrendingDown className="w-5 h-5 text-red-500" />}>Prices by follower count and feelings</Li>
                  <Li icon={<Clock className="w-5 h-5 text-red-500" />}>Says yes to the first offer — then waits to be paid</Li>
                  <Li icon={<DollarSign className="w-5 h-5 text-red-500" />}>Lets brands use the video in their adverts for free</Li>
                  <Li icon={<Users className="w-5 h-5 text-red-500" />}>Posts everything, waits for brands to notice</Li>
                </ul>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="h-full bg-green-500/5 border-2 border-green-500/30 rounded-3xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Check className="w-10 h-10 text-green-500" />
                  <h3 className="text-2xl font-black text-green-700">The Contentpreneur</h3>
                </div>
                <ul className="space-y-3 text-neutral-700">
                  <Li icon={<Check className="w-5 h-5 text-green-500" />}>Prices from a formula — and can defend every rand</Li>
                  <Li icon={<Check className="w-5 h-5 text-green-500" />}>Gets paid upfront by small brands, in writing by big ones</Li>
                  <Li icon={<Check className="w-5 h-5 text-green-500" />}>Charges more when the brand puts the video in its adverts</Li>
                  <Li icon={<Check className="w-5 h-5 text-green-500" />}>One line in the bio — the right brands know what you're for</Li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Seen · understood · helped — on the three things they want and rarely say out loud:
          freedom from fear, status, affiliation. Each card names the feeling (seen), the
          cause (understood), then what changes (helped) and ends on hope. Tools 5–7 ABI,
          Tool 14 In Their Shoes, Tool 22 Reality Check, Tool 39 Access the Feeler. Their
          words are paraphrased from the audience banks, never quoted as testimonials. */}
      <section className="py-16 sm:py-24 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="text-center mb-10 sm:mb-14">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-700 mb-3">
              I see you. I've been you.
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black leading-tight px-4">
              You're Not Lazy. You're Not Too Small. <span className="grad-gold block mt-2">You're Unprotected.</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-neutral-700 max-w-3xl mx-auto px-4">
              Every creator I talk to wants the same three things. Most never say them out loud.
            </p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-5 sm:gap-6">
            {[
              {
                n: "1",
                want: "Freedom from fear",
                feel: "You freeze when a brand asks your rate. You check your bank app after every post. Tax season scares you. One switched-off account and it's all gone. And under all of it: can this ever feed your family?",
                why: "Nobody gave you a number, a rule or a reserve. So every deal feels like a gamble.",
                hope: "A price you can say without your voice shaking. A deposit before you post. A slice put aside the day the money lands, so SARS is a plan, not a shock.",
              },
              {
                n: "2",
                want: "To be taken seriously",
                feel: "Brands treat you like a favour, not a supplier. They send freebies instead of money. And at home: “So when does this content thing start paying?”",
                why: "You show up as a creator who hopes. Business people show up with a price list.",
                hope: "One line in your bio, one price list, one booking message. You look like a business before you say a word, and you get treated like one. That's what changed for me: HUMANZ named me one of South Africa's Top 20 Creators Worth Following 2026, after I stopped guessing.",
              },
              {
                n: "3",
                want: "Not to do this alone",
                feel: "You're figuring it out alone in your bedroom. Every course was built for Americans with dollar ad rates. When it goes wrong, there's nobody to phone.",
                why: "Creators here don't share their real numbers. So everyone guesses, alone.",
                hope: "A system built in Africa — rands, WhatsApp, local brands — recorded live with working creatives. And when you're ready, a small group where I check your numbers every week.",
              },
            ].map((c, i) => (
              <Reveal key={c.n} delay={i * 100}>
                <div className="card-glass h-full rounded-2xl sm:rounded-3xl p-6 sm:p-7 flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-black font-black">{c.n}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-black leading-tight">You want {c.want.charAt(0).toLowerCase() + c.want.slice(1)}</h3>
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-red-600">What it feels like</p>
                  <p className="mt-1 text-sm sm:text-base text-neutral-800">{c.feel}</p>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Why it happens</p>
                  <p className="mt-1 text-sm sm:text-base text-neutral-700">{c.why}</p>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-green-700">What changes</p>
                  <p className="mt-1 text-sm sm:text-base font-semibold text-neutral-900 flex-1">{c.hope}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="mt-10 text-center px-4">
              <p className="text-lg sm:text-2xl font-black text-neutral-900">
                You want to be seen. Understood. Helped. <span className="grad-gold">It's not too late.</span>
              </p>
              <p className="mt-2 text-base sm:text-lg text-neutral-700">Start with your phone. Start with your next deal.</p>
              <div className="mt-6">
                <BuyButton price={price} label={`Start Today — ${price}`} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Tool 48 · Taste It — teach one piece fully, free. Tool 15 · Logos. Tool 24 ·
          Input → Process → Output. The numbers are the worked example from lesson 11,
          labelled as an example — never a claim about anyone's income. */}
      <section className="py-16 sm:py-24 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="text-center mb-10">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-700 mb-3">
              Free, right now · from lesson 11
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 leading-tight px-4">
              Price One Job. <span className="grad-gold">Before You Buy Anything.</span>
            </h2>
            <p className="text-base sm:text-lg text-neutral-700 px-4">
              Take your last job. Run it through these four parts. One at a time.
            </p>
          </Reveal>
          <div className="space-y-4">
            {[
              {
                n: "1",
                h: "Your rate",
                b: "That's what one hour of your work costs. Take what you need in a month and divide it by the hours a client can actually book.",
                ex: "R5,000 a month ÷ 20 hours = R250 an hour",
              },
              {
                n: "2",
                h: "Time and costs",
                b: "Time is every hour the job takes — shoot, travel, edit, admin. Costs is what the job costs you — transport, data, food.",
                ex: "6 hours × R250 = R1,500, plus R500 costs = R2,000",
              },
              {
                n: "3",
                h: "Your skill",
                b: "Starting is × 1. Growing — solid work, on time, reviews — is × 1.25. Proven — repeat clients, known for one thing — is × 1.5.",
                ex: "Growing: R2,000 × 1.25 = R2,500",
              },
              {
                n: "4",
                h: "Client use",
                b: "This is where creators lose the most. Personal use is × 1. When the brand uses it to sell, × 1.25. When the brand puts your video in its own adverts, × 1.5.",
                ex: "In their adverts: R2,500 × 1.5 = R3,750",
              },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 80}>
                <div className="card-glass rounded-2xl p-5 sm:p-6 flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-black font-black">{s.n}</span>
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black">{s.h}</h3>
                    <p className="mt-1 text-sm sm:text-base text-neutral-700">{s.b}</p>
                    <p className="mt-2 text-sm sm:text-base font-bold text-amber-700">Example: {s.ex}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="mt-8 text-center space-y-3 px-4">
              <p className="text-lg sm:text-xl font-bold text-neutral-900">
                Now put that next to what you charged last time.
              </p>
              <p className="text-base sm:text-lg text-neutral-700">
                Same job. Same hours. The difference isn't your followers. It's the method.
              </p>
              <p className="text-2xl sm:text-3xl font-black grad-gold">Guess. Price. Paid.</p>
              <a
                href="https://chkplt.com/price-it"
                className="inline-flex items-center gap-2 mt-2 rounded-full border-2 border-neutral-900 px-6 py-3 text-sm sm:text-base font-black text-neutral-900 min-h-[48px]"
                style={{ textDecoration: "none" }}
              >
                <Calculator className="w-5 h-5" /> Do it in the free calculator
              </a>
              <p className="text-sm text-neutral-600">
                The course gives you the rest: how to say the number, the deposit rule, and the message to send.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* The Solution */}
      <section className="py-16 sm:py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAFAF7] via-blue-50/70 to-[#FAFAF7]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 leading-tight px-4">
              Introducing: <span className="grad-gold">The Paid Properly System</span>
            </h2>
            <p className="text-lg sm:text-xl md:text-2xl text-neutral-700 px-4">
              7 stages from "what are your rates?" to booked and paid upfront
            </p>
            <p className="text-base sm:text-lg text-neutral-600 mt-4 px-4">
              13 video lessons · 1 hour 42 minutes · watch it on your phone in one evening, use it on your next deal
            </p>
          </Reveal>

          {/* What's Inside */}
          <div className="grid md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 mb-16">
            {STAGES.map((s, i) => (
              <Reveal key={s.t} delay={i * 80} className={i === STAGES.length - 1 ? "md:col-span-2" : ""}>
                <div className="card-glass h-full p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl">
                  <div className="flex items-start gap-3 mb-3 sm:mb-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-black font-black text-sm sm:text-base">{i + 1}</span>
                    </div>
                    <h3 className="text-base sm:text-lg md:text-xl font-black leading-tight">{s.t}</h3>
                  </div>
                  <p className="text-sm sm:text-base text-neutral-700 mb-2">{s.d}</p>
                  {s.points && (
                    <ul className="space-y-1 text-xs sm:text-sm text-neutral-600">
                      {s.points.map((p) => (
                        <li key={p}>• {p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          {/* Included */}
          <Reveal>
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-2 border-green-500/30 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12">
              <h3 className="text-xl sm:text-2xl md:text-3xl font-black mb-6 sm:mb-8 text-center px-4">
                INCLUDED IN THE {price} SYSTEM:
              </h3>
              <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                <Inc icon={<BookOpen />} title="13 video lessons (1h42)">Every stage, recorded live in a real masterclass with working creatives</Inc>
                <Inc icon={<Calculator />} title="The pricing formula">Your rate from what you need a month and the hours you can actually sell — not your follower count</Inc>
                <Inc icon={<MessageCircle />} title="The deposit WhatsApp message">Copy it, save it as a quick reply, send it before your next deal</Inc>
                <Inc icon={<FileText />} title="Your next 7 days">One bio line, one price list, three posts and one paid-upfront deal — in a week</Inc>
                <Inc icon={<FileText />} title="The Paid Properly Workbook">21 pages you fill in on your phone or print — your SWOT, your bio, your price list and your booking message, stage by stage</Inc>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Tool 23 · What You're Not, Tool 26 · The Metaphor, Ladder rung 4 — "this is
          for someone like me". */}
      <section className="py-16 sm:py-20 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 leading-tight px-4">
              What This <span className="text-red-600">Isn't</span> — And What It Is
            </h2>
            <p className="text-base sm:text-lg text-neutral-700 max-w-3xl mx-auto px-4">
              Followers are rented land. You farm it every day, and the platform keeps the harvest.
              A price, a deposit and your own list are land you own.
            </p>
          </Reveal>
          <div className="grid gap-3">
            {[
              ["A course on going viral", "A price for the audience you already have"],
              ["Built for American creators and dollar ad rates", "Built in Africa — rands, WhatsApp, local brands, SARS"],
              ["Motivation that feels good on Sunday night", "A formula, a message to send, and a 7-day plan"],
              ["For beginners chasing their first likes", "For creators already getting paid — just not properly"],
            ].map(([not, is], i) => (
              <Reveal key={not} delay={i * 60}>
                <div className="grid sm:grid-cols-2 gap-2 sm:gap-4">
                  <div className="flex items-start gap-3 rounded-xl bg-red-500/5 border border-red-500/20 p-4">
                    <X className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-neutral-700">Not {not.charAt(0).toLowerCase() + not.slice(1)}</span>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-green-500/5 border border-green-500/20 p-4">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base font-bold text-neutral-900">{is}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Proof & Authority */}
      <section className="py-16 sm:py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAFAF7] via-purple-50/70 to-[#FAFAF7]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 leading-tight px-4">
              This Isn't Theory. <span className="grad-gold block mt-2 sm:inline sm:mt-0">These Are Receipts.</span>
            </h2>
          </Reveal>

          {/* Industry recognition — CREDIBILITY-BANK §5, E1. Wording is fixed there:
              "named one of", never a rank (HUMANZ listed the twenty in no particular
              order), never counted as an award, no other honouree named or shown.
              Photo © SLS Media (Stephen Obi) — credited below; confirm commercial use. */}
          <Reveal className="mb-10 sm:mb-14">
            <div className="card-glass overflow-hidden rounded-2xl sm:rounded-3xl grid md:grid-cols-5 items-center">
              <div className="md:col-span-2 bg-neutral-100">
                <img
                  src="/paid-properly/humanz-top20.jpg"
                  alt="Ndivhuwo holding his framed HUMANZ Top 20 Creators Worth Following 2026 portrait"
                  className="w-full h-full object-cover aspect-[4/5] md:aspect-auto md:max-h-[560px]"
                  loading="lazy"
                  width={733}
                  height={1100}
                />
              </div>
              <div className="md:col-span-3 p-6 sm:p-8 md:p-10">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-700 mb-3">
                  Recognised by the industry that pays creators
                </p>
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-black leading-tight mb-4">
                  Named one of HUMANZ South Africa's <span className="grad-gold">Top 20 Creators Worth Following 2026</span>
                </h3>
                <p className="text-base sm:text-lg text-neutral-700 mb-3">
                  HUMANZ connects brands with creators. This didn't come from my followers or my own
                  page — it came from inside the industry that decides which creators brands get shown.
                </p>
                <p className="text-base sm:text-lg text-neutral-700">
                  The same guy who once charged R350 because he didn't know better. The difference
                  wasn't more followers. It was learning the business.
                </p>
                <p className="mt-5 text-xs text-neutral-500">Photo: Stephen Obi / SLS Media · February 2026</p>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-12 sm:mb-16">
            <Stat icon={<Receipt className="text-red-600" />} big="R350" tone="text-red-600">My first brand deal, 2017. I guessed.</Stat>
            <Stat icon={<DollarSign className="text-green-500" />} big="R15K → R45K" tone="text-green-700">My standing rate, then one job costed and quoted properly. April 2020</Stat>
            <Stat icon={<DollarSign className="text-green-500" />} big="$22,180.93" tone="text-green-700">Remitted by Meta, 2021–2025</Stat>
            <Stat icon={<BookOpen className="text-blue-500" />} big="2 books" tone="text-blue-700">Published author</Stat>
            <Stat icon={<Newspaper className="text-yellow-500" />} big="Press" tone="text-amber-700">Sunday Times · News24</Stat>
            <Stat icon={<Moon className="text-purple-500" />} big="Night shifts" tone="text-purple-700">Built while working a full-time job</Stat>
          </div>

          {/* In place of testimonials: receipts that cannot be faked. */}
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                h: "The report nobody asked for",
                b: "In 2019–2020 I sent unprompted performance reports to three agencies after their campaigns. One replied that I was the only influencer who had ever done it.",
              },
              {
                h: "The price I didn't know",
                b: "My first brand deal paid R350. My second, the same month, paid R750. I wasn't worth more the second time. I just guessed higher.",
              },
              {
                h: "The lesson that cost me",
                b: "I went to SARS before they came to me. Nobody prompted me and nobody audited me. And it still went wrong. That's why the deposit rule comes with a reserve.",
              },
            ].map((c, i) => (
              <Reveal key={c.h} delay={i * 100}>
                <div className="card-glass h-full p-4 sm:p-6 rounded-xl sm:rounded-2xl">
                  <Award className="w-6 h-6 text-yellow-500 mb-3" />
                  <p className="font-black text-base sm:text-lg mb-2">{c.h}</p>
                  <p className="text-sm sm:text-base text-neutral-800">{c.b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Value Stack */}
      <section className="py-16 sm:py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAFAF7] via-amber-50/80 to-[#FAFAF7]" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 leading-tight px-4">
              Here's Everything You Get Today <span className="grad-gold">For {price}</span>
            </h2>
          </Reveal>

          <div className="bg-gradient-to-br from-white to-neutral-50 border border-neutral-200 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 mb-6 sm:mb-8">
            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              {[
                "13 video lessons — all 7 stages",
                "The pricing formula, worked on a real job",
                "The deposit rule + the WhatsApp message to send",
                "The post-to-booking WhatsApp system",
                "Your 7-day action plan",
                "The Paid Properly Workbook — 21 fill-in pages",
                "Lifetime access, on any phone",
              ].map((item) => (
                <div key={item} className="flex justify-between items-center pb-3 sm:pb-4 border-b border-neutral-200 gap-2">
                  <span className="text-sm sm:text-base text-neutral-800">{item}</span>
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                </div>
              ))}
            </div>
            <div className="border-t-2 border-yellow-500/30 pt-4 sm:pt-6">
              <div className="flex justify-between items-center gap-2">
                <span className="text-lg sm:text-xl md:text-2xl font-black">Your Investment Today:</span>
                <span className="text-3xl sm:text-4xl md:text-5xl font-black grad-gold">{price}</span>
              </div>
              <p className="text-center text-xs sm:text-sm text-green-700 mt-3 sm:mt-4">
                One properly priced deal pays for this. Paid in US dollars by card.
              </p>
            </div>
          </div>

          <BuyButton price={price} label={`YES — Get The Paid Properly System For ${price}`} full />
          <p className="text-center text-xs sm:text-sm text-neutral-600 mt-3">
            Instant access • Watch on your phone • Lifetime access
          </p>
        </div>
      </section>

      {/* Risk Reversal — ⚠️ R18: wording needs founder sign-off before publish. */}
      <section className="py-16 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-2 border-green-500/30 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 sm:mb-6 text-center px-4">
                Do The Work. If It Fails You, I Refund You.
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-base md:text-lg text-neutral-800 leading-relaxed">
                <p>Listen. I lost an Instagram account of 780,000 followers. My ad account was terminated and two appeals were refused. I know what it costs to build on something somebody else controls.</p>
                <p>So here's my promise:</p>
                <p className="font-bold text-neutral-900">Watch the 13 lessons. Run your next deal through the formula. Send your price and the deposit message to one real brand or client.</p>
                <p>If you do all of that and you still don't have a price you'd actually send — email me your numbers.</p>
              </div>
              <p className="text-base sm:text-lg md:text-xl font-black text-green-700 text-center mt-4">I'll refund every cent.</p>
              <p className="text-sm sm:text-base md:text-lg text-neutral-700 text-center mt-3 italic">You understand? Because you understand.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* What each price gets you — the one ladder on contentpreneur.africa.
          Every value line is a receipt from the verified table, never a promise. */}
      <section id="access" className="py-16 relative scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black mb-4 sm:mb-6 leading-tight px-4">
              What Each Price <span className="grad-gold">Gets You</span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-neutral-700 mb-8 max-w-3xl mx-auto px-4">
              Start where you are. Every step costs less than the deal it fixes.
            </p>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Rung
              step="Free"
              price="Free"
              title="Find your number"
              gets={[
                "The rate card calculator",
                "The SARS reserve calculator",
                "Lesson 1 of the course",
              ]}
              why="Know what to charge before you spend a rand."
              cta={{ href: "https://chkplt.com/rate-card", label: "Open the calculator" }}
            />
            <Rung
              step="Start here"
              price={price}
              title="The Paid Properly System"
              gets={[
                "13 lessons, 1 hour 42 — yours to keep",
                "The pricing formula",
                "The deposit message to send",
                "Your next 7 days, planned",
              ]}
              extra={rungPrice(CALL) ? `Add a 1:1 call with me after checkout: ${rungPrice(CALL)}` : undefined}
              why="My first deal paid R350. The second paid R750, the same month. I wasn't worth more. I guessed higher."
              cta={{ to: CHECKOUT, label: `Get it — ${price}` }}
              featured
            />
            <Rung
              step="Do it with me"
              price={rungPrice(GROUP)}
              title="4-week group"
              gets={[
                "Everything in the System",
                "4 live calls with me",
                "Your prices checked every week",
                "What to charge when a brand puts your video in its own adverts",
                "What to set aside for SARS from every payment",
              ]}
              why="I quoted R15,000 for years. One job, I priced the work instead of guessing: R45,000."
            />
            <Rung
              step="Own it"
              price={rungPrice(ACCELERATOR)}
              title="The Accelerator — 90 days"
              gets={[
                "Your own list, off the platform",
                "One thing you sell, on your own checkout",
                "The reporting habit brands remember",
                "Me, every week, for 90 days",
              ]}
              extra="Application only. We talk first."
              why="Meta paid me $22,180.93. Then they terminated my ad account. Two appeals, both refused. The money was real. The ground was rented."
              cta={{ to: "/apply", label: "Apply" }}
            />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-24 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-black mb-4 leading-tight px-4">
              The Question Isn't <span className="grad-gold block mt-2 sm:inline sm:mt-0">"Can I Afford {price}?"</span>
            </h2>
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-neutral-900 mb-6 sm:mb-8 px-4">
              It's "Can I Afford Another Deal At The Wrong Price?"
            </p>
            <div className="space-y-2 text-sm sm:text-base md:text-lg text-neutral-700 mb-6 sm:mb-8 px-4">
              <p className="mx-auto">You're creating anyway.</p>
              {/* Hope, on the same three drivers: fear, status, affiliation. */}
              <p className="mx-auto">What if you could name your price without your voice shaking — and the money landed before you posted?</p>
              <p className="mx-auto">What if brands treated you like a business, because you showed up like one?</p>
              <p className="mx-auto">What if you didn't have to figure this out alone?</p>
            </div>
            <p className="text-base sm:text-lg md:text-xl font-bold text-neutral-900 mb-3 px-4">
              That starts with a system. And the system is {price}.
            </p>
            {/* Ladder rung 6 · real urgency, no countdown. Fake "Meta Support" scammers hunt
                this buyer with timers, so there is none here. */}
            <p className="text-sm sm:text-base text-neutral-700 mb-6 sm:mb-8 px-4">
              There's no timer on this page. Your deadline is the next brand that asks for your rate.
              Have your number ready before it arrives.
            </p>
            <BuyButton price={price} label={`YES — Get The Paid Properly System For ${price}`} />
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-neutral-600 px-4">
              <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-green-500" />Secure checkout</span>
              <span className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" />Instant access</span>
              <span className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" />Do-the-work refund</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 leading-tight px-4">
              Common Questions <span className="grad-gold">Answered</span>
            </h2>
          </Reveal>
          <div className="space-y-4 sm:space-y-6">
            {[
              {
                q: "I've never been paid for my content yet. Is this for me?",
                a: "Not yet. This is for creators who already get paid and want to get paid properly. Land your first paid deal or job — even a small one — then come back. Until then, follow @nochill_god for free.",
              },
              {
                q: "I only have a few hundred followers.",
                a: "Followers are not the price. The formula works on your hours, your costs, your skill and how the client uses the work — not your follower count.",
              },
              {
                q: "The lessons use shoots and screenings as examples. Does it work for brand deals?",
                a: "Yes. It was recorded with photographers, videographers and creators, so the examples are shoots — but a reel is a job like any other. Your hours, your costs, your skill and how the brand uses the video. The client-use part is where creators lose the most money.",
              },
              {
                q: "I've been scammed before. How do I know this is real?",
                a: "Check me before you pay me. NOCHILL PTY LTD, registration 2016/507839/07. The Sunday Times (22 November 2025) and News24 (27 February 2026). Try the formula free on this page first. And the do-the-work refund stands.",
              },
              {
                q: "I can't afford another course right now.",
                a: "My first deal paid R350. I know that feeling. But you're already paying — every deal you price by guessing. One job priced with the formula covers this.",
              },
              {
                q: "I've bought courses before and nothing changed.",
                a: "Then don't buy a course. Buy a number. You finish with a price you can say out loud, a deposit message saved on your phone, and one real client you've sent it to. If you do the work and still don't have a price you'd send, you get your money back.",
              },
              {
                q: "Is it live or recorded?",
                a: "Recorded — a live masterclass cut into 13 lessons, 1 hour 42 minutes. If you want me live, add the 1:1 call or the 4-week group after checkout.",
              },
              {
                q: "Do I pay in dollars?",
                a: "Yes. Prices are in US dollars and you pay in dollars by card, through Stripe — the same price anywhere in Africa. Your bank converts it.",
              },
              {
                q: "What if I don't have time?",
                a: "Each lesson is 2 to 16 minutes. Watch one a night. The 7-day plan is built for people with a full-time job — I built mine on night shifts.",
              },
            ].map((f, i) => (
              <Reveal key={f.q} delay={i * 50}>
                <div className="card-glass p-4 sm:p-6 rounded-xl sm:rounded-2xl">
                  <h3 className="text-base sm:text-lg md:text-xl font-black mb-2">{f.q}</h3>
                  <p className="text-sm sm:text-base text-neutral-700">{f.a}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-neutral-600 mb-2">
            Questions? Email <span className="text-amber-700 select-all">info@nochill.co.za</span>
          </p>
          <p className="text-sm text-neutral-500">
            © {new Date().getFullYear()} NOCHILL PTY LTD — Building Contentpreneurs For Children's Children
          </p>
        </div>
      </footer>
    </div>
  );
}

function BuyButton({ label, full = false }: { price: string; label: string; full?: boolean }) {
  return (
    <Link
      to={CHECKOUT}
      className={`${full ? "flex w-full" : "inline-flex w-full sm:w-auto"} items-center justify-center gap-2 sm:gap-3 px-6 sm:px-10 py-4 sm:py-5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-black font-black text-base sm:text-xl md:text-2xl glow-gold transition-transform hover:scale-[1.03] active:scale-[0.97] shadow-2xl max-w-2xl mx-auto min-h-[56px]`}
      style={{ textDecoration: "none" }}
    >
      <span className="text-center">{label}</span>
      <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
    </Link>
  );
}

type RungCta = { label: string } & ({ to: string; href?: never } | { href: string; to?: never });

function Rung({
  step,
  price,
  title,
  gets,
  extra,
  why,
  cta,
  featured = false,
}: {
  step: string;
  price: string | null;
  title: string;
  gets: string[];
  extra?: string;
  why: string;
  cta?: RungCta;
  featured?: boolean;
}) {
  const ctaClass =
    "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-black min-h-[48px]";
  return (
    <Reveal>
      <div
        className={`card-glass h-full rounded-2xl p-6 flex flex-col ${featured ? "border-2 border-amber-500 shadow-xl" : ""}`}
      >
        <p className="text-xs font-bold uppercase tracking-wider text-amber-700">{step}</p>
        <p className="mt-2 text-3xl font-black grad-gold">{price || "Opening soon"}</p>
        <p className="mt-1 text-lg font-black">{title}</p>
        <ul className="mt-4 space-y-2 text-sm text-neutral-700">
          {gets.map((g) => (
            <Li key={g} icon={<Check className="w-4 h-4 text-green-500" />}>{g}</Li>
          ))}
        </ul>
        {extra && <p className="mt-3 text-xs font-bold text-neutral-800">{extra}</p>}
        <p className="mt-4 text-sm italic text-neutral-600 flex-1">{why}</p>
        {cta && price && (
          cta.to ? (
            <Link
              to={cta.to}
              className={`${ctaClass} ${featured ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-black" : "border-2 border-neutral-900 text-neutral-900"}`}
              style={{ textDecoration: "none" }}
            >
              {cta.label} <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <a
              href={cta.href}
              className={`${ctaClass} border-2 border-neutral-900 text-neutral-900`}
              style={{ textDecoration: "none" }}
            >
              {cta.label} <ArrowRight className="w-4 h-4" />
            </a>
          )
        )}
      </div>
    </Reveal>
  );
}

function Li({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="flex-shrink-0 mt-0.5">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

function Inc({ icon, title, children }: { icon: React.ReactElement; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <span className="text-green-500 flex-shrink-0 [&>svg]:w-6 [&>svg]:h-6 sm:[&>svg]:w-8 sm:[&>svg]:h-8">{icon}</span>
      <div>
        <h4 className="font-black text-sm sm:text-base mb-1">{title}</h4>
        <p className="text-xs sm:text-sm text-neutral-700">{children}</p>
      </div>
    </div>
  );
}

function Stat({ icon, big, tone, children }: { icon: React.ReactElement; big: string; tone: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <div className="card-glass h-full p-3 sm:p-4 md:p-6 rounded-xl sm:rounded-2xl text-center">
        <span className="flex justify-center mb-2 sm:mb-3 [&>svg]:w-6 [&>svg]:h-6 sm:[&>svg]:w-8 sm:[&>svg]:h-8 md:[&>svg]:w-10 md:[&>svg]:h-10">{icon}</span>
        <p className={`text-base sm:text-xl md:text-2xl font-black ${tone}`}>{big}</p>
        <p className="text-xs sm:text-sm text-neutral-700">{children}</p>
      </div>
    </Reveal>
  );
}
