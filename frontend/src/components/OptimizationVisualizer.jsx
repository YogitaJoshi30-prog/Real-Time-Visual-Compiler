import React from "react";

export default function OptimizationVisualizer({ optimization }) {
  if (!optimization || !optimization.before || optimization.before.length === 0) {
    return (
      <div className="empty-state">
        <h3>No Optimization Data</h3>
        <p>Ensure your source code compiles without lexical, syntax, or semantic errors.</p>
      </div>
    );
  }

  const { before, after } = optimization;

  return (
    <div>
      <h3 className="stage-title">Optimization Phase</h3>
      <p className="stage-desc">
        The optimizer processes the intermediate Three Address Code to perform constant folding and eliminate dead temporary variables, reducing runtime footprint and instructions.
      </p>

      <div className="diff-container">
        {/* Before Pane */}
        <div>
          <div className="diff-pane-header">Original TAC (Before)</div>
          <div className="code-block-wrapper">
            <pre className="code-block-pre">
              {before.map((line, idx) => {
                // If this line does not appear in the optimized list, it was removed/folded!
                const isRemoved = !after.includes(line);
                return (
                  <div key={idx} className={`diff-line ${isRemoved ? "removed" : ""}`}>
                    <span className="diff-line-num">{idx + 1}</span>
                    <span className="diff-line-content">{line}</span>
                  </div>
                );
              })}
            </pre>
          </div>
        </div>

        {/* After Pane */}
        <div>
          <div className="diff-pane-header">Optimized TAC (After)</div>
          <div className="code-block-wrapper">
            <pre className="code-block-pre">
              {after.map((line, idx) => {
                // If this line is new (e.g. constant folded instruction), mark it added
                const isAdded = !before.includes(line);
                return (
                  <div key={idx} className={`diff-line ${isAdded ? "added" : ""}`}>
                    <span className="diff-line-num">{idx + 1}</span>
                    <span className="diff-line-content">{line}</span>
                  </div>
                );
              })}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
