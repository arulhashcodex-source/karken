import { useEffect } from "react";
import {
    AudioWaveform,
    BookOpen,
    Bot,
    Command,
    Users,
    GalleryVerticalEnd,
    Map,
    ChartCandlestick,
    MessageCircleQuestionMark,
    HandCoins,
    LayoutDashboard,
    LogOut,
    FileClock,
    Wallet
} from "lucide-react";
const sourceCode = {
    "projectName": "Kraken Exchange",
    "projectDescription": "Kraken — Advanced crypto trading platform.",
    "projectLogo": "../public/kraken-logo.png",
    "favIcon": "../public/favicon.ico",
    "fontUrl": "https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100..900;1,100..900&display=swap",
    // "loginLogo": "https://m.media-amazon.com/images/I/81dxjiYexOL._AC_UF1000,1000_QL80_.jpg",
    "navLinks": [

        {
            "name": "Markets",
            "path": "/",
            "status": true
        },
        {
            "name": "Spot",
            "path": "/spot",
            "status": true
        },
        {
            "name": "Future",
            "path": "/future",
            "status": true
        },
        {
            "name": "P2P",
            "path": "/p2p",
            "status": true
        },
        {
            "name": "Support",
            "path": "/support",
            "status": true
        }
    ],
    "sidebarData": {
        user: {
            name: "Sankar",
            email: "sankar@gmail.com",
            avatar:
                "https://media.cnn.com/api/v1/images/stellar/prod/221208164147-argentina-lionel-messi.jpg?c=16x9&q=h_833,w_1480,c_fill",
        },
        teams: [
            {
                name: "Acme Inc",
                logo: GalleryVerticalEnd,
                plan: "Enterprise",
            },
            {
                name: "Acme Corp.",
                logo: AudioWaveform,
                plan: "Startup",
            },
            {
                name: "Evil Corp.",
                logo: Command,
                plan: "Free",
            },
        ],
        navMain: [
            {
                title: "Dashboard",
                url: "#",
                icon: LayoutDashboard,
                // isActive: true,
                items: [
                    { title: "Dashboard", url: "/" },
                    { title: "Profile", url: "/profile" },
                    { title: "Security", url: "/security" },
                    { title: "Kyc", url: "/kyc" },
                ],
            },
            {
                title: "Trade",
                url: "#",
                icon: ChartCandlestick,
                items: [
                    { title: "Trade Main", url: "/trade" },
                ],
            },
            {
                title: "Market",
                url: "#",
                icon: ChartCandlestick,
                items: [
                    { title: "Market", url: "/market" },
                ],
            },
            {
                title: "Assets",
                url: "#",
                icon: HandCoins,
                items: [
                    { title: "Spot", url: "/spot" },
                    {title: "P2P Own Wallet", url: "/ownwallet" },
                    // { title: "Margin", url: "#" },
                    // { title: "Future", url: "#" },
                ],
            },
            {
                title: "Wallet",
                url: "#",
                icon: Wallet,
                items: [
                    { title: "Deposit", url: "/deposit" },
                    { title: "Withdraw", url: "/withdraw" },
                    { title: "Buy Crypto", url: "/buycrypto" },
                ],
            },
            {
                title: "History",
                url: "#",
                icon: FileClock,
                items: [
                    { title: "History ", url: "/history" },
                    // { title: "Margin ", url: "#" },
                    // { title: "Future ", url: "#" },
                ],
            },

            {
                title: "P2P",
                url: "#",
                icon: Users,
                items: [
                    { title: "P2P", url: "/p2p" },
                    // { title: "Sell", url: "#" },
                    // { title: "History", url: "#" },
                    // { title: "Limits", url: "#" },
                ],
            },
        ],
        projects: [
            { name: "Support", url: "/support", icon: MessageCircleQuestionMark },

        ],
        logout: [
            { name: "LogOut", url: "/login", icon: LogOut, action: "logout" },
        ]

    },
    "themes": {
        "light": {
            "--background": "oklch(1 0 0)",
            "--foreground": "oklch(0.145 0 0)",
            "--primary": "oklch(1 0 0)",
            "--secondary": "oklch(0.97 0 0)"
        },
        "dark": {
            "--background": "oklch(0.145 0 0)",
            "--foreground": "oklch(0.985 0 0)",
            "--primary": " oklch(0.95 0.04 25)",
            "--secondary": "oklch(0.269 0 0)"
        }
    }


}



export default sourceCode;