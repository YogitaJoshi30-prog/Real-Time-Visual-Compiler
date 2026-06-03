import React from "react";
import { Code, GitFork, ShieldAlert, Binary, Sliders, Cpu, Check, AlertCircle } from "lucide-react";

const STAGES = [
  { id: "tokens", label: "Lexer", icon: Code },
  { id: "syntax", label: "Parser", icon: GitFork },
  { id: "semantic", label: "Semantic", icon: ShieldAlert },
  { id: "intermediate", label: "TAC Gen", icon: Binary },
  { id: "optimization", label: "Optimizer", icon: Sliders },
  { id: "machine", label: "Code Gen", icon: Cpu }
];

export default function PipelineProgress({ activeStage, onStageSelect, compileResult }) {
  // Determine status of each stage
  const getStageStatus = (stageId) => {
    if (!compileResult) return "idle";

    const hasSyntaxErrors = compileResult.syntax?.status === "invalid" || (compileResult.syntax?.errors && compileResult.syntax.errors.length > 0);
    const hasSemanticErrors = compileResult.semantic?.errors && compileResult.semantic.errors.length > 0;

    switch (stageId) {
      case "tokens":
        return "success"; // Lexer always finishes as it extracts whatever it can (or throws mismatch syntax errors)
      case "syntax":
        if (hasSyntaxErrors) return "error";
        return "success";
      case "semantic":
        if (hasSyntaxErrors) return "idle";
        if (hasSemanticErrors) return "error";
        return "success";
      case "intermediate":
      case "optimization":
      case "machine":
        if (hasSyntaxErrors || hasSemanticErrors) return "idle";
        return "success";
      default:
        return "idle";
    }
  };

  return (
    <div className="pipeline-container">
      <div className="pipeline-line" />
      {STAGES.map((stage, idx) => {
        const status = getStageStatus(stage.id);
        const isActive = activeStage === stage.id;
        const IconComponent = stage.icon;

        return (
          <div
            key={stage.id}
            className={`pipeline-node ${isActive ? "active" : ""} ${status}`}
            onClick={() => onStageSelect(stage.id)}
            title={`Go to ${stage.label} panel`}
          >
            <div className="pipeline-circle">
              {status === "success" ? (
                <Check size={14} strokeWidth={3} />
              ) : status === "error" ? (
                <AlertCircle size={14} strokeWidth={3} />
              ) : (
                <IconComponent size={14} />
              )}
            </div>
            <span className="pipeline-label">{stage.label}</span>
          </div>
        );
      })}
    </div>
  );
}
