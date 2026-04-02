import { useState, useRef, useEffect } from "react";
import { Send, ArrowBigLeftDash, Headset, CircleCheck, CircleX, CircleArrowLeft,CircleAlert, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useNavigate, useParams } from "react-router-dom";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { toast } from "sonner";
import axiosInstance from "../../serviceApi/BaseUrl";
import ChartLineLoader from "../../utils/loader";
import { getTradeOrderApi, uploadTradeImageApi, confirmPaymentApi, releaseAssetsApi, getOrderByIdApi, cancelTradeOrderApi, sendP2PMessageApi } from "../../serviceApi/p2p/p2pOrder.js";
import { useProfile } from "@/context/profileContext.jsx";
import { io } from "socket.io-client";
import { is } from "zod/v4/locales";
import {
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter, DialogBody
} from "@/components/animate-ui/components/radix/dialog";

function OrderDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { profile: currentUser, isLoading: profileLoading } = useProfile();
    const [mobileView, setMobileView] = useState("list");
    const [loading, setLoading] = useState(true);
    const [order, setOrder] = useState(null);

    const [file, setFile] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const chatEndRef = useRef(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const [openCancelDialog, setOpenCancelDialog] = useState(false);

    // useEffect(() => {
    //     fetchOrder();

    //     const interval = setInterval(() => {
    //         fetchOrder(false);
    //     }, 10000);
    //     return () => clearInterval(interval);
    // }, [id]);
    //without interval
    useEffect(() => {
        fetchOrder();
    }, [id]);

    const fetchOrder = async (showLoader = true) => {
        if (!id) return;
        try {
            if (showLoader) setLoading(true);
            const response = await getOrderByIdApi(id);
            if (response.success) {
                setOrder(response.result);
                // Populate messages from DB if available
                if (response.result.messages) {
                    const formattedMessages = response.result.messages.map(msg => {
                        const senderId = msg.from?._id || msg.from;
                        return {
                            text: msg.text,
                            image: msg.image,
                            time: new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                            from: senderId
                        };
                    });
                    setMessages(formattedMessages);
                }
            }
        } catch (error) {
            console.error("Fetch order error:", error);
        } finally {
            if (showLoader) setLoading(false);
        }
    };

    useEffect(() => {
        if (!order || (order.status !== "pending" && order.status !== "paid") || !order.expireTime || !order.createdAt) return;

        // Calculate actual expiry timestamp: createdAt + (expireTime in minutes)
        const creationTime = new Date(order.createdAt).getTime();
        const durationMs = order.expireTime * 60 * 1000;
        const expiryTime = creationTime + durationMs;

        // Set initial time immediately
        const initialRemaining = expiryTime - Date.now();
        setTimeLeft(initialRemaining > 0 ? initialRemaining : 0);

        const interval = setInterval(() => {
            const now = Date.now();
            const remaining = expiryTime - now;

            if (remaining <= 0) {
                setTimeLeft(0);
                clearInterval(interval);

                // Handle timeout
                if (order.status === "pending" || order.status === "paid") {
                    handleCancelOrder(true);
                }
            } else {
                setTimeLeft(remaining);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [order]);


    const formatTime = (ms) => {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) {
            return `${hours}:${minutes < 10 ? "0" : ""}${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
        }
        return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    };



    const socketRef = useRef(null);

    // Initialize Socket and handle joins
    useEffect(() => {
        const socketUrl =
            axiosInstance.defaults.baseURL?.replace("/api", "") ||
            window.location.origin;

        socketRef.current = io(socketUrl, {
            transports: ["websocket"],
            reconnection: true,
        });

        socketRef.current.on("connect", () => {
            console.log("***Socket Connected***:", socketRef.current.id);
            if (id) {
                socketRef.current.emit("join_p2p", id);
                console.log("Joined P2P room on connect:", id);
            }
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, []);

    // Disconnect socket when order is cancelled/timeout — use API only
    useEffect(() => {
        if (order && (order.status === "cancelled" || order.status === "timeout" || order.status === "completed")) {
            socketRef.current?.disconnect();
            socketRef.current = null;
        }
    }, [order?.status]);

    // Join Room When Order ID Changes (if already connected)
    useEffect(() => {
        if (socketRef.current?.connected && id) {
            socketRef.current.emit("join_p2p", id);
            console.log("Joined P2P room on ID change:", id);
        }
    }, [id]);

    // Listen For Messages (Correctly)
    useEffect(() => {
        if (!socketRef.current) return;

        const handleMessage = (messageData) => {
            const formattedMsg = {
                text: messageData.text,
                image: messageData.image,
                time: new Date(messageData.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
                from: messageData.from,
            };

            setMessages((prev) => [...prev, formattedMsg]);
        };

        socketRef.current.on("receive_p2p_msg", handleMessage);

        return () => {
            socketRef.current?.off("receive_p2p_msg", handleMessage);
        };
    }, []);

    // Order Update Listener (Fixed)
    useEffect(() => {
        if (!socketRef.current) return;

        const handleOrderUpdate = () => {
            fetchOrder(false);
        };

        socketRef.current.on("p2p_updated", handleOrderUpdate);

        return () => {
            socketRef.current?.off("p2p_updated", handleOrderUpdate);
        };
    }, []);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userId = currentUser?._id || currentUser?.id;
        const status = order?.status;

        if (status === "pending" || status === "paid") {
            if (!socketRef.current) return;
            socketRef.current.emit("send_p2p_message", {
                p2p_id: id,
                text: input,
                userId: userId,
            });
        } else {
            // Send via API
            try {
                const response = await sendP2PMessageApi({
                    orderId: id,
                    text: input
                });
                if (response.success) {
                    const newMessage = {
                        text: input,
                        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                        from: userId
                    };
                    setMessages((prev) => [...prev, newMessage]);
                }
            } catch (error) {
                toast.error("Failed to send message via API");
                console.error(error);
            }
        }

        setInput("");
    };

    const handleChatImageUpload = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("image", selectedFile);
            const uploadRes = await uploadTradeImageApi(formData);

            if (uploadRes.success) {
                const userId = currentUser?._id || currentUser?.id;
                const status = order?.status;

                if (status === "pending" || status === "paid") {
                    if (socketRef.current) {
                        socketRef.current.emit("send_p2p_message", {
                            p2p_id: id,
                            text: "",
                            userId: userId,
                            image: uploadRes.result
                        });
                    }
                } else {
                    // Send via API
                    const response = await sendP2PMessageApi({
                        orderId: id,
                        text: "",
                        image: uploadRes.result
                    });
                    if (response.success) {
                        const newMessage = {
                            image: uploadRes.result,
                            text: "",
                            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                            from: userId
                        };
                        setMessages((prev) => [...prev, newMessage]);
                    }
                }
                toast.success("Image sent");
            }
        } catch (error) {
            toast.error("Failed to upload image");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleNotifySeller = async () => {
        if (!file) {
            toast.error("Please upload payment proof first");
            return;
        }
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("image", file);
            const uploadRes = await uploadTradeImageApi(formData);
            if (uploadRes.success) {
                const confirmRes = await confirmPaymentApi({ orderId: id, image: uploadRes.result });
                if (confirmRes.success) {
                    toast.success("Payment proof submitted!");
                    fetchOrder();
                    socketRef.current?.emit("p2p_update", { p2p_id: id });
                }
            }
        } catch (error) {
            toast.error(error.message || "Failed to submit proof");
        } finally {
            setLoading(false);
        }
    };

    const handleReleaseAsset = async () => {
        try {
            setLoading(true);
            const response = await releaseAssetsApi({ orderId: id });
            if (response.success) {
                toast.success("Assets released successfully!");
                fetchOrder();
                socketRef.current?.emit("p2p_update", { p2p_id: id });
            }
        } catch (error) {
            toast.error(error.message || "Failed to release assets");
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (isAuto = false) => {
        // Ensure isAuto is strictly true to skip confirmation (prevents event objects from bypassing it)
        // if (isAuto !== true && !window.confirm("Are you sure you want to cancel this order?")) return;
        try {
            setLoading(true);
            const response = await cancelTradeOrderApi({ orderId: id, isTimeout: isAuto === true });
            if (response.success) {
                toast.success(isAuto === true ? "Order auto-cancelled due to timeout" : "Order cancelled successfully!");
                fetchOrder();
                socketRef.current?.emit("p2p_update", { p2p_id: id });
            }
        } catch (error) {
            toast.error(error.message || "Failed to cancel order");
        } finally {
            setLoading(false);
        }
    };

    const handleReport = async (type) => {
        const issue = type === "seller" ? "Seller has not released the assets." : "Buyer has not sent the amount or provided false proof.";
        const reportTitle = `P2P Order Report: ${order?.orderId || id}`;
        const reportReason = `Order ID: ${order?.orderId || id}\nIssue: ${issue}`;

        try {
            setLoading(true);
            // Send message to P2P chat first
            // await sendP2PMessageApi({
            //     orderId: id,
            //     text: `[SYSTEM REPORT] I have reported this order to support. Issue: ${issue}`
            // });

            // Navigate to support with pre-filled details
            navigate("/support", { state: { title: reportTitle, reason: reportReason } });
        } catch (error) {
            console.error("Report error:", error);
            // Still navigate even if message fails
            navigate("/support", { state: { title: reportTitle, reason: reportReason } });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const isPageLoading = loading || profileLoading;

    if (isPageLoading) return <div className="flex h-screen items-center justify-center w-full"><ChartLineLoader /></div>;
    if (!order) return <div className="p-10 text-center text-white">Order not found</div>;

    const buyerId = order.buyerId?._id || order.buyerId;
    const sellerId = order.sellerId?._id || order.sellerId;
    const currentUserId = currentUser?._id || currentUser?.id;

    // Robust string comparison for IDs
    const isBuyer = buyerId && currentUserId && buyerId.toString() === currentUserId.toString();
    const isSeller = sellerId && currentUserId && sellerId.toString() === currentUserId.toString();
    const orderStatus = order.status; // pending, paid, completed, cancelled
    const tradeType = isBuyer ? "Buy" : "Sell";

    const getStatusLabel = () => {
        if (orderStatus === "pending") return "Pending Payment";
        if (orderStatus === "paid") return "Waiting for Release";
        if (orderStatus === "completed") return "Completed";
        if (orderStatus === "cancelled") return "Cancelled";
        if (orderStatus === "timeout") return "Timeout";
        return orderStatus;
    };

    return (
        <div className="p-4 w-full text-white relative">
            <div className="sticky top-20 z-50 flex justify-between items-center mb-4">
                <CircleArrowLeft
                    className="h-9 w-9 mb-1 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-white p-1"
                    onClick={() => navigate(-1)}
                />
                <Headset className="h-10 w-10 cursor-pointer rounded-full bg-[#2B3139] p-2 md:hidden" onClick={() => setMobileView(mobileView === "chat" ? "list" : "chat")} />
            </div>

            <div className="max-w-7xl mx-auto flex flex-col gap-4 min-h-[80vh]">
                <Card className="p-5 hover:bg-black/20">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold">Order {getStatusLabel()}</h2>
                            <p className="text-sm text-gray-400">Time Created: {new Date(order.createdAt).toLocaleString()}</p>
                            {(orderStatus === "pending" || orderStatus === "paid") && timeLeft > 0 && (
                                <p className="text-red-500 font-bold mt-1">
                                    Time Left: {formatTime(timeLeft)}
                                </p>
                            )}
                        </div>
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${orderStatus === 'completed' ? 'bg-emerald-500' : orderStatus === 'timeout' || orderStatus === 'cancelled' ? 'bg-red-500' : 'bg-primary'}`}>
                            {orderStatus === "completed" ? <CircleCheck /> : <CircleAlert />}
                        </div>
                    </div>
                </Card>

                <div className="grid md:grid-cols-2 gap-4 items-stretch h-[calc(100vh-120px)]">
                    <div className={mobileView === "chat " ? "hidden md:block" : "block"}>
                        <Card className="p-6 mb-4">
                            <h3 className="text-lg font-semibold mb-4">Order Details</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">{isBuyer ? "Total Pay" : "Total Receive"}</span>
                                    <span className="font-bold text-emerald-400">{(order.quantity * order.price).toFixed(2)} {order.fiat}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Price</span>
                                    <span>{order.price} {order.fiat}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Quantity</span>
                                    <span>{order.quantity} {order.crypto}</span>
                                </div>
                            </div>
                        </Card>

                        {isBuyer && (
                            <Card className="p-6 min-h-[40vh]">
                                {orderStatus === "pending" ? (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="font-semibold text-2xl mb-2">Seller's Payment Details</h3>
                                            <div className="bg-white/5 p-4 rounded-lg border border-white/10 space-y-2">
                                                <p className="text-sm font-medium uppercase text-primary">{order.paymentMethodId?.type}</p>
                                                {order.paymentMethodId?.type === 'upi' ? (
                                                    <p className="text-lg font-mono">UPI: {order.paymentMethodId?.upiId}</p>
                                                ) : (
                                                    <>
                                                        <p>Bank: {order.paymentMethodId?.bankName}</p>
                                                        <p className="text-lg font-mono">A/C: {order.paymentMethodId?.accountNumber}</p>
                                                        <p>IFSC: {order.paymentMethodId?.ifsc}</p>
                                                    </>
                                                )}
                                                <p className="text-sm text-gray-400">Name: {order.paymentMethodId?.accHolderName || order.sellerId?.name}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <h2 className="font-semibold text-2xl mb-2">Upload Proof</h2>
                                            <label className="border-2 border-dashed border-gray-600 rounded-xl h-40 w-full flex flex-col items-center justify-center cursor-pointer overflow-hidden hover:border-primary transition-all">
                                                <input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files[0])} />
                                                {file ? <img src={URL.createObjectURL(file)} className="h-full w-full object-contain" alt="preview" /> : <span className="text-gray-500">Click to upload file</span>}
                                            </label>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <Button className="bg-primary text-black font-bold py-6" onClick={handleNotifySeller} disabled={loading || !file}>
                                                {loading ? "Processing..." : "I Have Paid / Notify Seller"}
                                            </Button>
                                            {/* <Button  onClick={handleCancelOrder} disabled={loading}>Cancel Order</Button> */}
                                            <Button
                                                onClick={() => setOpenCancelDialog(true)}
                                                disabled={loading}
                                            >
                                                Cancel Order
                                            </Button>
                                        </div>
                                    </div>
                                ) : orderStatus === "paid" ? (
                                    <div className="text-center py-10 space-y-4">
                                        <div className="bg-emerald-500/10 p-4 rounded-full w-fit mx-auto"><CircleCheck className="h-8 w-8 text-emerald-500" /></div>
                                        <h3 className="text-xl font-bold text-emerald-400">Payment Submitted</h3>
                                        <p className="text-gray-400">Waiting for the seller to verify and release the crypto.</p>
                                        {timeLeft > 0 && (
                                            <p className="text-red-500 font-medium text-sm">Release Deadline: {formatTime(timeLeft)}</p>
                                        )}
                                        {order.image && <img src={`${axiosInstance.defaults.baseURL.replace("/api", "")}${order.image}`} className="w-full h-40 object-contain rounded-lg border border-white/10 mt-4" alt="Proof" />}
                                        <div className="flex gap-2 justify-center mt-4">
                                            <Button
                                                variant="outline"
                                                className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                                onClick={() => handleReport("seller")}
                                            >
                                                Report Seller
                                            </Button>
                                        </div>
                                    </div>
                                ) : orderStatus === "timeout" ? (
                                    <div className="text-center py-10 space-y-4">
                                        <div className="bg-red-500/10 p-4 rounded-full w-fit mx-auto"><CircleAlert className="h-8 w-8 text-red-500" /></div>
                                        <h3 className="text-xl font-bold text-red-400">Order Timed Out</h3>
                                        <p className="text-gray-400">The release deadline has passed. Please report the seller if you have not received your assets.</p>
                                        <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold" onClick={() => handleReport("seller")}>Report Seller</Button>
                                    </div>
                                ) : orderStatus === "completed" ? (
                                    <div className="text-center py-10 space-y-4">
                                        <div className="bg-emerald-500 p-4 rounded-full w-fit mx-auto"><CircleCheck className="h-8 w-8 text-white" /></div>
                                        <h3 className="text-2xl font-bold">Trade Finished!</h3>
                                        <p className="text-gray-400">{order.quantity} {order.crypto} is now in your wallet.</p>
                                        <Button className="w-full mt-4 cursor-pointer" onClick={() => navigate("/p2p")}>Back to Trade</Button>
                                    </div>
                                ) : orderStatus === "cancelled" ? (
                                    <div className="text-center py-10 space-y-4">
                                        <div className="bg-red-500 p-4 rounded-full w-fit mx-auto">
                                            <CircleX className="h-8 w-8 text-white" />
                                        </div>

                                        <h3 className="text-2xl font-bold text-red-400">
                                            Order Cancelled
                                        </h3>

                                        <p className="text-gray-400">
                                            This trade has been cancelled.
                                        </p>

                                        <Button
                                            className="w-full mt-4 cursor-pointer"
                                            onClick={() => navigate("/p2p")}
                                        >
                                            Back to Trade
                                        </Button>
                                    </div>
                                                ) : (
                                                    <div className="text-center py-10 text-gray-400">
                                                        Order status: {orderStatus}
                                                    </div>
                                )}
                            </Card>
                        )}

                        {isSeller && (
                            <Card className="p-6 min-h-[40vh]">
                                {orderStatus === "pending" ? (
                                    <div className="text-center py-20 space-y-4">
                                        <div className="animate-pulse bg-primary/20 p-4 rounded-full w-fit mx-auto"><CircleAlert className="h-10 w-10 text-primary" /></div>
                                        <h3 className="text-xl font-bold">Waiting for Payment...</h3>
                                        <p className="text-gray-400 px-10">The buyer is transferring funds to your account. Do not release until you see the balance.</p>
                                        <Button variant="destructive" className="mt-4" onClick={handleCancelOrder} disabled={loading}>Cancel Order</Button>
                                    </div>
                                ) : orderStatus === "paid" ? (
                                    <div className="space-y-6">
                                        <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-lg">
                                            <p className="text-yellow-500 font-bold mb-1 flex items-center gap-2"><CircleAlert size={18} /> Check Your Bank</p>
                                            <p className="text-xs text-gray-400">The buyer has uploaded proof. ONLY release assets if you have actually received the money.</p>
                                            {timeLeft > 0 && (
                                                <p className="text-red-500 font-bold mt-2 text-sm">Release Limit: {formatTime(timeLeft)}</p>
                                            )}
                                        </div>
                                        {order.image && (
                                            <div>
                                                <p className="text-sm font-semibold mb-2">Buyer's Receipt:</p>
                                                <img src={`${axiosInstance.defaults.baseURL.replace("/api", "")}${order.image}`} className="w-full h-60 object-contain rounded-lg border border-white/10 bg-black/40" alt="receipt" />
                                            </div>
                                        )}
                                        <Button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-6" onClick={handleReleaseAsset} disabled={loading}>
                                            {loading ? "Releasing..." : "Release Assets Now"}
                                        </Button>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                className="flex-1 border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                                onClick={() => handleReport("buyer")}
                                            >
                                                Report Buyer
                                            </Button>
                                        </div>
                                    </div>
                                ) : orderStatus === "timeout" ? (
                                    <div className="space-y-6">
                                        <div className="text-center py-5 space-y-4">
                                            <div className="bg-red-500/10 p-4 rounded-full w-fit mx-auto"><CircleAlert className="h-10 w-10 text-red-500" /></div>
                                            <h3 className="text-xl font-bold text-red-400">Order Timed Out</h3>
                                            <p className="text-gray-400">
                                                {order.image
                                                    ? "The transaction time limit has expired after payment. If you have received the funds, you can still release the assets."
                                                    : "The transaction time limit has expired before any payment proof was provided. Assets have been reverted."}
                                            </p>
                                        </div>

                                        {order.image && (
                                            <>
                                                <div>
                                                    <p className="text-sm font-semibold mb-2">Buyer's Receipt:</p>
                                                    <img src={`${axiosInstance.defaults.baseURL.replace("/api", "")}${order.image}`} className="w-full h-60 object-contain rounded-lg border border-white/10 bg-black/40" alt="receipt" />
                                                </div>

                                                <Button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-6" onClick={handleReleaseAsset} disabled={loading}>
                                                    {loading ? "Releasing..." : "Release Assets Now"}
                                                </Button>
                                            </>
                                        )}

                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                className="flex-1 border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                                onClick={() => handleReport("buyer")}
                                            >
                                                Report Buyer
                                            </Button>
                                        </div>
                                    </div>
                                ) : orderStatus === "completed" ? (
                                    <div className="text-center py-10 space-y-4">
                                        <div className="bg-emerald-500 p-4 rounded-full w-fit mx-auto"><CircleCheck className="h-12 w-12 text-white" /></div>
                                        <h3 className="text-2xl font-bold">Success!</h3>
                                        <p className="text-gray-400">You have successfully sold {order.quantity} {order.crypto}.</p>
                                        <Button className="w-full mt-4" onClick={() => navigate("/p2p")}>Back to Trade</Button>
                                    </div>
                                ) : (
                                    <div className="text-center py-20 text-gray-500">Order is {orderStatus}</div>
                                )}
                            </Card>
                        )}
                    </div>

                    <Card className={`rounded-xl flex flex-col h-full  ${mobileView !== "chat " ? "hidden md:flex" : "flex"}`}>
                        <div className="flex items-center gap-3 border-b border-white/10 p-4 shrink-0">
                            <ImageWithFallback size={30} fallbackSrc="/images/profile.jpg" />
                            <span className="font-semibold">{isBuyer ? order.sellerId?.name : order.buyerId?.name}</span>
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto ">
                            {messages.map((msg, i) => {
                                const isMe = msg.from?.toString() === currentUserId?.toString();
                                return (
                                    <div key={i} className={`mb-4 flex ${isMe ? "justify-end" : "justify-start"}`}>
                                        <div className={`${isMe ? 'bg-primary text-black' : 'bg-white/10 text-white'} px-4 py-2 rounded-2xl max-w-[80%] shadow-lg`}>
                                            {msg.image && (
                                                <img
                                                    src={`${axiosInstance.defaults.baseURL.replace("/api", "")}${msg.image}`}
                                                    alt="attachment"
                                                    className="rounded-lg mb-2 max-w-full h-auto cursor-pointer hover:opacity-90"
                                                    onClick={() => window.open(`${axiosInstance.defaults.baseURL.replace("/api", "")}${msg.image}`, '_blank')}
                                                />
                                            )}
                                            {msg.text && <p className={`text-sm  ${isMe ? "text-black" : "text-white"}`}>{msg.text}</p>}
                                            <p className={`text-[10px] opacity-70  mt-1 ${isMe ? "text-black" : "text-white"}`}>{msg.time}</p>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={chatEndRef}></div>
                        </div>
                        <div className="p-4 border-t border-white/10 flex shrink-0  gap-2">
                            <input type="file" id="chat-image-input" hidden accept="image/*" onChange={handleChatImageUpload} />
                            {/* <Button 
                                size="icon" 
                                variant="ghost" 
                                className="text-gray-400 hover:text-primary transition-colors" 
                                onClick={() => document.getElementById('chat-image-input').click()}
                            >
                                <ImageIcon className="h-5 w-5" />
                            </Button> */}
                            <Input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} placeholder="Send a message..." className="bg-transparent border-white/10" />
                            <Button size="icon" className="bg-primary text-black" onClick={sendMessage}><Send className="h-4 w-4" /></Button>
                        </div>
                    </Card>
                </div>
            </div>
            <Dialog open={openCancelDialog} onOpenChange={setOpenCancelDialog}>
                <DialogContent onInteractOutside={(e) => e.preventDefault()}
                >
                    <DialogHeader>
                        <DialogTitle>Cancel Order</DialogTitle>
                    </DialogHeader>

                    <DialogBody className="text-center">
                        Are you sure you want to cancel this order?
                    </DialogBody>

                    <DialogFooter >
                        <div className="flex gap-3 justify-between w-full">
                            <div className="w-full">
                                <Button
                                    variant="outline"
                                    onClick={() => setOpenCancelDialog(false)}
                                    className="w-full"
                                >
                                    No
                                </Button>
                            </div>

                            <Button
                                onClick={() => {
                                    setOpenCancelDialog(false);
                                    handleCancelOrder();
                                }}
                                disabled={loading}
                            >
                                Yes, Cancel
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default OrderDetail;
