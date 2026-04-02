import { Routes, Route } from "react-router-dom";

import { AuthLayout, DashboardLayout } from "@/layouts";

import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

import {
  Login,
  Register,
  OTPPage,
  ResendForm,
  Forget,
  Reset,
} from "@/pages/auth";

import Home from "@/pages/Home";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/Profile";
import Security from "@/pages/security";
import Deposit from "@/pages/deposit";
import Withdraw from "@/pages/Withdraw";
import BuyCrypto from "@/pages/BuyCrypto";
import Market from "@/pages/Market";
import History from "@/pages/History";
import Kyc from "@/pages/kyc";
import Support from "@/pages/support";
import P2P from "@/pages/P2p/P2P";
import NotFound from "@/pages/NotFound";
import HeaderLayout from "@/layouts/HeaderLayout";
import { Toaster } from "@/components/ui/sonner";
import Spot from "@/pages/Spot";

// import Spot from "@/pages/Spot";
import Order from "@/pages/P2p/order";
import PostAd from "@/pages/P2p/postAd";
import MyAds from "@/pages/P2p/myAds";
import PaymentMethod from "@/pages/P2p/paymentMethod";
// import { Toaster } from "@/components/ui/sonner";
import { Click } from "@/components/animate-ui/primitives/effects/click";
import TradeMain from "@/pages/Trade/TradeMain";
import P2PChat from "@/pages/P2p/P2PChat";
import DynamicTrade from "@/pages/DynamicTrade/DynamicTrade";
// import Meta from "@/pages/DynamicTrade/Meta";
import OrderDetail from "@/pages/P2p/orderdetail";
import OwnWallet from "@/pages/OwnWallet";
import { MarketDataProvider } from "@/context/MarketDataContext";


const AppRoutes = () => {
  return (
    <>
      {/* <Click disabled /> */}
      <Toaster richColors position="top-right" />
      <MarketDataProvider>
        <Routes>
          {/* -------- PUBLIC ROUTES -------- */}
          <Route element={<PublicRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/otp" element={<OTPPage />} />
              <Route path="/resend" element={<ResendForm />} />
              <Route path="/forget" element={<Forget />} />
              <Route path="/reset" element={<Reset />} />
            </Route>
          </Route>

          {/* -------- PROTECTED DASHBOARD ROUTES -------- */}
          <Route element={<ProtectedRoute />}>
            <Route element={<HeaderLayout />}>
              <Route path="/market" element={<Market />} />
              <Route path="/p2p" element={<P2P />} />
              <Route path="/trade" element={<DynamicTrade />} />
              <Route path="/trade/:symbol" element={<DynamicTrade />} />
              <Route path="/dynamic-trade" element={<DynamicTrade />} />
              <Route path="/dynamic-trade/:symbol" element={<DynamicTrade />} />
              {/* <Route path="/meta" element={<Meta />} /> */}
              <Route path="/order" element={<Order />} />
              <Route path="/PaymentMethod" element={<PaymentMethod />} />
              <Route path="/postAd" element={<PostAd />} />
              <Route path="/myads" element={<MyAds />} />
              <Route path="/p2pchat" element={<P2PChat />} />
              <Route path="/orderdetail/:id" element={<OrderDetail />} />

            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/security" element={<Security />} />
              <Route path="/deposit" element={<Deposit />} />
              <Route path="/withdraw" element={<Withdraw />} />
              <Route path="/buycrypto" element={<BuyCrypto />} />
              <Route path="/market" element={<Market />} />
              <Route path="/history" element={<History />} />
              <Route path="/kyc" element={<Kyc />} />
              <Route path="/support" element={<Support />} />
              <Route path="/spot" element={<Spot />} />
              <Route path="ownwallet" element={<OwnWallet />} />
              {/* <Route path="/sample-socket" element={<Socket />} /> */}
            </Route>
          </Route>

          {/* -------- 404 -------- */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </MarketDataProvider>

    </>
  );
};

export default AppRoutes;
