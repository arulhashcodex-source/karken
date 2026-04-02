import { Outlet } from "react-router-dom";
import { AppHeader } from "@/components/header/AppHeader";

const AppLayout = () => {
    return (

        <main className="min-h-screen">
            <Outlet />
        </main>
    );
};

export default AppLayout;
