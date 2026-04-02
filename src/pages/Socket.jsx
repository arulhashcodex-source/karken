// import UniversalSocket from "../serviceApi/universalsocket/universalSocket.js";
// import { useRef } from "react";

// export function socketdata() {
//   const ws = new UniversalSocket({ type: "binance", tradeType: "spot" });
//   // const isConnected = useRef(false);

//   //   const ws = new WebSocket("wss://stream.binance.com:9443/ws");

//   ws.onOpen(() => {
//     // isConnected.current = true;
//     console.log("sfdsdff", ws);
//   });

//   // ws.ticker((data) => console.log("ticker:", data));

//   return { ws };
// }

import UniversalSocket from "../serviceApi/universalsocket/universalSocket.js";

let socketInstance = null;

export function socketdata() {
  if (!socketInstance) {
    socketInstance = new UniversalSocket({
      type: "binance",
      tradeType: "spot",
    });

    // onOpen stays HERE
    socketInstance.onOpen(() => {
      console.log("*************Binance socket connected*************");
    });
  }

  return {ws:socketInstance};
}


// import { se } from "date-fns/locale";
// import { useEffect, useRef, useState } from "react";
// import { set } from "zod";

// export default function SampleSocket() {
//   const wsRef = useRef(null);
//   const [currentParams, setCurrentParams] = useState(null);

//   // const socket = new WebSocket('wss://stream.binance.com:9443/ws');

//   const allSymbols = ["btcusdt@ticker", "ethusdt@ticker", "bnbusdt@ticker", "adausdt@ticker", "solusdt@ticker"];

//   const pickRandomSymbol = (count = 2, exclude = []) => {
//     const symbols = allSymbols.filter((symbol) => !exclude.includes(symbol));
//     const randomSymbols = [];
//     for (let i = 0; i < count && symbols.length > 0; i++) {
//       const randomIndex = Math.floor(Math.random() * symbols.length);
//       randomSymbols.push(symbols[randomIndex]);
//       symbols.splice(randomIndex, 1);
//     }
//     return randomSymbols;
//   }

//   useEffect(() => {
//       const ws = new WebSocket('wss://stream.binance.com:9443/ws');
//       wsRef.current = ws;

//       ws.open = () => console.log('WebSocket connected');

//       ws.onmessage = (event) => {
//         const data = JSON.parse(event.data);

//         if(data.e === "24hrTicker") {
//           // console.log(data);
//         }
//       };

//       ws.onerror = (err) => console.log("WebSocket error:", err);

//       ws.onclose = () => console.log('WebSocket connection closed');
//   }, []);

//   const start = () => {
//     const params = pickRandomSymbol(1);
//     setCurrentParams(params);
//     if(currentParams && currentParams.length > 0) {
//       wsRef.current.send(
//         JSON.stringify({
//           method: 'UNSUBSCRIBE',
//           params: currentParams,
//           id: Math.floor(Math.random() * 1000)
//         })
//       );
//       console.log(" Unsubscribed from:", currentParams);
//     }
//     wsRef.current.send(
//       JSON.stringify({
//         method: 'SUBSCRIBE',
//         params,
//         id: Math.floor(Math.random() * 1000)
//       })
//     );
//     console.log(" Subscribed to:", params);
//     setCurrentParams(params);
//   }

//   const restart = () => {
//     if (currentParams.length > 0) {
//       wsRef.current?.send(JSON.stringify({ method: "UNSUBSCRIBE", params: currentParams, id: Math.floor(Math.random() * 1000) }));
//       console.log(" Unsubscribed from:", currentParams);
//     }
//     const params = pickRandomSymbol(1, currentParams);
//     setCurrentParams(params);
//     wsRef.current?.send(JSON.stringify({ method: "SUBSCRIBE", params, id: Math.floor(Math.random() * 1000) }));
//     console.log(" Subscribed to:", params);
//   };

//   const stop = () => {
//     if (currentParams.length > 0) {
//       wsRef.current?.send(JSON.stringify({ method: "UNSUBSCRIBE", params: currentParams, id: Math.floor(Math.random() * 1000) }));
//       console.log(" Unsubscribed from:", currentParams);
//       setCurrentParams([]);
//     }
//   };

// import UniversalSocket from "@/serviceApi/universal socket/universalSocket";
// import { use } from "passport";
// import { useEffect, useRef, useState } from "react";
// import { useLocation } from "react-router-dom";

// export function useSocket() {
//   const socket = useRef(null);
//   const pingInterval = useRef(null);
//   const [isConnected, setIsConnected] = useState(false);
//   const location = useLocation();
//   const placeRoute = location?.pathname?.split("/")[1];
//   let ws;

//   useEffect(() => {
//     if (placeRoute === "future") {
//       ws = new UniversalSocket({ type: "binance", tradeType: "future" });
//     } else {
//       ws = new UniversalSocket({ type: "binance", tradeType: "spot" });
//     }

//     ws.onOpen = () => {
//       console.log("✅ Bybit Spot WebSocket connected");
//       setIsConnected(true);
//     };
//   }, [placeRoute]);

//   // useEffect(() => {

//   //     if (placeRoute === "future") {
//   //         ws = new WebSocket("wss://stream.bybit.com/v5/public/linear");
//   //     } else {
//   //         ws = new WebSocket("wss://stream.bybit.com/v5/public/spot");
//   //     }

//   //     bybitSocket.current = ws;

//   //     // Send ping every 20s
//   //     const ping = () => {
//   //         if (ws.readyState === WebSocket.OPEN) {
//   //             ws.send(JSON.stringify({ op: "ping" }));
//   //         }
//   //     };
//   //     pingInterval.current = setInterval(ping, 20000);

//   //     ws.onopen = () => {
//   //         console.log("✅ Bybit Spot WebSocket connected");
//   //         setIsConnected(true);
//   //     };

//   //     // ws.onmessage = (msg) => {
//   //     //     // Optional: handle messages
//   //     //     const parsed = JSON.parse(msg.data);
//   //     //     console.log("📩 Bybit message:", parsed);
//   //     // };

//   //     ws.onerror = (err) => {
//   //         console.error("⚠️ Bybit WebSocket error:", err);
//   //     };

//   //     ws.onclose = () => {
//   //         console.log("❌ Bybit Spot WebSocket disconnected");
//   //         clearInterval(pingInterval.current);
//   //         setIsConnected(false);
//   //     };

//   //     return () => {
//   //         clearInterval(pingInterval.current);
//   //         if (bybitSocket.current) {
//   //             bybitSocket.current.close();
//   //             bybitSocket.current = null;
//   //             console.log("🧹 Cleaned up Bybit Spot WebSocket");
//   //         }
//   //     };
//   // }, []);

//   // const sendMessage = (msg) => {
//   //     if (socket.current?.readyState === WebSocket.OPEN) {
//   //         socket.current.send(JSON.stringify(msg));
//   //     }
//   // };

//   return {
//     socket,
//     isConnected,
//   };
// }

//   //   ws.onopen = () => {
//   //     console.log('WebSocket connection opened');

//   //   ws.send(
//   //     JSON.stringify({
//   //       method: 'SUBSCRIBE',
//   //       params: ['btcusdt@ticker', 'ethusdt@ticker'],
//   //       id: 1
//   //     })
//   //   );
//   //   };

//   //   ws.onmessage = (event) => {
//   //     const data = JSON.parse(event.data);

//   //     if(data.result === null && data.id === 1) {
//   //       console.log("Subscribed successfully");
//   //       return;
//   //     }

//   //     if(data.e === "24hrTicker") {
//   //       console.log(data);
//   //     }
//   //   }

//   //   ws.onerror = (err) => {
//   //     console.error("WebSocket error:", err);
//   //   };

//   //   ws.onclose = () => {
//   //     console.log('WebSocket connection closed');
//   //   };

//   //   return () =>{
//   //     console.log("closing ws");
//   //     ws.close();
//   //   }

//   // }, []);

//   // const start = () => {
//   //   ws.send(
//   //     JSON.stringify({
//   //       method: 'SUBSCRIBE',
//   //       params: ['btcusdt@ticker', 'ethusdt@ticker'],
//   //       id: 1
//   //     })
//   //   );
//   // }
//   // const restart = () => {
//   //   ws.send(
//   //     JSON.stringify({
//   //       method: 'SUBSCRIBE',
//   //       params: ['btcusdt@ticker', 'ethusdt@ticker'],
//   //       id: 1
//   //     })
//   //   );
//   // }
//   // const stop = () => {
//   //   ws.send(
//   //     JSON.stringify({
//   //       method: 'UNSUBSCRIBE',
//   //       params: ['btcusdt@ticker', 'ethusdt@ticker'],
//   //       id: 1
//   //     })
//   //   );
//   // }

//   return (
//     <div>
//       <h1>Sample Socket</h1>
//       <div>
//         <button onClick={start}>click</button>
//         {/* <button onClick={restart}>restart</button>
//         <button onClick={stop}>stop</button> */}
//       </div>

//     </div>

//   );
// }
