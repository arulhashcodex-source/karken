// Binance Datafeed for TradingView Chart
// Connects to Binance REST API for historical data and WebSocket for real-time updates

const configurationData = {
    supported_resolutions: ['1', '3', '5', '15', '30', '60', '120', '240', '1D', '1W', '1M'],
    exchanges: [
        { value: 'Binance', name: 'Binance', desc: 'Binance Exchange' },
    ],
    symbols_types: [
        { name: 'crypto', value: 'crypto' },
    ],
};

// Map TradingView resolutions to Binance intervals
const resolutionMap = {
    '1': '1m',
    '3': '3m',
    '5': '5m',
    '15': '15m',
    '30': '30m',
    '60': '1h',
    '120': '2h',
    '240': '4h',
    '1D': '1d',
    '1W': '1w',
    '1M': '1M',
};

// WebSocket connection for real-time updates
let ws = null;
let subscribers = {};

const connectWebSocket = (symbol, interval, onRealtimeCallback) => {
    const streamName = `${symbol.toLowerCase()}@kline_${interval}`;

    if (ws) {
        ws.close();
    }

    ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streamName}`);

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        const kline = data.k;

        const bar = {
            time: kline.t,
            open: parseFloat(kline.o),
            high: parseFloat(kline.h),
            low: parseFloat(kline.l),
            close: parseFloat(kline.c),
            volume: parseFloat(kline.v),
        };

        onRealtimeCallback(bar);
    };

    ws.onerror = (error) => {
        console.error('[Datafeed] WebSocket error:', error);
    };

    ws.onclose = () => {
        console.log('[Datafeed] WebSocket closed');
    };
};

export default {
    onReady: (callback) => {
        console.log('[Datafeed] onReady called');
        setTimeout(() => callback(configurationData));
    },

    searchSymbols: (userInput, exchange, symbolType, onResultReadyCallback) => {
        console.log('[Datafeed] searchSymbols called');
        onResultReadyCallback([]);
    },

    resolveSymbol: (symbolName, onSymbolResolvedCallback, onResolveErrorCallback) => {
        console.log('[Datafeed] resolveSymbol called for:', symbolName);

        const symbolInfo = {
            ticker: symbolName,
            name: symbolName,
            description: symbolName,
            type: 'crypto',
            session: '24x7',
            timezone: 'Etc/UTC',
            exchange: 'Binance',
            minmov: 1,
            pricescale: 100, // Assuming a default for now, could be dynamic
            has_intraday: true,
            has_weekly_and_monthly: true,
            supported_resolutions: configurationData.supported_resolutions,
            volume_precision: 2,
            data_status: 'streaming',
        };

        setTimeout(() => onSymbolResolvedCallback(symbolInfo), 0);
    },

    getBars: async (symbolInfo, resolution, periodParams, onHistoryCallback, onErrorCallback) => {
        console.log('[Datafeed] getBars called for:', symbolInfo.name, resolution);

        const { from, to, firstDataRequest } = periodParams;
        const interval = resolutionMap[resolution] || '1m';
        const symbol = symbolInfo.name;

        try {
            // Fetch historical data from Binance REST API
            const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&startTime=${from * 1000}&endTime=${to * 1000}&limit=1000`;

            const response = await fetch(url);
            const data = await response.json();

            if (!Array.isArray(data) || data.length === 0) {
                onHistoryCallback([], { noData: true });
                return;
            }

            const bars = data.map(kline => ({
                time: kline[0],
                open: parseFloat(kline[1]),
                high: parseFloat(kline[2]),
                low: parseFloat(kline[3]),
                close: parseFloat(kline[4]),
                volume: parseFloat(kline[5]),
            }));

            console.log(`[Datafeed] Loaded ${bars.length} bars`);
            onHistoryCallback(bars, { noData: false });
        } catch (error) {
            console.error('[Datafeed] Error fetching bars:', error);
            onErrorCallback(error);
        }
    },

    subscribeBars: (symbolInfo, resolution, onRealtimeCallback, subscriberUID, onResetCacheNeededCallback) => {
        console.log('[Datafeed] subscribeBars called for:', symbolInfo.name, resolution);

        const interval = resolutionMap[resolution] || '1m';
        const symbol = symbolInfo.name;

        subscribers[subscriberUID] = { symbol, interval, callback: onRealtimeCallback };

        // Connect to WebSocket for real-time updates
        connectWebSocket(symbol, interval, onRealtimeCallback);
    },

    unsubscribeBars: (subscriberUID) => {
        console.log('[Datafeed] unsubscribeBars called for:', subscriberUID);
        delete subscribers[subscriberUID];

        if (Object.keys(subscribers).length === 0 && ws) {
            ws.close();
            ws = null;
        }
    },
};
