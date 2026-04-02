import { useQuery } from "@tanstack/react-query";
import { getBinanceData } from "../serviceApi/RegisterApi";

const useBinance = ({ page, limit }) => {
  return useQuery({
    queryKey: ["binance", page, limit],
    queryFn: () => getBinanceData({ page, limit }),
    keepPreviousData: true,
  });
};

export default useBinance;