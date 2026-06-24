"use client";
import { useEffect, useState } from "react";

const PLANS = [
  { key: "basic", name: "Basic", price: "₦10,000/mo" },
  { key: "pro", name: "Pro", price: "₦25,000/mo" },
  { key: "premium", name: "Premium", price: "₦50,000/mo" },
];

export default function BillingPage() {
  const [email, setEmail] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data) => setEmail(data.user?.email))
      .catch(() => {});
  }, []);

  async function handleSubscribe(plan) {
    if (!email) return;
    setLoadingPlan(plan);
    setError("");
    const res = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, plan }),
    });
    const data = await res.json();
    setLoadingPlan(null);
    if (!res.ok) {
      setError(data.error || "Could not start checkout");
      return;
    }
    window.location.href = data.authorization_url;
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Billing</h1>
      {error && <p className="text-[var(--color-danger)] mb-4">{error}</p>}
      <div className="grid sm:grid-cols-3 gap-5 max-w-3xl">
        {PLANS.map((p) => (
          <div key={p.key} className="card p-6 flex flex-col">
            <h3 className="font-display font-semibold text-lg">{p.name}</h3>
            <p className="font-mono text-xl mt-2">{p.price}</p>
            <button
              onClick={() => handleSubscribe(p.key)}
              disabled={loadingPlan === p.key || !email}
              className="btn-gold mt-6"
            >
              {loadingPlan === p.key ? "Redirecting…" : "Subscribe"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
