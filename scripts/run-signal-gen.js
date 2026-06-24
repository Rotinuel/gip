// Run with: bun run scripts/run-signal-gen.js
// Schedule a few minutes after run-candle-fetch.js so fresh candles exist.

const APP_URL = process.env.APP_URL || "http://localhost:3000";
const CRON_SECRET = process.env.CRON_SECRET;

const res = await fetch(`${APP_URL}/api/cron/generate-signals`, {
  headers: { Authorization: `Bearer ${CRON_SECRET}` },
});
const data = await res.json();
console.log(new Date().toISOString(), "generate-signals:", JSON.stringify(data));
