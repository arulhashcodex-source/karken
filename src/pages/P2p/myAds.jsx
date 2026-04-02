import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import {
  Plus,
  ChevronDown,
  Check,
  ArrowBigLeftDash,
  CircleArrowLeft,
} from "lucide-react";
// import { Tabs, TabsList, TabsHighlight, TabsHighlightItem, TabsTrigger, TabsContents, TabsContent, useTabs, TabsScrollButtons } from "@/components/animate-ui/primitives/animate/tabs";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Card } from "@/components/ui/card";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import {
  Tabs,
  TabsList,
  TabsHighlight,
  TabsHighlightItem,
  TabsTrigger,
  TabsContents,
  TabsContent,
  useTabs,
  TabsScrollButtons,
} from "@/components/animate-ui/primitives/animate/tabs";
// x
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { MonthRangePicker } from "@/components/ui/month-range-picker";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  TablePagination,
} from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import VirtualizedPopoverCommand from "@/components/ui/VirtualizedPopoverCommand";
import { getMyPostsApi, cancelPostApi } from "@/serviceApi/p2p/postApi";
import { getUserOrdersApi } from "@/serviceApi/p2p/p2pOrder";
import { useProfile } from "@/context/profileContext.jsx";
import nodata from "../../img/No_Data.gif";
import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter, DialogBody
} from "@/components/animate-ui/components/radix/dialog";

export default function MyAds() {
  const [activeTab, setActiveTab] = useState("nrml-ads"); // Track which tab is active

  // asss/type
  const asset = [
    {
      code: "All",
      name: "All assets",
    },
    {
      code: "BTC",
      name: "Bitcoin",
    },
    {
      code: "ETH",
      name: "Ethereum",
    },
    {
      code: "USDT",
      name: "Tether",
    },
  ];

  const [assetopen, setAssetOpen] = useState(false);
  const [assettype, setAssetType] = useState("All");
  const currentAsset = asset.find((c) => c.code === assettype) || asset[0];
  const navigate = useNavigate();
  const [openCancelDialog, setOpenCancelDialog] = useState(false);

  // assettype end

  // buy/sell type
  const [selectAsset, setSelectAsset] = React.useState("all");

  const assetOptions = [
    { value: "all", label: "All" },
    { value: "buy", label: "Buy" },
    { value: "sell", label: "Sell" },
  ];

  // buy/sell type end

  // status-type
  const [statustype, setStatusType] = React.useState("all");

  const status = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });

  const [appliedFilters, setAppliedFilters] = useState({
    assettype: "All",
    selectAsset: "all",
    statustype: "all",
    dateRange: { from: undefined, to: undefined },
  });

  // const dummyOrders = [
  //     {
  //         id: 1,
  //         adNumber: "AD-10231",
  //         type: "Buy",
  //         asset: "BTC / INR",
  //         totalAmount: "₹50,000",
  //         completedQty: "0.0061 BTC",
  //         orderLimit: "₹10,000 - ₹50,000",
  //         price: "₹82,450",
  //         exchangeRate: "1 BTC ≈ ₹82,450",
  //         paymentMethod: "UPI",
  //         createdAt: "2026-01-20 11:30 AM",
  //         status: "Completed",
  //     },
  //     {
  //         id: 2,
  //         adNumber: "AD-10232",
  //         type: "Sell",
  //         asset: "ETH / INR",
  //         totalAmount: "₹25,000",
  //         completedQty: "0.30 ETH",
  //         orderLimit: "₹5,000 - ₹25,000",
  //         price: "₹81,900",
  //         exchangeRate: "1 ETH ≈ ₹81,900",
  //         paymentMethod: "Bank Transfer",
  //         createdAt: "2026-01-21 04:10 PM",
  //         status: "Pending",
  //     },
  //     {
  //         id: 3,
  //         adNumber: "AD-10233",
  //         type: "Buy",
  //         asset: "USDT / INR",
  //         totalAmount: "₹75,000",
  //         completedQty: "900 USDT",
  //         orderLimit: "₹20,000 - ₹75,000",
  //         price: "₹83.20",
  //         exchangeRate: "1 USDT ≈ ₹83.20",
  //         paymentMethod: "IMPS",
  //         createdAt: "2026-01-22 09:45 AM",
  //         status: "Cancelled",
  //     },
  // ]

  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const PAGE_SIZE = 2;
  const [page, setPage] = useState(1);

  const fetchMyAds = useCallback(async () => {
    // Only fetch if Normal Ads tab is active
    if (activeTab !== "nrml-ads") return;

    const PAGE_SIZE = 5;
    // const [page, setPage] = useState(1)

    // const paginatedData = useMemo(() => {
    //     const start = (page - 1) * PAGE_SIZE
    //     const end = start + PAGE_SIZE
    //     return dummyOrders.slice(start, end)
    // }, [page, dummyOrders])

    // const Normalads = () => {

    // return (
    //     <>
    //         <div>

    //             <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 items-center gap-2  mt-5">

    //                 <div className="flex h-12 items-center rounded-xl border bg-background px-3 "
    //                 >
    //                     <div className="text-foreground">Asset/Type</div>

    //                     <div className="mx-3 h-6 w-px bg-border" />
    //                     {/* <Popover open={assetopen} onOpenChange={setAssetOpen}>
    //                         <PopoverTrigger asChild>
    //                             <button className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0">
    //                                 <span>{currentAsset.code}</span>
    //                                 <ChevronDown className="h-4 w-4 text-muted-foreground" />
    //                             </button>
    //                         </PopoverTrigger>
    //                         <PopoverContent align="center"
    //                             className=" rounded-xl p-2"
    //                             onMouseEnter={() => setCurrencyOpen(true)}
    //                             onMouseLeave={() => setCurrencyOpen(false)}
    //                         >
    //                             <Command>
    //                                 <CommandInput placeholder="Search coin..." />
    //                                 <CommandEmpty>No coin found</CommandEmpty>
    //                                 <CommandList className="max-h-64 overflow-y-auto">
    //                                     {asset.map((c) => (
    //                                         <CommandItem
    //                                             key={c.code}
    //                                             value={`${c.code} ${c.name}`}
    //                                             onSelect={() => {
    //                                                 setAssetType(c.code)
    //                                                 setAssetOpen(false)
    //                                             }} className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-2 hover:bg-muted"
    //                                         >
    //                                             <div className="flex items-center gap-3">

    //                                                 <div className="flex flex-col">
    //                                                     <span className="text-sm font-medium">{c.code}</span>
    //                                                     <span className="text-xs text-muted-foreground">
    //                                                         {c.name}
    //                                                     </span>
    //                                                 </div>
    //                                             </div>

    //                                             {assettype === c.code && (
    //                                                 <Check className="h-4 w-4 text-emerald-500" />
    //                                             )}
    //                                         </CommandItem>
    //                                     ))}
    //                                 </CommandList>
    //                             </Command>
    //                         </PopoverContent>
    //                     </Popover> */}
    //                     <VirtualizedPopoverCommand
    //                         data={asset}
    //                         value={assettype}
    //                         placeholder="Search coin..."
    //                         onChange={(item) => {
    //                             setAssetType(item.code)
    //                         }}
    //                         onOpenChange={(v) => setAssetOpen(v)}
    //                         trigger={
    //                             <button className="flex items-center gap-2 text-sm font-medium outline-none">
    //                                 <span>{currentAsset.code}</span>
    //                                 <ChevronDown className="h-4 w-4 text-muted-foreground" />
    //                             </button>
    //                         }
    //                         renderItem={(c, value) => (
    //                             <div className="flex w-full items-center justify-between px-2 py-2">
    //                                 <div className="flex flex-col">
    //                                     <span className="text-sm font-medium">{c.code}</span>
    //                                     <span className="text-xs text-muted-foreground">{c.name}</span>
    //                                 </div>

    //                                 {value === c.code && (
    //                                     <Check className="h-4 w-4 text-emerald-500" />
    //                                 )}
    //                             </div>
    //                         )}
    //                     />

    //                 </div>
    //                 <div className="flex h-12 items-center rounded-xl border bg-background px-3"

    //                 >
    //                     <div className="text-foreground text-sm whitespace-nowrap">Order Type</div>

    //                     <div className="mx-3 h-6 w-px bg-border" />
    //                     <Select value={selectAsset} onValueChange={setSelectAsset} className="border-none" >
    //                         <SelectTrigger className="!border-0 ">
    //                             <SelectValue placeholder="" />
    //                         </SelectTrigger>
    //                         <SelectContent>
    //                             {assetOptions.map((selectAsset) => (
    //                                 <SelectItem key={selectAsset.value} value={selectAsset.value}>
    //                                     {selectAsset.label}
    //                                 </SelectItem>
    //                             ))}
    //                         </SelectContent>
    //                     </Select>

    //                 </div>

    //                 <div className="flex h-12 items-center rounded-xl border bg-background px-3"

    //                 >
    //                     <div className="text-foreground text-sm whitespace-nowrap">Status</div>

    //                     <div className="mx-3 h-6 w-px bg-border" />
    //                     <Select value={statustype} onValueChange={setStatusType} className="!hover:bg-none ">
    //                         <SelectTrigger className="!border-0 ">
    //                             <SelectValue placeholder="" />
    //                         </SelectTrigger>
    //                         <SelectContent >
    //                             {status.map((statustype) => (
    //                                 <SelectItem key={statustype.value} value={statustype.value}>
    //                                     {statustype.label}
    //                                 </SelectItem>
    //                             ))}
    //                         </SelectContent>
    //                     </Select>

    //                 </div>

    //                 <div className="w-[220px]">
    //                     <MonthRangePicker />
    //                 </div>
    //                 <div className="flex gap-3 ml-0 md:ml-14 lg:-ml-4 xl:ml-4">
    //                 <LiquidButton>Filter</LiquidButton>
    //                 <LiquidButton>Reset</LiquidButton>
    //                 </div>
    //             </div>
    //             <div className="mt-5">
    //                 <Table className="w-full  table-fixed  min-w-[900px]" >
    //                     <TableHeader>
    //                         <TableRow>
    //                             <TableHead>Ad Number
    //                                 Type
    //                                 Asset/Fiat</TableHead>
    //                             <TableHead>Total Amount
    //                                 Completed Trade QTY.
    //                                 Order Limit</TableHead>
    //                             <TableHead>Price
    //                                 Exchange Rate</TableHead>
    //                             <TableHead>	Payment Method</TableHead>
    //                             <TableHead>Last Updated
    //                                 Create Time</TableHead>
    //                             <TableHead>Status</TableHead>
    //                             <TableHead >Actions</TableHead>
    //                         </TableRow>
    //                     </TableHeader>

    //                     <TableBody>
    //                         {paginatedData.length === 0 ? (
    //                             <TableRow>
    //                                 <TableCell colSpan={6} className="py-14">
    //                                     <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in-95 duration-300">

    //                                         {/* Animation Image */}
    //                                         <img
    //                                             src={nodata} // or lottie json via component
    //                                             alt="No data"
    //                                             className="h-40 w-40 opacity-80"
    //                                         />

    //                                         {/* Text */}
    //                                         <div className="text-center">
    //                                             <p className="text-sm font-medium text-foreground">
    //                                                 No records found
    //                                             </p>
    //                                         </div>
    //                                     </div>
    //                                 </TableCell>
    //                             </TableRow>
    //                         ) : (
    //                             paginatedData.map((ad) => (
    //                                 <TableRow key={ad.id} className="group">
    //                                     {/* Advertiser */}
    //                                     <TableCell>
    //                                         <div className="flex flex-col">
    //                                             <span className="font-semibold">{ad.adNumber}</span>
    //                                             <span className={ad.type === "Buy" ? "text-green-500" : "text-red-500"}>
    //                                                 {ad.type}
    //                                             </span>
    //                                             <span className="text-xs text-muted-foreground">{ad.asset}</span>
    //                                         </div>
    //                                     </TableCell>

    //                                     <TableCell>
    //                                         <div className="flex flex-col text-sm">
    //                                             <span>{ad.totalAmount}</span>
    //                                             <span className="text-xs">{ad.completedQty}</span>
    //                                             <span className="text-xs text-muted-foreground">{ad.orderLimit}</span>
    //                                         </div>
    //                                     </TableCell>

    //                                     <TableCell>
    //                                         <div className="flex flex-col">
    //                                             <span>{ad.price}</span>
    //                                             <span className="text-xs text-muted-foreground">{ad.exchangeRate}</span>
    //                                         </div>
    //                                     </TableCell>

    //                                     <TableCell>{ad.paymentMethod}</TableCell>

    //                                     <TableCell>{ad.createdAt}</TableCell>

    //                                     <TableCell >
    //                                         <span
    //                                             className={` rounded text-xs font-medium ${ad.status === "Completed" && "text-green-600"} ${ad.status === "Pending" && "text-yellow-600"}  ${ad.status === "Cancelled" && "text-red-600"} `}
    //                                         >
    //                                             {ad.status}
    //                                         </span>
    //                                     </TableCell>

    //                                     <TableCell >
    //                                         <span
    //                                             className={`px-2 py-1 rounded text-xs font-medium cursor-pointer
    //                                             ${ad.status === "Completed" && " text-green-600"}
    //                                             ${ad.status === "Pending" && "text-yellow-600"}
    //                                             ${ad.status === "Cancelled" && " text-red-600"}  `}
    //                                         >
    //                                             {ad.status}
    //                                         </span>
    //                                     </TableCell>
    //                                 </TableRow>
    //                             )))}
    //                     </TableBody>
    //                 </Table>

    //                 <TablePagination
    //                     page={page}
    //                     pageSize={PAGE_SIZE}
    //                     total={dummyOrders.length}
    //                     onPageChange={(newPage) => setPage(newPage)}
    //                 />
    //             </div>
    //         </div>
    //     </>
    // )
    setLoading(true);
    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        // status: status === "all" ? undefined : status,

        //         side: selectAsset === "all" ? undefined : selectAsset,
        // crypto: assettype === "All" ? undefined : assettype,
        // status: statustype === "all" ? undefined : statustype,
        // fromDate: dateRange?.from,
        // toDate: dateRange?.to,
        side:
          appliedFilters.selectAsset === "all"
            ? undefined
            : appliedFilters.selectAsset,
        crypto:
          appliedFilters.assettype === "All"
            ? undefined
            : appliedFilters.assettype,
        status:
          appliedFilters.statustype === "all"
            ? undefined
            : appliedFilters.statustype,
        fromDate: appliedFilters.dateRange?.from,
        toDate: appliedFilters.dateRange?.to,
      };
      const response = await getMyPostsApi(params);
      if (response.success) {
        setAds(response.result.posts || []);
        setTotalItems(response.result.total || 0);
      }
    } catch (error) {
      console.error("Fetch ads error:", error);
      toast.error(error.message || "Failed to fetch ads");
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, appliedFilters]);
  // }, [activeTab, page, selectAsset, assettype, statustype, dateRange]);

  useEffect(() => {
    fetchMyAds();
  }, [fetchMyAds]);

  const handleCancel = async (id) => {
    // if (!window.confirm("Are you sure you want to cancel this post?")) return;
    try {
      const response = await cancelPostApi(id);
      if (response.success) {
        toast.success(response.message || "Post cancelled successfully");
        fetchMyAds();
      }
    } catch (error) {
      console.error("Cancel post error:", error);
      toast.error(error.message || "Failed to cancel post");
    }
  };

  const handleFilter = () => {
    setAppliedFilters({
      assettype,
      selectAsset,
      statustype,
      dateRange,
    });
    setPage(1);
    // fetchMyAds();
  };

  const handleReset = () => {
    setAssetType("All");
    setSelectAsset("all");
    setStatusType("all");
    const freshDate = { from: undefined, to: undefined };
    setDateRange(freshDate);
    setAppliedFilters({
      assettype: "All",
      selectAsset: "all",
      statustype: "all",
      dateRange: freshDate,
    });
    setPage(1);
  };

  const paginatedData = ads;

  // const Pendingads = () => {
  //     const [orders, setOrders] = useState([]);
  //     const [orderLoading, setOrderLoading] = useState(false);
  //     const { profile: currentUser } = useProfile();
  //     const [filterStatus, setFilterStatus] = useState("all");

  //     const fetchPendingOrders = useCallback(async () => {
  //         setOrderLoading(true);
  //         try {
  //             const response = await getUserOrdersApi();
  //             if (response.success) {
  //                 setOrders(response.result);
  //             }
  //         } catch (error) {
  //             console.error("Fetch pending orders error:", error);
  //         } finally {
  //             setOrderLoading(false);
  //         }
  //     }, []);

  //     useEffect(() => {
  //         fetchPendingOrders();
  //     }, [fetchPendingOrders]);

  //     const filteredOrders = useMemo(() => {
  //         if (filterStatus === "all") return orders;
  //         return orders.filter((order) => order.status === filterStatus);
  //     }, [orders, filterStatus]);

  //     return (
  //         <div className="mt-5">
  //             <div className="flex justify-end mb-4">
  //                 <div className="w-[200px]">
  //                     <Select value={filterStatus} onValueChange={setFilterStatus}>
  //                         <SelectTrigger>
  //                             <SelectValue placeholder="Filter by status" />
  //                         </SelectTrigger>
  //                         <SelectContent>
  //                             <SelectItem value="all">All</SelectItem>
  //                             <SelectItem value="pending">Pending</SelectItem>
  //                             <SelectItem value="paid">Paid</SelectItem>
  //                             <SelectItem value="completed">Completed</SelectItem>
  //                             <SelectItem value="cancelled">Cancelled</SelectItem>
  //                             <SelectItem value="timeout">Timeout</SelectItem>
  //                         </SelectContent>
  //                     </Select>
  //                 </div>
  //             </div>
  //             <Table className="w-full table-fixed min-w-[900px]">
  //                 <TableHeader>
  //                     <TableRow>
  //                         <TableHead>Order ID / Asset</TableHead>
  //                         <TableHead>Type</TableHead>
  //                         <TableHead>Quantity</TableHead>
  //                         <TableHead>Price / Total</TableHead>
  //                         <TableHead>Buy/Sell</TableHead>
  //                         <TableHead>Status</TableHead>
  //                         <TableHead>Action</TableHead>
  //                     </TableRow>
  //                 </TableHeader>
  //                 <TableBody>
  //                     {orderLoading ? (
  //                         <TableRow>
  //                             <TableCell colSpan={7} className="py-14 text-center">
  //                                 <div className="flex justify-center">
  //                                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  //                                 </div>
  //                             </TableCell>
  //                         </TableRow>
  //                     ) : filteredOrders.length === 0 ? (
  //                         <TableRow>
  //                             <TableCell colSpan={7} className="py-14 text-center">
  //                                 <div className="flex flex-col items-center justify-center gap-4">
  //                                     <img src={nodata} alt="No data" className="h-40 w-40 opacity-80" />
  //                                     <p className="text-sm font-medium text-foreground">No trades found</p>
  //                                 </div>
  //                             </TableCell>
  //                         </TableRow>
  //                     ) : (
  //                         filteredOrders.map((order) => {
  //                             const isSeller = order.sellerId?._id === currentUser?._id;
  //                             return (
  //                                 <TableRow key={order._id} className="group cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/orderdetail/${order.transactionId || order._id}`)}>
  //                                     <TableCell>
  //                                         <div className="flex flex-col">
  //                                             <span className="font-semibold text-[10px] text-muted-foreground uppercase">{order.orderId}</span>
  //                                             <span className="font-medium">{order.crypto} / {order.fiat}</span>
  //                                         </div>
  //                                     </TableCell>
  //                                     <TableCell>
  //                                         <span className={isSeller ? "text-red-500 font-bold" : "text-green-500 font-bold"}>
  //                                             {isSeller ? "SELL" : "BUY"}
  //                                         </span>
  //                                     </TableCell>
  //                                     <TableCell>
  //                                         <div className="flex flex-col">
  //                                             <span className="font-medium">{order.quantity} {order.crypto}</span>
  //                                         </div>
  //                                     </TableCell>
  //                                     <TableCell>
  //                                         <div className="flex flex-col">
  //                                             <span className="text-xs text-muted-foreground">Price: {order.fiat} {order.price}</span>
  //                                             <span className="font-bold">Total: {order.fiat} {(order.quantity * order.price).toFixed(2)}</span>
  //                                         </div>
  //                                     </TableCell>
  //                                     <TableCell>
  //                                         <div className="flex flex-col">
  //                                             <span className="text-sm font-semibold">
  //                                                 {isSeller ? order.buyerId?.username : order.sellerId?.username}
  //                                             </span>
  //                                             <span className="text-xs text-muted-foreground">
  //                                                 {isSeller ? "Buyer" : "Seller"}
  //                                             </span>
  //                                         </div>
  //                                     </TableCell>
  //                                     <TableCell>
  //                                         <div className="flex flex-col gap-1">
  //                                             <span className={`w-fit px-2 py-0.5 rounded text-[10px] font-bold uppercase
  //                                                 ${order.status === "paid" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" :
  //                                                     order.status === "pending" ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20" :
  //                                                         order.status === "completed" ? "bg-blue-500/10 text-blue-500 border border-blue-500/20" :
  //                                                             "bg-gray-500/10 text-gray-500 border border-gray-500/20"
  //                                                 }`}>
  //                                                 {order.status === "pending" ? "AWAITING PAYMENT" :
  //                                                     order.status === "paid" ? "PAID / PENDING RELEASE" :
  //                                                         order.status?.toUpperCase()}
  //                                             </span>
  //                                         </div>
  //                                     </TableCell>
  //                                     <TableCell>
  //                                         <LiquidButton className="h-8 px-4 text-xs font-bold" onClick={(e) => {
  //                                             e.stopPropagation();
  //                                             navigate(`/orderdetail/${order.transactionId || order._id}`);
  //                                         }}>
  //                                             VIEW
  //                                         </LiquidButton>
  //                                     </TableCell>
  //                                 </TableRow>
  //                             );
  //                         })
  //                     )}
  //                 </TableBody>
  //             </Table>
  //         </div>
  //     );
  // };

  const Pendingads = () => {
    const [orders, setOrders] = useState([]);
    const [orderLoading, setOrderLoading] = useState(false);
    const { profile: currentUser } = useProfile();

    const fetchPendingOrders = useCallback(async () => {
      // Only fetch if Pending Ads tab is active
      if (activeTab !== "pending-ads") return;

      setOrderLoading(true);
      try {
        const response = await getUserOrdersApi();
        if (response.success) {
          const pending = response.result.filter(
            (o) => o.status === "pending" || o.status === "paid",
          );
          setOrders(pending);
        }
      } catch (error) {
        console.error("Fetch pending orders error:", error);
      } finally {
        setOrderLoading(false);
      }
    }, [activeTab]);

    useEffect(() => {
      fetchPendingOrders();
    }, [fetchPendingOrders]);

    return (
      // <div className="p-5 w-full">
      //     <div class="mx-auto flex flex-col gap-10 ">

      //         <div className="flex gap-3">
      //               {/* <ArrowBigLeftDash
      //                 className="h-8 w-8 mb-2 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-gray-100 p-1"
      //                 onClick={() => navigate(-1)}
      //             /> */}
      //             <CircleArrowLeft
      //                 className="h-8 w-8 mb-2 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-gray-100 p-1"
      //                 onClick={() => navigate(-1)}
      //             />
      //             <TypingText text="My Ads" className="text-2xl font-bold " />
      //         </div>

      //         <div className="p-4 flex flex-col gap-4 -mt-10">
      //             <Tabs defaultValue="nrml-ads" className="secoundry-tabs ">
      //                 <TabsList className="flex gap-1 w-fit  rounded-lg !p-0 ">
      //                     <TabsTrigger value="nrml-ads" className="w-full">Normal ADS</TabsTrigger>
      //                     <TabsTrigger value="cash-ads" className="w-full">Cash ADS</TabsTrigger>
      //                     <TabsTrigger value="block-ads" className="w-full">Block ADS</TabsTrigger>
      //                     <TabsTrigger value="fiat-ads" className="w-full">Fiat ADS</TabsTrigger>
      //                     <TabsTrigger value="Premium-ads" className="w-full">Premium ADS</TabsTrigger>
      //                 </TabsList>
      //                 <Card className="border border-[var(--border)] rounded-2xl mt-4 p-7">
      //                     <Zoom delay={200} initialScale={0.3} >
      //                         <TabsContents className="w-full overflow-x-auto">

      //                             <TabsContent value="nrml-ads" className="w-full">
      //                                 <Normalads />
      //                             </TabsContent>

      //                             <TabsContent value="cash-ads" className="w-full">
      //                                 <Cashads />
      //                             </TabsContent>

      //                             <TabsContent value="block-ads" className="w-full">
      //                                 <Blockads />
      //                             </TabsContent>

      //                             <TabsContent value="fiat-ads" className="w-full">
      //                                 <Fiatads />
      //                             </TabsContent>

      //                             <TabsContent value="Premium-ads" className="w-full">
      //                                 <Premiumads />
      //                             </TabsContent>

      //                         </TabsContents>
      //                     </Zoom>
      //                 </Card>
      //             </Tabs>

      //         </div>
      //     </div>
      <div className="mt-5">
        <Table className="w-full table-fixed min-w-[900px]">
          <TableHeader>
            <TableRow>
              <TableHead>Order ID / Asset</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Price / Total</TableHead>
              <TableHead>Buy/Sell</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orderLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-14 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-14 text-center">
                  <div className="flex flex-col items-center justify-center gap-4">
                    <img
                      src={nodata}
                      alt="No data"
                      className="h-40 w-40 opacity-80"
                    />
                    <p className="text-sm font-medium text-foreground">
                      No pending trades found
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => {
                const isSeller = order.sellerId?._id === currentUser?._id;
                return (
                  <TableRow
                    key={order._id}
                    className="group cursor-pointer hover:bg-muted/50"
                    onClick={() =>
                      navigate(
                        `/orderdetail/${order.transactionId || order._id}`,
                      )
                    }
                  >
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-[10px] text-muted-foreground uppercase">
                          {order.orderId}
                        </span>
                        <span className="font-medium">
                          {order.crypto} / {order.fiat}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          isSeller
                            ? "text-red-500 font-bold"
                            : "text-green-500 font-bold"
                        }
                      >
                        {isSeller ? "SELL" : "BUY"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {order.quantity} {order.crypto}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">
                          Price: {order.fiat} {order.price}
                        </span>
                        <span className="font-bold">
                          Total: {order.fiat}{" "}
                          {(order.quantity * order.price).toFixed(2)}
                        </span>
                      </div>
                    </TableCell>
                    {/* <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold">
                          {isSeller
                            ? order.sellerId?.username
                            : order.buyerId?.username}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {isSeller ? "Buyer" : "Seller"}
                        </span>
                      </div>
                    </TableCell> */}
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground w-10">
                            Buyer:
                          </span>
                          <span
                            className="text-sm font-bold text-green-500 truncate max-w-[100px]"
                            title={order.buyerId?.username}
                          >
                            {order.buyerId?.username || "-"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground w-10">
                            Seller:
                          </span>
                          <span
                            className="text-sm font-bold text-red-500 truncate max-w-[100px]"
                            title={order.sellerId?.username}
                          >
                            {order.sellerId?.username || "-"}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span
                          className={`w-fit px-2 py-0.5 rounded text-[10px] font-bold uppercase ${order.status === "paid" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"}`}
                        >
                          {order.status === "pending"
                            ? "AWAITING PAYMENT"
                            : "PAID / PENDING RELEASE"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <LiquidButton
                        className="h-8 px-4 text-xs font-bold"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(
                            `/orderdetail/${order.transactionId || order._id}`,
                          );
                        }}
                      >
                        VIEW
                      </LiquidButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    );
  };

  const AdsHistory = () => {
    const [orders, setOrders] = useState([]);
    const [orderLoading, setOrderLoading] = useState(false);
    const { profile: currentUser } = useProfile();
    const [filterStatus, setFilterStatus] = useState("all");

    const fetchPendingOrders = useCallback(
      async (status) => {
        // Only fetch if Ads History tab is active
        if (activeTab !== "ads-history") return;

        setOrderLoading(true);
        try {
          const params = {
            status: status === "all" ? undefined : status,
          };
          const response = await getUserOrdersApi(params);
          if (response.success) {
            setOrders(response.result);
          }
        } catch (error) {
          console.error("Fetch pending orders error:", error);
        } finally {
          setOrderLoading(false);
        }
      },
      [activeTab],
    );

    useEffect(() => {
      fetchPendingOrders(filterStatus);
    }, [fetchPendingOrders, filterStatus]);

    return (
      <div className="mt-5">
        {/* <div>
          <label>Status</label>
          <div className="flex justify-start mb-4">

            <div className="w-[200px]">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                 
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="timeout">Timeout</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div> */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 items-center gap-2 mt-5">
          <div className="flex h-12 items-center rounded-xl border bg-background px-3">
            <div className="text-foreground">Asset/Type</div>

            <div className="mx-6! h-6 w-px bg-border" />
            {/* <Popover open={assetopen} onOpenChange={setAssetOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0">
                                        <span>{currentAsset.code}</span>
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
                                            {asset.map((c) => (
                                                <CommandItem
                                                    key={c.code}
                                                    value={`${c.code} ${c.name}`}
                                                    onSelect={() => {
                                                        setAssetType(c.code)
                                                        setAssetOpen(false)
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

                                                    {assettype === c.code && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </CommandItem>
                                            ))}
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover> */}
            <VirtualizedPopoverCommand
              data={asset}
              value={assettype}
              placeholder="Search coin..."
              onChange={(item) => {
                setAssetType(item.code);
              }}
              onOpenChange={(v) => setAssetOpen(v)}
              trigger={
                <button className="flex items-center gap-2 text-sm font-medium outline-none">
                  <span>{currentAsset.code}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              }
              renderItem={(c, value) => (
                <div className="flex w-full items-center justify-between px-2 py-2">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{c.code}</span>
                    <span className="text-xs text-muted-foreground">
                      {c.name}
                    </span>
                  </div>

                  {value === c.code && (
                    <Check className="h-4 w-4 text-emerald-500" />
                  )}
                </div>
              )}
            />
          </div>
          <div className="flex h-12 items-center rounded-xl border bg-background px-3">
            <div className="text-foreground text-sm whitespace-nowrap">
              Order Type
            </div>

            <div className="mx-3 h-6 w-px bg-border" />
            <Select
              value={selectAsset}
              onValueChange={setSelectAsset}
              className="border-none"
            >
              <SelectTrigger className="!border-0 ">
                <SelectValue placeholder="" />
              </SelectTrigger>
              <SelectContent>
                {assetOptions.map((selectAsset) => (
                  <SelectItem
                    key={selectAsset.value}
                    value={selectAsset.value}
                  >
                    {selectAsset.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex h-12 items-center rounded-xl border bg-background px-3">
            <div className="text-foreground text-sm whitespace-nowrap">
              Status
            </div>

            <div className="mx-3 h-6 w-px bg-border" />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>

                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="timeout">Timeout</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <MonthRangePicker value={dateRange} onChange={setDateRange} />
          </div>
          <div className="flex justify-center md:justify-end lg:justify-start gap-2">
            <LiquidButton onClick={handleFilter}>Filter</LiquidButton>
            <LiquidButton onClick={handleReset}>Reset</LiquidButton>
          </div>
        </div>
        <div className="mt-5">
        <Table className="w-full table-fixed min-w-[900px]">
          <TableHeader>
            <TableRow>
              <TableHead>Order ID / Asset</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Price / Total</TableHead>
              <TableHead>Buy/Sell</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orderLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-14 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-14 text-center">
                  <div className="flex flex-col items-center justify-center gap-4">
                    <img
                      src={nodata}
                      alt="No data"
                      className="h-40 w-40 opacity-80"
                    />
                    <p className="text-sm font-medium text-foreground">
                      No trades found
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => {
                const isSeller = order.sellerId?._id === currentUser?._id;
                return (
                  <TableRow
                    key={order._id}
                    className="group cursor-pointer hover:bg-muted/50"
                    onClick={() =>
                      navigate(
                        `/orderdetail/${order.transactionId || order._id}`,
                      )
                    }
                  >
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-[10px] text-muted-foreground uppercase">
                          {order.orderId}
                        </span>
                        <span className="font-medium">
                          {order.crypto} / {order.fiat}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          isSeller
                            ? "text-red-500 font-bold"
                            : "text-green-500 font-bold"
                        }
                      >
                        {isSeller ? "SELL" : "BUY"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {order.quantity} {order.crypto}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">
                          Price: {order.fiat} {order.price}
                        </span>
                        <span className="font-bold">
                          Total: {order.fiat}{" "}
                          {(order.quantity * order.price).toFixed(2)}
                        </span>
                      </div>
                    </TableCell>
                    {/* <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold">
                          {isSeller
                            ? order.sellerId?.username
                            : order.buyerId?.username}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {isSeller ? "Buyer" : "Seller"}
                        </span>
                      </div>
                    </TableCell> */}
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground w-10">
                            Buyer:
                          </span>
                          <span
                            className="text-sm font-bold text-green-500 truncate max-w-[100px]"
                            title={order.buyerId?.username}
                          >
                            {order.buyerId?.username || "-"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground w-10">
                            Seller:
                          </span>
                          <span
                            className="text-sm font-bold text-red-500 truncate max-w-[100px]"
                            title={order.sellerId?.username}
                          >
                            {order.sellerId?.username || "-"}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span
                          className={`w-fit px-2 py-0.5 rounded text-[10px] font-bold uppercase 
                                                    ${
                                                      order.status === "paid"
                                                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                                        : order.status ===
                                                            "pending"
                                                          ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"
                                                          : order.status ===
                                                              "completed"
                                                            ? "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                                                            : "bg-gray-500/10 text-gray-500 border border-gray-500/20"
                                                    }`}
                        >
                          {order.status === "pending"
                            ? "AWAITING PAYMENT"
                            : order.status === "paid"
                              ? "PAID / PENDING RELEASE"
                              : order.status?.toUpperCase()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <LiquidButton
                        className="h-8 px-4 text-xs font-bold"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(
                            `/orderdetail/${order.transactionId || order._id}`,
                          );
                        }}
                      >
                        VIEW
                      </LiquidButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <TablePagination
          page={page}
          pageSize={PAGE_SIZE}
          onPageChange={(newPage) => setPage(newPage)}
          total={totalItems}
        />
        </div>
      </div>
    );
  };

  const Normalads = () => {
    return (
      <>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 items-center gap-2 mt-5">
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground">Asset/Type</div>

              <div className="mx-6! h-6 w-px bg-border" />
              {/* <Popover open={assetopen} onOpenChange={setAssetOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0">
                                        <span>{currentAsset.code}</span>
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
                                            {asset.map((c) => (
                                                <CommandItem
                                                    key={c.code}
                                                    value={`${c.code} ${c.name}`}
                                                    onSelect={() => {
                                                        setAssetType(c.code)
                                                        setAssetOpen(false)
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

                                                    {assettype === c.code && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </CommandItem>
                                            ))}
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover> */}
              <VirtualizedPopoverCommand
                data={asset}
                value={assettype}
                placeholder="Search coin..."
                onChange={(item) => {
                  setAssetType(item.code);
                }}
                onOpenChange={(v) => setAssetOpen(v)}
                trigger={
                  <button className="flex items-center gap-2 text-sm font-medium outline-none">
                    <span>{currentAsset.code}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </button>
                }
                renderItem={(c, value) => (
                  <div className="flex w-full items-center justify-between px-2 py-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{c.code}</span>
                      <span className="text-xs text-muted-foreground">
                        {c.name}
                      </span>
                    </div>

                    {value === c.code && (
                      <Check className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                )}
              />
            </div>
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Order Type
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={selectAsset}
                onValueChange={setSelectAsset}
                className="border-none"
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {assetOptions.map((selectAsset) => (
                    <SelectItem
                      key={selectAsset.value}
                      value={selectAsset.value}
                    >
                      {selectAsset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Status
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={statustype}
                onValueChange={setStatusType}
                className="!hover:bg-none "
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {status.map((statustype) => (
                    <SelectItem key={statustype.value} value={statustype.value}>
                      {statustype.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <MonthRangePicker value={dateRange} onChange={setDateRange} />
            </div>
            <div className="flex justify-center md:justify-end lg:justify-start gap-2">
              <LiquidButton onClick={handleFilter}>Filter</LiquidButton>
              <LiquidButton onClick={handleReset}>Reset</LiquidButton>
            </div>
          </div>
          <div className="mt-5">
            <Table className="w-full  table-fixed  min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Ad Number Type Asset/Fiat</TableHead>
                  <TableHead>
                    Total Amount Completed Trade QTY. Order Limit
                  </TableHead>
                  <TableHead>Price Exchange Rate</TableHead>
                  <TableHead> Payment Method</TableHead>
                  <TableHead>Last Updated Create Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-14">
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
                    <TableRow key={ad._id} className="group">
                      {/* Advertiser */}
                      <TableCell>
                        <div className="flex flex-col break-words">
                          <span className="font-semibold text-wrap">
                            {ad.transactionId}
                          </span>
                          <span
                            className={
                              ad.side === "buy"
                                ? "text-green-500"
                                : "text-red-500"
                            }
                          >
                            {ad.side?.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.crypto} / {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col text-sm">
                          <span>
                            {ad.volume} {ad.crypto}
                          </span>
                          <span className="text-xs">
                            {(ad.originalVolume - ad.volume).toFixed(2)}{" "}
                            {ad.crypto} (Completed)
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.fiat} {ad.minPrice} - {ad.fiat} {ad.maxPrice}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col">
                          <span>
                            {ad.fiat} {ad.price}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            1 {ad.crypto} ≈ {ad.price} {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {ad.paymentMethod?.map((method, index) => (
                            <span
                              key={index}
                              className="text-xs bg-muted px-1 rounded uppercase"
                            >
                              {method.type}
                            </span>
                          ))}
                        </div>
                      </TableCell>

                      <TableCell>
                        {new Date(ad.createdAt).toLocaleString()}
                      </TableCell>

                      <TableCell>
                        <span
                          className={` rounded text-xs font-medium ${ad.status === "active" ? "text-green-600" : ad.status === "cancelled" ? "text-red-600" : "text-yellow-600"} `}
                        >
                          {ad.status?.toUpperCase()}
                        </span>
                      </TableCell>

                      <TableCell>
                        {ad.status === "active" ? (
                          <span
                            // onClick={() => handleCancel(ad._id)}
                            onClick={() => setOpenCancelDialog(true)}
                            className="px-2 py-1 rounded text-xs font-medium cursor-pointer bg-red-100 text-red-600 hover:bg-red-200"
                          >
                            CANCEL
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium 
                                                        ${ad.status === "active" ? " text-green-600" : "text-red-600"} `}
                          >
                            {ad.status?.toUpperCase()}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <TablePagination
              page={page}
              pageSize={PAGE_SIZE}
              total={totalItems}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        </div>
      </>
    );
  };

  const Cashads = () => {
    return (
      <>
        <div>
          <div className="flex items-center gap-2 mt-5">
            <div
              className="flex h-12 items-center rounded-xl border bg-background px-3"
              // onMouseEnter={() => setAssetOpen(true)}
              // onMouseLeave={() => setAssetOpen(false)}
            >
              <div className="text-foreground">Asset/Type</div>

              <div className="mx-3 h-6 w-px bg-border" />
              {/* <Popover open={assetopen} onOpenChange={setAssetOpen}>
                                <PopoverTrigger asChild>
                                    <button className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0">
                                        <span>{currentAsset.code}</span>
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
                                            {asset.map((c) => (
                                                <CommandItem
                                                    key={c.code}
                                                    value={`${c.code} ${c.name}`}
                                                    onSelect={() => {
                                                        setAssetType(c.code)
                                                        setAssetOpen(false)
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

                                                    {assettype === c.code && (
                                                        <Check className="h-4 w-4 text-emerald-500" />
                                                    )}
                                                </CommandItem>
                                            ))}
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover> */}
              <VirtualizedPopoverCommand
                data={asset}
                value={assettype}
                placeholder="Search coin..."
                onChange={(item) => {
                  setAssetType(item.code);
                }}
                onOpenChange={(v) => setAssetOpen(v)}
                trigger={
                  <button className="flex items-center gap-2 text-sm font-medium outline-none">
                    <span>{currentAsset.code}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </button>
                }
                renderItem={(c, value) => (
                  <div className="flex w-full items-center justify-between px-2 py-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{c.code}</span>
                      <span className="text-xs text-muted-foreground">
                        {c.name}
                      </span>
                    </div>

                    {value === c.code && (
                      <Check className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                )}
              />
            </div>
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Order Type
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={selectAsset}
                onValueChange={setSelectAsset}
                className="border-none"
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {assetOptions.map((selectAsset) => (
                    <SelectItem
                      key={selectAsset.value}
                      value={selectAsset.value}
                    >
                      {selectAsset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Status
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={statustype}
                onValueChange={setStatusType}
                className="!hover:bg-none "
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {status.map((statustype) => (
                    <SelectItem key={statustype.value} value={statustype.value}>
                      {statustype.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <MonthRangePicker value={dateRange} onChange={setDateRange} />
            </div>
            <LiquidButton onClick={handleFilter}>Filter</LiquidButton>
            <LiquidButton onClick={handleReset}>Reset</LiquidButton>
          </div>
          <div className="mt-5">
            <Table className="w-full  table-fixed  min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Ad Number Type Asset/Fiat</TableHead>
                  <TableHead>
                    Total Amount Completed Trade QTY. Order Limit
                  </TableHead>
                  <TableHead>Price Exchange Rate</TableHead>
                  <TableHead> Payment Method</TableHead>
                  <TableHead>Last Updated Create Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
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
                    <TableRow key={ad._id} className="group">
                      {/* Advertiser */}
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold">
                            {ad.transactionId}
                          </span>
                          <span
                            className={
                              ad.side === "buy"
                                ? "text-green-500"
                                : "text-red-500"
                            }
                          >
                            {ad.side?.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.crypto} / {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col text-sm">
                          <span>
                            {ad.volume} {ad.crypto}
                          </span>
                          <span className="text-xs">
                            {(ad.originalVolume - ad.volume).toFixed(2)}{" "}
                            {ad.crypto} (Completed)
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.fiat} {ad.minPrice} - {ad.fiat} {ad.maxPrice}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col">
                          <span>
                            {ad.fiat} {ad.price}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            1 {ad.crypto} ≈ {ad.price} {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {ad.paymentMethod?.map((method, index) => (
                            <span
                              key={index}
                              className="text-xs bg-muted px-1 rounded uppercase"
                            >
                              {method.type}
                            </span>
                          ))}
                        </div>
                      </TableCell>

                      <TableCell>
                        {new Date(ad.createdAt).toLocaleString()}
                      </TableCell>

                      <TableCell>
                        <span
                          className={` rounded text-xs font-medium ${ad.status === "active" ? "text-green-600" : ad.status === "cancelled" ? "text-red-600" : "text-yellow-600"} `}
                        >
                          {ad.status?.toUpperCase()}
                        </span>
                      </TableCell>

                      <TableCell>
                        {ad.status === "active" ? (
                          <span
                            onClick={() => handleCancel(ad._id)}
                            className="px-2 py-1 rounded text-xs font-medium cursor-pointer bg-red-100 text-red-600 hover:bg-red-200"
                          >
                            CANCEL
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium 
                                                        ${ad.status === "active" ? " text-green-600" : "text-red-600"} `}
                          >
                            {ad.status?.toUpperCase()}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <TablePagination
              page={page}
              pageSize={PAGE_SIZE}
              total={totalItems}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        </div>
      </>
    );
  };

  const Blockads = () => {
    return (
      <>
        <div>
          <div className="flex items-center gap-2 mt-5">
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground">Asset/Type</div>

              <div className="mx-3 h-6 w-px bg-border" />
              <VirtualizedPopoverCommand
                data={asset}
                value={assettype}
                placeholder="Search coin..."
                onChange={(item) => {
                  setAssetType(item.code);
                }}
                onOpenChange={(v) => setAssetOpen(v)}
                trigger={
                  <button className="flex items-center gap-2 text-sm font-medium outline-none">
                    <span>{currentAsset.code}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </button>
                }
                renderItem={(c, value) => (
                  <div className="flex w-full items-center justify-between px-2 py-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{c.code}</span>
                      <span className="text-xs text-muted-foreground">
                        {c.name}
                      </span>
                    </div>

                    {value === c.code && (
                      <Check className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                )}
              />
            </div>
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Order Type
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={selectAsset}
                onValueChange={setSelectAsset}
                className="border-none"
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {assetOptions.map((selectAsset) => (
                    <SelectItem
                      key={selectAsset.value}
                      value={selectAsset.value}
                    >
                      {selectAsset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Status
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={statustype}
                onValueChange={setStatusType}
                className="!hover:bg-none "
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {status.map((statustype) => (
                    <SelectItem key={statustype.value} value={statustype.value}>
                      {statustype.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <MonthRangePicker value={dateRange} onChange={setDateRange} />
            </div>
            <LiquidButton onClick={handleFilter}>Filter</LiquidButton>
            <LiquidButton onClick={handleReset}>Reset</LiquidButton>
          </div>
          <div className="mt-5">
            <Table className="w-full  table-fixed  min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Ad Number Type Asset/Fiat</TableHead>
                  <TableHead>
                    Total Amount Completed Trade QTY. Order Limit
                  </TableHead>
                  <TableHead>Price Exchange Rate</TableHead>
                  <TableHead> Payment Method</TableHead>
                  <TableHead>Last Updated Create Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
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
                    <TableRow key={ad._id} className="group">
                      {/* Advertiser */}
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold">
                            {ad.transactionId}
                          </span>
                          <span
                            className={
                              ad.side === "buy"
                                ? "text-green-500"
                                : "text-red-500"
                            }
                          >
                            {ad.side?.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.crypto} / {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col text-sm">
                          <span>
                            {ad.volume} {ad.crypto}
                          </span>
                          <span className="text-xs">
                            {(ad.originalVolume - ad.volume).toFixed(2)}{" "}
                            {ad.crypto} (Completed)
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.fiat} {ad.minPrice} - {ad.fiat} {ad.maxPrice}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col">
                          <span>
                            {ad.fiat} {ad.price}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            1 {ad.crypto} ≈ {ad.price} {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {ad.paymentMethod?.map((method, index) => (
                            <span
                              key={index}
                              className="text-xs bg-muted px-1 rounded uppercase"
                            >
                              {method.type}
                            </span>
                          ))}
                        </div>
                      </TableCell>

                      <TableCell>
                        {new Date(ad.createdAt).toLocaleString()}
                      </TableCell>

                      <TableCell>
                        <span
                          className={` rounded text-xs font-medium ${ad.status === "active" ? "text-green-600" : ad.status === "cancelled" ? "text-red-600" : "text-yellow-600"} `}
                        >
                          {ad.status?.toUpperCase()}
                        </span>
                      </TableCell>

                      <TableCell>
                        {ad.status === "active" ? (
                          <span
                            onClick={() => handleCancel(ad._id)}
                            className="px-2 py-1 rounded text-xs font-medium cursor-pointer bg-red-100 text-red-600 hover:bg-red-200"
                          >
                            CANCEL
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium 
                                                        ${ad.status === "active" ? " text-green-600" : "text-red-600"} `}
                          >
                            {ad.status?.toUpperCase()}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <TablePagination
              page={page}
              pageSize={PAGE_SIZE}
              total={totalItems}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        </div>
      </>
    );
  };

  const Fiatads = () => {
    return (
      <>
        <div>
          <div className="flex items-center gap-2 mt-5">
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground">Asset/Type</div>

              <div className="mx-3 h-6 w-px bg-border" />
              <VirtualizedPopoverCommand
                data={asset}
                value={assettype}
                placeholder="Search coin..."
                onChange={(item) => {
                  setAssetType(item.code);
                }}
                onOpenChange={(v) => setAssetOpen(v)}
                trigger={
                  <button className="flex items-center gap-2 text-sm font-medium outline-none">
                    <span>{currentAsset.code}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </button>
                }
                renderItem={(c, value) => (
                  <div className="flex w-full items-center justify-between px-2 py-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{c.code}</span>
                      <span className="text-xs text-muted-foreground">
                        {c.name}
                      </span>
                    </div>

                    {value === c.code && (
                      <Check className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                )}
              />
            </div>
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Order Type
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={selectAsset}
                onValueChange={setSelectAsset}
                className="border-none"
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {assetOptions.map((selectAsset) => (
                    <SelectItem
                      key={selectAsset.value}
                      value={selectAsset.value}
                    >
                      {selectAsset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Status
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={statustype}
                onValueChange={setStatusType}
                className="!hover:bg-none "
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {status.map((statustype) => (
                    <SelectItem key={statustype.value} value={statustype.value}>
                      {statustype.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <MonthRangePicker />
            </div>
            <LiquidButton onClick={handleFilter}>Filter</LiquidButton>
            <LiquidButton onClick={handleReset}>Reset</LiquidButton>
          </div>
          <div className="mt-5">
            <Table className="w-full  table-fixed  min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Ad Number Type Asset/Fiat</TableHead>
                  <TableHead>
                    Total Amount Completed Trade QTY. Order Limit
                  </TableHead>
                  <TableHead>Price Exchange Rate</TableHead>
                  <TableHead> Payment Method</TableHead>
                  <TableHead>Last Updated Create Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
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
                    <TableRow key={ad._id} className="group">
                      {/* Advertiser */}
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold">
                            {ad.transactionId}
                          </span>
                          <span
                            className={
                              ad.side === "buy"
                                ? "text-green-500"
                                : "text-red-500"
                            }
                          >
                            {ad.side?.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.crypto} / {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col text-sm">
                          <span>
                            {ad.volume} {ad.crypto}
                          </span>
                          <span className="text-xs">
                            {(ad.originalVolume - ad.volume).toFixed(2)}{" "}
                            {ad.crypto} (Completed)
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.fiat} {ad.minPrice} - {ad.fiat} {ad.maxPrice}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col">
                          <span>
                            {ad.fiat} {ad.price}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            1 {ad.crypto} ≈ {ad.price} {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {ad.paymentMethod?.map((method, index) => (
                            <span
                              key={index}
                              className="text-xs bg-muted px-1 rounded uppercase"
                            >
                              {method.type}
                            </span>
                          ))}
                        </div>
                      </TableCell>

                      <TableCell>
                        {new Date(ad.createdAt).toLocaleString()}
                      </TableCell>

                      <TableCell>
                        <span
                          className={` rounded text-xs font-medium ${ad.status === "active" ? "text-green-600" : ad.status === "cancelled" ? "text-red-600" : "text-yellow-600"} `}
                        >
                          {ad.status?.toUpperCase()}
                        </span>
                      </TableCell>

                      <TableCell>
                        {ad.status === "active" ? (
                          <span
                            onClick={() => handleCancel(ad._id)}
                            className="px-2 py-1 rounded text-xs font-medium cursor-pointer bg-red-100 text-red-600 hover:bg-red-200"
                          >
                            CANCEL
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium 
                                                        ${ad.status === "active" ? " text-green-600" : "text-red-600"} `}
                          >
                            {ad.status?.toUpperCase()}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <TablePagination
              page={page}
              pageSize={PAGE_SIZE}
              total={totalItems}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        </div>
      </>
    );
  };

  const Premiumads = () => {
    return (
      <>
        <div>
          <div className="flex items-center gap-2 mt-5">
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground">Asset/Type</div>

              <div className="mx-3 h-6 w-px bg-border" />
              <VirtualizedPopoverCommand
                data={asset}
                value={assettype}
                placeholder="Search coin..."
                onChange={(item) => {
                  setAssetType(item.code);
                }}
                onOpenChange={(v) => setAssetOpen(v)}
                trigger={
                  <button className="flex items-center gap-2 text-sm font-medium outline-none">
                    <span>{currentAsset.code}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </button>
                }
                renderItem={(c, value) => (
                  <div className="flex w-full items-center justify-between px-2 py-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{c.code}</span>
                      <span className="text-xs text-muted-foreground">
                        {c.name}
                      </span>
                    </div>

                    {value === c.code && (
                      <Check className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                )}
              />
            </div>
            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Order Type
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={selectAsset}
                onValueChange={setSelectAsset}
                className="border-none"
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {assetOptions.map((selectAsset) => (
                    <SelectItem
                      key={selectAsset.value}
                      value={selectAsset.value}
                    >
                      {selectAsset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex h-12 items-center rounded-xl border bg-background px-3">
              <div className="text-foreground text-sm whitespace-nowrap">
                Status
              </div>

              <div className="mx-3 h-6 w-px bg-border" />
              <Select
                value={statustype}
                onValueChange={setStatusType}
                className="!hover:bg-none "
              >
                <SelectTrigger className="!border-0 ">
                  <SelectValue placeholder="" />
                </SelectTrigger>
                <SelectContent>
                  {status.map((statustype) => (
                    <SelectItem key={statustype.value} value={statustype.value}>
                      {statustype.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <MonthRangePicker />
            </div>
            <LiquidButton onClick={handleFilter}>Filter</LiquidButton>
            <LiquidButton onClick={handleReset}>Reset</LiquidButton>
          </div>
          <div className="mt-5">
            <Table className="w-full  table-fixed  min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Ad Number Type Asset/Fiat</TableHead>
                  <TableHead>
                    Total Amount Completed Trade QTY. Order Limit
                  </TableHead>
                  <TableHead>Price Exchange Rate</TableHead>
                  <TableHead> Payment Method</TableHead>
                  <TableHead>Last Updated Create Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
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
                    <TableRow key={ad._id} className="group">
                      {/* Advertiser */}
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold">
                            {ad.transactionId}
                          </span>
                          <span
                            className={
                              ad.side === "buy"
                                ? "text-green-500"
                                : "text-red-500"
                            }
                          >
                            {ad.side?.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.crypto} / {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col text-sm">
                          <span>
                            {ad.volume} {ad.crypto}
                          </span>
                          <span className="text-xs">
                            {(ad.originalVolume - ad.volume).toFixed(2)}{" "}
                            {ad.crypto} (Completed)
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ad.fiat} {ad.minPrice} - {ad.fiat} {ad.maxPrice}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col">
                          <span>
                            {ad.fiat} {ad.price}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            1 {ad.crypto} ≈ {ad.price} {ad.fiat}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {ad.paymentMethod?.map((method, index) => (
                            <span
                              key={index}
                              className="text-xs bg-muted px-1 rounded uppercase"
                            >
                              {method.type}
                            </span>
                          ))}
                        </div>
                      </TableCell>

                      <TableCell>
                        {new Date(ad.createdAt).toLocaleString()}
                      </TableCell>

                      <TableCell>
                        <span
                          className={` rounded text-xs font-medium ${ad.status === "active" ? "text-green-600" : ad.status === "cancelled" ? "text-red-600" : "text-yellow-600"} `}
                        >
                          {ad.status?.toUpperCase()}
                        </span>
                      </TableCell>

                      <TableCell>
                        {ad.status === "active" ? (
                          <span
                            onClick={() => handleCancel(ad._id)}
                            className="px-2 py-1 rounded text-xs font-medium cursor-pointer bg-red-100 text-red-600 hover:bg-red-200"
                          >
                            CANCEL
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium 
                                                        ${ad.status === "active" ? " text-green-600" : "text-red-600"} `}
                          >
                            {ad.status?.toUpperCase()}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <TablePagination
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              total={totalItems}
            />

          </div>
        </div>
      </>
    );
  };

  return (
    <div className="p-5 w-full">
      <div class=" mx-auto flex flex-col gap-10 p-5 w-full">
        <div className="flex gap-2 ml-3">
          <CircleArrowLeft
            className="h-9 w-9 mb-1 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-white p-1"
            onClick={() => navigate(-1)}
          />
          <TypingText text="My Ads" className="text-2xl font-bold" />
        </div>

        <div className="p-4 flex flex-col gap-4 -mt-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="secoundry-tabs "
          >
            <TabsList className="flex gap-1 w-fit  rounded-lg !p-0 ">
              <TabsTrigger value="nrml-ads" className="w-full">
                My ADS
              </TabsTrigger>
              <TabsTrigger value="pending-ads" className="w-full">
                Pending ADS
              </TabsTrigger>
              <TabsTrigger value="ads-history" className="w-full">
                Ads History
              </TabsTrigger>
              {/* <TabsTrigger value="cash-ads" className="w-full">Cash ADS</TabsTrigger>
                            <TabsTrigger value="block-ads" className="w-full">Block ADS</TabsTrigger>
                            <TabsTrigger value="fiat-ads" className="w-full">Fiat ADS</TabsTrigger>
                            <TabsTrigger value="Premium-ads" className="w-full">Premium ADS</TabsTrigger> */}
            </TabsList>
            <Card className="border border-[var(--border)] rounded-2xl p-4 mt-4 w-[110%] md:w-full">
              <TabsContents className="w-full overflow-x-auto">
                <TabsContent value="nrml-ads" className="w-full">
                  <Normalads />
                </TabsContent>

                <TabsContent value="pending-ads" className="w-full">
                  <Pendingads />
                </TabsContent>

                <TabsContent value="ads-history" className="w-full">
                  <AdsHistory />
                </TabsContent>

                <TabsContent value="cash-ads" className="w-full">
                  <Cashads />
                </TabsContent>

                <TabsContent value="block-ads" className="w-full">
                  <Blockads />
                </TabsContent>

                <TabsContent value="fiat-ads" className="w-full">
                  <Fiatads />
                </TabsContent>

                <TabsContent value="Premium-ads" className="w-full">
                  <Premiumads />
                </TabsContent>
              </TabsContents>
            </Card>
          </Tabs>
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
                    handleCancel();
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
    </div>
  );
}
