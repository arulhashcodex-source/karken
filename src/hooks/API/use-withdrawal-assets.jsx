import { useQuery } from "@tanstack/react-query";
import { getWithdrawalAssets } from "../../serviceApi/RegisterApi";

const useWithdrawalAssets = () => {
    return useQuery({
        queryKey: ["withdrawal-assets"],
        queryFn: async () => {
            const response = await getWithdrawalAssets();
            if (response.data.success) {
                return response.data.result.data;
            }
            throw new Error(response.data.message || "Failed to fetch withdrawal assets");
        },
        staleTime: 5 * 60 * 1000, // 5 minutes cache
    });
};

export default useWithdrawalAssets;
