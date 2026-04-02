import { Outlet } from "react-router-dom";
import AppHeader from "@/components/header/AppHeader";

const HeaderLayout = () => {
    return (
        <div className="min-h-screen flex flex-col">
            <AppHeader />
            <main className="flex-1 flex">
                <Outlet />
            </main>
        </div>
    );
};

export default HeaderLayout;
