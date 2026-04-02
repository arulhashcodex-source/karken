import React, { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import Loader from "../utils/loader.jsx";

export default function BuyCrypto() {
    const [currency, setCurrency] = React.useState("usd");
    const [currencyGET, setCurrencyGET] = React.useState("aud");
    const [isLoading, setIsLoading] = useState(true);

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
            <TypingText text="Buy Crypto" className="text-3xl font-bold mt-5" />

            <Zoom delay={200} initialScale={0.3} className="mt-6 table-cls flex justify-center items-center flex-col">
                <div className="mb-2 text-lg">Crypto Swap</div>
                <Card className="lg:w-1/2 w-full p-5 !overflow-visible">
                    <div>
                        <div className="text-sm mt-2 mb-2">You send</div>
                            <div className="flex gap-2">
                                <Input className="w-full" placeholder="0.00" />

                                <Select value={currency} onValueChange={setCurrency}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>

                                    <SelectContent>
                                        <SelectItem value="usd">🇺🇸 USD</SelectItem>
                                        <SelectItem value="aud">🇦🇺 AUD</SelectItem>
                                        <SelectItem value="gbp">🇬🇧 GBP</SelectItem>
                                        <SelectItem value="inr">🇮🇳 INR</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                       
                        <div className="text-sm mt-2 mb-1 text-muted-foreground">🔒 floating rate onely</div>

                    </div>
                    <hr className="bg-[--primary]" />
                    <div>
                        <div className="text-sm mt-2 mb-2">You Get</div>
                        <div className="flex justify-between gap-2">
                            <Input className="w-full" placeholder="0.00" />
                            <Select value={currencyGET} onValueChange={setCurrencyGET}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Theme" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="usd">🇺🇸 USD</SelectItem>
                                    <SelectItem value="aud">🇦🇺 AUD</SelectItem>
                                    <SelectItem value="gbp">🇬🇧 GBP</SelectItem>
                                    <SelectItem value="inr">🇮🇳 INR</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="text-sm mt-2 mb-1 text-muted-foreground">🔒 floating rate onely</div>

                    </div>
                </Card>
            </Zoom>

            <Zoom delay={200} initialScale={0.3} intialOpacity={0} className="mt-6 table-cls">
                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="sticky left-0  backdrop-blur-sm z-10 flex items-center">Date & Time</TableHead>
                                <TableHead>Currency</TableHead>
                                <TableHead>Crypto</TableHead>
                                <TableHead>Flat Amount</TableHead>
                                <TableHead>Crypto Amount</TableHead>
                                <TableHead>Network</TableHead>
                                <TableHead>Transaction ID</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Action
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            <TableRow>
                                <TableCell>1</TableCell>
                                <TableCell>USDT</TableCell>
                                <TableCell>Eth</TableCell>
                                <TableCell>22</TableCell>
                                <TableCell>
                                    0.00000000
                                </TableCell>
                                <TableCell>Eth</TableCell>
                                <TableCell>5d8hvynw3iwafuqx</TableCell>
                                <TableCell>Waiting</TableCell>
                                <TableCell className="text-right text-red-500">
                                    <Button>Continue</Button>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Card>
            </Zoom>
        </div>
    );
}