import React, { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useNavigate } from "react-router-dom"
import {
    MessageSquare,
    Plus,
    Settings,
    Smile,
    Pencil, Send, Check, CheckCheck
} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback";
import { Switch } from "@/components/ui/switch";
import { ArrowBigLeftDash } from "lucide-react"


export default function ChatPage() {
    const [activeView, setActiveView] = useState("chats")
    const [activeChat, setActiveChat] = useState(null);
    const [message, setMessage] = useState("");
    const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
    const navigate = useNavigate();

    const MD_BREAKPOINT = 768;

    const [isMobile, setIsMobile] = useState(
        window.innerWidth < MD_BREAKPOINT
    );

    const hasActiveChat = Boolean(activeChat);

    useEffect(() => {
        const onResize = () => {
            const mobile = window.innerWidth < MD_BREAKPOINT;
            setIsMobile(mobile);

            // 🔑 CRITICAL FIX
            if (!mobile) {
                setIsMobileChatOpen(false);
            }
        };

        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);



    const [selectAsset, setSelectAsset] = React.useState("each-message");

    const assetOptions = [
        { value: "each-message", label: "Push for each message" },
        { value: "every-min", label: "Push every 2 min" },
        { value: "off", label: "Off" },
    ];
    const user = {
        name: "User-a1686",
        avatar: "" // or real image url
    }

    const chats = [
        {
            id: 1,
            name: "Trader-Ravi",
            avatar: "",
            messages: [
                { from: "them", text: "Hi, USDT available?" },
                { from: "me", text: "Yes, how much do you need?" },
                { from: "them", text: "50,000 INR worth" },
            ],
        },
    ]

    const handleSendMessage = () => {
        if (!message.trim() || !activeChat) return

        const newMessage = {
            from: "me",
            text: message,
        }


        setActiveChat((prev) => ({
            ...prev,
            messages: [...prev.messages, newMessage],
        }))

        setMessage("")
    }
    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSendMessage()
        }
    }

    const bottomRef = useRef(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [activeChat?.messages])


    const newMessage = {
        from: "me",
        text: message,
        time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        }),
        status: "sent", // sent | delivered | seen
    }

    useEffect(() => {
        if (!activeChat) return

        const lastMsg =
            activeChat.messages[activeChat.messages.length - 1]

        if (lastMsg?.from === "me" && lastMsg.status === "sent") {
            setTimeout(() => {
                setActiveChat((prev) => ({
                    ...prev,
                    messages: prev.messages.map((m, i) =>
                        i === prev.messages.length - 1
                            ? { ...m, status: "seen" }
                            : m
                    ),
                }))
            }, 1500)
        }
    }, [activeChat?.messages])





    return (
        <div className="w-screen h-[calc(100vh-80px)] bg-[#0B0E11] mt-3 max-w-7xl mx-auto flex flex-col p-5">
            <ArrowBigLeftDash
                className="h-10 w-10 mb-2 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-white p-1"
                onClick={() => navigate(-1)}
            />
            <div className="flex-1 rounded-2xl border border-[#1E2329] bg-gradient-to-br from-[#13231c] via-[#0B0E11] to-[#0B0E11] flex overflow-hidden">
                {(!isMobile || !isMobileChatOpen) && (
                    <>
                        <div className="w-20 bg-[#1E2329]/40 flex flex-col items-center py-4 gap-6">
                            <ImageWithFallback
                                src={user.avatar}
                                name={user.name}
                                size={40}
                                onClick={() => setActiveView("profile")}
                                className="cursor-pointer ring-2 ring-yellow-400/40"
                            />

                            <MessageSquare
                                onClick={() => setActiveView("chats")}
                                className={`cursor-pointer ${activeView === "chats"
                                    ? "text-primary"
                                    : "text-muted-foreground"
                                    }`}
                            />

                            <Plus className="text-muted-foreground cursor-pointer" />
                            <Settings onClick={() => setActiveView("settings")} className={`cursor-pointer ${activeView === "settings"
                                ? "text-primary"
                                : "text-muted-foreground"
                                }`} />
                        </div>




                        <div className="w-80 border-r border-[#1E2329] p-4 flex flex-col text-white">

                            {activeView === "chats" && (
                                <>
                                    <h2 className="text-lg font-semibold mb-3">Chats</h2>

                                    <Input
                                        placeholder="Search by nickname/group name"
                                        className="bg-[#0B0E11] border-[#1E2329] text-sm"
                                    />

                                    <ScrollArea className="flex-1 mt-6">
                                        <div className="flex flex-col gap-2">
                                            {chats.map((chat) => (
                                                <div
                                                    key={chat.id}
                                                    onClick={() => {
                                                        setActiveChat(chat)
                                                        setIsMobileChatOpen(true)
                                                    }}

                                                    className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer
          ${activeChat?.id === chat.id
                                                            ? "bg-[#1E2329]"
                                                            : "hover:bg-[#1E2329]/60"
                                                        }`}
                                                >
                                                    <ImageWithFallback
                                                        src={chat.avatar}
                                                        name={chat.name}
                                                        size={36}
                                                    />

                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium">{chat.name}</span>
                                                        <span className="text-xs text-muted-foreground truncate w-40">
                                                            {chat.messages.at(-1).text}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>

                                </>
                            )}

                            {activeView === "profile" && (
                                <div className="flex flex-col items-center pt-12">
                                    <h2 className="text-xl font-semibold mb-8">My Profile</h2>

                                    <ImageWithFallback
                                        src={user.avatar}
                                        name={user.name}
                                        size={128}
                                        className="mb-6 ring-4 ring-yellow-400/30"
                                    />

                                    <div className="flex items-center gap-2 text-lg">
                                        {user.name}
                                        <Pencil className="h-4 w-4 text-muted-foreground cursor-pointer" />
                                    </div>

                                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                                        <span className="h-2 w-2 rounded-full bg-green-500" />
                                        Online
                                    </div>
                                </div>
                            )}


                            {activeView === "settings" && (
                                <div className="flex flex-col gap-6">
                                    <h2 className="text-xl font-semibold">Settings</h2>

                                    <div>
                                        <h3 className="text-sm font-medium mb-1">
                                            Chat Notification
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Turn on to receive push notifications and sound alerts.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-medium mb-1">
                                            Private Chat Settings
                                        </h3>
                                        <Select value={selectAsset} onValueChange={setSelectAsset} className="border-none" >
                                            <SelectTrigger className="">
                                                <SelectValue placeholder="" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {assetOptions.map((selectAsset) => (
                                                    <SelectItem key={selectAsset.value} value={selectAsset.value}>
                                                        {selectAsset.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-medium">
                                                Allow users to find and add me
                                            </h3>
                                            <p className="text-xs text-muted-foreground">
                                                Turning this off hides you from others
                                            </p>
                                        </div>

                                        {/* <div className="w-10 h-6 bg-yellow-400 rounded-full relative cursor-pointer">
                                            <div className="w-5 h-5 bg-black rounded-full absolute right-1 top-0.5" />
                                        </div> */}
                                        <Switch />
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* ===== Right Panel (always same) ===== */}
                {/* ===== RIGHT PANEL ===== */}
                {(!isMobile || isMobileChatOpen) && (
                    <div className="flex-1 flex flex-col text-white">

                        {!hasActiveChat ? (
                            /* ---- EMPTY STATE ---- */
                            <div className="flex-1 flex items-center justify-center text-muted-foreground">
                                <div className="text-center">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <Smile className="text-yellow-400" />
                                        <span className="text-sm">Welcome to P2P Chat</span>
                                    </div>
                                    <p className="text-xs">
                                        Select a contact to start chatting
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* ===== HEADER ===== */}
                                <div className="h-14 shrink-0 border-b border-[#1E2329] px-4 flex items-center gap-3">
                                    <button
                                        onClick={() => setIsMobileChatOpen(false)}
                                        className="md:hidden text-muted-foreground"
                                    >
                                        ←
                                    </button>

                                    <ImageWithFallback
                                        src={activeChat.avatar}
                                        name={activeChat.name}
                                        size={36}
                                    />
                                    <span className="font-medium">{activeChat.name}</span>
                                </div>

                                {/* ===== MESSAGES ===== */}
                                <div className="flex-1 overflow-hidden">
                                    <ScrollArea className="h-full p-4">
                                        <div className="flex flex-col gap-3">
                                            {activeChat.messages.map((msg, i) => (
                                                <div
                                                    key={i}
                                                    className={`max-w-[65%] px-4 py-2 rounded-xl text-sm
                    ${msg.from === "me"
                                                            ? "ml-auto bg-primary    text-black"
                                                            : "bg-[#1E2329] text-white"
                                                        }`}
                                                >
                                                    {msg.text}
                                                </div>
                                            ))}
                                            <div ref={bottomRef} />
                                        </div>
                                    </ScrollArea>
                                </div>

                                {/* ===== INPUT ===== */}
                                <div className="h-16 shrink-0 border-t border-[#1E2329] px-4 flex items-center gap-3">
                                    <Input
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Type a message..."
                                        className="bg-[#0B0E11] border-[#1E2329] flex-1"
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        className=" h-10 w-10 rounded-full bg-[var(--primary)] text-black flex items-center justify-center transition-all duration-200 ease-out hover:scale-110 hover:shadow-[0_0_12px_var(--primary)]  active:scale-95" >
                                        <Send className="h-4 w-4" />
                                    </button>

                                </div>
                            </>
                        )}
                    </div>
                )}

            </div>
        </div>
    )
}
