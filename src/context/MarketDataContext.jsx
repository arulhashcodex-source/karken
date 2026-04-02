import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  processExchangeInfo,
  formatPriceForSymbol,
  formatPriceSmart,
  formatPriceFixed6,
  cacheTickSize,
} from "../utils/priceFormatter";
import { getExchangeInfo } from "../serviceApi/spot/Trade";

const MarketDataContext = createContext();

export const useMarketData = () => useContext(MarketDataContext);

export const MarketDataProvider = ({ children }) => {
  const [marketData, setMarketData] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [exchangeInfoLoaded, setExchangeInfoLoaded] = useState(false);
  const wsRef = useRef(null);
  const marketDataRef = useRef({}); // Store data in ref for performance, update state throttled

  // Fetch exchange info with tick sizes first
  useEffect(() => {
    const fetchExchangeInfo = async () => {
      try {
        console.log("[MarketData] Fetching exchange info with tick sizes...");
        const response = await getExchangeInfo();
        processExchangeInfo(response.data);
        setExchangeInfoLoaded(true);
        console.log("[MarketData] Exchange info loaded successfully");
      } catch (error) {
        console.error("Failed to fetch exchange info:", error);
        // Continue anyway - will fallback to default formatting
        setExchangeInfoLoaded(true);
      }
    };

    fetchExchangeInfo();
  }, []);

  // Fetch initial snapshot
  useEffect(() => {
    const fetchSnapshot = async () => {
      try {
        const response = await fetch(
          "https://api.binance.com/api/v3/ticker/24hr",
        );
        const data = await response.json();
        const snapshot = {};
        data.forEach((item) => {
          snapshot[item.symbol] = {
            symbol: item.symbol,
            rawPrice: parseFloat(item.lastPrice),
            price: formatPriceSmart(item.lastPrice), // Smart format: 6 decimals if < 1, else 2
            priceFixed6: formatPriceFixed6(item.lastPrice), // Always 6 decimals
            change: parseFloat(item.priceChangePercent).toFixed(2),
            volume: parseFloat(item.quoteVolume).toFixed(2),
            high: parseFloat(item.highPrice).toFixed(2),
            low: parseFloat(item.lowPrice).toFixed(2),
          };
        });
        marketDataRef.current = snapshot;
        setMarketData(snapshot);
      } catch (error) {
        console.error("Failed to fetch market snapshot", error);
      }
    };

    fetchSnapshot();
  }, []);

  // Connect to WebSocket
  useEffect(() => {
    const connect = () => {
      // !miniTicker@arr provides updates for all pairs
      const ws = new WebSocket(
        "wss://stream.binance.com:9443/ws/!miniTicker@arr",
      );

      ws.onopen = () => {
        console.log("[MarketData] WebSocket Connected");
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (Array.isArray(data)) {
            data.forEach((ticker) => {
              const symbol = ticker.s;
              const rawPrice = parseFloat(ticker.c);
              marketDataRef.current[symbol] = {
                symbol: symbol,
                rawPrice: rawPrice,
                price: formatPriceSmart(rawPrice), // Smart format
                priceFixed6: formatPriceFixed6(rawPrice), // Fixed 6 decimals
                priceForSymbol: formatPriceForSymbol(rawPrice, symbol), // Using tick size if available
                change: (
                  ((parseFloat(ticker.c) - parseFloat(ticker.o)) /
                    parseFloat(ticker.o)) *
                  100
                ).toFixed(2),
                volume: parseFloat(ticker.q).toFixed(2), // q is quote volume
                high: parseFloat(ticker.h).toFixed(2),
                low: parseFloat(ticker.l).toFixed(2),
              };
            });
          }
        } catch (error) {
          console.error("[MarketData] WS Error parsing:", error);
        }
      };

      ws.onclose = () => {
        console.log("[MarketData] WebSocket Disconnected. Reconnecting...");
        setIsConnected(false);
        setTimeout(connect, 5000);
      };

      ws.onerror = (err) => {
        console.error("[MarketData] WebSocket Error:", err);
        ws.close();
      };

      wsRef.current = ws;
    };

    connect();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Throttle updates to state to prevent freezing UI
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketData({ ...marketDataRef.current });
    }, 1000); // Update UI every 1 second

    return () => clearInterval(interval);
  }, []);

  // Helper to get formatted array for UI
  const getFormattedMarketData = (quoteAsset = "USDT") => {
    return Object.values(marketData)
      .filter((item) => item.symbol.endsWith(quoteAsset))
      .map((item) => ({
        ...item,
        baseAsset: item.symbol.replace(quoteAsset, ""),
        quoteAsset: quoteAsset,
      }));
  };

  return (
    <MarketDataContext.Provider
      value={{
        marketData,
        isConnected,
        exchangeInfoLoaded,
        getFormattedMarketData,
        formatPriceForSymbol,
        formatPriceSmart,
        formatPriceFixed6,
      }}
    >
      {children}
    </MarketDataContext.Provider>
  );
};
