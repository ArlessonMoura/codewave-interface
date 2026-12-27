import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Toaster } from "sonner";
import App from "@/App";
import { AuthProvider } from "@/context/AuthContext";
import "@/index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
        <Toaster
          theme="dark"
          position="top-right"
          richColors
          closeButton
        />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);
