import { NextResponse } from "next/server";
import { initializeTransaction } from "@/lib/paystack";

export async function POST(request) {
  const userId = request.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { email, plan } = await request.json();

  try {
    const data = await initializeTransaction({
      email,
      plan,
      callbackUrl: `${process.env.APP_URL}/dashboard?upgraded=1`,
    });
    return NextResponse.json({ authorization_url: data.authorization_url, reference: data.reference });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
