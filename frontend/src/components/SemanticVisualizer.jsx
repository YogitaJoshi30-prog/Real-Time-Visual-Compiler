import React from "react";
import { ShieldCheck, ShieldAlert, AlertTriangle, Table } from "lucide-react";

export default function SemanticVisualizer({ semantic }) {
  if (!semantic) {
    return <p className="muted">No semantic details available.</p>;
  }

  const errors = semantic.errors || [];
  const warnings = semantic.warnings || [];
  const symbolTable = semantic.symbol_table || [];

  const hasIssues = errors.length > 0 || warnings.length > 0;

  return (
    <div className="semantic-container">
      <div>
        <h3 className="stage-title">Semantic Analysis</h3>
        <p className="stage-desc">
          The semantic analyzer reviews the AST to enforce language rules like scoping limits, variable declarations, type checking, and logical warnings.
        </p>

        {/* Global Success Banner */}
        {!hasIssues && (
          <div className="alert alert-info" style={{ background: "var(--success-light)", borderColor: "rgba(16, 185, 129, 0.2)", color: "var(--success)" }}>
            <div className="alert-icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Semantic Check Succeeded:</strong> Type rules and identifier bindings are valid. No warnings or errors were found.
            </div>
          </div>
        )}

        {/* Error Cards */}
        {errors.length > 0 && (
          <div className="alert alert-danger" style={{ marginBottom: "0.75rem" }}>
            <div className="alert-icon">
              <ShieldAlert size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <strong style={{ display: "block", marginBottom: "0.25rem" }}>Semantic Verification Errors:</strong>
              <ul style={{ paddingLeft: "1.25rem" }}>
                {errors.map((err, i) => (
                  <li key={i} style={{ marginBottom: "0.2rem" }}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Warning Cards */}
        {warnings.length > 0 && (
          <div className="alert alert-warning" style={{ marginBottom: "0.75rem" }}>
            <div className="alert-icon">
              <AlertTriangle size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <strong style={{ display: "block", marginBottom: "0.25rem" }}>Optimization & Safety Warnings:</strong>
              <ul style={{ paddingLeft: "1.25rem" }}>
                {warnings.map((warn, i) => (
                  <li key={i} style={{ marginBottom: "0.2rem" }}>{warn}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
          <Table size={18} style={{ color: "var(--primary)" }} />
          <h4 style={{ fontSize: "0.95rem", fontWeight: "600" }}>Compiled Symbol Table</h4>
        </div>
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
          Keeps track of variable records, data types, and scopes encountered in your program.
        </p>

        {symbolTable.length > 0 ? (
          <div style={{ border: "1px solid var(--border-color)", borderRadius: "10px", overflow: "hidden" }}>
            <table className="symbol-grid">
              <thead>
                <tr>
                  <th>Variable Name</th>
                  <th>Data Type</th>
                  <th>Initialized</th>
                </tr>
              </thead>
              <tbody>
                {symbolTable.map((symbol, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{symbol.name}</td>
                    <td>
                      <span
                        style={{
                          background: "var(--border-color)",
                          padding: "0.15rem 0.4rem",
                          borderRadius: "4px",
                          fontSize: "0.75rem"
                        }}
                      >
                        {symbol.type}
                      </span>
                    </td>
                    <td>
                      <span className={`symbol-badge ${symbol.initialized ? "badge-yes" : "badge-no"}`}>
                        {symbol.initialized ? "Yes" : "No"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state" style={{ padding: "2rem" }}>
            <p>The symbol table is empty. Try declaring some variables (e.g., <code>int a = 10;</code>).</p>
          </div>
        )}
      </div>
    </div>
  );
}
