import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import NavDropdown from "./NavDropdown";
import { Search, Menu, X, Bell, CircleX } from "lucide-react";
import { ThemeToggle } from "@/theme/theme-toggle";
import { useNavigate, NavLink } from "react-router-dom";
import darkLogo from "../../img/dark.webp";
import lightlogo from "../../img/light.webp";
import { useContext, useState } from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeContext } from "@/context/ThemeContext";
import { useThemeConfig } from "@/context/ThemeContext";
import { TypingText } from "../animate-ui/primitives/texts/typing";
import {
    Drawer,
    DrawerTrigger,
    DrawerContent,
    DrawerClose,
} from "@/components/ui/drawer";
import {
    LayoutDashboard,
    BarChart3,
    CreditCard,
    TrendingUp,
    CircleDollarSign,
    Wallet,
    Handshake,
    LogOut
} from "lucide-react";
import NotificationPanel from "./NotificationPanel";

const AppHeader = () => {
    const navigate = useNavigate();
    const ctx = useThemeConfig();
    const isLightMode = ctx?.theme === "light";


    const [open, setOpen] = useState(false);

    const navItems = [
        { label: "Dashboard", path: "/", icon: LayoutDashboard },
        { label: "Markets", path: "/market", icon: BarChart3 },
        { label: "Buy Crypto", path: "/buycrypto", icon: CreditCard },
        { label: "P2P Trading", path: "/p2p", icon: Handshake },
        { label: "Trade", path: "/trade", icon: TrendingUp },
        { label: "Spot", path: "/spot", icon: CircleDollarSign },
        { label: "Margin", path: "/margin", icon: Wallet },
        // Logout item 👇
        { label: "Logout", path: "/login", icon: LogOut, danger: true },
    ];

    const handleNav = (path) => {
        navigate(path);
        setOpen(false);
    };


    // const NotificationItem = ({ title, desc, time }) => {
    //     return (
    //         <div className="rounded-xl p-3 bg-muted/40 hover:bg-muted/60
    //                 transition cursor-pointer">
    //             <div className="flex justify-between">
    //                 <p className="font-medium text-sm">{title}</p>
    //                 <span className="text-xs text-muted-foreground">
    //                     {time}
    //                 </span>
    //             </div>

    //             <p className="text-xs text-muted-foreground mt-1">
    //                 {desc}
    //             </p>
    //         </div>
    //     );
    // };

    // const NotificationItem = ({ title, desc, time }) => (
    //     <div className="rounded-xl p-3 glass hover:bg-muted/60 transition">
    //         <div className="flex justify-between">
    //             <p className="font-medium text-sm">{title}</p>
    //             <span className="text-xs text-muted-foreground">{time}</span>
    //         </div>

    //         <p className="text-xs text-muted-foreground mt-1">
    //             {desc}
    //         </p>
    //     </div>
    // );




    return (
        <>
            <header className="h-14 w-full border-b backdrop-blur-md glass sticky top-0 z-50 !border-0 !rounded-none">
                <div className="mx-auto flex h-full max-w-[1900px] items-center justify-between px-4">

                    <div className="flex items-center gap-10">
                     
                        <NavLink to="/" className="flex items-center space-x-2">
                            <img
                                src={isLightMode ? lightlogo : darkLogo}
                                alt="MetaStation"
                                className="h-4.5 w-[130px]"
                            />
                        </NavLink>

                        {/* Desktop Nav */}
                        <nav className="hidden min-[991px]:flex items-center gap-2">

                            <button className="px-2 text-sm text-muted-foreground font-medium hover:text-primary"
                                onClick={() => navigate("/")}>
                                Dashboard
                            </button>

                            <button className="px-2 text-sm text-muted-foreground font-medium hover:text-primary"
                                onClick={() => navigate("/market")}>
                                Markets
                            </button>
                            {/* <button className="px-2 text-sm  text-muted-foreground font-medium cursor-pointer hover:text-primary" onClick={() => {
                        navigate("/")
                    }} >
                        Dashboard
                    </button> */}

                            <NavDropdown
                                label="Buy Crypto"
                                items={[
                                    { label: "Credit/Debit Card", value: "/buycrypto" },
                                    { label: "P2P Trading", value: "/p2p" },
                                ]}
                                onSelect={(path) => navigate(path)}
                            />

                            <NavDropdown
                                label="Trade"
                                items={[
                                    { label: "Trade", value: "/trade" },
                                    { label: "Spot", value: "/spot" },
                                    { label: "Margin", value: "/margin" },
                                ]}
                                onSelect={(path) => navigate(path)}
                            />

                            <NavDropdown
                                label="Futures"
                                items={[
                                    { label: "USD-M", value: "/futures/usd" },
                                    { label: "COIN-M", value: "/futures/coin" },
                                ]}
                                onSelect={(path) => navigate(path)}
                            />

                            <NavDropdown
                                label="Earn"
                                items={[
                                    { label: "Simple Earn", value: "/earn/simple" },
                                    { label: "Launchpad", value: "/earn/launchpad" },
                                ]}
                                onSelect={(path) => navigate(path)}
                            />
                        </nav>
                    </div>

                    {/* Right */}
                    <div className="flex items-center gap-4">

                        {/* <div className="relative hidden md:block">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input className="h-9 pl-8 w-48" placeholder="Search" />
                        </div> */}

                        <Button size="sm" className="bg-primary text-black hover:opacity-90" onClick={() => navigate("/deposit")}>
                            Deposit
                        </Button>

                        {/* <div className="relative bg-[var(--ring)] h-9 w-9 flex items-center justify-center rounded-full cursor-pointer"
                            onClick={() => setNotifyOpen(!notifyOpen)}

                        >
                            <Bell
                                className="h-4 w-4 "
                            />

                            {totalNotifications > 0 && (
                                <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-semibold bg-red-500 text-white rounded-full">
                                    {totalNotifications}
                                </span>
                            )}
                        </div> */}
                        <NotificationPanel />



                        <ThemeToggle className="border border-[var(--ring)]" />

                        <Drawer open={open} onOpenChange={setOpen} direction="left"
                        >
                            <DrawerTrigger asChild>
                                <button className="min-[991px]:hidden ml-2">
                                    <Menu size={22} />
                                </button>
                            </DrawerTrigger>
                            <DrawerContent className="p-5 space-y-4 h-[100vh]">
                                <div className="flex justify-between items-center">
                                    <NavLink to="/" className="flex items-center space-x-2">
                                        <img
                                            src={isLightMode ? lightlogo : darkLogo}
                                            alt="MetaStation"
                                            className="h-3.5 w-[130px]"
                                        />
                                    </NavLink>
                                    <DrawerClose>
                                        <X />
                                    </DrawerClose>
                                </div>

                                <div className="space-y-2">
                                    {navItems.map((item, i) => (
                                        <button
                                            key={i}
                                            onClick={() => handleNav(item.path)}
                                            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm  ${item.danger
                                                ? "text-red-500 hover:bg-red-500/10 hover:text-red-600"
                                                : "hover:bg-muted"
                                                }`}
                                        >
                                            {item.icon && <item.icon size={18} />}
                                            {item.label}
                                        </button>
                                    ))}

                                </div>
                            </DrawerContent>
                        </Drawer>
                    </div>
                </div>


            </header>

     


        </>

    );
};

export default AppHeader;
