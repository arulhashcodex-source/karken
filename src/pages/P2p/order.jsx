import React, { useState, useMemo, useEffect } from "react";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing"
import { Card } from "@/components/ui/card";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Avatar, AvatarImage, AvatarFallback, } from "@/components/ui/avatar";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import { Tabs, TabsList, TabsHighlight, TabsHighlightItem, TabsTrigger, TabsContents, TabsContent, useTabs, TabsScrollButtons } from "@/components/animate-ui/primitives/animate/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuGroup, } from "@/components/animate-ui/primitives/radix/dropdown-menu";
import {
    ChevronDown, Search, Check, SquareArrowOutUpRight, PackageCheck, ArrowBigLeftDash, CircleArrowLeft
} from "lucide-react"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TablePagination, } from "@/components/ui/table";
import nodata from "../../img/No_Data.gif";
import { Popover, PopoverTrigger, PopoverContent, } from "@/components/ui/popover";
import {
    Command,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandItem,

} from "@/components/ui/command"
import { useVirtualizer } from "@tanstack/react-virtual"
import { useRef } from "react"
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipTrigger, TooltipPanel } from "@/components/animate-ui/components/base/tooltip";
import { MonthRangePicker } from "@/components/ui/month-range-picker";
import { useNavigate } from "react-router-dom";
import { getUserOrdersApi } from "../../serviceApi/p2p/p2pOrder";
import { useProfile } from "@/context/profileContext";



export default function Order({ insideHistory = false }) {

    const navigate = useNavigate();
    const { profile } = useProfile();

    const Processing = () => {
        const [tab, setTab] = useState("allprocessing");
        return (
            <>
                <div className="p-4">
                    <Tabs value={tab} onValueChange={setTab} className="">
                        <div>
                            <TabsHighlight >
                                <TabsList className="flex gap-3 w-fit rounded-lg bg-muted/40 p-1">
                                    <TabsHighlightItem value="allprocessing" >
                                        <TabsTrigger value="allprocessing"
                                            className=""
                                        >All</TabsTrigger>
                                    </TabsHighlightItem>

                                    <TabsHighlightItem value="unpaid">
                                        <TabsTrigger value="unpaid">Un Paid</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="Paid">
                                        <TabsTrigger value="Paid">Paid</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="appealprc">
                                        <TabsTrigger value="appealprc">Appeal in progress</TabsTrigger>
                                    </TabsHighlightItem>
                                </TabsList>
                            </TabsHighlight>
                        </div>
                        <TabsContents className="w-full ">
                            <TabsContent value={tab} className="w-full">
                                <AllProcessing activeTab={tab} />
                            </TabsContent>
                        </TabsContents>
                    </Tabs>

                </div>
            </>)
    }
    const AllOrders = () => {
        const [tab, setTab] = useState("allorders");
        return (
            <>
                <div className="p-4">
                    <Tabs value={tab} onValueChange={setTab} className="">
                        {/* <div className="flex justify-between items-center"> */}
                            <TabsHighlight >
                                <TabsList className="flex gap-3 w-fit rounded-lg bg-muted/40 p-1">
                                    <TabsHighlightItem value="allorders" >
                                        <TabsTrigger value="allorders"
                                            className=""
                                        >All</TabsTrigger>
                                    </TabsHighlightItem>

                                    <TabsHighlightItem value="completedorders">
                                        <TabsTrigger value="completedorders">Completed</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="canceledorders">
                                        <TabsTrigger value="canceledorders">Canceled</TabsTrigger>
                                    </TabsHighlightItem>
                                </TabsList>
                            </TabsHighlight>
                            {/* <div className="flex gap-4 items-center">
                                <Tooltip>
                                    <TooltipTrigger>
                                        <div className="border p-1 bg-muted rounded-lg cursor-pointer hover:translate-y-[-2px] hover:translate-x-[-2px] ">
                                            <SquareArrowOutUpRight className="" />
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipPanel><TypingText text="Export" /></TooltipPanel>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <div className="border p-1 bg-muted rounded-lg cursor-pointer hover:translate-y-[-2px] hover:translate-x-[2px] ">
                                            <PackageCheck />
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipPanel><TypingText text="Import" /></TooltipPanel>
                                </Tooltip>
                            </div> */}
                        {/* </div> */}
                        <TabsContents className="w-full ">
                            <TabsContent value={tab} className="w-full">
                                <AllOrdersStatus activeTab={tab} />
                            </TabsContent>
                        </TabsContents>
                    </Tabs>
                </div>
            </>)
    }


    const AllProcessing = ({ activeTab }) => {
        //selector data AllProcessing
        const coinOptions = [
            { code: "all", name: "All Coins" },
            { code: "FDUSD", name: "First Digital USD" },
            { code: "BTC", name: "Bitcoin" },
            { code: "BNB", name: "Binance Coin" },
            { code: "ETH", name: "Ethereum" },
            { code: "SLP", name: "Smooth Love Potion" },
            { code: "DAI", name: "Dai Stablecoin" },
            { code: "EOS", name: "EOS Network" },
            { code: "RUB", name: "Russian Ruble Token" },
            { code: "DOGE", name: "Dogecoin" },
            { code: "MATIC", name: "Polygon" },
            { code: "SOL", name: "Solana" },
        ];

        const [coinOpen, setCoinOpen] = useState(false);
        const [coin, setCoin] = useState("all");
        const [search, setSearch] = useState("");
        const current = coinOptions.find(c => c.code === coin) || coinOptions[0];

        const filteredCoins = coinOptions.filter((c) =>
            `${c.code} ${c.name}`.toLowerCase().includes(search.toLowerCase())
        )
        const parentRef = useRef(null)

        const rowVirtualizer = useVirtualizer({
            count: filteredCoins.length,
            getScrollElement: () => parentRef.current,
            estimateSize: () => 52,
            overscan: 1,
        })

        useEffect(() => {
            if (coinOpen) {
                rowVirtualizer.measure()
            }
        }, [coinOpen, filteredCoins.length])

        const currencyOptions = [
            { code: "all", name: "All Currencies" },
            { code: "AFN", name: "Afghan Afghani" },
            { code: "ALL", name: "Albanian Lek" },
            { code: "AOA", name: "Angolan Kwanza" },
            { code: "AZN", name: "Azerbaijani Manat" },
            { code: "BAM", name: "Bosnia-Herzegovina Convertible Mark" },
            { code: "BIF", name: "Burundian Franc" },
            { code: "BND", name: "Brunei Dollar" },
            { code: "BSD", name: "Bahamian Dollar" },
            { code: "BWP", name: "Botswana Pula" },
            { code: "BYN", name: "Belarusian Ruble" },
            { code: "INR", name: "Indian Rupee" },
            { code: "USD", name: "US Dollar" },
            { code: "EUR", name: "Euro" },
            { code: "GBP", name: "British Pound" },
        ];

        const [currencyopen, setCurrencyOpen] = useState(false);
        const [currency, setCurrency] = useState("all");
        const currentCurrency = currencyOptions.find(c => c.code === currency) || currencyOptions[0];

        const orderTypesContent = [
            { value: "all", label: "All" },
            { value: "buy", label: "Buy / Deposit" },
            { value: "sell", label: "Sell / Withdraw" },
        ];

        const [orderType, setOrderType] = React.useState("all");


        const [localOrders, setLocalOrders] = useState([]);
        const [loading, setLoading] = useState(false);
        const [total, setTotal] = useState(0);
        const [page, setPage] = useState(1);
        const PAGE_SIZE = 10;

        const currentUserId = profile?._id;

        const fetchLocalOrders = async () => {
            try {
                setLoading(true);
                const statusMap = {
                    "unpaid": "pending",
                    "Paid": "paid",
                    "appealprc": "appeal"
                };
                const status = statusMap[activeTab] || undefined;
                
                const params = {
                    page,
                    limit: PAGE_SIZE,
                    crypto: coin !== "all" ? coin : undefined,
                    fiat: currency !== "all" ? currency : undefined,
                    side: orderType !== "all" ? orderType : undefined,
                    status,
                    search: search || undefined
                };

                const response = await getUserOrdersApi(params);
                if (response.success) {
                    setLocalOrders(response.result);
                    setTotal(response.pagination?.total || 0);
                }
            } catch (error) {
                console.error("Error fetching orders:", error);
            } finally {
                setLoading(false);
            }
        };

        useEffect(() => {
            fetchLocalOrders();
        }, [page, coin, currency, orderType, activeTab, search]);



        // const PAGE_SIZE = 2
        // const [page, setPage] = useState(1)

        // const paginatedData = useMemo(() => {
        //     const start = (page - 1) * PAGE_SIZE
        //     const end = start + PAGE_SIZE
        //     return dummyOrders.slice(start, end)
        // }, [page, dummyOrders])


        return (
            <>
                <div className="mt-4">
                    <div className="flex gap-3 items-center flex-wrap">
                        {/* ... (Coins and Currency popovers remain similar) */}
                        <div
                            className="flex h-12 items-center rounded-xl border bg-background px-3 cursor-pointer"
                        >
                            <div className="text-foreground">Coins</div>
                            <div className="mx-3 h-6 w-px bg-border" />

                            <Popover open={coinOpen} onOpenChange={setCoinOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none">
                                        <span>{current.code}</span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                    </button>
                                </PopoverTrigger>

                                <PopoverContent
                                    align="center"
                                    className="rounded-xl w-65 p-2"
                                    onMouseEnter={() => setCoinOpen(true)}
                                    onMouseLeave={() => setCoinOpen(false)}
                                >
                                    <Command shouldFilter={false} className="w-full">
                                        <CommandInput placeholder="Search coin..."
                                            value={search}
                                            onValueChange={setSearch} />

                                        {filteredCoins.length === 0 && (
                                            <CommandEmpty>No coin found</CommandEmpty>
                                        )}
                                        <CommandList
                                            ref={parentRef}
                                            className=" overflow-y-auto relative"
                                        >
                                            <div
                                                style={{
                                                    height: `${rowVirtualizer.getTotalSize()}px`,
                                                    position: "relative",
                                                }}
                                            >
                                                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                                                    const c = filteredCoins[virtualRow.index]

                                                    return (
                                                        <CommandItem
                                                            key={c.code}
                                                            value={`${c.code} ${c.name}`}
                                                            onSelect={() => {
                                                                setCoin(c.code)
                                                                setCoinOpen(false)
                                                            }}
                                                            className="absolute left-0 right-0 flex items-center justify-between rounded-lg px-2 py-2"
                                                            style={{
                                                                transform: `translateY(${virtualRow.start}px)`,
                                                            }}
                                                        >
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-medium">{c.code}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {c.name}
                                                                </span>
                                                            </div>

                                                            {coin === c.code && (
                                                                <Check className="h-4 w-4 text-emerald-500" />
                                                            )}
                                                        </CommandItem>
                                                    )
                                                })}
                                            </div>
                                        </CommandList>

                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="flex h-12 items-center rounded-xl border bg-background px-3"
                            onMouseEnter={() => setCurrencyOpen(true)}
                            onMouseLeave={() => setCurrencyOpen(false)}>
                            <div className="text-foreground">Currency</div>


                            <div className="mx-3 h-6 w-px bg-border" />
                            <Popover open={currencyopen} onOpenChange={setCurrencyOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0">
                                        <span>{currentCurrency.code}</span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent align="center"
                                    className=" rounded-xl p-2"
                                    onMouseEnter={() => setCurrencyOpen(true)}
                                    onMouseLeave={() => setCurrencyOpen(false)}
                                >
                                    <Command>
                                        <CommandInput placeholder="Search currency..." />
                                        <CommandEmpty>No currency found</CommandEmpty>
                                        <CommandList className="max-h-64 overflow-y-auto">
                                            {currencyOptions.map((c) => (
                                                <CommandItem
                                                    key={c.code}
                                                    value={`${c.code} ${c.name}`}
                                                    onSelect={() => {
                                                        setCurrency(c.code)
                                                        setCurrencyOpen(false)
                                                    }} className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-2 hover:bg-muted"
                                                >
                                                    <div className="flex items-center gap-3">

                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">{c.code}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {c.name}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {currency === c.code && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </CommandItem>
                                            ))}
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="flex h-12 items-center rounded-xl border bg-background px-3"
                        >
                            <div className="text-foreground text-sm whitespace-nowrap">Order Type</div>


                            <div className="mx-3 h-6 w-px bg-border" />

                            <Select value={orderType} onValueChange={setOrderType} className="border-none">
                                <SelectTrigger className="">
                                    <SelectValue placeholder="" />
                                </SelectTrigger>
                                <SelectContent>
                                    {orderTypesContent.map((orderType) => (
                                        <SelectItem key={orderType.value} value={orderType.value}>
                                            {orderType.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="relative ">
                            <Search className="absolute left-2 bottom-3.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search Order ID"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8 h-11"
                            />
                        </div>
                        <LiquidButton className="font-bold cursor-pointer" onClick={() => {
                            setCoin("all");
                            setCurrency("all");
                            setOrderType("all");
                            setSearch("");
                        }}>Reset</LiquidButton>
                    </div>


                    <div className="mt-5 w-full  overflow-x-auto">
                        <Table className="w-full  table-fixed  min-w-[900px]" >
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type/Date</TableHead>
                                    <TableHead>Order number</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Fiat / Crypto Amount</TableHead>
                                    <TableHead>Counterparty</TableHead>
                                    <TableHead className="text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {localOrders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="py-14">
                                            <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in-95 duration-300">

                                                {/* Animation Image */}
                                                <img
                                                    src={nodata} // or lottie json via component
                                                    alt="No data"
                                                    className="h-40 w-40 opacity-80"
                                                />

                                                {/* Text */}
                                                <div className="text-center">
                                                    <p className="text-sm font-medium text-foreground">
                                                        No records found
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    localOrders.map((ad) => {
                                        const isBuyer = ad.buyerId?._id === currentUserId || ad.buyerId === currentUserId;
                                        const type = isBuyer ? "Buy" : "Sell";
                                        const counterparty = isBuyer ? (ad.sellerId?.username || ad.sellerId?.name) : (ad.buyerId?.username || ad.buyerId?.name);
                                        const date = new Date(ad.createdAt).toLocaleString();

                                        return (
                                            <TableRow key={ad._id} className="group cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/orderdetail/${ad.transactionId || ad._id}`)}>
                                                {/* Advertiser */}
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className={`font-medium ${type === "Buy" ? "text-green-500" : "text-red-500"
                                                            }`}>
                                                            {type}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {date}
                                                        </span>
                                                    </div>
                                                </TableCell>

                                                <TableCell>{ad.orderId}</TableCell>

                                                <TableCell>{ad.fiat} {ad.price}</TableCell>

                                                <TableCell>{ad.fiat} {ad.price * ad.quantity} / {ad.quantity} {ad.crypto}</TableCell>

                                                <TableCell>{counterparty}</TableCell>

                                                <TableCell className="text-right">
                                                    <span
                                                        className={`px-2 py-1 rounded text-xs font-medium
                                                        ${ad.status === "completed" && " text-green-600"} 
                                                        ${ad.status === "pending" && "text-yellow-600"}
                                                        ${ad.status === "cancelled" && " text-red-600"}
                                                        ${ad.status === "paid" && " text-blue-600"} `}
                                                    >
                                                        {ad.status.toUpperCase()}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    }))}
                            </TableBody>
                        </Table>

                        <TablePagination
                            page={page}
                            pageSize={PAGE_SIZE}
                            total={total}
                            onPageChange={(newPage) => setPage(newPage)}
                        />
                    </div>

                </div >
            </>)
    }

    const AllOrdersStatus = ({ activeTab }) => {

        //selector data plstatement

        const [currencyopen, setCurrencyOpen] = useState(false);




        const coinOptions = [
            { code: "FDUSD", name: "First Digital USD" },
            { code: "BTC", name: "Bitcoin" },
            { code: "BNB", name: "Binance Coin" },
            { code: "ETH", name: "Ethereum" },
            { code: "SLP", name: "Smooth Love Potion" },
            { code: "DAI", name: "Dai Stablecoin" },
            { code: "EOS", name: "EOS Network" },
            { code: "RUB", name: "Russian Ruble Token" },
            { code: "DOGE", name: "Dogecoin" },
            { code: "MATIC", name: "Polygon" },
            { code: "SOL", name: "Solana" },
        ];

        const [coinOpen, setCoinOpen] = useState(false);
        const [coin, setCoin] = useState("BNB");
        const current = coinOptions.find(c => c.code === coin) || coinOptions[0];



        const currencyOptions = [
            { code: "All", name: "All Currencies" },

            { code: "AFN", name: "Afghan Afghani" },
            { code: "ALL", name: "Albanian Lek" },
            { code: "AOA", name: "Angolan Kwanza" },
            { code: "AZN", name: "Azerbaijani Manat" },
            { code: "BAM", name: "Bosnia-Herzegovina Convertible Mark" },
            { code: "BIF", name: "Burundian Franc" },
            { code: "BND", name: "Brunei Dollar" },
            { code: "BSD", name: "Bahamian Dollar" },
            { code: "BWP", name: "Botswana Pula" },
            { code: "BYN", name: "Belarusian Ruble" },

            { code: "INR", name: "Indian Rupee" },
            { code: "USD", name: "US Dollar" },
            { code: "EUR", name: "Euro" },
            { code: "GBP", name: "British Pound" },
        ];

        const [currency, setCurrency] = useState("INR");
        const currentCurrency = currencyOptions.find(c => c.code === currency) || currencyOptions[0];




        const orderTypesContent = [
            { value: "all", label: "All" },
            { value: "buy", label: "Buy / Deposit" },
            { value: "sell", label: "Sell / Withdraw" },
        ];


        const [orderType, setOrderType] = useState("all");
        const [orderTypeopen, setOrderTypeOpen] = useState(false);

        //selector data plstatement end


        //table data AllOrdersStatus start


        const [search, setSearch] = useState("");
        const [localOrders, setLocalOrders] = useState([]);
        const [loading, setLoading] = useState(false);
        const [total, setTotal] = useState(0);
        const [page, setPage] = useState(1);
        const PAGE_SIZE = 10;

        const currentUserId = profile?._id;

        const fetchLocalOrders = async () => {
            try {
                setLoading(true);
                const statusMap = {
                    "completedorders": "completed",
                    "canceledorders": "cancelled"
                };
                const status = statusMap[activeTab] || undefined;
                
                const params = {
                    page,
                    limit: PAGE_SIZE,
                    crypto: coin !== "all" && coin !== "BNB" ? coin : undefined,
                    fiat: currency !== "all" && currency !== "INR" ? currency : undefined,
                    side: orderType !== "all" ? orderType : undefined,
                    status,
                    search: search || undefined
                };

                const response = await getUserOrdersApi(params);
                if (response.success) {
                    setLocalOrders(response.result);
                    setTotal(response.pagination?.total || 0);
                }
            } catch (error) {
                console.error("Error fetching orders:", error);
            } finally {
                setLoading(false);
            }
        };

        useEffect(() => {
            fetchLocalOrders();
        }, [page, coin, currency, orderType, activeTab, search]);

        useEffect(() => {
            setPage(1);
        }, [coin, currency, orderType, activeTab, search]);


        //table data AllOrdersStatus end



        return (
            <>
                <div className="mt-5">

                    <div className="flex gap-3 items-center flex-wrap">
                        <div
                            className="flex h-12 items-center rounded-xl border bg-background px-3 cursor-pointer"
                            onMouseEnter={() => setCoinOpen(true)}
                            onMouseLeave={() => setCoinOpen(false)}
                        >
                            <div className="text-foreground">Coins</div>
                            <div className="mx-3 h-6 w-px bg-border" />

                            <Popover open={coinOpen} onOpenChange={setCoinOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none">
                                        <span>{current.code}</span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                    </button>
                                </PopoverTrigger>

                                <PopoverContent
                                    align="center"
                                    className="rounded-xl w-65 p-2"
                                // onMouseEnter={() => setCoinOpen(true)}
                                // onMouseLeave={() => setCoinOpen(false)}
                                >
                                    <Command className="w-full">
                                        <CommandInput placeholder="Search coin..." />

                                        <CommandEmpty>No coin found</CommandEmpty>

                                        <CommandList className="max-h-64 overflow-y-auto">
                                            {coinOptions.map((c) => (
                                                <CommandItem
                                                    key={c.code}
                                                    value={`${c.code} ${c.name}`}
                                                    onSelect={() => {
                                                        setCoin(c.code)
                                                        setCoinOpen(false)
                                                    }}
                                                    className="flex items-center justify-between rounded-lg px-2 py-2"
                                                >
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium">{c.code}</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {c.name}
                                                        </span>
                                                    </div>

                                                    {coin === c.code && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </CommandItem>
                                            ))}
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="flex h-12 items-center rounded-xl border bg-background px-3"
                            onMouseEnter={() => setCurrencyOpen(true)}
                            onMouseLeave={() => setCurrencyOpen(false)}>
                            <div className="text-foreground">Currency</div>


                            <div className="mx-3 h-6 w-px bg-border" />
                            <Popover open={currencyopen} onOpenChange={setCurrencyOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0">
                                        <span>{currentCurrency.code}</span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent align="center"
                                    className=" rounded-xl p-2"
                                    onMouseEnter={() => setCurrencyOpen(true)}
                                    onMouseLeave={() => setCurrencyOpen(false)}
                                >
                                    <Command>
                                        <CommandInput placeholder="Search coin..." />
                                        <CommandEmpty>No coin found</CommandEmpty>
                                        <CommandList className="max-h-64 overflow-y-auto">
                                            {currencyOptions.map((c) => (
                                                <CommandItem
                                                    key={c.code}
                                                    value={`${c.code} ${c.name}`}
                                                    onSelect={() => {
                                                        setCurrency(c.code)
                                                        setCurrencyOpen(false)
                                                    }} className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-2 hover:bg-muted"
                                                >
                                                    <div className="flex items-center gap-3">

                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">{c.code}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {c.name}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {currency === c.code && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </CommandItem>
                                            ))}
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="flex h-12 items-center rounded-xl border bg-background px-3"
                        // onMouseEnter={() => setOrderTypeOpen(true)}
                        // onMouseLeave={() => setOrderTypeOpen(false)}
                        >
                            <div className="text-foreground text-sm whitespace-nowrap">Order Type</div>


                            <div className="mx-3 h-6 w-px bg-border" />
                            {/* <Popover open={orderTypeopen} onOpenChange={setOrderTypeOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0">
                                        <span>{currentOrderType.label}</span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                    </button>
                                </PopoverTrigger>


                                <PopoverContent align="start"
                                    className="w-64 rounded-xl p-2"
                                    onMouseEnter={() => setOrderTypeOpen(true)}
                                    onMouseLeave={() => setOrderTypeOpen(false)}
                                >

                                    <div className="max-h-64 overflow-y-auto">
                                        {orderTypes.map((o) => (
                                            <div
                                                key={o.id}
                                                onClick={() => {
                                                    setOrderType(o.id);
                                                    setOrderTypeOpen(false);
                                                }}
                                                className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-2 hover:bg-muted"
                                            >
                                                <div className="flex items-center gap-3">

                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium">{o.label}</span>

                                                    </div>
                                                </div>

                                                {orderType === o.id && (
                                                    <Check className="h-4 w-4 text-emerald-500" />
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                </PopoverContent>
                            </Popover> */}
                            <Select value={orderType} onValueChange={setOrderType} className="border-none">
                                <SelectTrigger className="">
                                    <SelectValue placeholder="" />
                                </SelectTrigger>
                                <SelectContent>
                                    {orderTypesContent.map((orderType) => (
                                        <SelectItem key={orderType.value} value={orderType.value}>
                                            {orderType.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="relative ">
                            <Search className="absolute left-2 bottom-3.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search Order ID"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8 h-11"
                            />
                        </div>
                        <LiquidButton className="font-bold cursor-pointer" onClick={() => {
                            setCoin("all");
                            setCurrency("all");
                            setOrderType("all");
                            setSearch("");
                        }}>Reset</LiquidButton>
                    </div>

                    <div className="mt-5 w-full  overflow-x-auto">
                        <Table className="w-full  table-fixed  min-w-[900px]" >
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type/Date</TableHead>
                                    <TableHead>Order number</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Fiat / Crypto Amount</TableHead>
                                    <TableHead>Counterparty</TableHead>
                                    <TableHead className="text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {localOrders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="py-14">
                                            <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in-95 duration-300">

                                                {/* Animation Image */}
                                                <img
                                                    src={nodata} // or lottie json via component
                                                    alt="No data"
                                                    className="h-40 w-40 opacity-80"
                                                />

                                                {/* Text */}
                                                <div className="text-center">
                                                    <p className="text-sm font-medium text-foreground">
                                                        No records found
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    localOrders.map((ad) => {
                                        const isBuyer = ad.buyerId?._id === currentUserId || ad.buyerId === currentUserId;
                                        const type = isBuyer ? "Buy" : "Sell";
                                        const counterparty = isBuyer ? (ad.sellerId?.username || ad.sellerId?.name) : (ad.buyerId?.username || ad.buyerId?.name);
                                        const date = new Date(ad.createdAt).toLocaleString();

                                        return (
                                            <TableRow key={ad._id} className="group cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/orderdetail/${ad.transactionId || ad._id}`)}>
                                                {/* Advertiser */}
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className={`font-medium ${type === "Buy" ? "text-green-500" : "text-red-500"
                                                            }`}>
                                                            {type}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {date}
                                                        </span>
                                                    </div>
                                                </TableCell>

                                                <TableCell>{ad.orderId}</TableCell>

                                                <TableCell>{ad.fiat} {ad.price}</TableCell>

                                                <TableCell>{ad.fiat} {ad.price * ad.quantity} / {ad.quantity} {ad.crypto}</TableCell>

                                                <TableCell>{counterparty}</TableCell>

                                                <TableCell className="text-right">
                                                    <span
                                                        className={`px-2 py-1 rounded text-xs font-medium
                                                        ${ad.status === "completed" && " text-green-600"} 
                                                        ${ad.status === "pending" && "text-yellow-600"}
                                                        ${ad.status === "cancelled" && " text-red-600"}
                                                        ${ad.status === "paid" && " text-blue-600"} `}
                                                    >
                                                        {ad.status.toUpperCase()}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    }))}
                            </TableBody>
                        </Table>

                        <TablePagination
                            page={page}
                            pageSize={PAGE_SIZE}
                            total={total}
                            onPageChange={(newPage) => setPage(newPage)}
                        />
                    </div>
                </div>
            </>
        )
    }

    const PLStatement = () => {

        //selector data plstatement

        const plcoinslist = [
            { value: "All coins", label: "all" },
            { value: "TRUMP", label: "trump" },
            { value: "HMSTR", label: "hmstr" },
            { value: "1000CHEEMSssssssssssssssssssss", label: "1000cheems" },
            { value: "MIRA", label: "mira" },
            { value: "MXN", label: "mxn" },
        ]
        const [plOpenCoin, setPlOpencoin] = useState(false);
        const [plCoin, setPlCoin] = React.useState("all");
        const plcurrent = plcoinslist.find(c => c.value === plCoin) || plcoinslist[0];



        const orderTypesContent = [
            { value: "all", label: "All" },
            { value: "buy", label: "Buy / Deposit" },
            { value: "sell", label: "Sell / Withdraw" },
        ];


        const [orderType, setOrderType] = useState("all");

        //table-data

        const plstatementTable = [
            {
                id: 1,
                coin: "BTC",
                type: "Buy",
                orders: 5,
                avgPrice: "₹4,250,000",
                totalCrypto: "0.12 BTC",
                totalFiat: "₹5,10,000",
                fee: "₹1,250",
                pnl: "+₹18,500",
            },
            {
                id: 2,
                coin: "ETH",
                type: "Sell",
                orders: 3,
                avgPrice: "₹2,30,000",
                totalCrypto: "1.5 ETH",
                totalFiat: "₹3,45,000",
                fee: "₹850",
                pnl: "-₹6,200",
            },
            {
                id: 3,
                coin: "BNB",
                type: "Buy",
                orders: 8,
                avgPrice: "₹32,500",
                totalCrypto: "10 BNB",
                totalFiat: "₹3,25,000",
                fee: "₹620",
                pnl: "+₹12,400",
            },
            {
                id: 4,
                coin: "SOL",
                type: "Sell",
                orders: 4,
                avgPrice: "₹9,800",
                totalCrypto: "40 SOL",
                totalFiat: "₹3,92,000",
                fee: "₹540",
                pnl: "+₹9,200",
            },
            {
                id: 5,
                coin: "XRP",
                type: "Buy",
                orders: 12,
                avgPrice: "₹52",
                totalCrypto: "5,000 XRP",
                totalFiat: "₹2,60,000",
                fee: "₹300",
                pnl: "-₹4,800",
            },
            {
                id: 6,
                coin: "ADA",
                type: "Buy",
                orders: 6,
                avgPrice: "₹38",
                totalCrypto: "6,000 ADA",
                totalFiat: "₹2,28,000",
                fee: "₹280",
                pnl: "+₹3,600",
            },
            {
                id: 7,
                coin: "DOGE",
                type: "Sell",
                orders: 9,
                avgPrice: "₹9.2",
                totalCrypto: "20,000 DOGE",
                totalFiat: "₹1,84,000",
                fee: "₹210",
                pnl: "-₹2,300",
            },
            {
                id: 8,
                coin: "MATIC",
                type: "Buy",
                orders: 7,
                avgPrice: "₹72",
                totalCrypto: "3,000 MATIC",
                totalFiat: "₹2,16,000",
                fee: "₹320",
                pnl: "+₹6,900",
            },
            {
                id: 9,
                coin: "AVAX",
                type: "Sell",
                orders: 2,
                avgPrice: "₹2,450",
                totalCrypto: "80 AVAX",
                totalFiat: "₹1,96,000",
                fee: "₹410",
                pnl: "+₹5,100",
            },
            {
                id: 10,
                coin: "DOT",
                type: "Buy",
                orders: 5,
                avgPrice: "₹610",
                totalCrypto: "300 DOT",
                totalFiat: "₹1,83,000",
                fee: "₹260",
                pnl: "-₹1,750",
            },
            {
                id: 11,
                coin: "LTC",
                type: "Sell",
                orders: 3,
                avgPrice: "₹7,200",
                totalCrypto: "25 LTC",
                totalFiat: "₹1,80,000",
                fee: "₹480",
                pnl: "+₹4,600",
            },
            {
                id: 12,
                coin: "TRX",
                type: "Buy",
                orders: 10,
                avgPrice: "₹8.1",
                totalCrypto: "15,000 TRX",
                totalFiat: "₹1,21,500",
                fee: "₹190",
                pnl: "+₹2,800",
            },
            {
                id: 13,
                coin: "SHIB",
                type: "Buy",
                orders: 14,
                avgPrice: "₹0.0012",
                totalCrypto: "50,000,000 SHIB",
                totalFiat: "₹60,000",
                fee: "₹150",
                pnl: "-₹3,400",
            },
            {
                id: 14,
                coin: "ATOM",
                type: "Sell",
                orders: 4,
                avgPrice: "₹980",
                totalCrypto: "120 ATOM",
                totalFiat: "₹1,17,600",
                fee: "₹360",
                pnl: "+₹7,250",
            },
            {
                id: 15,
                coin: "NEAR",
                type: "Buy",
                orders: 6,
                avgPrice: "₹320",
                totalCrypto: "500 NEAR",
                totalFiat: "₹1,60,000",
                fee: "₹240",
                pnl: "+₹2,950",
            },
        ];



        const PAGE_SIZE = 5
        const [page, setPage] = useState(1)

        const paginatedData = useMemo(() => {
            const start = (page - 1) * PAGE_SIZE
            const end = start + PAGE_SIZE
            return plstatementTable.slice(start, end)
        }, [page, plstatementTable])

        return (
            <>
                <div className="mt-5 p-4">
                    <div className="flex justify-between items-center">
                        <div className="flex gap-3 items-center flex-wrap">
                            <div>
                                <Label className="mb-1">Coin</Label>

                                <div
                                    className="flex h-12 items-center rounded-xl border bg-background px-3 cursor-pointer hover:bg-[image:var(--glass-bg)]  focus-visible:border-ring outline-none disabled:pointer-events-none"
                                >
                                    <Popover open={plOpenCoin} onOpenChange={setPlOpencoin} >
                                        <PopoverTrigger asChild>
                                            <button className="flex min-w-30 items-center justify-between gap-2 text-sm font-medium">
                                                <span>{plcurrent.value}</span>
                                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                            </button>
                                        </PopoverTrigger>

                                        <PopoverContent
                                            align="start"
                                            className="rounded-xl p-2"
                                        >
                                            <Command className="w-full">
                                                <CommandInput placeholder="Search coin..." />

                                                <CommandEmpty>No coin found</CommandEmpty>
                                                <CommandList className="max-h-64 overflow-y-auto">
                                                    {plcoinslist.map((c) => (
                                                        <CommandItem
                                                            key={c.value}
                                                            value={`${c.value} ${c.label}`}
                                                            onSelect={() => {
                                                                setPlCoin(c.value)
                                                                setPlOpencoin(false)
                                                            }}
                                                            className="flex items-center justify-between rounded-lg px-2 py-2"

                                                        >
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-medium">{c.value}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {c.label}
                                                                </span>
                                                            </div>

                                                            {plCoin === c.value && (
                                                                <Check className="h-4 w-4 text-emerald-500" />
                                                            )}

                                                        </CommandItem>
                                                    ))}

                                                </CommandList>

                                            </Command>


                                        </PopoverContent>

                                    </Popover>

                                </div>
                            </div>


                            <div>
                                <Label className="mb-1">Type</Label>
                                <div
                                    className="min-w-30  cursor-pointer"                            >

                                    <Select value={orderType} onValueChange={setOrderType} className="">
                                        <SelectTrigger className="h-12 rounded-xl border bg-background px-3">
                                            <SelectValue placeholder="" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {orderTypesContent.map((orderType) => (
                                                <SelectItem key={orderType.value} value={orderType.value}>
                                                    {orderType.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div>
                                <Label className="mb-1 flex items-center gap-1">
                                    Date
                                </Label>

                                <MonthRangePicker />
                            </div>
                            <div className="flex gap-2 mt-4">
                                <div>
                                    <LiquidButton>Search</LiquidButton>
                                </div>
                                <div>
                                    <LiquidButton>Reset</LiquidButton>

                                </div>
                            </div>


                        </div>
                        <div className="flex gap-4 items-center">
                            <Tooltip>
                                <TooltipTrigger>
                                    <div className="border p-1 bg-muted rounded-lg cursor-pointer hover:translate-y-[-2px] hover:translate-x-[-2px] ">
                                        <SquareArrowOutUpRight className="" />
                                    </div>
                                </TooltipTrigger>
                                <TooltipPanel>
                                    <TypingText text="Export" />
                                </TooltipPanel>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger>
                                    <div className="border p-1 bg-muted rounded-lg cursor-pointer hover:translate-y-[-2px] hover:translate-x-[2px] ">
                                        <PackageCheck />
                                    </div>
                                </TooltipTrigger>
                                <TooltipPanel>
                                    <TypingText text="Import" />
                                </TooltipPanel>
                            </Tooltip>
                        </div>
                    </div>

                    <div className="mt-5 w-full  overflow-x-auto">
                        <Table className="w-full  table-fixed  min-w-[900px]" >
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Coin</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Orders</TableHead>
                                    <TableHead>Avg Price</TableHead>
                                    <TableHead>Total Crypto Amount</TableHead>
                                    <TableHead>	Total Fiat Amount</TableHead>
                                    <TableHead>Total Txn Fee</TableHead>
                                    <TableHead className="text-right">
                                        Profit/Loss</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {paginatedData.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="py-14">
                                            <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in-95 duration-300">

                                                {/* Animation Image */}
                                                <img
                                                    src={nodata} // or lottie json via component
                                                    alt="No data"
                                                    className="h-40 w-40 opacity-80"
                                                />

                                                {/* Text */}
                                                <div className="text-center">
                                                    <p className="text-sm font-medium text-foreground">
                                                        No records found
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedData.map((ad) => (
                                        <TableRow key={ad.id}>
                                            {/* Coin */}
                                            <TableCell className="font-medium">{ad.coin}</TableCell>

                                            {/* Type */}
                                            <TableCell
                                                className={ad.type === "Buy" ? "text-green-500" : "text-red-500"}
                                            >
                                                {ad.type}
                                            </TableCell>

                                            {/* Orders */}
                                            <TableCell>{ad.orders}</TableCell>

                                            {/* Avg Price */}
                                            <TableCell>{ad.avgPrice}</TableCell>

                                            {/* Total Crypto */}
                                            <TableCell>{ad.totalCrypto}</TableCell>

                                            {/* Total Fiat */}
                                            <TableCell>{ad.totalFiat}</TableCell>

                                            {/* Fee */}
                                            <TableCell>{ad.fee}</TableCell>

                                            {/* P/L */}
                                            <TableCell
                                                className={`text-right font-medium ${ad.pnl.startsWith("+") ? "text-green-600" : "text-red-600"
                                                    }`}
                                            >
                                                {ad.pnl}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}

                            </TableBody>
                        </Table>

                        <TablePagination
                            page={page}
                            pageSize={PAGE_SIZE}
                            total={plstatementTable.length}
                            onPageChange={(newPage) => setPage(newPage)}
                        />
                    </div>
                </div>
            </>
        )
    }

    return (
        <>
            <div className="p-4 w-full">

                <div class="mx-auto flex flex-col gap-10">
                    <div className="flex gap-3">
                         {!insideHistory && (
                            <>
                        <CircleArrowLeft
                            className="h-8 w-8 mt-1 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-white p-1"
                            onClick={() => navigate(-1)}
                        />
                        <TypingText text="Order" className="text-3xl font-bold" />
                        </>
                          )}
                    </div>
                  


                    <div className="">
                        <Tabs defaultValue="Processing"
                            className="secoundry-tabs">
                            {/* <div className="relative">
                            <TabsScrollButtons /> */}
                            <TabsList className="flex gap-3 w-fit rounded-lg bg-muted/40 p-1 ml-3.5 ">
                                <TabsTrigger value="Processing"

                                >Processing</TabsTrigger>

                                <TabsTrigger value="allorders" >All Orders</TabsTrigger>
                                <TabsTrigger value="plstatement" >Profit & Loss State</TabsTrigger>
                            </TabsList>
                            {/* </div> */}

                            <Zoom>
                                <Card className="mt-5">
                                    <TabsContents className="w-full ">

                                        <TabsContent value="Processing" className="w-full">
                                            <Processing />
                                        </TabsContent>

                                        <TabsContent value="allorders" className="w-full">
                                            <AllOrders />

                                        </TabsContent>

                                        <TabsContent value="plstatement" className="w-full">
                                            <PLStatement />
                                        </TabsContent>


                                    </TabsContents>
                                </Card>
                            </Zoom>
                        </Tabs>
                    </div>
                </div>
            </div>
        </>
    )
}