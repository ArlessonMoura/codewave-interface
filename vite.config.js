import path from "node:path";
import { fileURLToPath } from "node:url";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    globals: true,
    css: false,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules\/(react|react-dom|react-router)/,
              priority: 30,
            },
            {
              name: "supabase-vendor",
              test: /node_modules\/@supabase/,
              priority: 25,
            },
            {
              name: "ui-vendor",
              test: /node_modules\/(radix-ui|@radix-ui|lucide-react|sonner|class-variance-authority|clsx|tailwind-merge)/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
