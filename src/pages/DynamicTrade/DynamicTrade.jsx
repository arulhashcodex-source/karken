import React, { useRef, useState, useEffect } from "react";
import { Layout, Model } from "flexlayout-react";
import "flexlayout-react/style/dark.css";
import { cn } from "@/lib/utils";
import { useNavigate, useParams } from "react-router-dom";
import { BinanceWebSocketProvider, useBinanceWebSocket } from "../../context/BinanceWebSocketContext";
import BinanceTickerPanel from "./BinanceTickerPanel";
import { BinanceOrderBookProvider } from "../../context/BinanceOrderBookContext";
import OrderBook from "./OrderBook";
import HotPairsMarquee from "./HotPairsMarquee";
import PlaceOrder from "./PlaceOrder";
import TradeHistory from "./TradeHistory";
import TradingViewChart from "./TradingViewChart";
import { TradingProvider } from "../../context/TradingContext";

// --- Dummy Trading Components ---

const Assets = () => (
    <div className="flex flex-col h-full bg-[#0B0E11] p-4 text-sm gap-3 font-sans">
        <div className="flex justify-between items-center">
            <span className="text-[#929AA5]">Total Balance</span>
            <span className="font-bold">12.4567 BTC</span>
        </div>
        <div className="h-px bg-[#2B3139]" />
        <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs">
                <span className="text-[#929AA5]">Available</span>
                <span>8.1234 BTC</span>
            </div>
            <div className="flex justify-between text-xs">
                <span className="text-[#929AA5]">In Order</span>
                <span>4.3333 BTC</span>
            </div>
        </div>
        <div className="mt-auto flex gap-2">
            <button className="flex-1 py-1.5 bg-[#2B3139] rounded text-xs hover:bg-[#474D57] transition-colors">Deposit</button>
            <button className="flex-1 py-1.5 bg-[#2B3139] rounded text-xs hover:bg-[#474D57] transition-colors">Withdraw</button>
        </div>
    </div>
);

// --- Layout Configuration ---

const INITIAL_LAYOUT = {
    global: {
        tabEnableClose: true,
        tabEnableRename: false,
        tabSetTabStripHeight: 28,
        tabSetHeaderHeight: 24,
        borderBarSize: 0,
        splitterSize: 3,
    },
    layout: {
        type: "row",
        weight: 100,
        children: [
            {
                type: "row",
                weight: 82,
                children: [
                    {
                        type: "column",
                        weight: 55,
                        children: [
                            {
                                type: "tabset",
                                weight: 75,
                                children: [
                                    {
                                        type: "tab",
                                        name: "Chart",
                                        component: "chart",
                                    }
                                ]
                            },
                            {
                                type: "tabset",
                                weight: 25,
                                children: [
                                    {
                                        type: "tab",
                                        name: "Order Book",
                                        component: "orderbook",
                                    },
                                ]
                            }
                        ]
                    },
                    {
                        type: "tabset",
                        weight: 45,
                        children: [
                            {
                                type: "tab",
                                name: "Trade History",
                                component: "history",
                            }
                        ]
                    },
                ]
            },
            {
                type: "row",
                weight: 18,
                children: [
                    {
                        type: "tabset",
                        weight: 60,
                        children: [
                            {
                                type: "tab",
                                name: "Place Order",
                                component: "order",
                            }
                        ]
                    },
                    {
                        type: "tabset",
                        weight: 40,
                        children: [
                            {
                                type: "tab",
                                name: "Assets",
                                component: "assets",
                            }
                        ]
                    }
                ]
            }
        ]
    }
};

const DynamicTradeContent = () => {
    const { currentSymbol, changeSymbol } = useBinanceWebSocket();
    const { symbol: urlSymbol } = useParams();
    const [model, setModel] = useState(null);

    const navigate = useNavigate();

    // Sync context with URL symbol
    useEffect(() => {
        if (!urlSymbol) {
            navigate("/trade/BTC_USDT", { replace: true });
            return;
        }

        if (urlSymbol) {
            // Convert BTC_USDT to btcusdt
            const cleaned = urlSymbol.replace("_", "").toLowerCase();
            if (cleaned !== currentSymbol.toLowerCase()) {
                changeSymbol(cleaned);
            }
        }
    }, [urlSymbol, currentSymbol, changeSymbol, navigate]);

    // Initialize model once
    useEffect(() => {
        const savedLayout = localStorage.getItem("flexlayout-trade-model");
        let currentModel;

        if (savedLayout) {
            try {
                currentModel = Model.fromJson(JSON.parse(savedLayout));
            } catch (e) {
                console.error("Failed to load layout", e);
                currentModel = Model.fromJson(INITIAL_LAYOUT);
            }
        } else {
            currentModel = Model.fromJson(INITIAL_LAYOUT);
        }

        setModel(currentModel);
    }, []);

    const factory = (node) => {
        const component = node.getComponent();
        switch (component) {
            case "chart":
                return <TradingViewChart />;
            case "orderbook":
                return <OrderBook />;
            case "history":
                return <TradeHistory />;
            case "order":
                return <PlaceOrder />;
            case "assets":
                return <Assets />;
            default:
                return <div className="p-4">Unknown Component</div>;
        }
    };

    const handleModelChange = (model) => {
        localStorage.setItem("flexlayout-trade-model", JSON.stringify(model.toJson()));
    };

    if (!model) return <div className="h-screen w-full bg-[#05080A] flex flex-col items-center justify-center text-white font-sans">
        <div className="w-12 h-12 border-4 border-[#F0B90B] border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-sm font-medium tracking-widest uppercase">Initializing Layout</span>
    </div>;

    return (
        <div className="h-[calc(130vh-2rem)] w-full bg-[#05080A] p-0 flex flex-col font-sans overflow-hidden">
            <style>
                {`
                .flexlayout__layout {
                        --color-text: #929AA5;
                        --color-background: #0B0E11;
                        --color-base: #1E2329;
                        --font-size: 11px;
                }
                .flexlayout__tabset_tabbar_outer {
                    background-color: #0B0E11;
                    border-bottom: 1px solid #2B3139;
                }
                .flexlayout__tab_button {
                    background-color: #1E2329;
                    color: #929AA5;
                    border-right: 1px solid #2B3139;
                    border-top: 1px solid #2B3139;
                    border-top-left-radius: 4px;
                    border-top-right-radius: 4px;
                    margin-right: 2px;
                }
                .flexlayout__tab_button--selected {
                    background-color: #0B0E11;
                    color: #EAECEF;
                    // border-bottom: 2px solid #F0B90B;
                }
                .flexlayout__tabset-selected{
                    background-image: none;
                }
                .flexlayout__tab_button:hover {
                    background-color: #2B3139;
                }
                .flexlayout__splitter {
                    background-color: #05080A;
                }
                .flexlayout__splitter_vertical {
                    width: 3px !important;
                }
                .flexlayout__splitter_horizontal {
                    height: 3px !important;
                }
                .flexlayout__splitter:hover {
                    background-color: #F0B90B;
                }
                .flexlayout__tab {
                    background-color: #0B0E11;
                    overflow: hidden;
                }
            `}
            </style>

            <BinanceTickerPanel />
            <HotPairsMarquee />

            <div className="flex-1 min-h-0 relative">
                <Layout
                    model={model}
                    factory={factory}
                    onModelChange={handleModelChange}
                />
            </div>

            <footer className="h-6 flex items-center px-4 bg-[#0B0E11] border-t border-[#2B3139] text-[10px] text-[#474D57] mt-0.5">
                <div className="flex gap-4 items-center w-full">
                    <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#02C076]" />
                        System Connected
                    </span>
                    <span>Lat: 12ms</span>
                    <span>Stable 2.0.1</span>
                    {/* <span className="ml-auto text-[#F0B90B] font-bold uppercase tracking-wider">Trading {currentSymbol} / USDT</span> */}
                    <span className="ml-auto text-[#F0B90B] font-bold uppercase tracking-wider">
                        {(() => {
                            const upper = currentSymbol.toUpperCase();
                            const quoteRegex = /(USDT|BUSD|BTC|ETH|BNB|USDC|DAI)$/;
                            const match = upper.match(quoteRegex);
                            const base = upper.replace(quoteRegex, "") || upper;
                            const quote = match ? match[1] : "USDT";
                            return `Trading ${base} / ${quote}`;
                        })()}
                    </span>
                </div>
            </footer>
        </div>
    );
};

export default function DynamicTrade() {
    const { symbol } = useParams();
    // Default to btcusdt if no symbol in URL
    const initialSymbol = symbol ? symbol.replace("_", "").toLowerCase() : "btcusdt";

    return (
        <BinanceWebSocketProvider initialSymbol={initialSymbol}>
            <BinanceOrderBookProvider depth={25}>
                <TradingProvider>
                    <DynamicTradeContent />
                </TradingProvider>
            </BinanceOrderBookProvider>
        </BinanceWebSocketProvider>
    );
}
