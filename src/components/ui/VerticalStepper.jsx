import { cn } from "../../lib/utils";
import { Check } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

// export const StepContent = ({ children, TransitionProps = {}, className = "" }) => {
//   // TransitionProps: expects at least { in: boolean, timeout?: number }
//   const { in: inProp = false, timeout = 250 } = TransitionProps;

//   const ref = useRef(null);
//   const [height, setHeight] = useState(inProp ? "auto" : "0px");
//   const [visible, setVisible] = useState(inProp);

//   // measure content height
//   const measure = () => {
//     if (!ref.current) return 0;
//     return ref.current.scrollHeight;
//   };

//   useEffect(() => {
//     if (inProp) {
//       // opening
//       const h = measure();
//       setHeight(`${h}px`);
//       setVisible(true);

//       // after transition, set height to auto so responsive children work
//       const t = setTimeout(() => {
//         setHeight("auto");
//       }, timeout);
//       return () => clearTimeout(t);
//     } else {
//       // closing: set to fixed height first (if auto), then to 0
//       const h = measure();
//       // if currently auto, force it to px so transition works
//       setHeight(`${h}px`);
//       // small delay to allow DOM update before collapse
//       requestAnimationFrame(() => {
//         setHeight("0px");
//       });

//       const t = setTimeout(() => {
//         setVisible(false);
//       }, timeout);
//       return () => clearTimeout(t);
//     }
//   }, [inProp, timeout]);

//   return (
//     // wrapper controls height + opacity transition
//     <div
//       className={`ml-1 mt-2 text-sm text-[var(--muted-foreground)] overflow-hidden transition-[height,opacity] duration-[${timeout}ms] ease-[cubic-bezier(.2,.8,.2,1)] ${className}`}
//       style={{
//         height: height,
//         opacity: inProp ? 1 : 0.0,
//       }}
//       aria-hidden={!inProp}
//     >
//       {/* inner content measured by ref */}
//       <div ref={ref} className="pt-2">
//         {visible || inProp ? children : null}
//       </div>
//     </div>
//   );
// };

// StepContent.displayName = "StepContent";


export const Stepper = ({ activeStep, children, orientation = "vertical", className }) => {
    const totalSteps = React.Children.count(children);
    return (
        <div
            className={cn(
                orientation === "vertical"
                    ? "flex flex-col gap-6"
                    : "flex items-center justify-between",
                className
            )}
        >
            {children.map((child, index) =>
                React.cloneElement(child, {
                    index,
                    activeStep,
                    totalSteps,
                    isActive: index === activeStep,
                    isCompleted: index < activeStep,
                    isOpen: activeStep >= index,
                })
            )}
        </div>
    );
};

// export const Step = ({
//   children,
//   index,
//   isActive,
//   isCompleted,
//   className,
// }) => {
//   return (
//     <div className={cn("flex gap-4", className)}>
//       {/* LEFT SIDE ICON */}
//       <div className="flex flex-col items-center">
//         <div
//           className={cn(
//             "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
//             isCompleted
//               ? "bg-[var(--success)] border-[var(--success)] text-white"
//               : isActive
//               ? "bg-[var(--primary)] border-[var(--primary)] text-white"
//               : "bg-[var(--muted)] border-[var(--border)] text-[var(--muted-foreground)]"
//           )}
//         >
//           {isCompleted ? <Check className="w-5 h-5" /> : index + 1}
//         </div>

//         {/* Connector line */}
//         <div
//           className={cn(
//             "flex-1 w-px mt-2",
//             index === children?.length - 1 ? "hidden" : "",
//             isCompleted ? "bg-[var(--success)]" : "bg-[var(--border)]"
//           )}
//         />
//       </div>

//       {/* RIGHT SIDE CONTENT */}
//       <div className="flex-1">
//         {children}
//       </div>
//     </div>
//   );
// };


export const Step = ({
    children,
    index,
    totalSteps,
    isActive,
    isCompleted,
    isOpen, // from Stepper
    className,
}) => {
    // Normalize children so we can find StepLabel and StepContent
    const childrenArray = React.Children.toArray(children);

    return (
        <div className={cn("flex gap-4", className)}>
            {/* ICON + CONNECTOR */}
            <div className="flex flex-col items-center">
                <div
                    className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                        isCompleted
                            ? "bg-[var(--success)] border-[var(--success)] text-white"
                            : isActive
                                ? "bg-[var(--primary)] border-[var(--primary)] text-white"
                                : "bg-[var(--muted)] border-[var(--border)] text-[var(--muted-foreground)]"
                    )}
                >
                    {isCompleted ? <Check className="w-5 h-5" /> : index + 1}
                </div>

                {index !== totalSteps - 1 && (
                    <div
                        className={cn(
                            "flex-1 w-px mt-2",
                            isCompleted ? "bg-[var(--success)]" : "bg-[var(--border)]"
                        )}
                    />
                )}
            </div>

            {/* CONTENT SIDE */}
            <div className="flex-1">
                {childrenArray.map((child) => {
                    if (!child) return null;

                    // identify by displayName or type name
                    const typeName = (child.type && (child.type.displayName || child.type.name)) || "";

                    // StepLabel always shown
                    if (typeName === "StepLabel") return child;

                    // StepContent: we inject isOpen if not provided and render it always
                    if (typeName === "StepContent") {
                        // preserve any TransitionProps passed directly to StepContent
                        const childProps = child.props || {};
                        // if user passed TransitionProps with `in`, prefer that;
                        // otherwise use isOpen from Stepper
                        const transitionProps = {
                            ...childProps.TransitionProps,
                        };
                        if (transitionProps.in === undefined) {
                            transitionProps.in = !!isOpen;
                        }

                        return React.cloneElement(child, {
                            TransitionProps: transitionProps,
                        });
                    }

                    // other children (rare) — render as-is
                    return child;
                })}
            </div>
        </div>
    );
};

Step.displayName = "Step";


export const StepLabel = ({ children }) => (
    <div className="text-[var(--foreground)] text-base font-semibold">
        {children}
    </div>
);

// export const StepContent = ({ children }) => (
//   <div className="ml-1 mt-2 text-sm text-[var(--muted-foreground)]">
//     {children}
//   </div>
// );



export const StepContent = ({ children, TransitionProps = {}, className = "" }) => {
    // TransitionProps: expects at least { in: boolean, timeout?: number }
    const { in: inProp = false, timeout = 250 } = TransitionProps;

    const ref = useRef(null);
    const [height, setHeight] = useState(inProp ? "auto" : "0px");
    const [visible, setVisible] = useState(inProp);

    // measure content height
    const measure = () => {
        if (!ref.current) return 0;
        return ref.current.scrollHeight;
    };

    useEffect(() => {
        if (inProp) {
            // opening
            const h = measure();
            setHeight(`${h}px`);
            setVisible(true);

            // after transition, set height to auto so responsive children work
            const t = setTimeout(() => {
                setHeight("auto");
            }, timeout);
            return () => clearTimeout(t);
        } else {
            // closing: set to fixed height first (if auto), then to 0
            const h = measure();
            // if currently auto, force it to px so transition works
            setHeight(`${h}px`);
            // small delay to allow DOM update before collapse
            requestAnimationFrame(() => {
                setHeight("0px");
            });

            const t = setTimeout(() => {
                setVisible(false);
            }, timeout);
            return () => clearTimeout(t);
        }
    }, [inProp, timeout]);

    return (
        // wrapper controls height + opacity transition
        <div
            className={` text-sm text-[var(--muted-foreground)] overflow-hidden transition-[height,opacity] duration-[${timeout}ms] ease-[cubic-bezier(.2,.8,.2,1)] ${className}`}
            style={{
                height: height,
                opacity: inProp ? 1 : 0.0,
            }}
            aria-hidden={!inProp}
        >
            {/* inner content measured by ref */}
            <div ref={ref} className="">
                {visible || inProp ? children : null}
            </div>
        </div>
    );
};

StepContent.displayName = "StepContent";

