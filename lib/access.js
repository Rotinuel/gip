import { supabaseAdmin } from "@/lib/supabase";

/**
 * Returns { allowed: boolean, reason: string, tier: 'trial'|'basic'|'pro'|'premium'|'expired' }
 */
export async function checkAccess(userId) {
  const { data: user, error: userErr } = await supabaseAdmin
    .from("users")
    .select("trial_ends_at")
    .eq("id", userId)
    .single();

  if (userErr || !user) {
    return { allowed: false, reason: "User not found", tier: "expired" };
  }

  const trialActive = new Date(user.trial_ends_at) > new Date();

  const { data: sub } = await supabaseAdmin
    .from("subscriptions")
    .select("plan, status, current_period_end")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sub && new Date(sub.current_period_end) > new Date()) {
    return { allowed: true, reason: "active_subscription", tier: sub.plan };
  }

  if (trialActive) {
    return { allowed: true, reason: "trial", tier: "trial" };
  }

  return { allowed: false, reason: "trial_expired_no_subscription", tier: "expired" };
}
