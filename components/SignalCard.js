export default function SignalCard({ signal }) {
  const borderClass =
    signal.direction === "BUY" ? "signal-buy" : signal.direction === "SELL" ? "signal-sell" : "signal-hold";

  const dirColor =
    signal.direction === "BUY"
      ? "text-[var(--color-lemon)]"
      : signal.direction === "SELL"
      ? "text-[var(--color-danger)]"
      : "text-[var(--color-text-muted)]";

  return (
    <div className={`card p-5 ${borderClass}`}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-semibold text-lg">{signal.pair}</h3>
          <p className={`font-mono text-sm font-bold ${dirColor}`}>{signal.direction}</p>
        </div>
        <span className="font-mono text-sm bg-[var(--color-bg)] border border-[var(--color-border)] rounded px-2 py-1 text-[var(--color-gold)]">
          {signal.confidence}% confidence
        </span>
      </div>

      {signal.direction !== "HOLD" && (
        <div className="mt-4 grid grid-cols-3 gap-3 font-mono text-sm">
          <Stat label="Entry" value={signal.entry} />
          <Stat label="Take Profit" value={signal.take_profit} />
          <Stat label="Stop Loss" value={signal.stop_loss} />
        </div>
      )}

      <p className="mt-4 text-sm text-[var(--color-text-muted)]">{signal.rationale}</p>
      <p className="mt-3 text-xs text-[var(--color-text-muted)]">
        {new Date(signal.created_at).toLocaleString()}
      </p>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-[var(--color-text-muted)] text-xs">{label}</p>
      <p>{value != null ? Number(value).toFixed(5) : "—"}</p>
    </div>
  );
}
