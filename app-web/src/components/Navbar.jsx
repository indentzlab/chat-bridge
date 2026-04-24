import React from "react";
import { NavLink } from "react-router-dom";

const navStyle = {
  display: "flex",
  gap: 0,
  borderBottom: "1px solid #333",
  background: "#111",
  padding: "0 16px",
};

const linkStyle = ({ isActive }) => ({
  padding: "12px 20px",
  textDecoration: "none",
  color: isActive ? "#fff" : "#aaa",
  borderBottom: isActive ? "2px solid #6366f1" : "2px solid transparent",
  fontFamily: "Arial",
  fontSize: 14,
  fontWeight: isActive ? 600 : 400,
});

export default function Navbar() {
  return (
    <nav style={navStyle}>
      <NavLink to="/calling" style={linkStyle}>Chat bridge Calling</NavLink>
    </nav>
  );
}
