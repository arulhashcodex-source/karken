import axiosInstance from "./BaseUrl";

export const refreshToken = async () => {
  const response = await axiosInstance.post("/refresh-token");
  return response;
};

export const registerUser = async (data) => {
  const response = await axiosInstance.post("/register", data);
  return response;
};

export const verifyOtp = async (data) => {
  const response = await axiosInstance.post("/verify-otp", data);
  return response;
};

export const resendOtp = async (data) => {
  const response = await axiosInstance.post("/resend-otp", data);
  return response;
};

export const forgetPassword = async (data) => {
  const response = await axiosInstance.post("/forgot-password", data);
  return response;
};

export const verifyOtpForLoggedUsers = async (data) => {
  const response = await axiosInstance.post(
    "/verify-otp-for-logged-users",
    data,
  );
  return response;
};

export const resetPassword = async (data) => {
  const response = await axiosInstance.post("/reset-password", data);
  return response;
};

export const loginUser = async (data) => {
  const response = await axiosInstance.post("/login", data, {
    withCredentials: true,
  });
  return response;
};

export const setupTwoFA = async () => {
  const res = await axiosInstance.post("/2fa-setup");
  return res.data;
};

// Verify OTP during setup
export const verifyTwoFA = async (otp) => {
  const res = await axiosInstance.post("/verify-2fa", { otp });
  return res.data;
};

// Verify OTP during login
export const loginTwoFAVerify = async (otp) => {
  const res = await axiosInstance.post("/login/2fa-verify", { otp });
  return res.data;
};

export const disableTwoFA = async (otp) => {
  const res = await axiosInstance.post("/disable-2fa", { otp });
  return res.data;
};

// User Profile API
export const getUserProfile = async () => {
  const response = await axiosInstance.get("/get-profile");
  return response;
};

export const updateUserProfile = async (data) => {
  const response = await axiosInstance.patch("/update-profile", data);
  return response;
};

export const updateProfileImage = async (file) => {
  const formData = new FormData();
  formData.append("avatar", file);

  return axiosInstance.patch("/update-profile-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// Binance API
export const getBinanceData = async ({ page = 1, limit = 10 }) => {
  const response = await axiosInstance.get(
    `/binance?page=${page}&limit=${limit}`,
  );
  return response;
};

export const getBinanceMarketData = async ({ page = 1, limit = 10 }) => {
  const response = await axiosInstance.get(
    `/binance/market-data?page=${page}&limit=${limit}`,
  );
  return response;
};

export const getTopPairs = async () => {
  const response = await axiosInstance.get(`/binance/top-pairs`);
  return response;
};

export const getAllAssets = async () => {
  const response = await axiosInstance.get("/binance/assets");
  return response;
};

export const getWithdrawalAssets = async () => {
  const response = await axiosInstance.get("/binance/assets-for-withdrawal");
  return response;
};

export const getAccountBalancesWithAssetInfo = async ({
  page = 1,
  limit = 10,
  search = "",
  hideLow = false,
} = {}) => {
  const response = await axiosInstance.get(
    `/binance/balances-with-info?page=${page}&limit=${limit}&search=${search}&hideLow=${hideLow}`,
  );
  return response;
};

//ownWallet API
export const getOwnWalletBalances = async ({
  page = 1,
  limit = 10,
  search = "",
  hideLow = false,
} = {}) => {
  const response = await axiosInstance.get(
    `/wallet/balances?page=${page}&limit=${limit}&search=${search}&hideLow=${hideLow}`,
  );
  return response;
};


// Ticket API
export const createTicket = async (data) => {
  const response = await axiosInstance.post("/create-ticket", data);
  return response;
};

export const getTicketById = async (id) => {
  const response = await axiosInstance.get(`/get-ticket-by-id/${id}`);
  return response;
};

export const getAllTicketsByUserId = async () => {
  const response = await axiosInstance.get(`/get-all-tickets-by-user`);
  return response;
};

export const getAllAdminTickets = async () => {
  const response = await axiosInstance.get(`/admin/get-all-tickets`);
  return response;
};

// P2P Order & Chat API
export const createP2POrder = async (data) => {
  const response = await axiosInstance.post("/p2p/create-trade", data);
  return response;
};

export const getP2POrderById = async (id) => {
  const response = await axiosInstance.get(`/p2p/order/${id}`);
  return response;
};

export const getMyP2POrders = async () => {
  const response = await axiosInstance.get("/p2p/my-orders");
  return response;
};

// P2P Post API
// export const createP2PPost = async (data) => {
//     const response = await axiosInstance.post("/p2p/create-post", data);
//     return response;
// };

// export const getAllP2PPosts = async (params) => {
//     const response = await axiosInstance.get("/p2p/all-posts", { params });
//     return response;
// };

// export const getMyP2PPosts = async () => {
//     const response = await axiosInstance.get("/p2p/my-posts");
//     return response;
// };

export const sendMessageToTicket = async (ticketId, text) => {
  const response = await axiosInstance.post(
    `/ticket/${ticketId}/send-message`,
    { text },
  );
  return response;
};

// Withdraw API
export const createWithdraw = async (data) => {
  const response = await axiosInstance.post("/withdraw/create", data);
  return response;
};

export const getWithdrawHistory = async (params) => {
    const response = await axiosInstance.get("/withdraw/history", { params });
    return response;
};

export const getPairBalances = async (pair) => {
    const response = await axiosInstance.get(`/binance/spot/available-balances/?pair=${pair}`);
    return response;
};


