import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabaseAdmin } from "@/lib/supabase";
import { signToken, authCookieOptions } from "@/lib/auth";

export async function POST(request) {
  const { email, password, full_name, phone } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  const { data: existing } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const password_hash = await bcrypt.hash(password, 10);

  const { data: user, error } = await supabaseAdmin
    .from("users")
    .insert({ email, password_hash, full_name, phone })
    .select("id, email")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const token = await signToken({ sub: user.id, email: user.email });
  const response = NextResponse.json({ user });
  response.cookies.set(authCookieOptions().name, token, authCookieOptions());
  return response;
}
