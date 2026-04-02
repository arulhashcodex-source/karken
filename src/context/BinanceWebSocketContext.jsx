import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

const BinanceWebSocketContext = createContext(null);

export const useBinanceWebSocket = () => {
  const context = useContext(BinanceWebSocketContext);
  if (!context) {
    throw new Error(
      "useBinanceWebSocket must be used within BinanceWebSocketProvider",
    );
  }
  return context;
};

export const BinanceWebSocketProvider = ({
  children,
  initialSymbol = "btcusdt",
}) => {
  const [currentSymbol, setCurrentSymbol] = useState(initialSymbol);
  const [tickerData, setTickerData] = useState({
    symbol: currentSymbol.toUpperCase(),
    lastPrice: "0.00",
    priceChange: "0.00",
    priceChangePercent: "0.00",
    highPrice: "0.00",
    lowPrice: "0.00",
    volume: "0.00",
    quoteVolume: "0.00",
    isConnected: false,
  });

  const wsRef = React.useRef(null);
  const activeSymbolRef = React.useRef(initialSymbol);

  const connectWebSocket = useCallback((symbol) => {
    // Close previous connection immediately
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.close();
    }

    // Update active symbol to track which subscription is current
    activeSymbolRef.current = symbol.toLowerCase();

    // Binance WebSocket URL for 24hr ticker
    const wsUrl = `wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@ticker`;

    const websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
      console.log(`Binance WebSocket Connected for ${symbol}`);
      // Only update if this is still the active symbol
      if (activeSymbolRef.current === symbol.toLowerCase()) {
        setTickerData((prev) => ({ ...prev, isConnected: true }));
      }
    };

    websocket.onmessage = (event) => {
      try {
        // Only process if this WebSocket is still the active one
        if (activeSymbolRef.current !== symbol.toLowerCase()) {
          return;
        }

        const data = JSON.parse(event.data);

        setTickerData({
          symbol: data.s || symbol.toUpperCase(),
          lastPrice: parseFloat(data.c).toFixed(2),
          priceChange: parseFloat(data.p).toFixed(2),
          priceChangePercent: parseFloat(data.P).toFixed(2),
          highPrice: parseFloat(data.h).toFixed(2),
          lowPrice: parseFloat(data.l).toFixed(2),
          volume: parseFloat(data.v).toFixed(2),
          quoteVolume: parseFloat(data.q).toFixed(2),
          isConnected: true,
        });
      } catch (error) {
        console.error("Error parsing WebSocket data:", error);
      }
    };

    websocket.onerror = (error) => {
      console.error("WebSocket error:", error);
      if (activeSymbolRef.current === symbol.toLowerCase()) {
        setTickerData((prev) => ({ ...prev, isConnected: false }));
      }
    };

    websocket.onclose = () => {
      console.log(`WebSocket disconnected for ${symbol}`);
      if (activeSymbolRef.current === symbol.toLowerCase()) {
        setTickerData((prev) => ({ ...prev, isConnected: false }));
      }
    };

    wsRef.current = websocket;

    return websocket;
  }, []);

  useEffect(() => {
    connectWebSocket(currentSymbol);

    return () => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, [currentSymbol, connectWebSocket]);

  const changeSymbol = useCallback((newSymbol) => {
    const cleanSymbol = newSymbol.toLowerCase().replace("/", "");

    // Immediate reset to prevent flickering from old data
    setTickerData((prev) => ({
      ...prev,
      symbol: cleanSymbol.toUpperCase(),
      lastPrice: "0.00",
      priceChange: "0.00",
      priceChangePercent: "0.00",
      highPrice: "0.00",
      lowPrice: "0.00",
      volume: "0.00",
      quoteVolume: "0.00",
      isConnected: false,
    }));

    setCurrentSymbol(cleanSymbol);
  }, []);

  return (
    <BinanceWebSocketContext.Provider
      value={{ tickerData, currentSymbol, changeSymbol }}
    >
      {children}
    </BinanceWebSocketContext.Provider>
  );
};
