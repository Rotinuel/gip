import Link from "next/link";

const PRICING = [
  { tier: "Trial", price: "₦0", duration: "3 days", features: ["Full live signals", "WhatsApp alerts", "All tracked pairs"] },
  { tier: "Basic", price: "₦10,000", duration: "/month", features: ["Live signals", "WhatsApp alerts"] },
  { tier: "Pro", price: "₦25,000", duration: "/month", features: ["Everything in Basic", "Indicator breakdown per signal"], highlight: true },
  { tier: "Premium", price: "₦50,000", duration: "/month", features: ["Everything in Pro", "All pairs + priority alerts", "Performance dashboard"] },
];

const TICKER = [
  { pair: "EUR/USD", dir: "BUY" },
  { pair: "GBP/USD", dir: "SELL" },
  { pair: "USD/JPY", dir: "HOLD" },
  { pair: "EUR/USD", dir: "BUY" },
  { pair: "GBP/USD", dir: "SELL" },
];

export default function LandingPage() {
  return (
    <main>
      {/* HERO */}
      <section className="px-6 pt-20 pb-10 max-w-5xl mx-auto text-center">
        <p className="font-mono text-sm tracking-widest uppercase text-[var(--color-gold)] mb-4">
          RSI · MACD · SMA — no black box
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-bold leading-tight">
          Know <span className="text-[var(--color-lemon)]">why</span> before you trade.
        </h1>
        <p className="mt-6 text-lg text-[var(--color-text-muted)] max-w-2xl mx-auto">
          Every signal shows its working: which indicators agreed, and how confident that
          agreement really is. No invented accuracy numbers — just transparent, rule-based
          analysis delivered straight to WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <Link href="/signup" className="btn-gold">Start your 3-day trial</Link>
          <Link href="/login" className="btn-primary">Log in</Link>
        </div>
      </section>

      {/* TICKER — signature element */}
      <div className="overflow-hidden border-y border-[var(--color-border)] bg-[var(--color-surface)] py-3">
        <div className="flex gap-10 animate-[scroll_25s_linear_infinite] whitespace-nowrap font-mono text-sm">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="text-[var(--color-text-muted)]">{t.pair}</span>
              <span
                className={
                  t.dir === "BUY"
                    ? "text-[var(--color-lemon)]"
                    : t.dir === "SELL"
                    ? "text-[var(--color-danger)]"
                    : "text-[var(--color-text-muted)]"
                }
              >
                {t.dir}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <h2 className="font-display text-3xl font-bold mb-10 text-center">How a signal gets made</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { title: "Read the market", body: "Live OHLC candles pulled every few minutes across tracked pairs." },
            { title: "Vote, don't guess", body: "RSI, MACD, and SMA trend each cast a vote. Confidence is the share that agree — never inflated." },
            { title: "Alert you directly", body: "Agreeing signals land on your dashboard and WhatsApp, with the reasoning attached." },
          ].map((s) => (
            <div key={s.title} className="card p-6">
              <h3 className="font-display font-semibold text-lg mb-2 text-[var(--color-gold)]">{s.title}</h3>
              <p className="text-sm text-[var(--color-text-muted)]">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <h2 className="font-display text-3xl font-bold mb-10 text-center">Plans</h2>
        <div className="grid sm:grid-cols-4 gap-5">
          {PRICING.map((p) => (
            <div
              key={p.tier}
              className={`card p-6 flex flex-col ${p.highlight ? "border-[var(--color-purple)] ring-1 ring-[var(--color-purple)]" : ""}`}
            >
              <h3 className="font-display font-semibold text-lg">{p.tier}</h3>
              <p className="mt-2">
                <span className="font-mono text-2xl font-bold">{p.price}</span>
                <span className="text-[var(--color-text-muted)] text-sm"> {p.duration}</span>
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[var(--color-text-muted)] flex-1">
                {p.features.map((f) => (
                  <li key={f}>· {f}</li>
                ))}
              </ul>
              <Link href="/signup" className={`mt-6 text-center ${p.highlight ? "btn-gold" : "btn-primary"}`}>
                Get started
              </Link>
            </div>
          ))}
        </div>
      </section>

      <footer className="px-6 py-10 text-center text-sm text-[var(--color-text-muted)] border-t border-[var(--color-border)]">
        Signals are not financial advice. Trading carries risk — never risk more than you can afford to lose.
      </footer>

      <style>{`
        @keyframes scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </main>
  );
}
