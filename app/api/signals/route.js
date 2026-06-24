import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { checkAccess } from "@/lib/access";

export async function GET(request) {
  const userId = request.headers.get("x-user-id");
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await checkAccess(userId);
  if (!access.allowed) {
    return NextResponse.json(
      { error: "Your trial has ended. Subscribe to keep getting live signals.", reason: access.reason },
      { status: 402 }
    );
  }

  const { data: signals, error } = await supabaseAdmin
    .from("signals")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ signals, tier: access.tier });
}
