import React, { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { ThemeProvider } from "./context/ThemeContext";

const App = () => {

  useEffect(() => {
    // document.documentElement.style.setProperty("--primary", '#bcfd0bff');
    document.documentElement.style.setProperty("--primary", '#7132f5');
    document.documentElement.style.setProperty("--primary-foreground", '#000000ff');
  }, []);


  return (
    <BrowserRouter>
      <ThemeProvider>
        <AppRoutes />
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
