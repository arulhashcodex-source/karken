import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

export default function DataTable({
  columns,
  data,
  pageSize = 10,
  total,
  onPageChange,
  currentPage,
}) {
  const [internalPage, setInternalPage] = useState(0);

  // Use external page control if provided, otherwise fallback to internal state
  const isBackendPagination = onPageChange !== undefined;
  const page = isBackendPagination ? currentPage : internalPage;

  const setPage = (newPage) => {
    if (isBackendPagination) {
      onPageChange(newPage);
    } else {
      setInternalPage(newPage);
    }
  };

  const displayTotal = total || data.length;
  const totalPages = Math.ceil(displayTotal / pageSize);

  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  const handleSort = (key) => {
    if (sortKey !== key) {
      // new column → start ascending
      setSortKey(key);
      setSortOrder("asc");
      return;
    }

    // same column cycle
    if (sortOrder === "asc") {
      setSortOrder("desc");
    } else if (sortOrder === "desc") {
      setSortKey(null);
      setSortOrder(null); // reset
    } else {
      setSortOrder("asc");
    }
  };

  // const sortedData = [...data].sort((a, b) => {
  //     if (!sortKey || !sortOrder) return 0

  //     const aVal = parseFloat(a[sortKey])
  //     const bVal = parseFloat(b[sortKey])

  //     if (isNaN(aVal) || isNaN(bVal)) return 0

  //     return sortOrder === "asc" ? aVal - bVal : bVal - aVal
  // })

  const sortedData = [...data].sort((a, b) => {
    if (!sortKey || !sortOrder) return 0;

    if (sortKey === "symbol") {
      return sortOrder === "asc"
        ? a.symbol.localeCompare(b.symbol)
        : b.symbol.localeCompare(a.symbol);
    }

    const clean = (v) =>
      parseFloat(v.toString().replace("%", "").replace("+", ""));

    const aVal = clean(a[sortKey]);
    const bVal = clean(b[sortKey]);

    if (isNaN(aVal) || isNaN(bVal)) return 0;

    return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
  });

  // For backend pagination, data is already a single page
  const start = page * pageSize;
  const end = start + pageSize;
  const currentData = isBackendPagination ? sortedData : sortedData.slice(start, end);

  return (
    <div className="w-full space-y-4">
      {/* TABLE */}
      <div className="rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  className={col.sortable ? "cursor-pointer select-none" : ""}
                >
                  <div className="flex items-center gap-1">
                    {col.label}

                    {col.sortable && (
                      <>
                        {sortKey !== col.key && (
                          <span className="text-muted-foreground text-[12px]  font-extrabold">
                            ⇅
                          </span>
                        )}

                        {sortKey === col.key && sortOrder === "asc" && (
                          <span className="text-primary font-extrabold text-[14px]">
                            <ChevronUp className="w-5 h-5" />
                          </span>
                        )}

                        {sortKey === col.key && sortOrder === "desc" && (
                          <span className="text-primary font-extrabold text-[14px]">
                            <ChevronDown className="w-5 h-5" />
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {currentData.map((row, i) => (
              <TableRow key={i} className="group">
                {columns.map((col) => (
                  <TableCell key={col.key}>
                    {col.render ? col.render(row) : row[col.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION */}
      <div className="flex items-center justify-between mt-4 p-2">
        <div className="text-sm text-muted-foreground">
          Showing {start + 1}–
          {Math.min(isBackendPagination ? start + currentData.length : end, displayTotal)} of {displayTotal}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(0)}
            disabled={page === 0}
            className="p-2 border rounded disabled:opacity-40"
          >
            <ChevronsLeft size={16} />
          </button>

          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
            className="p-2 border rounded disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>

          <span className="text-sm font-medium">
            Page {page + 1} / {totalPages}
          </span>

          <button
            onClick={() => setPage(page + 1)}
            disabled={page + 1 >= totalPages}
            className="p-2 border rounded disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>

          <button
            onClick={() => setPage(totalPages - 1)}
            disabled={page + 1 >= totalPages}
            className="p-2 border rounded disabled:opacity-40"
          >
            <ChevronsRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
