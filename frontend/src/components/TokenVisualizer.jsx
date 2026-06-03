import React, { useState } from "react";
import { Info } from "lucide-react";

export default function TokenVisualizer({ tokens }) {
  const [selectedToken, setSelectedToken] = useState(null);

  if (!tokens || tokens.length === 0) {
    return <p className="muted">No tokens available. Please run compilation.</p>;
  }

  // Group tokens by line number
  const tokensByLine = tokens.reduce((groups, token) => {
    const line = token.line;
    if (!groups[line]) {
      groups[line] = [];
    }
    groups[line].push(token);
    return groups;
  }, {});

  return (
    <div>
      <h3 className="stage-title">Lexical Analysis Tokens</h3>
      <p className="stage-desc">
        The lexer scans source character text and segments it into symbolic token components. Hover or click a token to see its parameters.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: selectedToken ? "1fr 280px" : "1fr", gap: "1.5rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {Object.entries(tokensByLine).map(([line, lineTokens]) => (
            <div
              key={line}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1.25rem",
                padding: "0.5rem 0.75rem",
                background: "rgba(255,255,255,0.01)",
                borderRadius: "8px",
                border: "1px solid var(--border-color)"
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  width: "48px",
                  userSelect: "none"
                }}
              >
                Line {line}
              </div>
              <div className="token-grid" style={{ flex: 1, padding: 0 }}>
                {lineTokens.map((token, idx) => (
                  <div
                    key={idx}
                    className={`token-badge token-${token.type}`}
                    onClick={() => setSelectedToken(token)}
                    title={`Type: ${token.type} | Click for details`}
                  >
                    <span className="token-value">{token.value}</span>
                    <span className="token-type">{token.type}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {selectedToken && (
          <div className="glass-card" style={{ height: "fit-content", border: "1px solid var(--border-active)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <Info size={16} style={{ color: "var(--primary)" }} />
              <h4 style={{ fontSize: "0.9rem", fontWeight: "600" }}>Token Inspector</h4>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.8rem", fontFamily: "var(--font-mono)" }}>
              <div>
                <span style={{ color: "var(--text-muted)" }}>Value: </span>
                <span style={{ fontWeight: "600", color: "var(--primary)" }}>"{selectedToken.value}"</span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)" }}>Type: </span>
                <span>{selectedToken.type}</span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)" }}>Line: </span>
                <span>{selectedToken.line}</span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)" }}>Column: </span>
                <span>{selectedToken.column}</span>
              </div>
            </div>
            <button
              className="btn btn-secondary"
              style={{ width: "100%", marginTop: "1rem", padding: "0.35rem" }}
              onClick={() => setSelectedToken(null)}
            >
              Close Inspector
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
