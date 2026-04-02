import React, { useState, useEffect, useMemo, useRef } from "react";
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
import { CircleQuestionMark, Info, Clock, ChevronDown, Check } from "lucide-react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Copy } from "lucide-react";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/animate-ui/primitives/radix/toggle-group";
import { QRCodeCanvas } from "qrcode.react";
import Loader from "../utils/loader.jsx";
import useGetAssets from "@/hooks/API/use-get-assets.jsx";
import btcLogo from "../img/btc.png";
import ethLogo from "../img/ethh.png";
import usdtLogo from "../img/usdt.png";
import { Popover, PopoverTrigger, PopoverContent, } from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback";
import { useVirtualizer } from "@tanstack/react-virtual";
import VirtualizedPopoverCommand from "@/components/ui/VirtualizedPopoverCommand";


const QRCodeSection = ({ network, address, logo }) => {
  return (
    <div className="flex justify-center items-center gap-3 flex-col">
      <p className="mt-1 text-sm text-foreground font-bold">
        {network} Address
      </p>
      <div
        style={{
          border: "4px solid var(--input)",
          borderRadius: "16px",
          padding: "10px",
          display: "inline-block",
          background: "#0b0f1a",
        }}
      >
        <div className="relative">
          <QRCodeCanvas
            value={address}
            size={200}
            bgColor="#ffffff"
            fgColor="#000000"
            level="H"
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
bg-[var(--ring)] rounded-full p-2 border-4 border-blue-300"
          >
            <img src={logo} alt="logo" className="w-10 h-10 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Deposit() {
  const [coin, setCoin] = useState(null);
  const [network, setNetwork] = useState(null);
  const [networkList, setNetworkList] = useState([]);


  const { data: availableAssets = [], isLoading: isAssetsLoading } =
    useGetAssets();

  const NETWORK_DATA = {
    BTC: {
      BTC: {
        address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
        qr: "/qr/btc.png",
      },
    },

    USDT: {
      ERC20: {
        address: "0x1234abcd...",
        qr: "/qr/usdt-erc20.png",
      },
      TRC20: {
        address: "TRXabc123...",
        qr: "/qr/usdt-trc20.png",
      },
      BEP20: {
        address: "0xBEP20abcd...",
        qr: "/qr/usdt-bep20.png",
      },
    },
  };

  const currentData = NETWORK_DATA[coin?.symbol]?.[network?.networkName];
  const address = currentData?.address || "";
  const qrImage = currentData?.qr;

  useEffect(() => {
    if (!availableAssets.length) return;

    const firstCoin = availableAssets[0];
    setCoin(firstCoin);
    console.log(firstCoin);

    const networks = firstCoin.networkIds?.map((n) => n.networkId) || [];
    setNetworkList(networks);

    setNetwork(networks[0] || null);
  }, [availableAssets]);

  const handleCoinChange = (symbol) => {
    const selectedCoin = availableAssets.find((a) => a.symbol === symbol);
    if (!selectedCoin) return;

    setCoin(selectedCoin);
    console.log(selectedCoin);

    const networks = selectedCoin.networkIds?.map((n) => n.networkId) || [];
    setNetworkList(networks);
    console.log(networks);

    setNetwork(networks[0] || null);
  };

  const handleNetworkChange = (networkName) => {
    const selectedNetwork = networkList.find(
      (n) => n.networkName === networkName,
    );
    if (selectedNetwork) {
      setNetwork(selectedNetwork);
      console.log(selectedNetwork);
    }
  };

  const COIN_LOGOS = {
    BTC: btcLogo,
    ETH: ethLogo,
    USDT: usdtLogo,
  };

  const tips = [
    "If you have deposited, please pay attention to the messages we send.",
    "Coins will be deposited after 1 network confirmation.",
    "Until confirmations are completed, funds will be locked.",
    "You can track deposit status in Deposit Records.",
  ];

  const DepositCrypto = () => {
    const [copied, setCopied] = useState(false);
    const [openCoin, setOpenCoin] = useState(false);
    // const [selectedCoin, setSelectedCoin] = useState(null);
    const coins = availableAssets.map((asset) => ({
      label: asset.assetname,
      value: asset.symbol,
      icon: COIN_LOGOS[asset.symbol] || "./src/img/default-coin.png",
    }));

    const currentAddress = address || "Not Available";

    const handleCopy = async () => {
      if (!currentAddress) return;
      await navigator.clipboard.writeText(currentAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };


    return (
      <>
        {/* <Zoom delay={200} initialScale={0.3} > */}
        <div className="w-full mt-2 mb-10">
          <div className="text-muted-foreground text-sm mb-2">Coin :</div>
          {/* <Select value={coin?.symbol || ""} onValueChange={handleCoinChange}>
            <SelectTrigger className="w-full h-12">
              <SelectValue>
                {(() => {
                  if (!coin) return <span>Select Coin</span>;
                  const icon =
                    COIN_LOGOS[coin.symbol] || "./src/img/default-coin.png";
                  return (
                    <div className="flex items-center gap-2">
                      <img
                        src={icon}
                        alt={coin.assetname}
                        className="w-5 h-5 rounded-full"
                      />
                      <span className=" text-lg">{coin.assetname} </span>
                      <span className="text-sm">{coin.symbol}</span>
                    </div>
                  );
                })()}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {coins.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  <div className="flex items-center gap-2">
                    <img
                      src={c.icon}
                      className="w-5 h-5 rounded-full"
                      alt={c.label}
                    />
                    <span>{c.label} </span>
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
                className="flex w-full h-12 items-center justify-between rounded-md border bg-background px-3 text-sm"
              >
                {coin ? (
                  <div className="flex items-center gap-2">
                    <ImageWithFallback
                      src={COIN_LOGOS[coin.symbol]}
                      fallbackSrc="/images/profile.jpg"
                      size={24}
                    />
                    <span className="text-lg">{coin.assetname}</span>
                    <span className="text-sm text-muted-foreground">
                      {coin.symbol}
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
                    src={COIN_LOGOS[coin.symbol]}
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
          {/* <div className="text-lg mt-3">
            Total Balance : 0.01257891151 {coin?.symbol || ""}
          </div> */}
          <div className="text-muted-foreground text-sm mb-2 mt-3">
            {coin?.symbol || "BTC"} Address :
          </div>
          <div className="relative w-full ">
            <Input
              value={currentAddress}
              readOnly
              className="w-full bg-muted/40 pt-5 pb-5"
            />

            <button
              onClick={handleCopy}
              className="absolute right-1 top-1/2 -translate-y-1/2 
        flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 
        text-xs font-medium text-black hover:bg-green-600 transition"
            >
              {copied ? "Copied" : "Copy"}
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
        {/* </Zoom> */}
      </>
    );
  };

  return (
    <div className="relative p-4 ">
      {isAssetsLoading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center
                                      bg-background/60 backdrop-blur-md
                                      pointer-events-none  animate-in fade-in duration-300"
        >
          <Loader />
        </div>
      )}
      <div className="grid grid-cols-12 gap-4 mt-2 w-full">
        <div className="col-span-12 md:col-span-7 order-1">
          <div className="flex justify-between items-center mt-2">
            <TypingText text="Deposit" className="text-3xl font-bold " />
            <div className="bg-[var(--input)]   rounded-sm p-1 cursor-pointer">
              <CircleQuestionMark className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <Tabs defaultValue="Crypto" className="">
              <div>
                <TabsHighlight>
                  <TabsList className="flex gap-1 w-full rounded-lg bg-muted/40 p-1 !px-0">
                    <TabsHighlightItem value="Crypto">
                      <TabsTrigger value="Crypto" className="">
                        Crypto
                      </TabsTrigger>
                    </TabsHighlightItem>

                    <TabsHighlightItem value="Fait">
                      <TabsTrigger value="Fait">Fait</TabsTrigger>
                    </TabsHighlightItem>
                  </TabsList>
                </TabsHighlight>
              </div>
              <TabsContents className="w-full overflow-x-auto">
                <TabsContent value="Crypto" className="w-full">
                  <DepositCrypto />
                </TabsContent>

                <TabsContent value="Fait" className="w-full">
                  <DepositCrypto />
                </TabsContent>
              </TabsContents>
            </Tabs>
          </div>

          <div className="hidden md:block mt-5">
            <Zoom delay={350}>
              <Card className="p-4 h-full w-full">
                <div className="text-lg"> Tips</div>
                <ul className="mt-4 space-y-3">
                  {tips.map((text, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-sm text-muted-foreground opacity-0 animate-fade-up"
                      style={{ animationDelay: `${index * 0.15}s` }}
                    >
                      <span className="mt-1 h-2 w-2 rounded-full bg-green-500 shrink-0" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </Zoom>
          </div>
        </div>
        <div className="col-span-12 md:col-span-5 order-2">
          <Zoom delay={350}>
            <Card className="p-4 h-full w-full ">
              <div className="flex flex-col gap-2">
                <div className="flex justify-start items-center gap-1.5 mt-2">
                  <div className="text-2xl ">Deposit Network</div>
                  <div className="bg-[var(--input)]   rounded-sm p-1 cursor-pointer">
                    <Info className="w-5 h-5" />
                  </div>
                </div>

                <ToggleGroup
                  type="single"
                  value={network?.networkName || ""}
                  onValueChange={handleNetworkChange}
                  className="flex flex-wrap justify-center gap-2 mt-3"
                >
                  {networkList.map((net) => (
                    <ToggleGroupItem
                      key={net.networkName}
                      value={net.networkName}
                      className="px-4 py-1.5 rounded-full text-sm font-medium bg-muted text-muted-foreground transition-all data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                    >
                      {net.networkName}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>

                <div className="flex justify-center gap-2 items-center mt-3 mb-3">
                  <Clock className="w-4 h-4" />
                  <div className="text-sm text-muted-foreground">
                    Average Arrival Time:{" "}
                    <span className="text-sm text-foreground">3 minutes</span>
                  </div>
                </div>


                <QRCodeSection
                  network={network?.networkName || ""}
                  address={address}
                  logo={COIN_LOGOS[coin?.symbol] || "/images/profile.jpg"}
                />

                <div className="mt-4 flex flex-col items-start justify-start gap-3">
                  <Info className="w-5 h-5" />
                  <div className="text-foreground font-bold text-lg">
                    Send Only {coin?.symbol || "BTC"} to this Address !
                  </div>
                  <div className="text-muted-foreground text-sm">
                    Sending coin or token other than {coin?.symbol || "BTC"} to
                    this Address may reasult in loss of funds in the loss of
                    your deposit
                  </div>
                </div>
              </div>
            </Card>
          </Zoom>
        </div>
        <div className="col-span-12 md:hidden order-3 mt-4">
          <Zoom delay={350}>
            <Card className="p-4 h-full w-full">
              <div className="text-lg"> Tips</div>
              <ul className="mt-4 space-y-3">
                {tips.map((text, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-muted-foreground opacity-0 animate-fade-up"
                    style={{ animationDelay: `${index * 0.15}s` }}
                  >
                    <span className="mt-1 h-2 w-2 rounded-full bg-green-500 shrink-0" />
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
