// import { useTheme } from "next-themes"
// import { Toaster as Sonner } from "sonner"

// const Toaster = ({ ...props }) => {
//   const { theme = "system" } = useTheme()

//   return (
//     <Sonner
//       theme={theme}
//       className="toaster group"
//       toastOptions={{
//         classNames: {
//           toast: `
//             group toast rounded-lg border shadow-lg

//             bg-background text-foreground border-border

//             data-[type=warning]:bg-background
//             data-[type=error]:bg-background
//             data-[type=success]:bg-background

//             data-[state=open]:animate-toast-in
//             data-[state=closed]:animate-toast-out
//           `,
//           description: "text-muted-foreground",
//           actionButton: "bg-primary text-primary-foreground",
//           cancelButton: "bg-muted text-muted-foreground",
//         },
//       }}
//       {...props}
//     />
//   )
// }

// export { Toaster }

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

const Toaster = (props) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme}
      position="top-center"
      toastOptions={{
        style: {
          background: "var(--glass-bg)",
          color: "hsl(var(--foreground))",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          boxShadow: "0 10px 30px rgba(0,0,0,.25)",
          backdropFilter: "blur(10px)",
        },

        className:
          "data-[type=warning]:bg-[var(--chart-5)] data-[type=error]:border-red-500/40 data-[type=success]:border-green-500/40",
      }}
      {...props}
    />
  )
}

export { Toaster }


// import { useTheme } from "next-themes"
// import { Toaster as Sonner } from "sonner"

// const Toaster = (props) => {
//   const { theme = "system" } = useTheme()

//   return (
//     <Sonner
//       theme={theme}
//       position="top-center"
//       toastOptions={{
//         style: ({ type }) => ({
//           background:
//             type === "warning"
//               ? "hsl(var(--chart-5))"
//               : "var(--glass-bg)",

//           color: "hsl(var(--foreground))",
//           border:
//             type === "error"
//               ? "1px solid rgba(239,68,68,.4)"
//               : type === "success"
//                 ? "1px solid rgba(34,197,94,.4)"
//                 : "1px solid var(--border)",

//           borderRadius: "12px",
//           boxShadow: "0 10px 30px rgba(0,0,0,.25)",
//           backdropFilter: "blur(10px)",
//         }),
//       }}
//       {...props}
//     />
//   )
// }

// export { Toaster }
