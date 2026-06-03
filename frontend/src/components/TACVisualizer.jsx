import React, { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";

export default function TACVisualizer({ tacCode }) {
  const [copied, setCopied] = useState(false);

  if (!tacCode || tacCode.length === 0) {
    return (
      <div className="empty-state">
        <h3>No TAC Generated</h3>
        <p>Ensure your source code compiles without lexical, syntax, or semantic errors.</p>
      </div>
    );
  }

  const handleCopy = () => {
    const rawText = tacCode.join("\n");
    navigator.clipboard.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <h3 className="stage-title">Three Address Code (TAC)</h3>
      <p className="stage-desc">
        Three Address Code is a standardized compiler intermediate representation (IR) where every instruction has at most one operator and three addresses (variables/literals).
      </p>

      <div className="code-block-wrapper">
        <button
          className="copy-btn"
          onClick={handleCopy}
          title="Copy TAC code to clipboard"
          style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
        >
          {copied ? <Check size={14} style={{ color: "var(--success)" }} /> : <Copy size={14} />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>

        <pre className="code-block-pre">
          {tacCode.map((line, idx) => (
            <div key={idx} style={{ display: "flex" }}>
              <span
                style={{
                  width: "30px",
                  color: "var(--text-muted)",
                  marginRight: "1rem",
                  textAlign: "right",
                  userSelect: "none",
                  fontSize: "0.75rem"
                }}
              >
                {idx + 1}
              </span>
              <span style={{ color: line.startsWith("LABEL") ? "#c084fc" : "#e5e7eb" }}>
                {line}
              </span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
