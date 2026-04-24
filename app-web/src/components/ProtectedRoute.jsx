import React, { useState, useEffect } from "react";
import PasswordEntryPage from "../pages/PasswordEntryPage";

const AUTH_STORAGE_KEY = "ipractus_authenticated";

export default function ProtectedRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check localStorage on mount for persisted auth state
  useEffect(() => {
    const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    if (storedAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  function handleAuthenticated() {
    setIsAuthenticated(true);
    localStorage.setItem(AUTH_STORAGE_KEY, "true");
  }

  function handleLogout() {
    setIsAuthenticated(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  if (!isAuthenticated) {
    return <PasswordEntryPage onAuthenticated={handleAuthenticated} />;
  }

  // Pass logout function to children if needed (optional)
  return React.cloneElement(React.Children.only(children), { onLogout: handleLogout });
}
