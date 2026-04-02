import * as React from "react"

import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"


// const Table = React.forwardRef(({ className, ...props }, ref) => (
//   <div className="relative w-full overflow-auto rounded-xl border">
//     <table
//       ref={ref}
//       className={cn(
//         "w-full text-sm border-collapse",
//         className
//       )}
//       {...props}
//     />
//   </div>
// ))

const Table = React.forwardRef(
  (
    {
      className,
      data = [],
      pageSize = 10,
      page,
      onPageChange,
      children,
      ...props
    },
    ref
  ) => {
    const totalPages = Math.ceil(data.length / pageSize)
    const currentPage = page || 1

    const start = (currentPage - 1) * pageSize
    const paginatedData = data.slice(start, start + pageSize)

    return (
      <div className="relative w-full overflow-auto rounded-xl border">
        <table
          ref={ref}
          className={cn("w-full text-sm border-collapse", className)}
          {...props}
        >
          {typeof children === "function"
            ? children(paginatedData)
            : children}
        </table>

        {data.length > pageSize && (
          <TablePagination
            page={currentPage}
            pageSize={pageSize}
            total={data.length}
            onPageChange={onPageChange}
          />
        )}
      </div>
    )
  }
)


const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props} />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
    {...props} />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b transition-all duration-200",
      "hover:bg-muted/60 hover:shadow-sm hover:scale-[1.01]",
      className
    )}
    {...props}
  />
))

TableRow.displayName = "TableRow"

const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "sticky top-0 z-10 bg-muted/90 backdrop-blur",
      "h-11 px-3 text-left font-semibold text-muted-foreground",
      "border-b",
      className
    )}
    {...props}
  />
))

TableHead.displayName = "TableHead"

const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "px-4 py-3 transition-colors duration-200",
      "group-hover:bg-muted/40",
      className
    )}
    {...props}
  />
))


TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-sm text-muted-foreground", className)}
    {...props} />
))
TableCaption.displayName = "TableCaption"



export function TablePagination({ page, pageSize, total, onPageChange }) {
  const totalPages = Math.ceil(total / pageSize)

  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/30">
      <p className="text-sm text-muted-foreground">
        Showing <span className="font-medium">{(page - 1) * pageSize + 1}</span> –
        <span className="font-medium">{Math.min(page * pageSize, total)}</span> of{" "}
        <span className="font-medium">{total}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="h-8 w-8 flex items-center justify-center rounded-md border hover:bg-muted disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft size={16} />
        </button>

        <span className="px-3 text-sm font-medium">{page}</span>

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="h-8 w-8 flex items-center justify-center rounded-md border hover:bg-muted disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}


export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
