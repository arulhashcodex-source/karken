import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { ThemeProvider } from "@/theme/theme-provider";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProfileProvider } from "./context/profileContext";
import { NotificationProvider } from "./context/NotificationContext";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>

      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        storageKey="vite-ui-theme"
      >
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
          <ProfileProvider>
            <NotificationProvider>
              <App />
            </NotificationProvider>
          </ProfileProvider>
        </GoogleOAuthProvider>
      </ThemeProvider>
          
    </QueryClientProvider>
  </React.StrictMode>,
);
