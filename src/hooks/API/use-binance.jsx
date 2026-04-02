import { useQuery } from "@tanstack/react-query";
import { getBinanceMarketData } from "../../serviceApi/RegisterApi";

const useBinance = ({ page, limit }) => {
  return useQuery({
    queryKey: ["binance-market", page, limit],
    queryFn: () => getBinanceMarketData({ page, limit }),
    keepPreviousData: true,
  });
};

export default useBinance;
