import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  DEFAULT_INPUTS,
  PRICE_IT_PRODUCT_SLUG,
  computePriceIt,
  type PriceItInputs,
} from "./price-it-engine";
import { generatePriceItPdf } from "./price-it-pdf";

// Every input arrives as a short string; anything unknown is dropped and the
// enums fall back to their defaults, so a hand-crafted body can only ever
// produce a document the page itself could have produced.
const inputsSchema = z.object(
  Object.fromEntries(
    Object.keys(DEFAULT_INPUTS).map((k) => [k, z.string().max(300).optional()]),
  ) as Record<keyof PriceItInputs, z.ZodOptional<z.ZodString>>,
);

function clean(raw: z.infer<typeof inputsSchema>): PriceItInputs {
  const i = { ...DEFAULT_INPUTS } as Record<string, string>;
  for (const [k, v] of Object.entries(raw)) if (typeof v === "string") i[k] = v;
  const out = i as unknown as PriceItInputs;
  if (out.mode !== "calc" && out.mode !== "direct") out.mode = "calc";
  if (out.hmode !== "direct" && out.hmode !== "help") out.hmode = "direct";
  if (!["5050", "full", "phases"].includes(out.plan)) out.plan = "5050";
  return out;
}

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

// The R50 gate. The PDF is only ever built on the server, and only for a
// Paystack reference whose order is PAID and was for the Price It PDF — so
// editing the page's JavaScript cannot skip the payment. One payment covers
// any number of re-prints from the same browser (the reference is the key).
export const getPriceItPdf = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ reference: z.string().min(1).max(120), inputs: inputsSchema }).parse(input),
  )
  .handler(async ({ data }) => {
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("status,metadata")
      .eq("provider_reference", data.reference)
      .maybeSingle();
    if (error) throw new Error(error.message);
    const slug = (order?.metadata as { product_slug?: string } | null)?.product_slug;
    if (!order || slug !== PRICE_IT_PRODUCT_SLUG) {
      return { ok: false as const, reason: "not-found" as const };
    }
    if (order.status !== "paid") {
      return { ok: false as const, reason: "not-paid" as const };
    }

    const inputs = clean(data.inputs);
    const result = computePriceIt(inputs);
    if (!result.total) return { ok: false as const, reason: "no-price" as const };
    const bytes = await generatePriceItPdf(inputs, result);
    return { ok: true as const, base64: toBase64(bytes) };
  });
