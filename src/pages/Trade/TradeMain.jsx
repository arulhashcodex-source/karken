import React, { useState, useEffect, useRef } from "react";
import {
    ResizablePanelGroup,
    ResizablePanel,
    ResizableHandle,
} from "@/components/ui/resizable";
import { createSwapy } from "swapy";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Layout1, Layout2, Layout3 } from "./Layouts";

export default function TradeMain() {
    const swapyRef = useRef(null);
    const [selectedLayout, setSelectedLayout] = useState("layout1");

    useEffect(() => {
        if (!swapyRef.current) return;

        const swapy = createSwapy(swapyRef.current, {
            animation: "dynamic",
            handle: "[data-swapy-handle]",
        });

        return () => {
            swapy.destroy();
        };
    }, [selectedLayout]);

    const renderLayout = () => {
        switch (selectedLayout) {
            case "layout1":
                return <Layout1 swapyRef={swapyRef} />;
            case "layout2":
                return <Layout2 swapyRef={swapyRef} />;
            case "layout3":
                return <Layout3 swapyRef={swapyRef} />;
            default:
                return <Layout1 swapyRef={swapyRef} />;
        }
    };

    return (
        <div className="w-full h-screen min-h-0 flex flex-col">
            <ResizablePanelGroup
                autoSaveId="trade-layout-outer"
                direction="vertical"
                className="h-full min-h-0 rounded-lg border"
            >
                {/* HEADER */}
                <ResizablePanel defaultSize={10} minSize={8} className="min-h-0">
                    <ResizablePanelGroup
                        autoSaveId="trade-layout-header"
                        direction="vertical"
                        className="h-full min-h-0"
                    >
                        <ResizablePanel defaultSize={7} minSize={5} className="min-h-0">
                            <div className="flex h-full items-center justify-between px-6 bg-muted/20 border-b border-border">
                                <div className="flex w-full items-center justify-between gap-4">
                                    <span className="font-semibold">Market</span>
                                    <Select value={selectedLayout} onValueChange={setSelectedLayout}>
                                        <SelectTrigger className="w-[110px] h-8">
                                            <SelectValue placeholder="Select Layout" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="layout1">Layout 1</SelectItem>
                                            <SelectItem value="layout2">Layout 2</SelectItem>
                                            <SelectItem value="layout3">Layout 3</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </ResizablePanel>

                        <ResizableHandle disabled />

                        <ResizablePanel defaultSize={3} minSize={3} className="min-h-0">
                            <div className="flex h-full items-center pl-6 bg-muted/20">
                                <span className="font-semibold">Hot Pairs</span>
                            </div>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </ResizablePanel>

                <ResizableHandle disabled />

                {/* BODY */}
                {renderLayout()}

            </ResizablePanelGroup>
        </div>
    );
}
