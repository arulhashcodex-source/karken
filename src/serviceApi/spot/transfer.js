import axiosInstance from "../BaseUrl";

export const transferWallet = async (data) => {
    const response = await axiosInstance.post("/wallet/transfer", data);
    return response;
};
