import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  Phone,
  MessageSquare,
  MoreHorizontal,
  Send,
  PcCase, ArrowBigLeft,ArrowBigLeftDash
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
import { toast } from "sonner";
import {
  createTicket,
  getAllTicketsByUserId,
  getTicketById,
  sendMessageToTicket,
} from "../serviceApi/RegisterApi";
import { useTicketSocket } from "../hooks/useTicketSocket";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ticketSchema } from "../components/validators/authValidatos";
import { TypingText } from "../components/animate-ui/primitives/texts/typing";

export default function MessagingPage() {
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState("");
  const [openTicket, setOpenTicket] = useState(false);
  const [ticketCreated, setTicketCreated] = useState(false);
  const [chatList, setChatList] = useState([]);

  const location = useLocation();

  const {
    register: ticket,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ticketSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      title: location.state?.title || "",
      reason: location.state?.reason || "",
    }
  });

  useEffect(() => {
    if (location.state?.title || location.state?.reason) {
      setOpenTicket(true);
      reset({
        title: location.state.title || "",
        reason: location.state.reason || "",
      });
    }
  }, [location.state, reset]);

  const mapTicket = (ticket) => ({
    id: ticket._id,
    name: ticket.title,
    reason: ticket.reason,
    messages: ticket.messages || [],
    ticketNumber: ticket.ticketNumber,
    status: ticket.status,
  });

  const appendMessageIfNotExists = (messages = [], newMsg) => {
    const exists = messages.some((m) => m._id === newMsg._id);
    return exists ? messages : [...messages, newMsg];
  };


  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await getAllTicketsByUserId();
      if (!res.data.success) return;

      const tickets = res.data.result.map(mapTicket);
      setChatList(tickets);

      if (tickets.length) {
        setSelectedChat(tickets[0]);
        setTicketCreated(true);
      }
    } catch (err) {
      console.error("Failed to load tickets:", err);
      toast.error("Failed to load tickets");
    }
  };


  const { onReceiveMessage, offReceiveMessage } = useTicketSocket(
    selectedChat?.id
  );

  useEffect(() => {
    if (!selectedChat) return;

    const handleIncomingMessage = ({ support_id, message }) => {
      if (support_id !== selectedChat.id) return;

      setSelectedChat((prev) => ({
        ...prev,
        messages: appendMessageIfNotExists(prev.messages, message),
      }));

      setChatList((prev) =>
        prev.map((chat) =>
          chat.id === support_id
            ? {
                ...chat,
                messages: appendMessageIfNotExists(chat.messages, message),
              }
            : chat
        )
      );
    };

    onReceiveMessage(handleIncomingMessage);
    return () => offReceiveMessage(handleIncomingMessage);
  }, [selectedChat, onReceiveMessage, offReceiveMessage]);


  const sendMessage = async () => {
    if (!message.trim() || !selectedChat) return;

    try {
      const res = await sendMessageToTicket(selectedChat.id, message);
      if (!res.data.success) return;

      const newMessage = res.data.result;

      setSelectedChat((prev) => ({
        ...prev,
        messages: appendMessageIfNotExists(prev.messages, newMessage),
      }));

      setChatList((prev) =>
        prev.map((chat) =>
          chat.id === selectedChat.id
            ? {
                ...chat,
                messages: appendMessageIfNotExists(chat.messages, newMessage),
              }
            : chat
        )
      );

      setMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
      toast.error("Failed to send message");
    }
  };

  const loadTicket = async (ticketId) => {
    try {
      const res = await getTicketById(ticketId);
      if (res.data.success) {
        setSelectedChat(mapTicket(res.data.result));
      }
    } catch (err) {
      console.error("Failed to load ticket:", err);
      toast.error("Failed to load ticket");
    }
  };

  const handleCreateTicket = async (data) => {
    try {
      const res = await createTicket({
        title: data.title,
        reason: data.reason,
      });

      if (!res.data.success) {
        toast.error(res.data.message || "Failed to create ticket");
        return;
      }

      const newChat = mapTicket(res.data.result);

      setChatList((prev) => [newChat, ...prev]);
      setSelectedChat(newChat);
      setTicketCreated(true);

      setOpenTicket(false);
      reset();

      toast.success(res.data.message || "Ticket created successfully");
    } catch (err) {
      console.error("Failed to create ticket:", err);
      const errorMsg = err.response?.data?.message || err.message || "Failed to create ticket";
      toast.error(errorMsg);
    }
  };

  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [selectedChat?.messages])

  // mobile-responsive-start

  const [mobileView, setMobileView] = useState("list");
 


  return (
    <div className="h-[90vh] p-2 md:p-6">
      <div
        className={`
      h-full transition-all
      ${ticketCreated ? "md:grid md:grid-cols-12 md:gap-4" : ""}
    `}
      >

        <div
          className={`
    rounded-xl transition-all h-full
    ${mobileView === "chat" ? "hidden" : "block"}
    md:block md:col-span-5
  `}
        >

        <div className="h-full flex flex-row">
          <Zoom
            initialScale={0.65}
            scale={1}
            delay={200}
            className="flex-1 h-full flex flex-row w-full"
          >
            <Card className="flex-1">
              <div className="flex justify-between items-center p-2 border-b">
                <div className="p-1 font-semibold ">Chats</div>
                <div
                  onClick={() => setOpenTicket(true)}
                  className="cursor-pointer"
                >
                  <img
                    width="32"
                    height="32"
                    src="https://img.icons8.com/fluency/48/google-chat.png"
                    alt="google-chat"
                  />
                </div>
              </div>
              <div className="p-2">
                <Input type="search" placeholder="Search..." className="p-4" />
              </div>
                <div className="h-[60vh] overflow-scroll scrollbar-none">

              <ScrollArea className="h-full">
                {chatList.map((chat) => (
                  <div
                    key={chat.id}
                    onClick={() => {
                      loadTicket(chat.id);
                      setMobileView("chat"); 
                    }}
                    className={`flex gap-3 p-3 cursor-pointer border-l-4 ${
                      selectedChat?.id === chat.id
                        ? "bg-muted border-[var(--primary)]"
                        : "border-transparent hover:bg-muted/50"
                    }`}
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarFallback>
                        {chat.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {chat.name.length > 20
                          ? chat.name.slice(0, 20) + "..."
                          : chat.name}
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {(
                          chat.messages?.at(-1)?.text ||
                          chat.reason ||
                          "No messages yet"
                        ).length > 30
                          ? (
                              chat.messages?.at(-1)?.text ||
                              chat.reason ||
                              "No messages yet"
                            ).slice(0, 30) + "..."
                          : chat.messages?.at(-1)?.text ||
                            chat.reason ||
                            "No messages yet"}
                      </div>
                    </div>
                  </div>
                ))}
                {chatList.length === 0 && (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    No tickets yet
                  </div>
                )}
              </ScrollArea>
              </div>
            </Card>
          </Zoom>
        </div>
      </div>

      {ticketCreated && (
        <>
            <div
              className={`
    rounded-xl flex flex-col overflow-hidden
    ${mobileView === "list" ? "hidden" : "flex"}
    md:flex md:col-span-7
  `}
            >
            <div className="h-full flex flex-row">
              <Zoom
                initialScale={0.7}
                scale={1}
                delay={250}
                className="flex-1 h-full flex flex-row w-full"
              >
                <Card className="w-full">
                  <div className="flex items-center gap-4 p-4 border-b">
                      <button
                        className="md:hidden"
                        onClick={() => setMobileView("list")}
                      >
                        {/* <ArrowBigLeft/> */}
                        <ArrowBigLeftDash />
                                              </button>
                    <div className="font-semibold">{selectedChat?.name}</div>
                    {/* <MoreHorizontal className="h-5 w-5 text-muted-foreground" /> */}
                  </div>
                  <div className="h-[60vh] overflow-scroll scrollbar-none">
                  <ScrollArea className="flex-1 p-4">
                      <div className="flex flex-col gap-3">

                    {!selectedChat?.messages ||
                    selectedChat.messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-sm">
                        <MessageSquare className="mb-2 h-6 w-6" />
                        No Messages Yet
                        <div>Be the first one who says "Hi"</div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedChat.messages.map((msg, i) => (
                          <div
                            key={i}
                            className={`flex ${
                              msg.from === "user"
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[70%] px-4 py-2 text-sm rounded-2xl  ${
                                msg.from === "user"
                                  ? "bg-primary text-black rounded-br-none"
                                  : "bg-muted rounded-bl-none"
                              }`}
                            >
                              {msg.text}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                      <div ref={bottomRef} />
                       </div>
                  </ScrollArea>
                  </div>

                  <div className="border-t p-3 flex items-center justify-center gap-2">
                    <Input
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write message..."
                      onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    />
                    <Button
                      size="icon"
                      className="bg-primary hover:opacity-90 text-black"
                      onClick={sendMessage}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              </Zoom>
            </div>
          </div>

          {/* <div className="col-span-3 rounded-xl   space-y-4">
                        <div className="h-full flex flex-row">
                            <Zoom
                                initialScale={0.55}
                                scale={1}
                                delay={300}
                                className="flex-1 h-full flex flex-row w-full"
                            >
                                <Card className="w-full flex-1 p-4">

                                    <div className="flex flex-col items-center gap-2">
                                        <Avatar className="h-14 w-14">
                                            <AvatarFallback>
                                                {selectedChat.name
                                                    .split(" ")
                                                    .map((n) => n[0])
                                                    .join("")}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className="font-semibold">{selectedChat.name}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {selectedChat.gender}, {selectedChat.age}
                                        </div>
                                    </div>

                                    <Button variant="secondary" className="w-full">
                                        <Phone className="h-4 w-4 mr-2" /> Call
                                    </Button>

                                    <div className="text-sm space-y-2">
                                        <div>
                                            <div className="text-muted-foreground">Phone</div>
                                            <div>{selectedChat.phone}</div>
                                        </div>
                                        <div>
                                            <div className="text-muted-foreground">Email</div>
                                            <div>{selectedChat.email}</div>
                                        </div>
                                        <div>
                                            <div className="text-muted-foreground">Address</div>
                                            <div className="text-xs">{selectedChat.address}</div>
                                        </div>
                                    </div>
                                </Card>
                            </Zoom>
                        </div>
                    </div> */}
        </>
      )}
      <Dialog open={openTicket} onOpenChange={setOpenTicket}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Ticket</DialogTitle>
          </DialogHeader>
<DialogBody>
          <div>
            <form onSubmit={handleSubmit(handleCreateTicket)}>
            <div className="input_box mb-5 mt-2">
              <label className="text-lg text-muted-foreground">Title</label>
              <Input
                type="text"
                placeholder="Enter ticket title"
                className="mt-2"
                {...ticket("title")}
              />
              {errors.title && (
                <TypingText
                  duration={50}
                  text={errors.title.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div>

            <div>
              <label className="text-lg text-muted-foreground">Reason</label>
              <Textarea
                placeholder="Enter your reason..."
                className="mt-2 min-h-[120px]"
                {...ticket("reason")}
              />
              {errors.reason && (
                <TypingText
                  duration={50}
                  text={errors.reason.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div>
            <div className="flex justify-center mt-5">
              <Button
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </Button>
            </div>
            </form>
          </div>
          </DialogBody>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}













// import React, { useState, useEffect } from "react";
// import {
//   Phone,
//   MessageSquare,
//   MoreHorizontal,
//   Send,
//   PcCase,
// } from "lucide-react";

// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import {
//   Dialog,
//   DialogContent,
//   DialogTrigger,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/animate-ui/components/radix/dialog";
// import { Textarea } from "@/components/ui/textarea";
// import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
// import { toast } from "sonner";
// import {
//   createTicket,
//   getAllTicketsByUserId,
//   getTicketById,
//   sendMessageToTicket,
// } from "../serviceApi/RegisterApi";
// import { useTicketSocket } from "../hooks/useTicketSocket";

// export default function MessagingPage() {
//   const [selectedChat, setSelectedChat] = useState(null);
//   const [message, setMessage] = useState("");
//   const [openTicket, setOpenTicket] = React.useState(false);
//   const [ticketCreated, setTicketCreated] = useState(false);
//   const [ticketTitle, setTicketTitle] = useState("");
//   const [ticketReason, setTicketReason] = useState("");
//   // const [ticketChat, setTicketChat] = useState([]);
//   const [chatList, setChatList] = useState([]);

//   // Load tickets on mount
//   useEffect(() => {
//     fetchTickets();
//   }, []);

//   // Initialize socket for the selected chat
//   const { isConnected, onReceiveMessage, offReceiveMessage } = useTicketSocket(
//     selectedChat?.id
//   );

//   // Listen for incoming messages via socket
//   useEffect(() => {
//     if (!selectedChat) return;

//     const handleNewMessage = (data) => {
//       console.log(' Received socket message:', data);
//       const { ticketId, message: incomingMessage } = data;
      
//       // Only update if it's for the current ticket
//       if (ticketId === selectedChat.id) {
//         setSelectedChat((prev) => {
//           if (!prev) return prev;
          
//           // Prevent duplicates by checking _id
//           // const messageExists = prev.messages?.some(m => m._id === incomingMessage._id);
//           // if (messageExists) {
//           //   console.log(' Message already exists, skipping UI update');
//           //   return prev;
//           // }

//           return {
//             ...prev,
//             messages: [...(prev.messages || []), incomingMessage],
//           };
//         });

//         // Also update in chat list
//         setChatList((prev) =>
//           prev.map((chat) => {
//             if (chat.id === ticketId) {
//                const messageExists = chat.messages?.some(m => m._id === incomingMessage._id);
//                if (messageExists) return chat;
//                return { ...chat, messages: [...(chat.messages || []), incomingMessage] };
//             }
//             return chat;
//           })
//         );
//       }
//     };

//     onReceiveMessage(handleNewMessage);

//     return () => {
//       offReceiveMessage(handleNewMessage);
//     };
//   }, [selectedChat, onReceiveMessage, offReceiveMessage]);

//   const fetchTickets = async () => {
//     try {
//       const res = await getAllTicketsByUserId();
//       if (res.data.success) {
//         const tickets = res.data.result.map((t) => ({
//           id: t._id,
//           name: t.title,
//           reason: t.reason,
//           messages: t.messages || [],
//           ticketNumber: t.ticketNumber,
//           status: t.status,
//         }));
//         setChatList(tickets);
//         if (tickets.length > 0) {
//           setSelectedChat(tickets[0]);
//           setTicketCreated(true);
//         }
//       }
//     } catch (error) {
//       console.error("Failed to load tickets:", error);
//       toast.error("Failed to load tickets");
//     }
//   };

//   const sendMessage = async () => {
//     if (!message.trim() || !selectedChat) return;

//     try {
//       const res = await sendMessageToTicket(selectedChat.id, message);
//       if (res.data.success) {
//         const newMessage = res.data.result;

//         const updatedChat = {
//           ...selectedChat,
//           messages: [...(selectedChat.messages || []), newMessage],
//         };

//         // update chat list
//         setChatList((prev) =>
//           prev.map((chat) =>
//             chat.id === selectedChat.id ? updatedChat : chat,
//           ),
//         );

//         // update selected chat
//         setSelectedChat(updatedChat);

//         setMessage("");
//       }
//     } catch (error) {
//       console.error("Failed to send message:", error);
//       toast.error("Failed to send message");
//     }
//   };

//   return (
//     <div
//       className={`h-[90vh] grid gap-4 p-6 transition-all ${ticketCreated ? "grid-cols-12 h-full" : "grid-cols-1 place-items-center"}`}
//     >
//       <div
//         className={` rounded-xl  transition-all ${ticketCreated ? "col-span-3 h-full" : "w-[360px] h-[300px]"}`}
//       >
//         <div className="h-full flex flex-row">
//           <Zoom
//             initialScale={0.65}
//             scale={1}
//             delay={200}
//             className="flex-1 h-full flex flex-row w-full"
//           >
//             <Card className="flex-1">
//               <div className="flex justify-between items-center p-2 border-b">
//                 <div className="p-1 font-semibold ">Chats</div>
//                 {/* <PcCase /> */}
//                 <div
//                   onClick={() => setOpenTicket(true)}
//                   className="cursor-pointer"
//                 >
//                   <img
//                     width="32"
//                     height="32"
//                     src="https://img.icons8.com/fluency/48/google-chat.png"
//                     alt="google-chat"
//                   />
//                 </div>
//               </div>
//               <div className="p-2">
//                 <Input type="search" placeholder="Search..." className="p-4" />
//               </div>

//               <ScrollArea className="h-full">
//                 {chatList.map((chat) => (
//                   <div
//                     key={chat.id}
//                     onClick={async () => {
//                       try {
//                         const res = await getTicketById(chat.id);
//                         if (res.data.success) {
//                           const ticket = res.data.result;
//                           setSelectedChat({
//                             id: ticket._id,
//                             name: ticket.title,
//                             reason: ticket.reason,
//                             messages: ticket.messages || [],
//                             ticketNumber: ticket.ticketNumber,
//                             status: ticket.status,
//                           });
//                         }
//                       } catch (error) {
//                         console.error("Failed to load ticket:", error);
//                         toast.error("Failed to load ticket");
//                       }
//                     }}
//                     className={`flex gap-3 p-3 cursor-pointer border-l-4 ${
//                       selectedChat?.id === chat.id
//                         ? "bg-muted border-[var(--primary)]"
//                         : "border-transparent hover:bg-muted/50"
//                     }`}
//                   >
//                     <Avatar className="h-9 w-9">
//                       <AvatarFallback>
//                         {chat.name
//                           .split(" ")
//                           .map((n) => n[0])
//                           .join("")}
//                       </AvatarFallback>
//                     </Avatar>

//                     <div className="min-w-0">
//                       <div className="text-sm font-medium truncate">
//                         {chat.name.length > 20
//                           ? chat.name.slice(0, 20) + "..."
//                           : chat.name}
//                       </div>

//                       <div className="text-xs text-muted-foreground">
//                         {(
//                           chat.messages?.at(-1)?.text ||
//                           chat.reason ||
//                           "No messages yet"
//                         ).length > 30
//                           ? (
//                               chat.messages?.at(-1)?.text ||
//                               chat.reason ||
//                               "No messages yet"
//                             ).slice(0, 30) + "..."
//                           : chat.messages?.at(-1)?.text ||
//                             chat.reason ||
//                             "No messages yet"}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//                 {chatList.length === 0 && (
//                   <div className="p-6 text-center text-sm text-muted-foreground">
//                     No tickets yet
//                   </div>
//                 )}
//               </ScrollArea>
//             </Card>
//           </Zoom>
//         </div>
//       </div>

//       {ticketCreated && (
//         <>
//           <div className="col-span-6 rounded-xl flex flex-col overflow-hidden">
//             <div className="h-full flex flex-row">
//               <Zoom
//                 initialScale={0.7}
//                 scale={1}
//                 delay={250}
//                 className="flex-1 h-full flex flex-row w-full"
//               >
//                 <Card className="w-full">
//                   {/* Header */}
//                   <div className="flex items-center justify-between p-4 border-b">
//                     <div className="font-semibold">{selectedChat?.name}</div>
//                     <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
//                   </div>

//                   {/* Messages */}
//                   <ScrollArea className="flex-1 p-4">
//                     {!selectedChat?.messages ||
//                     selectedChat.messages.length === 0 ? (
//                       <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-sm">
//                         <MessageSquare className="mb-2 h-6 w-6" />
//                         No Messages Yet
//                         <div>Be the first one who says "Hi"</div>
//                       </div>
//                     ) : (
//                       <div className="space-y-3">
//                         {selectedChat.messages.map((msg, i) => (
//                           <div
//                             key={i}
//                             className={`flex ${
//                               msg.from === "user"
//                                 ? "justify-end"
//                                 : "justify-start"
//                             }`}
//                           >
//                             <div
//                               className={`max-w-[70%] px-4 py-2 text-sm rounded-2xl  ${
//                                 msg.from === "user"
//                                   ? "bg-primary text-black rounded-br-none"
//                                   : "bg-muted rounded-bl-none"
//                               }`}
//                             >
//                               {msg.text}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </ScrollArea>

//                   {/* Input */}
//                   <div className="border-t p-3 flex gap-2">
//                     <Input
//                       value={message}
//                       onChange={(e) => setMessage(e.target.value)}
//                       placeholder="Write message..."
//                       onKeyDown={(e) => e.key === "Enter" && sendMessage()}
//                     />
//                     <Button
//                       size="icon"
//                       className="bg-primary hover:opacity-90 text-black"
//                       onClick={sendMessage}
//                     >
//                       <Send className="h-4 w-4" />
//                     </Button>
//                   </div>
//                 </Card>
//               </Zoom>
//             </div>
//           </div>

//           {/* <div className="col-span-3 rounded-xl   space-y-4">
//                         <div className="h-full flex flex-row">
//                             <Zoom
//                                 initialScale={0.55}
//                                 scale={1}
//                                 delay={300}
//                                 className="flex-1 h-full flex flex-row w-full"
//                             >
//                                 <Card className="w-full flex-1 p-4">

//                                     <div className="flex flex-col items-center gap-2">
//                                         <Avatar className="h-14 w-14">
//                                             <AvatarFallback>
//                                                 {selectedChat.name
//                                                     .split(" ")
//                                                     .map((n) => n[0])
//                                                     .join("")}
//                                             </AvatarFallback>
//                                         </Avatar>

//                                         <div className="font-semibold">{selectedChat.name}</div>
//                                         <div className="text-xs text-muted-foreground">
//                                             {selectedChat.gender}, {selectedChat.age}
//                                         </div>
//                                     </div>

//                                     <Button variant="secondary" className="w-full">
//                                         <Phone className="h-4 w-4 mr-2" /> Call
//                                     </Button>

//                                     <div className="text-sm space-y-2">
//                                         <div>
//                                             <div className="text-muted-foreground">Phone</div>
//                                             <div>{selectedChat.phone}</div>
//                                         </div>
//                                         <div>
//                                             <div className="text-muted-foreground">Email</div>
//                                             <div>{selectedChat.email}</div>
//                                         </div>
//                                         <div>
//                                             <div className="text-muted-foreground">Address</div>
//                                             <div className="text-xs">{selectedChat.address}</div>
//                                         </div>
//                                     </div>
//                                 </Card>
//                             </Zoom>
//                         </div>
//                     </div> */}
//         </>
//       )}
//       <Dialog open={openTicket} onOpenChange={setOpenTicket}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Create Ticket</DialogTitle>
//           </DialogHeader>

//           <div>
//             <div className="input_box mb-5 mt-2">
//               <lable className="text-lg text-muted-foreground">Title</lable>
//               <Input
//                 type="text"
//                 placeholder="Enter ticket title"
//                 value={ticketTitle}
//                 onChange={(e) => setTicketTitle(e.target.value)}
//                 className="mt-2"
//               />
//             </div>

//             <div>
//               <label className="text-lg text-muted-foreground">Reason</label>
//               <Textarea
//                 placeholder="Enter your reason..."
//                 value={ticketReason}
//                 onChange={(e) => setTicketReason(e.target.value)}
//                 className="mt-2 min-h-[120px]"
//               />
//             </div>
//             <div className="flex justify-center mt-5">
//               <Button
//                 onClick={async () => {
//                   if (!ticketTitle.trim() || !ticketReason.trim()) return;

//                   try {
//                     const res = await createTicket({
//                       title: ticketTitle,
//                       reason: ticketReason,
//                     });

//                     if (res.data.success) {
//                       const ticket = res.data.result;
//                       const newChat = {
//                         id: ticket._id,
//                         name: ticket.title,
//                         reason: ticket.reason,
//                         messages: ticket.messages || [],
//                         ticketNumber: ticket.ticketNumber,
//                         status: ticket.status,
//                       };

//                       // add to left chat list
//                       setChatList((prev) => [newChat, ...prev]);

//                       // select this chat
//                       setSelectedChat(newChat);

//                       setTicketCreated(true);
//                       setOpenTicket(false);
//                       setTicketTitle("");
//                       setTicketReason("");

//                       toast.success("Ticket created successfully");
//                     }
//                   } catch (error) {
//                     console.error("Failed to create ticket:", error);
//                     toast.error("Failed to create ticket");
//                   }
//                 }}
//               >
//                 Submit
//               </Button>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }
