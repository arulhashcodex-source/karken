import React from 'react';
import { useBinanceWebSocket } from '../../context/BinanceWebSocketContext';
import { useNavigate } from 'react-router-dom';

// Mock hot pairs data matching the design
const hotPairs = [
    { symbol: 'BTC/USDT', price: '+3.92%', value: '89,493.4', isPositive: true },
    { symbol: 'ETH/USDT', price: '+1.85%', value: '3,245.67', isPositive: true },
    { symbol: 'SOL/USDT', price: '+4.12%', value: '145.23', isPositive: true },
    { symbol: 'XRP/USDT', price: '-2.34%', value: '0.5847', isPositive: false },
    { symbol: 'ADA/USDT', price: '+1.67%', value: '0.4521', isPositive: true },
    { symbol: 'DOGE/USDT', price: '-0.89%', value: '0.0823', isPositive: false },
    { symbol: 'MATIC/USDT', price: '+3.45%', value: '0.8934', isPositive: true },
    { symbol: 'AVAX/USDT', price: '+2.78%', value: '38.45', isPositive: true },
    { symbol: 'DOT/USDT', price: '-1.23%', value: '7.234', isPositive: false },
    { symbol: 'LINK/USDT', price: '+5.67%', value: '14.89', isPositive: true },
    { symbol: 'UNI/USDT', price: '+2.34%', value: '6.78', isPositive: true },
    { symbol: 'ATOM/USDT', price: '-0.56%', value: '9.45', isPositive: false },
    { symbol: 'LTC/USDT', price: '+1.89%', value: '85.67', isPositive: true },
    { symbol: 'BCH/USDT', price: '+3.12%', value: '234.56', isPositive: true },
    { symbol: 'NEAR/USDT', price: '-1.45%', value: '2.34', isPositive: false },
    { symbol: 'APT/USDT', price: '+4.56%', value: '8.92', isPositive: true },
    { symbol: 'ARB/USDT', price: '+2.89%', value: '1.23', isPositive: true },
    { symbol: 'OP/USDT', price: '-0.67%', value: '2.45', isPositive: false },
];

const HotPairsMarquee = () => {
    const navigate = useNavigate();
    const { changeSymbol } = useBinanceWebSocket();
    // Duplicate the array for seamless infinite scroll
    const duplicatedPairs = [...hotPairs, ...hotPairs];

    const handlePairClick = (symbol) => {
        const formatted = symbol.replace('/', '_');
        navigate(`/trade/${formatted}`);
    };

    return (
        <div className="w-full bg-[#0B0E11] border-b border-[#1E2329] overflow-hidden">
            <div className="relative h-8 flex items-center">
                {/* Marquee Container */}
                <div className="flex animate-marquee hover:pause-marquee">
                    {duplicatedPairs.map((pair, index) => (
                        <div
                            key={`${pair.symbol}-${index}`}
                            onClick={() => handlePairClick(pair.symbol)}
                            className="flex items-center gap-1 px-4 whitespace-nowrap cursor-pointer hover:bg-[#1E2329] transition-colors group"
                        >
                            <span className="text-[11px] font-bold text-[#EAECEF] group-hover:text-[#F0B90B]">
                                {pair.symbol}
                            </span>
                            <span className="text-[10px] text-[#848E9C]">
                                {pair.value}
                            </span>
                            <span
                                className={`text-[11px] font-bold ${pair.isPositive ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                                    }`}
                            >
                                {pair.price}
                            </span>
                            <div className="w-px h-3 bg-[#2B3139] ml-4" />
                        </div>
                    ))}
                </div>

                {/* Gradient Overlays for smooth edges */}
                <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#0B0E11] to-transparent pointer-events-none z-10" />
                <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#0B0E11] to-transparent pointer-events-none z-10" />
            </div>

            {/* CSS Animation */}
            <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-marquee {
          animation: marquee 90s linear infinite;
        }

        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
        </div>
    );
};

export default HotPairsMarquee;
