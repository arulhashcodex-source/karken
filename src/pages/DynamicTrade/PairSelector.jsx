import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Star,
  ChevronRight,
  X,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBinanceWebSocket } from "../../context/BinanceWebSocketContext";
import { useMarketData } from "../../context/MarketDataContext";
import {
  getOrderBook,
  getMarketDataForSpot,
} from "../../serviceApi/spot/Trade";
import {
  formatPriceSmart,
  formatPriceFixed6,
} from "../../utils/priceFormatter";

const PairSelector = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { changeSymbol, currentSymbol } = useBinanceWebSocket();
  const { getFormattedMarketData, isConnected, formatPriceForSymbol } =
    useMarketData();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("USDT");
  const [activeCategory, setActiveCategory] = useState("Spot");
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("trading-favorites");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [orderBook, setOrderBook] = useState(null);
  const [getmarketData, setGetMarketData] = useState(null);

  // fetch market data for current symbol to show in the selector
  useEffect(() => {
    const fetchData = async () => {
      if (!currentSymbol) return;
      try {
        const [orderBookRes, marketDataRes] = await Promise.all([
          getOrderBook({ symbol: currentSymbol }),
          getMarketDataForSpot({ symbol: currentSymbol }),
        ]);
        setOrderBook(orderBookRes.data);
        setGetMarketData(marketDataRes.data);
      } catch (error) {
        console.error("Error fetching data for PairSelector:", error);
      }
    };
    fetchData();
  }, [currentSymbol]);

  // console.log("Order Book Data:", orderBook);

  // Save favorites
  useEffect(() => {
    localStorage.setItem("trading-favorites", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (e, symbol) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(symbol)
        ? prev.filter((s) => s !== symbol)
        : [...prev, symbol],
    );
  };

  const marketData = useMemo(() => {
    if (activeCategory === "Favorites") {
      // For favorites, we need to find data for all favorited symbols
      // This is a bit inefficient if we don't have a direct lookup, but getFormattedMarketData returns a subset
      // Better to direct access marketData if we exported it raw, but getFormattedMarketData is safer.
      // Let's assume for now we scan 'USDT' pairs or we search globally.
      // For simplicity, let's grab USDT and BUSD and others and filter.
      // OR better: The context could export a 'getSymbolData(symbol)'
      // But let's work with what we have. We'll search across common quote assets.
      const usdt = getFormattedMarketData("USDT");
      const busd = getFormattedMarketData("BUSD");
      const btc = getFormattedMarketData("BTC");
      const all = [...usdt, ...busd, ...btc];
      // Deduplicate by symbol just in case
      return all.filter((item) => favorites.includes(item.symbol));
    }
    return getFormattedMarketData(activeTab);
  }, [getFormattedMarketData, activeTab, activeCategory, favorites]);

  const filteredPairs = useMemo(() => {
    return marketData
      .filter((p) => p.symbol.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        // Sort by volume descending by default
        return parseFloat(b.volume) - parseFloat(a.volume);
      });
  }, [marketData, search]);

  if (!isOpen) return null;

  const handleSelect = (pair) => {
    // Format: BTC_USDT
    const urlFormat = `${pair.baseAsset}_${pair.quoteAsset}`;
    navigate(`/trade/${urlFormat}`);
    onClose();
  };

  return (
    <div className="absolute top-[60px] left-0 w-[420px] bg-[#1E2329] border border-[#2B3139] shadow-2xl z-[1000] rounded-br-lg overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col max-h-[100vh]">
      {/* Search Bar */}
      <div className="p-3 border-b border-[#2B3139] shrink-0">
        <div className="relative flex items-center bg-[#0B0E11] rounded px-3 py-2 border border-[#2B3139] focus-within:border-[#F0B90B] transition-colors">
          <Search size={14} className="text-[#848E9C] mr-2" />
          <input
            type="text"
            placeholder="Search"
            className="bg-transparent outline-none text-xs text-white w-full placeholder:text-[#474D57] uppercase"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          {!isConnected && (
            <span className="text-[9px] text-red-500 ml-2 whitespace-nowrap">
              Connecting...
            </span>
          )}
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex px-3 gap-4 border-b border-[#2B3139] bg-[#1E2329] shrink-0">
        {["Favorites", "Spot"].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`py-2.5 text-[11px] font-medium transition-colors relative ${activeCategory === cat ? "text-[#F0B90B]" : "text-[#848E9C] hover:text-white"}`}
          >
            {cat}
            {activeCategory === cat && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F0B90B]" />
            )}
          </button>
        ))}
      </div>

      {/* Sub Tabs (Quote Asset) - Only for Spot */}
      {activeCategory === "Spot" && (
        <div className="flex p-2 gap-2 overflow-x-auto no-scrollbar border-b border-[#2B3139] bg-[#1E2329] shrink-0">
          {["USDT", "BUSD", "BTC", "ETH", "BNB"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${activeTab === tab ? "bg-[#2B3139] text-[#F0B90B]" : "text-[#848E9C] hover:text-white"}`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* Table Header */}
      <div className="flex px-4 py-2 text-[10px] text-[#848E9C] border-b border-[#2B3139] bg-[#1E2329] shrink-0">
        <div className="flex-[2] flex gap-1 cursor-pointer hover:text-white transition-colors">
          Pair
        </div>
        <div className="flex-[1.5] text-right cursor-pointer hover:text-white transition-colors">
          Price
        </div>
        <div className="flex-[1.5] text-right cursor-pointer hover:text-white transition-colors">
          Change
        </div>
      </div>

      {/* Pair List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {filteredPairs.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-[#474D57]">
            <Search size={24} className="mb-2 opacity-50" />
            <span className="text-xs">No pairs found</span>
          </div>
        ) : (
          filteredPairs.map((pair) => (
            <div
              key={pair.symbol}
              onClick={() => handleSelect(pair)}
              className={`flex px-4 py-2 hover:bg-[#2B3139] cursor-pointer group transition-colors border-b border-[#2B3139]/30 last:border-0 ${currentSymbol.toUpperCase() === pair.symbol.replace("/", "") ? "bg-[#2B3139]" : ""}`}
            >
              {/* Pair Name */}
              <div className="flex-[2] flex items-center gap-2 overflow-hidden">
                <button
                  onClick={(e) => toggleFavorite(e, pair.symbol)}
                  className="p-1 -ml-1 hover:bg-[#474D57]/20 rounded-full transition-colors"
                >
                  <Star
                    size={12}
                    className={`${favorites.includes(pair.symbol) ? "text-[#F0B90B] fill-[#F0B90B]" : "text-[#474D57] group-hover:text-[#F0B90B]"}`}
                  />
                </button>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white uppercase truncate flex items-center gap-1">
                    {pair.baseAsset}
                    <span className="text-[#474D57] font-medium text-[10px]">
                      /{pair.quoteAsset}
                    </span>
                  </span>
                  <span className="text-[10px] text-[#474D57]">
                    Vol{" "}
                    {parseFloat(pair.volume).toLocaleString(undefined, {
                      maximumFractionDigits: 0,
                      notation: "compact",
                    })}
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="flex-[1.5] text-right flex flex-col justify-center">
                <span className="text-xs font-medium text-[#EAECEF]">
                  {/* Use formatted price with .toFixed(6) for small prices */}
                  {formatPriceSmart(pair.price)}
                </span>
              </div>

              {/* Change */}
              <div className="flex-[1.5] text-right flex flex-col justify-center items-end">
                <span
                  className={`text-xs font-bold ${parseFloat(pair.change) >= 0 ? "text-[#0ECB81]" : "text-[#F6465D]"}`}
                >
                  {parseFloat(pair.change) > 0 ? "+" : ""}
                  {pair.change}%
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PairSelector;
