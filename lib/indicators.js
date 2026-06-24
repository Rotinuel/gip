import { RSI, MACD, SMA, EMA } from "technicalindicators";

/**
 * candles: array of { close, high, low, open, ts } ordered oldest -> newest
 */
export function computeIndicators(candles) {
  const closes = candles.map((c) => Number(c.close));

  const rsi = RSI.calculate({ values: closes, period: 14 });
  const macd = MACD.calculate({
    values: closes,
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
    SimpleMAOscillator: false,
    SimpleMASignal: false,
  });
  const sma20 = SMA.calculate({ values: closes, period: 20 });
  const sma50 = SMA.calculate({ values: closes, period: 50 });
  const ema20 = EMA.calculate({ values: closes, period: 20 });

  return {
    rsi: rsi.at(-1) ?? null,
    macd: macd.at(-1) ?? null, // { MACD, signal, histogram }
    sma20: sma20.at(-1) ?? null,
    sma50: sma50.at(-1) ?? null,
    ema20: ema20.at(-1) ?? null,
    lastClose: closes.at(-1) ?? null,
  };
}

/**
 * Rule-based, transparent signal logic — NOT a black box.
 * Each vote is explainable; confidence = how many of the available
 * signals agree, not a fabricated probability.
 */
export function generateSignal(indicators) {
  const { rsi, macd, sma20, sma50, lastClose } = indicators;
  const votes = []; // each: { side: 'BUY'|'SELL', reason }

  if (rsi != null) {
    if (rsi < 30) votes.push({ side: "BUY", reason: `RSI oversold (${rsi.toFixed(1)})` });
    if (rsi > 70) votes.push({ side: "SELL", reason: `RSI overbought (${rsi.toFixed(1)})` });
  }

  if (macd && macd.MACD != null && macd.signal != null) {
    if (macd.MACD > macd.signal) votes.push({ side: "BUY", reason: "MACD bullish crossover" });
    if (macd.MACD < macd.signal) votes.push({ side: "SELL", reason: "MACD bearish crossover" });
  }

  if (sma20 != null && sma50 != null) {
    if (sma20 > sma50) votes.push({ side: "BUY", reason: "Price above long-term trend (SMA20 > SMA50)" });
    if (sma20 < sma50) votes.push({ side: "SELL", reason: "Price below long-term trend (SMA20 < SMA50)" });
  }

  const buyVotes = votes.filter((v) => v.side === "BUY");
  const sellVotes = votes.filter((v) => v.side === "SELL");

  let direction = "HOLD";
  let agreeing = [];
  if (buyVotes.length > sellVotes.length) {
    direction = "BUY";
    agreeing = buyVotes;
  } else if (sellVotes.length > buyVotes.length) {
    direction = "SELL";
    agreeing = sellVotes;
  }

  const totalPossibleVotes = 3; // rsi, macd, sma — keeps confidence honest, not inflated
  const confidence = direction === "HOLD" ? 0 : Math.round((agreeing.length / totalPossibleVotes) * 100);

  const pipBuffer = lastClose ? lastClose * 0.003 : 0; // simple 0.3% buffer, tune per pair
  const entry = lastClose;
  const takeProfit = direction === "BUY" ? entry + pipBuffer * 2 : direction === "SELL" ? entry - pipBuffer * 2 : null;
  const stopLoss = direction === "BUY" ? entry - pipBuffer : direction === "SELL" ? entry + pipBuffer : null;

  return {
    direction,
    entry: direction === "HOLD" ? null : entry,
    take_profit: takeProfit,
    stop_loss: stopLoss,
    confidence,
    rationale: agreeing.map((v) => v.reason).join("; ") || "No clear consensus across indicators",
    indicators,
  };
}
