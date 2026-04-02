import { useQuery } from "@tanstack/react-query";
import { getAllAssets } from "../../serviceApi/RegisterApi";

const useGetAssets = () => {
  return useQuery({
    queryKey: ["all-assets"],
    queryFn: async () => {
      const response = await getAllAssets();
      if (response.data.success) {
        return response.data.result.data;
      }
      throw new Error(response.data.message || "Failed to fetch assets");
    },
    // staleTime: 5 * 60 * 1000,
  });
};

export default useGetAssets;
