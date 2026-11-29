// Price It — the freelancer pricing engine behind /price-it and its paid PDF.
//
// Built on the "Building Influence with Purpose" masterclass formula:
//   Price = ((Time × Rate) + Costs) × Skill × Client use
//   Rate  = what you need per month ÷ hours you can actually sell per month
//
// Shared by the page (live numbers) and the server (the R50 PDF recomputes from
// the raw inputs, so a tampered client total can never reach a printed quote).
// Every step is rounded to a whole unit before the next one uses it, so the
// breakdown a user reads adds up exactly — verified against every worked
// example on the masterclass slides (R2,875 / R3,450 / R1,500 / R2,700 / R4,000).

export const PRICE_IT_PRODUCT_SLUG = "price-it-pdf";
export const PRICE_IT_PRICE_LABEL = "R50";

// [job, plan, travel, shoot, revisions, items, hours per item] — starting hours
// only; the user is told to replace them with their own.
type JobRow = [string, number, number, number, number, number, number];

export interface Trade {
  label: string;
  tip: string;
  phases?: boolean;
  screening?: boolean;
  jobs: JobRow[];
}

const OWN: JobRow = ["My own job", 0, 0, 0, 0, 1, 0];

export const TRADES: Record<string, Trade> = {
  photo: {
    label: "Photographer",
    tip: "Edit hours are often bigger than shoot hours. Count them.",
    jobs: [
      ["Graduation shoot", 1, 1, 2, 0.5, 1, 2],
      ["Lobola or traditional ceremony", 1, 1, 4, 0.5, 1, 2],
      ["Wedding", 4, 2, 10, 2, 1, 16],
      ["Portrait session", 1, 1, 1.5, 0.5, 1, 2],
      ["Birthday, baby shower or party", 1, 1, 3, 0.5, 1, 3],
      ["Matric farewell", 1, 1, 3, 0.5, 1, 3],
      ["Corporate headshots", 1, 1, 2, 0.5, 10, 0.25],
      ["Product photos", 1, 0, 2, 0.5, 10, 0.25],
      ["Event or conference", 1, 1, 6, 0.5, 1, 4],
      ["Church service", 1, 1, 4, 0.5, 1, 3],
      OWN,
    ],
  },
  video: {
    label: "Videographer",
    tip: "Video is mostly editing. 3 hours of shooting can be 8 hours of editing.",
    jobs: [
      ["Event video", 1, 1, 3, 1, 1, 8],
      ["Wedding film", 6, 2, 10, 3, 1, 30],
      ["Music video", 6, 1, 8, 2, 1, 16],
      ["Business promo video", 3, 1, 4, 2, 1, 8],
      ["Monthly reels for a business", 2, 1, 4, 2, 8, 2],
      ["Interview or podcast recording", 1, 1, 2, 1, 1, 4],
      ["Funeral or memorial video", 1, 1, 4, 0.5, 1, 4],
      ["Livestream", 3, 1, 4, 0, 1, 1],
      OWN,
    ],
  },
  editor: {
    label: "Editor",
    tip: "No shoot, so price per item. Reels × hours each.",
    jobs: [
      ["Reels or shorts", 0.5, 0, 0, 0.5, 4, 2],
      ["YouTube video edit", 0.5, 0, 0, 1, 1, 8],
      ["Podcast edit", 0.5, 0, 0, 0.5, 1, 3],
      ["Wedding film edit", 1, 0, 0, 3, 1, 30],
      ["Photo retouching", 0.5, 0, 0, 0.5, 20, 0.25],
      ["Colour grade", 0.5, 0, 0, 1, 1, 4],
      ["Subtitles and captions", 0.5, 0, 0, 0.5, 1, 2],
      OWN,
    ],
  },
  film: {
    label: "Filmmaker",
    tip: "Never one flat number. Price in phases: plan, shoot, edit. Each phase is paid before it starts.",
    phases: true,
    jobs: [
      ["Short film", 10, 2, 16, 4, 1, 40],
      ["Documentary", 16, 6, 24, 6, 1, 60],
      ["Brand film or advert", 8, 1, 10, 4, 1, 24],
      OWN,
    ],
  },
  drone: {
    label: "Drone",
    tip: "Count battery charging, flight planning and weather days in your time.",
    jobs: [
      ["Property or land aerials", 1, 1, 2, 0.5, 1, 3],
      ["Event aerials", 1, 1, 3, 0.5, 1, 3],
      ["Construction progress (monthly)", 1, 1, 2, 0.5, 1, 2],
      OWN,
    ],
  },
  screen: {
    label: "Screenings",
    tip: "One screening, three paydays: the fee, a sponsor, and what you sell on the night.",
    screening: true,
    jobs: [
      ["Community screening", 3, 2, 4, 0, 1, 2],
      ["School screening", 3, 2, 3, 0, 1, 2],
      ["Church or youth screening", 3, 2, 4, 0, 1, 2],
      OWN,
    ],
  },
  combo: {
    label: "Photo + video",
    tip: "Two crafts, two edits. Price both, or bring a second shooter.",
    jobs: [
      ["Wedding photo + video", 6, 2, 10, 3, 1, 40],
      ["Event photo + video", 2, 1, 4, 1, 1, 12],
      ["Business content day", 3, 1, 6, 2, 1, 16],
      OWN,
    ],
  },
  other: {
    label: "Other",
    tip: "Any service you sell by the hour. Fill in your own hours.",
    jobs: [OWN],
  },
};

export const SKILLS = [
  { v: "1", label: "Starting", sub: "A few paid jobs, portfolio still growing", m: 1 },
  { v: "1.25", label: "Growing", sub: "Solid portfolio, reviews, on time", m: 1.25 },
  { v: "1.5", label: "Proven", sub: "Repeat clients, referrals, known for one thing", m: 1.5 },
] as const;

export const USES = [
  { v: "1", label: "Personal", sub: "A family album, their own page", m: 1 },
  { v: "1.25", label: "Marketing", sub: "A school or shop uses it to sell", m: 1.25 },
  { v: "1.5", label: "Adverts", sub: "Posters, paid ads, campaigns", m: 1.5 },
] as const;

export const RUSH = [
  { v: "1", label: "Normal delivery (× 1)" },
  { v: "1.25", label: "Rush · within 48 hours (× 1.25)" },
  { v: "1.5", label: "Same day or public holiday (× 1.5)" },
] as const;

export type PayPlan = "5050" | "full" | "phases";

// Every input as the string the form holds. Strings keep controlled inputs
// honest (an empty box stays empty instead of snapping to 0).
export interface PriceItInputs {
  cur: string;
  trade: string;
  job: string; // index into TRADES[trade].jobs
  jobName: string;
  mode: "calc" | "direct";
  need: string;
  biz: string;
  gear: string;
  gearMonths: string;
  reserve: string;
  hmode: "direct" | "help";
  hours: string;
  days: string;
  hpd: string;
  paidPct: string;
  rate: string;
  needD: string;
  hPlan: string;
  hTravel: string;
  hShoot: string;
  hRev: string;
  items: string;
  perItem: string;
  km: string;
  perKm: string;
  cTaxi: string;
  cData: string;
  cFood: string;
  cHire: string;
  aHours: string;
  aRate: string;
  cPrints: string;
  cOther: string;
  skill: string; // "1" | "1.25" | "1.5" | "custom"
  skillC: string;
  use: string;
  useC: string;
  rush: string;
  discount: string;
  fee: string;
  vat: string;
  round: string;
  plan: PayPlan;
  kitPct: string;
  sponsor: string;
  fuCount: string;
  fuPrice: string;
  // Quote details
  yourName: string;
  client: string;
  phone: string;
  date: string;
  deliver: string;
  revN: string;
  days2: string;
}

export const DEFAULT_INPUTS: PriceItInputs = {
  cur: "R",
  trade: "photo",
  job: "0",
  jobName: "Graduation shoot",
  mode: "calc",
  need: "",
  biz: "",
  gear: "",
  gearMonths: "",
  reserve: "",
  hmode: "direct",
  hours: "",
  days: "",
  hpd: "",
  paidPct: "",
  rate: "",
  needD: "",
  hPlan: "1",
  hTravel: "1",
  hShoot: "2",
  hRev: "0.5",
  items: "1",
  perItem: "2",
  km: "",
  perKm: "",
  cTaxi: "",
  cData: "",
  cFood: "",
  cHire: "",
  aHours: "",
  aRate: "",
  cPrints: "",
  cOther: "",
  skill: "1",
  skillC: "1",
  use: "1",
  useC: "1",
  rush: "1",
  discount: "",
  fee: "",
  vat: "",
  round: "1",
  plan: "5050",
  kitPct: "",
  sponsor: "",
  fuCount: "",
  fuPrice: "",
  yourName: "",
  client: "",
  phone: "",
  date: "",
  deliver: "",
  revN: "1",
  days2: "7",
};

export function jobPreset(trade: string, job: number): Partial<PriceItInputs> {
  const t = TRADES[trade] ?? TRADES.other;
  const j = t.jobs[job] ?? t.jobs[0];
  return {
    trade,
    job: String(job),
    jobName: j[0] === "My own job" ? "" : j[0],
    hPlan: String(j[1]),
    hTravel: String(j[2]),
    hShoot: String(j[3]),
    hRev: String(j[4]),
    items: String(j[5]),
    perItem: String(j[6]),
    plan: t.phases ? "phases" : "5050",
  };
}

const num = (v: string | number | undefined) => {
  const x = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(x) && x > 0 ? x : 0;
};
const r0 = Math.round;
const WEEKS = 52 / 12;

export interface PriceItResult {
  sellH: number;
  gearMonthly: number;
  profitNeed: number;
  target: number;
  rate: number;
  editH: number;
  hrs: number;
  time: number;
  travelCost: number;
  assist: number;
  costs: number;
  floor: number;
  skill: number;
  use: number;
  rush: number;
  afterSkill: number;
  afterUse: number;
  afterRush: number;
  discount: number;
  youCharge: number;
  total: number;
  fullTotal: number;
  vatAmt: number;
  feeAmt: number;
  keep: number;
  below: boolean;
  pay: [string, number][];
  profitJob: number;
  jobs: number;
  hoursForJobs: number;
  splitReserve: number;
  splitKit: number;
  splitYou: number;
  followUp: number;
  screenValue: number;
}

export function computePriceIt(i: PriceItInputs): PriceItResult {
  const reserve = Math.min(num(i.reserve), 90) / 100;
  const sellH =
    Math.round(
      (i.hmode === "help"
        ? num(i.days) * num(i.hpd) * WEEKS * (num(i.paidPct) / 100)
        : num(i.hours)) * 10,
    ) / 10;
  const gearMonths = num(i.gearMonths);
  const gearMonthly = gearMonths ? num(i.gear) / gearMonths : 0;

  // Tax is on profit, so only take-home is grossed up for the reserve —
  // business costs and the gear fund are deductible, not taxed.
  let profitNeed = 0;
  let target: number;
  let rate: number;
  if (i.mode === "direct") {
    rate = Math.ceil(num(i.rate));
    target = num(i.needD);
  } else {
    profitNeed = num(i.need) / (1 - reserve);
    target = profitNeed + num(i.biz) + gearMonthly;
    rate = sellH && num(i.need) ? Math.ceil(target / sellH) : 0;
  }

  const editH = num(i.items) * num(i.perItem);
  const hrs = num(i.hPlan) + num(i.hTravel) + num(i.hShoot) + num(i.hRev) + editH;
  const time = r0(hrs * rate);
  const travelCost = r0(num(i.km) * num(i.perKm));
  const assist = r0(num(i.aHours) * num(i.aRate));
  const costs = r0(
    travelCost +
      num(i.cTaxi) +
      num(i.cData) +
      num(i.cFood) +
      num(i.cHire) +
      assist +
      num(i.cPrints) +
      num(i.cOther),
  );
  const floor = time + costs;
  const skill = i.skill === "custom" ? num(i.skillC) || 1 : num(i.skill) || 1;
  const use = i.use === "custom" ? num(i.useC) || 1 : num(i.use) || 1;
  const rush = num(i.rush) || 1;
  const afterSkill = r0(floor * skill);
  const afterUse = r0(afterSkill * use);
  const afterRush = r0(afterUse * rush);
  const discount = r0((afterRush * Math.min(num(i.discount), 100)) / 100);
  const youCharge = afterRush - discount;

  // Gross up so that after the card fee and the VAT owed you still keep
  // youCharge:  total·(1−f) − total·v/(1+v) = youCharge
  const f = Math.min(num(i.fee), 20) / 100;
  const v = Math.min(num(i.vat), 30) / 100;
  const denom = 1 - f - v / (1 + v);
  const step = num(i.round) || 1;
  const up = (x: number) =>
    x > 0 && denom > 0 ? Math.ceil(Math.round((x / denom) * 100) / 100 / step) * step : 0;
  const total = up(youCharge);
  const fullTotal = up(afterRush);
  const vatAmt = r0((total * v) / (1 + v));
  const feeAmt = r0(total * f);
  const keep = total - vatAmt - feeAmt;
  const below = total > 0 && keep < floor;

  let pay: [string, number][] = [];
  if (total) {
    if (i.plan === "full") {
      pay = [["100% upfront · locks your date", total]];
    } else if (i.plan === "phases") {
      const p1 = num(i.hPlan) * rate;
      const p2 = (num(i.hTravel) + num(i.hShoot)) * rate + costs;
      const p3 = (editH + num(i.hRev)) * rate;
      const sum = p1 + p2 + p3;
      if (sum > 0) {
        const a = Math.ceil((total * p1) / sum);
        const b = Math.ceil((total * p2) / sum);
        pay = [
          ["Phase 1 · plan · before planning starts", a],
          ["Phase 2 · shoot · before the shoot", b],
          ["Phase 3 · edit · before final files", total - a - b],
        ];
      }
    } else {
      const d = Math.ceil(total / 2);
      pay = [
        ["50% deposit · locks your date", d],
        ["Balance · before final files", total - d],
      ];
    }
  }

  const profitJob = keep - costs;
  const jobs = target > 0 && profitJob > 0 ? Math.ceil(target / profitJob) : 0;
  const hoursForJobs = Math.round(jobs * hrs * 10) / 10;
  const profit = Math.max(profitJob, 0);
  const splitReserve = r0(profit * reserve);
  const splitKit = r0(((profit - splitReserve) * Math.min(num(i.kitPct), 100)) / 100);
  const splitYou = profit - splitReserve - splitKit;
  const followUp = r0(num(i.fuCount) * num(i.fuPrice));
  const screenValue = total + num(i.sponsor) + followUp;

  return {
    sellH,
    gearMonthly,
    profitNeed,
    target,
    rate,
    editH,
    hrs,
    time,
    travelCost,
    assist,
    costs,
    floor,
    skill,
    use,
    rush,
    afterSkill,
    afterUse,
    afterRush,
    discount,
    youCharge,
    total,
    fullTotal,
    vatAmt,
    feeAmt,
    keep,
    below,
    pay,
    profitJob,
    jobs,
    hoursForJobs,
    splitReserve,
    splitKit,
    splitYou,
    followUp,
    screenValue,
  };
}

export function formatMoney(cur: string, x: number): string {
  const n = Math.round(x);
  const s = Math.abs(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${n < 0 ? "-" : ""}${cur}${s}`;
}

export const hoursLabel = (h: number) => `${Math.round(h * 100) / 100} h`;

export function useLabel(use: number): string {
  return use <= 1 ? "for personal use" : use < 1.5 ? "for your marketing posts" : "for adverts and campaigns";
}

export function buildQuoteMessage(i: PriceItInputs, o: PriceItResult): string {
  const m = (x: number) => (o.total ? formatMoney(i.cur, x) : "[Amount]");
  const name = i.client.trim() || "[Name]";
  const job = i.jobName.trim() || "[Package]";
  const rev = num(i.revN);
  let pay: string;
  if (i.plan === "full") pay = `Full payment of ${m(o.total)} locks your date.`;
  else if (i.plan === "phases" && o.pay.length === 3)
    pay = `It is paid in three parts, each before that phase starts:\n• Planning: ${m(o.pay[0][1])}\n• Shoot: ${m(o.pay[1][1])}\n• Edit and final files: ${m(o.pay[2][1])}`;
  else
    pay = `A 50% deposit of ${m(o.pay[0]?.[1] ?? 0)} locks your date. The balance of ${m(o.pay[1]?.[1] ?? 0)} is due before the final files.`;
  const disc = o.discount ? `Full price ${m(o.fullTotal)}, less a ${num(i.discount)}% discount. ` : "";
  return (
    `Hi ${name}, thanks for booking ${job}${i.date.trim() ? ` on ${i.date.trim()}` : ""}.\n\n` +
    `What you get: ${i.deliver.trim() || "[what they get]"}, with ${rev} round${rev === 1 ? "" : "s"} of changes, delivered within ${i.days2 || "[x]"} days. You can use it ${useLabel(o.use)}.\n\n` +
    `${disc}My fee is ${m(o.total)}${num(i.vat) ? " (incl. VAT)" : ""}. ${pay}\n\n` +
    `Previews come watermarked. The deposit is not refundable if you cancel within 7 days of the date. Reply YES to confirm.`
  );
}
