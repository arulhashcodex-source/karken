import React, { useMemo, useRef, useState, useEffect } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
    Command,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandItem,
} from "@/components/ui/command";
import { useVirtualizer } from "@tanstack/react-virtual";

export default function VirtualizedPopoverCommand({
    data = [],
    value,
    onChange,
    renderItem,
    placeholder = "Search...",
    trigger,
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const parentRef = useRef(null);

    // Filter data
    const filtered = useMemo(() => {
        return data.filter((item) =>
            JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
        );
    }, [data, search]);

    // Virtualizer
    const rowVirtualizer = useVirtualizer({
        count: open ? filtered.length : 0,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 52,
        overscan: 4,
    });

    // Fix popover mount measurement
    useEffect(() => {
        if (open) {
            setTimeout(() => rowVirtualizer.measure(), 50);
        }
    }, [open]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                {trigger}
            </PopoverTrigger>

            <PopoverContent forceMount className="p-0">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder={placeholder}
                        value={search}
                        onValueChange={setSearch}
                    />

                    {filtered.length === 0 && <CommandEmpty>No results</CommandEmpty>}

                    <CommandList>
                        <div
                            ref={parentRef}
                            className="max-h-72 overflow-y-auto"
                            style={{ position: "relative" }}
                        >
                            <div
                                style={{
                                    height: rowVirtualizer.getTotalSize(),
                                    position: "relative",
                                }}
                            >
                                {rowVirtualizer.getVirtualItems().map((row) => {
                                    const item = filtered[row.index];

                                    return (
                                        <CommandItem
                                            key={row.index}
                                            onSelect={() => {
                                                onChange(item);
                                                setOpen(false);
                                            }}
                                            style={{
                                                position: "absolute",
                                                top: 0,
                                                left: 0,
                                                width: "100%",
                                                transform: `translateY(${row.start}px)`,
                                            }}
                                        >
                                            {renderItem(item, value)}
                                        </CommandItem>
                                    );
                                })}
                            </div>
                        </div>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
