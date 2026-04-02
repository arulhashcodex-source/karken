// routes/ProtectedRoute.jsx
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
  const token = localStorage.getItem("token");
  const isTwoFA = localStorage.getItem("isTwoFA") === "true";

  return (token && !isTwoFA) ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
