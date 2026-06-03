import React from "react";
import { Sun, Moon, Terminal, Activity } from "lucide-react";

export default function Header({ theme, toggleTheme, isBackendOnline }) {
  return (
    <header className="app-header glass-card">
      <div className="brand">
        <h1 style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <Terminal size={28} style={{ color: "var(--primary)" }} />
          <span>Real-Time Visual Compiler</span>
        </h1>
        <p>A step-by-step visual learning tool for compiler design</p>
      </div>

      <div className="header-controls">
        <div className={`api-status ${isBackendOnline ? "online" : "offline"}`}>
          <span className="status-dot" />
          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <Activity size={12} />
            Backend: {isBackendOnline ? "Online" : "Offline"}
          </span>
        </div>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
