import React from "react";
import { Outlet } from "react-router-dom";
import { StarsBackground } from "@/components/animate-ui/components/backgrounds/stars"
import { Toaster } from "@/components/ui/sonner";
import "./layouts.css"

const AuthLayout = () => {
  return (

    <div className="flex flex-col items-center justify-center gap-6 p-6 md:p-10 min-h-screen">
      <div className="absolute inset-0">
        <StarsBackground />

      </div>

      {/* Auth container */}
      <div className="shadow-lg   w-full sm:w-[27rem]">
        <Outlet />
        <Toaster richColors position="top-right" />

      </div>
    </div>

  );
};

export default AuthLayout;
