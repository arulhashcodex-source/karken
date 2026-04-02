import { Bell, CircleX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { useNotifications } from "@/context/NotificationContext";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";
import noNotifications from "/images/no-notification.gif";

export default function NotificationPanel() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    clearAll,
    refreshNotifications,
  } = useNotifications();
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [expanded, setExpanded] = useState({});
  const navigate = useNavigate();

  // Map notification type + event to a navigation path
  const getNotificationLink = (type, event, referenceId) => {
    switch (type) {
      case "p2p":
        if (event === "post_created" || event === "post_cancelled") {
          return "/myads";
        }
        if (referenceId) {
          return `/orderdetail/${referenceId}`;
        }
        return "/order";
      case "support":
        return "/support";
      case "spot":
        return "/history";
      case "fund":
        return "/history";
      case "user":
        return "/security";
      default:
        return null;
    }
  };

  const handleNotificationClick = (notification) => {
    const link = getNotificationLink(
      notification.type,
      notification.event,
      notification.referenceId,
    );
    if (link) {
      markAsRead(notification.id);
      setNotifyOpen(false);
      navigate(link);
    }
  };

  // Fetch notifications only when the panel is opened
  const handleToggle = () => {
    if (!notifyOpen) {
      refreshNotifications();
    }
    setNotifyOpen((prev) => !prev);
  };

  // const NotificationItem = ({ title, desc, time, onRemove }) => (
  const NotificationItem = ({ title, desc, time, onRemove, onClick }) => (
    <div
      // className="relative group rounded-xl p-4 glass bg-muted hover:bg-muted/60 transition z-9999"
      className="relative group rounded-xl p-4 glass bg-muted hover:bg-muted/60 transition z-9999 cursor-pointer"
      onClick={onClick} // CLICK NOTIFICATION TO GO TO THAT PAGE
    >
      <div
        className="absolute right-2 cursor-pointer top-0 group/x"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
      >
        <div className="relative w-6 h-6 flex items-center justify-center">
          <CircleX
            size={16}
            className="absolute opacity-0 group-hover:opacity-100 group-hover/x:opacity-0 transition-all duration-200 cursor-pointer text-muted-foreground hover:text-white"
          />
          <span className="absolute text-xs text-muted-foreground opacity-0 group-hover/x:opacity-100 transition-all duration-200">
            Clear
          </span>
        </div>
      </div>

      <div className="flex justify-between pr-5">
        <p className="font-medium text-sm text-[var(--white)]">{title}</p>
        <span className="text-xs text-muted-foreground">{time}</span>
      </div>

      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{desc}</p>
    </div>
  );

  const groupedNotifications = useMemo(() => {
    const groups = {
      "P2P Trades": [],
      Wallet: [],
      Support: [],
      Account: [],
    };

    notifications.forEach((n) => {
      const formatted = {
        id: n._id,
        title: n.title,
        desc: n.message,
        time: formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }),
        isRead: n.isRead,
        rawDate: new Date(n.createdAt),
        type: n.type, //click to go page
        event: n.event, //click to go page
        referenceId: n.referenceId, //click to go page
      };

      if (n.type === "p2p") groups["P2P Trades"].push(formatted);
      else if (n.type === "spot") groups["Wallet"].push(formatted);
      else if (n.type === "support") groups["Support"].push(formatted);
      else groups["Account"].push(formatted);
    });

    // Filter out empty groups
    return Object.fromEntries(
      Object.entries(groups).filter(([_, items]) => items.length > 0),
    );
  }, [notifications]);

  const toggleSection = (key) => {
    setExpanded((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const totalNotifications = notifications.length;

  const removeNotification = (id) => {
    markAsRead(id);
  };

  const clearSection = (sectionName) => {
    // Find IDs in this section and mark as read
    const sectionItems = groupedNotifications[sectionName] || [];
    sectionItems.forEach((item) => {
      if (!item.isRead) markAsRead(item.id);
    });
  };

  return (
    <>
      <div
        className="relative bg-[var(--ring)] h-9 w-9 flex items-center justify-center rounded-full cursor-pointer"
        onClick={handleToggle}
      >
        <Bell className="h-4 w-4 " />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-semibold bg-red-500 text-white rounded-full">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </div>

      {createPortal(
        <AnimatePresence>
          {notifyOpen && (
            <>
              {/* Overlay */}
              <motion.div
                className="fixed inset-0 z-[1000]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setNotifyOpen(false)}
              />

              <motion.div
                className="fixed right-4 top-10 w-[340px] max-h-[90vh] overflow-y-auto rounded-2xl p-4  z-[1100]"
                initial={{ x: 80, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 80, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 25 }}
              >
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6">
                    <img
                      src={noNotifications}
                      alt="No notifications"
                      className="w-10 h-10 opacity-80"
                    />

                    <p className="text-xs text-muted-foreground mt-3">
                      No notifications yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {Object.entries(groupedNotifications).map(
                      ([section, items]) => {
                        if (!items.length) return null;

                        const isOpen = expanded[section];
                        const visibleItems = isOpen ? items : [];

                        return (
                          <div key={section}>
                            <div
                              className="group flex p-4 relative justify-between bg-muted items-center glass p-2 mb-2 cursor-pointer"
                              onClick={() => toggleSection(section)}
                              style={{
                                boxShadow: "0 5px 15px #acacac40",
                              }}
                            >
                              {/* <CircleX
                                                        size={16}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            clearSection(section);
                                                        }}
                                                        className="absolute right-1 top-0 opacity-0 group-hover:opacity-100 cursor-pointer text-[var(--white)] hover:text-muted-foreground transition"
                                                    /> */}

                              <div
                                className="absolute right-2 top-0 group/x"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="relative w-6 h-6 flex items-center justify-center">
                                  {/* X icon → show when box hover */}
                                  <CircleX
                                    size={16}
                                    onClick={() => clearSection(section)}
                                    className="absolute opacity-0 group-hover:opacity-100 group-hover/x:opacity-0 transition-all duration-200 cursor-pointer text-muted-foreground hover:text-[var(--white)]"
                                  />

                                  {/* Clear text → show when icon hover */}
                                  <span
                                    onClick={() => clearSection(section)}
                                    className="absolute text-xs text-muted-foreground opacity-0 group-hover/x:opacity-100 transition-all duration-200 "
                                  >
                                    Clear
                                  </span>
                                </div>
                              </div>

                              <div className="">
                                <p
                                  className={`text-md transition font-medium flex items-center gap-2 ${
                                    isOpen
                                      ? "!text-lg !font-bold text-[var(--white)]"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {section}
                                  {!isOpen && (
                                    <span className="text-xs bg-ring px-2 py-[2px] text-[var(--white)] rounded-md">
                                      {items.length}
                                    </span>
                                  )}
                                </p>
                                {!isOpen && (
                                  <div className="text-xs text-muted-foreground">
                                    you have {items.length} notifications
                                  </div>
                                )}
                              </div>

                              {items.length > 1 && (
                                // <div className="p-1 border border-muted-foreground  rounded-lg glass">
                                <button
                                  // onClick={() => toggleSection(section)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSection(section);
                                  }}
                                  className="text-xs text-primary cursor-pointer"
                                >
                                  {isOpen ? "Show Less" : "More"}
                                </button>
                                // </div>
                              )}
                            </div>

                            {/* <motion.div
                                                    layout
                                                    className="space-y-2 overflow-hidden"
                                                > */}
                            <motion.div
                              initial={false}
                              animate={{
                                height: isOpen ? "auto" : 0,
                                opacity: isOpen ? 1 : 0,
                              }}
                              transition={{
                                height: { duration: 0.35, ease: "easeInOut" },
                                opacity: { duration: 0.22 },
                                layout: { duration: 0.22 },
                              }}
                              style={{ overflow: "hidden" }}
                              // className="space-y-2 overflow-y-auto notifi-scroll pr-1"
                              className={`space-y-2 pb-2 pr-1 ${
                                isOpen && items.length > 3
                                  ? "overflow-y-auto notifi-scroll"
                                  : "overflow-hidden"
                              }`}

                              // style={{
                              //     maxHeight: isOpen
                              //         ? `${Math.min(items.length, 3) * 76}px`
                              //         : "auto",
                              // }}
                            >
                              <AnimatePresence mode="wait">
                                {visibleItems.map((n) => (
                                  <motion.div
                                    key={n.id}
                                    layout="position"
                                    initial={{
                                      opacity: 0,
                                      y: -10,
                                      scale: 0.95,
                                    }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{
                                      opacity: 0,
                                      y: -10,
                                      scale: 0.95,
                                      transition: {
                                        duration: 0.2,
                                        ease: "easeOut",
                                      },
                                    }}
                                    transition={{
                                      layout: { duration: 0.2 },
                                      type: "spring",
                                      stiffness: 350,
                                      damping: 30,
                                    }}
                                    style={{ overflow: "hidden" }}
                                  >
                                    <NotificationItem
                                      {...n}
                                      onRemove={() => removeNotification(n.id)}
                                      onClick={() => handleNotificationClick(n)} //click to go page
                                    />
                                  </motion.div>
                                ))}
                              </AnimatePresence>
                            </motion.div>
                          </div>
                        );
                      },
                    )}

                    {/* Clear All Button */}
                    <div className="pt-4 border-t border-t-muted-foreground mt-4 flex justify-center">
                      <button
                        onClick={clearAll}
                        className="w-1/4 shadow-lg text-center glass text-sm text-muted-foreground  hover:text-[var(--white)] cursor-pointer"
                        style={{
                          boxShadow: "0 5px 15px #acacac40",
                        }}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
