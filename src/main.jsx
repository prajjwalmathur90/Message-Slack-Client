import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/auth.css";
import "./styles/workspaces.css";
import "./styles/chat.css";
import "./styles/legal.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
