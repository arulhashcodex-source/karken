import React, { useState, useRef, useEffect } from "react";
import { useBinanceWebSocket } from "../../context/BinanceWebSocketContext";
import { ChevronDown } from "lucide-react";
import { getTickerForSymbol } from "../../serviceApi/spot/Trade";
import PairSelector from "./PairSelector";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Format a price/change value using tickSize (decimal places) from the API.
 * Matches exactly how Market.jsx formats numbers via toLocaleString.
 */
const fmt = (value, tickSize = 2) => {
  const num = parseFloat(value);
  if (isNaN(num)) return "0";
  return num.toLocaleString(undefined, {
    minimumFractionDigits: tickSize,
    maximumFractionDigits: tickSize,
  });
};

const fmtVolume = (value) => {
  const num = parseFloat(value);
  if (isNaN(num)) return "0.00";
  if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
  if (num >= 1e6) return (num / 1e6).toFixed(1) + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(2) + "K";
  return num.toFixed(2);
};

const splitSymbol = (symbol) => {
  if (!symbol) return { base: "", quote: "" };
  const upper = symbol.toUpperCase();
  const quoteRegex = /(USDT|BUSD|BTC|ETH|BNB|USDC|DAI)$/;
  const match = upper.match(quoteRegex);
  const quote = match ? match[1] : "USDT";
  const base = upper.replace(quoteRegex, "") || upper;
  return { base, quote };
};

const COIN_COLORS = {
  BTC: "#F7931A",
  ETH: "#627EEA",
  BNB: "#F3BA2F",
  SOL: "#14F195",
  ADA: "#0033AD",
  XRP: "#23292F",
  DOGE: "#C2A633",
};

// ─── Default / loading state ──────────────────────────────────────────────────
const DEFAULT_TICKER = {
  symbol: "",
  baseAsset: "",
  quoteAsset: "USDT",
  lastPrice: 0,
  priceChange: 0,
  priceChangePercent: 0,
  highPrice: 0,
  lowPrice: 0,
  volume: 0,
  quoteVolume: 0,
  tickSize: 2,
  stepSize: 2,
};

// ─── Component ────────────────────────────────────────────────────────────────
const BinanceTickerPanel = () => {
  const { currentSymbol } = useBinanceWebSocket();
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [ticker, setTicker] = useState(DEFAULT_TICKER);
  const [isLoading, setIsLoading] = useState(true);
  const panelRef = useRef(null);

  // ── 1. Fetch from API whenever symbol changes (gets tickSize from DB) ────────
  useEffect(() => {
    if (!currentSymbol) return;
    let cancelled = false;
    setIsLoading(true);

    getTickerForSymbol(currentSymbol)
      .then((res) => {
        if (cancelled) return;
        const d = res?.data?.result || res?.data;
        if (!d) return;
        const quoteRegex = /(USDT|BUSD|BTC|ETH|BNB|USDC|DAI)$/;
        const match = currentSymbol.toUpperCase().match(quoteRegex);
        const fallbackQuote = match ? match[1] : "USDT";
        const fallbackBase = currentSymbol.toUpperCase().replace(quoteRegex, "") || currentSymbol.toUpperCase();

        setTicker({
          symbol:             d.symbol            || currentSymbol.toUpperCase(),
          baseAsset:          d.baseAsset          || fallbackBase,
          quoteAsset:         d.quoteAsset         || fallbackQuote,
          lastPrice:          Number(d.lastPrice          || 0),
          priceChange:        Number(d.priceChange        || 0),
          priceChangePercent: Number(d.priceChangePercent || 0),
          highPrice:          Number(d.highPrice          || 0),
          lowPrice:           Number(d.lowPrice           || 0),
          volume:             Number(d.volume             || 0),
          quoteVolume:        Number(d.quoteVolume        || 0),
          tickSize:           Number(d.tickSize  ?? 2),
          stepSize:           Number(d.stepSize  ?? 2),
        });
      })
      .catch((err) => {
        if (!cancelled) console.warn("BinanceTickerPanel: API fetch failed", err);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [currentSymbol]);

  // ── 2. Live WebSocket stream for real-time price updates ─────────────────────
  //    Uses tickSize already set from the API fetch above.
  useEffect(() => {
    if (!currentSymbol) return;
    const ws = new WebSocket(
      `wss://stream.binance.com:9443/ws/${currentSymbol.toLowerCase()}@ticker`
    );

    ws.onmessage = (event) => {
      try {
        const d = JSON.parse(event.data);
        setTicker((prev) => ({
          ...prev,
          lastPrice:          parseFloat(d.c) || prev.lastPrice,
          priceChange:        parseFloat(d.p) || prev.priceChange,
          priceChangePercent: parseFloat(d.P) || prev.priceChangePercent,
          highPrice:          parseFloat(d.h) || prev.highPrice,
          lowPrice:           parseFloat(d.l) || prev.lowPrice,
          volume:             parseFloat(d.v) || prev.volume,
          quoteVolume:        parseFloat(d.q) || prev.quoteVolume,
        }));
      } catch { /* ignore */ }
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    };
  }, [currentSymbol]);

  // ── 3. Click outside closes PairSelector ──────────────────────────────────
  useEffect(() => {
    const onClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsSelectorOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // ── Derived values ─────────────────────────────────────────────────────────
  const { base: fallbackBase, quote: fallbackQuote } = splitSymbol(currentSymbol);
  const isPositive = ticker.priceChangePercent >= 0;
  const priceColor = isPositive ? "#0ECB81" : "#F6465D";
  const ts = ticker.tickSize; // decimal places for price
  const baseAssetDisplay = ticker.baseAsset || fallbackBase;
  const quoteAssetDisplay = ticker.quoteAsset || fallbackQuote;
  const coinColor = COIN_COLORS[baseAssetDisplay] || "#F0B90B";

  return (
    <div
      ref={panelRef}
      className="h-[60px] bg-[#0B0E11] border-b border-[#2B3139] flex items-center px-4 gap-3 text-white font-sans relative"
    >
      {/* ── Coin icon + Symbol (opens PairSelector) ──────────────────────── */}
      <div
        className="flex items-center gap-2 min-w-[140px] cursor-pointer hover:bg-[#1E2329] py-2 px-2 rounded transition-colors"
        onClick={() => setIsSelectorOpen((v) => !v)}
      >
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
          style={{ backgroundColor: coinColor }}
        >
          {ticker.baseAsset.charAt(0) || "?"}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-sm font-bold uppercase">
            {baseAssetDisplay}/{quoteAssetDisplay}
          </span>
          <ChevronDown
            size={14}
            className={`text-[#848E9C] transition-transform duration-200 ${
              isSelectorOpen ? "rotate-180 text-white" : ""
            }`}
          />
        </div>
      </div>

      {/* ── PairSelector dropdown ───────────────────────────────────────── */}
      <PairSelector
        isOpen={isSelectorOpen}
        onClose={() => setIsSelectorOpen(false)}
      />

      {/* ── Last price + % change ───────────────────────────────────────── */}
      <div className="flex flex-col justify-center min-w-[140px]">
        <div
          className="text-xl font-bold leading-tight tabular-nums"
          style={{ color: priceColor }}
        >
          {isLoading ? "—" : fmt(ticker.lastPrice, ts)}
        </div>
        <div className="flex items-center gap-1 text-[11px] leading-tight mt-0.5">
          <span style={{ color: priceColor }} className="font-medium tabular-nums">
            {isPositive && "+"}
            {ticker.priceChangePercent.toFixed(2)}%
          </span>
          <span style={{ color: priceColor }} className="font-medium tabular-nums">
            {isPositive && "+"}
            {fmt(ticker.priceChange, ts)}
          </span>
        </div>
      </div>

      {/* ── 24h stats ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-8 ml-4">
        <div className="flex flex-col">
          <span className="text-[10px] text-[#848E9C] font-medium uppercase tracking-tight">
            24h High
          </span>
          <span className="text-xs font-bold mt-0.5 tabular-nums">
            {isLoading ? "—" : fmt(ticker.highPrice, ts)}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] text-[#848E9C] font-medium uppercase tracking-tight">
            24h Low
          </span>
          <span className="text-xs font-bold mt-0.5 tabular-nums">
            {isLoading ? "—" : fmt(ticker.lowPrice, ts)}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] text-[#848E9C] font-medium uppercase tracking-tight">
            24h Volume ({baseAssetDisplay})
          </span>
          <span className="text-xs font-bold mt-0.5 tabular-nums">
            {fmtVolume(ticker.volume)}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] text-[#848E9C] font-medium uppercase tracking-tight">
            24h Volume ({quoteAssetDisplay})
          </span>
          <span className="text-xs font-bold mt-0.5 tabular-nums">
            {fmtVolume(ticker.quoteVolume)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BinanceTickerPanel;
