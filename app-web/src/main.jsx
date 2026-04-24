import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

// Suppress known LiveKit console error when leaving room
const _error = console.error;
console.error = (...args) => {
  const msg = args[0]?.toString?.() || "";
  if (msg.includes("Element not part of the array") && msg.includes("updatePages")) {
    return;
  }
  _error.apply(console, args);
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
