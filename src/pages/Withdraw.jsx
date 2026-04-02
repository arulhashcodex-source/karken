import React, { useState, useEffect } from "react";
import useWithdrawalAssets from "../hooks/API/use-withdrawal-assets";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { Stepper } from "@/components/ui/Stepper";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHead,
    TableRow,
    TableCell,
    TableCaption,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import AppBackground from "@/components/ui/AppBackground";
import { CircleQuestionMark, Info, Clock } from "lucide-react";
import { Tabs, TabsList, TabsHighlight, TabsHighlightItem, TabsTrigger, TabsContents, TabsContent, useTabs } from "@/components/animate-ui/primitives/animate/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Copy, ChevronDown } from "lucide-react";
import {
    ToggleGroup,
    ToggleGroupItem
} from "@/components/animate-ui/primitives/radix/toggle-group";
import { QRCodeCanvas } from "qrcode.react";
import Loader from "../utils/loader.jsx";
import VirtualizedPopoverCommand from "@/components/ui/VirtualizedPopoverCommand";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback";




import { toast } from "sonner";
import { createWithdraw } from "../serviceApi/RegisterApi";
import { useQueryClient } from "@tanstack/react-query";

export default function Withdraw() {
    const { data: assets = [], isLoading: isAssetsLoading } = useWithdrawalAssets();
    const [network, setNetwork] = useState("BTC");
    const [coin, setCoin] = useState("");
    const [walletAddress, setWalletAddress] = useState("");
    const [selectedNetwork, setSelectedNetwork] = useState("");
    const [amount, setAmount] = useState("");
    const queryClient = useQueryClient();

    // Derived state
    const selectedAsset = assets.find(a => a.symbol === coin) || null;
    const selectedNetworkInfo = selectedAsset?.networkIds?.find(n => n.networkId._id === selectedNetwork) || null;

    useEffect(() => {
        if (assets.length > 0 && !coin) {
            setCoin(assets[0].symbol);
        }
    }, [assets, coin]);





    const NETWORKS = {
        BTC: [
            { id: "BTC", label: "BTC" },
            { id: "BEP2", label: "BEP2" },
        ],
        USDT: [
            { id: "ERC20", label: "ERC20" },
            { id: "TRC20", label: "TRC20" },
            { id: "BEP20", label: "BEP20" },
            { id: "Polygon", label: "Polygon" },
        ],
        ETH: [
            { id: "ERC20", label: "ERC20" },
            { id: "Arbitrum", label: "Arbitrum" },
        ],
    };


    const COIN_LOGOS = {
        BTC: "./src/img/btc.png",
        ETH: "./src/img/ethh.png",
        USDT: "./src/img/usdt.png",
    };

    const tips = [
        "If you have deposited, please pay attention to the messages we send.",
        "Coins will be deposited after 1 network confirmation.",
        "Until confirmations are completed, funds will be locked.",
        "You can track deposit status in Deposit Records.",
    ];




    const WithdrawCrypto = () => {


        const [copied, setCopied] = useState(false);

        const coins = assets.map(asset => ({
            label: asset.assetname,
            value: asset.symbol,
            icon: COIN_LOGOS[asset.symbol] || "./src/img/btc.png"
        }));


        const handleCopy = async () => {
            if (!walletAddress) return;
            await navigator.clipboard.writeText(walletAddress);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        };
        const handleCoinChange = (newCoin) => {
            setCoin(newCoin);
            setSelectedNetwork("");
            setAmount("");
        };

        const handleMax = () => {
            setAmount(selectedAsset?.balance || "0");
        };

        const handleWithdraw = async () => {
            if (!coin || !selectedNetwork || !walletAddress || !amount) {
                toast.error("Please fill all fields");
                return;
            }
            if (parseFloat(amount) > (selectedAsset?.balance || 0)) {
                toast.error("Insufficient balance");
                return;
            }
            const minWithdraw = selectedNetworkInfo?.minWithDraw || 0;
            if (parseFloat(amount) < minWithdraw) {
                 toast.error(`Minimum withdraw is ${minWithdraw} ${coin}`);
                 return;
            }

            try {
                const response = await createWithdraw({
                    asset: coin,
                    networkId: selectedNetwork,
                    address: walletAddress,
                    amount,
                });
                if (response.data.success) {
                    toast.success("Withdrawal initiated successfully");
                    setAmount("");
                    setWalletAddress("");
                    queryClient.invalidateQueries(["withdrawal-assets"]);
                } else {
                     toast.error(response.data.message || "Withdrawal failed");
                }
            } catch (error) {
                 toast.error(error.response?.data?.message || "An error occurred");
            }
        };

        return (
            <>
                {/* <Zoom delay={200} initialScale={0.3} > */}
                <div className="w-full mt-2 mb-4">
                    <div className="text-muted-foreground text-sm mb-2">Coin :</div>
                    {/* <Select value={coin} onValueChange={handleCoinChange}>
                        <SelectTrigger className="w-full h-12">
                            <SelectValue>
                                {(() => {
                                    const selected = coins.find(c => c.value === coin);
                                    if (!selected) return <span>Select Coin</span>;
                                    return (
                                        <div className="flex items-center gap-2">
                                            
                                            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                                                {selected.value[0]}
                                            </div>
                                            <span className=" text-lg">{selected.label} </span>
                                            <span className="text-sm">{selected.value}</span>
                                        </div>
                                    );
                                })()}
                            </SelectValue>
                        </SelectTrigger>

                        <SelectContent>
                            {coins.map((coin) => (
                                <SelectItem key={coin.value} value={coin.value}>
                                    <div className="flex items-center gap-2">
                                      
                                        <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                                            {coin.value[0]}
                                        </div>
                                        <span>{coin.label} </span>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select> */}
                    <VirtualizedPopoverCommand
                        data={coins}
                        value={coin}
                        onChange={(c) => handleCoinChange(c.value)}
                        placeholder="Search coin..."
                        trigger={
                            <button
                                className="flex w-full h-12 items-center justify-between  rounded-md border bg-background px-3 text-sm">
                                {coin ? (
                                    <div className="flex items-center gap-2">
                                        <ImageWithFallback
                                            src={COIN_LOGOS[coin]}
                                            fallbackSrc="/images/profile.jpg"
                                            size={24}
                                        />
                                        <span className="text-lg">
                                            {coins.find(c => c.value === coin)?.label}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            {coin}
                                        </span>
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground">Select Coin</span>
                                )}


                                <ChevronDown className="h-4 w-4 text-muted-foreground" />

                            </button>
                        }
                        renderItem={(c, selected) => (
                            <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2">
                                    <ImageWithFallback
                                        src={c.icon}
                                        fallbackSrc="/images/profile.jpg"
                                        size={24}
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium">{c.value}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {c.label}
                                        </span>
                                    </div>
                                </div>

                                {selected?.symbol === c.value && (
                                    <Check className="h-4 w-4 text-emerald-500" />
                                )}
                            </div>
                        )}
                    />

                    <div className="text-lg mt-3">
                        Total Balance :  <span className="font-mono text-primary">{selectedAsset?.balance || "0.00"} {selectedAsset?.symbol}</span>
                    </div>
                    {walletAddress && selectedNetwork && (
                        <div>
                            <div className="text-muted-foreground text-sm mb-2 mt-3">Withdraw Amount :</div>
                            <div className="relative w-full ">
                                <Input
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="Enter Withdraw Amount"
                                    className="w-full bg-muted/40 pt-5 pb-5"
                                />

                                <button
                                    onClick={handleMax}
                                    className="absolute right-1 top-1/2 -translate-y-1/2   flex items-center gap-1 rounded-md px-3 py-1.5  cursor-pointer  text-xs font-medium text-[var(--primary)]  transition"
                                >
                                    MAX
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                {/* </Zoom> */}
                
                {walletAddress && selectedNetwork && (
                    <div className="mt-4">
                         <Button className="w-full" onClick={handleWithdraw}>Withdraw</Button>
                    </div>
                )}
            </>
        );
    }





    return (
        <div className="relative p-4 ">
            {isAssetsLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center
                                      bg-background/60 backdrop-blur-md
                                      pointer-events-none  animate-in fade-in duration-300">
                    <Loader />
                </div>
            )}
            <div className="grid grid-cols-12 gap-4 mt-2 w-full">
                <div className="col-span-12 md:col-span-8">
                    <div className="flex justify-between items-center mt-2">
                        <TypingText text="Withdraw" className="text-3xl font-bold " />
                        <div className="bg-[var(--input)]   rounded-sm p-1 cursor-pointer">
                            <CircleQuestionMark className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <Tabs defaultValue="Crypto" className="">
                            <div>
                                <TabsHighlight >
                                    <TabsList className="flex gap-1 w-full rounded-lg bg-muted/40 p-1 !px-0">
                                        <TabsHighlightItem value="Crypto" >
                                            <TabsTrigger value="Crypto"
                                                className=""
                                            >Crypto</TabsTrigger>
                                        </TabsHighlightItem>
{/* 
                                        <TabsHighlightItem value="Fait">
                                            <TabsTrigger value="Fait">Fait</TabsTrigger>
                                        </TabsHighlightItem> */}
                                    </TabsList>
                                </TabsHighlight>
                            </div>
                            <TabsContents className="w-full overflow-x-auto">

                                <TabsContent value="Crypto" className="w-full">
                                    <WithdrawCrypto />
                                </TabsContent>

                                <TabsContent value="Fait" className="w-full">
                                    <WithdrawCrypto />

                                </TabsContent>


                            </TabsContents>
                        </Tabs>
                    </div>

                    <div className="hidden md:block mt-5">
                        <Zoom delay={350}  >

                            <Card className="p-4 h-full w-full">
                                <div className="text-lg"> Tips</div>
                                <ul className="mt-2 space-y-3">
                                    {tips.map((text, index) => (
                                        <li
                                            key={index}
                                            className="flex items-start gap-2 text-sm text-muted-foreground opacity-0 animate-fade-up"
                                            style={{ animationDelay: `${index * 0.15}s` }}
                                        >
                                            <span className="mt-1 h-2 w-2 rounded-full bg-[var(--primary)] shrink-0" />
                                            <span>{text}</span>
                                        </li>
                                    ))}
                                </ul>

                            </Card>
                        </Zoom>
                    </div>

                </div>
                <div className="col-span-12 md:col-span-4">
                    <Zoom delay={350}  >
                        <Card className="p-4 h-full w-full">
                            <div className="flex flex-col gap-4">

                                <div className="flex justify-start items-center gap-1.5 mt-2">
                                    <div className="text-2xl ">
                                        Wallet Address
                                    </div>
                                    <div className="bg-[var(--input)]   rounded-sm p-1 cursor-pointer">
                                        <Info className="w-5 h-5" />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3">
                                    <Input
                                        value={walletAddress}
                                        onChange={(e) => setWalletAddress(e.target.value)}
                                        placeholder="Enter Wallet Address"
                                        className="w-full bg-muted/40 pt-5 pb-5"
                                    />
                                    <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                                        <SelectTrigger className="w-full h-12">
                                            <SelectValue placeholder="Select Network" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            {selectedAsset?.networkIds?.length > 0 ? (
                                                selectedAsset.networkIds.map((net) => (
                                                    <SelectItem key={net.networkId._id} value={net.networkId._id}>
                                                        {net.networkId.networkName} ({net.networkId.networkSymbol})
                                                    </SelectItem>
                                                ))
                                            ) : (
                                                <div className="p-2 text-sm text-muted-foreground">No networks available</div>
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {walletAddress && selectedNetwork && (

                                    <div>
                                        <Zoom  >
                                            <Card className="p-4 h-full w-full">
                                                <div className="border-l-2 rounded-lg border-amber-200  bg-[image:var(--glass-bg)] p-2 ">
                                                    <TypingText text="Note: Your crypto withdrawal will be settled within 24 hours." duration={25} className="text-sm font-bold text-[var(--primary)]" />


                                                </div>
                                                <div className="flex justify-between items-center gap-2 w-full">
                                                    <div className="text-foreground">Fees</div>
                                                    <div className="text-foreground">{selectedNetworkInfo?.withdrawalFees || 0} {selectedAsset?.symbol}</div>
                                                </div>
                                                <div className="flex justify-between items-center gap-2 w-full">
                                                    <div className="text-foreground">Min Withdraw</div>
                                                    <div className="text-foreground">{selectedNetworkInfo?.minWithDraw || 0} {selectedAsset?.symbol}</div>
                                                </div>
                                                <div className="flex justify-between gap-2 items-center w-full">
                                                    <div className="flex justify-between items-center gap-2 w-full">
                                                        <div>
                                                            <div className="text-foreground">Available Balance</div>
                                                            <div className="text-[var(--primary)] text-xs mt-1">Transfer Amount</div>
                                                        </div>
                                                        <div className="text-foreground flex flex-col items-end">
                                                            <span>{selectedAsset?.balance}</span>
                                                            <span className="text-[var(--primary)] text-xs">{amount || "0"}</span>
                                                        </div>
                                                    </div>
                                                </div>


                                                <div className="flex justify-between gap-2 items-center w-full">
                                                    <div className="flex justify-between items-center gap-2 w-full">
                                                        <div>
                                                            <div className="text-foreground font-bold">RECEIVE AMOUNT</div>
                                                        </div>
                                                        <div className="text-[var(--primary)] text-sm font-bold">
                                                            {Math.max(0, (parseFloat(amount) || 0) - (selectedNetworkInfo?.withdrawalFees || 0))} {selectedAsset?.symbol}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <Button className="w-full mt-4">Withdraw</Button>
                                                </div>
                                            </Card>
                                        </Zoom>


                                    </div>
                                )}



                                <div className="mt-4 flex flex-col items-start justify-start gap-3">
                                    <Info className="w-5 h-5" />
                                    <div className="text-foreground font-bold text-lg">Send Only {selectedAsset?.symbol} to this Address !</div>
                                    <div className="text-muted-foreground text-sm">Sending coin or token other than {selectedAsset?.symbol} to this Address may reasult in loss of funds in the loss of your deposit</div>
                                </div>
                            </div>
                        </Card>
                    </Zoom>


                </div>

                <div className="col-span-12 md:hidden  mt-4">
                    <Zoom delay={350}  >

                        <Card className="p-4 h-full w-full">
                            <div className="text-lg"> Tips</div>
                            <ul className="mt-2 space-y-3">
                                {tips.map((text, index) => (
                                    <li
                                        key={index}
                                        className="flex items-start gap-2 text-sm text-muted-foreground opacity-0 animate-fade-up"
                                        style={{ animationDelay: `${index * 0.15}s` }}
                                    >
                                        <span className="mt-1 h-2 w-2 rounded-full bg-[var(--primary)] shrink-0" />
                                        <span>{text}</span>
                                    </li>
                                ))}
                            </ul>

                        </Card>
                    </Zoom>
                </div>
            </div>
        </div>
    );
}
