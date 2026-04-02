import axiosInstance from "../BaseUrl";



export const getOrderBook = async (data) => {
    try {
        const response = await axiosInstance.get("/binance/spot/order-book", { params: data });
        return response;
    } catch (error) {
        console.error("Error fetching order book:", error);
        throw error;
    }
};


export const getMarketDataForSpot = async (data) => {
    try {
        const response = await axiosInstance.get("/binance/spot/market-data", { params: data });
        return response;
    } catch (error) {
        console.error("Error fetching market data:", error);
        throw error;
    }
};


export const getExchangeInfo = async () => {
    try {
        // Try to get from backend first if available
        try {
            const response = await axiosInstance.get("/binance/spot/exchange-info");
            return response;
        } catch {
            // Fallback to Binance public API if backend doesn't have it
            const response = await fetch('https://api.binance.com/api/v3/exchangeInfo');
            const data = await response.json();
            return { data: data };
        }
    } catch (error) {
        console.error("Error fetching exchange info:", error);
        throw error;
    }
};

export const getAllPairsData = async () => {
    try {
        // Try backend first
        try {
            const response = await axiosInstance.get("/binance/spot/all-pairs");
            return response;
        } catch {
            // Fallback to Binance public API
            const response = await fetch('https://api.binance.com/api/v3/ticker/24hr');
            const data = await response.json();
            return { data: data };
        }
    } catch (error) {
        console.error("Error fetching all pairs data:", error);
        throw error;
    }
};


export const getTickerForSymbol = async (symbol) => {
    try {
        const response = await axiosInstance.get("/binance/spot/ticker", {
            params: { symbol: symbol.toUpperCase() },
        });
        return response;
    } catch (error) {
        console.error("Error fetching ticker for symbol:", error);
        throw error;
    }
};

export const createSpotOrder = async (orderData) => {
    try {
        const response = await axiosInstance.post(
            "/binance/create-trade-order",
            orderData
        );
        return response;
    } catch (error) {
        console.error("Error creating trade order:", error);
        throw error;
    }
};

export const getOpenTradeOrders = async (symbol) => {
    try {
        const response = await axiosInstance.get("/binance/get-open-trade-order", {
            params: { symbol: symbol.toUpperCase() }
        });
        return response;
    } catch (error) {
        console.error("Error fetching open orders:", error);
        throw error;
    }
};

export const getTradeOrderHistory = async (params) => {
    try {
        const response = await axiosInstance.get("/binance/get-trade-order-history", { params });
        return response;
    } catch (error) {
        console.error("Error fetching order history:", error);
        throw error;
    }
};

export const getMyTradesHistory = async (params) => {
    try {
        const response = await axiosInstance.get("/binance/get-my-trades-history", { params });
        return response;
    } catch (error) {
        console.error("Error fetching trade history:", error);
        throw error;
    }
};

export const cancelTradeOrder = async (data) => {
    try {
        const response = await axiosInstance.post("/binance/cancel-trade-order", data);
        return response;
    } catch (error) {
        console.error("Error cancelling order:", error);
        throw error;
    }
};
