import axiosInstance from "../BaseUrl";

export const createP2PPostApi = async (data) => {
    try {
        const response = await axiosInstance.post("/p2p/create-post", data);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getAllPostExceptMyPostApi = async (params) => {
    try {
        const response = await axiosInstance.get("/p2p/all-posts-except-mine", { params });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getMyPostsApi = async (params) => {
    try {
        const response = await axiosInstance.get("/p2p/my-posts", { params });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const cancelPostApi = async (id) => {
    try {
        const response = await axiosInstance.delete(`/p2p/delete-post/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};