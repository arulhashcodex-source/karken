import React, { useState, useEffect } from "react";
import {
  BadgeQuestionMark,
  ChevronDown,
  FileText,
  Users,
  Search,
  Check,
  CircleEllipsis,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogBody,
} from "@/components/animate-ui/components/radix/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuGroup,
} from "@/components/animate-ui/primitives/radix/dropdown-menu";
import {
  Tabs,
  TabsList,
  TabsHighlight,
  TabsHighlightItem,
  TabsTrigger,
  TabsContents,
  TabsContent,
  useTabs,
} from "@/components/animate-ui/primitives/animate/tabs";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/animate-ui/primitives/radix/toggle-group";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback";
import ChartLineLoader from "../../utils/loader";
import { useNavigate } from "react-router-dom";
import { set } from "zod";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command";
import { getAllPostExceptMyPostApi } from "../../serviceApi/p2p/postApi.js";
import { getPaymentMethodsApi } from "../../serviceApi/p2p/paymentMethod.js";
import { createTradeOrderApi } from "../../serviceApi/p2p/p2pOrder.js";
import { toast } from "sonner";
import { useProfile } from "@/context/profileContext";

export default function P2P() {
  const { profile } = useProfile();
  const userId = profile?._id;
  const CURRENCIES = [
    // {
    //   code: "TRY",
    //   img: "https://flagcdn.com/w40/tr.png",
    //   name: "Turkish Lira",
    // },
    {
      code: "INR",
      img: "https://flagcdn.com/w40/in.png",
      name: "Indian Rupee",
    },
    {
      code: "USD",
      img: "https://flagcdn.com/w40/us.png",
      name: "US Dollar",
    },
    {
      code: "AED",
      img: "https://flagcdn.com/w40/ae.png",
      name: "UAE Dirham",
    },
  ];

  //payment selector
  const PAYMENT_METHODS = [
    { id: "ALL", label: "All payment methods", section: "all" },
    // { id: "LIGHTNING_UPI", label: "Lightning UPI", section: "recommended" },
    { id: "UPI", label: "UPI", section: "popular" },
    // { id: "IMPS", label: "IMPS", section: "popular" },
    { id: "BANK", label: "Bank Transfer (India)", section: "popular" },
  ];

  const [selected, setSelected] = useState(["ALL"]);

  const toggleMethod = (id) => {
    if (id === "ALL") {
      setSelected(["ALL"]);
      return;
    }

    let next = selected.includes(id)
      ? selected.filter((x) => x !== id)
      : [...selected.filter((x) => x !== "ALL"), id];

    setSelected(next.length ? next : ["ALL"]);
  };

  const label = selected.includes("ALL")
    ? "All payment methods"
    : selected.join(", ");

  //end

  // const [network, setNetwork] = useState("BTC");
  const [amount, setAmount] = useState("");
  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("All");
  const [sortBy, setSortBy] = useState("Price");
  const [currency, setCurrency] = useState("INR");
  const [isLoading, setIsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState(null);
  const [istermsOpen, setIsTermsOpen] = useState(false);
  const [tradeType, setTradeType] = useState("BUY");
  const [isChecked, setIsChecked] = useState(false);
  const [fiatAmount, setFiatAmount] = useState("");
  const [cryptoAmount, setCryptoAmount] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [myPaymentMethods, setMyPaymentMethods] = useState([]);
  const [networkSearch, setNetworkSearch] = useState("");

  const fiatVal = parseFloat(fiatAmount);
  const effectiveMax = Math.max(
    selectedAd?.max || 0,
    selectedAd?.availableBTC * selectedAd?.price || 0,
  );
  const isAmountTooLow = fiatAmount && fiatVal < (selectedAd?.min || 0);
  const isAmountTooHigh = fiatAmount && fiatVal > effectiveMax;
  const isAmountInvalid = isAmountTooLow || isAmountTooHigh;

  const isOrderButtonDisabled =
    !fiatAmount || !selectedPayment || isAmountInvalid;

  useEffect(() => {
    if (!isDialogOpen && !istermsOpen) {
      setFiatAmount("");
      setCryptoAmount("");
      setSelectedPayment("");
      setIsChecked(false);
    }
  }, [isDialogOpen, istermsOpen]);

  const fetchMyPaymentMethods = async () => {
    try {
      const response = await getPaymentMethodsApi();
      if (response.success) {
        setMyPaymentMethods(response.result);
      }
    } catch (error) {
      console.error("Error fetching my payment methods:", error);
    }
  };

  useEffect(() => {
    fetchMyPaymentMethods();
  }, []);

  const handleFiatChange = (val) => {
    setFiatAmount(val);
    if (selectedAd && val) {
      setCryptoAmount((parseFloat(val) / selectedAd.price).toFixed(8));
    } else {
      setCryptoAmount("");
    }
  };

  const handleCryptoChange = (val) => {
    setCryptoAmount(val);
    if (selectedAd && val) {
      setFiatAmount((parseFloat(val) * selectedAd.price).toFixed(2));
    } else {
      setFiatAmount("");
    }
  };

  const handleOrderCreation = async () => {
    if (!selectedPayment) {
      toast.error("Please select a payment method");
      return;
    }
    if (!cryptoAmount || parseFloat(cryptoAmount) <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    try {
      setLoading(true);
      const data = {
        postId: selectedAd.id,
        quantity: parseFloat(cryptoAmount),
        paymentMethodId: selectedPayment,
      };
      const response = await createTradeOrderApi(data);
      if (response.success) {
        toast.success("Order created successfully. Status: PENDING");
        setIsTermsOpen(false);
        setIsDialogOpen(false);
        navigate(`/orderdetail/${response.result.transactionId}`);
      }
    } catch (error) {
      toast.error(error.message || "Failed to create order");
    } finally {
      setLoading(false);
    }
  };

  const filtered = CURRENCIES.filter((c) =>
    c.code.toLowerCase().includes(search.toLowerCase()),
  );

  const [network, setNetwork] = useState(null);
  const [openNetwork, setOpenNetwork] = useState(false);
  const NETWORKS = [
    { id: "USDT", label: "USDT" },
    { id: "TRY", label: "TRY" },
    { id: "BTC", label: "BTC" },
    { id: "USDC", label: "USDC" },
    { id: "FDUSD", label: "FDUSD" },
    { id: "BNB", label: "BNB" },
    { id: "ETH", label: "ETH" },
    { id: "TRX", label: "TRX" },
    { id: "SHIB", label: "SHIB" },
    { id: "XRP", label: "XRP" },
    { id: "SOL", label: "SOL" },
    { id: "TON", label: "TON" },
    { id: "DOGE", label: "DOGE" },
    { id: "PEPE", label: "PEPE" },
  ];

  useEffect(() => {
    if (openNetwork) {
      setNetworkSearch("");
    }
  }, [openNetwork]);

  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = {
        side: tradeType === "BUY" ? "sell" : "buy",
        // crypto: network?.id || "TRY", // OLD
        fiat: currency,
        page: pagination.page,
        limit: pagination.limit,
      };

      // If a specific network is selected, add it to params.
      // If "All" (network === null), do not add 'crypto' key (or add as undefined/empty if api supports it).
      if (network?.id) {
        params.crypto = network.id;
      }
      // include amount filter if provided
      if (amount) {
        params.amount = amountVal;
      }

      // include selected payment filters (unless ALL)
      if (!selected.includes("ALL")) {
        params.payments = selected.join(",");
      }

      console.log("Fetching P2P posts with params:", params);
      const response = await getAllPostExceptMyPostApi(params);
      if (response.success) {
        setPosts(response.result);
        setPagination(response.pagination);
      }
    } catch (error) {
      console.error("Error fetching P2P posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [tradeType, network, currency, pagination.page]);

  const P2P_ADS = posts.map((post) => ({
    id: post._id,
    name: post.userId?.username || post.userId?.name || "Unknown",
    avatar: "",
    orders: 0,
    completion: 100,
    price: post.price,
    availableBTC: post.volume,
    min: post.minPrice,
    max: Math.min(post.maxPrice, post.volume * post.price),
    payments: Array.isArray(post.paymentMethod)
      ? post.paymentMethod.map((p) => p.type?.toUpperCase() || "Unknown")
      : post.paymentMethod
        ? [post.paymentMethod.type?.toUpperCase() || "Unknown"]
        : [],
    rawPayments: Array.isArray(post.paymentMethod)
      ? post.paymentMethod
      : post.paymentMethod
        ? [post.paymentMethod]
        : [],
    timeLimit: post.timeLimit,
    crypto: post.crypto,
    fiat: post.fiat,
    userId: post.userId?._id,
  }));

  const amountVal = parseFloat(amount);

  const filteredAds = P2P_ADS.filter((ad) => {
    // Transaction amount filter: if `amount` is provided, only show ads
    // that accept that fiat amount within their min/max limits.
    if (amount) {
      if (isNaN(amountVal)) return false;
      const minLimit = Number(ad.min) || 0;
      const maxLimit = Number(ad.max) || Infinity;
      if (amountVal < minLimit || amountVal > maxLimit) return false;
    }

    // Payment method filter: if user selected anything other than ALL,
    // show ads that support at least one of the selected methods.
    if (!selected.includes("ALL")) {
      const normalize = (str = "") =>
        String(str)
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "");

      const selectedNorm = selected.map((s) => normalize(s));

      // Gather ad payment identifiers from both string list and rawPayments
      const adPayments = (ad.payments || []).map((p) => normalize(p));
      const adRawTypes = (ad.rawPayments || []).map((p) =>
        normalize(p.type || p),
      );

      const adAll = [...adPayments, ...adRawTypes];

      const matches = selectedNorm.some((sel) => adAll.includes(sel));
      if (!matches) return false;
    }

    return true;
  });

  const current = CURRENCIES.find((c) => c.code === currency);

  const formatINR = (val) =>
    `₹ ${val.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

  const handleSelect = (value) => {
    switch (value) {
      case "payment-methods":
        navigate("/PaymentMethod");
        break;
      case "post-new-ad":
        navigate("/PostAd");
        break;
      case "my-ads":
        navigate("/myads");
        break;
      case "chat":
        navigate("/p2pchat");
        break;
      default:
        break;
    }
  };

  const selectPaymentList =
    tradeType === "BUY"
      ? selectedAd?.rawPayments
          ?.filter((p) =>
            myPaymentMethods.some(
              (my) => my.type?.toUpperCase() === p.type?.toUpperCase(),
            ),
          )
          ?.map((p) => ({
            value: p._id,
            label:
              p.type === "upi"
                ? `UPI (${p.upiId})`
                : `Bank (${p.bankName} - ${p.accountNumber?.slice(-4)})`,
          })) || []
      : myPaymentMethods
          .filter((p) =>
            selectedAd?.payments?.some(
              (adPayment) => adPayment.toUpperCase() === p.type?.toUpperCase(),
            ),
          )
          .map((p) => ({
            value: p._id,
            label:
              p.type === "upi"
                ? `UPI (${p.upiId})`
                : `Bank (${p.bankName} - ${p.accountNumber?.slice(-4)})`,
          })) || [];

  const BuyCrypto = () => {
    return (
      <div className="mt-4 space-y-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Advertiser</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Quantity / Limits</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Crypto / Fiat</TableHead>
              <TableHead className="text-right">Trade</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
          
                {filteredAds.map((ad) => (
              <TableRow
                key={ad.id}
                className="border-b border-border hover:bg-muted/40"
              >
                {/* Advertiser */}
                <TableCell>
                  <div className="flex items-center gap-3">
                    <ImageWithFallback
                      src={ad.avatar}
                      fallbackSrc="/images/raina.jpeg"
                      name={ad.name}
                      size={36}
                      className="h-9 w-9"
                    />

                    <span className="font-medium text-primary">{ad.name}</span>
                  </div>
                </TableCell>

                {/* Price */}
                <TableCell>
                  <div className="font-semibold text-base">{ad.price}</div>
                </TableCell>

                {/* Volume | Limits */}
                <TableCell>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>
                      <span className="text-foreground">Volume:</span>{" "}
                      {ad.availableBTC}
                    </div>
                    <div>
                      <span className="text-foreground">Limits:</span> {ad.min}{" "}
                      – {ad.max}
                    </div>
                  </div>
                </TableCell>

                {/* Payment Methods */}
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    {ad.payments.map((p) => (
                      <span
                        key={p}
                        className="rounded-full bg-muted px-3 py-1 text-xs font-medium"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </TableCell>
                {/* Asset  */}
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                  {ad.crypto} - {ad.fiat  }
                  </div>
                </TableCell>

                {/* Action */}
                <TableCell className="text-right">
                  {ad.userId === userId ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="px-6 border-emerald-500 text-emerald-500 hover:bg-emerald-500/10"
                      // onClick={() => navigate("/myads")}
                    >
                      My Post
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="bg-emerald-500 text-muted hover:bg-emerald-600 px-6"
                      onClick={() => {
                        setSelectedAd(ad);
                        setIsDialogOpen(true);
                      }}
                    >
                      Buy
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  const SellCrypto = () => {
    // const [loading, setLoading] = useState(true)

    // useEffect(() => {
    //     const timer = setTimeout(() => {
    //         setLoading(false)
    //     }, 1200)

    //     return () => clearTimeout(timer)
    // }, [])

    return (
      <div className="mt-4 space-y-4">
        {/* {loading ? (
                    <div className="flex h-[300px] items-center justify-center">
                        <ChartLineLoader />
                    </div>
                ) : ( */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Advertiser</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Available / Limits</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Crypto / Fiat</TableHead>
              <TableHead className="text-right">Trade</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredAds.map((ad) => (
              <TableRow
                key={ad.id}
                className="border-b border-border hover:bg-muted/40"
              >
                {/* Advertiser */}
                <TableCell>
                  <div className="flex items-center gap-3">
                    <ImageWithFallback
                      src={ad.avatar}
                      fallbackSrc="/images/raina.jpeg"
                      name={ad.name}
                      size={36}
                      className="h-9 w-9"
                    />

                    <span className="font-medium text-primary">{ad.name}</span>
                  </div>
                </TableCell>

                {/* Price */}
                <TableCell>
                  <div className="font-semibold text-base">{ad.price}</div>
                </TableCell>

                {/* Volume | Limits */}
                <TableCell>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>
                      <span className="text-foreground">Volume:</span>{" "}
                      {ad.availableBTC}
                    </div>
                    <div>
                      <span className="text-foreground">Limits:</span> {ad.min}{" "}
                      – {ad.max}
                    </div>
                  </div>
                </TableCell>

                {/* Payment Methods */}
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    {ad.payments.map((p) => (
                      <span
                        key={p}
                        className="rounded-full bg-muted px-3 py-1 text-xs font-medium"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </TableCell>

                {/* Asset  */}
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                  {ad.crypto} - {ad.fiat  }
                  </div>
                </TableCell>

                {/* Action */}
                <TableCell className="text-right">
                  {ad.userId === userId ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="px-6 border-red-500 text-red-500 hover:bg-red-500/10"
                      // onClick={() => navigate("/myads")}
                    >
                      My Post
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="bg-red-500 hover:bg-red-600 text-white px-6"
                      onClick={() => {
                        setSelectedAd(ad);
                        setIsDialogOpen(true);
                      }}
                    >
                      SELL
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  useEffect(() => {
    if (!loading) {
      setIsLoading(false);
    }
  }, [loading]);

  return (
    <>
      <div className="p-4 w-full">
        {isLoading && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center
                  bg-background/60 backdrop-blur-md
                  pointer-events-none  animate-in fade-in duration-300"
          >
            <ChartLineLoader />
          </div>
        )}
       <div className="grid grid-cols-12">
                    <div className="col-span-12 ">
                        <div className="flex flex-wrap justify-between items-center border-b pb-2">
                            <TypingText text="P2P" className="text-3xl font-bold" />

                            <div className="flex flex-wrap gap-4 justify-center items-center">
                                <div>
                                    <Select>
                                        <SelectTrigger className="w-auto gap-1 border-none bg-transparent shadow-none hover:bg-transparent">
                                            <div className="flex gap-1 items-center select-none">
                                                <BadgeQuestionMark className="w-5 h-4" />
                                                <SelectValue placeholder="P2P Help Center" />
                                            </div>
                                        </SelectTrigger>

                    <SelectContent align="center">
                      <SelectGroup>
                        <SelectItem value="how-to-buy-sell">
                          How to Buy / Sell
                        </SelectItem>

                        <SelectItem value="placing-order">
                          Placing an Order
                        </SelectItem>

                        <SelectItem value="video-tutorial">
                          Video Tutorial
                        </SelectItem>

                        <SelectSeparator />

                        <SelectItem value="faq">P2P Trading FAQ</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div
                  className="flex gap-1 justify-center cursor-pointer hover:text-primary transition-colors"
                  onClick={() => navigate("/order")}
                >
                  <FileText className="w-5 h-5" />
                  <div className="text-sm">Orders</div>
                </div>
                <div className="flex gap-1 justify-center cursor-pointer hover:text-primary transition-colors   ">
                  <Users className="w-5 h-5" />
                  <div className="text-sm">Users Center</div>
                </div>

                <div>
                  <Select onValueChange={handleSelect}>
                    <SelectTrigger>
                      <div className="flex gap-1 items-center cursor-pointer select-none">
                        <CircleEllipsis className="w-5 h-4" />
                        <span className="text-sm">More</span>
                      </div>
                    </SelectTrigger>

                    <SelectContent align="center">
                      <SelectGroup>
                        <SelectItem value="payment-methods">
                          Payment Methods
                        </SelectItem>

                        <SelectItem value="post-new-ad">Post New Ad</SelectItem>

                        <SelectItem value="my-ads">My Ads</SelectItem>

                        <SelectSeparator />

                        <SelectItem value="chat">Chat</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="w-full mt-6">
              <Tabs
                value={tradeType}
                onValueChange={(val) => {
                  setTradeType(val);
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="w-full"
              >
                <div className="flex flex-wrap items-baseline gap-4">
                  <TabsHighlight className="">
                    <TabsList className="flex gap-1  rounded-lg bg-muted/40 p-1">
                      <TabsHighlightItem value="BUY" className="w-full">
                        <TabsTrigger value="BUY" className="w-full">
                          Buy
                        </TabsTrigger>
                      </TabsHighlightItem>

                      <TabsHighlightItem value="SELL" className="w-full">
                        <TabsTrigger value="SELL" className="w-full">
                          Sell
                        </TabsTrigger>
                      </TabsHighlightItem>
                    </TabsList>
                  </TabsHighlight>

                  {/* <div className=" overflow-x-auto">
                                        <ToggleGroup
                                            type="single"
                                            value={network}
                                            onValueChange={(val) => val && setNetwork(val)}
                                            className=" flex items-center gap-2 whitespace-nowrap no-scrollbar mt-3"
                                        >
                                            {NETWORKS.map((net) => (
                                                <ToggleGroupItem
                                                    key={net.id}
                                                    value={net.id}
                                                    className=" px-4 py-1.5 rounded-full  text-sm font-medium transition-all  bg-transparent text-muted-foreground hover:bg-muted/40 data-[state=on]:bg-muted data-[state=on]:text-foreground"
                                                >
                                                    {net.label}
                                                </ToggleGroupItem>
                                            ))}
                                        </ToggleGroup>
                                    </div> */}

                  <Popover open={openNetwork} onOpenChange={setOpenNetwork}>
                    <PopoverTrigger asChild>
                      <button className="flex w-[300px] h-12 items-center justify-between rounded-md border bg-background px-3 text-sm">
                        {network ? (
                          <span className="font-medium">{network.label}</span>
                        ) : (
                          <span className="text-muted-foreground">
                            Select Network
                          </span>
                        )}
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </PopoverTrigger>

                    <PopoverContent
                      align="start"
                      className="w-[300px] p-2 rounded-xl"
                    >
                      <Command>
                        <CommandInput
                          placeholder="Search network..."
                          value={networkSearch}
                          onValueChange={setNetworkSearch}
                        />

                        <CommandEmpty>No network found</CommandEmpty>

                        {/* <CommandList className="max-h-64 overflow-y-auto">
        {NETWORKS
          .filter((n) =>
            n.label.toLowerCase().includes(networkSearch.toLowerCase())
          )
          .map((n) => (
            <CommandItem
              key={n.id}
              value={n.label}
              onSelect={() => {
                setNetwork(n);
                setOpenNetwork(false);
              }}
              className="flex justify-between rounded-lg px-2 py-2"
            >
              <span>{n.label}</span>

              {network?.id === n.id && (
                <Check className="h-4 w-4 text-emerald-500" />
              )}
            </CommandItem>
          ))}
      </CommandList> */}
                        <CommandList className="max-h-64 overflow-y-auto">
                          {/* ✅ All Networks Option */}
                          <CommandItem
                            value="all"
                            onSelect={() => {
                              setNetwork(null); // or { id: "all", label: "All Networks" }
                              setOpenNetwork(false);
                            }}
                            className="flex justify-between rounded-lg px-2 py-2 font-medium"
                          >
                            <span>All Networks</span>

                            {!network && (
                              <Check className="h-4 w-4 text-emerald-500" />
                            )}
                          </CommandItem>

                          {/* Divider (optional) */}
                          <div className="my-1 border-t" />

                          {/* Existing Networks */}
                          {NETWORKS.filter((n) =>
                            n.label
                              .toLowerCase()
                              .includes(networkSearch.toLowerCase()),
                          ).map((n) => (
                            <CommandItem
                              key={n.id}
                              value={n.label}
                              onSelect={() => {
                                setNetwork(n);
                                setOpenNetwork(false);
                              }}
                              className="flex justify-between rounded-lg px-2 py-2"
                            >
                              <span>{n.label}</span>

                              {network?.id === n.id && (
                                <Check className="h-4 w-4 text-emerald-500" />
                              )}
                            </CommandItem>
                          ))}
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="flex justify-between items-center rounded-xl border bg-background px-3 py-2 mt-3">
                  <div className="flex flex-col md:flex-row items-center gap-2 ">
                    <div>
                      <div className="flex h-12 items-center rounded-xl border bg-background px-3">
                        {/* Amount input */}
                        <Input
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="Transaction amount"
                          className="border-none p-2 text-sm shadow-none focus-visible:ring-0"
                        />

                        {/* Divider */}
                        <div className="mx-3 h-6 w-px bg-border" />

                        {/* Currency dropdown */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              className="flex items-center gap-2 text-sm font-medium outline-none focus:outline-none focus-visible:outline-none
               ring-0 focus:ring-0 focus-visible:ring-0"
                            >
                              <ImageWithFallback
                                src={current.img}
                                name={current.code}
                                size={24}
                              />
                              <span>{current.code}</span>
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent className="w-64 rounded-xl p-2">
                            {/* Search */}
                            <div className="relative mb-2">
                              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input
                                placeholder="Search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8"
                              />
                            </div>

                            {/* List */}
                            <div className="max-h-64 overflow-y-auto">
                              {filtered.map((c) => (
                                <div
                                  key={c.code}
                                  onClick={() => setCurrency(c.code)}
                                  className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-2 hover:bg-muted"
                                >
                                  <div className="flex items-center gap-3">
                                    <ImageWithFallback
                                      src={c.img}
                                      name={c.code}
                                      size={28}
                                    />
                                    <div className="flex flex-col">
                                      <span className="text-sm font-medium">
                                        {c.code}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        {c.name}
                                      </span>
                                    </div>
                                  </div>

                                  {currency === c.code && (
                                    <Check className="h-4 w-4 text-emerald-500" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <div className="w-full">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <div className="flex items-center justify-between rounded-xl border bg-background px-4 py-2 cursor-pointer min-w-[220px]">
                            <span className="text-sm truncate">{label}</span>
                            <ChevronDown className="h-4 w-4 opacity-60" />
                          </div>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent className="w-72 p-2 rounded-xl">
                          {/* Search */}
                          <div className="relative mb-2">
                            <input
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search"
                              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                            />
                          </div>

                          {/* All */}
                          <div
                            onClick={() => toggleMethod("ALL")}
                            className="flex items-center gap-2 px-2 py-2 cursor-pointer hover:bg-muted rounded-lg"
                          >
                            <input
                              type="checkbox"
                              checked={selected.includes("ALL")}
                              readOnly
                            />
                            <span className="text-sm font-medium">
                              All payment methods
                            </span>
                          </div>

                          <div className="mt-2 text-xs text-muted-foreground px-2">
                            Recommended: Instant Release
                          </div>

                          {/* Filtered list */}
                          <div className="mt-2 space-y-1 max-h-60 overflow-y-auto">
                            {PAYMENT_METHODS.filter(
                              (m) =>
                                m.id !== "ALL" &&
                                m.label
                                  .toLowerCase()
                                  .includes(search.toLowerCase()),
                            ).map((m) => (
                              <div
                                key={m.id}
                                onClick={() => toggleMethod(m.id)}
                                className="flex items-center gap-2 px-2 py-2 cursor-pointer hover:bg-muted rounded-lg"
                              >
                                <input
                                  type="checkbox"
                                  checked={selected.includes(m.id)}
                                  readOnly
                                />
                                <span className="text-sm">{m.label}</span>
                              </div>
                            ))}
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div>
                    {/* <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            Sort By :
                          </span>
                          <span className="text-sm font-medium">{sortBy}</span>
                        </div>
                      </SelectTrigger>

                      <SelectContent className="w-32">
                        {["Price", "Completion", "Rating"].map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select> */}
                  </div>
                </div>

                <TabsContents className="w-full overflow-x-auto">
                  <TabsContent value="BUY" className="w-full">
                    <BuyCrypto />
                  </TabsContent>

                  <TabsContent value="SELL" className="w-full">
                    <SellCrypto />
                  </TabsContent>
                </TabsContents>
              </Tabs>
            </div>
          </div>
        </div>
        <Dialog
          open={isDialogOpen}
          onOpenChange={(val) => {
            setIsDialogOpen(val);
            if (!val) {
              setFiatAmount("");
              setCryptoAmount("");
              setSelectedPayment("");
            }
          }}
        >
          <DialogContent className=" bg-[#2b2b2b] text-white rounded-xl">
            <DialogHeader>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <ImageWithFallback
                    src={selectedAd?.avatar}
                    fallbackSrc="/images/raina.jpeg"
                    name={selectedAd?.name}
                    size={40}
                    className="h-10 w-10"
                  />
                  <span className="text-lg font-semibold text-primary">
                    {selectedAd?.name}
                  </span>
                </div>

                <div className="flex gap-6 text-sm">
                  {/* <div>
                                        Price:{" "}
                                        <span className="text-green-400 font-semibold">
                                            {selectedAd?.price} ZAR
                                        </span>
                                    </div> */}
                  {/* <div>
                                        Limit:{" "}
                                        <span className="text-green-400 font-semibold">
                                            {selectedAd?.min} – {selectedAd?.max}
                                        </span>
                                    </div> */}
                </div>
              </div>
            </DialogHeader>

            <DialogBody>
              <div className="flex justify-between items-center">
                <div className="mb-2">
                  Price:{" "}
                  <span className="text-green-400 font-semibold">
                    {selectedAd?.price} {selectedAd?.fiat || "INR"}
                  </span>
                </div>
                <div className="mb-2">
                  Limit:{" "}
                  <span className="text-green-400 font-semibold">
                    {selectedAd?.min} – {selectedAd?.max}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6 mt-6">
                {/* Left */}
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    Available
                    <div className="text-lg text-white">
                      {selectedAd?.availableBTC} {selectedAd?.crypto || "TRY"}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedAd?.payments.map((p) => (
                      <span
                        key={p}
                        className="bg-muted px-3 py-1 rounded-full text-xs"
                      >
                        {p}
                      </span>
                    ))}
                  </div>

                  <div className="border border-muted rounded-lg p-4 text-sm">
                    <div className="font-semibold mb-2">
                      Advertiser's Terms{" "}
                      <span className="text-red-500">
                        ({selectedAd?.timeLimit} min)
                      </span>
                    </div>
                    <div className="text-gray-400 whitespace-pre-wrap">
                      {selectedAd?.terms ||
                        "Please complete the payment within the time limit."}
                    </div>
                  </div>
                </div>

                {/* Right */}
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-muted-foreground ">
                      {tradeType === "BUY" ? "I Will Pay" : "I Will Receive"}
                    </label>
                    <div className="relative mt-1">
                      <Input
                        className={cn(
                          "bg-transparent outline-none w-full pr-16",
                          isAmountInvalid
                            ? "border-red-500 focus-visible:ring-red-500"
                            : "",
                        )}
                        placeholder={`${selectedAd?.min} - ${selectedAd?.max}`}
                        value={fiatAmount}
                        onChange={(e) => handleFiatChange(e.target.value)}
                      />
                      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                        <span
                          className="text-primary text-xs font-bold cursor-pointer hover:underline"
                          onClick={() =>
                            handleFiatChange(
                              selectedAd?.availableBTC * selectedAd?.price,
                            )
                          }
                        >
                          MAX
                        </span>
                        <span className="text-gray-400 text-sm">
                          {selectedAd?.fiat || "INR"}
                        </span>
                      </div>
                    </div>
                    {isAmountTooLow && (
                      <p className="text-red-500 text-xs mt-1">
                        Minimum limit is {selectedAd?.min}{" "}
                        {selectedAd?.fiat || "INR"}
                      </p>
                    )}
                    {isAmountTooHigh && (
                      <p className="text-red-500 text-xs mt-1">
                        Maximum limit is {effectiveMax}{" "}
                        {selectedAd?.fiat || "INR"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm text-muted-foreground">
                      {tradeType === "BUY" ? "I Will Receive" : "I Will Sell"}
                    </label>
                    <div className="relative mt-1">
                      <Input
                        className={cn(
                          "bg-transparent outline-none w-full pr-24",
                          isAmountInvalid
                            ? "border-red-500 focus-visible:ring-red-500"
                            : "",
                        )}
                        placeholder="0.00"
                        value={cryptoAmount}
                        onChange={(e) => handleCryptoChange(e.target.value)}
                      />
                      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                        {/* <span className="text-primary text-xs font-bold cursor-pointer hover:underline" onClick={() => handleCryptoChange(selectedAd?.availableBTC)}>MAX</span> */}
                        <span className="text-gray-400 text-sm">
                          {selectedAd?.crypto || "TRY"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-muted-foreground mb-2">
                      Select Payment
                    </label>
                    <Select
                      value={selectedPayment}
                      onValueChange={setSelectedPayment}
                    >
                      <SelectTrigger
                        className={cn(
                          "mt-1",
                          !selectedPayment && fiatAmount
                            ? "border-red-500 ring-red-500"
                            : "",
                        )}
                      >
                        <SelectValue placeholder="select payment" />
                      </SelectTrigger>
                      <SelectContent>
                        {selectPaymentList.length > 0 ? (
                          selectPaymentList.map((paymentItem) => (
                            <SelectItem
                              key={paymentItem.value}
                              value={paymentItem.value}
                            >
                              {paymentItem.label}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem
                            value="missing"
                            disabled
                            className="text-red-400 opacity-100 font-semibold focus:text-red-400"
                          >
                            Please add {selectedAd?.payments?.join(" or ")} to
                            proceed
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    {!selectedPayment && fiatAmount && (
                      <p className="text-red-500 text-xs mt-1">
                        Please select a payment method to proceed
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </DialogBody>

            <DialogFooter>
              <div className="flex justify-between w-full gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  CANCEL
                </Button>
                <Button
                  className={cn(
                    "px-8 text-white",
                    tradeType === "BUY"
                      ? "bg-emerald-500 hover:bg-emerald-600"
                      : "bg-red-500 hover:bg-red-600",
                    isOrderButtonDisabled &&
                      selectPaymentList.length > 0 &&
                      "opacity-50 cursor-not-allowed",
                  )}
                  disabled={
                    isOrderButtonDisabled && selectPaymentList.length > 0
                  }
                  onClick={() => {
                    if (selectPaymentList.length === 0) {
                      navigate("/PaymentMethod");
                      return;
                    }
                    setIsTermsOpen(true);
                    setIsDialogOpen(false);
                  }}
                >
                  {selectPaymentList.length > 0
                    ? tradeType
                    : "Add Payment Method"}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={istermsOpen} onOpenChange={setIsTermsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Terms and Conditions</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <div className="text-sm text-muted-foreground mb-2">
                Make sure to scroll through and read the Hashcodex P2P
                Additional Verification Requirements & Guidelines before
                agreeing.
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                If you are a P2P taker:
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                You acknowledge and agree that Hashcodex is not a party singly
                or together with your counterparty to the P2P transaction. You
                also acknowledge and agree that you are sharing your personal
                information for identity verification purposes with your
                counterparty and not with Hashcodex.{" "}
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                Your conduct of a P2P transaction with a counterparty will be
                deemed your agreement to provide required personal information
                for identity verification purposes to that counterparty in
                accordance with the applicable laws and regulations. Such
                information may be used to verify your identity, identify traces
                of money laundering, terrorist financing, fraud, and other
                financial crimes or for other lawful purposes.
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                In addition to providing such information, you agree to allow
                your counterparty to keep a record of that information insetIsTermsOpen
                compliance with the applicable laws and regulations. You also
                authorize the counterparty to conduct necessary investigations
                directly or through a third party to verify your identity or
                protect you and/or the counterparty from financial crimes, such
                as fraud or other financial crimes, and to take necessary
                actions based on the results of such investigations, including
                but not limited to, sharing of your data and/or rejecting to
                conclude a P2P transaction with you.
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                Disclaimer: APZEX does not have any kind of involvement in your
                P2P transaction with your counterparty or in your collecting or
                sharing of information for identity verification purposes
                whatsoever. Thus, APZEX shall not be held responsible with
                regards to how your personal data is used by the counterparty.
              </div>
              <div className="mt-8 flex items-start gap-2 p-2">
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                    className="mt-1 accent-primary rounded-lg transition-all border"
                  />

                  <p className="text-sm hover:text-primary">
                    All the personal information I have entered are correct.
                  </p>
                </label>
              </div>
            </DialogBody>
            <DialogFooter>
              <LiquidButton
                onClick={handleOrderCreation}
                disabled={!isChecked || loading}
              >
                {loading ? "Processing..." : "Confirm"}
              </LiquidButton>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
