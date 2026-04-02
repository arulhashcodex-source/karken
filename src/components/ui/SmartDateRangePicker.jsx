"use client"

import React, { useState } from "react"
// import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverTrigger,
    PopoverContent,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export default function SmartDateRangePicker({
    value,
    onChange,
    placeholder = "Select Date Range",
    className = "",
    disablePast = true,
}) {
    const [range, setRange] = useState(value)
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-GB")
    }

    const handleApply = () => {
        if (range?.from && range?.to) {
            onChange?.(range)
        }
    }

    return (
        <Popover modal>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "h-9 w-full rounded-md border bg-transparent px-3 text-sm",
                        className
                    )}
                >
                    {range?.from ? (
                        range.to ? (
                            <>
                                {formatDate(range.from)} – {formatDate(range.to)}
                            </>
                        ) : (
                            formatDate(range.from)
                        )
                    ) : (
                        placeholder
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-60" />
                </Button>
            </PopoverTrigger>

            <PopoverContent
                align="start"
                side="bottom"
                sideOffset={8}
                className="z-50 rounded-xl border bg-white dark:bg-neutral-900 shadow-xl"
                disableMatchWidth

            >
                <Calendar
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    disabled={disablePast ? { before: new Date() } : undefined}
                    numberOfMonths={1}
                    initialFocus
                />

                <div className="flex justify-end gap-2 p-3 border-t">
                    <Button variant="ghost" onClick={() => setRange(undefined)}>
                        Cancel
                    </Button>
                    <Button
                        className="bg-emerald-400 text-black"
                        disabled={!range?.from || !range?.to}
                        onClick={handleApply}
                    >
                        Apply
                    </Button>
                </div>
            </PopoverContent>
        </Popover>

    )
}
