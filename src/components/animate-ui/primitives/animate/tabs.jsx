'use client';;
import * as React from 'react';
import { motion } from 'motion/react';

import { Highlight, HighlightItem } from '@/components/animate-ui/primitives/effects/highlight';
import { getStrictContext } from '@/lib/get-strict-context';
import { Slot } from '@/components/animate-ui/primitives/animate/slot';
import { ChevronsLeft, ChevronsRight } from "lucide-react";

const [TabsProvider, useTabs] =
  getStrictContext('TabsContext');

function Tabs({
  defaultValue,
  value,
  onValueChange,
  children,
  ...props
}) {
  const [activeValue, setActiveValue] = React.useState(defaultValue);
  const triggersRef = React.useRef(new Map());
  const initialSet = React.useRef(false);
  const isControlled = value !== undefined;

  // scroll-btn
  const tabsListRef = React.useRef(null);
  const [isOverflowing, setIsOverflowing] = React.useState(false);

  React.useEffect(() => {
    const el = tabsListRef.current;
    if (!el) return;

    const check = () => {
      setIsOverflowing(el.scrollWidth > el.clientWidth);
    };

    check();

    const ro = new ResizeObserver(check);
    ro.observe(el);
    window.addEventListener("resize", check);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", check);
    };
  }, []);

  React.useEffect(() => {
    if (
      !isControlled &&
      activeValue === undefined &&
      triggersRef.current.size > 0 &&
      !initialSet.current
    ) {
      const firstTab = triggersRef.current.keys().next().value;
      if (firstTab !== undefined) {
        setActiveValue(firstTab);
        initialSet.current = true;
      }
    }
  }, [activeValue, isControlled]);

  const registerTrigger = React.useCallback((val, node) => {
    if (node) {
      triggersRef.current.set(val, node);
      if (!isControlled && activeValue === undefined && !initialSet.current) {
        setActiveValue(val);
        initialSet.current = true;
      }
    } else {
      triggersRef.current.delete(val);
    }
  }, [activeValue, isControlled]);

  const handleValueChange = React.useCallback((val) => {
    if (!isControlled) setActiveValue(val);
    else onValueChange?.(val);
  }, [isControlled, onValueChange]);

  return (
    <TabsProvider
      value={{
        activeValue: (value ?? activeValue),
        handleValueChange,
        registerTrigger,
        tabsListRef,
        isOverflowing,
      }}>
      <div data-slot="tabs" {...props}>
        {children}
      </div>
    </TabsProvider>
  );
}

function TabsHighlight({
  transition = { type: 'spring', stiffness: 200, damping: 25 },
  ...props
}) {
  const { activeValue } = useTabs();

  return (
    <Highlight
      data-slot="tabs-highlight"
      controlledItems
      value={activeValue}
      transition={transition}
      click={false}
      {...props} />
  );
}

// function TabsList(props) {
//   return <div role="tablist" data-slot="tabs-list" {...props} />;
// }
// function TabsList({ className = "", ...props }) {
//   return (
//     <div className="relative flex items-center">
//       <div
//         id="tabs-scroll"
//         role="tablist"
//         data-slot="tabs-list"
//         className={`
//           flex gap-2
//           overflow-x-auto
//           whitespace-nowrap
//           scroll-smooth
//           no-scrollbar
//           px-8
//           ${className}
//         `}
//         {...props}
//       />
//     </div>
//   );
// }

function TabsList({ className = "", ...props }) {
  const { tabsListRef, isOverflowing } = useTabs();

  return (
    <div className="relative flex items-center">
      {isOverflowing && <TabsScrollButtons direction="left" />}

      <div
        ref={tabsListRef}
        role="tablist"
        data-slot="tabs-list"
        className={`
          flex gap-2
          overflow-x-auto
          whitespace-nowrap
          scroll-smooth
          no-scrollbar
          px-8
          ${className}
        `}
        {...props}
      />

      {isOverflowing && <TabsScrollButtons direction="right" />}
    </div>
  );
}



function TabsHighlightItem(props) {
  return <HighlightItem data-slot="tabs-highlight-item" {...props} className="border-2 border-[var(--input)] rounded-lg p-0.5" />;
}

function TabsTrigger({
  ref,
  value,
  asChild = false,
  className = "",
  ...props
}) {
  const { activeValue, handleValueChange, registerTrigger } = useTabs();

  const localRef = React.useRef(null);
  React.useImperativeHandle(ref, () => localRef.current);

  React.useEffect(() => {
    registerTrigger(value, localRef.current);
    return () => registerTrigger(value, null);
  }, [value, registerTrigger]);

  const Component = asChild ? Slot : motion.button;

  return (
    <Component
      ref={localRef}
      data-slot="tabs-trigger"
      role="tab"
      onClick={() => handleValueChange(value)}
      data-state={activeValue === value ? 'active' : 'inactive'}
      className={`
        px-4 py-1.5 rounded-md text-sm transition-all
cursor-pointer
        data-[state=active]:bg-[image:var(--glass-bg)]
        data-[state=active]:border-[image:var(--glass-bg)]
        data-[state=active]:border-1
        data-[state=active]:text-foreground
        data-[state=active]:backdrop-blur-sm 
        data-[state=active]:shadow-md
        data-[state=inactive]:text-muted-foreground
        hover:bg-muted/40
        ${className}
      `}
      {...props} />
  );
}

function TabsContents({
  children,

  transition = {
    type: 'spring',
    stiffness: 300,
    damping: 30,
    bounce: 0,
    restDelta: 0.01,
  },

  ...props
}) {
  const { activeValue } = useTabs();
  const childrenArray = React.Children.toArray(children);
  const activeIndex = childrenArray.findIndex(child => React.isValidElement(child) &&
    typeof child.props === 'object' &&
    child.props !== null &&
    'value' in child.props &&
    child.props.value === activeValue);

  const containerRef = React.useRef(null);
  const itemRefs = React.useRef([]);
  const [height, setHeight] = React.useState(0);
  const roRef = React.useRef(null);

  const measure = React.useCallback((index) => {
    const pane = itemRefs.current[index];
    const container = containerRef.current;
    if (!pane || !container) return 0;

    const base = pane.getBoundingClientRect().height || 0;

    const cs = getComputedStyle(container);
    const isBorderBox = cs.boxSizing === 'border-box';
    const paddingY =
      (parseFloat(cs.paddingTop || '0') || 0) +
      (parseFloat(cs.paddingBottom || '0') || 0);
    const borderY =
      (parseFloat(cs.borderTopWidth || '0') || 0) +
      (parseFloat(cs.borderBottomWidth || '0') || 0);

    let total = base + (isBorderBox ? paddingY + borderY : 0);

    const dpr =
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    total = Math.ceil(total * dpr) / dpr;

    return total;
  }, []);

  React.useEffect(() => {
    if (roRef.current) {
      roRef.current.disconnect();
      roRef.current = null;
    }

    const pane = itemRefs.current[activeIndex];
    const container = containerRef.current;
    if (!pane || !container) return;

    setHeight(measure(activeIndex));

    const ro = new ResizeObserver(() => {
      const next = measure(activeIndex);
      requestAnimationFrame(() => setHeight(next));
    });

    ro.observe(pane);
    ro.observe(container);

    roRef.current = ro;
    return () => {
      ro.disconnect();
      roRef.current = null;
    };
  }, [activeIndex, childrenArray.length, measure]);

  React.useLayoutEffect(() => {
    if (height === 0 && activeIndex >= 0) {
      const next = measure(activeIndex);
      if (next !== 0) setHeight(next);
    }
  }, [activeIndex, height, measure]);

  return (
    <motion.div
      ref={containerRef}
      data-slot="tabs-contents"
      style={{ overflow: 'hidden' }}
      animate={{ height }}
      transition={transition}
      {...props}>
      <motion.div
        className="flex -mx-2"
        animate={{ x: activeIndex * -100 + '%' }}
        transition={transition}>
        {childrenArray.map((child, index) => (
          <div
            key={index}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            className="w-full shrink-0 px-2 h-full">
            {child}
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}

function TabsContent({
  value,
  style,
  asChild = false,
  ...props
}) {
  const { activeValue } = useTabs();
  const isActive = activeValue === value;

  const Component = asChild ? Slot : motion.div;

  return (
    <Component
      role="tabpanel"
      data-slot="tabs-content"
      inert={!isActive}
      style={{ overflow: 'hidden', ...style }}
      initial={{ filter: 'blur(0px)' }}
      animate={{ filter: isActive ? 'blur(0px)' : 'blur(4px)' }}
      exit={{ filter: 'blur(0px)' }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      {...props} />
  );
}


// function TabsScrollButtons() {
//   const scroll = (dir) => {
//     const el = document.getElementById("tabs-scroll");
//     if (!el) return;

//     el.scrollBy({
//       left: dir === "left" ? -120 : 120,
//       behavior: "smooth",
//     });
//   };

//   return (
//     <>
//       {/* Left */}
//       <button
//         onClick={() => scroll("left")}
//         className="absolute left-0 z-10 h-full px-2
//                    bg-gradient-to-r from-background to-transparent">
//         ◀
//       </button>

//       {/* Right */}
//       <button
//         onClick={() => scroll("right")}
//         className="absolute right-0 z-10 h-full px-2
//                    bg-gradient-to-l from-background to-transparent">
//         ▶
//       </button>
//     </>
//   );
// }

function TabsScrollButtons({ direction }) {
  const { tabsListRef } = useTabs();

  const scroll = () => {
    tabsListRef.current?.scrollBy({
      left: direction === "left" ? -120 : 120,
      behavior: "smooth",
    });
  };

  return (
    <button
      onClick={scroll}
      className={`
        absolute top-0 z-10 h-full px-2 cursor-pointer mb-2
        ${direction === "left" ? "left-[-20px] pr-8 bg-gradient-to-r  " : "right-[-20px] pl-8 bg-gradient-to-l"}
        from-background to-transparent
      `}
    >
      {direction === "left" ? <ChevronsLeft size={22} /> : <ChevronsRight size={22} />}
    </button>
  );
}


export { Tabs, TabsList, TabsHighlight, TabsHighlightItem, TabsTrigger, TabsContents, TabsContent, useTabs, TabsScrollButtons };
