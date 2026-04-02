
const tickSizeCache = {};

export const getDecimalPlaces = (tickSize) => {
    if (!tickSize) return 8; // Default fallback
    const str = tickSize.toString();
    if (str.includes('e') || str.includes('E')) {
        // Scientific notation
        return Math.abs(Math.floor(Math.log10(parseFloat(tickSize))));
    }
    const parts = str.split('.');
    return parts.length > 1 ? parts[1].length : 0;
};


export const formatPriceByTickSize = (price, tickSize = '0.01') => {
    try {
        const numPrice = parseFloat(price);
        if (isNaN(numPrice)) return '0.00';

        const decimals = getDecimalPlaces(tickSize);

        // For very small prices (< 1), use at least 6 decimals
        if (numPrice > 0 && numPrice < 1) {
            return numPrice.toFixed(Math.max(6, decimals));
        }

        // For other prices, use tick size decimals or minimum 2
        return numPrice.toFixed(Math.max(2, decimals));
    } catch (error) {
        console.error('Error formatting price:', error);
        return '0.00';
    }
};


export const formatPriceFixed6 = (price) => {
    try {
        const numPrice = parseFloat(price);
        if (isNaN(numPrice)) return '0.000000';
        return numPrice.toFixed(6);
    } catch (error) {
        console.error('Error formatting price:', error);
        return '0.000000';
    }
};


export const formatPriceSmart = (price) => {
    try {
        const numPrice = parseFloat(price);
        if (isNaN(numPrice)) return '0.00';

        if (numPrice < 1) {
            return numPrice.toFixed(6);
        }
        return numPrice.toFixed(2);
    } catch (error) {
        console.error('Error formatting price:', error);
        return '0.00';
    }
};


export const formatQuantityByStepSize = (quantity, stepSize = '1') => {
    try {
        const numQuantity = parseFloat(quantity);
        if (isNaN(numQuantity)) return '0';

        const decimals = getDecimalPlaces(stepSize);
        return numQuantity.toFixed(decimals);
    } catch (error) {
        console.error('Error formatting quantity:', error);
        return '0';
    }
};

export const getCachedTickSize = (symbol) => {
    return tickSizeCache[symbol?.toUpperCase()] || null;
};

export const cacheTickSize = (symbol, tickSize, stepSize = null) => {
    const upperSymbol = symbol?.toUpperCase();
    if (upperSymbol) {
        tickSizeCache[upperSymbol] = {
            tickSize,
            stepSize,
            priceDecimals: getDecimalPlaces(tickSize),
            quantityDecimals: getDecimalPlaces(stepSize || '1'),
        };
    }
};


export const getCachedSymbolInfo = (symbol) => {
    return tickSizeCache[symbol?.toUpperCase()] || null;
};


export const formatPriceForSymbol = (price, symbol) => {
    const info = getCachedSymbolInfo(symbol);
    if (info) {
        return formatPriceByTickSize(price, info.tickSize);
    }
    return formatPriceSmart(price);
};


export const formatQuantityForSymbol = (quantity, symbol) => {
    const info = getCachedSymbolInfo(symbol);
    if (info) {
        return formatQuantityByStepSize(quantity, info.stepSize);
    }
    return parseFloat(quantity).toFixed(8);
};


export const processExchangeInfo = (exchangeInfo) => {
    try {
        if (exchangeInfo && exchangeInfo.symbols && Array.isArray(exchangeInfo.symbols)) {
            exchangeInfo.symbols.forEach(symbol => {
                const filters = symbol.filters || [];
                const priceFilter = filters.find(f => f.filterType === 'PRICE_FILTER');
                const lotFilter = filters.find(f => f.filterType === 'LOT_SIZE');

                if (priceFilter) {
                    cacheTickSize(
                        symbol.symbol,
                        priceFilter.tickSize,
                        lotFilter?.stepSize
                    );
                }
            });
        }
    } catch (error) {
        console.error('Error processing exchange info:', error);
    }
};

export const clearTickSizeCache = () => {
    Object.keys(tickSizeCache).forEach(key => delete tickSizeCache[key]);
};

export default {
    getDecimalPlaces,
    formatPriceByTickSize,
    formatPriceFixed6,
    formatPriceSmart,
    formatQuantityByStepSize,
    getCachedTickSize,
    cacheTickSize,
    getCachedSymbolInfo,
    formatPriceForSymbol,
    formatQuantityForSymbol,
    processExchangeInfo,
    clearTickSizeCache,
};
