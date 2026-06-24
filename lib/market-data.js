const TWELVE_DATA_BASE = "https://api.twelvedata.com";

const TRACKED_PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY"];
const TIMEFRAME = "5min";

/**
 * Fetches latest candles for all tracked pairs and upserts into Supabase.
 * Call this from the cron API route.
 */
export async function fetchAndStoreCandles(supabaseAdmin) {
  const results = [];

  for (const pair of TRACKED_PAIRS) {
    const symbol = pair; // Twelve Data format: "EUR/USD"
    const url = `${TWELVE_DATA_BASE}/time_series?symbol=${encodeURIComponent(symbol)}&interval=${TIMEFRAME}&outputsize=100&apikey=${process.env.TWELVE_DATA_API_KEY}`;

    const res = await fetch(url);
    const json = await res.json();

    if (json.status === "error" || !json.values) {
      results.push({ pair, ok: false, error: json.message || "Unknown error" });
      continue;
    }

    const rows = json.values.map((v) => ({
      pair: pair.replace("/", ""),
      timeframe: TIMEFRAME,
      open: parseFloat(v.open),
      high: parseFloat(v.high),
      low: parseFloat(v.low),
      close: parseFloat(v.close),
      volume: parseFloat(v.volume || 0),
      ts: new Date(v.datetime).toISOString(),
    }));

    const { error } = await supabaseAdmin
      .from("candles")
      .upsert(rows, { onConflict: "pair,timeframe,ts" });

    results.push({ pair, ok: !error, inserted: rows.length, error: error?.message });
  }

  return results;
}

export { TRACKED_PAIRS, TIMEFRAME };
