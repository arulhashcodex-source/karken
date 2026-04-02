import { Navigate, Outlet } from "react-router-dom";

const PublicRoute = () => {
  const token = localStorage.getItem("token");
  const isTwoFA = localStorage.getItem("isTwoFA") === "true";

  return (token && !isTwoFA) ? <Navigate to="/" replace /> : <Outlet />;
};

export default PublicRoute;
