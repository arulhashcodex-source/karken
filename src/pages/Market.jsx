import React, { useState, useEffect, useMemo, useRef } from "react";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Slide } from "@/components/animate-ui/primitives/effects/slide";
import { Card } from "@/components/ui/card";
import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { TrendingUp, ArrowUpRight, ArrowDownRight, Search } from "lucide-react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  TablePagination,
} from "@/components/ui/table";
import DataTable from "@/components/ui/DataTable";
import AppBackground from "@/components/ui/AppBackground";
import Loader from "../utils/loader.jsx";

import useBinance from "../hooks/API/use-binance.jsx";
import useBinanceTopPairs from "../hooks/API/use-topPairs.jsx"
import { socketdata } from "./Socket.jsx";
import { sub } from "date-fns";

export default function Market() {
  const [page, setPage] = useState(1);
  const limit = 10; // Number of items per page for backend pagination
  // const [isLoading, setIsLoading] = useState(true);
  const [subscribeSymbol, setSubscribeSymbol] = useState([]);
  const [currentData, setCurrentData] = useState([]);
  const [marketRows, setMarketRows] = useState([]);

  // const  sub = "BTC-USDT";
  const { ws } = useMemo(() => socketdata(), []);
  console.log(ws)

  const prevSymbolsRef = useRef([]);

  useEffect(() => {
    if (!ws) return;

    const handleOpen = () => {
      if (subscribeSymbol.length === 0) return;

      // Deep compare symbols to avoid redundant cycles
      const currentSymbolsStr = subscribeSymbol.join(",");
      const prevSymbolsStr = prevSymbolsRef.current.join(",");

      if (currentSymbolsStr !== prevSymbolsStr) {
        // Unsubscribe from previous symbols if any
        if (prevSymbolsRef.current.length > 0) {
          ws.UnsubscribeTicker(prevSymbolsRef.current);
          console.log("*******UnSUB************");
        }
        // Subscribe to new symbols
        ws.subscribeTicker(subscribeSymbol);
        console.log("*********SUB**************");
        prevSymbolsRef.current = subscribeSymbol;
      }
    };

    const offOpen = ws.onOpen(handleOpen);

    // If socket is already open and symbols are ready, trigger subscription check
    if (ws.ready && subscribeSymbol.length > 0) {
      handleOpen();
    }

    return () => {
      offOpen();
    };
  }, [subscribeSymbol, ws]);

  useEffect(() => {
    if (!ws) return;

    const offTicker = ws.ticker((data) => {
      setMarketRows((prev) =>
        prev.map((row) => {
          if (row.symbol !== data.symbol) return row;

          return {
            ...row,
            price: data.price.toLocaleString(undefined, {
              minimumFractionDigits: row.tickSize,
              maximumFractionDigits: row.tickSize,
            }),
            high: data.high.toLocaleString(undefined, {
              minimumFractionDigits: row.tickSize,
              maximumFractionDigits: row.tickSize,
            }),
            low: data.low.toLocaleString(undefined, {
              minimumFractionDigits: row.tickSize,
              maximumFractionDigits: row.tickSize,
            }),
            change: Number(data.changePercent),
            formattedChange: `${Number(data.changePercent) >= 0 ? "+" : ""}${Number(
              data.changePercent
            ).toFixed(2)}%`,
          };
        })
      );
    });

    return () => {
      offTicker();
      // Cleanup: Unsubscribe from current symbols on unmount
      if (prevSymbolsRef.current.length > 0) {
        ws.UnsubscribeTicker(prevSymbolsRef.current);
      }
    };
  }, [ws]);


  // // const wsRef = useRef(ws);
  //  // Subscribe to tickers when symbols or ws changes
  // useEffect(() => {
  //   if (subscribeSymbol?.length > 0 && wsRef.current) {
  //     wsRef.current.onOpen(() => {
  //       console.log("WebSocket connected");
  //       wsRef.current.subscribeTicker(subscribeSymbol);
  //     });
  //   }

  //   // Cleanup on unmount
  //   // return () => {
  //   //   if (wsRef.current) {
  //   //     wsRef.current.unsubscribeTicker(subscribeSymbol);
  //   //     console.log("WebSocket unsubscribed");
  //   //   }
  //   // };
  // }, [subscribeSymbol]);

  // // Handle incoming ticker updates
  // useEffect(() => {
  //   if (!wsRef.current) return;

  //   const handleTicker = (data) => {
  //     // data = { symbol: 'BTCUSDT', price: 89336.35, ... }

  //     setTickers((prev) => {
  //       // Remove old data for same symbol
  //       const filtered = prev.filter((t) => t.symbol !== data.symbol);
  //       return [...filtered, data];
  //     });
  //   };

  //   wsRef.current.ticker(handleTicker);

  //   // Optional cleanup (remove callback if your library supports it)
  //   return () => {
  //     // wsRef.current.offTicker(handleTicker); // if your socket lib supports this
  //   };
  // }, []);

  // console.log("current tickers:", tickers);

  // useEffect(() => {
  //   console.log(subscribeSymbol, "subscribeSymbolsubscribeSymbol");

  //   if (subscribeSymbol?.length > 0 && wss) {
  //     wss?.onOpen(() => {
  //       console.log("WebSocket connected");

  //       wss.subscribeTicker(subscribeSymbol);
  //     });
  //   }

  //   // return () => {
  //   //   wss.unsubscribeTicker(subscribeSymbol);
  //   //   console.log("WebSocket unsubscribed");
  //   // };
  // }, [subscribeSymbol, wss]);

  // // useEffect(() => {
  // //   wss.onOpen(() =>   wss.subscribeTicker(["ETH-USDT"]))

  // // }, [])

  // wss.ticker((data) => {
  //   console.log("📊 ticker:", data);
  // });

  // console.log("currentData", currentData);

  // useEffect(() => {
  //   Socket.ticker((data) => {
  //     console.log(" ticker:", data);
  //     setTicker(data);
  //   });
  // }, []);

  // if (!ticker) console.log("Loading ticker...");

  // const responseData
  const { data, isLoading, isError } = useBinance({ page, limit });
  const { data: topPairsData } = useBinanceTopPairs();

  const [topPairs, setTopPairs] = useState({
    trending: [],
    topGainers: [],
    topLosers: [],
  });

  useEffect(() => {
    if (!topPairsData?.data?.result) return;

    const { trending, topGainers, topLosers } = topPairsData.data.result;

    const processPair = (item) => {
      const changePercent = Number(item.priceChangePercent || 0);
      const baseAsset = item.symbol.replace("USDT", "");
      // We don't have tickSize here from top-pairs API yet, using default 2 for cards is usually fine or we could try to find it
      const tickSize = item.tickSize;

      return {
        symbol: item.symbol,
        baseAsset: baseAsset,
        icon: `/src/img/${baseAsset.toLowerCase()}.png`,
        price: Number(item.lastPrice || 0).toLocaleString(undefined, {
          minimumFractionDigits: tickSize,
          maximumFractionDigits: tickSize,
        }),
        change: changePercent,
        formattedChange: `${changePercent >= 0 ? "+" : ""}${changePercent.toFixed(2)}%`,
        volume: Number(item.volume || 0).toLocaleString(),
      };
    };
    console.log("topPairsData", topPairsData);

    setTopPairs({
      trending: trending?.data?.map(processPair) || [],
      topGainers: topGainers?.data?.map(processPair) || [],
      topLosers: topLosers?.data?.map(processPair) || [],
    });
  }, [topPairsData]);

  useEffect(() => {
    if (!data?.data?.result?.data) return;

    const rows = data.data.result.data;
    const processedRows = rows.map((item) => {
      const changePercent = Number(item.priceChangePercent || 0);
      const baseAsset = item.baseAsset || item.symbol.replace("USDT", "");
      const tickSize = Number(item.tickSize || 8);
      const quoteAsset = item.quoteAsset || "USDT";
      const subscribeSymbol = `${baseAsset}-${quoteAsset}`;

      return {
        symbol: item.symbol,
        baseAsset: baseAsset,
        icon: `/src/img/${baseAsset.toLowerCase()}.png`,
        price: Number(item.lastPrice || 0).toLocaleString(undefined, {
          minimumFractionDigits: tickSize,
          maximumFractionDigits: tickSize,
        }),
        change: changePercent,
        formattedChange: `${changePercent >= 0 ? "+" : ""}${changePercent.toFixed(2)}%`,
        high: Number(item.highPrice || 0).toLocaleString(undefined, {
          minimumFractionDigits: tickSize,
          maximumFractionDigits: tickSize,
        }),
        low: Number(item.lowPrice || 0).toLocaleString(undefined, {
          minimumFractionDigits: tickSize,
          maximumFractionDigits: tickSize,
        }),
        volume: Number(item.volume || 0).toLocaleString(),
        tickSize: tickSize,
        subscribe: subscribeSymbol,
      };
    });

    setMarketRows(processedRows);
    setSubscribeSymbol(processedRows.map((r) => r.subscribe));
  }, [data]);

  const { total } = useMemo(() => {
    return {
      total: data?.data?.result?.total || marketRows.length,
    };
  }, [marketRows, data]);

  if (isLoading) return <Loader />;
  if (isError)
    return (
      <div className="flex h-screen items-center justify-center text-red-500">
        Error loading market data. Please try again later.
      </div>
    );

  const columns = [
    {
      key: "symbol",
      label: "Name",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.icon}
            className="w-8 h-8 rounded-full"
            onError={(e) => {
              if (
                e.target.src !==
                "https://bin.bnbstatic.com/static/images/common/favicon.ico"
              ) {
                e.target.src =
                  "https://bin.bnbstatic.com/static/images/common/favicon.ico";
              }
            }}
          />
          <div>
            <div className="font-medium">{row.symbol}</div>
            <div className="text-xs text-muted-foreground">
              {row.baseAsset} / USDT
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      label: "Price",
      sortable: true,
      render: (row) => <span>{row.price}</span>,
    },
    {
      key: "change",
      label: "24h Change",
      sortable: true,
      render: (row) => (
        <span className={row.change >= 0 ? "text-green-400" : "text-red-400"}>
          {row.formattedChange}
        </span>
      ),
    },
    {
      key: "high",
      label: "24h High",
      sortable: true,
    },
    {
      key: "low",
      label: "24h Low",
      sortable: true,
    },
    {
      key: "volume",
      label: "24h Volume",
      sortable: true,
    },
    {
      key: "action",
      label: "Action",
      render: () => (
        <button className="bg-green-500/20 text-green-400 px-4 py-1 rounded-md hover:bg-green-500/30 transition-colors">
          Trade
        </button>
      ),
    },
  ];

  return (
    <AppBackground>
      <div className="p-4 ">
        <div>
          <div>
            {" "}
            <TypingText duration={50}
              text="Markets Overview"
              className="text-3xl font-bold mt-5"
            />
          </div>
          <div>
            <TypingText
              text="Real-time cryptocurrency market data and trading opportunities"
              className="text-lg text-muted-foreground mt-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-12 gap-4 mt-5 w-full">
          <Zoom
            delay={200}
            initialScale={0.3}
            className="col-span-12 md:col-span-4"
          >
            <Card className="p-4 h-full mt-5 w-full">
              <div>
                <div className="flex justify-start items-center gap-2 mb-2">
                  <div>
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-sm">
                      <TrendingUp className="size-4" />
                    </div>
                  </div>
                  <div className="text-lg">Trending</div>
                </div>
                <div className="flex flex-col gap-3 items-center mt-5 w-full">
                  {topPairs.trending.map((item) => (
                    <div
                      key={item.symbol}
                      className="flex justify-between gap-2 w-full px-1"
                    >
                      <div className="flex gap-2 items-center text-sm">
                        <img
                          src={item.icon}
                          alt={item.baseAsset}
                          className="w-8 h-8 rounded-full"
                          onError={(e) => {
                            if (
                              e.target.src !==
                              "https://bin.bnbstatic.com/static/images/common/favicon.ico"
                            ) {
                              e.target.src =
                                "https://bin.bnbstatic.com/static/images/common/favicon.ico";
                            }
                          }}
                        />
                        <div className="font-medium">{item.symbol}</div>
                      </div>
                      <div className="flex gap-2 items-center flex-wrap justify-end text-sm">
                        <div>{item.price}</div>
                        <div
                          className={
                            item.change >= 0 ? "text-green-400" : "text-red-400"
                          }
                        >
                          {item.formattedChange}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Zoom>

          <Zoom
            delay={300}
            initialScale={0.3}
            className="col-span-12 md:col-span-4"
          >
            <Card className="p-4 h-full mt-5">
              <div>
                <div className="flex justify-start items-center gap-2 mb-2">
                  <div>
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-sm">
                      <ArrowUpRight className="size-4" />
                    </div>
                  </div>
                  <div className="text-lg">Top Gainers</div>
                </div>
                <div className="flex flex-col gap-3 items-center mt-5 w-full">
                  {topPairs.topGainers.map((item) => (
                    <div
                      key={item.symbol}
                      className="flex justify-between gap-2 w-full px-1"
                    >
                      <div className="flex gap-2 items-center text-sm">
                        <img
                          src={item.icon}
                          alt={item.baseAsset}
                          className="w-8 h-8 rounded-full"
                          onError={(e) => {
                            if (
                              e.target.src !==
                              "https://bin.bnbstatic.com/static/images/common/favicon.ico"
                            ) {
                              e.target.src =
                                "https://bin.bnbstatic.com/static/images/common/favicon.ico";
                            }
                          }}
                        />
                        <div className="font-medium">{item.symbol}</div>
                      </div>
                      <div className="flex gap-2 items-center flex-wrap justify-end text-sm">
                        <div>{item.price}</div>
                        <div className="text-green-400">
                          {item.formattedChange}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Zoom>

          <Zoom
            delay={400}
            initialScale={0.3}
            className="col-span-12 md:col-span-4"
          >
            <Card className="p-4 h-full mt-5">
              <div>
                <div className="flex justify-start items-center gap-2 mb-2">
                  <div>
                    <div className="bg-[var(--destructive)] text-primary-foreground flex size-6 items-center justify-center rounded-sm">
                      <ArrowDownRight className="size-4" />
                    </div>
                  </div>
                  <div className="text-lg">Top Losers</div>
                </div>
                <div className="flex flex-col gap-3 items-center mt-5 w-full">
                  {topPairs.topLosers.map((item) => (
                    <div
                      key={item.symbol}
                      className="flex justify-between gap-2 w-full px-1"
                    >
                      <div className="flex gap-2 items-center text-sm">
                        <img
                          src={item.icon}
                          alt={item.baseAsset}
                          className="w-8 h-8 rounded-full"
                          onError={(e) => {
                            if (
                              e.target.src !==
                              "https://bin.bnbstatic.com/static/images/common/favicon.ico"
                            ) {
                              e.target.src =
                                "https://bin.bnbstatic.com/static/images/common/favicon.ico";
                            }
                          }}
                        />
                        <div className="font-medium">{item.symbol}</div>
                      </div>
                      <div className="flex gap-2 items-center flex-wrap justify-end text-sm">
                        <div>{item.price}</div>
                        <div className="text-red-400">
                          {item.formattedChange}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Zoom>
        </div>
        <div className="mt-10">
          <Card className="pt-0">
            {/* <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Pair</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Change</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {paginatedData.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{item.symbol}</TableCell>
                                        <TableCell>{item.price}</TableCell>
                                        <TableCell
                                            className={
                                                item.change >= 0 ? "text-green-500" : "text-red-500"
                                            }
                                        >
                                            {item.change}%
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <TablePagination
                            page={page}
                            pageSize={pageSize}
                            total={data.length}
                            onPageChange={setPage}
                        /> */}
            <Zoom
              delay={400}
              initialScale={0.3}
              className="col-span-12 md:col-span-4"
            >
              <DataTable
                columns={columns}
                data={marketRows}
                total={total}
                currentPage={page - 1}
                onPageChange={(newPage) => setPage(newPage + 1)}
              />
            </Zoom>
          </Card>
        </div>
      </div>
    </AppBackground>
  );
}
