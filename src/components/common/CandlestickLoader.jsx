import React from 'react';

const CandlestickLoader = ({ text = "Syncing Book", className = "" }) => {
    return (
        <div className={`flex w-full h-full flex-col items-center justify-center py-4 ${className}`}>
            <div className="flex items-end gap-1.5 h-12 mb-3">
                {[
                    { color: 'green', delay: '0.1s' },
                    { color: 'red', delay: '0.2s' },
                    { color: 'green', delay: '0s' },
                    { color: 'red', delay: '0.3s' },
                    { color: 'green', delay: '0.15s' }
                ].map((candle, i) => (
                    <div key={i} className={`exact-candle candle-${candle.color}`} style={{ animationDelay: candle.delay }}>
                        <div className="wick top-wick"></div>
                        <div className="body"></div>
                        <div className="wick bottom-wick"></div>
                    </div>
                ))}
            </div>
            {text && (
                <span className="text-[10px] text-[#848E9C] font-semibold tracking-widest uppercase opacity-60">
                    {text}
                </span>
            )}
        </div>
    );
};

export default CandlestickLoader;
