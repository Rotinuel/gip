import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { fetchAndStoreCandles } from "@/lib/market-data";

export async function GET(request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = await fetchAndStoreCandles(supabaseAdmin);
  return NextResponse.json({ ok: true, results });
}
