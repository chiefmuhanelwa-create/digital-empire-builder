import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { pdfSafe } from "./pdf-text";
import {
  TRADES,
  formatMoney,
  hoursLabel,
  useLabel,
  type PriceItInputs,
  type PriceItResult,
} from "./price-it-engine";

// The paid (R50) Price It document. Two A4 pages:
//   1. The client quote — what they get, the price, how they pay, the terms.
//   2. The private worksheet — how the price was built, whether it pays the
//      month, and the split. Marked "for you only" so it is never forwarded.
// Same helper pattern as rate-card-pdf.ts: y is written top-down and converted
// once; all text goes through pdfSafe so non-Latin input cannot 500 the request.

const INK = rgb(0x1a / 255, 0x15 / 255, 0x23 / 255);
const VIOLET = rgb(0x7c / 255, 0x3a / 255, 0xed / 255);
const LILAC = rgb(0xc4 / 255, 0xb5 / 255, 0xfd / 255);
const TINT = rgb(0xf5 / 255, 0xf3 / 255, 0xff / 255);
const WHITE = rgb(1, 1, 1);
const GRAY = rgb(0x6b / 255, 0x6b / 255, 0x76 / 255);
const LINE = rgb(0xe6 / 255, 0xe2 / 255, 0xf0 / 255);
const RED = rgb(0xb4 / 255, 0x23 / 255, 0x18 / 255);

const W = 595.28;
const H = 841.89;
const PAD = 44;
const COL = W - PAD * 2;
const BASE = 0.8;

type Fonts = { reg: PDFFont; bold: PDFFont };

function text(
  page: PDFPage,
  raw: string,
  x: number,
  top: number,
  size: number,
  font: PDFFont,
  color: RGB,
  align: "left" | "right" | "center" = "left",
  width = 0,
) {
  const t = pdfSafe(raw);
  let sx = x;
  if (align !== "left") {
    const w = font.widthOfTextAtSize(t, size);
    sx = align === "right" ? x + width - w : x + (width - w) / 2;
  }
  page.drawText(t, { x: sx, y: H - (top + size * BASE), size, font, color });
}

function box(page: PDFPage, x: number, top: number, w: number, h: number, fill: RGB, border?: RGB) {
  page.drawRectangle({
    x,
    y: H - top - h,
    width: w,
    height: h,
    color: fill,
    ...(border ? { borderColor: border, borderWidth: 1 } : {}),
  });
}

function wrap(font: PDFFont, raw: string, size: number, max: number): string[] {
  const out: string[] = [];
  for (const para of pdfSafe(raw).split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const c = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(c, size) > max && line) {
        out.push(line);
        line = word;
      } else line = c;
    }
    out.push(line);
  }
  return out;
}

function para(page: PDFPage, f: Fonts, raw: string, x: number, top: number, size: number, max: number, color = INK) {
  const lines = wrap(f.reg, raw, size, max);
  lines.forEach((l, i) => text(page, l, x, top + i * size * 1.45, size, f.reg, color));
  return top + lines.length * size * 1.45;
}

function label(page: PDFPage, f: Fonts, t: string, x: number, top: number, color = VIOLET) {
  text(page, t.toUpperCase(), x, top, 8, f.bold, color);
}

// A two-column row with a hairline under it. Returns the next top.
function row(page: PDFPage, f: Fonts, l: string, r: string, top: number, opts: { bold?: boolean; color?: RGB } = {}) {
  const font = opts.bold ? f.bold : f.reg;
  const lines = wrap(f.reg, l, 10, COL - 150);
  lines.forEach((ln, i) => text(page, ln, PAD, top + i * 14, 10, font, opts.color ?? INK));
  text(page, r, PAD, top, 10, font, opts.color ?? INK, "right", COL);
  const h = Math.max(1, lines.length) * 14 + 6;
  box(page, PAD, top + h - 1, COL, 0.6, LINE);
  return top + h + 4;
}

function header(page: PDFPage, f: Fonts, kicker: string, title: string, sub: string) {
  box(page, 0, 0, W, 118, INK);
  box(page, 0, 118, W, 4, VIOLET);
  text(page, kicker.toUpperCase(), PAD, 30, 8.5, f.bold, LILAC);
  text(page, title, PAD, 46, 24, f.bold, WHITE);
  text(page, sub, PAD, 82, 10.5, f.reg, rgb(0.8, 0.8, 0.85));
}

function footer(page: PDFPage, f: Fonts, note: string) {
  box(page, PAD, H - 50, COL, 0.6, LINE);
  text(page, note, PAD, H - 40, 7.5, f.reg, GRAY);
  text(page, "Made with Price It · chkplt.com/price-it", PAD, H - 40, 7.5, f.bold, GRAY, "right", COL);
}

export async function generatePriceItPdf(i: PriceItInputs, o: PriceItResult): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Quote - ${i.jobName || "Job"}`);
  doc.setCreator("Price It - chkplt.com");
  const f: Fonts = {
    reg: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
  };
  const m = (x: number) => formatMoney(i.cur, x);
  const today = new Date().toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });
  const trade = TRADES[i.trade]?.label ?? "Freelancer";

  // ── Page 1 · the client quote ──────────────────────────────────────────────
  const p1 = doc.addPage([W, H]);
  header(
    p1,
    f,
    `Quote · ${today}`,
    i.yourName.trim() || trade,
    `${trade}${i.phone.trim() ? `  ·  WhatsApp ${i.phone.trim()}` : ""}`,
  );

  let y = 146;
  const half = (COL - 16) / 2;
  label(p1, f, "Prepared for", PAD, y);
  label(p1, f, "The job", PAD + half + 16, y);
  text(p1, i.client.trim() || "Client", PAD, y + 14, 13, f.bold, INK);
  text(p1, i.jobName.trim() || "Job", PAD + half + 16, y + 14, 13, f.bold, INK);
  if (i.date.trim()) text(p1, i.date.trim(), PAD + half + 16, y + 32, 10, f.reg, GRAY);
  y += 60;

  // Price block
  box(p1, PAD, y, COL, 86, TINT, LINE);
  label(p1, f, "Your price", PAD + 18, y + 16);
  text(p1, m(o.total), PAD + 18, y + 32, 32, f.bold, INK);
  const note = [num(i.vat) ? "Includes VAT" : "", o.discount ? `Includes a ${num(i.discount)}% discount (full price ${m(o.fullTotal)})` : ""]
    .filter(Boolean)
    .join("  ·  ");
  if (note) text(p1, note, PAD + 18, y + 68, 9, f.reg, GRAY);
  y += 108;

  label(p1, f, "What you get", PAD, y);
  y += 16;
  const rev = num(i.revN);
  const gets = [
    i.deliver.trim() || "As agreed",
    `${rev} round${rev === 1 ? "" : "s"} of changes included`,
    `Delivered within ${i.days2 || "-"} days`,
    `You can use it ${useLabel(o.use)}`,
  ];
  for (const g of gets) {
    box(p1, PAD, y + 4, 4, 4, VIOLET);
    y = para(p1, f, g, PAD + 14, y, 10.5, COL - 14) + 4;
  }
  y += 14;

  label(p1, f, "How you pay", PAD, y);
  y += 18;
  for (const [l, a] of o.pay) y = row(p1, f, l, m(a), y, { bold: true });
  y += 16;

  label(p1, f, "Terms", PAD, y);
  y += 16;
  const terms = [
    "No deposit, no date. Your date is only locked once the deposit is paid.",
    "Previews come watermarked. Final files are sent once the balance is paid.",
    "The deposit is not refundable if you cancel within 7 days of the date.",
    "Extra changes beyond the rounds above are charged by the hour.",
    "Using the work beyond what is named above (for example in paid adverts) is priced separately.",
  ];
  for (const t of terms) y = para(p1, f, `-  ${t}`, PAD, y, 9.5, COL, rgb(0.25, 0.25, 0.3)) + 3;

  y += 18;
  box(p1, PAD, y, COL, 46, INK);
  const cta =
    i.plan === "full"
      ? "Reply YES to confirm, then pay in full to lock your date."
      : i.plan === "phases"
        ? "Reply YES to confirm, then pay phase 1 to lock your date."
        : "Reply YES to confirm, then pay the deposit to lock your date.";
  text(p1, cta, PAD + 16, y + 17, 11, f.bold, WHITE);
  footer(p1, f, "This quote is valid for 14 days.");

  // ── Page 2 · the private worksheet ─────────────────────────────────────────
  let p2 = doc.addPage([W, H]);
  header(p2, f, "For you only · don't send this page", "How this price was built", `${i.jobName || "Job"}  ·  ${trade}  ·  ${today}`);
  y = 144;
  const WORK_NOTE = "Example multipliers show the method. Ask a registered tax practitioner about your reserve.";
  // Page-break before anything that would run into the footer.
  const room = (h: number) => {
    if (y + h <= H - 70) return;
    footer(p2, f, WORK_NOTE);
    p2 = doc.addPage([W, H]);
    box(p2, 0, 0, W, 6, VIOLET);
    text(p2, "HOW THIS PRICE WAS BUILT (CONTINUED) · FOR YOU ONLY", PAD, 26, 8, f.bold, VIOLET);
    y = 50;
  };
  const R = (l: string, r: string, o2: { bold?: boolean; color?: RGB } = {}) => {
    room(34);
    y = row(p2, f, l, r, y, o2);
  };
  const L = (t: string) => {
    room(60);
    label(p2, f, t, PAD, y);
    y += 16;
  };
  const P = (t: string) => {
    room(30);
    y = para(p2, f, t, PAD, y + 2, 9.5, COL, RED);
  };

  L("Your hourly rate");
  if (i.mode === "direct") {
    R("Your hourly rate (set by you)", m(o.rate), { bold: true });
  } else {
    R("Take-home you need per month", m(num(i.need)));
    if (num(i.reserve)) R(`+ Tax reserve, so the take-home is left after ${num(i.reserve)}%`, m(o.profitNeed - num(i.need)));
    if (num(i.biz)) R("+ Business costs per month", m(num(i.biz)));
    if (o.gearMonthly) R(`+ Gear fund (${m(num(i.gear))} / ${num(i.gearMonths)} months)`, m(o.gearMonthly));
    R("= The month must pay", m(o.target), { bold: true });
    R("/ Hours you can sell per month", `${o.sellH} h`);
    R("= Your rate (rounded up)", `${m(o.rate)} an hour`, { bold: true, color: VIOLET });
  }
  y += 14;

  L("Price = ((Time x Rate) + Costs) x Skill x Client use");
  R(`Time: planning ${num(i.hPlan)} + travel ${num(i.hTravel)} + shoot ${num(i.hShoot)} + revisions ${num(i.hRev)} + editing ${num(i.items)} x ${num(i.perItem)}`, hoursLabel(o.hrs));
  R(`Time x rate (${hoursLabel(o.hrs)} x ${m(o.rate)})`, m(o.time));
  R("+ Costs for this job", m(o.costs));
  R("= Lowest safe price (below this you pay to work)", m(o.floor), { bold: true });
  R(`x Skill (${o.skill})`, m(o.afterSkill));
  R(`x Client use (${o.use})`, m(o.afterUse));
  if (o.rush !== 1) R(`x Timing (${o.rush})`, m(o.afterRush));
  if (o.discount) R(`- Discount (${num(i.discount)}%)`, `-${m(o.discount)}`);
  if (o.feeAmt) R(`+ Card fee (${num(i.fee)}%)`, m(o.feeAmt));
  if (o.vatAmt) R(`+ VAT (${num(i.vat)}%) - paid to SARS, not yours`, m(o.vatAmt));
  R("= Price to the client", m(o.total), { bold: true, color: VIOLET });
  if (o.below) {
    P(`Warning: after the discount you keep ${m(o.keep)}, below your lowest safe price of ${m(o.floor)}.`);
  }
  y += 14;

  if (o.target > 0 && o.profitJob > 0) {
    L("Will this price pay you?");
    R("Profit from one job (what you keep - job costs)", m(o.profitJob));
    R("Jobs like this you need per month", String(o.jobs), { bold: true });
    R(`Hours that takes (${o.jobs} x ${hoursLabel(o.hrs)})`, hoursLabel(o.hoursForJobs));
    if (o.sellH && o.hoursForJobs > o.sellH)
      P(`That is more than the ${o.sellH} hours you can sell. Raise the price. Don't add hours.`);
    y += 14;
  }

  L("Split it the day it lands");
  if (o.vatAmt) R("VAT - straight into its own account for SARS", m(o.vatAmt));
  R("Job costs - pay these first", m(o.costs));
  R(`Reserve for tax (${num(i.reserve)}%)`, m(o.splitReserve));
  R(`Kit fund (${num(i.kitPct)}% of what's left)`, m(o.splitKit));
  R("You", m(o.splitYou), { bold: true, color: VIOLET });

  if (TRADES[i.trade]?.screening) {
    y += 14;
    L("One screening. Three paydays.");
    R("Payday 1 - screening fee", m(o.total));
    R("Payday 2 - sponsor or host fee", m(num(i.sponsor)));
    R(`Payday 3 - ${num(i.fuCount)} x ${m(num(i.fuPrice))} sold on the night`, m(o.followUp));
    R("= Screening value", m(o.screenValue), { bold: true });
  }

  footer(p2, f, WORK_NOTE);
  return doc.save();
}

function num(v: string): number {
  const x = parseFloat(v);
  return Number.isFinite(x) && x > 0 ? x : 0;
}
