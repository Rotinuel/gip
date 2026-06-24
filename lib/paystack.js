import crypto from "crypto";

const PAYSTACK_BASE = "https://api.paystack.co";

export const PLANS = {
  basic: { name: "Basic", amountKobo: 1_000_000, code: process.env.PAYSTACK_PLAN_BASIC },   // ₦10,000
  pro: { name: "Pro", amountKobo: 2_500_000, code: process.env.PAYSTACK_PLAN_PRO },          // ₦25,000
  premium: { name: "Premium", amountKobo: 5_000_000, code: process.env.PAYSTACK_PLAN_PREMIUM }, // ₦50,000
};

export async function initializeTransaction({ email, plan, callbackUrl }) {
  const planDef = PLANS[plan];
  if (!planDef) throw new Error("Invalid plan");

  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount: planDef.amountKobo,
      plan: planDef.code, // Paystack recurring plan code, created on your Paystack dashboard
      callback_url: callbackUrl,
    }),
  });

  const json = await res.json();
  if (!json.status) throw new Error(json.message || "Paystack initialize failed");
  return json.data; // { authorization_url, access_code, reference }
}

/**
 * Verifies the X-Paystack-Signature header on incoming webhooks.
 * Always verify before trusting webhook payloads.
 */
export function verifyWebhookSignature(rawBody, signatureHeader) {
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest("hex");
  return hash === signatureHeader;
}
