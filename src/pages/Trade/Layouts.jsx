import React from "react";
import {
    ResizablePanelGroup,
    ResizablePanel,
    ResizableHandle,
} from "@/components/ui/resizable";

export const Layout1 = ({ swapyRef }) => (
    <ResizablePanel defaultSize={90} minSize={70} className="min-h-0">
        <div ref={swapyRef} className="h-full min-h-0 w-full overflow-hidden">
            <ResizablePanelGroup
                autoSaveId="trade-layout-body-1"
                direction="horizontal"
                className="h-full min-h-0"
            >
                <ResizablePanel defaultSize={80} minSize={60} className="min-h-0">
                    <ResizablePanelGroup
                        autoSaveId="trade-layout-left-1"
                        direction="vertical"
                        className="h-full min-h-0"
                    >
                        <ResizablePanel defaultSize={70} minSize={60} className="min-h-0">
                            <ResizablePanelGroup
                                autoSaveId="trade-layout-chart-1"
                                direction="horizontal"
                                className="h-full min-h-0"
                            >
                                <ResizablePanel defaultSize={75} minSize={50} className="min-h-0">
                                    <div data-swapy-slot="chart" className="h-full w-full">
                                        <div
                                            data-swapy-item="chart"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/20 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Chart</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                                <ResizableHandle />
                                <ResizablePanel defaultSize={25} minSize={20} className="min-h-0">
                                    <div data-swapy-slot="orderbook" className="h-full w-full">
                                        <div
                                            data-swapy-item="orderbook"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/10 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Order Book</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                            </ResizablePanelGroup>
                        </ResizablePanel>
                        <ResizableHandle />
                        <ResizablePanel defaultSize={30} minSize={15} className="min-h-0">
                            <ResizablePanelGroup
                                autoSaveId="trade-layout-history-1"
                                direction="horizontal"
                                className="h-full min-h-0"
                            >
                                <ResizablePanel defaultSize={100} className="min-h-0">
                                    <div data-swapy-slot="history" className="h-full w-full">
                                        <div
                                            data-swapy-item="history"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/20 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Trade History</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                            </ResizablePanelGroup>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel defaultSize={20} minSize={15} className="min-h-0">
                    <ResizablePanelGroup
                        autoSaveId="trade-layout-right-1"
                        direction="vertical"
                        className="h-full min-h-0"
                    >
                        <ResizablePanel defaultSize={70} minSize={60} className="min-h-0">
                            <div data-swapy-slot="order" className="h-full w-full">
                                <div
                                    data-swapy-item="order"
                                    className="flex flex-col h-full min-h-0 w-full bg-card border overflow-hidden"
                                >
                                    <div
                                        data-swapy-handle
                                        className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                    >
                                        <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                    </div>
                                    <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                        <span className="font-semibold">Place Order</span>
                                    </div>
                                </div>
                            </div>
                        </ResizablePanel>
                        <ResizableHandle />
                        <ResizablePanel defaultSize={30} minSize={15} className="min-h-0">
                            <div data-swapy-slot="assets" className="h-full w-full">
                                <div
                                    data-swapy-item="assets"
                                    className="flex flex-col h-full min-h-0 w-full bg-card border overflow-hidden"
                                >
                                    <div
                                        data-swapy-handle
                                        className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                    >
                                        <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                    </div>
                                    <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                        <span className="font-semibold">Asset Overview</span>
                                    </div>
                                </div>
                            </div>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    </ResizablePanel>
);

export const Layout2 = ({ swapyRef }) => (
    <ResizablePanel defaultSize={90} minSize={70} className="min-h-0">
        <div ref={swapyRef} className="h-full min-h-0 w-full overflow-hidden">
            <ResizablePanelGroup
                autoSaveId="trade-layout-body-2"
                direction="horizontal"
                className="h-full min-h-0"
            >
                <ResizablePanel defaultSize={25} minSize={20} className="min-h-0">
                    <ResizablePanelGroup
                        autoSaveId="trade-layout-right-2"
                        direction="vertical"
                        className="h-full min-h-0"
                    >
                        <ResizablePanel defaultSize={70} minSize={60} className="min-h-0">
                            <div data-swapy-slot="order" className="h-full w-full">
                                <div
                                    data-swapy-item="order"
                                    className="flex flex-col h-full min-h-0 w-full bg-card border overflow-hidden"
                                >
                                    <div
                                        data-swapy-handle
                                        className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                    >
                                        <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                    </div>
                                    <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                        <span className="font-semibold">Markets</span>
                                    </div>
                                </div>
                            </div>
                        </ResizablePanel>
                        <ResizableHandle />
                        <ResizablePanel defaultSize={30} minSize={15} className="min-h-0">
                            <div data-swapy-slot="assets" className="h-full w-full">
                                <div
                                    data-swapy-item="assets"
                                    className="flex flex-col h-full min-h-0 w-full bg-card border overflow-hidden"
                                >
                                    <div
                                        data-swapy-handle
                                        className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                    >
                                        <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                    </div>
                                    <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                        <span className="font-semibold">Asset Overview</span>
                                    </div>
                                </div>
                            </div>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel defaultSize={50} minSize={60} className="min-h-0">
                    <ResizablePanelGroup
                        autoSaveId="trade-layout-left-2"
                        direction="vertical"
                        className="h-full min-h-0"
                    >
                        <ResizablePanel defaultSize={70} minSize={60} className="min-h-0">
                            <ResizablePanelGroup
                                autoSaveId="trade-layout-chart-2"
                                direction="horizontal"
                                className="h-full min-h-0"
                            >
                                <ResizablePanel defaultSize={100} minSize={50} className="min-h-0">
                                    <div data-swapy-slot="chart" className="h-full w-full">
                                        <div
                                            data-swapy-item="chart"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/20 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Chart</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                            </ResizablePanelGroup>
                        </ResizablePanel>
                        <ResizableHandle />
                        <ResizablePanel defaultSize={30} minSize={15} className="min-h-0">
                            <ResizablePanelGroup
                                autoSaveId="trade-layout-history-2"
                                direction="horizontal"
                                className="h-full min-h-0"
                            >
                                <ResizablePanel defaultSize={100} className="min-h-0">
                                    <div data-swapy-slot="history" className="h-full w-full">
                                        <div
                                            data-swapy-item="history"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/20 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Trade History</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                            </ResizablePanelGroup>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel defaultSize={25} minSize={20} className="min-h-0">
                    <div data-swapy-slot="orderbook" className="h-full w-full">
                        <div
                            data-swapy-item="orderbook"
                            className="flex flex-col h-full min-h-0 w-full bg-muted/10 overflow-hidden"
                        >
                            <div
                                data-swapy-handle
                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                            >
                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                            </div>
                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                <span className="font-semibold">Order Book</span>
                            </div>
                        </div>
                    </div>
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    </ResizablePanel>
);

export const Layout3 = ({ swapyRef }) => (
    <ResizablePanel defaultSize={90} minSize={70} className="min-h-0">
        <div ref={swapyRef} className="h-full min-h-0 w-full overflow-hidden">
            <ResizablePanelGroup
                autoSaveId="trade-layout-body-3"
                direction="horizontal"
                className="h-full min-h-0"
            >
                <ResizablePanel defaultSize={60} minSize={50} className="min-h-0">
                    <ResizablePanelGroup
                        autoSaveId="trade-layout-right-3"
                        direction="vertical"
                        className="h-full min-h-0"
                    >
                        <ResizablePanel defaultSize={70} minSize={60} className="min-h-0">
                            <div data-swapy-slot="order" className="h-full w-full">
                                <div
                                    data-swapy-item="order"
                                    className="flex flex-col h-full min-h-0 w-full bg-card border overflow-hidden"
                                >
                                    <div
                                        data-swapy-handle
                                        className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                    >
                                        <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                    </div>
                                    <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                        <span className="font-semibold">Chart</span>
                                    </div>
                                </div>
                            </div>
                        </ResizablePanel>
                        <ResizableHandle />
                        <ResizablePanel defaultSize={30} minSize={15} className="min-h-0">
                            <div data-swapy-slot="assets" className="h-full w-full">
                                <div
                                    data-swapy-item="assets"
                                    className="flex flex-col h-full min-h-0 w-full bg-card border overflow-hidden"
                                >
                                    <div
                                        data-swapy-handle
                                        className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                    >
                                        <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                    </div>
                                    <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                        <span className="font-semibold">Trade History</span>
                                    </div>
                                </div>
                            </div>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel defaultSize={40} minSize={30} className="min-h-0">
                    <ResizablePanelGroup
                        autoSaveId="trade-layout-left-3"
                        direction="vertical"
                        className="h-full min-h-0"
                    >
                        <ResizablePanel defaultSize={50} minSize={30} className="min-h-0">
                            <ResizablePanelGroup
                                autoSaveId="trade-layout-chart-3"
                                direction="horizontal"
                                className="h-full min-h-0"
                            >
                                <ResizablePanel defaultSize={50} minSize={40} className="min-h-0">
                                    <div data-swapy-slot="chart" className="h-full w-full">
                                        <div
                                            data-swapy-item="chart"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/20 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Order Book</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                                <ResizableHandle />
                                <ResizablePanel defaultSize={50} minSize={40} className="min-h-0">
                                    <div data-swapy-slot="orderbook" className="h-full w-full">
                                        <div
                                            data-swapy-item="orderbook"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/10 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Recent Orders</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                            </ResizablePanelGroup>
                        </ResizablePanel>
                        <ResizableHandle />
                        <ResizablePanel defaultSize={50} minSize={40} className="min-h-0">
                            <ResizablePanelGroup
                                autoSaveId="trade-layout-history-3"
                                direction="horizontal"
                                className="h-full min-h-0"
                            >
                                <ResizablePanel defaultSize={100} className="min-h-0">
                                    <div data-swapy-slot="history" className="h-full w-full">
                                        <div
                                            data-swapy-item="history"
                                            className="flex flex-col h-full min-h-0 w-full bg-muted/20 overflow-hidden"
                                        >
                                            <div
                                                data-swapy-handle
                                                className="h-6 w-full border-b border-border/50 cursor-move flex items-center px-2"
                                            >
                                                <div className="w-8 h-1 bg-border/50 rounded-full mx-auto" />
                                            </div>
                                            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
                                                <span className="font-semibold">Place Order</span>
                                            </div>
                                        </div>
                                    </div>
                                </ResizablePanel>
                            </ResizablePanelGroup>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </ResizablePanel>
                <ResizableHandle />
            </ResizablePanelGroup>
        </div>
    </ResizablePanel>
);