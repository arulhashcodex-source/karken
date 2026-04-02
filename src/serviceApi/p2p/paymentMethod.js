import axiosInstance from "../BaseUrl";

export const uploadPaymentImage = async (file) => {
    try {
        const formData = new FormData();
        formData.append("image", file);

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

export const addPaymentMethodApi = async (data) => {
    try {
        const response = await axiosInstance.post("/p2p/add-payment-method", data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getPaymentMethodsApi = async () => {
    try {
        const response = await axiosInstance.get("/p2p/get-payment-methods");
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const deletePaymentMethodApi = async (id) => {
    try {
        const response = await axiosInstance.delete(`/p2p/delete-payment-method/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const updatePaymentMethodApi = async (id, data) => {
    try {
        const response = await axiosInstance.patch(`/p2p/update-payment-method/${id}`, data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getPaymentMethodTypesApi = async () => {
    try {
        const response = await axiosInstance.get("/p2p/get-payment-types");
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};