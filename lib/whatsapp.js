const WHATSAPP_API_BASE = "https://graph.facebook.com/v20.0";

/**
 * Sends a plain-text WhatsApp message via Meta's Cloud API.
 * phone must be in E.164 format without "+", e.g. "2348012345678"
 */
export async function sendWhatsAppMessage(phone, message) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;

  const res = await fetch(`${WHATSAPP_API_BASE}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "text",
      text: { body: message },
    }),
  });

  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return json;
}

export function formatSignalMessage(signal) {
  const emoji = signal.direction === "BUY" ? "🟢" : signal.direction === "SELL" ? "🔴" : "⚪";
  return [
    `${emoji} *${signal.pair}* — ${signal.direction}`,
    signal.entry ? `Entry: ${signal.entry.toFixed(5)}` : null,
    signal.take_profit ? `Take Profit: ${signal.take_profit.toFixed(5)}` : null,
    signal.stop_loss ? `Stop Loss: ${signal.stop_loss.toFixed(5)}` : null,
    `Confidence: ${signal.confidence}%`,
    `Why: ${signal.rationale}`,
    "",
    "_Not financial advice. Trade at your own risk._",
  ]
    .filter(Boolean)
    .join("\n");
}
