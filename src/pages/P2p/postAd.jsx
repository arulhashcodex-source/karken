import React, { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import { Plus, ChevronDown, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogBody,
} from "@/components/animate-ui/components/radix/dialog";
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
  CommandGroup,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback";
import { Card } from "@/components/ui/card";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { ArrowBigLeftDash, CircleArrowLeft } from "lucide-react";
import { createP2PPostApi } from "../../serviceApi/p2p/postApi";
import { getPaymentMethodsApi } from "../../serviceApi/p2p/paymentMethod";
import { toast } from "sonner";

const Row = ({ label, value, bold = false, green = false }) => {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={`
          ${bold ? "font-semibold" : ""}
          ${green ? "text-green-500 font-medium" : ""}
        `}
      >
        {value || "--"}
      </span>
    </div>
  );
};

export default function PostAd() {
  const [selectedMethods, setSelectedMethods] = useState([]);

  const [confirmBuy, setConfirmBuy] = useState(false);

  const [confirmOrderData, setConfirmOrderData] = useState(null);
  const navigate = useNavigate();

  const [availableMethods, setAvailableMethods] = useState([]);
  // const paymentMethods = [
  //         {
  //             id: "bank transfer (India)",
  //             label: "Bank Transfer (India)",
  //             color: "#facc15",
  //         },
  //         {
  //             id: "imps",
  //             label: "IMPS",
  //             color: "#22c55e",
  //         },
  //         {
  //             id: "upi",
  //             label: "UPI",
  //             color: "#a855f7",
  //         },
  //     ]

  useEffect(() => {
    getPaymentMethodsApi().then((res) => {
      if (res?.success) {
        if (res.result?.length === 0) {
          toast.error("Please add a payment method before posting an ad");
          navigate("/paymentMethod");
          return;
        }
        const formatted = (res.result || []).map((item) => ({
          id: item._id,
          label:
            item.type === "upi"
              ? `(UPI) - ${item.upiId}`
              : `(bANK) - ${item.bankName} (${item.accountNumber?.slice(-4) || ""})`,
          color: item.type === "upi" ? "#a855f7" : "#22c55e",
        }));
        setAvailableMethods(formatted);
      }
    });
  }, [navigate]);

  const WantBuy = ({ onConfirm }) => {
    const assets = [
      {
        value: "TRY",
        label: "Turkish Lira",
        icon: "https://flagcdn.com/w40/tr.png",
      },
      {
        value: "USDT",
        label: "USDT",
        icon: "https://cryptologos.cc/logos/tether-usdt-logo.png",
      },
      {
        value: "BTC",
        label: "Bitcoin",
        icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png",
      },
      {
        value: "try",
        label: "Turkish Lira",
        icon: "https://flagcdn.com/w40/tr.png",
      },
      // {
      //     value: "BNB",
      //     label: "BNB",
      //     icon: "https://cryptologos.cc/logos/bnb-bnb-logo.png",
      // },
      {
        value: "ETH",
        label: "Ethereum",
        icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png",
      },
      // {
      //     value: "TRX",
      //     label: "TRON",
      //     icon: "https://cryptologos.cc/logos/tron-trx-logo.png",
      // },
      // {
      //     value: "SHIB",
      //     label: "Shiba Inu",
      //     icon: "https://cryptologos.cc/logos/shiba-inu-shib-logo.png",
      // },
      // {
      //     value: "XRP",
      //     label: "XRP",
      //     icon: "https://cryptologos.cc/logos/xrp-xrp-logo.png",
      // },
    ];
    const [openAsset, setOpenAsset] = useState(false);
    const [coinValue, setCoinValue] = useState(assets[0]?.value);
    const [stepBuy, setStepBuy] = useState(1);

    const selected = assets.find((a) => a.value === coinValue) || assets[0];

    const fiats = [
      // {
      //     value: "AED",
      //     label: "UAE Dirham",
      //     icon: "https://flagcdn.com/w40/ae.png",
      // },
      // {
      //     value: "AUD",
      //     label: "Australian Dollar",
      //     icon: "https://flagcdn.com/w40/au.png",
      // },
      // {
      //     value: "CAD",
      //     label: "Canadian Dollar",
      //     icon: "https://flagcdn.com/w40/ca.png",
      // },
      // {
      //     value: "DZD",
      //     label: "Algerian Dinar",
      //     icon: "https://flagcdn.com/w40/dz.png",
      // },
      {
        value: "INR",
        label: "Indian Rupee",
        icon: "https://flagcdn.com/w40/in.png",
      },
      {
        value: "EUR",
        label: "Euro",
        icon: "https://flagcdn.com/w40/eu.png",
      },
      // {
      //     value: "GBP",
      //     label: "British Pound",
      //     icon: "https://flagcdn.com/w40/gb.png",
      // },
      // {
      //     value: "IDR",
      //     label: "Indonesian Rupiah",
      //     icon: "https://flagcdn.com/w40/id.png",
      // },
      // {
      //     value: "JPY",
      //     label: "Japanese Yen",
      //     icon: "https://flagcdn.com/w40/jp.png",
      // },
      // {
      //     value: "LKR",
      //     label: "Sri Lankan Rupee",
      //     icon: "https://flagcdn.com/w40/lk.png",
      // },
      // {
      //     value: "NPR",
      //     label: "Nepalese Rupee",
      //     icon: "https://flagcdn.com/w40/np.png",
      // },
    ];

    const [openFait, setOpenFait] = useState(false);
    const [faitValue, setFaitValue] = useState(fiats[0]?.value);
    const selectedFait = fiats.find((a) => a.value === faitValue) || fiats[0];

    const minPrice = 0;
    const maxPrice = 1000000;
    const step = 0.01;

    // min price initial-aa show aagum
    const [fixedPrice, setFixedPrice] = useState("");
    const [fixedError, setFixedError] = useState("");
    const [minError, setMinError] = useState("");

    //payment-method
    const [amount, setAmount] = useState("");
    const [amountError, setAmountError] = useState("");
    const [touched, setTouched] = useState(false);

    const [orderlimitmin, setOrderlimitmin] = useState("");

    const [maxError, setMaxError] = useState("");

    const INR_PER_USDT = 91.74;

    const usdtValue =
      orderlimitmin && Number(orderlimitmin) > 0
        ? (Number(orderlimitmin) / INR_PER_USDT).toFixed(2)
        : "0";

    const [orderlimitmax, setOrderlimitmax] = useState("");

    const usdtValuemax =
      orderlimitmax && Number(orderlimitmax) > 0
        ? (Number(orderlimitmax) / INR_PER_USDT).toFixed(2)
        : "0";

    const paymentMethods = availableMethods;
    const [open, setOpen] = useState(false);
    const [selectedMethods, setSelectedMethods] = useState([]);

    const toggleMethod = (id) => {
      setSelectedMethods((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      );
    };
    const selectedItems = paymentMethods.filter((m) =>
      selectedMethods.includes(m.id),
    );

    //time-limit

    const timeline = [
      { value: "15 min" },
      { value: "30 min" },
      { value: "45 min" },
      { value: "1 hr" },
      { value: "2 hr" },
    ];

    const [openTime, setOpenTime] = useState(false);
    const [timeValue, setTimeValue] = useState(timeline[0].value);

    const selectedTime =
      timeline.find((a) => a.value === timeValue) || timeline[0];

    const quantityNum = Number(amount);
    const minNum = Number(orderlimitmin);
    const maxNum = Number(orderlimitmax);

    // Validation function
    const validateStep2 = () => {
      const quantityNum = Number(amount);
      const minNum = Number(orderlimitmin);
      const maxNum = Number(orderlimitmax);

      let isValid = true;

      // Quantity validation
      if (!amount || quantityNum < 1) {
        isValid = false;
      }

      // Min limit validation
      if (!orderlimitmin || minNum < 1) {
        isValid = false;
      } else if (minNum >= quantityNum) {
        isValid = false;
      } else if (maxNum > 0 && minNum >= maxNum) {
        isValid = false;
      }

      // Max limit validation  
      if (!orderlimitmax || maxNum <= 0) {
        isValid = false;
      } else if (maxNum > quantityNum) {
        isValid = false;
      } else if (minNum > 0 && maxNum <= minNum) {
        isValid = false;
      }

      // Payment methods
      if (selectedMethods.length === 0) {
        isValid = false;
      }

      return isValid;
    };

    const [formData, setFormData] = useState({
      tradeType: "",
      asset: "",
      fiat: "",
      price: "",
      quantity: "",
      total: "",
      minLimit: "",
      maxLimit: "",
      paymentMethodIds: [],
      paymentMethods: "",
      timeLimit: ""
    });


    const disableNext = !validateStep2();

    return (
      <div className="mt-5">
        <Card className="border border-[var(--border)] rounded-2xl  p-10">
          {/* <Zoom delay={200} initialScale={0.3}> */}
            {stepBuy === 1 && (
              <>
                <div className="flex gap-10 items-center flex-start flex-wrap">
                  <div>
                    <label className="mb-2 flex">Asset</label>
                    <Popover open={openAsset} onOpenChange={setOpenAsset}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-[200px]   md:w-[260px] h-12 justify-between rounded-xl bg-[image:var(--glass-bg)] border border-border text-white hover:border-[var(--primary)]"
                        >
                          <div className="flex items-center gap-2">
                            <ImageWithFallback
                              src={selected?.icon}
                              name={selected?.value}
                              alt={selected?.label}
                              size={20}
                            />

                            <span className="font-medium">
                              {selected.value}
                            </span>
                          </div>
                          <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent
                        className="w-[200px]   md:w-[260px] p-0 rounded-xl border border-border bg-[#020617]"
                        align="start"
                      >
                        <Command className="bg-transparent">
                          <CommandInput placeholder="Search" className="h-11" />
                          <CommandEmpty>No asset found.</CommandEmpty>

                          <CommandGroup className="max-h-[280px] overflow-auto">
                            {assets.map((asset) => (
                              <CommandItem
                                key={asset.value}
                                value={asset.value}
                                onSelect={(currentValue) => {
                                  setCoinValue(currentValue);
                                  setOpenAsset(false);
                                  console.log("value:", coinValue);
                                }}
                                className="flex items-center gap-3 cursor-pointer"
                              >
                                <Check
                                  className={
                                    coinValue === asset.value
                                      ? "h-4 w-4 opacity-100"
                                      : "h-4 w-4 opacity-0"
                                  }
                                />

                                <ImageWithFallback
                                  src={asset.icon}
                                  name={asset.value}
                                  alt={asset.label}
                                  size={24}
                                />

                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">
                                    {asset.value}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {asset.label}
                                  </span>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <label className="mb-2 flex">With Fiat</label>
                    <Popover open={openFait} onOpenChange={setOpenFait}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-[200px]   md:w-[260px] h-12 justify-between rounded-xl bg-[image:var(--glass-bg)] border border-border text-white hover:border-[var(--primary)]"
                        >
                          <div className="flex items-center gap-2">
                            <ImageWithFallback
                              src={selectedFait?.icon}
                              name={selectedFait?.value}
                              alt={selectedFait?.label}
                              size={20}
                            />

                            <span className="font-medium">
                              {selectedFait.value}
                            </span>
                          </div>
                          <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent
                        className="w-[260px] p-0 rounded-xl border border-border bg-[#020617]"
                        align="start"
                      >
                        <Command className="bg-transparent">
                          <CommandInput placeholder="Search" className="h-11" />
                          <CommandEmpty>No asset found.</CommandEmpty>

                          <CommandGroup className="max-h-[280px] overflow-auto">
                            {fiats.map((asset) => (
                              <CommandItem
                                key={asset.value}
                                value={asset.value}
                                onSelect={(currentValue) => {
                                  setFaitValue(currentValue);
                                  setOpenFait(false);
                                  console.log("value:", faitValue);
                                }}
                                className="flex items-center gap-3 cursor-pointer"
                              >
                                <Check
                                  className={
                                    faitValue === asset.value
                                      ? "h-4 w-4 opacity-100"
                                      : "h-4 w-4 opacity-0"
                                  }
                                />

                                <ImageWithFallback
                                  src={asset.icon}
                                  name={asset.value}
                                  alt={asset.label}
                                  size={24}
                                />

                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">
                                    {asset.value}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {asset.label}
                                  </span>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="w-fit">
                  <div className="mt-5">
                    <label className="mb-2 flex">Fixed</label>

                    <div className="space-y-1">
                      <div
                        className={`flex items-center rounded-xl border bg-transparent p-4 hover:border-[var(--primary)] ${fixedError
                          ? "border-red-500"
                          : "border-input focus-within:ring-1 focus-within:ring-ring"
                          } `}
                      >
                        {/* Minus */}
                        <button
                          type="button"
                          onClick={() => {
                            const current = Number(fixedPrice || minPrice);
                            const next = Number((current - step).toFixed(2));

                            setFixedPrice(next.toFixed(2));

                            if (next < minPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedError("");
                            }
                          }}
                          className="px-4 text-muted-foreground hover:text-foreground"
                        >
                          −
                        </button>

                        {/* Input */}
                        <input
                          type="text"
                          value={fixedPrice}
                          placeholder="0.00"
                          onChange={(e) => {
                            const val = e.target.value;

                            // empty allow
                            if (val === "") {
                              setFixedPrice("");
                              setFixedError("Please enter a fixed price");
                              return;
                            }

                            // allow only numbers + 2 decimals
                            if (!/^\d*\.?\d{0,2}$/.test(val)) return;

                            setFixedPrice(val);

                            const num = Number(val);
                            if (num < minPrice || num > maxPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedError("");
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowUp") {
                              e.preventDefault();
                              const current = Number(fixedPrice || minPrice);
                              const next = Number((current + step).toFixed(2));

                              setFixedPrice(next.toFixed(2));

                              if (next > maxPrice) {
                                setFixedError(
                                  `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                                );
                              } else {
                                setFixedError("");
                              }
                            }

                            if (e.key === "ArrowDown") {
                              e.preventDefault();
                              const current = Number(fixedPrice || minPrice);
                              const next = Number((current - step).toFixed(2));

                              setFixedPrice(next.toFixed(2));

                              if (next < minPrice) {
                                setFixedError(
                                  `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                                );
                              } else {
                                setFixedError("");
                              }
                            }
                          }}
                          onBlur={() => {
                            if (!fixedPrice) {
                              setFixedError("Please enter a fixed price");
                              return;
                            }

                            const num = Number(fixedPrice);
                            if (num < minPrice || num > maxPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedPrice(num.toFixed(2));
                              setFixedError("");
                            }
                          }}
                          className="w-full border-0 bg-transparent text-center text-base outline-none focus:ring-0"
                        />

                        {/* Plus */}
                        <button
                          type="button"
                          onClick={() => {
                            const current = Number(fixedPrice || minPrice);
                            const next = Number((current + step).toFixed(2));

                            setFixedPrice(next.toFixed(2));

                            if (next > maxPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedError("");
                            }
                          }}
                          className="px-4 text-muted-foreground hover:text-foreground"
                        >
                          +
                        </button>
                      </div>

                      {/* Error / Helper text */}
                      {/* {fixedError ? (
                                                <p className="text-xs text-red-500 mt-2">{fixedError}</p>
                                            ) : (
                                                <p className="text-xs text-muted-foreground mt-2">
                                                    Fixed Price should be [{minPrice}, {maxPrice}]
                                                </p>
                                            )}
                                        </div>


                                    </div>
                                </div>
                                <div className="border border-[var(--border)] mt-5 mb-5"></div>
                                <div className="w-full">
                                    <div className="grid grid-cols-12 gap-4 mt-5 w-full">
                                        <div className="col-span-12 sm:col-span-5">
                                            <div className="flex flex-col md:flex-row justify-between">
                                                <div>
                                                    <div>Your Price</div>
                                                    <div className={`text-lg md:text-2xl font-semibold ${fixedPrice !== "" && Number(fixedPrice) < minPrice
                                                        ? "text-red-500"
                                                        : "text-foreground"
                                                        }`}>
                                                        ₹ {fixedPrice}</div>
                                                </div>
                                                <div>
                                            )} */}
                    </div>
                  </div>
                </div>
                <div className="border border-[var(--border)] mt-5 mb-5"></div>
                <div className="w-full">
                  <div className="grid grid-cols-12 gap-4 mt-5 w-full">
                    <div className="col-span-12 sm:col-span-5">
                      <div className="flex justify-between">
                        <div>
                          <div>Your Price</div>
                          <div
                            className={`text-lg md:text-2xl font-semibold ${fixedPrice !== "" && Number(fixedPrice) < minPrice
                              ? "text-red-500"
                              : "text-foreground"
                              }`}
                          >
                            ₹ {fixedPrice}
                          </div>
                        </div>
                        {/* <div>
                                                    <div>Highest Order Price</div>
                                                    <div className="text-lg md:text-2xl font-semibold">
                                                        ₹ {maxPrice}</div>
                                                </div> */}
                      </div>
                    </div>
                    <div className="col-span-12 sm:col-span-7">
                      <div className="flex justify-end">
                        <LiquidButton
                          className="min-w-[200px]"
                          disabled={!fixedPrice || !!fixedError}
                          onClick={() => setStepBuy(2)}
                        >
                          Next
                        </LiquidButton>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
            {stepBuy === 2 && (
              <>
                <div className="">
                  <div>
                    <label className="mb-2 flex">Quantity</label>
                    <div className="space-y-1 w-[98%] md:w-[360px]">
                      {/* Input wrapper */}
                      <div className="relative">
                        <Input
                          type="text"
                          placeholder="Please enter total amount"
                          value={amount}
                          onFocus={() => setTouched(true)}
                          //   onChange={(e) => {
                          //     const val = e.target.value;
                          //     if (val === "" || /^\d*\.?\d{0,8}$/.test(val)) {
                          //       setAmount(val);
                          //       setMinError("");
                          //       setMaxError("");
                          //     }
                          //   }}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val.match(/^\d*\.?\d{0,8}$/)) {
                              setAmount(val);

                              if (!val) {
                                setAmountError("");
                                return;
                              }

                              const quantityNum = Number(val);
                              const minNum = Number(orderlimitmin);
                              const maxNum = Number(orderlimitmax);

                              // Validate quantity
                              if (quantityNum < 1) {
                                setAmountError(`Quantity must be at least 1 ${selected.value}`);
                              } else {
                                setAmountError("");
                              }

                              // Auto validate min/max when quantity changes
                              if (minNum > 0 && minNum >= quantityNum) {
                                setMinError(`Minimum (${minNum}) must be < Quantity (${quantityNum})`);
                              } else if (minNum > 0 && maxNum > 0 && minNum < maxNum && minNum < quantityNum) {
                                setMinError("");
                              }

                              if (maxNum > 0 && maxNum > quantityNum) {
                                setMaxError(`Maximum (${maxNum}) cannot exceed Quantity (${quantityNum})`);
                              } else if (maxNum > 0 && maxNum <= quantityNum && maxNum > minNum) {
                                setMaxError("");
                              }
                            }
                          }}
                          onBlur={() => {
                            if (touched && !amount) {
                              setAmountError("Enter Quantity");
                            }
                          }}
                          className={`h-12 pr-16 rounded-xl bg-[image:var(--glass-bg)] ${amountError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                        />

                        {/* Right suffix */}
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-foreground">
                          {selected.value}
                        </div>
                      </div>

                      {/* Error / helper text */}
                      {amountError && (
                        <p className="text-xs text-red-500">{amountError}</p>
                      )}
                    </div>
                  </div>

                  {/* <div className="flex gap-3 items-center  mt-5"> */}
                  <div className="grid grid-cols-12 gap-3 mt-5 w-full ">
                    <div className="col-span-12 md:col-span-6">
                      <div className="w-full mb-2">
                        <label className="mb-2 flex">Minimum Limit</label>

                        <div className="relative ">
                          <Input
                            value={orderlimitmin}
                            disabled={!amount || !!amountError}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val.match(/^\d*\.?\d{0,8}$/)) {
                                setOrderlimitmin(val);

                                if (!val) {
                                  setMinError("");
                                  return;
                                }

                                const minNum = Number(val);
                                const quantityNum = Number(amount);
                                const maxNum = Number(orderlimitmax);

                                // Real-time validation
                                if (minNum < 1) {
                                  setMinError(`Minimum must be at least 1 ${selected.value}`);
                                } else if (minNum >= quantityNum) {
                                  setMinError(`Minimum (${minNum}) must be less than Quantity (${quantityNum})`);
                                } else if (maxNum > 0 && minNum >= maxNum) {
                                  setMinError(`Minimum (${minNum}) cannot exceed Maximum (${maxNum})`);
                                } else {
                                  setMinError("");
                                }
                              }
                            }}
                          />
                          {minError && (
                            <p className="text-xs text-red-500 mt-2">
                              {minError}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 md:col-span-6">
                      <div className="w-full mb-2">
                        <label className="mb-2 flex">Maximum Limit</label>

                        <div className="relative mb-2">
                          <Input
                            value={orderlimitmax}
                            disabled={!amount || !!amountError}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val.match(/^\d*\.?\d{0,8}$/)) {
                                setOrderlimitmax(val);

                                if (!val) {
                                  setMaxError("");
                                  return;
                                }

                                const maxNum = Number(val);
                                const quantityNum = Number(amount);
                                const minNum = Number(orderlimitmin);

                                // Real-time validation
                                if (maxNum <= 0) {
                                  setMaxError("Maximum must be greater than 0");
                                } else if (maxNum > quantityNum) {
                                  setMaxError(`Maximum (${maxNum}) must be less than Quantity (${quantityNum})`);
                                } else if (minNum > 0 && maxNum <= minNum) {
                                  setMaxError(`Maximum (${maxNum}) must be greater than Minimum (${minNum})`);
                                } else {
                                  setMaxError("");
                                }
                              }
                            }}
                          />
                          {maxError && (
                            <p className="text-xs text-red-500 mt-2">
                              {maxError}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5">
                    <label className="mb-2 flex">Payment Methods</label>
                    <Popover open={open} onOpenChange={setOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full min-h-[48px] justify-between rounded-xl bg-[image:var(--glass-bg)]"
                        >
                          <div className="flex flex-wrap gap-2 items-center">
                            {selectedItems.length === 0 && (
                              <span className="text-muted-foreground">
                                Select payment methods
                              </span>
                            )}

                            {selectedItems.length > 0 &&
                              selectedItems.length <= 3 &&
                              selectedItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm"
                                >
                                  <span
                                    className="h-3 w-1 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                  />

                                  <span>{item.label}</span>

                                  {/* Remove */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleMethod(item.id);
                                    }}
                                    className="text-muted-foreground hover:text-foreground"
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}

                            {/* {selectedItems.length > 2 && (
                                                            <span className="text-sm font-medium">
                                                                {selectedItems.length} selected
                                                            </span>
                                                        )} */}
                          </div>

                          <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent
                        className="w-[360px] p-0 rounded-xl border border-border bg-[#020617]"
                        align="start"
                      >
                        <Command className="bg-transparent">
                          <CommandGroup>
                            {paymentMethods.map((item) => {
                              const checked = selectedMethods.includes(item.id);

                              return (
                                <CommandItem
                                  key={item.id}
                                  onSelect={() => toggleMethod(item.id)}
                                  className="flex items-center justify-between px-3 py-3"
                                >
                                  {/* Left side */}
                                  <div className="flex items-center gap-3">
                                    {/* Color bar */}
                                    <span
                                      className="h-3 w-1 rounded-full"
                                      style={{ backgroundColor: item.color }}
                                    />

                                    <span className="text-sm">
                                      {item.label}
                                    </span>
                                  </div>

                                  {/* Checkbox */}
                                  <div
                                    className={`h-4 w-4 rounded border flex items-center justify-center ${checked
                                      ? "bg-primary border-primary"
                                      : "border-muted-foreground"
                                      } `}
                                  >
                                    {checked && (
                                      <Check className="h-3 w-3 text-white" />
                                    )}
                                  </div>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="mt-5">
                    <label className="mb-2 flex">Payment Time Limit</label>

                    <Select value={timeValue} onValueChange={setTimeValue}>
                      <SelectTrigger className="w-fit ">
                        <SelectValue placeholder="Select time limit" />
                      </SelectTrigger>

                      <SelectContent>
                        {timeline.map((a) => (
                          <SelectItem
                            key={a.value}
                            value={a.value}
                            className="flex items-center gap-2"
                          >
                            {a.value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="border border-[var(--border)] mt-2 mb-3"></div>
                <div className="w-full ">
                  <div className="grid grid-cols-12 gap-4 mt-5 w-full">
                    <div className="col-span-12 sm:col-span-5">
                    <div className="flex justify-between">
                      <div className="flex">
                        <div >Your Price</div>
                        <div
                          className={`text-lg md:text-2xl font-semibold ${fixedPrice !== "" && Number(fixedPrice) < minPrice
                            ? "text-red-500"
                            : "text-foreground"
                            }`}
                        >
                          ₹ {fixedPrice}
                        </div>
                      </div>
                      <div>
                        {/* <div>Highest Order Price</div>
                                                <div className="text-lg md:text-2xl font-semibold">
                                                    ₹ {maxPrice}</div> */}
                      </div>
                    </div>
                    </div>
                  </div>
                  <div className="w-full">
                    <div className="grid grid-cols-12 gap-4 mt-5 w-full">
                      <div className="col-span-8 md:col-span-12">
                        <div className="flex flex-col md:flex-row mt-4 md:mt-0 gap-4 justify-end ">
                          <LiquidButton
                            className="min-w-[200px]"
                            onClick={() => setStepBuy(1)}
                          >
                            PreVious
                          </LiquidButton>
                          <LiquidButton
                            className="min-w-[200px]"
                            disabled={disableNext}
                            onClick={() => {
                              onConfirm({
                                tradeType: "Buy",
                                asset: selected.value,
                                fiat: selectedFait.value,
                                price: fixedPrice,
                                quantity: amount,
                                total:
                                  amount && fixedPrice
                                    ? (
                                      Number(amount) * Number(fixedPrice)
                                    ).toFixed(2)
                                    : "0",
                                minLimit: orderlimitmin,
                                maxLimit: orderlimitmax,
                                paymentMethodIds: selectedMethods,
                                paymentMethods: selectedItems
                                  .map((i) => i.label)
                                  .join(", "),
                                timeLimit: timeValue,
                              });

                            }}

                          // onConfirm={(data) => {
                          //   setFormData(data);
                          //   setStep(2);
                          // }}

                          >
                            Next
                          </LiquidButton>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          {/* </Zoom> */}
        </Card>
      </div>
    );
  };
  const WantSell = ({ onConfirm }) => {
    const assets = [
      {
        value: "TRY",
        label: "TRY",
        icon: "https://cryptologos.cc/logos/tether-usdt-logo.png",
      },
      {
        value: "USDT",
        label: "USDT",
        icon: "https://cryptologos.cc/logos/tether-usdt-logo.png",
      },
      {
        value: "BTC",
        label: "Bitcoin",
        icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png",
      },
      {
        value: "BNB",
        label: "BNB",
        icon: "https://cryptologos.cc/logos/bnb-bnb-logo.png",
      },
      {
        value: "ETH",
        label: "Ethereum",
        icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png",
      },
      {
        value: "TRX",
        label: "TRON",
        icon: "https://cryptologos.cc/logos/tron-trx-logo.png",
      },
      {
        value: "SHIB",
        label: "Shiba Inu",
        icon: "https://cryptologos.cc/logos/shiba-inu-shib-logo.png",
      },
      {
        value: "XRP",
        label: "XRP",
        icon: "https://cryptologos.cc/logos/xrp-xrp-logo.png",
      },
    ];
    const [openAsset, setOpenAsset] = useState(false);
    const [coinValue, setCoinValue] = useState(assets[0]?.value);
    const [stepBuy, setStepBuy] = useState(1);
    const [minError, setMinError] = useState("");
    const [maxError, setMaxError] = useState("");

    const selected = assets.find((a) => a.value === coinValue) || assets[0];

    const fiats = [
      {
        value: "INR",
        label: "Indian Rupee",
        icon: "https://flagcdn.com/w40/in.png",
      },
      {
        value: "USD",
        label: "US Dollar",
        icon: "https://flagcdn.com/w40/us.png",
      },

      {
        value: "AED",
        label: "UAE Dirham",
        icon: "https://flagcdn.com/w40/ae.png",
      },
      {
        value: "AUD",
        label: "Australian Dollar",
        icon: "https://flagcdn.com/w40/au.png",
      },
      {
        value: "CAD",
        label: "Canadian Dollar",
        icon: "https://flagcdn.com/w40/ca.png",
      },
      {
        value: "DZD",
        label: "Algerian Dinar",
        icon: "https://flagcdn.com/w40/dz.png",
      },
      {
        value: "EUR",
        label: "Euro",
        icon: "https://flagcdn.com/w40/eu.png",
      },
      {
        value: "GBP",
        label: "British Pound",
        icon: "https://flagcdn.com/w40/gb.png",
      },
      {
        value: "IDR",
        label: "Indonesian Rupiah",
        icon: "https://flagcdn.com/w40/id.png",
      },
      {
        value: "INR",
        label: "Indian Rupee",
        icon: "https://flagcdn.com/w40/in.png",
      },
      {
        value: "JPY",
        label: "Japanese Yen",
        icon: "https://flagcdn.com/w40/jp.png",
      },
      {
        value: "LKR",
        label: "Sri Lankan Rupee",
        icon: "https://flagcdn.com/w40/lk.png",
      },
      {
        value: "NPR",
        label: "Nepalese Rupee",
        icon: "https://flagcdn.com/w40/np.png",
      },
    ];

    const [openFait, setOpenFait] = useState(false);
    const [faitValue, setFaitValue] = useState(fiats[0]?.value);
    const selectedFait = fiats.find((a) => a.value === faitValue) || fiats[0];

    const minPrice = 0;
    const maxPrice = 1000000;
    const step = 0.01;

    // min price initial-aa show aagum
    const [fixedPrice, setFixedPrice] = useState("");
    const [fixedError, setFixedError] = useState("");

    //payment-method
    const [amount, setAmount] = useState("");
    const [amountError, setAmountError] = useState("");
    const [touched, setTouched] = useState(false);

    const [orderlimitmin, setOrderlimitmin] = useState("");

    const INR_PER_USDT = 91.74;

    const usdtValue =
      orderlimitmin && Number(orderlimitmin) > 0
        ? (Number(orderlimitmin) / INR_PER_USDT).toFixed(2)
        : "0";

    const [orderlimitmax, setOrderlimitmax] = useState("");

    const usdtValuemax =
      orderlimitmax && Number(orderlimitmax) > 0
        ? (Number(orderlimitmax) / INR_PER_USDT).toFixed(2)
        : "0";

    const paymentMethods = availableMethods;
    const [open, setOpen] = useState(false);
    const [selectedMethods, setSelectedMethods] = useState([]);

    const toggleMethod = (id) => {
      setSelectedMethods((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      );
    };
    const selectedItems = paymentMethods.filter((m) =>
      selectedMethods.includes(m.id),
    );

    //time-limit

    const timeline = [
      { value: "15 min" },
      { value: "30 min" },
      { value: "45 min" },
      { value: "1 hr" },
      { value: "2 hr" },
    ];

    const [openTime, setOpenTime] = useState(false);
    const [timeValue, setTimeValue] = useState(timeline[0].value);

    const selectedTime =
      timeline.find((a) => a.value === timeValue) || timeline[0];

    const quantityNum = Number(amount);
    const minNum = Number(orderlimitmin);
    const maxNum = Number(orderlimitmax);

    // Validation function
    const validateStep2 = () => {
      const quantityNum = Number(amount);
      const minNum = Number(orderlimitmin);
      const maxNum = Number(orderlimitmax);

      let isValid = true;

      // Quantity validation
      if (!amount || quantityNum < 1) {
        isValid = false;
      }

      // Min limit validation
      if (!orderlimitmin || minNum < 1) {
        isValid = false;
      } else if (minNum >= quantityNum) {
        isValid = false;
      } else if (maxNum > 0 && minNum >= maxNum) {
        isValid = false;
      }

      // Max limit validation  
      if (!orderlimitmax || maxNum <= 0) {
        isValid = false;
      } else if (maxNum > quantityNum) {
        isValid = false;
      } else if (minNum > 0 && maxNum <= minNum) {
        isValid = false;
      }

      // Payment methods
      if (selectedMethods.length === 0) {
        isValid = false;
      }

      return isValid;
    };

    const disableNext = !validateStep2();

    return (
      <div className="mt-5">
        <Card className="border border-[var(--border)] rounded-2xl  p-10">
          <Zoom delay={200} initialScale={0.3}>
            {stepBuy === 1 && (
              <>
                <div className="flex gap-10 items-center flex-start flex-wrap">
                  <div>
                    <label className="mb-2 flex">Asset</label>
                    <Popover open={openAsset} onOpenChange={setOpenAsset}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-[200px] md:w-[260px] h-12 justify-between rounded-xl bg-[image:var(--glass-bg)] border border-border text-white hover:border-[var(--primary)]"
                        >
                          <div className="flex items-center gap-2">
                            <ImageWithFallback
                              src={selected?.icon}
                              name={selected?.value}
                              alt={selected?.label}
                              size={20}
                            />

                            <span className="font-medium">
                              {selected.value}
                            </span>
                          </div>
                          <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent
                        className="w-[260px] p-0 rounded-xl border border-border bg-[#020617]"
                        align="start"
                      >
                        <Command className="bg-transparent">
                          <CommandInput placeholder="Search" className="h-11" />
                          <CommandEmpty>No asset found.</CommandEmpty>

                          <CommandGroup className="max-h-[280px] overflow-auto">
                            {assets.map((asset) => (
                              <CommandItem
                                key={asset.value}
                                value={asset.value}
                                onSelect={(currentValue) => {
                                  setCoinValue(currentValue);
                                  setOpenAsset(false);
                                  console.log("value:", coinValue);
                                }}
                                className="flex items-center gap-3 cursor-pointer"
                              >
                                <Check
                                  className={
                                    coinValue === asset.value
                                      ? "h-4 w-4 opacity-100"
                                      : "h-4 w-4 opacity-0"
                                  }
                                />

                                <ImageWithFallback
                                  src={asset.icon}
                                  name={asset.value}
                                  alt={asset.label}
                                  size={24}
                                />

                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">
                                    {asset.value}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {asset.label}
                                  </span>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <label className="mb-2 flex">With Fiat</label>
                    <Popover open={openFait} onOpenChange={setOpenFait}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-[200px] md:w-[260px] h-12 justify-between rounded-xl bg-[image:var(--glass-bg)] border border-border text-white hover:border-[var(--primary)]"
                        >
                          <div className="flex items-center gap-2">
                            <ImageWithFallback
                              src={selectedFait?.icon}
                              name={selectedFait?.value}
                              alt={selectedFait?.label}
                              size={20}
                            />

                            <span className="font-medium">
                              {selectedFait.value}
                            </span>
                          </div>
                          <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent
                        className="w-[260px] p-0 rounded-xl border border-border bg-[#020617]"
                        align="start"
                      >
                        <Command className="bg-transparent">
                          <CommandInput placeholder="Search" className="h-11" />
                          <CommandEmpty>No asset found.</CommandEmpty>

                          <CommandGroup className="max-h-[280px] overflow-auto">
                            {fiats.map((asset) => (
                              <CommandItem
                                key={asset.value}
                                value={asset.value}
                                onSelect={(currentValue) => {
                                  setFaitValue(currentValue);
                                  setOpenFait(false);
                                  console.log("value:", faitValue);
                                }}
                                className="flex items-center gap-3 cursor-pointer"
                              >
                                <Check
                                  className={
                                    faitValue === asset.value
                                      ? "h-4 w-4 opacity-100"
                                      : "h-4 w-4 opacity-0"
                                  }
                                />

                                <ImageWithFallback
                                  src={asset.icon}
                                  name={asset.value}
                                  alt={asset.label}
                                  size={24}
                                />

                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">
                                    {asset.value}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {asset.label}
                                  </span>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="w-fit">
                  <div className="mt-5">
                    <label className="mb-2 flex">Fixed</label>

                    <div className="space-y-1">
                      {/* Input wrapper */}
                      <div
                        className={`flex items-center rounded-xl border bg-transparent p-4 hover:border-[var(--primary)] ${fixedError
                          ? "border-red-500"
                          : "border-input focus-within:ring-1 focus-within:ring-ring"
                          } `}
                      >
                        {/* Minus */}
                        <button
                          type="button"
                          onClick={() => {
                            const current = Number(fixedPrice || minPrice);
                            const next = Number((current - step).toFixed(2));

                            setFixedPrice(next.toFixed(2));

                            if (next < minPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedError("");
                            }
                          }}
                          className="px-4 text-muted-foreground hover:text-foreground"
                        >
                          −
                        </button>

                        {/* Input */}
                        <input
                          type="text"
                          value={fixedPrice}
                          placeholder="0.00"
                          onChange={(e) => {
                            const val = e.target.value;

                            // empty allow
                            if (val === "") {
                              setFixedPrice("");
                              setFixedError("Please enter a fixed price");
                              return;
                            }

                            // allow only numbers + 2 decimals
                            if (!/^\d*\.?\d{0,2}$/.test(val)) return;

                            setFixedPrice(val);

                            const num = Number(val);
                            if (num < minPrice || num > maxPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedError("");
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowUp") {
                              e.preventDefault();
                              const current = Number(fixedPrice || minPrice);
                              const next = Number((current + step).toFixed(2));

                              setFixedPrice(next.toFixed(2));

                              if (next > maxPrice) {
                                setFixedError(
                                  `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                                );
                              } else {
                                setFixedError("");
                              }
                            }

                            if (e.key === "ArrowDown") {
                              e.preventDefault();
                              const current = Number(fixedPrice || minPrice);
                              const next = Number((current - step).toFixed(2));

                              setFixedPrice(next.toFixed(2));

                              if (next < minPrice) {
                                setFixedError(
                                  `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                                );
                              } else {
                                setFixedError("");
                              }
                            }
                          }}
                          onBlur={() => {
                            if (!fixedPrice) {
                              setFixedError("Please enter a fixed price");
                              return;
                            }

                            const num = Number(fixedPrice);
                            if (num < minPrice || num > maxPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedPrice(num.toFixed(2));
                              setFixedError("");
                            }
                          }}
                          className="w-full border-0 bg-transparent text-center text-base outline-none focus:ring-0"
                        />

                        {/* Plus */}
                        <button
                          type="button"
                          onClick={() => {
                            const current = Number(fixedPrice || minPrice);
                            const next = Number((current + step).toFixed(2));

                            setFixedPrice(next.toFixed(2));

                            if (next > maxPrice) {
                              setFixedError(
                                `Fixed Price should be [${minPrice}, ${maxPrice}]`,
                              );
                            } else {
                              setFixedError("");
                            }
                          }}
                          className="px-4 text-muted-foreground hover:text-foreground"
                        >
                          +
                        </button>
                      </div>

                      {/* Error / Helper text */}
                      {fixedError ? (
                        <p className="text-xs text-red-500 mt-2">
                          {fixedError}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-2">
                          Fixed Price should be [{minPrice}, {maxPrice}]
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="border border-[var(--border)] mt-5 mb-5"></div>
                <div className="w-full">
                  <div className="grid grid-cols-12 gap-4 mt-5 w-full">
                    <div className="col-span-5">
                      <div className="flex justify-between">
                        <div>
                          <div>Your Price</div>
                          <div
                            className={`text-2xl font-semibold ${fixedPrice !== "" && Number(fixedPrice) < minPrice
                              ? "text-red-500"
                              : "text-foreground"
                              }`}
                          >
                            ₹ {fixedPrice}
                          </div>
                        </div>
                        {/* <div>
                                                    <div>Highest Order Price</div>
                                                    <div className="text-2xl font-semibold">
                                                        ₹ {maxPrice}</div>
                                                </div> */}
                      </div>
                    </div>
                    <div className="col-span-7">
                      <div className="flex justify-end mt-20 md:mt-0">
                        <LiquidButton
                          className="min-w-[200px]"
                          disabled={!fixedPrice || !!fixedError}
                          onClick={() => setStepBuy(2)}
                        >
                          Next
                        </LiquidButton>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
            {stepBuy === 2 && (
              <>
                <div className="">
                  <div>
                    <label className="mb-2 flex">Quantity</label>
                    <div className="space-y-1 w-[98%] md:w-[360px]">
                      {/* Input wrapper */}
                      <div className="relative">
                        <Input
                          type="text"
                          placeholder="Please enter total amount"
                          value={amount}
                          onFocus={() => setTouched(true)}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val.match(/^\d*\.?\d{0,8}$/)) {
                              setAmount(val);

                              if (!val) {
                                setAmountError("");
                                return;
                              }

                              const quantityNum = Number(val);
                              const minNum = Number(orderlimitmin);
                              const maxNum = Number(orderlimitmax);

                              // Validate quantity
                              if (quantityNum < 1) {
                                setAmountError(`Quantity must be at least 1 ${selected.value}`);
                              } else {
                                setAmountError("");
                              }

                              // Auto validate min/max when quantity changes
                              if (minNum > 0 && minNum >= quantityNum) {
                                setMinError(`Minimum (${minNum}) must be < Quantity (${quantityNum})`);
                              } else if (minNum > 0 && maxNum > 0 && minNum < maxNum && minNum < quantityNum) {
                                setMinError("");
                              }

                              if (maxNum > 0 && maxNum > quantityNum) {
                                setMaxError(`Maximum (${maxNum}) cannot exceed Quantity (${quantityNum})`);
                              } else if (maxNum > 0 && maxNum <= quantityNum && maxNum > minNum) {
                                setMaxError("");
                              }
                            }
                          }}
                          onBlur={() => {
                            if (touched && !amount) {
                              setAmountError("Enter Quantity ");
                            }
                          }}
                          className={`h-12 pr-16 rounded-xl bg-[image:var(--glass-bg)] ${amountError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                        />

                        {/* Right suffix */}
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-foreground">
                          USDT
                        </div>
                      </div>

                      {/* Error / helper text */}
                      {amountError && (
                        <p className="text-xs text-red-500">{amountError}</p>
                      )}

                      {/* <p className="text-xs text-muted-foreground">≈ 0 INR</p> */}
                    </div>
                  </div>
                  {/* <div className="mt-5">
                                        <label className="mb-2 flex">Order Limit</label>
                                    </div> */}
                  {/* <div className="flex gap-3 items-baseline">
                                        <div className="space-y-1 w-fit ">

                                            <div className="relative">
                                                <Input
                                                    type="text"
                                                    placeholder="Please enter total amount"
                                                    value={orderlimitmin}
                                                    onChange={(e) => {
                                                        const val = e.target.value
                                                        if (val === "" || /^\d*\.?\d{0,8}$/.test(val)) {
                                                            setOrderlimitmin(val)
                                                        }
                                                    }}
                                                    className="h-12 pr-16 rounded-xl bg-[image:var(--glass-bg)]"
                                                />

                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-foreground">
                                                    INR
                                                </div>
                                            </div>

                                            <p className="text-xs text-muted-foreground">
                                                ≈ {usdtValue} USDT
                                            </p>
                                        </div>

                                        <div className="">~</div>
                                        <div className="space-y-1 w-fit ">

                                            <div className="relative">
                                                <Input
                                                    type="text"
                                                    placeholder="Please enter total amount"
                                                    value={orderlimitmax}
                                                    onChange={(e) => {
                                                        const val = e.target.value
                                                        if (val === "" || /^\d*\.?\d{0,8}$/.test(val)) {
                                                            setOrderlimitmax(val)
                                                        }
                                                    }}
                                                    className="h-12 pr-16 rounded-xl bg-[image:var(--glass-bg)]"
                                                />

                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-foreground">
                                                    INR
                                                </div>
                                            </div>


                                            <p className="text-xs text-muted-foreground">
                                                ≈ {usdtValuemax} USDT
                                            </p>
                                        </div>
                                    </div> */}
                  <div className="grid grid-cols-12 gap-3 mt-5 w-full ">
                    <div className="col-span-12 md:col-span-6">
                      <div className="w-full mb-2">
                        <label className="mb-2 flex">Minimum Limit</label>

                        <div className="relative ">
                          <Input
                            value={orderlimitmin}
                            disabled={!amount || !!amountError}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val.match(/^\d*\.?\d{0,8}$/)) {
                                setOrderlimitmin(val);

                                if (!val) {
                                  setMinError("");
                                  return;
                                }

                                const minNum = Number(val);
                                const quantityNum = Number(amount);
                                const maxNum = Number(orderlimitmax);

                                // Real-time validation
                                if (minNum < 1) {
                                  setMinError(`Minimum must be at least 1 ${selected.value}`);
                                } else if (minNum >= quantityNum) {
                                  setMinError(`Minimum (${minNum}) must be < Quantity (${quantityNum})`);
                                } else if (maxNum > 0 && minNum >= maxNum) {
                                  setMinError(`Minimum (${minNum}) cannot exceed Maximum (${maxNum})`);
                                } else {
                                  setMinError("");
                                }
                              }
                            }}
                          />
                          {minError && (
                            <p className="text-xs text-red-500 mt-2">
                              {minError}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 md:col-span-6">
                      <div className="w-full mb-2">
                        <label className="mb-2 flex">Maximum Limit</label>

                        <div className="relative mb-2">
                          <Input
                            value={orderlimitmax}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val.match(/^\d*\.?\d{0,8}$/)) {
                                setOrderlimitmax(val);

                                if (!val) {
                                  setMaxError("");
                                  return;
                                }

                                const maxNum = Number(val);
                                const quantityNum = Number(amount);
                                const minNum = Number(orderlimitmin);

                                // Real-time validation
                                if (maxNum <= 0) {
                                  setMaxError("Maximum must be greater than 0");
                                } else if (maxNum > quantityNum) {
                                  setMaxError(`Maximum (${maxNum}) cannot exceed Quantity (${quantityNum})`);
                                } else if (minNum > 0 && maxNum <= minNum) {
                                  setMaxError(`Maximum (${maxNum}) must exceed Minimum (${minNum})`);
                                } else {
                                  setMaxError("");
                                }
                              }
                            }}
                          />
                          {maxError && (
                            <p className="text-xs text-red-500 mt-2">
                              {maxError}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5">
                    <label className="mb-2 flex">Payment Methods</label>
                    <Popover open={open} onOpenChange={setOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full min-h-[48px] justify-between rounded-xl bg-[image:var(--glass-bg)]"
                        >
                          <div className="flex flex-wrap gap-2 items-center">
                            {selectedItems.length === 0 && (
                              <span className="text-muted-foreground">
                                Select payment methods
                              </span>
                            )}

                            {selectedItems.length > 0 &&
                              selectedItems.length <= 3 &&
                              selectedItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm"
                                >
                                  <span
                                    className="h-3 w-1 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                  />

                                  <span>{item.label}</span>

                                  {/* Remove */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleMethod(item.id);
                                    }}
                                    className="text-muted-foreground hover:text-foreground"
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}

                            {/* {selectedItems.length > 2 && (
                                                            <span className="text-sm font-medium">
                                                                {selectedItems.length} selected
                                                            </span>
                                                        )} */}
                          </div>

                          <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent
                        className="w-[360px] p-0 rounded-xl border border-border bg-[#020617]"
                        align="start"
                      >
                        <Command className="bg-transparent">
                          <CommandGroup>
                            {paymentMethods.map((item) => {
                              const checked = selectedMethods.includes(item.id);

                              return (
                                <CommandItem
                                  key={item.id}
                                  onSelect={() => toggleMethod(item.id)}
                                  className="flex items-center justify-between px-3 py-3"
                                >
                                  {/* Left side */}
                                  <div className="flex items-center gap-3">
                                    {/* Color bar */}
                                    <span
                                      className="h-3 w-1 rounded-full"
                                      style={{ backgroundColor: item.color }}
                                    />

                                    <span className="text-sm">
                                      {item.label}
                                    </span>
                                  </div>

                                  {/* Checkbox */}
                                  <div
                                    className={`h-4 w-4 rounded border flex items-center justify-center ${checked
                                      ? "bg-primary border-primary"
                                      : "border-muted-foreground"
                                      } `}
                                  >
                                    {checked && (
                                      <Check className="h-3 w-3 text-white" />
                                    )}
                                  </div>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="mt-5">
                    <label className="mb-2 flex">Payment Time Limit</label>

                    <Select value={timeValue} onValueChange={setTimeValue}>
                      <SelectTrigger className="w-fit ">
                        <SelectValue placeholder="Select time limit" />
                      </SelectTrigger>

                      <SelectContent>
                        {timeline.map((a) => (
                          <SelectItem
                            key={a.value}
                            value={a.value}
                            className="flex items-center gap-2"
                          >
                            {a.value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="border border-[var(--border)] mt-2 mb-3"></div>
                <div className="w-full">
                  <div className="grid grid-cols-12 gap-4 mt-5 w-full">
                    <div className="col-span-12">
                      <div className="flex flex-col md:flex-row gap-4 justify-end">
                        <LiquidButton
                          className="min-w-[200px]"
                          onClick={() => setStepBuy(1)}
                        >
                          PreVious
                        </LiquidButton>
                        <LiquidButton
                          className="min-w-[200px]"
                          disabled={disableNext}
                          onClick={() => {
                            onConfirm({
                              tradeType: "Sell",
                              asset: selected.value,
                              fiat: selectedFait.value,
                              price: fixedPrice,
                              quantity: amount,
                              total:
                                amount && fixedPrice
                                  ? (
                                    Number(amount) * Number(fixedPrice)
                                  ).toFixed(2)
                                  : "0",
                              minLimit: orderlimitmin,
                              maxLimit: orderlimitmax,
                              paymentMethodIds: selectedMethods,
                              paymentMethods: selectedItems
                                .map((i) => i.label)
                                .join(", "),
                              timeLimit: timeValue,
                            });
                          }}
                        >
                          Next
                        </LiquidButton>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </Zoom>
        </Card>
      </div>
    );
  };
  const [loading, setLoading] = useState(false);

  const handleCreateP2PPost = async () => {
    try {
      setLoading(true);

      const response = await createP2PPostApi({
        side: confirmOrderData.tradeType.toLowerCase(),
        fiat: confirmOrderData.fiat,
        crypto: confirmOrderData.asset,
        price: Number(confirmOrderData.price),
        volume: Number(confirmOrderData.quantity),
        minPrice: Number(confirmOrderData.minLimit) || 0,
        maxPrice: Number(confirmOrderData.maxLimit) || 0,
        timeLimit: confirmOrderData.timeLimit?.includes("hr")
          ? parseInt(confirmOrderData.timeLimit) * 60
          : parseInt(confirmOrderData.timeLimit),
        paymentMethod: confirmOrderData.paymentMethodIds,
      });

      if (response?.success) {
        toast.success(response.message);
        navigate("/p2p");
      } else {
        toast.error(response?.message || "Failed to create post");
      }
    } catch (error) {
      toast.error(error?.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5 w-full">

      <div class="mx-auto flex flex-col gap-10">
        <div className="flex gap-2">
          <CircleArrowLeft
            className="h-9 w-9 mb-2 cursor-pointer hover:scale-110 rounded-full bg-[#2B3139] flex items-center justify-center text-white p-1"
            onClick={() => navigate(-1)}
          />
          <TypingText
            duration={50}
            text="Post Normal Ad"
            className="text-2xl font-bold mb-1"
          />
        </div>
        <div className="">
          <Tabs defaultValue="Buy" className="secoundry-tabs">
            <TabsList className="flex gap-1 w-fit  rounded-lg !p-0">
              <TabsTrigger value="Buy" className="w-full !text-xl">
                I want to buy
              </TabsTrigger>
              <TabsTrigger value="Sell" className="w-full !text-xl">
                I want to sell
              </TabsTrigger>
            </TabsList>

            <TabsContents className="w-full overflow-x-auto">
              <TabsContent value="Buy" className="w-full">
                <WantBuy
                  onConfirm={(data) => {
                    setConfirmOrderData(data);
                    setConfirmBuy(true);
                  }}
                />
              </TabsContent>

              <TabsContent value="Sell" className="w-full">
                <WantSell
                  onConfirm={(data) => {
                    setConfirmOrderData(data);
                    setConfirmBuy(true);
                  }}
                />
              </TabsContent>
            </TabsContents>
          </Tabs>
        </div>
      </div>

      <Dialog open={confirmBuy} onOpenChange={setConfirmBuy}>
        <DialogContent>
          <DialogHeader>
            {confirmOrderData?.tradeType === "Buy" ? (
              <DialogTitle>Confirm Buy Order</DialogTitle>
            ) : (
              <DialogTitle>Confirm Sell Order</DialogTitle>
            )}
            <DialogDescription>
              Please verify your selected details before confirming
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="space-y-4">
            <div className="rounded-lg border border-white/15 p-4 space-y-2">
              <Row
                label="Trade Type"
                value={confirmOrderData?.tradeType}
                green
              />
              <Row label="Asset" value={confirmOrderData?.asset} />
              <Row label="Fiat" value={confirmOrderData?.fiat} />
              <Row label="Price" value={`₹ ${confirmOrderData?.price}`} />
              <Row label="Quantity" value={confirmOrderData?.quantity} />
              <Row label="Total" value={`₹ ${confirmOrderData?.total}`} bold />
            </div>

            <div className="rounded-lg border border-white/15 p-4 space-y-2">
              <Row
                label="Payment Method"
                value={confirmOrderData?.paymentMethods}
              />
              <Row label="Payment Time" value={confirmOrderData?.timeLimit} />
            </div>
          </DialogBody>

          <DialogFooter className="gap-3">
            <div className="flex justify-between w-full">
              <LiquidButton
                onClick={() => setConfirmBuy(false)}
                className="px-6 py-2 rounded-lg border border-white/20"
              >
                Cancel
              </LiquidButton>
              {/* 
                            <LiquidButton
                                onClick={async () => {
                                    try {
                                        const response = await createP2PPostApi({
                                            side: confirmOrderData.tradeType.toLowerCase(),
                                            fiat: confirmOrderData.fiat,
                                            // crypto: confirmOrderData.asset,
                                            price: Number(confirmOrderData.price),
                                            volume: Number(confirmOrderData.quantity),
                                            minPrice: Number(confirmOrderData.minLimit) || 0,
                                            maxPrice: Number(confirmOrderData.maxLimit) || 0,
                                            timeLimit: parseInt(confirmOrderData.timeLimit),
                                            paymentMethod: confirmOrderData.paymentMethodIds // This should be an array of IDs
                                        });
                                        if (response.success) {
                                            toast.success(response.message);
                                            navigate("/p2p");
                                        }
                                    } catch (error) {
                                        toast.error(error.message || "Failed to create post");
                                    }
                                }}
                                className="px-6 py-2 rounded-lg bg-green-600 text-white"
                            >
                                Confirm {confirmOrderData?.tradeType}
                            </LiquidButton> */}
              <LiquidButton onClick={handleCreateP2PPost} disabled={loading}>
                {loading
                  ? "Creating..."
                  : `Confirm ${confirmOrderData?.tradeType}`}
              </LiquidButton>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
