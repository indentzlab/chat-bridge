import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import CallingPage from "./pages/CallingPage";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/calling" replace />} />
        <Route path="/calling" element={
          <ProtectedRoute>
            <CallingPage />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
