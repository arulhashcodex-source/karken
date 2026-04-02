import React, { useState, useEffect } from 'react';
import { ChevronDown, HelpCircle, Minus, Plus, X, AlertCircle } from 'lucide-react';
import { useTradingContext } from '../../context/TradingContext';
import { useBinanceWebSocket } from '../../context/BinanceWebSocketContext';
import { getTickerForSymbol } from '../../serviceApi/spot/Trade';
import { toast } from 'sonner';



const ConfirmModal = ({ isOpen, onClose, onConfirm, orderDetails, baseAsset, quoteAsset, isProcessing }) => {

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-[#1E2329] w-full max-w-[360px] rounded-xl border border-[#2B3139] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[#2B3139]">
                    <h3 className="text-base font-bold text-white">Confirm Order</h3>
                    <button onClick={onClose} disabled={isProcessing} className="text-[#848E9C] hover:text-white transition-colors disabled:opacity-30">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between bg-[#181A20] p-4 rounded-lg border border-[#2B3139]/50">
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-[#848E9C] mb-1">Side</span>
                            <span className={`text-sm font-bold ${orderDetails.side === 'buy' ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                                {orderDetails.side === 'buy' ? 'BUY' : 'SELL'} {baseAsset}
                            </span>
                        </div>
                        <div className="flex flex-col text-right">
                            <span className="text-[10px] uppercase tracking-wider text-[#848E9C] mb-1">Type</span>
                            <span className="text-sm font-bold text-white uppercase">{orderDetails.type}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-[#848E9C]">Price</span>
                            <span className="text-sm font-bold text-white">
                                {orderDetails.type === 'market' ? 'Market' : orderDetails.price} 
                                <span className="text-[10px] text-[#848E9C] ml-1 uppercase">{quoteAsset}</span>
                            </span>
                        </div>

                        <div className="flex flex-col text-right">
                            <span className="text-[10px] text-[#848E9C]">Amount</span>
                            <span className="text-sm font-bold text-white">
                                {orderDetails.amount || '--'} 
                                <span className="text-[10px] text-[#848E9C] ml-1 uppercase">{baseAsset}</span>
                            </span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-[#848E9C]">Total</span>
                            <span className="text-sm font-bold text-white">
                                {orderDetails.volume} 
                                <span className="text-[10px] text-[#848E9C] ml-1 uppercase">{quoteAsset}</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 flex gap-3 bg-[#181A20]/50">
                    <button
                        onClick={onClose}
                        disabled={isProcessing}
                        className="flex-1 py-2.5 rounded font-bold text-sm text-[#EAECEF] bg-[#2B3139] hover:bg-[#363C45] transition-colors disabled:opacity-30"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isProcessing}
                        className={`flex-1 py-2.5 rounded font-bold text-sm text-white transition-opacity ${isProcessing ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-90'} ${orderDetails.side === 'buy' ? 'bg-[#0ECB81]' : 'bg-[#F6465D]'}`}
                    >
                        {isProcessing ? "Processing..." : `Confirm ${orderDetails.side === 'buy' ? 'Buy' : 'Sell'}`}
                    </button>
                </div>
            </div>
        </div>
    );
};

const PlaceOrder = () => {
    const { 
        selectedPrice, 
        placeOrder, 
        isLoading, 
        balances, 
        fetchBalances 
    } = useTradingContext();
    const { currentSymbol } = useBinanceWebSocket();
    const [assetInfo, setAssetInfo] = useState({ baseAsset: '', quoteAsset: '', minNotional: 0, minQty: 0, tickSize: '0.01', stepSize: '0.00001' });

    const getPrecision = (size) => {
        if (size === undefined || size === null) return 8;
        const n = Number(size);
        if (isNaN(n)) return 8;

        // If it's an integer >= 1 (e.g. 2, 5, 8), treat it as the precision value itself
        if (Number.isInteger(n) && n >= 1) return n;

        // Handle string or decimal values (e.g., "0.01" or 0.0001)
        const s = size.toString();
        if (s.includes('e-')) {
            const parts = s.split('e-');
            return parseInt(parts[1]);
        }
        if (!s.includes('.')) return 0;
        return s.split('.')[1].length;
    };

    const getTickStep = (size) => {
        const precision = getPrecision(size);
        if (precision === 0) return 1;
        return Number(Math.pow(10, -precision).toFixed(precision));
    };

    const formatValue = (val, size) => {
        const precision = getPrecision(size);
        const num = parseFloat(val);
        if (isNaN(num)) return '';
        // Use toFixed to avoid scientific notation and ensure correct precision
        return num.toFixed(precision);
    };

    const validateInput = (val, size) => {
        const precision = getPrecision(size);
        if (precision === 0) return val.replace(/[^\d]/g, '');
        // Allow leading dot or single dot entry
        if (val === '.') return '0.';
        const regex = new RegExp(`^\\d*\\.?\\d{0,${precision}}`);
        const match = val.match(regex);
        return match ? match[0] : '';
    };

    const getFallbackAssets = () => {
        const quoteRegex = /(USDT|BUSD|BTC|ETH|BNB|USDC|DAI)$/;
        const upperSymbol = currentSymbol.toUpperCase();
        const match = upperSymbol.match(quoteRegex);
        return {
            base: upperSymbol.replace(quoteRegex, "") || upperSymbol,
            quote: match ? match[1] : 'USDT'
        };
    };

    const fallback = getFallbackAssets();
    const baseAsset = assetInfo.baseAsset || fallback.base;
    const quoteAsset = assetInfo.quoteAsset || fallback.quote;
    const fullPair = baseAsset && quoteAsset ? `${baseAsset}/${quoteAsset}` : null;


    const [activeTab, setActiveTab] = useState('buy'); // 'buy' or 'sell'
    const [orderType, setOrderType] = useState('limit');
    const [marketBuyMode, setMarketBuyMode] = useState('amount'); // 'amount' (base) or 'total' (quote)
    const [price, setPrice] = useState('0.00');
    const [amount, setAmount] = useState('');
    const [volume, setVolume] = useState('');
    const [sliderValue, setSliderValue] = useState(0);
    const [isSlTpEnabled, setIsSlTpEnabled] = useState(false);
    const [stopLoss, setStopLoss] = useState('');
    const [takeProfit, setTakeProfit] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [errors, setErrors] = useState({});

    const quoteBalance = parseFloat(balances?.quoteAsset?.free || 0);
    const baseBalance = parseFloat(balances?.baseAsset?.free || 0);

    const availableBalance = activeTab === 'buy' ? quoteBalance : baseBalance;

    const availableAsset = activeTab === 'buy' ? quoteAsset : baseAsset;


    // Sync price from Order Book
    useEffect(() => {
        if (selectedPrice) {
            setPrice(formatValue(selectedPrice, assetInfo.tickSize));
        }
    }, [selectedPrice, assetInfo.tickSize]);

    // Fetch ticker info to get base and quote assets
    useEffect(() => {
        if (!currentSymbol) return;
        setErrors({}); // Clear errors when pair changes
        setAmount(''); // Reset input
        setVolume(''); // Reset input
        setSliderValue(0); // Reset slider
        getTickerForSymbol(currentSymbol)
            .then(res => {
                const data = res?.data?.result || res?.data;
                if (data) {
                    const info = {
                        baseAsset: data.baseAsset,
                        quoteAsset: data.quoteAsset,
                        minNotional: data.minNotional ?? 0,
                        maxNotional: data.maxNotional ?? 0,
                        minQty: data.minQty ?? 0,
                        maxQty: data.maxQty ?? 0,
                        minPrice: data.minPrice ?? 0,
                        maxPrice: data.maxPrice ?? 0,
                        tickSize: data.tickSize ?? '0.01',
                        stepSize: data.stepSize ?? '0.00001'
                    };
                    setAssetInfo(info);

                    // Initialize price with current market price if not already set or when symbol changes
                    if (data.lastPrice) {
                        setPrice(formatValue(data.lastPrice, info.tickSize));
                    }
                }
            })
            .catch(err => console.error("Error fetching ticker info:", err));
    }, [currentSymbol]);

    // Fetch balances via context
    useEffect(() => {
        fetchBalances();
    }, [fullPair, isLoggedIn, fetchBalances]);



    // Auto-update price for Market orders with live ticker price
    const { tickerData } = useBinanceWebSocket();
    useEffect(() => {
        if (orderType === 'market' && tickerData?.lastPrice) {
            const formattedPrice = formatValue(tickerData.lastPrice, assetInfo.tickSize);
            setPrice(formattedPrice);
        }
    }, [orderType, tickerData?.lastPrice, assetInfo.tickSize]);

    // Update values when Price changes
    useEffect(() => {
        const p = parseFloat(price.replace(/,/g, '')) || 0;
        const a = parseFloat(amount) || 0;
        if (!p || !a) return;

        const volPrec = getPrecision(assetInfo.tickSize) + getPrecision(assetInfo.stepSize);

        // For both Buy and Sell, when price changes, we usually keep the desired Amount (Quantity)
        // steady and adjust the Volume (Total).
        const newVolume = a * p;
        setVolume(formatValue(newVolume, volPrec));
        updateSliderFromValues(a, newVolume, p);
    }, [price]); // Only dependency on price change for this specific effect

    const updateSliderFromValues = (a, v, p) => {
        if (activeTab === 'buy') {
            // Slider based on Volume / Quote asset Balance
            const percent = (v / quoteBalance) * 100;
            setSliderValue(Math.min(100, Math.max(0, percent)));
        } else {

            // Slider based on Amount / Base Balance
            const percent = (a / baseBalance) * 100;
            setSliderValue(Math.min(100, Math.max(0, percent)));
        }
    };

    const handleAmountChange = (val) => {
        const validated = validateInput(val, assetInfo.stepSize);
        setAmount(validated);
        const p = parseFloat(price.replace(/,/g, '')) || 0;
        const a = parseFloat(validated) || 0;
        if (p && a) {
            const v = a * p;
            const volPrec = getPrecision(assetInfo.tickSize) + getPrecision(assetInfo.stepSize);
            setVolume(formatValue(v, volPrec));
            updateSliderFromValues(a, v, p);
        }
    };

    const handleVolumeChange = (val) => {
        const volPrec = getPrecision(assetInfo.tickSize) + getPrecision(assetInfo.stepSize);
        const validated = validateInput(val, volPrec);
        setVolume(validated);
        const p = parseFloat(price.replace(/,/g, '')) || 0;
        const v = parseFloat(validated) || 0;
        if (p && v) {
            const a = v / p;
            setAmount(formatValue(a, assetInfo.stepSize));
            updateSliderFromValues(a, v, p);
        }
    };

    const handleSliderChange = (val) => {
        setSliderValue(val);
        const p = parseFloat(price.replace(/,/g, '')) || 0;
        if (!p) return;

        const volPrec = getPrecision(assetInfo.tickSize) + getPrecision(assetInfo.stepSize);

        if (activeTab === 'buy') {
            // Buy: Percentage of Quote Asset Balance -> Volume
            const v = (quoteBalance * val) / 100;
            const a = v / p;
            setVolume(formatValue(v, volPrec));
            setAmount(formatValue(a, assetInfo.stepSize));
        } else {
            // Sell: Percentage of Base Asset Balance -> Amount
            const a = (baseBalance * val) / 100;
            const v = a * p;
            setAmount(formatValue(a, assetInfo.stepSize));
            setVolume(formatValue(v, volPrec));
        }
    };

    const validateFields = () => {
        const newErrors = {};
        const p = parseFloat(price.replace(/,/g, '')) || 0;
        const a = parseFloat(amount) || 0;
        const v = parseFloat(volume) || 0;

        // Price Validation
        if (orderType === 'limit') {
            if (!p || p <= 0) {
                newErrors.price = "Enter a valid price";
            } else if (assetInfo.minPrice > 0 && p < assetInfo.minPrice) {
                newErrors.price = `Min price: ${assetInfo.minPrice}`;
            } else if (assetInfo.maxPrice > 0 && p > assetInfo.maxPrice) {
                newErrors.price = `Max price: ${assetInfo.maxPrice}`;
            }
        }

        // Amount Validation
        if (orderType === 'market' && activeTab === 'buy' && marketBuyMode === 'total') {
            // Volume is being validated as the primary input
            if (!v || v <= 0) {
                newErrors.volume = "Enter volume";
            } else if (assetInfo.minNotional > 0 && v < assetInfo.minNotional) {
                newErrors.volume = `Min total: ${assetInfo.minNotional} ${quoteAsset}`;
            }
        } else {
            if (!a || a <= 0) {
                newErrors.amount = "Enter amount";
            } else if (assetInfo.minQty > 0 && a < assetInfo.minQty) {
                newErrors.amount = `Min qty: ${assetInfo.minQty} ${baseAsset}`;
            } else if (assetInfo.maxQty > 0 && a > assetInfo.maxQty) {
                newErrors.amount = `Max qty: ${assetInfo.maxQty} ${baseAsset}`;
            }

            // Notional Validation (Volume)
            if (v > 0 && assetInfo.minNotional > 0 && v < assetInfo.minNotional) {
                newErrors.volume = `Min total: ${assetInfo.minNotional} ${quoteAsset}`;
            }
        }

        // Balance Validation
        if (activeTab === 'buy') {
            const totalRequired = v;
            if (totalRequired > quoteBalance) {
                newErrors.balance = "Insufficient balance";
            }
        } else {
            if (a > baseBalance) {
                newErrors.balance = "Insufficient balance";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePlaceOrderClick = () => {
        if (validateFields()) {
            setIsModalOpen(true);
        } else {
            // Optionally scroll to first error or show a summary toast
            const firstError = Object.values(errors)[0];
            if (firstError) toast.error(firstError);
        }
    };


    const handleConfirmOrder = async () => {
        const normalizedSymbol = fullPair
            .replace("/", "")
            .toUpperCase();

        const orderData = {
            symbol: normalizedSymbol,
            side: activeTab.toUpperCase(),
            type: orderType.toUpperCase(),
            price: price.replace(/,/g, ''),
            quantity: amount,
            stopPrice: isSlTpEnabled ? stopLoss : null,
        };

        // For Market Buy with Total mode
        if (orderType === 'market' && activeTab === 'buy' && marketBuyMode === 'total') {
            orderData.quoteOrderQty = volume;
            delete orderData.quantity;
            delete orderData.price;
        }

        if (orderType === 'market') {
            delete orderData.price;
        }

        try {
            setIsProcessing(true);
            const result = await placeOrder(orderData);
            if (result) {
                setIsModalOpen(false);
                setAmount('');
                setVolume('');
                setSliderValue(0);
                setStopLoss('');
                setTakeProfit('');
                setErrors({});
                setTimeout(fetchBalances, 1000);
            }
        } catch (error) {
            console.error("Order failed:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const adjustValue = (setter, value, step, size) => {
        const numValue = parseFloat(value.toString().replace(/,/g, '')) || 0;
        const stepNum = parseFloat(step) || 0;
        const newValue = Math.max(0, numValue + stepNum);
        
        // Use a high number of decimals for intermediate calculation to avoid precision issues
        // then format it using the target precision
        const finalVal = formatValue(newValue, size);

        if (setter === setPrice) {
            setPrice(finalVal);
        } else if (setter === setAmount) {
            handleAmountChange(finalVal);
        } else if (setter === setVolume) {
            // Re-validate volume adjustment with combined precision
            const volPrec = getPrecision(assetInfo.tickSize) + getPrecision(assetInfo.stepSize);
            const formattedVol = formatValue(newValue, volPrec);
            handleVolumeChange(formattedVol);
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#181A20] text-white">
            {/* Buy/Sell Tabs */}
            <div className="flex gap-0 border-b border-[#2B3139] bg-[#181A20]">
                <button
                    onClick={() => { setActiveTab('buy'); setAmount(''); setVolume(''); setSliderValue(0); setErrors({}); }}
                    className={`flex-1 py-2.5 px-4 cursor-pointer font-medium text-xs transition-all relative ${activeTab === 'buy'
                        ? 'text-[#0ECB81]'
                        : 'text-[#848E9C] hover:text-white'
                        }`}
                >
                    Buy
                    {activeTab === 'buy' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0ECB81]"></div>
                    )}
                </button>
                <button
                    onClick={() => { setActiveTab('sell'); setAmount(''); setVolume(''); setSliderValue(0); setErrors({}); }}
                    className={`flex-1 py-2.5 px-4 cursor-pointer font-medium text-xs transition-all relative ${activeTab === 'sell'
                        ? 'text-[#F6465D]'
                        : 'text-[#848E9C] hover:text-white'
                        }`}
                >
                    Sell
                    {activeTab === 'sell' && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F6465D]"></div>
                    )}
                </button>
            </div>

            {/* Order Type Tabs */}
            <div className="flex items-center gap-4 px-3 py-3 border-b border-[#2B3139]">
                <button
                    onClick={() => { setOrderType('limit'); setErrors({}); }}
                    className={`text-xs font-medium pb-1 transition-colors cursor-pointer ${orderType === 'limit'
                        ? 'text-white border-b-2 border-[#F0B90B]'
                        : 'text-[#848E9C] hover:text-white'
                        }`}
                >
                    Limit
                </button>
                <button
                    onClick={() => { setOrderType('market'); setErrors({}); }}
                    className={`text-xs font-medium pb-1 transition-colors cursor-pointer ${orderType === 'market'
                        ? 'text-white border-b-2 border-[#F0B90B]'
                        : 'text-[#848E9C] hover:text-white'
                        }`}
                >
                    Market
                </button>
                <button
                    onClick={() => setOrderType('advanced-limit')}
                    disabled
                    className={`text-xs font-medium pb-1 transition-colors flex items-center cursor-not-allowed gap-1 ${orderType === 'advanced-limit'
                        ? 'text-white border-b-2 border-[#F0B90B] '
                        : 'text-[#848E9C] hover:text-[#cccccccc]'
                        }`}
                >
                    Advanced Limit
                    <ChevronDown size={12} />
                </button>
                <button className="ml-auto text-[#848E9C] hover:text-white">
                    <HelpCircle size={14} />
                </button>
            </div>

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
                {/* Available Balance Row */}
                <div className="flex items-center justify-between text-xs">
                    <span className="text-[#848E9C]">Available</span>
                    <div className="flex items-center gap-1">
                        <span className="text-white font-medium">{availableBalance.toLocaleString()} {availableAsset}</span>
                        <div className="w-3 h-3 rounded-full bg-[#0ECB81] flex items-center justify-center cursor-pointer text-black">
                            <Plus size={8} />
                        </div>
                    </div>
                </div>

                {/* Price Input */}
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-xs text-[#848E9C]">Price</label>
                        {orderType === 'limit' && assetInfo.minPrice > 0 && (
                            <span className="text-[10px] text-[#848E9C]">Min: {assetInfo.minPrice}</span>
                        )}
                    </div>
                    <div className={`relative flex items-center bg-[#0B0E11] border ${errors.price ? 'border-[#F6465D]' : 'border-[#2B3139]'} rounded focus-within:border-[#F0B90B] transition-colors`}>
                        <input
                            type="text"
                            value={orderType === 'market' ? 'Market Price' : price}
                            onChange={(e) => setPrice(validateInput(e.target.value, assetInfo.tickSize))}
                            disabled={orderType === 'market'}
                            readOnly={orderType === 'market'}
                            className={`flex-1 bg-transparent px-3 py-2.5 text-xs text-white outline-none ${orderType === 'market' ? 'cursor-not-allowed opacity-60 text-center font-bold' : ''}`}
                        />
                        {orderType !== 'market' && <span className="text-xs text-[#848E9C] pr-2 uppercase">{quoteAsset}</span>}
                        {orderType !== 'market' && (
                            <div className="flex flex-col border-l border-[#2B3139]">
                                <button
                                    onClick={() => adjustValue(setPrice, price, getTickStep(assetInfo.tickSize), assetInfo.tickSize)}
                                    className="px-2 py-0.5 hover:bg-[#2B3139] transition-colors"
                                >
                                    <Plus size={10} className="text-[#848E9C]" />
                                </button>
                                <button
                                    onClick={() => adjustValue(setPrice, price, -getTickStep(assetInfo.tickSize), assetInfo.tickSize)}
                                    className="px-2 py-0.5 hover:bg-[#2B3139] transition-colors border-t border-[#2B3139]"
                                >
                                    <Minus size={10} className="text-[#848E9C]" />
                                </button>
                            </div>
                        )}
                    </div>
                    {errors.price && <p className="text-[10px] text-[#F6465D] mt-1">{errors.price}</p>}
                </div>

                {/* Amount / Total Toggle for Market Buy */}
                {orderType === 'market' && activeTab === 'buy' && (
                    <div className="flex gap-2 p-1 bg-[#0B0E11] rounded border border-[#2B3139]">
                        <button
                            onClick={() => { setMarketBuyMode('amount'); setVolume(''); setAmount(''); setErrors({}); }}
                            className={`flex-1 py-1 text-[10px] font-bold rounded transition-colors ${marketBuyMode === 'amount' ? 'bg-[#2B3139] text-white' : 'text-[#848E9C] hover:text-white'}`}
                        >
                            Amount
                        </button>
                        <button
                            onClick={() => { setMarketBuyMode('total'); setVolume(''); setAmount(''); setErrors({}); }}
                            className={`flex-1 py-1 text-[10px] font-bold rounded transition-colors ${marketBuyMode === 'total' ? 'bg-[#2B3139] text-white' : 'text-[#848E9C] hover:text-white'}`}
                        >
                            Total
                        </button>
                    </div>
                )}

                {/* Amount Input */}
                {!(orderType === 'market' && activeTab === 'buy' && marketBuyMode === 'total') && (
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-xs text-[#848E9C]">Amount</label>
                            {assetInfo.minQty > 0 && (
                                <span className="text-[10px] text-[#848E9C]">Min: {assetInfo.minQty}</span>
                            )}
                        </div>
                        <div className={`relative flex items-center bg-[#0B0E11] border ${errors.amount ? 'border-[#F6465D]' : 'border-[#2B3139]'} rounded focus-within:border-[#F0B90B] transition-colors`}>
                            <input
                                type="text"
                                value={amount}
                                onChange={(e) => handleAmountChange(e.target.value)}
                                placeholder={orderType === 'market' ? 'Amount' : `Min: ${assetInfo.minQty}`}
                                className="flex-1 bg-transparent px-3 py-2.5 text-xs text-white outline-none placeholder:text-[#474D57]"
                            />
                            <span className="text-xs text-[#848E9C] pr-2 uppercase">{baseAsset}</span>
                            <div className="flex flex-col border-l border-[#2B3139]">
                                <button
                                    onClick={() => adjustValue(setAmount, amount, getTickStep(assetInfo.stepSize), assetInfo.stepSize)}
                                    className="px-2 py-0.5 hover:bg-[#2B3139] transition-colors"
                                >
                                    <Plus size={10} className="text-[#848E9C]" />
                                </button>
                                <button
                                    onClick={() => adjustValue(setAmount, amount, -getTickStep(assetInfo.stepSize), assetInfo.stepSize)}
                                    className="px-2 py-0.5 hover:bg-[#2B3139] transition-colors border-t border-[#2B3139]"
                                >
                                    <Minus size={10} className="text-[#848E9C]" />
                                </button>
                            </div>
                        </div>
                        {errors.amount && <p className="text-[10px] text-[#F6465D] mt-1">{errors.amount}</p>}
                    </div>
                )}

                {/* Balance Percentage Slider */}
                <div className="leverage-slider-container space-y-3 pt-2">
                    <div className="leverage-slider-wrapper">
                        {/* Progress Fill */}
                        <div
                            className="slider-progress"
                            style={{ width: `${sliderValue}%` }}
                        ></div>

                        {/* Tooltip for current value */}
                        <div
                            className="absolute -top-7 transform -translate-x-1/2 bg-[#2B3139] text-white text-[10px] font-bold px-1.5 py-0.5 rounded border border-[#2B3139] shadow-lg pointer-events-none transition-opacity z-10"
                            style={{ left: `${sliderValue}%`, opacity: sliderValue > 0 ? 1 : 0 }}
                        >
                            {Math.round(sliderValue)}%
                            <div className="absolute bottom-[-3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#2B3139] border-r border-b border-[#2B3139] transform rotate-45"></div>
                        </div>

                        {/* Steps / Markers */}
                        <div className="slider-steps">
                            {[0, 25, 50, 75, 100].map((val) => (
                                <div key={val} className="relative flex flex-col items-center justify-center group/marker">
                                    <div
                                        onClick={() => handleSliderChange(val)}
                                        className={`step-marker cursor-pointer transition-all ${sliderValue >= val ? 'active scale-110' : 'group-hover/marker:bg-[#848E9C]'}`}
                                    />
                                    <span className="absolute top-3 text-[9px] text-[#848E9C] font-medium pointer-events-none">{val}%</span>
                                </div>
                            ))}
                        </div>

                        {/* Hidden Native Range Input for Interaction */}
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={sliderValue}
                            onChange={(e) => handleSliderChange(Number(e.target.value))}
                            className="custom-range"
                        />
                    </div>
                </div>

                {/* Volume (Total) Input */}
                {(orderType === 'limit' || (orderType === 'market' && activeTab === 'buy' && marketBuyMode === 'total')) && (
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-xs text-[#848E9C]">Volume</label>
                            {assetInfo.minNotional > 0 && (
                                <span className="text-[10px] text-[#848E9C]">Min: {assetInfo.minNotional}</span>
                            )}
                        </div>
                        <div className={`relative flex items-center bg-[#0B0E11] border ${errors.volume ? 'border-[#F6465D]' : 'border-[#2B3139]'} rounded focus-within:border-[#F0B90B] transition-colors`}>
                            <input
                                type="text"
                                value={volume}
                                onChange={(e) => handleVolumeChange(e.target.value)}
                                placeholder={orderType === 'market' ? 'Total' : `Min: ${assetInfo.minNotional}`}
                                className="flex-1 bg-transparent px-3 py-2.5 text-xs text-white outline-none placeholder:text-[#474D57]"
                            />
                            <span className="text-xs text-[#848E9C] pr-2 uppercase">{quoteAsset}</span>
                            <div className="flex flex-col border-l border-[#2B3139]">
                                <button
                                    onClick={() => {
                                        const volPrec = getPrecision(assetInfo.tickSize) + getPrecision(assetInfo.stepSize);
                                        adjustValue(setVolume, volume, getTickStep(assetInfo.tickSize), volPrec);
                                    }}
                                    className="px-2 py-0.5 hover:bg-[#2B3139] transition-colors"
                                >
                                    <Plus size={10} className="text-[#848E9C]" />
                                </button>
                                <button
                                    onClick={() => {
                                        const volPrec = getPrecision(assetInfo.tickSize) + getPrecision(assetInfo.stepSize);
                                        adjustValue(setVolume, volume, -getTickStep(assetInfo.tickSize), volPrec);
                                    }}
                                    className="px-2 py-0.5 hover:bg-[#2B3139] transition-colors border-t border-[#2B3139]"
                                >
                                    <Minus size={10} className="text-[#848E9C]" />
                                </button>
                            </div>
                        </div>
                        {errors.volume && <p className="text-[10px] text-[#F6465D] mt-1">{errors.volume}</p>}
                    </div>
                )}

                {/* Insufficient Balance Message */}
                {errors.balance && (
                    <div className="flex items-center gap-2 p-2 bg-[#F6465D]/10 border border-[#F6465D]/20 rounded text-[#F6465D] text-[10px]">
                        <AlertCircle size={12} />
                        <span>{errors.balance}</span>
                    </div>
                )}

                {/* SL/TP Checkbox - Only for Limit Orders */}
                {orderType !== 'market' && (
                    <>
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="sl-tp"
                                checked={isSlTpEnabled}
                                onChange={(e) => setIsSlTpEnabled(e.target.checked)}
                                className="w-3 h-3 rounded border-[#2B3139] bg-transparent accent-[#F0B90B]"
                            />
                            <label htmlFor="sl-tp" className="text-xs text-[#848E9C] cursor-pointer">TP/SL</label>
                        </div>

                        {isSlTpEnabled && (
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <label className="text-[10px] text-[#848E9C]">Take Profit</label>
                                    <input
                                        type="text"
                                        value={takeProfit}
                                        onChange={(e) => setTakeProfit(e.target.value)}
                                        placeholder="Price"
                                        className="w-full bg-[#0B0E11] border border-[#2B3139] rounded px-2 py-1.5 text-xs text-white outline-none focus:border-[#F0B90B]"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] text-[#848E9C]">Stop Loss</label>
                                    <input
                                        type="text"
                                        value={stopLoss}
                                        onChange={(e) => setStopLoss(e.target.value)}
                                        placeholder="Price"
                                        className="w-full bg-[#0B0E11] border border-[#2B3139] rounded px-2 py-1.5 text-xs text-white outline-none focus:border-[#F0B90B]"
                                    />
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Conditional Buttons */}
                <div className="pt-2">
                    {isLoggedIn ? (
                        <button
                            onClick={handlePlaceOrderClick}
                            disabled={isProcessing}
                            className={`w-full py-2.5 rounded font-bold text-xs transition-opacity 
                            ${isProcessing ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:opacity-90"}
                            ${activeTab === "buy" ? "bg-[#0ECB81] text-white" : "bg-[#F6465D] text-white"}
                            `}
                        >
                            {isProcessing
                                ? "Processing..."
                                : activeTab === "buy"
                                    ? `Buy ${baseAsset}`
                                    : `Sell ${baseAsset}`}
                        </button>
                    ) : (
                        <div className="flex gap-2 flex-col">
                            <button className="flex-1 py-2 cursor-pointer bg-[#2B3139] text-white rounded font-bold text-sm hover:bg-[#363C45] transition-colors" onClick={() => setIsLoggedIn(true)}>
                                Log In
                            </button>
                            <button className="flex-1 py-2 cursor-pointer bg-[#F0B90B] text-black rounded font-bold text-sm hover:bg-[#F8D33A] transition-colors">
                                Register
                            </button>
                        </div>
                    )}
                </div>

                {/* Fee Discounts */}
                <div className="flex items-center gap-2 text-xs text-[#848E9C] py-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>Fee Discounts</span>
                </div>
            </div>

            {/* Confirmation Modal */}
            <ConfirmModal
                isOpen={isModalOpen}
                onClose={() => !isProcessing && setIsModalOpen(false)}
                onConfirm={handleConfirmOrder}
                isProcessing={isProcessing}
                baseAsset={baseAsset}
                quoteAsset={quoteAsset}
                orderDetails={{
                    side: activeTab,
                    type: orderType,
                    price: price,
                    amount: amount,
                    volume: volume
                }}
            />
        </div>
    );
};

export default PlaceOrder;
