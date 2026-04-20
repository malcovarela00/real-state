import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react-swc"
import { defineConfig } from "vite"

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    strictPort: false,
    host: true,
  },
  preview: {
    port: 4173,
    strictPort: false,
  },
  build: {
    target: "es2022",
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Manual chunking to split large vendors and improve TTI.
        manualChunks: (id) => {
          if (!id.includes("node_modules")) return
          if (id.includes("@tanstack/react-query")) return "vendor-query"
          if (id.includes("@tanstack/react-router")) return "vendor-router"
          if (id.includes("@tanstack/react-table")) return "vendor-table"
          if (id.includes("@radix-ui")) return "vendor-radix"
          if (id.includes("lucide-react") || id.includes("react-icons")) {
            return "vendor-icons"
          }
          if (
            id.includes("react-hook-form") ||
            id.includes("@hookform") ||
            id.includes("zod")
          ) {
            return "vendor-forms"
          }
          if (id.includes("react-dom") || /\/react\//.test(id)) {
            return "vendor-react"
          }
        },
      },
    },
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "@tanstack/react-query",
      "@tanstack/react-router",
    ],
  },
})
