import React, { useRef, useEffect } from "react";
import { Play, Trash2, FileCode } from "lucide-react";

const TEMPLATES = [
  {
    title: "Operator Precedence Tree",
    desc: "Visualizes the AST tree hierarchy of expressions like 3 + 4 * 5.",
    code: `int main() {\n  int result = 3 + 4 * 5;\n  return result;\n}`
  },
  {
    title: "Standard I/O & Preprocessor",
    desc: "Tests `#include`, string literals, and simulated stdout terminal logs.",
    code: `#include <stdio.h>\n\nint main() {\n  int age = 18;\n  printf("user age is %d\\n", age);\n  return 0;\n}`
  },
  {
    title: "Variables, Loops & Types",
    desc: "Tests `for` loops, multiple datatypes, and condition limits.",
    code: `float val = 3.14;\nint limit = 5;\n\nfor (int i = 0; i < limit; i++) {\n  val = val + 1.0;\n}`
  },
  {
    title: "Pointer Declarations",
    desc: "Tests pointer indirection syntax and address allocation.",
    code: `int value = 100;\nint *ptr = &value;\n*ptr = 200;`
  },
  {
    title: "Functions & Parameters",
    desc: "Tests multi-argument function declarations and call stack returns.",
    code: `int add(int x, int y) {\n  return x + y;\n}\n\nint main() {\n  int a = 10;\n  int b = 20;\n  int c = add(a, b);\n  return c;\n}`
  }
];

export default function CodeEditor({ code, setCode, onRun, onClear, isRunning }) {
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  const lines = code.split("\n").length;
  const lineNumbersList = Array.from({ length: Math.max(lines, 1) }, (_, i) => i + 1);

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleTemplateClick = (templateCode) => {
    setCode(templateCode);
  };

  // Sync scroll on load / change
  useEffect(() => {
    handleScroll();
  }, [code]);

  return (
    <section className="editor-section">
      <div className="glass-card">
        <div className="editor-header">
          <h2>
            <FileCode size={20} style={{ color: "var(--primary)" }} />
            <span>Source Code</span>
          </h2>
          <div className="button-group">
            <button
              onClick={onRun}
              className="btn btn-primary"
              disabled={isRunning || !code.trim()}
            >
              <Play size={15} />
              {isRunning ? "Running..." : "Run"}
            </button>
            <button onClick={onClear} className="btn btn-secondary" disabled={isRunning}>
              <Trash2 size={15} />
              Clear
            </button>
          </div>
        </div>

        <div style={{ marginTop: "1rem" }}>
          <div className="editor-container">
            <div ref={lineNumbersRef} className="editor-line-numbers">
              {lineNumbersList.map((num) => (
                <div key={num}>{num}</div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              className="editor-textarea"
              spellCheck="false"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onScroll={handleScroll}
              placeholder={`// Write your C-like code here...\nint a = 1;\nint b = a + 2;`}
            />
          </div>
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ fontSize: "0.95rem", fontWeight: "600", marginBottom: "0.5rem" }}>
          Load C-like Code Templates
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
          Click to instantly populate the editor with standard testing structures.
        </p>
        <div className="templates-grid">
          {TEMPLATES.map((tpl, i) => (
            <div
              key={i}
              className="template-card"
              onClick={() => handleTemplateClick(tpl.code)}
            >
              <h4>{tpl.title}</h4>
              <p>{tpl.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
