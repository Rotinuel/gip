"use client";
import { useEffect, useState } from "react";
import SignalCard from "@/components/SignalCard";
import Link from "next/link";

export default function DashboardPage() {
  const [signals, setSignals] = useState([]);
  const [tier, setTier] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/signals")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error);
          return;
        }
        setSignals(data.signals);
        setTier(data.tier);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading signals…</p>;

  if (error) {
    return (
      <div className="card p-8 max-w-md">
        <h2 className="font-display text-xl font-bold mb-2">{error}</h2>
        <Link href="/dashboard/billing" className="btn-gold inline-block mt-4">Choose a plan</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold">Live signals</h1>
        {tier && (
          <span className="font-mono text-xs uppercase border border-[var(--color-border)] rounded px-3 py-1 text-[var(--color-gold)]">
            {tier} plan
          </span>
        )}
      </div>

      {signals.length === 0 ? (
        <p className="text-[var(--color-text-muted)]">
          No signals yet — they're generated automatically as new candles come in.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {signals.map((s) => (
            <SignalCard key={s.id} signal={s} />
          ))}
        </div>
      )}
    </div>
  );
}
