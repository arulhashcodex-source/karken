import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useBinanceWebSocket } from "./BinanceWebSocketContext";

const BinanceOrderBookContext = createContext(null);

export const useBinanceOrderBook = () => {
  const context = useContext(BinanceOrderBookContext);
  if (!context) {
    throw new Error(
      "useBinanceOrderBook must be used within BinanceOrderBookProvider",
    );
  }
  return context;
};

export const BinanceOrderBookProvider = ({ children, depth = 20 }) => {
  const { currentSymbol } = useBinanceWebSocket();
  const [orderBook, setOrderBook] = useState({
    bids: [], // Buy orders (green)
    asks: [], // Sell orders (red)
    lastUpdateId: 0,
    isConnected: false,
  });

  const wsRef = React.useRef(null);
  const activeSymbolRef = React.useRef(null);

  const connectWebSocket = useCallback(
    (symbol) => {
      // Close previous connection immediately
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }

      // Update active symbol to track which subscription is current
      activeSymbolRef.current = symbol.toLowerCase();

      // Binance WebSocket URL for depth updates
      const wsUrl = `wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@depth20@1000ms`;

      console.log(`[OrderBook] Connecting for ${symbol}:`, wsUrl);
      const websocket = new WebSocket(wsUrl);

      websocket.onopen = () => {
        console.log(`✅ [OrderBook] Connected for ${symbol}`);
        // Only update if this is still the active symbol
        if (activeSymbolRef.current === symbol.toLowerCase()) {
          setOrderBook((prev) => ({
            ...prev,
            isConnected: true,
            bids: [],
            asks: [],
          }));
        }
      };

      websocket.onmessage = (event) => {
        try {
          // Only process if this WebSocket is still the active one
          if (activeSymbolRef.current !== symbol.toLowerCase()) {
            return;
          }

          const data = JSON.parse(event.data);

          // Process bids and asks
          const bids = data.bids
            ? data.bids.slice(0, depth).map(([price, quantity]) => ({
                price: parseFloat(price),
                quantity: parseFloat(quantity),
                total: 0,
              }))
            : [];

          const asks = data.asks
            ? data.asks.slice(0, depth).map(([price, quantity]) => ({
                price: parseFloat(price),
                quantity: parseFloat(quantity),
                total: 0,
              }))
            : [];

          // Calculate cumulative totals
          let bidTotal = 0;
          bids.forEach((bid) => {
            bidTotal += bid.quantity;
            bid.total = bidTotal;
          });

          let askTotal = 0;
          asks.forEach((ask) => {
            askTotal += ask.quantity;
            ask.total = askTotal;
          });

          setOrderBook({
            bids: bids.reverse(),
            asks: asks,
            lastUpdateId: data.u || 0,
            isConnected: true,
          });
        } catch (error) {
          console.error("❌ [OrderBook] Error parsing data:", error);
        }
      };

      websocket.onerror = (error) => {
        console.error("❌ [OrderBook] WebSocket error:", error);
        if (activeSymbolRef.current === symbol.toLowerCase()) {
          setOrderBook((prev) => ({ ...prev, isConnected: false }));
        }
      };

      websocket.onclose = () => {
        console.log(`🔌 [OrderBook] Disconnected for ${symbol}`);
        if (activeSymbolRef.current === symbol.toLowerCase()) {
          setOrderBook((prev) => ({ ...prev, isConnected: false }));
        }
      };

      wsRef.current = websocket;
      return websocket;
    },
    [depth],
  );

  useEffect(() => {
    // Immediate reset of order book to prevent flickering from old data
    setOrderBook({
      bids: [],
      asks: [],
      lastUpdateId: 0,
      isConnected: false,
    });

    connectWebSocket(currentSymbol);

    return () => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, [currentSymbol, connectWebSocket]);

  return (
    <BinanceOrderBookContext.Provider value={{ orderBook }}>
      {children}
    </BinanceOrderBookContext.Provider>
  );
};
