import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useBinanceWebSocket } from './BinanceWebSocketContext';
import { 
  getOpenTradeOrders, 
  getTradeOrderHistory, 
  cancelTradeOrder, 
  createSpotOrder,
  getMyTradesHistory
} from '../serviceApi/spot/Trade';
import { getPairBalances } from '../serviceApi/RegisterApi';
import { toast as sonnerToast } from 'sonner';

const TradingContext = createContext();

export const useTradingContext = () => {
    const context = useContext(TradingContext);
    if (!context) {
        throw new Error('useTradingContext must be used within a TradingProvider');
    }
    return context;
};

export const TradingProvider = ({ children }) => {
    const [selectedPrice, setSelectedPrice] = useState('');
    const [toasts, setToasts] = useState([]);
    const [openOrders, setOpenOrders] = useState([]);
    const [orderHistory, setOrderHistory] = useState([]);
    const [myTrades, setMyTrades] = useState([]);
    const [counts, setCounts] = useState({
        open: 0,
        history: 0,
        trades: 0
    });
    const [isLoading, setIsLoading] = useState(false);
    const [cancellingOrderIds, setCancellingOrderIds] = useState([]);
    const [balances, setBalances] = useState(null);

    const { tickerData, currentSymbol } = useBinanceWebSocket();
    const currentPriceStr = tickerData?.lastPrice || "0";
    const currentPrice = parseFloat(currentPriceStr);

    const fetchOpenOrders = useCallback(async () => {
        if (!currentSymbol) return;
        try {
            const res = await getOpenTradeOrders(currentSymbol);
            if (res.data.success) {
                const { data, count } = res.data.result;
                setOpenOrders(data || []);
                setCounts(prev => ({ ...prev, open: count || (data?.length || 0) }));
            }
        } catch (err) {
            console.error("Error fetching open orders:", err);
        }
    }, [currentSymbol]);

    const fetchOrderHistory = useCallback(async () => {
        if (!currentSymbol) return;
        try {
            const res = await getTradeOrderHistory({ symbol: currentSymbol });
            if (res.data.success) {
                const { data, count } = res.data.result;
                setOrderHistory(data || []);
                setCounts(prev => ({ ...prev, history: count || (data?.length || 0) }));
            }
        } catch (err) {
            console.error("Error fetching order history:", err);
        }
    }, [currentSymbol]);

    const fetchTradeHistory = useCallback(async () => {
        if (!currentSymbol) return;
        try {
            const res = await getMyTradesHistory({ symbol: currentSymbol });
            if (res.data.success) {
                const { data, count } = res.data.result;
                setMyTrades(data || []);
                setCounts(prev => ({ ...prev, trades: count || (data?.length || 0) }));
            }
        } catch (err) {
            console.error("Error fetching trade history:", err);
        }
    }, [currentSymbol]);

    const fetchBalances = useCallback(async () => {
        if (!currentSymbol) return;
        
        // Convert symbols like BTCUSDT to BTC/USDT if needed, 
        // but getPairBalances might expect standard pair format
        // Based on PlaceOrder.jsx, it uses fullPair which is "BASE/QUOTE"
        
        // Let's try to derive base/quote from currentSymbol
        // In PlaceOrder.jsx, it uses a regex to split.
        
        const quoteRegex = /(USDT|BUSD|BTC|ETH|BNB|USDC|DAI)$/;
        const upperSymbol = currentSymbol.toUpperCase();
        const match = upperSymbol.match(quoteRegex);
        
        const base = upperSymbol.replace(quoteRegex, "") || upperSymbol;
        const quote = match ? match[1] : 'USDT';
        const fullPair = `${base}/${quote}`;

        try {
            const response = await getPairBalances(fullPair);
            if (response.data.success) {
                setBalances(response.data.result);
            }
        } catch (error) {
            console.error("Error fetching pair balances:", error);
        }
    }, [currentSymbol]);

    useEffect(() => {
        fetchOpenOrders();
        fetchOrderHistory();
        fetchTradeHistory();
        fetchBalances();
    }, [fetchOpenOrders, fetchOrderHistory, fetchTradeHistory, fetchBalances]);

    const addToast = useCallback((message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3000);
    }, []);

    const selectPrice = useCallback((price) => {
        const cleanPrice = price.toString().replace(/,/g, '').trim();
        setSelectedPrice(cleanPrice);
    }, []);

    const placeOrder = useCallback(async (orderData) => {
        setIsLoading(true);
        try {
            const res = await createSpotOrder(orderData);
            if (res.data.success) {
                sonnerToast.success(res.data.message || "Order placed successfully");
                // Refresh all relevant data
                fetchOpenOrders();
                fetchOrderHistory();
                fetchTradeHistory();
                fetchBalances();
                return res.data;
            }
        } catch (err) {
            const msg = err.response?.data?.error || err.response?.data?.message || "Order failed";
            sonnerToast.error(msg);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [fetchOpenOrders]);

    const cancelOrder = useCallback(async (orderId, symbol) => {
        try {
            setCancellingOrderIds(prev => [...prev, orderId]);
            const res = await cancelTradeOrder({ orderId, symbol });
            if (res.data.success) {
                sonnerToast.success("Order cancelled");
                fetchOpenOrders();
                fetchOrderHistory();
                fetchBalances();
            }
        } catch (err) {
            sonnerToast.error(err.response?.data?.error || "Cancellation failed");
        } finally {
            setCancellingOrderIds(prev => prev.filter(id => id !== orderId));
        }
    }, [fetchOpenOrders, fetchOrderHistory, fetchBalances]);

    return (
        <TradingContext.Provider value={{
            selectedPrice,
            openOrders,
            orderHistory,
            myTrades,
            counts,
            toasts,
            isLoading,
            cancellingOrderIds,
            balances,
            selectPrice,
            placeOrder,
            cancelOrder,
            fetchOpenOrders,
            fetchOrderHistory,
            fetchTradeHistory,
            fetchBalances,
            addToast
        }}>
            {children}
            {/* Toast Container */}
            <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`px-4 py-3 rounded shadow-2xl text-white text-sm font-medium animate-in slide-in-from-right-full duration-300 pointer-events-auto ${toast.type === 'success' ? 'bg-[#02C076]' :
                            toast.type === 'error' ? 'bg-[#F6465D]' : 'bg-[#2B3139]'
                            }`}
                    >
                        {toast.message}
                    </div>
                ))}
            </div>
        </TradingContext.Provider>
    );
};
