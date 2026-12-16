import React from "react";
import "antd/dist/reset.css";
import "./shared/theme/global.css";

import { createRoot } from "react-dom/client";

import { ErrorBoundary } from "./shared/components/ErrorBoundary";
import App from "./app/App";

const container = document.getElementById("root") as HTMLElement;
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
