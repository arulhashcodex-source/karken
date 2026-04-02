import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { subDays } from "date-fns";

function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768.98);

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768.98);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return isMobile;
}

export function MonthRangePicker({ value, onChange }) {
  const [range, setRange] = React.useState(value);

  React.useEffect(() => {
    setRange(value);
  }, [value]);

  React.useEffect(() => {
    onChange?.(range);
  }, [range]);

  const isMobile = useIsMobile();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="h-12 w-full justify-start items-center rounded-xl border bg-background px-3 text-left font-normal"
        >
          <span className="flex items-center justify-around gap-2 w-full">
            {range?.from && range?.to ? (
              <>
                {format(range.from, "yyyy-MM-dd")}
                <span className="mx-1">→</span>
                {format(range.to, "yyyy-MM-dd")}
              </>
            ) : (
              "Select month"
            )}

            <CalendarIcon className="ml-auto h-5 w-5 opacity-60" />
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        matchTriggerWidth={false}
        sideOffset={8}
        className="z-50 w-auto rounded-2xl border bg-card p-4 shadow-2xl"
      >
        {/* <Calendar
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    numberOfMonths={2}
                    showOutsideDays={false}
                    className="rounded-xl bg-card"
                    classNames={{
                        months: "flex gap-10",
                        month: "space-y-4",
                        caption:
                            "relative flex justify-center items-center",
                        caption_label:
                            "text-sm font-semibold",
                        nav:
                            "absolute inset-x-0 flex justify-between px-2",
                        nav_button:
                            "h-7 w-7 bg-muted rounded-md hover:bg-accent",
                        table: "w-full border-collapse",
                        head_row: "flex justify-between",
                        head_cell:
                            "w-9 text-xs text-muted-foreground font-medium",
                        row: "flex w-full justify-between mt-2",
                        cell:
                            "relative h-9 w-9 text-center text-sm",
                        day:
                            "h-9 w-9 rounded-md hover:bg-accent",
                        day_selected:
                            "bg-yellow-500 text-black",
                        day_range_middle:
                            "bg-yellow-500/20 text-yellow-500",
                        day_today:
                            "border border-yellow-500",
                    }}
                /> */}

        {/* <Calendar
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    numberOfMonths={2}
                    showOutsideDays={false}
                    className="rounded-xl bg-card"
                    classNames={{
                        months: "flex gap-12",
                        month: "w-[280px] space-y-4",
                        caption: "relative flex justify-center items-center",
                        caption_label: "text-sm font-semibold",
                        nav: "absolute inset-x-0 flex justify-between px-3",
                        nav_button:
                            "h-7 w-7 rounded-md bg-muted hover:bg-accent",
                        table: "w-full",
                        head_row: "flex justify-between",
                        head_cell:
                            "w-9 text-xs text-muted-foreground font-medium",
                        row: "flex w-full justify-between mt-2",
                        cell: "h-9 w-9 text-center text-sm",
                        day: "h-9 w-9 rounded-md hover:bg-accent",
                        day_selected:
                            "bg-yellow-500 text-black hover:bg-yellow-500",
                        day_range_middle:
                            "bg-yellow-500/20 text-yellow-500",
                        day_today:
                            "border border-yellow-500",
                    }}
                /> */}

        {/* <Calendar
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    numberOfMonths={2}
                    showOutsideDays={false}
                    className="rounded-xl bg-card"
                    classNames={{
                        months: "flex gap-12",
                        month: "w-[280px] space-y-4",
                        caption: "relative flex justify-center items-center",
                        caption_label: "text-sm font-semibold",
                        nav: "absolute inset-x-0 flex justify-between px-3",
                        nav_button:
                            "h-7 w-7 rounded-md bg-muted hover:bg-accent",
                        table: "w-full",
                        head_row: "flex justify-between",
                        head_cell:
                            "w-9 text-xs text-muted-foreground font-medium",
                        row: "flex w-full justify-between mt-2",
                        cell: "relative h-9 w-9 p-0",
                        day: "h-9 w-9 flex items-center justify-center transition-colors duration-200 ease-out hover:bg-accent",
                        day_selected:
                            "bg-yellow-500 text-black rounded-md transition-all duration-200",
                        day_range_middle:
                            "bg-yellow-500/20 text-yellow-500 rounded-md transition-all duration-200",
                        day_today:
                            "border border-yellow-500",
                    }}
                /> */}

        {/* <Calendar
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    numberOfMonths={2}
                    showOutsideDays={false}
                    className="rounded-xl bg-card"
                    classNames={{
                        months: "flex gap-12",
                        month: "w-[280px] space-y-4",
                        caption: "relative flex justify-center items-center",
                        caption_label: "text-sm font-semibold",
                        nav: "absolute inset-x-0 flex justify-between px-3",
                        nav_button:
                            "h-7 w-7 rounded-md bg-muted hover:bg-accent",
                        table: "w-full",
                        head_row: "flex justify-between",
                        head_cell:
                            "w-9 text-xs text-muted-foreground font-medium",
                        row: "flex w-full justify-between mt-2",
                        cell: "relative h-9 w-9 p-0",
                        day_button:
                            "p-1 rounded-full transition-colors",
                        day: "h-9 w-9 flex items-center justify-center transition-colors duration-200 ease-out hover:bg-accent",
                        day_selected:
                            " text-black rounded-md transition-all duration-200",
                        day_range_middle:
                            " rounded-md transition-all duration-200",
                        day_today:
                            "border border-yellow-500",
                    }}
                /> */}

        <Calendar
          mode="range"
          selected={range}
          onSelect={setRange}
          numberOfMonths={isMobile ? 1 : 2} // 👈 responsive here
          showOutsideDays={false}
          className="rounded-xl bg-card"
          classNames={{
            months: "flex gap-12",
            month: "w-[280px] space-y-4",
            caption: "relative flex justify-center items-center",
            caption_label: "text-sm font-semibold",
            nav: "absolute inset-x-0 flex justify-between px-3",
            nav_button: "h-7 w-7 rounded-md bg-muted hover:bg-accent",
            table: "w-full",
            head_row: "flex justify-between",
            head_cell: "w-9 text-xs text-muted-foreground font-medium",
            row: "flex w-full justify-between mt-2",
            cell: "relative h-9 w-9 p-0",
            day_button: "p-1 rounded-full transition-colors",
            day: "h-9 w-9 flex items-center justify-center hover:bg-accent",
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
