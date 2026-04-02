import React from "react";
import { Button } from "@/components/ui/button";
import { Check, Circle, Dot } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * steps = [
 *  { id: 1, title: "Step 1", description: "desc" }
 * ]
 */

export function Stepper({ steps, activeStep, onStepChange, orientation = "vertical" }) {
    return (
        <div
            className={cn(
                "w-full",
                orientation === "vertical"
                    ? "flex flex-col gap-10"
                    : "flex items-center"
            )}
        >
            {steps.map((item, index) => {
                const state =
                    activeStep > item.id
                        ? "completed"
                        : activeStep === item.id
                            ? "active"
                            : "inactive";

                return (
                    <div
                        key={item.id}
                        onClick={() => onStepChange?.(item.id)}
                        className={cn(
                            "relative flex gap-6 cursor-pointer",
                            orientation === "vertical" ? "items-start" : "items-center"
                        )}
                    >
                        {/* Line */}
                        {index !== steps.length - 1 && (
                            <div
                                className={cn(
                                    orientation === "vertical"
                                        ? "absolute left-[18px] top-[38px] h-[105%] w-0.5"
                                        : "h-0.5 w-10",
                                    state === "completed" ? "bg-primary" : "bg-muted"
                                )}
                            />
                        )}

                        {/* Circle */}
                        <div
                            className={cn(
                                "z-10 flex h-10 w-10 items-center justify-center rounded-full transition",
                                state === "completed" && "bg-primary text-white",
                                state === "active" && "border-2 border-primary text-primary",
                                state === "inactive" && "border border-muted text-muted-foreground"
                            )}
                        >
                            {state === "completed" && <Check size={18} />}
                            {state === "active" && <Circle size={18} />}
                            {state === "inactive" && <Dot size={18} />}
                        </div>

                        {/* Text */}
                        <div className="flex flex-col gap-1">
                            <span className={cn("text-sm font-semibold", state === "active" && "text-primary")}>
                                {item.title}
                            </span>
                            {item.description && (
                                <span className="text-xs text-muted-foreground">
                                    {item.description}
                                </span>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

