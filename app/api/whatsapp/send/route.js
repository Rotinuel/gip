import { NextResponse } from "next/server";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { supabaseAdmin } from "@/lib/supabase";

// Lets a logged-in user trigger a test WhatsApp message to confirm their number works.
export async function POST(request) {
  const userId = request.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: user, error } = await supabaseAdmin
    .from("users")
    .select("phone")
    .eq("id", userId)
    .single();

  if (error || !user?.phone) {
    return NextResponse.json({ error: "No WhatsApp number on file" }, { status: 400 });
  }

  try {
    await sendWhatsAppMessage(user.phone, "✅ Your Signal account is connected to WhatsApp alerts.");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
