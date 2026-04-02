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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
} from "@/components/ui/select";
import { ArrowUpDown, ChevronDown, Loader2 } from "lucide-react";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import VirtualizedPopoverCommand from "@/components/ui/VirtualizedPopoverCommand.jsx";
import { useState, useEffect } from "react";
import { transferWallet } from "@/serviceApi/spot/transfer";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import useWalletBalances from "@/hooks/API/use-wallet-balances.jsx";
import useOwnWalletBalances from "@/hooks/API/use-own-wallet-balance.jsx";

export default function TransferDialog({
  open,
  setOpen,
  from,
  setFrom,
  toform,
  setToform,
  coin,
  setCoin,
  Forms,
  TOForms,
  coins,
}) {
  const [amount, setAmount] = useState("");
  const queryClient = useQueryClient();

  // Reset data when dialog closes
  useEffect(() => {
    if (!open) {
      setAmount("");
      setCoin(null);
    }
  }, [open, setCoin]);

  // Fetch balances to show "Available"
  const { data: spotBalancesData } = useWalletBalances({ limit: 1000 });
  const { data: p2pBalancesData } = useOwnWalletBalances({ limit: 1000 });

  const availableBalance = (() => {
    if (!coin) return 0;
    const symbol = coin.label;
    if (from === "SPOT") {
      const spotBalances = spotBalancesData?.data?.result?.balances || [];
      const asset = spotBalances.find((b) => b.asset === symbol);
      return asset ? parseFloat(asset.free) : 0;
    } else if (from === "P2P") {
      const p2pBalances = p2pBalancesData?.data?.result?.balances || [];
      const asset = p2pBalances.find((b) => b.asset === symbol);
      return asset ? parseFloat(asset.free) : 0;
    }
    return 0;
  })();

  const transferMutation = useMutation({
    mutationFn: transferWallet,
    onSuccess: (res) => {
      toast.success(res.data?.message || "Transfer successful");
      queryClient.invalidateQueries(["account-balances"]);
      queryClient.invalidateQueries(["own-wallet-balances"]);
      setOpen(false);
      setAmount("");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Transfer failed");
    },
  });

  const handleTransfer = () => {
    if (!from || !toform || !coin || !amount || parseFloat(amount) <= 0) {
      toast.error("Please fill all fields correctly");
      return;
    }
    if (parseFloat(amount) > availableBalance) {
      toast.error("Insufficient balance");
      return;
    }

    transferMutation.mutate({
      from,
      to: toform,
      asset: coin.label,
      amount: parseFloat(amount),
    });
  };

  const handleMax = () => {
    setAmount(availableBalance.toString());
  };

  const handleSwap = () => {
    setFrom(toform);
    setToform(from);
  };

  const parsedAmount = parseFloat(amount) || 0;
  const isSameWallet = from === toform;
  const isZeroAmount = parsedAmount <= 0;
  const isInsufficientBalance = parsedAmount > availableBalance;
  const isMissingFields = !from || !toform || !coin || !amount;

  const isDisabled =
    isMissingFields ||
    isSameWallet ||
    isZeroAmount ||
    isInsufficientBalance ||
    transferMutation.isPending;

  const getErrorHint = () => {
    if (amount && isZeroAmount) return "Amount must be greater than 0";
    if (amount && isInsufficientBalance) return "Insufficient balance";
    return null;
  };

  const errorHint = getErrorHint();

  return (
    <Dialog open={open} onOpenChange={setOpen} modal={false}>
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
            <button
              className="rounded-full border p-2 hover:bg-accent cursor-pointer transition-colors"
              onClick={handleSwap}
              type="button"
            >
              <ArrowUpDown size={18} />
            </button>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              To
            </label>
            <Select value={toform} onValueChange={setToform}>
              <SelectTrigger className={isSameWallet ? "border-red-500" : ""}>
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
            {isSameWallet && (
              <p className="text-xs text-red-500 mt-1 font-medium italic">
                * Source and destination wallets must be different
              </p>
            )}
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
              <Input
                placeholder="0"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />

              <button
                type="button"
                className="absolute bg-accent right-2 top-1/2 -translate-y-1/2 text-xs border px-2 py-1 rounded hover:bg-ring"
                onClick={handleMax}
              >
                Max
              </button>
            </div>

            <div className="flex flex-col gap-1 mt-1">
              <div className="flex justify-between items-center text-xs">
                <span
                  className={`${isInsufficientBalance ? "text-red-500 font-medium" : "text-muted-foreground"}`}
                >
                  Available: {availableBalance.toFixed(8)} {coin?.label || ""}
                </span>
                {isInsufficientBalance && (
                  <span className="text-red-500 font-medium italic">
                    Insufficient Balance
                  </span>
                )}
              </div>

              {errorHint && !isInsufficientBalance && (
                <p className="text-xs text-red-500 font-medium italic">
                  * {errorHint}
                </p>
              )}
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <LiquidButton
            className="w-full"
            onClick={handleTransfer}
            disabled={isDisabled}
          >
            {transferMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Transferring...
              </>
            ) : (
              "Transfer"
            )}
          </LiquidButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
