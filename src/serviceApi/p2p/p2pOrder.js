import axiosInstance from "../BaseUrl";

export const createTradeOrderApi = async (data) => {
    try {
        const response = await axiosInstance.post("/p2p/create-trade-order", data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const uploadTradeImageApi = async (formData) => {
    try {
        const response = await axiosInstance.post("/p2p/upload-trade-image", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getTradeOrderApi = async (id) => {
    try {
        const response = await axiosInstance.get(`/p2p/get-trade-order/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const confirmPaymentApi = async (data) => {
    try {
        const response = await axiosInstance.post("/p2p/confirm-payment", data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const releaseAssetsApi = async (data) => {
    try {
        const response = await axiosInstance.post("/p2p/release-assets", data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};
export const getUserOrdersApi = async (params) => {
    try {
        const response = await axiosInstance.get("/p2p/my-orders", { params });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const cancelTradeOrderApi = async (data) => {
    try {
        const response = await axiosInstance.post("/p2p/cancel-order", data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getOrderByIdApi = async (id) => {
    try {
        const response = await axiosInstance.get(`/p2p/order/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
}

export const sendP2PMessageApi = async (data) => {
    try {
        const response = await axiosInstance.post("/p2p/send-message", data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
}
