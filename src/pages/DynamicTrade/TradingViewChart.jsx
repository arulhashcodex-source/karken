import React, { useEffect, useRef, useState } from 'react';
import Datafeed from './datafeed';
import { useTradingContext } from '../../context/TradingContext';
import { useBinanceWebSocket } from '../../context/BinanceWebSocketContext';

const TradingViewChart = ({
    interval = '1',
    entryPrice = null,
    stopLoss = null,
    takeProfit = null,
}) => {
    const containerRef = useRef(null);
    const widgetRef = useRef(null);
    const { openOrders } = useTradingContext();
    const { currentSymbol } = useBinanceWebSocket();
    const symbol = currentSymbol.toUpperCase();

    const [isChartReady, setIsChartReady] = useState(false);
    const orderLinesRef = useRef({}); // Store order shape IDs by order ID
    const orderMetadataRef = useRef({}); // Store last plotted state to prevent duplicates

    useEffect(() => {
        if (!window.TradingView) {
            console.error('TradingView library not loaded');
            return;
        }

        console.log(`[TradingViewChart] Initializing for ${symbol}`);

        // Reset tracking on widget recreation
        setIsChartReady(false);
        orderLinesRef.current = {};
        orderMetadataRef.current = {};

        const widgetOptions = {
            symbol: symbol,
            datafeed: Datafeed,
            interval: interval,
            container: containerRef.current,
            library_path: '/charting_library/',
            locale: 'en',
            disabled_features: [
                'use_localstorage_for_settings',
                'volume_force_overlay',
                'header_symbol_search',
                'header_compare',
            ],
            enabled_features: [
                'study_templates',
                'side_toolbar_in_fullscreen_mode',
            ],
            charts_storage_url: 'https://saveload.tradingview.com',
            charts_storage_api_version: '1.1',
            client_id: 'tradingview.com',
            user_id: 'public_user_id',
            fullscreen: false,
            autosize: true,
            theme: 'dark',
            toolbar_bg: '#0B0E11',
            loading_screen: {
                backgroundColor: '#0B0E11',
                foregroundColor: '#F0B90B',
            },
            overrides: {
                'paneProperties.background': '#0B0E11',
                'paneProperties.backgroundType': 'solid',
                'paneProperties.vertGridProperties.color': '#2B3139',
                'paneProperties.horzGridProperties.color': '#2B3139',
                'mainSeriesProperties.candleStyle.upColor': '#0ECB81',
                'mainSeriesProperties.candleStyle.downColor': '#F6465D',
            },
        };

        try {
            widgetRef.current = new window.TradingView.widget(widgetOptions);
            widgetRef.current.onChartReady(() => {
                setTimeout(() => {
                    setIsChartReady(true);
                    console.log(`[TradingViewChart] Chart ready for ${symbol}`);
                }, 1000);
            });
        } catch (error) {
            console.error('Error creating TradingView widget:', error);
        }

        return () => {
            if (widgetRef.current) {
                try {
                    console.log(`[TradingViewChart] Removing widget for ${symbol}`);
                    widgetRef.current.remove();
                    widgetRef.current = null;
                } catch (error) {
                    console.error('Error removing TradingView widget:', error);
                }
            }
        };
    }, [symbol, interval]);

    // Robust Sync Logic
    useEffect(() => {
        if (!isChartReady || !widgetRef.current) return;

        let chart;
        try {
            chart = widgetRef.current.activeChart();
            if (!chart) return;
        } catch (e) {
            return;
        }

        const currentOrderIds = new Set(openOrders.map(o => (o.orderId || o.id || '').toString()));

        const removeOrderShapes = (id) => {
            const shapeIds = orderLinesRef.current[id];
            if (Array.isArray(shapeIds)) {
                // console.log(`[TradingViewChart] 🗑️ Removing ${shapeIds.length} lines for order ${id}`);
                shapeIds.forEach(eid => {
                    try {
                        const entity = chart.getShapeById(eid);
                        if (entity) {
                            chart.removeEntity(eid);
                        } else {
                            // If getShapeById isn't available or returns null, try direct removal
                            chart.removeEntity(eid);
                        }
                    } catch (e) {
                        // Ignore errors if shape is already gone
                    }
                });
            }
            delete orderLinesRef.current[id];
            delete orderMetadataRef.current[id];
        };

        // 1. Remove entities that should no longer exist (Cancelled or Filled)
        Object.keys(orderLinesRef.current).forEach(id => {
            if (!currentOrderIds.has(id)) {
                removeOrderShapes(id);
            }
        });

        // 2. Add or Update orders
        openOrders.forEach(order => {
            const id = (order.orderId || order.id || '').toString();
            if (!id) return;

            const price = parseFloat((order.price || '0').toString().replace(/,/g, ''));
            const tpPrice = order.takeProfit ? parseFloat(order.takeProfit.toString().replace(/,/g, '')) : null;
            const slPrice = order.stopLoss ? parseFloat(order.stopLoss.toString().replace(/,/g, '')) : null;

            if (isNaN(price)) return;

            const side = order.side?.toLowerCase();
            const color = side === 'buy' ? '#0ECB81' : '#F6465D';
            const metadata = orderMetadataRef.current[id];

            // Re-draw if price, side, status, tp, or sl changed
            if (metadata &&
                metadata.price === price &&
                metadata.side === order.side &&
                metadata.status === order.status &&
                metadata.tp === tpPrice &&
                metadata.sl === slPrice) {
                return;
            }

            try {
                // Remove existing entities for this order
                if (orderLinesRef.current[id]) {
                    removeOrderShapes(id);
                }

                const ts = Math.floor(Date.now() / 1000);
                const newEntityIds = [];

                // 2a. Plot Entry Line
                const entryId = chart.createMultipointShape(
                    [{ time: ts, price: price }],
                    {
                        shape: "horizontal_line",
                        text: `${order.status === 'Position' ? 'POS' : (side || '').toUpperCase()} Order`,
                        lock: true,
                        disableSelection: true,
                        overrides: {
                            linecolor: color,
                            linewidth: 2,
                            linestyle: 0,
                            showLabel: true,
                            textcolor: color,
                            fontsize: 11,
                            fontbold: true,
                            horzLabelsAlign: "right"
                        }
                    }
                );
                newEntityIds.push(entryId);

                // ... (TP/SL logic remains same)

                // 2b. Plot Take Profit Line
                if (tpPrice && !isNaN(tpPrice)) {
                    const tpId = chart.createMultipointShape(
                        [{ time: ts, price: tpPrice }],
                        {
                            shape: "horizontal_line",
                            text: "TP",
                            lock: true,
                            disableSelection: true,
                            overrides: {
                                linecolor: "#0ECB81",
                                linewidth: 1,
                                linestyle: 2, // Dashed
                                showLabel: true,
                                textcolor: "#0ECB81",
                                fontsize: 10,
                                horzLabelsAlign: "right"
                            }
                        }
                    );
                    newEntityIds.push(tpId);
                }

                // 2c. Plot Stop Loss Line
                if (slPrice && !isNaN(slPrice)) {
                    const slId = chart.createMultipointShape(
                        [{ time: ts, price: slPrice }],
                        {
                            shape: "horizontal_line",
                            text: "SL",
                            lock: true,
                            disableSelection: true,
                            overrides: {
                                linecolor: "#F6465D",
                                linewidth: 1,
                                linestyle: 2, // Dashed
                                showLabel: true,
                                textcolor: "#F6465D",
                                fontsize: 10,
                                horzLabelsAlign: "right"
                            }
                        }
                    );
                    newEntityIds.push(slId);
                }

                orderLinesRef.current[id] = newEntityIds;
                orderMetadataRef.current[id] = { price, side, status: order.status, tp: tpPrice, sl: slPrice };
            } catch (e) {
                console.warn(`[TradingViewChart] ❌ Failed to plot entities for order ${id}`, e);
            }
        });
    }, [openOrders, isChartReady]);

    return (
        <div className="h-full w-full bg-[#0B0E11]" ref={containerRef} />
    );
};

export default TradingViewChart;
