import React, { useMemo, useState, useRef, useLayoutEffect, useEffect } from "react";
import { ChevronDown, MoreHorizontal } from "lucide-react";
import { useBinanceOrderBook } from "../../context/BinanceOrderBookContext";
import { useTradingContext } from "../../context/TradingContext";
import { useBinanceWebSocket } from "../../context/BinanceWebSocketContext";
import { getTickerForSymbol } from "../../serviceApi/spot/Trade";
import CandlestickLoader from "../../components/common/CandlestickLoader";

const OrderBook = () => {
  // Get real-time order book data from WebSocket context
  const { orderBook } = useBinanceOrderBook();
  const { selectPrice } = useTradingContext();
  const { currentSymbol } = useBinanceWebSocket();

  const { bids, asks, isConnected } = orderBook;

  // Symbol precision — fetched from API (same as BinanceTickerPanel & Market.jsx)
  const [symbolInfo, setSymbolInfo] = useState(() => {
    const quoteRegex = /(USDT|BUSD|BTC|ETH|BNB|USDC|DAI)$/;
    const upperSymbol = currentSymbol.toUpperCase();
    const match = upperSymbol.match(quoteRegex);
    return {
      baseAsset: upperSymbol.replace(quoteRegex, "") || upperSymbol,
      quoteAsset: match ? match[1] : "USDT",
      tickSize: 2,
      stepSize: 2,
    };
  });

  useEffect(() => {
    if (!currentSymbol) return;
    let cancelled = false;
    getTickerForSymbol(currentSymbol)
      .then((res) => {
        if (cancelled) return;
        const d = res?.data?.result || res?.data;
        if (!d) return;

        const quoteRegex = /(USDT|BUSD|BTC|ETH|BNB|USDC|DAI)$/;
        const upperSymbol = currentSymbol.toUpperCase();
        const match = upperSymbol.match(quoteRegex);
        const fallbackQuote = match ? match[1] : "USDT";
        const fallbackBase = upperSymbol.replace(quoteRegex, "") || upperSymbol;

        setSymbolInfo({
          baseAsset:  d.baseAsset  || fallbackBase,
          quoteAsset: d.quoteAsset || fallbackQuote,
          tickSize:   Number(d.tickSize  ?? 2),
          stepSize:   Number(d.stepSize  ?? 2),
        });
      })
      .catch(() => { /* keep defaults on error */ });
    return () => { cancelled = true; };
  }, [currentSymbol]);

  const { baseAsset, quoteAsset, tickSize, stepSize } = symbolInfo;

  // View mode: 'both', 'asks', 'bids'
  const [viewMode, setViewMode] = useState("both");

  // Format price using tickSize from API (matches Market.jsx pattern)
  const formatPrice = (price) =>
    Number(price).toLocaleString(undefined, {
      minimumFractionDigits: tickSize,
      maximumFractionDigits: tickSize,
    });

  // Format quantity using stepSize from API
  const formatQuantity = (quantity) =>
    Number(quantity).toLocaleString(undefined, {
      minimumFractionDigits: stepSize,
      maximumFractionDigits: stepSize,
    });

  // Total is price × quantity in quote asset — use tickSize for consistency
  const formatTotal = (total) =>
    Number(total).toLocaleString(undefined, {
      minimumFractionDigits: tickSize,
      maximumFractionDigits: tickSize,
    });

  // Max cumulative total across bids + asks — drives the depth bar widths
  const maxTotal = useMemo(() => {
    const maxBid = bids.length > 0 ? bids[bids.length - 1].total : 0;
    const maxAsk = asks.length > 0 ? asks[asks.length - 1].total : 0;
    return Math.max(maxBid, maxAsk);
  }, [bids, asks]);

  // Current price (highest bid)
  const currentPrice = bids.length > 0 ? bids[0].price : 0;
  const ROW_HEIGHT = 20; // px — must match row CSS height

  // row resize

  const listRef = useRef(null);
  const [visibleRows, setVisibleRows] = useState(0);

  useLayoutEffect(() => {
    if (!listRef.current) return;

    const update = () => {
      const height = listRef.current.clientHeight;
      setVisibleRows(Math.floor(height / ROW_HEIGHT));
    };

    update();

    const ro = new ResizeObserver(update);
    ro.observe(listRef.current);

    return () => ro.disconnect();
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#0B0E11] text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 min-h-[40px]">
        <div className="flex items-center gap-2">
          {/* View Mode Icons */}
          <div className="flex items-center bg-[#1E2329]/30 rounded p-0.5">
            <button
              onClick={() => setViewMode("both")}
              className={`p-1 rounded transition-colors ${viewMode === "both" ? "bg-[#2B3139]" : "hover:bg-[#2B3139]/50"}`}
              title="Standard View"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className={
                  viewMode === "both" ? "text-white" : "text-[#848E9C]"
                }
              >
                <path
                  d="M4 6h16M4 12h16M4 18h16"
                  strokeDasharray="0 4"
                  strokeLinecap="round"
                />
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="4"
                  rx="1"
                  fill="#F6465D"
                  stroke="none"
                  opacity="0.8"
                />
                <rect
                  x="3"
                  y="16"
                  width="18"
                  height="4"
                  rx="1"
                  fill="#0ECB81"
                  stroke="none"
                  opacity="0.8"
                />
              </svg>
            </button>
            <button
              onClick={() => setViewMode("asks")}
              className={`p-1 rounded transition-colors ${viewMode === "asks" ? "bg-[#2B3139]" : "hover:bg-[#2B3139]/50"}`}
              title="Asks Only"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className={
                  viewMode === "asks" ? "text-white" : "text-[#848E9C]"
                }
              >
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="16"
                  rx="1"
                  fill="#F6465D"
                  stroke="none"
                  opacity="0.8"
                />
              </svg>
            </button>
            <button
              onClick={() => setViewMode("bids")}
              className={`p-1 rounded transition-colors ${viewMode === "bids" ? "bg-[#2B3139]" : "hover:bg-[#2B3139]/50"}`}
              title="Bids Only"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className={
                  viewMode === "bids" ? "text-white" : "text-[#848E9C]"
                }
              >
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="16"
                  rx="1"
                  fill="#0ECB81"
                  stroke="none"
                  opacity="0.8"
                />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-[#848E9C] hover:text-white cursor-pointer ml-2">
            <span>0.1</span>
            <ChevronDown size={12} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isConnected ? (
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0ECB81] animate-pulse" />
              <span className="text-[10px] text-[#0ECB81] font-medium tracking-tight">
                Live
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F6465D]" />
              <span className="text-[10px] text-[#F6465D] font-medium">
                Offline
              </span>
            </div>
          )}
          <button className="text-[#848E9C] hover:text-white transition-colors">
            <MoreHorizontal size={14} />
          </button>
        </div>
      </div>

      {/* Column Headers */}
      <div className="flex justify-between text-[11px] text-[#848E9C] px-3 pb-1 font-medium">
        <span className="w-[33%] text-left uppercase text-[10px]">
          Price ({quoteAsset})
        </span>
        <span className="w-[33%] text-right uppercase text-[10px]">
          Amount ({baseAsset})
        </span>
        <span className="w-[33%] text-right uppercase text-[10px]">
          Total ({quoteAsset})
        </span>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col text-[12px] font-medium">
        {/* Asks (Sell Orders - Red) */}
        {(viewMode === "both" || viewMode === "asks") && (
          <div
            ref={listRef}
            className={`overflow-y-hidden  flex glass-scroll flex-col-reverse ${viewMode === "asks" ? "flex-1" : "flex-1"}`}
          >
            {asks.length > 0 ? (
              // asks.slice(0, viewMode === 'asks' ? 30 : 15).map((ask, index) => {

              asks.slice(0, visibleRows).map((ask, index) => {
                const percentage =
                  maxTotal > 0 ? (ask.total / maxTotal) * 100 : 0;
                return (
                  <div
                    key={`ask-${index}-${ask.price}`}
                    onClick={() => selectPrice(ask.price)}
                    className="relative flex justify-between  h-[20px] leading-[20px] px-3 py-0.5 hover:bg-[#1E2329]/50 transition-colors group cursor-pointer"
                  >
                    {/* Background bar */}
                    <div
                      className="absolute  right-0 top-0 bottom-0 bg-[#F6465D]/15 transition-all duration-700 ease-in-out pointer-events-none"
                      style={{ width: `${percentage}%` }}
                    />

                    {/* Content */}
                    <span className="w-[33%] text-left text-[#F6465D] z-10 tabular-nums">
                      {formatPrice(ask.price)}
                    </span>
                    <span className="w-[33%] text-right text-[#EAECEF] z-10 tabular-nums font-normal">
                      {formatQuantity(ask.quantity)}
                    </span>
                    <span className="w-[33%] text-right text-[#EAECEF] z-10 tabular-nums font-normal">
                      {formatTotal(ask.total)}
                    </span>
                  </div>
                );
              })
            ) : (
              <CandlestickLoader />
            )}
          </div>
        )}

        {/* Current Price Divider */}
        {viewMode === "both" && (
          <div className="px-3 py-3 bg-[#1E2329]/20 border-y border-[#1E2329]/30 my-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[18px] font-bold text-[#EAECEF] tabular-nums tracking-tight">
                {currentPrice > 0 ? formatPrice(currentPrice) : "---"}
              </span>
              <span className="text-[11px] text-[#848E9C] font-normal">
                ≈ {currentPrice > 0 ? formatPrice(currentPrice * 1.0) : "---"}{" "}
                USD
              </span>
            </div>
          </div>
        )}

        {/* Bids (Buy Orders - Green) */}
        {(viewMode === "both" || viewMode === "bids") && (
          <div
            className={`overflow-y-hidden  glass-scroll ${viewMode === "bids" ? "flex-1" : "flex-1"}`}
          >
            {bids.length > 0 ? (
              // bids.slice(0, viewMode === 'bids' ? 30 : 15).map((bid, index) => {

              bids.slice(0, visibleRows).map((bid, index) => {
                const percentage =
                  maxTotal > 0 ? (bid.total / maxTotal) * 100 : 0;
                return (
                  <div
                    key={`bid-${index}-${bid.price}`}
                    onClick={() => selectPrice(bid.price)}
                    className="relative flex justify-between px-3  h-[20px] leading-[20px] py-0.5 hover:bg-[#1E2329]/50 transition-colors group cursor-pointer"
                  >
                    {/* Background bar */}
                    <div
                      className="absolute right-0 top-0 bottom-0 bg-[#0ECB81]/15 transition-all duration-700 ease-in-out pointer-events-none"
                      style={{ width: `${percentage}%` }}
                    />

                    {/* Content */}
                    <span className="w-[33%] text-left text-[#0ECB81] z-10 tabular-nums">
                      {formatPrice(bid.price)}
                    </span>
                    <span className="w-[33%] text-right text-[#EAECEF] z-10 tabular-nums font-normal">
                      {formatQuantity(bid.quantity)}
                    </span>
                    <span className="w-[33%] text-right text-[#EAECEF] z-10 tabular-nums font-normal">
                      {formatTotal(bid.total)}
                    </span>
                  </div>
                );
              })
            ) : (
              <CandlestickLoader />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderBook;
