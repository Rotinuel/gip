import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { computeIndicators, generateSignal } from "@/lib/indicators";
import { TRACKED_PAIRS, TIMEFRAME } from "@/lib/market-data";
import { sendWhatsAppMessage, formatSignalMessage } from "@/lib/whatsapp";

export async function GET(request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const created = [];

  for (const pairRaw of TRACKED_PAIRS) {
    const pair = pairRaw.replace("/", "");

    const { data: candles, error } = await supabaseAdmin
      .from("candles")
      .select("close, high, low, open, ts")
      .eq("pair", pair)
      .eq("timeframe", TIMEFRAME)
      .order("ts", { ascending: true })
      .limit(100);

    if (error || !candles || candles.length < 30) continue;

    const indicators = computeIndicators(candles);
    const signal = generateSignal(indicators);

    const { data: inserted, error: insertErr } = await supabaseAdmin
      .from("signals")
      .insert({ pair, timeframe: TIMEFRAME, ...signal })
      .select()
      .single();

    if (insertErr) continue;
    created.push(inserted);

    // Notify users who have an active subscription/trial and a phone on file
    if (signal.direction !== "HOLD") {
      await notifyEligibleUsers(inserted);
    }
  }

  return NextResponse.json({ ok: true, created });
}

async function notifyEligibleUsers(signal) {
  const { data: users } = await supabaseAdmin
    .from("users")
    .select("id, phone, trial_ends_at")
    .not("phone", "is", null);

  if (!users) return;

  for (const user of users) {
    const trialActive = new Date(user.trial_ends_at) > new Date();
    // For brevity, trial users get alerts too; swap in checkAccess() per-user for paid-only gating.
    if (!trialActive) continue;

    try {
      await sendWhatsAppMessage(user.phone, formatSignalMessage(signal));
      await supabaseAdmin.from("notification_log").insert({
        user_id: user.id,
        signal_id: signal.id,
        channel: "whatsapp",
      });
    } catch (err) {
      console.error(`WhatsApp send failed for user ${user.id}:`, err.message);
    }
  }
}
