import { useQuery } from "@tanstack/react-query";
import { getAccountBalancesWithAssetInfo } from "../../serviceApi/RegisterApi";

const useWalletBalances = ({ page = 1, limit = 10, search = "", hideLow = false } = {}) => {
  return useQuery({
    queryKey: ["account-balances", page, limit, search, hideLow],
    queryFn: () => getAccountBalancesWithAssetInfo({ page, limit, search, hideLow }),
    refetchInterval: 30000, // Refetch every 30 seconds
    keepPreviousData: true,
  });
};

export default useWalletBalances;
