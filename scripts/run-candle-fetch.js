// Run with: bun run scripts/run-candle-fetch.js
// Schedule this with cron (e.g. every 5 minutes) on your VPS, or as a Fly.io scheduled machine.

const APP_URL = process.env.APP_URL || "http://localhost:3000";
const CRON_SECRET = process.env.CRON_SECRET;

const res = await fetch(`${APP_URL}/api/cron/fetch-candles`, {
  headers: { Authorization: `Bearer ${CRON_SECRET}` },
});
const data = await res.json();
console.log(new Date().toISOString(), "fetch-candles:", JSON.stringify(data));
