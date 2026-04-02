import React, { useState, useMemo, useEffect } from "react";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Slide } from "@/components/animate-ui/primitives/effects/slide";
import { Card } from "@/components/ui/card";
import { DollarSign, TrendingUp, ChartColumnDecreasing, Users, Eye, EyeOff, Copy, ArrowRight } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback, } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TablePagination } from "@/components/ui/table";
import { Tabs, TabsList, TabsHighlight, TabsHighlightItem, TabsTrigger, TabsContents, TabsContent, useTabs } from "@/components/animate-ui/primitives/animate/tabs";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import AppBackground from "@/components/ui/AppBackground";
import { LiquidButton } from "@/components/animate-ui/components/buttons/liquid";
import Loader from "../utils/loader.jsx";
import { useProfile } from "@/context/profileContext.jsx";

// import AppBackground from "@/components/ui/AppBackground";

export default function Dashboard() {
    const [show, setShow] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const { profile, error, refetch } = useProfile();

    const SearchAndTable = () => {

        const dummyOrders = [
            { id: 1, symbol: "BTC", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 2, symbol: "ETH", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 3, symbol: "BNB", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 4, symbol: "XRP", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 5, symbol: "USDT", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 6, symbol: "BUSD", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 7, symbol: "SOL", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 8, symbol: "ADA", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 9, symbol: "XRP", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
            { id: 10, symbol: "USDT", equity: "10.60290661", availableBalance: "10.60290661", borrowedAmount: "0.00000000" },
        ]
        const PAGE_SIZE = 5
        const [page, setPage] = useState(1)

        const paginatedData = useMemo(() => {
            const start = (page - 1) * PAGE_SIZE
            const end = start + PAGE_SIZE
            return dummyOrders.slice(start, end)
        }, [page, dummyOrders])
        return (
            <>
                {/* SEARCH */}
                <div className="mb-4 w-[320px]">
                    <input
                        placeholder="Search currency..."
                        className="w-full rounded-md bg-background px-3 py-2 text-sm"
                    />
                </div>

                {/* TABLE */}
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
                            paginatedData.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell>{order.id}</TableCell>
                                    <TableCell>{order.symbol}</TableCell>
                                    <TableCell>{order.equity}</TableCell>
                                    <TableCell>{order.availableBalance}</TableCell>
                                    <TableCell className="text-right">
                                        {order.borrowedAmount}
                                    </TableCell>
                                </TableRow>
                            )))}
                    </TableBody>
                </Table>
                <TablePagination
                    page={page}
                    pageSize={PAGE_SIZE}
                    total={dummyOrders.length}
                    onPageChange={(newPage) => setPage(newPage)}
                />
            </>
        );
    };
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1500); // 1.5s loader

        return () => clearTimeout(timer);
    }, []);

    return (
        <AppBackground theme="dark">

            <div className="relative z-10 p-4">
                {isLoading && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center
                              bg-background/60 backdrop-blur-md
                              pointer-events-none  animate-in fade-in duration-300">
                        <Loader />
                    </div>
                )}
                <Slide>

                    <div>
                        <TypingText text="Dashboard" className="text-3xl font-bold" /> </div>
                    <div className="mt-2"> <TypingText text="Professional trading interface with real-time analytics" duration={50} />
                    </div>
                </Slide>
                <div className="grid auto-rows-min gap-4 md:grid-cols-3 mt-2">
                    <Zoom delay={200} initialScale={0.3} >
                        <Card className="p-4 h-full">
                            <div className="flex flex-col justify-evenly h-full">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <DollarSign className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="flex justify-center items-center gap-1">
                                        <div>
                                            <TrendingUp className="h-4 w-4 text-primary" />
                                        </div>
                                        <div className="text-primary">4.2%</div>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 mt-5">
                                    <div className="text-sm text-muted-foreground">
                                        Total portfolio Value
                                    </div>
                                    <div className="text-2xl font-bold">$1,234,000 <span className="text-sm text-muted-foreground">USDT</span></div>
                                    <div className="text-xs text-muted-foreground">~$1,234,000 USD</div>
                                </div>
                            </div>
                        </Card>
                    </Zoom>
                    <Zoom delay={250}  >
                        <Card className="p-4 h-full">
                            <div className="flex flex-col justify-evenly h-full">

                                <div className="flex justify-between items-center">
                                    <div>
                                        <ChartColumnDecreasing className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="flex justify-center items-center gap-1">
                                        <div className="text-primary text-xs"> +3</div>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 mt-5">
                                    <div className="text-sm text-muted-foreground">
                                        Active Positions
                                    </div>
                                    <div className="text-2xl font-bold">10 </div>
                                    <div className="text-xs text-muted-foreground">Trading across multiple pairs</div>
                                </div>
                            </div>
                        </Card>
                    </Zoom>
                    <Zoom delay={300}>
                        <Card className="p-4 h-full">
                            <div className="flex flex-col justify-evenly h-full">

                                <div className="flex justify-between items-center">
                                    <div>
                                        <Users className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="flex justify-center items-center gap-1">
                                        <div className="text-primary text-xs"> +1</div>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 mt-5">
                                    <div className="text-sm text-muted-foreground">
                                        Total portfolio Value
                                    </div>
                                    <div className="text-2xl font-bold">$1,234,000 <span className="text-sm text-muted-foreground">USDT</span></div>
                                    <div className="text-xs text-muted-foreground">~$1,234,000 USD</div>
                                </div>
                            </div>
                        </Card>
                    </Zoom>
                </div>
                <div className="grid grid-cols-12 gap-4 mt-5 w-full ">
                    {/* <div className="col-span-12 md:col-span-9 grid grid-cols-12 gap-4"> */}
                    <Zoom delay={350} className="col-span-12 md:col-span-4">
                        <Card className="p-4 h-full w-full">
                            <div className="flex items-center gap-2 justify-self-start">
                                <Avatar className="h-14 w-14 border-2 border-[var(--primary)]">
                                    <AvatarImage
                                        src={profile?.image}
                                        alt="User Avatar"
                                    />
                                    <AvatarFallback>
                                        JD
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex gap-1 items-center justify-start ">
                                    <div className="text-lg font-bold">
                                        Hello, {profile?.name}
                                    </div>
                                    <div className=" ">
                                        <Button onClick={() => setShow(!show)} className="p-1 bg-transparent hover:bg-transparent cursor-pointer">
                                            {show ? <Eye className="w-5 h-5 text-primary" /> : <EyeOff className="w-5 h-5 text-primary" />}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="text-sm text-muted-foreground">UID</div>
                                <div className="flex gap-1 items-center justify-center">
                                    <div className="text-sm">23576154</div>
                                    <Copy className="w-4 h-4 text-primary cursor-pointer" />
                                </div>
                            </div>
                            <div className="flex justify-between items-center mt-3">
                                <div className="text-sm text-muted-foreground">status</div>
                                <div className="flex gap-1 items-center justify-center">
                                    <div className="text-sm text-primary">Verififed</div>
                                </div>
                            </div>
                            <div className="flex justify-between items-center mt-3">
                                <div className="text-sm text-muted-foreground">VIP Level</div>
                                <div className="flex gap-1 items-center justify-center">
                                    <div class="w-3 h-3 rounded-full bg-[var(--primary)]"></div>
                                    <div className="text-sm">Lv.0</div>
                                </div>
                            </div>


                        </Card>
                    </Zoom>
                    <Zoom delay={400} className="col-span-12 md:col-span-4">
                        <Card className="p-4 h-full w-full">
                            <div className="flex justify-between items-center">
                                <div className="text-lg font-bold">Total Assets</div>
                                <div className="flex justify-center items-center">
                                    <div className="text-primary text-xs cursor-pointer">
                                        view All
                                    </div>
                                    <div><ArrowRight className="w-3 h-3 text-primary" /></div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 mt-5">
                                <div className="text-2xl font-bold">$1,234,000 <span className="text-sm text-muted-foreground">USDT</span></div>
                                <div className="text-xs text-muted-foreground">~$1,234,000 USD</div>
                            </div>
                            <div className="flex w-full  justify-center gap-2">
                                <LiquidButton >Deposit</LiquidButton>
                                <LiquidButton >Withdraw</LiquidButton>
                            </div>

                        </Card>
                    </Zoom>
                    <Zoom delay={500} className="col-span-12 md:col-span-4">
                        <Card className="p-4 h-full w-full">
                            <div className="flex justify-between items-center">
                                <div className="text-lg font-bold">V Vip Lv.0</div>
                                <div className="flex justify-center items-center">
                                    <div className="text-primary  text-xs cursor-pointer">
                                        view All
                                    </div>
                                    <div><ArrowRight className="w-3 h-3 text-primary" /></div>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="text-sm text-muted-foreground">spot</div>
                                <div className="flex gap-1 items-center justify-center">
                                    <div className="text-sm">0.1%</div>
                                </div>
                            </div>
                            <div className="flex justify-between items-center mt-3">
                                <div className="text-sm text-muted-foreground">future</div>
                                <div className="flex gap-1 items-center justify-center">
                                    <div className="text-sm">0.02%</div>
                                </div>
                            </div>
                            <div className="flex justify-between items-center mt-3">
                                <div className="text-sm text-muted-foreground">MTST Holdingd</div>
                                <div className="flex gap-1 items-center justify-center">
                                    <div className="text-sm">200.0</div>
                                </div>
                            </div>
                        </Card>
                    </Zoom>
                </div>
                <div className="grid grid-cols-12 gap-4 mt-5 w-full ">
                   
                    <Zoom delay={450} className="col-span-12 md:col-span-9">
                        <Card className="p-6 h-full w-full overflow-hidden">
                            <Tabs defaultValue="assets" className="w-full">

                                <div className="flex items-center flex-wrap justify-between mb-6">
                                    <h2 className="text-lg font-medium whitespace-nowrap">
                                        Unified Trading Account
                                    </h2>

                                    <div className="flex flex-wrap items-center gap-4">
                                        <label className="flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap rounded-sm">
                                            <input type="checkbox" className="accent-[var(--chart-2)] w-4 h-4 "
                                            />
                                            Hide Low Balance
                                        </label>

                                        <TabsHighlight>
                                            <TabsList className="flex gap-1 rounded-lg bg-muted/40 p-1">
                                                <TabsHighlightItem value="assets" >
                                                    <TabsTrigger value="assets"

                                                        className=""

                                                    >Assets</TabsTrigger>
                                                </TabsHighlightItem>

                                                <TabsHighlightItem value="funding">
                                                    <TabsTrigger value="funding">Funding</TabsTrigger>
                                                </TabsHighlightItem>

                                                <TabsHighlightItem value="referrals">
                                                    <TabsTrigger value="referrals">Referrals</TabsTrigger>
                                                </TabsHighlightItem>
                                            </TabsList>
                                        </TabsHighlight>

                                    </div>
                                </div>

                                {/* CONTENT */}
                                <TabsContents className="w-full overflow-x-auto">

                                    <TabsContent value="assets" className="w-full">
                                        <SearchAndTable />
                                    </TabsContent>

                                    <TabsContent value="funding" className="w-full">
                                        <SearchAndTable />
                                    </TabsContent>

                                    <TabsContent value="referrals" className="w-full">
                                        <SearchAndTable />
                                    </TabsContent>

                                </TabsContents>
                            </Tabs>

                        </Card>
                    </Zoom>
                    <Zoom delay={550} className="col-span-12 md:col-span-3">
                        <Card className="p-4  w-full mt-3">
                            <div className="flex justify-start items-center">
                                <Users className="h-3 h-4" />
                                <div className="text-lg font-bold">Referrals</div>
                            </div>
                            <div>
                                <Button className="w-full">Invite</Button>
                            </div>
                            <div className="mt-3">
                                <div className="text-sm text-muted-foreground">Total Referrals</div>
                                <div className="text-lg font-bold">7</div>
                            </div>
                        </Card>
                    </Zoom>
                </div>





            </div>
        </AppBackground>

    );
}