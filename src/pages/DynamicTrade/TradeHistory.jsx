import React, { useState } from 'react';
import { ChevronDown, Settings, Edit2, Check, X as CloseIcon, Trash2 } from 'lucide-react';
import { useTradingContext } from '../../context/TradingContext';

const EditableCell = ({ value, onSave, label }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value);

    if (isEditing) {
        return (
            <div className="flex items-center gap-1 bg-[#1E2329] rounded px-1 min-w-[80px]">
                <input
                    autoFocus
                    className="bg-transparent w-full outline-none text-[11px] text-white"
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            onSave(tempValue);
                            setIsEditing(false);
                        } else if (e.key === 'Escape') {
                            setTempValue(value);
                            setIsEditing(false);
                        }
                    }}
                />
                <button onClick={() => { onSave(tempValue); setIsEditing(false); }} className="text-[#0ECB81] hover:opacity-80">
                    <Check size={12} />
                </button>
                <button onClick={() => { setTempValue(value); setIsEditing(false); }} className="text-[#F6465D] hover:opacity-80">
                    <CloseIcon size={12} />
                </button>
            </div>
        );
    }

    return (
        <div
            className="group flex items-center gap-1 cursor-pointer hover:bg-[#1E2329] rounded px-1 -ml-1 transition-colors"
            onClick={() => setIsEditing(true)}
        >
            <span>{value}</span>
            <Edit2 size={10} className="text-[#848E9C] opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    );
};

const TradeHistory = () => {
    const { 
        openOrders, 
        orderHistory, 
        myTrades, 
        counts,
        cancelOrder, 
        cancellingOrderIds
    } = useTradingContext();
    const [activeMainTab, setActiveMainTab] = useState('open-orders');
    const [activeSubTab, setActiveSubTab] = useState('basic-orders');

    // Main tabs configuration
    const mainTabs = [
        { id: 'open-orders', label: 'Open Orders', count: counts.open },
        { id: 'order-history', label: 'Order History', count: counts.history },
        { id: 'trade-history', label: 'Trade History', count: counts.trades },
    ];

    // Sub tabs for Open Orders
    const subTabs = [
        { id: 'basic-orders', label: 'Basic Orders', count: openOrders.length },
    ];

    // Table columns configuration
    const columns = [
        'Time',
        'Pair',
        'Side',
        'Type',
        'Order Price',
        'Amount',
        'Status',
    ];

    const formatTime = (timestamp) => {
        if (!timestamp) return '--';
        return new Date(timestamp).toLocaleString('en-US', {
            hour12: false,
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="flex flex-col h-full bg-[#0B0E11] text-white">
            {/* Main Tabs */}
            <div className="flex items-center border-b border-[#2B3139] px-0">
                <div className="flex items-center gap-4 flex-1 overflow-x-auto no-scrollbar">
                    {mainTabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveMainTab(tab.id)}
                            className={`py-3 px-3 text-xs font-medium transition-colors relative whitespace-nowrap ${activeMainTab === tab.id
                                ? 'text-[#F0B90B]'
                                : 'text-[#848E9C] hover:text-white'
                                }`}
                        >
                            {tab.label}
                            {tab.count !== null && (
                                <span className="ml-1">({tab.count})</span>
                            )}
                            {activeMainTab === tab.id && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F0B90B]" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table Header */}
            <div className="flex items-center px-3 py-2 border-b border-[#2B3139] text-[11px] text-[#848E9C] bg-[#181A20]/30 font-medium">
                {columns.map((column, index) => (
                    <div
                        key={column}
                        className={`${index === 0
                                ? 'w-[140px]'
                                : index === 1
                                    ? 'w-[90px]'
                                    : index === 2
                                        ? 'w-[60px]'
                                        : 'flex-1'
                            }`}
                    >
                        {column}
                    </div>
                ))}
                {activeMainTab === 'open-orders' && <div className="w-[80px] text-right">Action</div>}
            </div>

            {/* Content List */}
            <div className="flex-1 overflow-y-auto">
                {activeMainTab === 'open-orders' ? (
                    openOrders.length > 0 ? (
                        <div className="flex flex-col">
                            {[...openOrders].sort((a, b) => b.time - a.time).map((order) => (
                                <div
                                    key={order.orderId}
                                    className="flex items-center px-3 py-2.5 border-b border-[#2B3139] text-[11px] hover:bg-[#1E2329]/30 transition-colors group animate-in fade-in duration-300"
                                >
                                    <div className="w-[140px] text-[#848E9C]">{formatTime(order.time)}</div>
                                    <div className="w-[90px] font-bold">{order.symbol}</div>
                                    <div className={`w-[60px] font-bold ${order.side === 'BUY' ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                                        {order.side}
                                    </div>
                                    <div className="flex-1 text-[#EAECEF] uppercase">{order.type}</div>
                                    <div className="flex-1 tabular-nums text-[#EAECEF]">
                                        {parseFloat(order.price) > 0 ? order.price : 'Market'}
                                    </div>
                                    <div className="flex-1 tabular-nums text-[#EAECEF]">{order.origQty}</div>
                                    
                                    <div className="flex-1 text-[#848E9C] uppercase">{order.status}</div>
                                    <div className="w-[80px] text-right">
                                        <button
                                            onClick={() => cancelOrder(order.orderId, order.symbol)}
                                            disabled={cancellingOrderIds.includes(order.orderId)}
                                            className={`text-[#F6465D] hover:bg-[#F6465D]/10 p-1.5 rounded transition-colors ${cancellingOrderIds.includes(order.orderId) ? 'opacity-30 cursor-not-allowed' : ''}`}
                                            title="Cancel Order"
                                        >
                                            <Trash2 size={14} className={cancellingOrderIds.includes(order.orderId) ? 'animate-pulse' : ''} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20">
                            <p className="text-sm text-[#848E9C]">No open orders</p>
                        </div>
                    )
                ) : activeMainTab === 'order-history' ? (
                    orderHistory.length > 0 ? (
                        <div className="flex flex-col">
                            {[...orderHistory].sort((a, b) => b.time - a.time).map((order) => (
                                <div
                                    key={order.orderId}
                                    className="flex items-center px-3 py-2.5 border-b border-[#2B3139] text-[11px] hover:bg-[#1E2329]/30 transition-colors group animate-in fade-in duration-300"
                                >
                                    <div className="w-[140px] text-[#848E9C]">{formatTime(order.time)}</div>
                                    <div className="w-[90px] font-bold text-[#848E9C]">{order.symbol}</div>
                                    <div className={`w-[60px] font-bold ${order.side === 'BUY' ? 'text-[#0ECB81]/70' : 'text-[#F6465D]/70'}`}>
                                        {order.side}
                                    </div>
                                    <div className="flex-1 text-[#848E9C] uppercase">{order.type}</div>
                                    <div className="flex-1 tabular-nums text-[#848E9C]">{order.price}</div>
                                    <div className="flex-1 tabular-nums text-[#848E9C]">{order.origQty}</div>
                                    
                                    <div className={`flex-1 font-bold ${order.status === 'FILLED' ? 'text-[#0ECB81]' : 'text-[#848E9C]'}`}>
                                        {order.status}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20">
                            <p className="text-sm text-[#848E9C]">No order history</p>
                        </div>
                    )
                ) : activeMainTab === 'trade-history' ? (
                    myTrades.length > 0 ? (
                        <div className="flex flex-col">
                            {[...myTrades].sort((a, b) => b.time - a.time).map((trade) => (
                                <div
                                    key={trade.id}
                                    className="flex items-center px-3 py-2.5 border-b border-[#2B3139] text-[11px] hover:bg-[#1E2329]/30 transition-colors group animate-in fade-in duration-300"
                                >
                                    <div className="w-[140px] text-[#848E9C]">{formatTime(trade.time)}</div>
                                    <div className="w-[90px] font-bold text-[#848E9C]">{trade.symbol}</div>
                                    <div className={`w-[60px] font-bold ${trade.isBuyer ? 'text-[#0ECB81]/70' : 'text-[#F6465D]/70'}`}>
                                        {trade.isBuyer ? 'Buy' : 'Sell'}
                                    </div>
                                    <div className="flex-1 text-[#848E9C] uppercase">
                                        {trade.type || 
                                         orderHistory.find(o => o.orderId === trade.orderId)?.type || 
                                         openOrders.find(o => o.orderId === trade.orderId)?.type || 
                                         'LIMIT'}
                                    </div>
                                    <div className="flex-1 tabular-nums text-[#848E9C]">{trade.price}</div>
                                    <div className="flex-1 tabular-nums text-[#848E9C]">{trade.qty}</div>
                                    
                                    <div className="flex-1 text-[#0ECB81] font-bold">COMPLETED</div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20">
                            <p className="text-sm text-[#848E9C]">No trade history</p>
                        </div>
                    )
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center py-20">
                        <p className="text-sm text-[#848E9C]">No data available</p>
                    </div>
                )}
            </div>
        </div>
    );
};


export default TradeHistory;
