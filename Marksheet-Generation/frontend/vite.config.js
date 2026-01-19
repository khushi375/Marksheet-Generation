import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0', // Listen on all network interfaces for LAN access
    port: 5173,
    strictPort: false,
  },
  preview: {
    host: '0.0.0.0', // Also allow LAN access in preview mode
    port: 4173,
  },
});
