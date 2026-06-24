import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyWebhookSignature, PLANS } from "@/lib/paystack";

export async function POST(request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  switch (event.event) {
    case "charge.success":
    case "subscription.create": {
      const { customer, plan, subscription_code, next_payment_date } = event.data;
      const planKey = Object.keys(PLANS).find((k) => PLANS[k].code === plan?.plan_code) || "basic";

      const { data: user } = await supabaseAdmin
        .from("users")
        .select("id")
        .eq("email", customer.email)
        .maybeSingle();

      if (user) {
        await supabaseAdmin.from("subscriptions").insert({
          user_id: user.id,
          plan: planKey,
          paystack_subscription_code: subscription_code,
          paystack_customer_code: customer.customer_code,
          status: "active",
          current_period_end: next_payment_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
      }
      break;
    }

    case "subscription.disable": {
      const { subscription_code } = event.data;
      await supabaseAdmin
        .from("subscriptions")
        .update({ status: "cancelled" })
        .eq("paystack_subscription_code", subscription_code);
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}
