import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, Copy, Download, FileText, Lock, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { BackNav } from "@/components/BackNav";
import { TurnstileGate, type TurnstileGateHandle } from "@/components/TurnstileGate";
import { useToolView, useToolStart, trackToolEvent } from "@/lib/tool-analytics";
import { DotGrid, GoldGlow, Eyebrow, Pill, Panel, Field, Input, Select, Chip, GoldButton } from "@/components/tools/premium";
import { initializeCheckout, verifyCheckout } from "@/lib/checkout.functions";
import { getPriceItPdf } from "@/lib/price-it.functions";
import { getUtm } from "@/lib/utm";
import {
  DEFAULT_INPUTS,
  PRICE_IT_PRICE_LABEL,
  PRICE_IT_PRODUCT_SLUG,
  RUSH,
  SKILLS,
  TRADES,
  USES,
  buildQuoteMessage,
  computePriceIt,
  formatMoney,
  hoursLabel,
  jobPreset,
  type PriceItInputs,
  type PriceItResult,
} from "@/lib/price-it-engine";

export const Route = createFileRoute("/price-it")({
  validateSearch: (s: Record<string, unknown>) => ({
    reference: ((s.reference as string) || (s.trxref as string) || undefined) as string | undefined,
  }),
  head: () => ({
    meta: [
      { title: "Price It — Freelancer Price Calculator | CHKPLT" },
      {
        name: "description",
        content:
          "Free price calculator for photographers, videographers, editors and filmmakers. Work out your hourly rate, price the job, split the deposit and send the quote on WhatsApp.",
      },
      { property: "og:title", content: "Price It — Freelancer Price Calculator" },
      {
        property: "og:description",
        content: "For photographers, videographers and editors. Stop guessing your price. Work it out, then send it on WhatsApp.",
      },
    ],
  }),
  component: PriceItPage,
});

const STORE_INPUTS = "priceItInputs.v2";
const STORE_LIST = "priceItList";
const STORE_REF = "priceItPaidRef";

const load = <T,>(k: string, d: T): T => {
  try {
    const x = localStorage.getItem(k);
    return x ? (JSON.parse(x) as T) : d;
  } catch {
    return d;
  }
};
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* private mode — the tool still works, it just won't remember */
  }
};

type ListItem = { job: string; price: number; use: string };

function PriceItPage() {
  useToolView("price-it");
  const markStart = useToolStart("price-it");
  const { reference: returnedRef } = Route.useSearch();

  const [inp, setInp] = useState<PriceItInputs>(DEFAULT_INPUTS);
  const [hydrated, setHydrated] = useState(false);
  const [list, setList] = useState<ListItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setInp({ ...DEFAULT_INPUTS, ...load<Partial<PriceItInputs>>(STORE_INPUTS, {}) });
    setList(load<ListItem[]>(STORE_LIST, []));
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) save(STORE_INPUTS, inp);
  }, [inp, hydrated]);

  const set = (patch: Partial<PriceItInputs>) => {
    markStart();
    setInp((p) => ({ ...p, ...patch }));
  };
  const o = useMemo(() => computePriceIt(inp), [inp]);
  const money = (x: number) => formatMoney(inp.cur || "", x);
  const trade = TRADES[inp.trade] ?? TRADES.other;
  const ready = o.total > 0;

  const scrollToId = (id: string) => {
    setDrawerOpen(false);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  // Body scroll lock while the mobile drawer is open.
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  return (
    <div
      className="relative min-h-screen overflow-x-clip"
      style={{
        background:
          "radial-gradient(1200px 700px at 12% -8%, rgba(139,92,246,0.20), transparent 55%)," +
          "radial-gradient(1000px 650px at 100% 0%, rgba(236,72,153,0.18), transparent 55%)," +
          "radial-gradient(1100px 800px at 60% 108%, rgba(59,130,246,0.16), transparent 55%)," +
          "linear-gradient(180deg, #F7F5FF 0%, #FBF7FE 45%, #F5F7FF 100%)",
      }}
    >
      <SiteHeader />
      <DotGrid />
      <div className="relative">
        <div className="px-5 pt-3 sm:px-6">
          <BackNav to="/tools" label="All tools" />
        </div>

        <header className="mx-auto max-w-6xl px-5 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Eyebrow>Freelancer · Free Tool</Eyebrow>
            <Pill className="whitespace-nowrap">Photo · Video · Edit · Film</Pill>
          </div>
          <h1 className="mt-6 font-display text-[32px] font-extrabold leading-[1.06] tracking-[-0.02em] text-[#1A1523] sm:text-[52px]">
            Stop guessing. <span className="text-[#8B5CF6]">Price it.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.6] text-neutral-600 sm:text-[17px]">
            For photographers, videographers, editors and filmmakers. Fill in the left. Your price
            builds itself as you go — off your hours, your costs, your skill and where the work goes.
          </p>
          <div className="mt-5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-[#8B5CF6]/20 bg-white/60 px-4 py-2.5 text-[13.5px] text-[#1A1523] backdrop-blur">
            <span className="font-bold">Price =</span>
            <span>((Time × Rate) + Costs) × Skill × Client use</span>
          </div>
          <div className="mt-6 h-[3px] w-16 rounded-full bg-[#8B5CF6]" />
        </header>

        <div className="mx-auto grid max-w-6xl gap-5 px-5 pb-28 sm:px-6 lg:grid-cols-[minmax(0,1fr)_368px] lg:items-start lg:gap-6 lg:pb-20">
          <div className="min-w-0 space-y-4">
            {/* 1 · Trade */}
            <Section step="1" title="What do you do?" hint="Pick your work and the job. We fill in starting hours — examples only. Change them to your real hours.">
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {Object.entries(TRADES).map(([k, t]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => set(jobPreset(k, 0))}
                      aria-pressed={inp.trade === k}
                      className={`min-h-[48px] rounded-xl border px-3 text-[14px] font-bold transition ${
                        inp.trade === k
                          ? "border-[#1A1523] bg-[#1A1523] text-[#C4B5FD]"
                          : "border-white/60 bg-white/70 text-[#1A1523] hover:border-[#8B5CF6]/50"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="The job">
                    <Select value={inp.job} onChange={(e) => set(jobPreset(inp.trade, +e.target.value))}>
                      {trade.jobs.map((j, idx) => (
                        <option key={j[0]} value={idx}>
                          {j[0]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Name it for the client" hint="Shows on the quote and price list.">
                    <Input value={inp.jobName} onChange={(e) => set({ jobName: e.target.value })} placeholder="e.g. Graduation shoot" />
                  </Field>
                </div>
                <Tip>{trade.tip}</Tip>
              </div>
            </Section>

            {/* 2 · Rate */}
            <Section step="2" title="Your hourly rate" hint="What one hour must cost so the month pays you. Not every hour is sellable — travel, admin and posting eat your week.">
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Currency symbol">
                    <Input value={inp.cur} maxLength={4} onChange={(e) => set({ cur: e.target.value })} />
                  </Field>
                  <Field label="How do you want to set it?">
                    <Select value={inp.mode} onChange={(e) => set({ mode: e.target.value as PriceItInputs["mode"] })}>
                      <option value="calc">Work it out for me</option>
                      <option value="direct">I know my hourly rate</option>
                    </Select>
                  </Field>
                </div>

                {inp.mode === "direct" ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    <Num inp={inp} set={set} k="rate" label="My hourly rate" placeholder="e.g. 300" />
                    <Num inp={inp} set={set} k="needD" label="What I need to earn per month" hint="Optional — powers the reality check." placeholder="e.g. 9000" />
                  </div>
                ) : (
                  <>
                    <SubHead>What the month must pay</SubHead>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Num inp={inp} set={set} k="need" label="Take-home I need per month" hint="Rent, food, family." placeholder="e.g. 6000" />
                      <Num inp={inp} set={set} k="biz" label="Business costs per month" hint="Apps, phone contract, data, cloud storage." placeholder="e.g. 500" />
                      <Num inp={inp} set={set} k="gear" label="What my gear costs to replace" hint="Camera, lenses, laptop, drone." placeholder="e.g. 18000" />
                      <Num inp={inp} set={set} k="gearMonths" label="How many months it lasts" placeholder="e.g. 36" />
                      <Num inp={inp} set={set} k="reserve" label="Set aside for tax (% of profit)" hint="Ask a registered tax practitioner for your number." placeholder="e.g. 20" />
                    </div>
                    <SubHead>Hours I can actually sell</SubHead>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="How do you want to set it?">
                        <Select value={inp.hmode} onChange={(e) => set({ hmode: e.target.value as PriceItInputs["hmode"] })}>
                          <option value="direct">I know my sellable hours</option>
                          <option value="help">Help me work it out</option>
                        </Select>
                      </Field>
                      {inp.hmode === "direct" && <Num inp={inp} set={set} k="hours" label="Hours I can sell per month" placeholder="e.g. 30" />}
                    </div>
                    {inp.hmode === "help" && (
                      <div className="grid gap-4 md:grid-cols-3">
                        <Num inp={inp} set={set} k="days" label="Days I work per week" placeholder="e.g. 3" />
                        <Num inp={inp} set={set} k="hpd" label="Hours per working day" placeholder="e.g. 5" />
                        <Num inp={inp} set={set} k="paidPct" label="% that is paid work" placeholder="e.g. 50" />
                      </div>
                    )}
                    <Tip>Your gear will break or get old. Divide what it costs by the months it lasts and charge that every month — so the next camera is already paid for.</Tip>
                  </>
                )}
                <Calc>
                  {inp.mode === "direct" ? (
                    o.rate ? (
                      <CRow l="Your rate" r={`${money(o.rate)} an hour`} sum />
                    ) : (
                      <p>Type your hourly rate.</p>
                    )
                  ) : !o.rate ? (
                    <p>Fill in your take-home and the hours you can sell to see your rate.</p>
                  ) : (
                    <>
                      <CRow l="Take-home I need" r={money(+inp.need)} />
                      {+inp.reserve > 0 && <CRow l={`+ tax reserve (${inp.reserve}%)`} r={money(o.profitNeed - +inp.need)} />}
                      {+inp.biz > 0 && <CRow l="+ business costs" r={money(+inp.biz)} />}
                      {o.gearMonthly > 0 && <CRow l={`+ gear fund (${money(+inp.gear)} ÷ ${inp.gearMonths} months)`} r={money(o.gearMonthly)} />}
                      <CRow l="= The month must pay" r={money(o.target)} sum />
                      <CRow l="÷ Hours I can sell" r={`${o.sellH} h`} />
                      <CRow l="= Your rate" r={`${money(o.rate)} an hour`} sum />
                    </>
                  )}
                  {o.rate > 0 && <p className="mt-2 text-[12.5px] text-neutral-500">A full 8-hour day is {money(o.rate * 8)}. Rounded up to the next whole number.</p>}
                </Calc>
              </div>
            </Section>

            {/* 3 · Time */}
            <Section step="3" title="Time for this job" hint="Count every hour, not only the shoot. The hours nobody sees are the ones you forget to charge.">
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <Num inp={inp} set={set} k="hPlan" label="Planning, calls and admin" step="0.5" />
                  <Num inp={inp} set={set} k="hTravel" label="Travel there and back" step="0.5" />
                  <Num inp={inp} set={set} k="hShoot" label="Shoot, event or screening" step="0.5" />
                  <Num inp={inp} set={set} k="hRev" label="Revisions" hint="Changes the client asks for." step="0.5" />
                  <Num inp={inp} set={set} k="items" label="Items to edit" hint="Photos, reels, videos · 1 for the whole job." step="1" />
                  <Num inp={inp} set={set} k="perItem" label="Editing hours per item" step="0.25" />
                </div>
                <Calc>
                  <CRow l="Planning + travel + shoot + revisions" r={hoursLabel(o.hrs - o.editH)} />
                  <CRow l={`Editing: ${+inp.items || 0} × ${+inp.perItem || 0} h`} r={hoursLabel(o.editH)} />
                  <CRow l="Total time" r={hoursLabel(o.hrs)} sum />
                </Calc>
              </div>
            </Section>

            {/* 4 · Costs */}
            <Section step="4" title="Costs for this job" hint="If you don't charge it, you pay it.">
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Num inp={inp} set={set} k="km" label="Kilometres there and back" />
                  <Num inp={inp} set={set} k="perKm" label="Cost per kilometre" hint="Fuel and wear on the car." step="0.1" />
                  <Num inp={inp} set={set} k="cTaxi" label="Taxi or bus fares, tolls, parking" />
                  <Num inp={inp} set={set} k="cData" label="Data and airtime" />
                  <Num inp={inp} set={set} k="cFood" label="Food and accommodation" />
                  <Num inp={inp} set={set} k="cHire" label="Gear hire" hint="Lights, lens, drone, sound." />
                  <Num inp={inp} set={set} k="aHours" label="Assistant or second shooter: hours" step="0.5" />
                  <Num inp={inp} set={set} k="aRate" label="Assistant: their rate per hour" />
                  <Num inp={inp} set={set} k="cPrints" label="Prints, albums, frames, USBs" />
                  <Num inp={inp} set={set} k="cOther" label="Other" hint="Music licence, venue, props, permits." />
                </div>
                <Calc>
                  {o.travelCost > 0 && <CRow l={`Kilometres: ${inp.km} × ${inp.cur}${inp.perKm}`} r={money(o.travelCost)} />}
                  {o.assist > 0 && <CRow l={`Assistant: ${inp.aHours} h × ${money(+inp.aRate)}`} r={money(o.assist)} />}
                  <CRow l="Total costs" r={money(o.costs)} sum />
                </Calc>
              </div>
            </Section>

            {/* 5 · Multipliers */}
            <Section step="5" title="Skill, client use and timing" hint="Example multipliers that show the method. Your levels are yours to set.">
              <div className="space-y-5 p-5 sm:p-6">
                <ChoiceGroup label="Skill · where you are" options={SKILLS} value={inp.skill} onPick={(v) => set({ skill: v })} />
                {inp.skill === "custom" && <Num inp={inp} set={set} k="skillC" label="My skill multiplier" step="0.05" />}
                <ChoiceGroup label="Client use · where the work goes" options={USES} value={inp.use} onPick={(v) => set({ use: v })} />
                {inp.use === "custom" && <Num inp={inp} set={set} k="useC" label="My client-use multiplier" step="0.05" />}
                <Field label="Timing · how fast they need it">
                  <Select value={inp.rush} onChange={(e) => set({ rush: e.target.value })}>
                    {RUSH.map((r) => (
                      <option key={r.v} value={r.v}>
                        {r.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Tip>Client use is the licence. The more the work is used, the more it costs. A rush job pushes your other clients back, so it costs more too.</Tip>
              </div>
            </Section>

            {/* 6 · Payment */}
            <Section step="6" title="How they pay" hint="Card fees and VAT come out of the price. Added on top, so what you keep stays the same.">
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Num inp={inp} set={set} k="discount" label="Discount (%)" hint="Leave empty if none." />
                  <Num inp={inp} set={set} k="fee" label="Card or payment-link fee (%)" hint="Empty for EFT or cash." step="0.1" />
                  <Num inp={inp} set={set} k="vat" label="VAT (%)" hint="Only if you are VAT registered. In South Africa it is 15%." step="0.5" />
                  <Field label="Round the price up to the nearest">
                    <Select value={inp.round} onChange={(e) => set({ round: e.target.value })}>
                      <option value="1">Don't round</option>
                      <option value="10">10</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </Select>
                  </Field>
                  <Field label="Payment plan" className="sm:col-span-2">
                    <Select value={inp.plan} onChange={(e) => set({ plan: e.target.value as PriceItInputs["plan"] })}>
                      <option value="5050">50% deposit · balance before final files</option>
                      <option value="full">100% upfront</option>
                      <option value="phases">In phases · plan, shoot, edit</option>
                    </Select>
                  </Field>
                </div>
                {ready && (
                  <div className={`rounded-xl p-4 text-[14px] leading-relaxed ${o.below ? "bg-red-50 text-red-900 ring-1 ring-red-200" : "bg-[#8B5CF6]/8 text-[#1A1523] ring-1 ring-[#8B5CF6]/20"}`}>
                    {o.below ? (
                      <>
                        <b>Below your lowest safe price.</b> After the discount you keep {money(o.keep)}, but your time and costs are {money(o.floor)}. You are paying to work. Make the discount smaller, or give extra instead of a lower price.
                      </>
                    ) : (
                      <>
                        <b>Lowest safe price: {money(o.floor)}.</b> That's your time and costs before skill and client use. Below it, you are paying to work.
                      </>
                    )}
                  </div>
                )}
              </div>
            </Section>

            {trade.screening && (
              <Section step="★" title="One screening. Three paydays." hint="Screening value = screening fee + sponsor fee + follow-up service. Your price is payday one.">
                <div className="space-y-4 p-5 sm:p-6">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Num inp={inp} set={set} k="sponsor" label="Sponsor or host fee" hint="A shop, clinic or NGO for a banner and a shout-out." />
                    <Num inp={inp} set={set} k="fuCount" label="Portraits sold on the night" step="1" />
                    <Num inp={inp} set={set} k="fuPrice" label="Price each" />
                  </div>
                  <Calc>
                    <CRow l="Payday 1 · screening fee" r={money(o.total)} />
                    <CRow l="Payday 2 · sponsor or host" r={money(+inp.sponsor || 0)} />
                    <CRow l={`Payday 3 · ${+inp.fuCount || 0} × ${money(+inp.fuPrice || 0)}`} r={money(o.followUp)} />
                    <CRow l="= Screening value" r={money(o.screenValue)} sum />
                  </Calc>
                  <Tip>Use a broadcast list, not a group. Under 18? A parent says yes first.</Tip>
                </div>
              </Section>
            )}

            {/* 7 · Reality */}
            <Section step="7" title="Will this price pay you?" hint="One good price is not a business. This is how many jobs like this you need every month.">
              <div className="p-5 sm:p-6">
                <Calc>
                  {!ready ? (
                    <p>Work out a price first.</p>
                  ) : !o.target ? (
                    <p>Add what you need per month in step 2 to see this.</p>
                  ) : o.profitJob <= 0 ? (
                    <p>
                      <b>This job makes no profit.</b> The costs are bigger than what you keep.
                    </p>
                  ) : (
                    <>
                      <CRow l="The month must pay" r={money(o.target)} />
                      <CRow l="Profit from one job (what you keep − job costs)" r={money(o.profitJob)} />
                      <CRow l="Jobs like this you need per month" r={String(o.jobs)} sum />
                      <CRow l={`Hours that takes (${o.jobs} × ${hoursLabel(o.hrs)})`} r={hoursLabel(o.hoursForJobs)} />
                      {o.sellH > 0 && (
                        <p className={`mt-3 text-[14px] font-semibold ${o.hoursForJobs > o.sellH ? "text-red-700" : "text-emerald-700"}`}>
                          {o.hoursForJobs > o.sellH
                            ? `That's more than the ${o.sellH} hours you can sell. Raise the price. Don't add hours.`
                            : `✓ That fits inside the ${o.sellH} hours you can sell.`}
                        </p>
                      )}
                    </>
                  )}
                </Calc>
              </div>
            </Section>

            {/* 8 · Split */}
            <Section step="8" title="Split it the day it lands" hint="Reserve · Kit · You. Move it the same day — money left in one account gets spent.">
              <div className="space-y-4 p-5 sm:p-6">
                <Num inp={inp} set={set} k="kitPct" label="Kit fund (% of what's left)" hint={`Tax reserve comes from step 2${+inp.reserve ? ` (${inp.reserve}%)` : ""}.`} placeholder="e.g. 15" />
                <Calc>
                  {!ready ? (
                    <p>Work out a price first.</p>
                  ) : (
                    <>
                      {o.vatAmt > 0 && <CRow l="VAT · its own account, for SARS" r={money(o.vatAmt)} />}
                      {o.feeAmt > 0 && <CRow l="Card fee · taken before it reaches you" r={money(o.feeAmt)} />}
                      <CRow l="Job costs · pay these first" r={money(o.costs)} />
                      <CRow l="Profit from this job" r={money(Math.max(o.profitJob, 0))} sum />
                      <CRow l={`Reserve for tax (${+inp.reserve || 0}%)`} r={money(o.splitReserve)} />
                      <CRow l={`Kit fund (${+inp.kitPct || 0}% of what's left)`} r={money(o.splitKit)} />
                      <CRow l="You" r={money(o.splitYou)} sum />
                    </>
                  )}
                </Calc>
              </div>
            </Section>

            {/* 9 · Quote */}
            <QuoteSection inp={inp} set={set} o={o} />

            {/* 10 · Price list */}
            <PriceListSection
              list={list}
              money={money}
              onAdd={() => {
                if (!ready) return toast.error("Work out a price first.");
                const next = [
                  ...list,
                  {
                    job: inp.jobName.trim() || trade.jobs[+inp.job]?.[0] || "Job",
                    price: o.total,
                    use: USES.find((u) => u.v === inp.use)?.label ?? "Custom",
                  },
                ];
                setList(next);
                save(STORE_LIST, next);
                toast.success("Added to your price list.");
              }}
              onRemove={(idx) => {
                const next = list.filter((_, n) => n !== idx);
                setList(next);
                save(STORE_LIST, next);
              }}
              onClear={() => {
                setList([]);
                save(STORE_LIST, []);
              }}
            />

            {/* Paid PDF */}
            <GetPdfPanel inp={inp} ready={ready} returnedRef={returnedRef} money={money} total={o.total} />

            <Checklist />
            <ThinkAbout />
            <p className="px-1 text-center text-[12.5px] leading-relaxed text-neutral-500">
              Example numbers only show the method. Use your own hours, costs and rate. Ask a registered tax practitioner in your country about setting money aside for tax.
              <br />
              <b className="text-[#1A1523]">Famous is not paid. Priced, paid upfront and owned is.</b>
            </p>
          </div>

          <aside className="hidden self-stretch lg:block">
            <div className="no-scrollbar sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto">
              <SummaryCard inp={inp} o={o} money={money} onPdf={() => scrollToId("get-pdf")} onQuote={() => scrollToId("quote")} />
            </div>
          </aside>
        </div>
      </div>

      <SiteFooter />

      <div className="h-20 lg:hidden" aria-hidden />
      <MobileSummaryBar total={ready ? money(o.total) : null} onExpand={() => setDrawerOpen(true)} onPdf={() => scrollToId("get-pdf")} />
      {drawerOpen && (
        <MobileDrawer onClose={() => setDrawerOpen(false)}>
          <SummaryCard inp={inp} o={o} money={money} onPdf={() => scrollToId("get-pdf")} onQuote={() => scrollToId("quote")} />
        </MobileDrawer>
      )}
    </div>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────

function Section({ step, title, hint, children, id }: { step: string; title: string; hint: string; children: React.ReactNode; id?: string }) {
  return (
    <Panel id={id} className="scroll-mt-24">
      <div className="flex items-start gap-3.5 px-5 py-4 sm:px-6">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1A1523] font-display text-[13px] font-extrabold text-[#8B5CF6]">
          {step}
        </span>
        <div>
          <h2 className="font-display text-[15px] font-bold tracking-tight text-[#1A1523] sm:text-base">{title}</h2>
          <p className="mt-1 text-[13px] leading-snug text-neutral-500">{hint}</p>
        </div>
      </div>
      <div className="border-t border-neutral-200/80">{children}</div>
    </Panel>
  );
}

function Num({
  inp,
  set,
  k,
  label,
  hint,
  placeholder,
  step,
}: {
  inp: PriceItInputs;
  set: (p: Partial<PriceItInputs>) => void;
  k: keyof PriceItInputs;
  label: string;
  hint?: string;
  placeholder?: string;
  step?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <Input
        type="number"
        inputMode="decimal"
        min={0}
        step={step ?? "any"}
        value={inp[k] as string}
        placeholder={placeholder ?? "0"}
        onChange={(e) => set({ [k]: e.target.value } as Partial<PriceItInputs>)}
      />
    </Field>
  );
}

function SubHead({ children }: { children: React.ReactNode }) {
  return <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">{children}</p>;
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border-l-4 border-[#8B5CF6] bg-[#8B5CF6]/[0.06] px-4 py-3 text-[13.5px] leading-relaxed text-[#1A1523]">{children}</p>
  );
}

function Calc({ children }: { children: React.ReactNode }) {
  return <div className="space-y-1.5 rounded-xl bg-[#1A1523]/[0.04] p-4 text-[14px] text-[#1A1523] ring-1 ring-[#1A1523]/[0.06]">{children}</div>;
}

function CRow({ l, r, sum }: { l: string; r: string; sum?: boolean }) {
  return (
    <div className={`flex items-start justify-between gap-4 ${sum ? "mt-1 border-t border-[#1A1523]/10 pt-2 font-bold" : ""}`}>
      <span className="min-w-0">{l}</span>
      <span className="shrink-0 text-right [font-variant-numeric:tabular-nums]">{r}</span>
    </div>
  );
}

function ChoiceGroup({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly { v: string; label: string; sub: string; m: number }[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-[13px] font-bold text-[#1A1523]">{label}</p>
      <div className="grid gap-2 md:grid-cols-2">
        {options.map((op) => (
          <Chip key={op.v} active={value === op.v} onClick={() => onPick(op.v)} sub={op.sub}>
            {op.label} · × {op.m}
          </Chip>
        ))}
        <Chip active={value === "custom"} onClick={() => onPick("custom")} sub="Set your own multiplier">
          My own number
        </Chip>
      </div>
    </div>
  );
}

// ── Summary (desktop rail + mobile drawer) ───────────────────────────────────

function SummaryCard({
  inp,
  o,
  money,
  onPdf,
  onQuote,
}: {
  inp: PriceItInputs;
  o: PriceItResult;
  money: (x: number) => string;
  onPdf: () => void;
  onQuote: () => void;
}) {
  const ready = o.total > 0;
  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#8B5CF6]/30 bg-[#1A1523] p-6 shadow-[0_28px_70px_-30px_rgba(0,0,0,0.8)] sm:p-7">
      <DotGrid dark />
      <GoldGlow className="-right-24 -top-28" size={420} opacity={0.6} />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <Eyebrow className="!text-[#8B5CF6]">Your price</Eyebrow>
          <LiveDot />
        </div>
        {!ready ? (
          <div className="mt-5">
            <p className="font-display text-[34px] font-extrabold leading-none tracking-[-0.03em] text-white/25">{inp.cur} —</p>
            <p className="mt-4 text-[14px] leading-relaxed text-white/55">
              Add <strong className="text-white/80">what you need per month</strong> and{" "}
              <strong className="text-white/80">the hours you can sell</strong> in step 2. Your price appears here and updates as you go.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-4 font-display text-[42px] font-extrabold leading-none tracking-[-0.03em] text-[#C4B5FD] [font-variant-numeric:tabular-nums] sm:text-[52px]">
              {money(o.total)}
            </p>
            <p className="mt-2 text-[13px] text-white/50">
              {inp.jobName || "Job"} · {hoursLabel(o.hrs)} · {money(o.rate)}/h
            </p>
            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-[13.5px]">
              <SRow l="Time × rate" r={money(o.time)} />
              <SRow l="+ Costs" r={money(o.costs)} />
              <SRow l={`× Skill (${o.skill})`} r={money(o.afterSkill)} />
              <SRow l={`× Client use (${o.use})`} r={money(o.afterUse)} />
              {o.rush !== 1 && <SRow l={`× Timing (${o.rush})`} r={money(o.afterRush)} />}
              {o.discount > 0 && <SRow l="− Discount" r={`−${money(o.discount)}`} />}
              {o.feeAmt > 0 && <SRow l="+ Card fee" r={money(o.feeAmt)} />}
              {o.vatAmt > 0 && <SRow l="+ VAT" r={money(o.vatAmt)} />}
              <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                <span className="text-[13px] font-bold uppercase tracking-wider text-white/60">Total</span>
                <span className="font-display text-[18px] font-extrabold text-[#C4B5FD]">{money(o.total)}</span>
              </div>
            </div>
            <div className={`mt-5 grid gap-2 ${o.pay.length === 3 ? "grid-cols-3" : o.pay.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
              {o.pay.map(([l, a], n) => (
                <div key={l} className={`rounded-xl border p-2.5 text-center ${n === 0 ? "border-[#8B5CF6] bg-[#8B5CF6]/15" : "border-white/10 bg-white/[0.03]"}`}>
                  <p className={`text-[9px] font-bold uppercase tracking-[0.12em] ${n === 0 ? "text-[#C4B5FD]" : "text-white/40"}`}>{l.split(" · ")[0]}</p>
                  <p className="mt-1 font-display text-[13px] font-extrabold leading-tight text-white [font-variant-numeric:tabular-nums]">{money(a)}</p>
                </div>
              ))}
            </div>
            <p className={`mt-4 rounded-xl px-3 py-2.5 text-[12.5px] leading-snug ${o.below ? "bg-red-500/15 text-red-200" : "bg-white/[0.05] text-white/60"}`}>
              {o.below ? `Below your lowest safe price of ${money(o.floor)}.` : `Lowest safe price: ${money(o.floor)}`}
            </p>
          </>
        )}
        <button
          type="button"
          onClick={onPdf}
          disabled={!ready}
          className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#3B82F6] px-6 text-[15px] font-bold text-white transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Get the printable PDF · {PRICE_IT_PRICE_LABEL} →
        </button>
        <button
          type="button"
          onClick={onQuote}
          disabled={!ready}
          className="mt-2.5 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-white/20 px-6 text-[14px] font-bold text-white/85 transition hover:border-[#8B5CF6] hover:text-[#C4B5FD] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Send it on WhatsApp
        </button>
      </div>
    </div>
  );
}

function SRow({ l, r }: { l: string; r: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-white/55">{l}</span>
      <span className="font-bold text-white [font-variant-numeric:tabular-nums]">{r}</span>
    </div>
  );
}

function LiveDot() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/60">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
      </span>
      Live
    </span>
  );
}

function MobileSummaryBar({ total, onExpand, onPdf }: { total: string | null; onExpand: () => void; onPdf: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#8B5CF6]/25 bg-[#1A1523] px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_-12px_rgba(0,0,0,0.6)] lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <button type="button" onClick={onExpand} className="flex min-h-[48px] flex-1 flex-col justify-center text-left">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">{total ? "Your price · tap for breakdown" : "Live price"}</span>
          <span className="mt-0.5 font-display text-[22px] font-extrabold leading-none text-[#C4B5FD] [font-variant-numeric:tabular-nums]">{total ?? "—"}</span>
        </button>
        <button
          type="button"
          onClick={onPdf}
          disabled={!total}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#3B82F6] px-5 text-[14px] font-bold text-white transition active:scale-[0.98] disabled:opacity-40"
        >
          Get PDF →
        </button>
      </div>
    </div>
  );
}

function MobileDrawer({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
      <div className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <div
        className={`absolute inset-x-0 bottom-0 mx-auto max-h-[90vh] max-w-xl overflow-y-auto overscroll-contain rounded-t-3xl bg-[#0d0d0d] p-4 pb-[calc(2rem+env(safe-area-inset-bottom))] transition-transform duration-300 ease-out ${shown ? "translate-y-0" : "translate-y-full"}`}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-white/25" />
        {children}
      </div>
    </div>
  );
}

// ── Quote, price list ────────────────────────────────────────────────────────

function copyText(text: string) {
  const fallback = () => {
    const t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand("copy");
    } catch {
      /* nothing else to try */
    }
    t.remove();
  };
  try {
    navigator.clipboard.writeText(text).then(() => toast.success("Copied."), () => (fallback(), toast.success("Copied.")));
  } catch {
    fallback();
    toast.success("Copied.");
  }
}

function QuoteSection({ inp, set, o }: { inp: PriceItInputs; set: (p: Partial<PriceItInputs>) => void; o: PriceItResult }) {
  const generated = buildQuoteMessage(inp, o);
  const [edited, setEdited] = useState<string | null>(null);
  const msg = edited ?? generated;
  const wa = `https://wa.me/${inp.phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
  return (
    <Section id="quote" step="9" title="Your WhatsApp quote" hint="Say what they get, how many changes, when it arrives and how they can use it. Then the price. Written down, so nobody argues later.">
      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name or business" hint="Goes on the PDF.">
            <Input value={inp.yourName} onChange={(e) => (setEdited(null), set({ yourName: e.target.value }))} placeholder="e.g. Lindo Visuals" />
          </Field>
          <Field label="Client's name">
            <Input value={inp.client} onChange={(e) => (setEdited(null), set({ client: e.target.value }))} placeholder="e.g. Thandi" />
          </Field>
          <Field label="Client's WhatsApp number" hint="Optional. Country code, no plus: 27821234567.">
            <Input inputMode="tel" value={inp.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="27821234567" />
          </Field>
          <Field label="Date of the job" hint="Optional.">
            <Input value={inp.date} onChange={(e) => (setEdited(null), set({ date: e.target.value }))} placeholder="e.g. Saturday 6 December" />
          </Field>
          <Field label="What they get">
            <Input value={inp.deliver} onChange={(e) => (setEdited(null), set({ deliver: e.target.value }))} placeholder="e.g. 40 edited photos" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Rounds of changes">
              <Input type="number" min={0} inputMode="numeric" value={inp.revN} onChange={(e) => (setEdited(null), set({ revN: e.target.value }))} />
            </Field>
            <Field label="Delivered in (days)">
              <Input type="number" min={0} inputMode="numeric" value={inp.days2} onChange={(e) => (setEdited(null), set({ days2: e.target.value }))} />
            </Field>
          </div>
        </div>
        <Field label="Message" hint="You can edit it.">
          <textarea
            value={msg}
            onChange={(e) => setEdited(e.target.value)}
            rows={9}
            className="w-full rounded-xl border border-[#8B5CF6]/20 bg-white/80 px-4 py-3 text-[15px] leading-relaxed text-[#1A1523] outline-none focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/15"
          />
        </Field>
        <div className="grid gap-2 sm:grid-cols-3">
          <GoldButton type="button" onClick={() => copyText(msg)} className="!min-h-[48px]">
            <Copy className="size-4" /> Copy message
          </GoldButton>
          <a
            href={wa}
            target="_blank"
            rel="noopener"
            onClick={() => trackToolEvent("price-it", "complete")}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#1A1523] px-5 text-[15px] font-bold text-white"
          >
            <MessageCircle className="size-4" /> Open in WhatsApp
          </a>
          <button type="button" onClick={() => setEdited(null)} className="min-h-[48px] rounded-xl border border-neutral-300 bg-white/70 px-5 text-[14px] font-bold text-[#1A1523]">
            Reset message
          </button>
        </div>
        <Tip>Save it as a WhatsApp Business quick reply. Previews go out with your watermark. Final files only after the balance is paid.</Tip>
      </div>
    </Section>
  );
}

function PriceListSection({
  list,
  money,
  onAdd,
  onRemove,
  onClear,
}: {
  list: ListItem[];
  money: (x: number) => string;
  onAdd: () => void;
  onRemove: (n: number) => void;
  onClear: () => void;
}) {
  const text = list.length
    ? `MY PRICE LIST\n\n${list.map((x) => `• ${x.job}: ${money(x.price)}`).join("\n")}\n\n50% deposit locks your date. Balance before final files.\nWhatsApp me to book.`
    : "";
  return (
    <Section step="10" title="Build your price list" hint="Price each job you do. Then copy the list and pin it on your WhatsApp Status or Facebook Page.">
      <div className="space-y-4 p-5 sm:p-6">
        <GoldButton type="button" onClick={onAdd} className="!min-h-[48px] sm:w-auto">
          Add this job to my price list
        </GoldButton>
        {list.length > 0 && (
          <div className="divide-y divide-neutral-200/80 rounded-xl bg-white/60 ring-1 ring-neutral-200/80">
            {list.map((x, n) => (
              <div key={`${x.job}-${n}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[14px]">
                <span>
                  <b>{x.job}</b> <span className="text-neutral-500">· {x.use}</span>
                </span>
                <span className="flex items-center gap-3">
                  <b className="[font-variant-numeric:tabular-nums]">{money(x.price)}</b>
                  <button type="button" onClick={() => onRemove(n)} className="rounded-lg border border-neutral-300 px-2.5 py-1 text-[12px] font-bold">
                    Remove
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
        {list.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => copyText(text)} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#1A1523] px-5 text-[15px] font-bold text-white">
              <Copy className="size-4" /> Copy price list
            </button>
            <button type="button" onClick={onClear} className="min-h-[48px] rounded-xl border border-neutral-300 bg-white/70 px-5 text-[14px] font-bold text-[#1A1523]">
              Clear list
            </button>
          </div>
        )}
      </div>
    </Section>
  );
}

// ── The R50 printable PDF ────────────────────────────────────────────────────

function GetPdfPanel({
  inp,
  ready,
  returnedRef,
  money,
  total,
}: {
  inp: PriceItInputs;
  ready: boolean;
  returnedRef?: string;
  money: (x: number) => string;
  total: number;
}) {
  const [ref, setRef] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [tsToken, setTsToken] = useState<string | null>(null);
  const tsRef = useRef<TurnstileGateHandle>(null);
  const initCheckout = useServerFn(initializeCheckout);
  const verify = useServerFn(verifyCheckout);
  const pdfFn = useServerFn(getPriceItPdf);

  // A reference from Paystack's redirect wins; otherwise one saved from an
  // earlier purchase on this browser. The server re-checks it every time.
  useEffect(() => {
    const r = returnedRef || load<string | null>(STORE_REF, null);
    if (r) setRef(r);
    if (returnedRef) setTimeout(() => document.getElementById("get-pdf")?.scrollIntoView({ behavior: "smooth" }), 400);
  }, [returnedRef]);

  const attempts = useRef(0);
  const q = useQuery({
    queryKey: ["price-it-verify", ref],
    enabled: !!ref,
    queryFn: () => verify({ data: { reference: ref! } }),
    refetchInterval: (query) => {
      attempts.current += 1;
      const s = query.state.data?.status;
      if (s === "paid" || s === "failed" || s === "cancelled" || s === "unknown") return false;
      return attempts.current > 15 ? false : 2000;
    },
  });
  const paid = q.data?.status === "paid" && q.data?.purchasedSlug === PRICE_IT_PRODUCT_SLUG;
  useEffect(() => {
    if (paid && ref) save(STORE_REF, ref);
  }, [paid, ref]);

  const checkout = useMutation({
    mutationFn: initCheckout,
    onSuccess: (res: { authorizationUrl: string }) => {
      window.location.href = res.authorizationUrl;
    },
    onError: (e: Error) =>
      toast.error(/not found|not available/i.test(e.message) ? "The PDF isn't on sale yet. Please try again later." : e.message || "Could not start checkout"),
    onSettled: () => tsRef.current?.reset(),
  });

  const download = useMutation({
    mutationFn: () => pdfFn({ data: { reference: ref!, inputs: inp as unknown as Record<string, string> } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.reason === "not-paid" ? "Your payment hasn't come through yet. Give it a minute." : res.reason === "no-price" ? "Work out a price first." : "We couldn't find that payment.");
        return;
      }
      const bin = atob(res.base64);
      const bytes = new Uint8Array(bin.length);
      for (let n = 0; n < bin.length; n++) bytes[n] = bin.charCodeAt(n);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `quote-${(inp.jobName || "job").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      trackToolEvent("price-it", "complete");
    },
    onError: (e: Error) => toast.error(e.message || "Could not build the PDF"),
  });

  const pending = !!ref && !paid && (q.isLoading || q.data?.status === "pending");

  return (
    <Panel raised id="get-pdf" className="scroll-mt-24 overflow-hidden">
      <div className="relative bg-[#1A1523] px-5 py-6 text-white sm:px-7">
        <DotGrid dark />
        <GoldGlow className="-right-24 -top-32" size={360} opacity={0.5} />
        <div className="relative flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899]">
            <FileText className="size-5" />
          </span>
          <div>
            <Eyebrow className="!text-[#C4B5FD]">Printable PDF · {PRICE_IT_PRICE_LABEL}</Eyebrow>
            <h2 className="mt-2 font-display text-[22px] font-extrabold leading-tight text-white sm:text-[26px]">A quote that looks like a business sent it.</h2>
          </div>
        </div>
      </div>
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-2">
        <div className="space-y-2.5 text-[14px] text-[#1A1523]">
          {[
            "Page 1 · the client quote: your name, the job, the price, what they get, how they pay, your terms",
            "Page 2 · for you only: how the price was built, how many jobs pay the month, and the split",
            "A4, ready to print, email or send on WhatsApp",
            "Change the numbers and print again — as often as you like",
          ].map((t) => (
            <p key={t} className="flex gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-[#8B5CF6]" />
              <span>{t}</span>
            </p>
          ))}
        </div>

        <div className="space-y-3">
          {paid ? (
            <>
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-[14px] text-emerald-900 ring-1 ring-emerald-200">
                <b>Paid — thank you.</b> Your PDF uses the numbers on this page right now{ready ? ` (${money(total)})` : ""}. Change anything and download again.
              </p>
              <GoldButton type="button" disabled={!ready || download.isPending} onClick={() => download.mutate()}>
                <Download className="size-4" /> {download.isPending ? "Building your PDF…" : "Download my PDF"}
              </GoldButton>
              {!ready && <p className="text-[13px] text-neutral-500">Work out a price first.</p>}
            </>
          ) : pending ? (
            <p className="rounded-xl bg-[#8B5CF6]/10 px-4 py-3 text-[14px] text-[#1A1523]">Checking your payment… this takes a few seconds.</p>
          ) : (
            <>
              {ref && q.data && !paid && (
                <p className="rounded-xl bg-amber-50 px-4 py-3 text-[13.5px] text-amber-900 ring-1 ring-amber-200">
                  We couldn't confirm a paid order for this page yet. If you paid, refresh in a minute — or email info@nochill.co.za with your receipt.
                </p>
              )}
              <Field label="Your email" hint="Your receipt goes here.">
                <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </Field>
              <Field label="Your name">
                <Input autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" />
              </Field>
              <TurnstileGate ref={tsRef} onToken={setTsToken} unavailablePolicy="allow" />
              <GoldButton
                type="button"
                disabled={!ready || checkout.isPending}
                onClick={() => {
                  if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Enter your email to continue.");
                  checkout.mutate({
                    data: {
                      productSlug: PRICE_IT_PRODUCT_SLUG,
                      email,
                      fullName: fullName.trim() || undefined,
                      turnstileToken: tsToken ?? undefined,
                      returnPath: "/price-it",
                      ...getUtm(),
                    },
                  });
                }}
              >
                <Lock className="size-4" /> {checkout.isPending ? "Opening secure checkout…" : `Pay ${PRICE_IT_PRICE_LABEL} and get the PDF`}
              </GoldButton>
              <p className="text-center text-[12px] text-neutral-500">
                {ready ? "Secure payment by Paystack. Your numbers stay on this page while you pay." : "Work out a price first."}
              </p>
            </>
          )}
        </div>
      </div>
    </Panel>
  );
}

// ── Checklist + notes ────────────────────────────────────────────────────────

const CHECKS = [
  "I counted every hour: planning, travel, shoot, editing and revisions.",
  "I named how many photos or videos they get, and how many rounds of changes.",
  "I named where the work will be used. Using it in adverts later costs extra.",
  "I asked for the deposit. No deposit, no date.",
  "Previews are watermarked. Final files go after the balance.",
  "I backed the files up in two places before I cleared the card.",
  "Anyone under 18 in the shoot: a parent said yes first.",
  "I didn't price by feelings, desperation, follower count, what someone else charges, or guessing.",
];

function Checklist() {
  const [done, setDone] = useState<boolean[]>(() => CHECKS.map(() => false));
  return (
    <Panel className="p-5 sm:p-6">
      <h2 className="font-display text-[16px] font-bold text-[#1A1523]">Before you send the price</h2>
      <p className="mt-1 text-[13px] text-neutral-500">Where freelancers lose money after the price was right.</p>
      <div className="mt-4 grid gap-2 md:grid-cols-2">
        {CHECKS.map((c, n) => (
          <Chip key={c} active={done[n]} onClick={() => setDone((d) => d.map((x, m) => (m === n ? !x : x)))}>
            <span className="font-normal">{c}</span>
          </Chip>
        ))}
      </div>
    </Panel>
  );
}

const NOTES: [string, string][] = [
  [
    "\"Should I charge less to build my name?\"",
    "If you discount, show it. Put the full price on the quote, then the discount, then what they pay. The client learns what your work is worth, and next time the full price is no shock. Never go below your lowest safe price — below it, you pay to work.",
  ],
  [
    "Cancellations and late payers",
    "Say in the quote that the deposit is not refundable if they cancel inside 7 days — you turned other work away for that date. Moving the date once is fine if the new date is open. Late balance? Don't send the final files. That's why the previews are watermarked.",
  ],
  ["Packages instead of one price", "Give three options: small, standard and full. Price each one here. Most people pick the middle one, so make the middle one the job you most want to do."],
  ["Phase pricing for bigger jobs", "A short film, music video or wedding film is never one flat number. Price it in phases — plan, shoot, edit — each paid before it starts. If the client stops halfway, you've already been paid for what you did."],
  ["When to raise your price", "Don't grow because you went viral. Grow when your calendar is full. If step 7 says you need more hours than you can sell, raise the price. Don't add hours."],
  ["Selling the same work again", "Make it once. Sell it again and again: prints of your area, presets, or a phone-photography class for beginners."],
];

function ThinkAbout() {
  return (
    <Panel className="p-5 sm:p-6">
      <h2 className="font-display text-[16px] font-bold text-[#1A1523]">Other things to think about</h2>
      <div className="mt-3 divide-y divide-neutral-200/80">
        {NOTES.map(([q, a]) => (
          <details key={q} className="group py-3">
            <summary className="flex min-h-[40px] cursor-pointer list-none items-center justify-between gap-3 text-[14.5px] font-bold text-[#1A1523]">
              {q}
              <span className="text-[#8B5CF6] transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-[14px] leading-relaxed text-neutral-600">{a}</p>
          </details>
        ))}
      </div>
    </Panel>
  );
}
