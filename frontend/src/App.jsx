import React, { useState, useEffect } from "react";
import { Cpu } from "lucide-react";
import Header from "./components/Header";
import CodeEditor from "./components/CodeEditor";
import PipelineProgress from "./components/PipelineProgress";
import TokenVisualizer from "./components/TokenVisualizer";
import ParseTreeVisualizer from "./components/ParseTreeVisualizer";
import SemanticVisualizer from "./components/SemanticVisualizer";
import TACVisualizer from "./components/TACVisualizer";
import OptimizationVisualizer from "./components/OptimizationVisualizer";
import MachineCodeVisualizer from "./components/MachineCodeVisualizer";

const API_URL = "http://127.0.0.1:5000/compile";
const DEFAULT_CODE = `int a = 2;\nint b = 3;\nint c;\nc = a + b * 4;\nreturn c;`;

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [code, setCode] = useState(DEFAULT_CODE);
  const [activeStage, setActiveStage] = useState("tokens");
  const [compileResult, setCompileResult] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isBackendOnline, setIsBackendOnline] = useState(false);

  // Ping backend to verify online status
  const checkBackendHealth = async () => {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_code: "" }),
      });
      setIsBackendOnline(response.ok || response.status === 400); // 400 is expected for empty string
    } catch {
      setIsBackendOnline(false);
    }
  };

  useEffect(() => {
    checkBackendHealth();
    const interval = setInterval(checkBackendHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  // Update theme class on HTML element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light-theme");
    } else {
      root.classList.remove("light-theme");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleRun = async () => {
    if (!code.trim()) return;
    setIsRunning(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_code: code }),
      });

      if (!response.ok) {
        throw new Error(`Server status error: ${response.status}`);
      }

      const data = await response.json();
      setCompileResult(data);
      setIsBackendOnline(true);

      // Auto route to appropriate stage depending on compile success
      const hasSyntaxErrors = data.syntax?.status === "invalid" || (data.syntax?.errors && data.syntax.errors.length > 0);
      const hasSemanticErrors = data.semantic?.errors && data.semantic.errors.length > 0;

      if (hasSyntaxErrors) {
        setActiveStage("syntax");
      } else if (hasSemanticErrors) {
        setActiveStage("semantic");
      } else {
        // Successful compile, go to machine code gen to show final outputs
        setActiveStage("machine");
      }
    } catch (err) {
      console.error(err);
      setCompileResult({
        tokens: [],
        syntax: { status: "invalid", tree: {}, errors: ["Failed to connect to local compiler backend API."] },
        semantic: { errors: [], warnings: [], symbol_table: [] },
        intermediate_code: [],
        optimized_code: { before: [], after: [] },
        machine_code: [],
        networkError: true,
      });
      setActiveStage("syntax");
    } finally {
      setIsRunning(false);
    }
  };

  const handleClear = () => {
    setCode("");
    setCompileResult(null);
    setActiveStage("tokens");
  };

  const renderActiveStageVisualizer = () => {
    if (!compileResult) {
      return (
        <div className="empty-state">
          <Cpu size={48} style={{ color: "var(--text-muted)", strokeWidth: 1.5 }} />
          <h3>Compiler Visualizer</h3>
          <p>Write or select a template, and click "Run" to trigger compilation. You will see every phase visualize here step-by-step.</p>
        </div>
      );
    }

    switch (activeStage) {
      case "tokens":
        return <TokenVisualizer tokens={compileResult.tokens} />;
      case "syntax":
        return <ParseTreeVisualizer syntax={compileResult.syntax} />;
      case "semantic":
        return <SemanticVisualizer semantic={compileResult.semantic} />;
      case "intermediate":
        return <TACVisualizer tacCode={compileResult.intermediate_code} />;
      case "optimization":
        return <OptimizationVisualizer optimization={compileResult.optimized_code} />;
      case "machine":
        return <MachineCodeVisualizer machineCode={compileResult.machine_code} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Header theme={theme} toggleTheme={toggleTheme} isBackendOnline={isBackendOnline} />

      <main className="main-layout">
        {/* Editor Section */}
        <CodeEditor
          code={code}
          setCode={setCode}
          onRun={handleRun}
          onClear={handleClear}
          isRunning={isRunning}
        />

        {/* Visualizer Section */}
        <section className="visualizer-section glass-card">
          {/* Top pipeline connectors */}
          <PipelineProgress
            activeStage={activeStage}
            onStageSelect={setActiveStage}
            compileResult={compileResult}
          />

          {/* Visualizer Workspace */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div className="visualizer-header">
              <nav className="visualizer-tabs">
                <button
                  className={`vis-tab ${activeStage === "tokens" ? "active" : ""}`}
                  onClick={() => setActiveStage("tokens")}
                >
                  Lexer (Tokens)
                </button>
                <button
                  className={`vis-tab ${activeStage === "syntax" ? "active" : ""}`}
                  onClick={() => setActiveStage("syntax")}
                >
                  Parser (AST)
                </button>
                <button
                  className={`vis-tab ${activeStage === "semantic" ? "active" : ""}`}
                  onClick={() => setActiveStage("semantic")}
                >
                  Semantic Checks
                </button>
                <button
                  className={`vis-tab ${activeStage === "intermediate" ? "active" : ""}`}
                  onClick={() => setActiveStage("intermediate")}
                >
                  Intermediate IR (TAC)
                </button>
                <button
                  className={`vis-tab ${activeStage === "optimization" ? "active" : ""}`}
                  onClick={() => setActiveStage("optimization")}
                >
                  Optimizer Diff
                </button>
                <button
                  className={`vis-tab ${activeStage === "machine" ? "active" : ""}`}
                  onClick={() => setActiveStage("machine")}
                >
                  Assembly VM
                </button>
              </nav>
            </div>

            <div style={{ flex: 1 }}>
              {renderActiveStageVisualizer()}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
