import React, { useState, useEffect } from "react";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { Card } from "@/components/ui/card";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import Loader from "../utils/loader.jsx";
import {
  Eye,
  EyeOff,
  Search,
  ArrowDown,
  ArrowRightLeft,
  ArrowUp, ChevronDown, ArrowUpDown
} from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipTrigger,
  TooltipPanel,
} from "@/components/animate-ui/components/base/tooltip";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter, DialogBody
} from "@/components/animate-ui/components/radix/dialog";
import useWalletBalances from "@/hooks/API/use-wallet-balances.jsx";
import TransferDialog from "../pages/Transfer.jsx";
import useGetAssets from "@/hooks/API/use-get-assets.jsx";
import { useMemo } from "react";


export default function Spot() {
  const [show, setShow] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [hideLowBalance, setHideLowBalance] = useState(false);
  const [page, setPage] = useState(1);
  const [coin, setCoin] = useState(null);
  const [from, setFrom] = React.useState("SPOT");
  const [toform, setToform] = React.useState("P2P");

  const limit = 10;
  const navigate = useNavigate();

  const { data: balancesData, isLoading: isBalancesLoading } =
    useWalletBalances({
      page,
      limit,
      search: debouncedSearch,
      hideLow: hideLowBalance,
    });

  const { data: allAssets } = useGetAssets();

  const result = balancesData?.data?.result || {};
  const balances = result.balances || [];
  const totalAssets = result.totalAssets || 0;
  const totalPages = result.totalPages || 1;
  const [openTransfer, setOpenTransfer] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Local state reset on filter change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, hideLowBalance]);

  const tableData = balances.map((item, index) => ({
    id: (page - 1) * limit + index + 1,
    symbol: item.asset,
    name: item.name,
    icon: item.icon || `/coins/${item.asset.toLowerCase()}.png`,
    equity: item.total,
    balance: item.free,
    locked: item.locked,
    borrowed: 0,
  }));

  const columns = [
    {
      key: "id",
      label: "S.No",
      sortable: false,
      render: (row) => <span>{row.id}</span>,
    },
    {
      key: "symbol",
      label: "Currency",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={row.icon} />
            <AvatarFallback>{row.symbol.substring(0, 2)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{row.symbol}</div>
            <div className="text-xs text-muted-foreground">{row.name}</div>
          </div>
        </div>
      ),
    },
    {
      key: "equity",
      label: "Total Balance",
      sortable: true,
      render: (row) => <span>{parseFloat(row.equity).toFixed(8)}</span>,
    },
    {
      key: "balance",
      label: "Available Balance",
      sortable: true,
      render: (row) => <span>{parseFloat(row.balance).toFixed(8)}</span>,
    },
    {
      key: "locked",
      label: "Locked Amount",
      sortable: true,
      render: (row) => <span>{parseFloat(row.locked).toFixed(8)}</span>,
    },
    {
      key: "action",
      label: "Action",
      sortable: false,
      render: () => (
        <div className="flex gap-2 items-center">
          <Tooltip>
            {/* navigate to deposite with drop transfer page with selected for withdrwal and deposit asstes for transfer */}
            <TooltipTrigger onClick={() => {navigate("/deposit")}}>
              <LiquidButton className="bg-green-500/20 text-green-400 hover:text-[var(--foreground)]  rounded-md">
                <ArrowDown className="w-4 h-4" />
              </LiquidButton>
            </TooltipTrigger>
            <TooltipPanel>
              <TypingText text="Deposit" />
            </TooltipPanel>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger onClick={() => {navigate("/withdraw")}}>
              <LiquidButton className="bg-green-500/20 text-green-400 hover:text-[var(--foreground)] px-4 py-1 rounded-md">
                <ArrowUp className="w-4 h-4" />
              </LiquidButton>
            </TooltipTrigger>
            <TooltipPanel>
              <TypingText text="Withdraw" />
            </TooltipPanel>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger onClick={() => {setOpenTransfer(true)}}>
              <LiquidButton className="bg-green-500/20 text-green-400 hover:text-[var(--foreground)] px-4 py-1 rounded-md">
                <ArrowRightLeft className="w-4 h-4" />
              </LiquidButton>
            </TooltipTrigger>
            <TooltipPanel>
              <TypingText text="Transfer" />
            </TooltipPanel>
          </Tooltip>
        </div>
      ),
    },
  ];

  const totalUSDT = balances.find((b) => b.asset === "USDT")?.total || "0";

  const coins = useMemo(() => {
    const assetSymbols = new Set(balances.map(b => b.asset.toUpperCase()));
    const coinOptions = balances.map(b => ({
      value: b.asset.toLowerCase(),
      label: b.asset.toUpperCase()
    }));

    if (allAssets && Array.isArray(allAssets)) {
      allAssets.forEach(asset => {
        const symbol = asset.symbol.toUpperCase();
        if (!assetSymbols.has(symbol)) {
          coinOptions.push({
            value: symbol.toLowerCase(),
            label: symbol
          });
          assetSymbols.add(symbol);
        }
      });
    }

    return coinOptions.sort((a, b) => a.label.localeCompare(b.label));
  }, [balances, allAssets]);

  if (isBalancesLoading) {
    return (
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center
          bg-background/60 backdrop-blur-md"
      >
        <Loader />
      </div>
    );
  }



  const Forms = [
    { value: "SPOT", label: "Spot Account" },
    { value: "P2P", label: "P2P Wallet" },
  ];


  const TOForms = [
    { value: "SPOT", label: "Spot Account" },
    { value: "P2P", label: "P2P Wallet" },
  ];

  return (
    <div className="p-4 h-100vh">
      <div>
        <TypingText text="Spot" className="text-3xl font-bold" />
      </div>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 mt-2 ">
          <Zoom delay={200} initialScale={0.3}>
            <Card className="p-5 h-[200px] flex flex-col justify-center">
              <div>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      {/* <div className="text-lg font-semibold">Estimated Balance ({totalAssets} Assets)</div> */}
                      <div className="text-lg font-semibold">
                        Estimated Balance
                      </div>
                      <div className=" ">
                        <Button
                          onClick={() => setShow(!show)}
                          className="p-1 bg-transparent hover:bg-transparent"
                        >
                          {show ? (
                            <Eye className="w-5 h-5 text-primary" />
                          ) : (
                            <EyeOff className="w-5 h-5 text-primary" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="text-2xl mt-3 font-semibold pl-3">
                      {show ? parseFloat(totalUSDT).toFixed(2) : "**** "} USDT
                    </div>
                  </div>

                  <div className="flex gap-3 items-center ">
                    <LiquidButton
                      className="bg-primary "
                      onClick={() => navigate("/deposit")}
                    >
                      <div className="flex items-center gap-2">
                        <div>Deposit</div>
                      </div>
                    </LiquidButton>

                    <LiquidButton
                      className="bg-primary "
                      onClick={() => navigate("/withdraw")}
                    >
                      <div className="flex items-center gap-2">
                        <div>Withdraw</div>
                      </div>
                    </LiquidButton>

                    <LiquidButton className="bg-primary " onClick={() => setOpenTransfer(true)}>
                      <div className="flex items-center gap-2">
                        <div>Transfer</div>
                      </div>
                    </LiquidButton>
                  </div>
                </div>
              </div>
            </Card>
          </Zoom>
        </div>
        <div className="col-span-12">
          <div className="mt-10">
            <Zoom
              delay={400}
              initialScale={0.3}
              className="col-span-12 md:col-span-4 p-3"
            >
              <Card className="p-5">
                <div className="flex justify-between mb-4">
                  <div className="text-2xl ">Spot</div>

                  <div className="flex items-baseline gap-5 justify-between">
                    <div className="relative mb-4 w-[320px]">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search currency..."
                        className="w-full rounded-md bg-background pl-9 pr-3 py-2 text-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>

                    <label className="flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap rounded-sm">
                      <input
                        type="checkbox"
                        className="accent-[var(--primary)] w-4 h-4"
                        checked={hideLowBalance}
                        onChange={(e) => setHideLowBalance(e.target.checked)}
                      />
                      Hide Low Balance
                    </label>
                  </div>
                </div>
                <DataTable
                  columns={columns}
                  data={tableData}
                  total={totalAssets}
                  currentPage={page - 1}
                  onPageChange={(newPage) => setPage(newPage + 1)}
                />
              </Card>
            </Zoom>
          </div>
        </div>
      </div>

      {/* <Dialog open={openTransfer} onOpenChange={setOpenTransfer} modal={false}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer</DialogTitle>

          </DialogHeader>
          <DialogBody className="glass-scroll space-y-4">

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">
                From
              </label>
              <Select value={from} onValueChange={setFrom}>
               
                <SelectTrigger>
                  <SelectValue placeholder="" />
                </SelectTrigger>

                <SelectContent>
                  {Forms.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

            </div>

            <div className="flex justify-center"> 
              <button className="rounded-full border p-2 hover:bg-accent cusor-pointer">
                <ArrowUpDown size={18} />

              </button>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">
                To
              </label>
              <Select value={toform} onValueChange={setToform}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                  {TOForms.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">
                Coin
              </label>
              <VirtualizedPopoverCommand
                data={coins}
                value={coin}
                onChange={setCoin}
                placeholder="Search coin..."
                trigger={
                  <button className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-sm">
                    <span>{coin?.label || "Select Coin"}</span>

                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                  </button>

                }
                renderItem={(item, selected) => (
                  <div className="flex justify-between w-full">
                    {item.label}
                    {selected?.value === item.value && "✔"}
                  </div>
                )}
              />



            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">
                Amount
              </label>
              <div className="relative">
                <Input placeholder="0" type="number" />

                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-xs border px-2 py-1 rounded hover:bg-accent"
                >
                  Max
                </button>
              </div>

              <p className="text-xs text-muted-foreground mt-1">
                Available: 0
              </p>
            </div>

          </DialogBody>

     

              <DialogFooter>
                <LiquidButton className="w-full">
                  Transfer
              </LiquidButton>
              </DialogFooter>

            
        
        </DialogContent>
      </Dialog> */}

      <TransferDialog
        open={openTransfer}
        setOpen={setOpenTransfer}
        from={from}
        setFrom={setFrom}
        toform={toform}
        setToform={setToform}
        coin={coin}
        setCoin={setCoin}
        Forms={Forms}
        TOForms={TOForms}
        coins={coins}
      />
    </div>
  );
}
