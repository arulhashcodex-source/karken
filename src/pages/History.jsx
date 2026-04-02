import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWithdrawHistory } from "../serviceApi/RegisterApi";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Card } from "@/components/ui/card";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { ChevronDown, Check, Copy } from "lucide-react";
import { Tabs, TabsList, TabsHighlight, TabsHighlightItem, TabsTrigger, TabsContents, TabsContent, useTabs } from "@/components/animate-ui/primitives/animate/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import Loader from "../utils/loader.jsx";
import { MonthRangePicker } from "@/components/ui/month-range-picker";
import VirtualizedPopoverCommand from "@/components/ui/VirtualizedPopoverCommand";
import Order from "./P2p/order.jsx";
// import Copy from "react-copy-to-clipboard";





export default function History() {
    const [isLoading, setIsLoading] = useState(true);


    const UnifiedTransation = () => {
        const [pairs, setPairs] = useState(null);
        const [dateRange, setDateRange] = useState();
        const [page, setPage] = useState(1)

        const NETWORK_OPTIONS = [
            { value: "solana", label: "Solana Fees (60000)" },
            { value: "ethereum", label: "Ethereum Fees (20)" },
            { value: "bitcoin", label: "Bitcoin Fees (15)" },
            { value: "polygon", label: "Polygon Fees (5)" },
            { value: "tron", label: "Tron Fees (2)" },
            { value: "bsc", label: "BSC Fees (8)" },
            { value: "avalanche", label: "Avalanche Fees (10)" },
            { value: "cardano", label: "Cardano Fees (3)" },
            { value: "near", label: "Near Fees (1)" },
            { value: "cosmos", label: "Cosmos Fees (4)" },
        ];


        return (
            <>


                <Zoom>
                    <Card className="w-full">
                        <div className="p-4">
                            <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2">
                                <div className="flex items-center justify-start flex-wrap md:flex-nowrap gap-2">
                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Type</div>
                                        <VirtualizedPopoverCommand
                                            data={NETWORK_OPTIONS}

                                            value={pairs}
                                            onChange={(item) => setPairs(item.value)}
                                            placeholder="Search network..."
                                            trigger={
                                                <button className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                                                    {pairs
                                                        ? NETWORK_OPTIONS.find(n => n.value === pairs)?.label
                                                        : "Select Network"}
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                </button>
                                            }
                                            renderItem={(item, selected) => (
                                                <div className="flex justify-between w-full px-2 py-2 rounded-lg">
                                                    <span>{item.label}</span>

                                                    {selected === item.value && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </div>
                                            )}
                                        />


                                    </div>
                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                        <div className="dateRange-cls">
                                            <MonthRangePicker
                                                value={dateRange}
                                                onChange={(val) => setDateRange(val)}
                                                className="h-12"
                                            />
                                        </div>
                                    </div>

                                </div>
                                <div className="flex flex-wrap md:flex-nowrap gap-2">
                                    <Button className="mt-3">Search</Button>
                                    <Button className="mt-3">Reset</Button>
                                </div>
                            </div>
                            <div className="mt-5">
                                <Table
                                    data={NETWORK_OPTIONS}
                                    page={page}
                                    pageSize={5}
                                    onPageChange={setPage}
                                >
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>S.No</TableHead>
                                            <TableHead>Currency Symbol</TableHead>
                                            <TableHead>Equity</TableHead>
                                            <TableHead>Available Balance</TableHead>
                                            <TableHead className="text-right">
                                                Borrowed Amount
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>USDT</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell className="text-right text-red-500">
                                                0.00000000
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                </Zoom>
            </>
        )
    }

    const SpotOrderHistory = () => {
        const [pairs, setPairs] = useState(null);
        const [dateRange, setDateRange] = useState();
        const [orderType, setOrderType] = useState("");
        const [orderStatus, setOrderStatus] = useState("");

        const PAIRS_OPTIONS = [
            { value: "solana", label: "Solana Fees (60000)" },
            { value: "ethereum", label: "Ethereum Fees (20)" },
            { value: "bitcoin", label: "Bitcoin Fees (15)" },
            { value: "polygon", label: "Polygon Fees (5)" },
            { value: "tron", label: "Tron Fees (2)" },
            { value: "bsc", label: "BSC Fees (8)" },
            { value: "avalanche", label: "Avalanche Fees (10)" },
            { value: "cardano", label: "Cardano Fees (3)" },
            { value: "near", label: "Near Fees (1)" },
            { value: "cosmos", label: "Cosmos Fees (4)" },
        ];


        const orderTypes = [
            { label: "Stop Order", value: "stop" },
            { label: "TPSL Order", value: "tpsl" },
            { label: "OCO Order", value: "oco" },
        ];
        const orderStatus_List = [
            { label: "New", value: "new" },
            { label: "Partially Filled", value: "partially_filled" },
            { label: "Filled", value: "filled" },
        ];


        return (
            <>


                <Zoom>
                    <Card className="w-full">
                        <div className="p-4">
                            <div className="flex items-center justify-start lg:flex-nowrap flex-wrap  gap-2">
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Pair</div>
                                    <VirtualizedPopoverCommand
                                        data={PAIRS_OPTIONS}

                                        value={pairs}
                                        onChange={(item) => setPairs(item.value)}
                                        placeholder="Search network..."
                                        trigger={
                                            <button className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                                                {pairs
                                                    ? PAIRS_OPTIONS.find(n => n.value === pairs)?.label
                                                    : "Select Pair"}
                                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                            </button>
                                        }
                                        renderItem={(item, selected) => (
                                            <div className="flex justify-between w-full px-2 py-2 rounded-lg">
                                                <span>{item.label}</span>

                                                {selected === item.value && (
                                                    <Check className="h-4 w-4 text-emerald-500" />
                                                )}
                                            </div>
                                        )}
                                    />


                                </div>
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Type</div>
                                    <Select value={orderType} onValueChange={setOrderType}>
                                        <SelectTrigger className="w-full h-12">
                                            <SelectValue placeholder="Select Order Type" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            {orderTypes.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Pair</div>
                                    <Select value={orderStatus} onValueChange={setOrderStatus}>
                                        <SelectTrigger className="w-full h-12">
                                            <SelectValue placeholder="Select Order Type" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            {orderStatus_List.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>


                                </div>
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                    <div className="dateRange-cls">
                                        <MonthRangePicker
                                            value={dateRange}
                                            onChange={(val) => setDateRange(val)}
                                            className="h-12 !w-full "
                                        />
                                    </div>
                                </div>


                            </div>

                            <div className="flex flex-wrap md:flex-nowrap gap-2">
                                <Button className="mt-3">Search</Button>
                                <Button className="mt-3">Reset</Button>
                            </div>

                            <div className="mt-5">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>S.No</TableHead>
                                            <TableHead>Currency Symbol</TableHead>
                                            <TableHead>Equity</TableHead>
                                            <TableHead>Available Balance</TableHead>
                                            <TableHead className="text-right">
                                                Borrowed Amount
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>USDT</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell className="text-right text-red-500">
                                                0.00000000
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                </Zoom >
            </>
        )
    }

    const SpotTradeHistory = () => {
        const [pairs, setPairs] = useState(null);
        const [dateRange, setDateRange] = useState();
        const [orderType, setOrderType] = useState("");

        const PAIRS_OPTIONS = [
            { value: "solana", label: "Solana Fees (60000)" },
            { value: "ethereum", label: "Ethereum Fees (20)" },
            { value: "bitcoin", label: "Bitcoin Fees (15)" },
            { value: "polygon", label: "Polygon Fees (5)" },
            { value: "tron", label: "Tron Fees (2)" },
            { value: "bsc", label: "BSC Fees (8)" },
            { value: "avalanche", label: "Avalanche Fees (10)" },
            { value: "cardano", label: "Cardano Fees (3)" },
            { value: "near", label: "Near Fees (1)" },
            { value: "cosmos", label: "Cosmos Fees (4)" },
        ];


        const orderTypes = [
            { label: "Stop Order", value: "stop" },
            { label: "TPSL Order", value: "tpsl" },
            { label: "OCO Order", value: "oco" },
        ];


        return (
            <>


                <Zoom>
                    <Card className="w-full">
                        <div className="p-4">
                            <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2">
                                <div className="flex items-center justify-start flex-wrap md:flex-nowrap gap-2">
                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Pair</div>
                                        <VirtualizedPopoverCommand
                                            data={PAIRS_OPTIONS}

                                            value={pairs}
                                            onChange={(item) => setPairs(item.value)}
                                            placeholder="Search network..."
                                            trigger={
                                                <button className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                                                    {pairs
                                                        ? PAIRS_OPTIONS.find(n => n.value === pairs)?.label
                                                        : "Select Pair"}
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                </button>
                                            }
                                            renderItem={(item, selected) => (
                                                <div className="flex justify-between w-full px-2 py-2 rounded-lg">
                                                    <span>{item.label}</span>

                                                    {selected === item.value && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </div>
                                            )}
                                        />


                                    </div>

                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                        <div className="dateRange-cls">
                                            <MonthRangePicker
                                                value={dateRange}
                                                onChange={(val) => setDateRange(val)}
                                                className="h-12 !w-full "
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap md:flex-nowrap gap-2">
                                    <Button className="mt-3">Search</Button>
                                    <Button className="mt-3">Reset</Button>
                                </div>
                            </div>



                            <div className="mt-5">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>S.No</TableHead>
                                            <TableHead>Currency Symbol</TableHead>
                                            <TableHead>Equity</TableHead>
                                            <TableHead>Available Balance</TableHead>
                                            <TableHead className="text-right">
                                                Borrowed Amount
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>USDT</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell className="text-right text-red-500">
                                                0.00000000
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                </Zoom >
            </>
        )
    }
    const DepositeHistory = () => {
        const [pairs, setPairs] = useState(null);
        const [dateRange, setDateRange] = useState();
        const [orderType, setOrderType] = useState("");

        const PAIRS_OPTIONS = [
            { value: "solana", label: "Solana Fees (60000)" },
            { value: "ethereum", label: "Ethereum Fees (20)" },
            { value: "bitcoin", label: "Bitcoin Fees (15)" },
            { value: "polygon", label: "Polygon Fees (5)" },
            { value: "tron", label: "Tron Fees (2)" },
            { value: "bsc", label: "BSC Fees (8)" },
            { value: "avalanche", label: "Avalanche Fees (10)" },
            { value: "cardano", label: "Cardano Fees (3)" },
            { value: "near", label: "Near Fees (1)" },
            { value: "cosmos", label: "Cosmos Fees (4)" },
        ];


        const orderTypes = [
            { label: "Stop Order", value: "stop" },
            { label: "TPSL Order", value: "tpsl" },
            { label: "OCO Order", value: "oco" },
        ];


        return (
            <>


                <Zoom>
                    <Card className="w-full">
                        <div className="p-4">
                            <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2">
                                <div className="flex items-center justify-start flex-wrap md:flex-nowrap gap-2">
                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Pair</div>
                                        <VirtualizedPopoverCommand
                                            data={PAIRS_OPTIONS}

                                            value={pairs}
                                            onChange={(item) => setPairs(item.value)}
                                            placeholder="Search network..."
                                            trigger={
                                                <button className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                                                    {pairs
                                                        ? PAIRS_OPTIONS.find(n => n.value === pairs)?.label
                                                        : "Select Pair"}
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                </button>
                                            }
                                            renderItem={(item, selected) => (
                                                <div className="flex justify-between w-full px-2 py-2 rounded-lg">
                                                    <span>{item.label}</span>

                                                    {selected === item.value && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </div>
                                            )}
                                        />


                                    </div>

                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                        <div className="dateRange-cls">
                                            <MonthRangePicker
                                                value={dateRange}
                                                onChange={(val) => setDateRange(val)}
                                                className="h-12 !w-full "
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap md:flex-nowrap gap-2">
                                    <Button className="mt-3">Search</Button>
                                    <Button className="mt-3">Reset</Button>
                                </div>
                            </div>



                            <div className="mt-5">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>S.No</TableHead>
                                            <TableHead>Currency Symbol</TableHead>
                                            <TableHead>Equity</TableHead>
                                            <TableHead>Available Balance</TableHead>
                                            <TableHead className="text-right">
                                                Borrowed Amount
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>USDT</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell className="text-right text-red-500">
                                                0.00000000
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                </Zoom >
            </>
        )
    }
    const WithdrawHistory = () => {
        const [pairs, setPairs] = useState(null);
        const [dateRange, setDateRange] = useState();
        const [queryParams, setQueryParams] = useState({});

        const PAIRS_OPTIONS = [
            { value: "USDT", label: "USDT" },
            { value: "BTC", label: "BTC" },
            { value: "ETH", label: "ETH" },
            { value: "XRP", label: "XRP" },
            { value: "SOL", label: "SOL" },
            { value: "BNB", label: "BNB" },
            { value: "LTC", label: "LTC" },
            { value: "TRX", label: "TRX" },
        ];


        const { data: history = [], isLoading, refetch } = useQuery({
            queryKey: ["withdraw-history", queryParams],
            queryFn: async () => {
                const params = {};
                if (queryParams.asset) params.asset = queryParams.asset;
                if (queryParams.from) params.from = queryParams.from;
                if (queryParams.to) params.to = queryParams.to;
                
                const res = await getWithdrawHistory(params);
                return res.data.data;
            }
        });

        const handleSearch = () => {
            const newParams = {};
            if (pairs) newParams.asset = pairs;
            if (dateRange?.from) newParams.from = dateRange.from;
            if (dateRange?.to) newParams.to = dateRange.to;
            setQueryParams(newParams);
        };

        const handleReset = () => {
            setPairs(null);
            setDateRange(undefined);
            setQueryParams({});
        };

        if (isLoading) {
            return <div className="flex justify-center p-4"><Loader /></div>;
        }

        return (
            <Zoom>
                <Card className="w-full">
                    <div className="p-4">
                         <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2">
                                <div className="flex items-center justify-start flex-wrap md:flex-nowrap gap-2">
                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Asset</div>
                                        <VirtualizedPopoverCommand
                                            data={PAIRS_OPTIONS}

                                            value={pairs}
                                            onChange={(item) => setPairs(item.value)}
                                            placeholder="Search asset..."
                                            trigger={
                                                <button className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                                                    {pairs
                                                        ? PAIRS_OPTIONS.find(n => n.value === pairs)?.label
                                                        : "Select Asset"}
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                </button>
                                            }
                                            renderItem={(item, selected) => (
                                                <div className="flex justify-between w-full px-2 py-2 rounded-lg">
                                                    <span>{item.label}</span>

                                                    {selected === item.value && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </div>
                                            )}
                                        />


                                    </div>

                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                        <div className="dateRange-cls">
                                            <MonthRangePicker
                                                value={dateRange}
                                                onChange={(val) => setDateRange(val)}
                                                className="h-12 !w-full "
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap md:flex-nowrap gap-2">
                                    <Button className="mt-3" onClick={handleSearch}>Search</Button>
                                    <Button className="mt-3" variant="outline" onClick={handleReset}>Reset</Button>
                                </div>
                            </div>
                        
                        <div className="mt-5">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Asset</TableHead>
                                        <TableHead>Network</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Address</TableHead>
                                        <TableHead>Fee</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {history.length > 0 ? (
                                        history.map((item) => (
                                            <TableRow key={item._id}>
                                                <TableCell>{item.asset}</TableCell>
                                                <TableCell>{item.network}</TableCell>
                                                <TableCell>{item.amount}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <span className="truncate max-w-[150px]">{item.address}</span>
                                                        <Copy className="h-4 w-4 cursor-pointer text-muted-foreground" onClick={() => navigator.clipboard.writeText(item.address)} />
                                                    </div>
                                                </TableCell>
                                                <TableCell>{item.fee}</TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${
                                                        item.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                                                        item.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                                                        'bg-red-500/10 text-red-500'
                                                    }`}>
                                                        {item.status.toUpperCase()}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{new Date(item.createdAt).toLocaleString()}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-4">
                                                No withdrawal history found
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </Card>
            </Zoom >
        )
    }
    const FutureTradeHistory = () => {
        const [pairs, setPairs] = useState(null);
        const [dateRange, setDateRange] = useState();
        const [orderType, setOrderType] = useState("");

        const PAIRS_OPTIONS = [
            { value: "solana", label: "Solana Fees (60000)" },
            { value: "ethereum", label: "Ethereum Fees (20)" },
            { value: "bitcoin", label: "Bitcoin Fees (15)" },
            { value: "polygon", label: "Polygon Fees (5)" },
            { value: "tron", label: "Tron Fees (2)" },
            { value: "bsc", label: "BSC Fees (8)" },
            { value: "avalanche", label: "Avalanche Fees (10)" },
            { value: "cardano", label: "Cardano Fees (3)" },
            { value: "near", label: "Near Fees (1)" },
            { value: "cosmos", label: "Cosmos Fees (4)" },
        ];


        const orderTypes = [
            { label: "Stop Order", value: "stop" },
            { label: "TPSL Order", value: "tpsl" },
            { label: "OCO Order", value: "oco" },
        ];


        return (
            <>


                <Zoom>
                    <Card className="w-full">
                        <div className="p-4">
                            <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2">
                                <div className="flex items-center justify-start flex-wrap md:flex-nowrap gap-2">
                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Pair</div>
                                        <VirtualizedPopoverCommand
                                            data={PAIRS_OPTIONS}

                                            value={pairs}
                                            onChange={(item) => setPairs(item.value)}
                                            placeholder="Search network..."
                                            trigger={
                                                <button className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                                                    {pairs
                                                        ? PAIRS_OPTIONS.find(n => n.value === pairs)?.label
                                                        : "Select Pair"}
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                </button>
                                            }
                                            renderItem={(item, selected) => (
                                                <div className="flex justify-between w-full px-2 py-2 rounded-lg">
                                                    <span>{item.label}</span>

                                                    {selected === item.value && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </div>
                                            )}
                                        />


                                    </div>

                                    <div className="min-w-[250px]">
                                        <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                        <div className="dateRange-cls">
                                            <MonthRangePicker
                                                value={dateRange}
                                                onChange={(val) => setDateRange(val)}
                                                className="h-12 !w-full "
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap md:flex-nowrap gap-2">
                                    <Button className="mt-3">Search</Button>
                                    <Button className="mt-3">Reset</Button>
                                </div>
                            </div>



                            <div className="mt-5">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>S.No</TableHead>
                                            <TableHead>Currency Symbol</TableHead>
                                            <TableHead>Equity</TableHead>
                                            <TableHead>Available Balance</TableHead>
                                            <TableHead className="text-right">
                                                Borrowed Amount
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>USDT</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell className="text-right text-red-500">
                                                0.00000000
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                </Zoom >
            </>
        )
    }
    const FutureOrderHistory = () => {
        const [pairs, setPairs] = useState(null);
        const [dateRange, setDateRange] = useState();
        const [orderType, setOrderType] = useState("");
        const [orderStatus, setOrderStatus] = useState("");

        const PAIRS_OPTIONS = [
            { value: "solana", label: "Solana Fees (60000)" },
            { value: "ethereum", label: "Ethereum Fees (20)" },
            { value: "bitcoin", label: "Bitcoin Fees (15)" },
            { value: "polygon", label: "Polygon Fees (5)" },
            { value: "tron", label: "Tron Fees (2)" },
            { value: "bsc", label: "BSC Fees (8)" },
            { value: "avalanche", label: "Avalanche Fees (10)" },
            { value: "cardano", label: "Cardano Fees (3)" },
            { value: "near", label: "Near Fees (1)" },
            { value: "cosmos", label: "Cosmos Fees (4)" },
        ];


        const orderTypes = [
            { label: "Stop Order", value: "stop" },
            { label: "TPSL Order", value: "tpsl" },
            { label: "OCO Order", value: "oco" },
        ];
        const orderStatus_List = [
            { label: "New", value: "new" },
            { label: "Partially Filled", value: "partially_filled" },
            { label: "Filled", value: "filled" },
        ];


        return (
            <>


                <Zoom>
                    <Card className="w-full">
                        <div className="p-4">
                            <div className="flex items-center justify-start lg:flex-nowrap flex-wrap  gap-2">
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Pair</div>
                                    <VirtualizedPopoverCommand
                                        data={PAIRS_OPTIONS}

                                        value={pairs}
                                        onChange={(item) => setPairs(item.value)}
                                        placeholder="Search network..."
                                        trigger={
                                            <button className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                                                {pairs
                                                    ? PAIRS_OPTIONS.find(n => n.value === pairs)?.label
                                                    : "Select Pair"}
                                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                            </button>
                                        }
                                        renderItem={(item, selected) => (
                                            <div className="flex justify-between w-full px-2 py-2 rounded-lg">
                                                <span>{item.label}</span>

                                                {selected === item.value && (
                                                    <Check className="h-4 w-4 text-emerald-500" />
                                                )}
                                            </div>
                                        )}
                                    />


                                </div>
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Type</div>
                                    <Select value={orderType} onValueChange={setOrderType}>
                                        <SelectTrigger className="w-full h-12">
                                            <SelectValue placeholder="Select Order Type" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            {orderTypes.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Pair</div>
                                    <Select value={orderStatus} onValueChange={setOrderStatus}>
                                        <SelectTrigger className="w-full h-12">
                                            <SelectValue placeholder="Select Order Type" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            {orderStatus_List.map((item) => (
                                                <SelectItem key={item.value} value={item.value}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>


                                </div>
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                    <div className="dateRange-cls">
                                        <MonthRangePicker
                                            value={dateRange}
                                            onChange={(val) => setDateRange(val)}
                                            className="h-12 !w-full "
                                        />
                                    </div>
                                </div>


                            </div>

                            <div className="flex flex-wrap md:flex-nowrap gap-2">
                                <Button className="mt-3">Search</Button>
                                <Button className="mt-3">Reset</Button>
                            </div>

                            <div className="mt-5">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>S.No</TableHead>
                                            <TableHead>Currency Symbol</TableHead>
                                            <TableHead>Equity</TableHead>
                                            <TableHead>Available Balance</TableHead>
                                            <TableHead className="text-right">
                                                Borrowed Amount
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>USDT</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell className="text-right text-red-500">
                                                0.00000000
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                </Zoom >
            </>
        )
    }
    const BorrowHistory = () => {
        const [dateRange, setDateRange] = useState();

        return (
            <>


                <Zoom>
                    <Card className="w-full">
                        <div className="p-4">
                            <div className="flex items-end justify-start lg:flex-nowrap flex-wrap  gap-2">
                                <div className="w-full">
                                    <div className="text-sm text-muted-foreground mb-2">Stat Date</div>

                                    <div className="dateRange-cls">
                                        <MonthRangePicker
                                            value={dateRange}
                                            onChange={(val) => setDateRange(val)}
                                            className="h-12 !w-full "
                                        />
                                    </div>
                                </div>

                                <div className="flex w-full flex-wrap md:flex-nowrap gap-2">
                                    <Button className="mt-2">Search</Button>
                                    <Button className="mt-2">Reset</Button>
                                </div>
                            </div>



                            <div className="mt-5">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>S.No</TableHead>
                                            <TableHead>Currency Symbol</TableHead>
                                            <TableHead>Equity</TableHead>
                                            <TableHead>Available Balance</TableHead>
                                            <TableHead className="text-right">
                                                Borrowed Amount
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>USDT</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell>10.60290661</TableCell>
                                            <TableCell className="text-right text-red-500">
                                                0.00000000
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                </Zoom >
            </>
        )
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1500); // 1.5s loader

        return () => clearTimeout(timer);
    }, []);

    return (

        <div className="p-4">
            {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-md  pointer-events-none  animate-in fade-in duration-300">
                    <Loader />
                </div>
            )}

            <div> <TypingText text="History" className="text-3xl font-bold mt-5" /></div>

            <div className="grid grid-cols-12 gap-4 mt-2 w-full">
                <div className="col-span-12 md:col-span-12">
                    <Tabs defaultValue="Unified" className="">
                        <div>
                            <TabsHighlight >
                                <TabsList className="flex gap-1  rounded-lg bg-muted/40 p-1">
                                    <TabsHighlightItem value="Unified" className="border-2 border-[var(--input)] rounded-lg p-1" >
                                        <TabsTrigger value="Unified"
                                            className=""
                                        >Unified Transation log</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="order_History">
                                        <TabsTrigger value="order_History">Spot Order History</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="trade_History">
                                        <TabsTrigger value="trade_History">Spot Trade History</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="deposit_History">
                                        <TabsTrigger value="deposit_History">Deposit History</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="withdraw_History">
                                        <TabsTrigger value="withdraw_History">Withdraw History</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="Future_Trade_History">
                                        <TabsTrigger value="Future_Trade_History">Future Trade History</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="Future_Order_History">
                                        <TabsTrigger value="Future_Order_History">Future Order History</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="Browser_History">
                                        <TabsTrigger value="Browser_History">Browser  History</TabsTrigger>
                                    </TabsHighlightItem>
                                    <TabsHighlightItem value="p2p_History">
                                        <TabsTrigger value="p2p_History">P2P Order History</TabsTrigger>
                                    </TabsHighlightItem>

                                </TabsList>
                            </TabsHighlight>
                        </div>
                        <TabsContents className="w-full overflow-x-auto  mt-3">

                            <TabsContent value="Unified" className="w-full">
                                <UnifiedTransation />
                            </TabsContent>

                            <TabsContent value="order_History" className="w-full">
                                <SpotOrderHistory />

                            </TabsContent>
                            <TabsContent value="trade_History" className="w-full">
                                <SpotTradeHistory />

                            </TabsContent>
                            <TabsContent value="deposit_History" className="w-full">
                                <DepositeHistory />

                            </TabsContent>
                            <TabsContent value="withdraw_History" className="w-full">
                                <WithdrawHistory />

                            </TabsContent>
                            <TabsContent value="Future_Trade_History" className="w-full">
                                <FutureTradeHistory />

                            </TabsContent>
                            <TabsContent value="Future_Order_History" className="w-full">
                                <FutureOrderHistory />

                            </TabsContent>
                            <TabsContent value="Browser_History" className="w-full">
                                <BorrowHistory />

                            </TabsContent>

                            <TabsContent value="p2p_History">
                                <Zoom>
                                    <Card className="w-full">
                                        <Order insideHistory={true} />
                                    </Card>
                                </Zoom>
                            </TabsContent>

                        </TabsContents>
                    </Tabs>
                </div>
            </div>


        </div>

    );
}