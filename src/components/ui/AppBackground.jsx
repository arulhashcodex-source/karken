import React from "react";

export default function AppBackground({ children }) {
    return (
        <div
            className="
        relative min-h-[90vh] w-full overflow-hidden
        bg-[#f8fafc] text-gray-900
        dark:bg-[#0b0c10] dark:text-white
        transition-colors duration-500
      "
        >
            {/* LIGHT MODE BLOBS */}
            <div className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full 
                      bg-blue-200/40 blur-[160px] dark:hidden" />

            <div className="pointer-events-none absolute top-1/3 -right-40 h-[400px] w-[400px] rounded-full 
                      bg-indigo-200/40 blur-[160px] dark:hidden" />

            {/* DARK MODE BLOBS */}
            <div className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full 
                      bg-white-500/25 blur-[160px] hidden dark:block" />

            <div className="pointer-events-none absolute top-1/3 -right-40 h-[400px] w-[400px] rounded-full 
                      bg-indigo-500/25 blur-[160px] hidden dark:block" />

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}
