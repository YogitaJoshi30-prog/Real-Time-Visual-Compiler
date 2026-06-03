import React, { useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw, FolderTree, Code, Eye } from "lucide-react";

// Helper to extract clean labels and details for tree circles
function getNodeInfo(node) {
  if (node === null || node === undefined) {
    return { label: "null", type: "leaf", details: "" };
  }
  if (typeof node !== "object") {
    return { label: String(node), type: "leaf", details: "" };
  }

  const type = node.type || "Object";
  let label = type;
  let details = "";

  switch (type) {
    case "Program":
      label = "Program";
      break;
    case "Preprocessor":
      label = "Preprocessor";
      break;
    case "FunctionDecl":
      label = `Func: ${node.name}`;
      details = `returns ${node.return_type}`;
      break;
    case "Parameter":
      label = `Param: ${node.identifier}`;
      details = node.param_type;
      break;
    case "VarDecl":
      label = `Decl: ${node.identifier}`;
      details = node.var_type;
      break;
    case "Assign":
      label = `Assign (=)`;
      details = node.identifier;
      break;
    case "DerefAssign":
      label = `*Assign (=)`;
      break;
    case "BinaryExpr":
      label = node.operator; // operator like +, *, ==
      details = "BinOp";
      break;
    case "UnaryMinusExpr":
      label = "- (unary)";
      break;
    case "AddrOfExpr":
      label = "& (addr)";
      break;
    case "DerefExpr":
      label = "* (deref)";
      break;
    case "PostfixExpr":
      label = node.operator; // ++ or --
      details = `postfix`;
      break;
    case "Identifier":
      label = node.name;
      details = "Id";
      break;
    case "NumberLiteral":
      label = String(node.value);
      details = "Num";
      break;
    case "StringLiteral":
      label = node.value;
      details = "String";
      break;
    case "CharLiteral":
      label = node.value;
      details = "Char";
      break;
    case "BlockStmt":
      label = "{ } Block";
      break;
    case "IfStmt":
      label = "if";
      break;
    case "WhileStmt":
      label = "while";
      break;
    case "ForStmt":
      label = "for";
      break;
    case "ReturnStmt":
      label = "return";
      break;
    default:
      label = type;
      break;
  }

  return { label, type, details };
}

// Get array of direct children to parse recursively
function getChildrenNodes(node) {
  if (!node || typeof node !== "object") return [];
  const children = [];
  const nodeType = node.type;

  if (nodeType === "Program") {
    // Render preprocessor directives
    if (node.preprocessor && node.preprocessor.length > 0) {
      node.preprocessor.forEach((prep, idx) => {
        children.push({ key: `prep[${idx}]`, val: { type: "Preprocessor", value: prep } });
      });
    }
    // Render functions
    if (node.functions && node.functions.length > 0) {
      node.functions.forEach((func) => {
        children.push({ key: "func", val: func });
      });
    }
    // Render global statements
    if (node.body && node.body.length > 0) {
      node.body.forEach((stmt) => {
        children.push({ key: "stmt", val: stmt });
      });
    }
  } else if (nodeType === "BlockStmt") {
    if (node.statements) {
      node.statements.forEach((stmt, idx) => {
        children.push({ key: `stmt`, val: stmt });
      });
    }
  } else if (nodeType === "FunctionDecl") {
    if (node.parameters && node.parameters.length > 0) {
      node.parameters.forEach((param) => {
        children.push({ key: "param", val: param });
      });
    }
    if (node.body) {
      children.push({ key: "body", val: node.body });
    }
  } else if (nodeType === "FunctionCall") {
    if (node.arguments) {
      node.arguments.forEach((arg) => {
        children.push({ key: "arg", val: arg });
      });
    }
  } else if (nodeType === "VarDecl") {
    if (node.initializer) {
      children.push({ key: "init", val: node.initializer });
    }
  } else if (nodeType === "Assign") {
    if (node.expression) {
      children.push({ key: "expr", val: node.expression });
    }
  } else if (nodeType === "DerefAssign") {
    if (node.pointer_expression) {
      children.push({ key: "ptr", val: node.pointer_expression });
    }
    if (node.expression) {
      children.push({ key: "expr", val: node.expression });
    }
  } else if (nodeType === "IfStmt") {
    if (node.condition) children.push({ key: "cond", val: node.condition });
    if (node.then_branch) children.push({ key: "then", val: node.then_branch });
    if (node.else_branch) children.push({ key: "else", val: node.else_branch });
  } else if (nodeType === "WhileStmt") {
    if (node.condition) children.push({ key: "cond", val: node.condition });
    if (node.body) children.push({ key: "body", val: node.body });
  } else if (nodeType === "ForStmt") {
    if (node.initializer) children.push({ key: "init", val: node.initializer });
    if (node.condition) children.push({ key: "cond", val: node.condition });
    if (node.update) children.push({ key: "update", val: node.update });
    if (node.body) children.push({ key: "body", val: node.body });
  } else if (nodeType === "ReturnStmt") {
    if (node.value) children.push({ key: "expr", val: node.value });
  } else if (nodeType === "BinaryExpr") {
    if (node.left) children.push({ key: "left", val: node.left });
    if (node.right) children.push({ key: "right", val: node.right });
  } else if (nodeType === "AddrOfExpr" || nodeType === "DerefExpr" || nodeType === "UnaryMinusExpr" || nodeType === "PostfixExpr") {
    if (node.expression) children.push({ key: "val", val: node.expression });
  }
  return children;
}

// Recursive Graphical AST Node Renderer
function GraphicalASTNode({ node, name = "" }) {
  const { label, type, details } = getNodeInfo(node);
  const children = getChildrenNodes(node);
  
  // Custom colors for nodes
  let nodeStyle = {};
  if (type === "BinaryExpr") {
    nodeStyle = { background: "var(--primary-light)", borderColor: "var(--primary)", color: "var(--primary)" };
  } else if (type === "NumberLiteral" || type === "StringLiteral" || type === "CharLiteral") {
    nodeStyle = { background: "var(--success-light)", borderColor: "var(--success)", color: "var(--success)", borderRadius: "12px" };
  } else if (type === "Identifier") {
    nodeStyle = { background: "rgba(168, 85, 247, 0.1)", borderColor: "#a855f7", color: "#a855f7" };
  } else if (type === "Preprocessor") {
    nodeStyle = { background: "rgba(245, 158, 11, 0.1)", borderColor: "var(--warning)", color: "var(--warning)", fontStyle: "italic" };
  } else if (type.endsWith("Decl") || type.endsWith("Stmt")) {
    nodeStyle = { background: "var(--border-color)", borderColor: "var(--text-muted)", color: "var(--text-main)", borderRadius: "8px" };
  }

  return (
    <div className="ptree-branch">
      <div className="ptree-node" style={nodeStyle} title={`${type} ${details ? `(${details})` : ""}`}>
        <div style={{ fontWeight: "700" }}>{label}</div>
        {details && <div style={{ fontSize: "0.6rem", opacity: 0.8 }}>{details}</div>}
        {name && <div style={{ fontSize: "0.55rem", opacity: 0.6, borderTop: "1px solid rgba(0,0,0,0.05)", marginTop: "0.15rem" }}>role: {name}</div>}
      </div>

      {children.length > 0 && (
        <div className="ptree-children">
          {children.map((child, idx) => (
            <GraphicalASTNode key={idx} name={child.key} node={child.val} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ParseTreeVisualizer({ syntax }) {
  const [viewMode, setViewMode] = useState("graph"); // graph | raw
  const [zoom, setZoom] = useState(1);

  if (!syntax) {
    return <p className="muted">No syntax analysis details available.</p>;
  }

  const errors = syntax.errors || [];
  const hasTree = syntax.tree && Object.keys(syntax.tree).length > 0;

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 1.8));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.4));
  const handleZoomReset = () => setZoom(1);

  return (
    <div>
      <h3 className="stage-title">Syntax Analysis Result</h3>
      <p className="stage-desc">
        The parser parses the token stream into a hierarchical Abstract Syntax Tree (AST) representing
        the structural grammar of the program.
      </p>

      {syntax.status === "invalid" && (
        <div className="alert alert-danger" style={{ marginBottom: "1.25rem" }}>
          <div className="alert-icon">⚠️</div>
          <div>
            <strong>Syntax Error:</strong>
            <ul style={{ margin: "0.25rem 0 0 1rem" }}>
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {hasTree ? (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                className={`btn ${viewMode === "graph" ? "btn-primary" : "btn-secondary"}`}
                style={{ padding: "0.3rem 0.75rem", fontSize: "0.75rem" }}
                onClick={() => setViewMode("graph")}
              >
                <FolderTree size={12} />
                Graphical AST Graph
              </button>
              <button
                className={`btn ${viewMode === "raw" ? "btn-primary" : "btn-secondary"}`}
                style={{ padding: "0.3rem 0.75rem", fontSize: "0.75rem" }}
                onClick={() => setViewMode("raw")}
              >
                <Code size={12} />
                Raw JSON AST
              </button>
            </div>

            {viewMode === "graph" && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                <button className="btn btn-secondary" style={{ padding: "0.35rem" }} onClick={handleZoomOut} title="Zoom Out">
                  <ZoomOut size={12} />
                </button>
                <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", width: "36px", textAlign: "center" }}>
                  {Math.round(zoom * 100)}%
                </span>
                <button className="btn btn-secondary" style={{ padding: "0.35rem" }} onClick={handleZoomIn} title="Zoom In">
                  <ZoomIn size={12} />
                </button>
                <button className="btn btn-secondary" style={{ padding: "0.35rem" }} onClick={handleZoomReset} title="Reset Zoom">
                  <RotateCcw size={12} />
                </button>
              </div>
            )}
          </div>

          {viewMode === "graph" ? (
            <div 
              className="ptree-wrap" 
              style={{ 
                border: "1px solid var(--border-color)", 
                borderRadius: "12px", 
                background: "rgba(0,0,0,0.15)",
                padding: "2rem",
                overflow: "auto",
                minHeight: "360px",
                maxHeight: "500px",
                display: "flex",
                justifyContent: "flex-start",
                alignItems: "flex-start"
              }}
            >
              <div 
                style={{ 
                  transform: `scale(${zoom})`, 
                  transformOrigin: "top left", 
                  transition: "transform 0.15s ease-out",
                  margin: "0 auto"
                }}
              >
                <GraphicalASTNode node={syntax.tree} />
              </div>
            </div>
          ) : (
            <div className="code-block-wrapper">
              <pre className="code-block-pre">
                {JSON.stringify(syntax.tree, null, 2)}
              </pre>
            </div>
          )}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No Parse Tree Generated</h3>
          <p>The parser failed to construct a valid syntax tree due to compile errors.</p>
        </div>
      )}
    </div>
  );
}
