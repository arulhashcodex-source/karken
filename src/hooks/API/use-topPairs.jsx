import { useQuery } from "@tanstack/react-query";
import { getTopPairs } from "../../serviceApi/RegisterApi";

const useBinanceTopPairs = () => {
  return useQuery({
    queryKey: ["binance-top-pairs"],
    queryFn: getTopPairs,
    staleTime: 10_000,          
    refetchInterval: 10_000,    
    keepPreviousData: true,
  });
};

export default useBinanceTopPairs;
