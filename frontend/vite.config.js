import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:11011",
      "/auth": "http://127.0.0.1:11011"
    },
    preTransformRequests: false
  },
  optimizeDeps: {
    include: ["react", "react-dom", "antd", "@ant-design/icons"]
  }
});
