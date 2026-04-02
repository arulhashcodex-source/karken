import { useQuery } from "@tanstack/react-query";
import { getOwnWalletBalances } from "../../serviceApi/RegisterApi";

const useOwnWalletBalances = ({ page = 1, limit = 10, search = "", hideLow = false } = {}) => {
  return useQuery({
    queryKey: ["own-wallet-balances", page, limit, search, hideLow],
    queryFn: () => getOwnWalletBalances({ page, limit, search, hideLow }),
    refetchInterval: 30000, // Refetch every 30 seconds
    keepPreviousData: true,
  });
};

export default useOwnWalletBalances;


