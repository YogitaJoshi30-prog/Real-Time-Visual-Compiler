import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, SkipForward, RotateCcw, Cpu, HardDrive, Terminal, Layers } from "lucide-react";

export default function MachineCodeVisualizer({ machineCode }) {
  const [ip, setIp] = useState(0); // Instruction Pointer
  const [accumulator, setAccumulator] = useState(0);
  const [memory, setMemory] = useState({});
  const [stack, setStack] = useState([]);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [traceLogs, setTraceLogs] = useState([]);
  
  const timerRef = useRef(null);

  // Filter instructions
  const instructions = (machineCode || [])
    .map(line => line.trim())
    .filter(line => line && !line.startsWith(";"));

  // Build a map of labels
  const labelMap = {};
  instructions.forEach((instr, idx) => {
    if (instr.endsWith(":")) {
      const labelName = instr.slice(0, -1).trim();
      labelMap[labelName] = idx;
    }
  });

  const getVal = (operand, currentMemory) => {
    if (operand === undefined || operand === null) return 0;
    // Strip quotes for strings
    if (operand.startsWith('"') && operand.endsWith('"')) {
      return operand;
    }
    if (/^-?\d+(\.\d+)?$/.test(operand)) {
      return operand.includes(".") ? parseFloat(operand) : parseInt(operand, 10);
    }
    return currentMemory[operand] !== undefined ? currentMemory[operand] : 0;
  };

  const handleStep = () => {
    if (ip >= instructions.length) {
      setIsAutoPlaying(false);
      return;
    }

    const instr = instructions[ip];
    let nextIp = ip + 1;
    let newAcc = accumulator;
    const newMemory = { ...memory };
    const newStack = [...stack];
    let logMessage = "";
    let printOutput = null;

    const parts = instr.split(/\s+/);
    const op = parts[0];
    // Rejoin the rest in case of space-separated strings (like "hello world")
    const operand = parts.slice(1).join(" ");

    if (instr.endsWith(":")) {
      logMessage = `Label marker: ${instr}`;
    } else {
      switch (op) {
        case "LOAD":
          newAcc = getVal(operand, newMemory);
          logMessage = `Loaded ${operand} (${newAcc}) into Accumulator`;
          break;
          
        case "STORE":
          newMemory[operand] = accumulator;
          logMessage = `Stored Accumulator (${accumulator}) into variable '${operand}'`;
          break;
          
        case "ADDR":
          // Address-of operand (pointer reference)
          // Simply mock references as a string 'ptr_to_var'
          newAcc = `&${operand}`;
          logMessage = `Loaded address of ${operand} into Accumulator`;
          break;
          
        case "DEREF":
          // Indirection load (dereference pointer)
          // operand is pointer variable
          {
            const ptrVal = newMemory[operand] || "";
            if (typeof ptrVal === "string" && ptrVal.startsWith("&")) {
              const targetVar = ptrVal.slice(1);
              newAcc = newMemory[targetVar] !== undefined ? newMemory[targetVar] : 0;
              logMessage = `Dereferenced pointer '${operand}' (pointing to '${targetVar}' = ${newAcc}) into Accumulator`;
            } else {
              newAcc = 0;
              logMessage = `Error: '${operand}' is not a valid pointer reference. Accumulator set to 0.`;
            }
          }
          break;

        case "PUSH":
          // Evaluates variable value or literal and pushes to CPU Stack
          {
            const val = getVal(operand, newMemory);
            newStack.push(val);
            logMessage = `Pushed value ${val} onto Call Stack`;
          }
          break;
          
        case "POP":
          // Pops from stack and writes to variable RAM memory
          if (newStack.length > 0) {
            const val = newStack.pop();
            newMemory[operand] = val;
            logMessage = `Popped stack value (${val}) into variable '${operand}'`;
          } else {
            logMessage = `Error: Stack Underflow on POP ${operand}`;
          }
          break;

        case "CALL":
          // Syntax: CALL <name>, <argsCount>
          {
            const callParts = operand.split(",");
            const funcName = callParts[0].trim();
            const argsCount = parseInt((callParts[1] || "0").trim(), 10);
            
            // Pop arguments from stack
            const poppedArgs = [];
            for (let i = 0; i < argsCount; i++) {
              if (newStack.length > 0) {
                poppedArgs.push(newStack.pop());
              }
            }
            // First popped is top of stack (last pushed)
            // Reversing so args match push order
            poppedArgs.reverse();

            if (funcName === "printf") {
              // Standard library mock printf(format, ...args)
              if (poppedArgs.length > 0) {
                let fmt = String(poppedArgs[0]);
                // Strip outer quotes
                if (fmt.startsWith('"') && fmt.endsWith('"')) {
                  fmt = fmt.slice(1, -1);
                }
                
                // Replace formatting codes with arguments
                let formatted = fmt;
                const replacements = poppedArgs.slice(1);
                replacements.forEach(arg => {
                  formatted = formatted.replace(/%[dfs]/, String(arg));
                });
                
                printOutput = formatted;
                logMessage = `Called standard print: printf("${fmt}") -> Output: "${formatted}"`;
              } else {
                logMessage = `Called printf with 0 arguments.`;
              }
            } else if (funcName === "scanf") {
              // Standard library mock scanf(format, &variable)
              // poppedArgs[0] = "%d", poppedArgs[1] = "&a"
              const targetPtr = poppedArgs[1] || "";
              if (typeof targetPtr === "string" && targetPtr.startsWith("&")) {
                const varName = targetPtr.slice(1);
                // Synchronous prompt block representing input stream
                const userInput = prompt(`[scanf] Enter value for C variable '${varName}':`);
                if (userInput !== null) {
                  // Cast input representation
                  const parsedVal = isNaN(userInput) || userInput.trim() === ""
                    ? userInput 
                    : (userInput.includes(".") ? parseFloat(userInput) : parseInt(userInput, 10));
                  
                  newMemory[varName] = parsedVal;
                  logMessage = `Called scanf. Prompted user input. Read '${userInput}' into '${varName}'`;
                } else {
                  logMessage = `Called scanf. User cancelled input prompt.`;
                }
              } else {
                logMessage = `Error: scanf expects variable pointer address reference.`;
              }
            } else {
              // Custom function call (jumps to FUNC_ label)
              const funcLabel = `FUNC_${funcName}`;
              const targetIdx = labelMap[funcLabel];
              if (targetIdx !== undefined) {
                // Push return IP index onto stack so RET knows where to return
                newStack.push(ip + 1);
                nextIp = targetIdx;
                logMessage = `Called function: ${funcName}(). Jumped to line ${targetIdx + 1}`;
              } else {
                logMessage = `Error: Function target label '${funcLabel}' not found.`;
              }
            }
          }
          break;

        case "ADD": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator + val;
          logMessage = `Added ${operand} (${val}) to Accumulator (result: ${newAcc})`;
          break;
        }
        case "SUB": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator - val;
          logMessage = `Subtracted ${operand} (${val}) from Accumulator (result: ${newAcc})`;
          break;
        }
        case "MUL": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator * val;
          logMessage = `Multiplied Accumulator by ${operand} (${val}) (result: ${newAcc})`;
          break;
        }
        case "DIV": {
          const val = getVal(operand, newMemory);
          if (val === 0) {
            newAcc = 0;
            logMessage = "Error: Division by Zero! Accumulator set to 0.";
          } else {
            newAcc = Math.floor(accumulator / val);
            logMessage = `Integer divided Accumulator by ${operand} (${val}) (result: ${newAcc})`;
          }
          break;
        }
        case "CMP_LT": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator < val ? 1 : 0;
          logMessage = `Compared: ACC < ${operand} (${val})? (result: ${newAcc})`;
          break;
        }
        case "CMP_GT": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator > val ? 1 : 0;
          logMessage = `Compared: ACC > ${operand} (${val})? (result: ${newAcc})`;
          break;
        }
        case "CMP_LE": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator <= val ? 1 : 0;
          logMessage = `Compared: ACC <= ${operand} (${val})? (result: ${newAcc})`;
          break;
        }
        case "CMP_GE": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator >= val ? 1 : 0;
          logMessage = `Compared: ACC >= ${operand} (${val})? (result: ${newAcc})`;
          break;
        }
        case "CMP_EQ": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator === val ? 1 : 0;
          logMessage = `Compared: ACC == ${operand} (${val})? (result: ${newAcc})`;
          break;
        }
        case "CMP_NE": {
          const val = getVal(operand, newMemory);
          newAcc = accumulator !== val ? 1 : 0;
          logMessage = `Compared: ACC != ${operand} (${val})? (result: ${newAcc})`;
          break;
        }
        case "JZ":
          if (accumulator === 0) {
            const target = labelMap[operand];
            if (target !== undefined) {
              nextIp = target;
              logMessage = `Accumulator is 0. Jumped to label: ${operand}`;
            } else {
              logMessage = `Error: Jump target label '${operand}' not found.`;
            }
          } else {
            logMessage = `Accumulator is not 0 (${accumulator}). Continued without jump.`;
          }
          break;
        case "JMP": {
          const target = labelMap[operand];
          if (target !== undefined) {
            nextIp = target;
            logMessage = `Jumped unconditionally to label: ${operand}`;
          } else {
            logMessage = `Error: Jump target label '${operand}' not found.`;
          }
          break;
        }
        case "RET":
        case "RETURN":
          // Check if there is a return address on the stack (for custom calls)
          if (newStack.length > 0 && typeof newStack[newStack.length - 1] === "number") {
            const returnAddr = newStack.pop();
            nextIp = returnAddr;
            logMessage = `Returned from function. Restored Instruction Pointer to line ${returnAddr + 1}`;
          } else {
            nextIp = instructions.length; // Halt main execution
            logMessage = `Halted CPU. Program returned Accumulator state: ${accumulator}`;
          }
          break;
        default:
          logMessage = `Executed instruction: ${instr}`;
          break;
      }
    }

    setAccumulator(newAcc);
    setMemory(newMemory);
    setStack(newStack);
    setIp(nextIp);
    setTraceLogs(prev => [logMessage, ...prev].slice(0, 8));
    if (printOutput !== null) {
      setTerminalLogs(prev => [...prev, printOutput]);
    }
  };

  const handleReset = () => {
    setIp(0);
    setAccumulator(0);
    setMemory({});
    setStack([]);
    setTerminalLogs([]);
    setIsAutoPlaying(false);
    setTraceLogs(["Simulation reset. CPU registers initialized."]);
  };

  // Auto step timer
  useEffect(() => {
    if (isAutoPlaying) {
      timerRef.current = setInterval(() => {
        handleStep();
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isAutoPlaying, ip, accumulator, memory, stack]);

  if (instructions.length === 0) {
    return (
      <div className="empty-state">
        <h3>No Assembly Generated</h3>
        <p>Ensure your source code compiles without lexical, syntax, or semantic errors.</p>
      </div>
    );
  }

  const isHalted = ip >= instructions.length;

  return (
    <div>
      <h3 className="stage-title">Simulated Machine Code & CPU Trace</h3>
      <p className="stage-desc">
        Visualizes instruction-level assembly simulation. Walk step-by-step to see how values load into accumulator registers, stack frames, and memory locations.
      </p>

      <div className="simulator-controls">
        <button
          className={`btn ${isAutoPlaying ? "btn-secondary" : "btn-primary"}`}
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          disabled={isHalted}
          style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem" }}
        >
          {isAutoPlaying ? <Pause size={12} /> : <Play size={12} />}
          <span>{isAutoPlaying ? "Pause" : "Auto Run"}</span>
        </button>
        <button
          className="btn btn-secondary"
          onClick={handleStep}
          disabled={isHalted || isAutoPlaying}
          style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem" }}
        >
          <SkipForward size={12} />
          <span>Step</span>
        </button>
        <button
          className="btn btn-secondary"
          onClick={handleReset}
          style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem" }}
        >
          <RotateCcw size={12} />
          <span>Reset</span>
        </button>
        {isHalted && (
          <span style={{ fontSize: "0.75rem", color: "var(--success)", fontWeight: "600", marginLeft: "auto" }}>
            CPU HALTED
          </span>
        )}
      </div>

      <div className="simulator-layout">
        {/* Instruction List Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div className="sim-code-panel" style={{ height: "240px", overflowY: "auto" }}>
            {instructions.map((instr, idx) => (
              <div
                key={idx}
                className={`sim-line ${ip === idx ? "current" : ""}`}
                onClick={() => {
                  if (!isAutoPlaying) setIp(idx);
                }}
              >
                <span className="sim-line-num">{idx + 1}</span>
                <span className="sim-line-content">{instr}</span>
              </div>
            ))}
          </div>

          {/* Trace Logs */}
          <div className="glass-card" style={{ padding: "0.75rem", fontSize: "0.72rem", background: "rgba(0,0,0,0.15)" }}>
            <h4 style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.4rem", textTransform: "uppercase" }}>
              Execution Trace Logs
            </h4>
            <div style={{ fontFamily: "var(--font-mono)", maxHeight: "100px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              {traceLogs.length > 0 ? (
                traceLogs.map((log, index) => (
                  <div key={index} style={{ opacity: index === 0 ? 1 : 0.5 }}>
                    &gt; {log}
                  </div>
                ))
              ) : (
                <div className="muted">&gt; Click Step or Auto Run to execute instructions...</div>
              )}
            </div>
          </div>
        </div>

        {/* CPU Hardware Panel */}
        <div className="simulator-state">
          {/* Accumulator Panel */}
          <div className="state-widget">
            <h4 style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <Cpu size={12} />
              <span>Accumulator</span>
            </h4>
            <div className="acc-display">
              {String(accumulator)}
            </div>
          </div>

          {/* Call Stack Panel */}
          <div className="state-widget">
            <h4 style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <Layers size={12} />
              <span>CPU Call Stack</span>
            </h4>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", display: "flex", flexDirection: "column-reverse", gap: "0.15rem", maxHeight: "100px", overflowY: "auto" }}>
              {stack.length > 0 ? (
                stack.map((item, idx) => (
                  <div key={idx} style={{ padding: "0.2rem", border: "1px solid var(--border-color)", background: "rgba(255,255,255,0.02)", borderRadius: "4px", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text-muted)" }}>[{idx}]</span>
                    <span style={{ fontWeight: 600 }}>{String(item)}</span>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "0.25rem" }}>Stack is empty.</div>
              )}
            </div>
          </div>

          {/* Memory Panel */}
          <div className="state-widget" style={{ maxHeight: "180px", overflowY: "auto" }}>
            <h4 style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <HardDrive size={12} />
              <span>RAM Variables</span>
            </h4>
            <div className="memory-table">
              {Object.keys(memory).length > 0 ? (
                Object.entries(memory).map(([variable, val]) => (
                  <div key={variable} className="memory-row">
                    <span className="memory-key">{variable}</span>
                    <span className="memory-val">{String(val)}</span>
                  </div>
                ))
              ) : (
                <div style={{ padding: "0.5rem", color: "var(--text-muted)", fontSize: "0.7rem", textAlign: "center" }}>
                  Memory is empty.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Stdout CRT Monitor Console */}
      <div 
        className="glass-card" 
        style={{ 
          marginTop: "1.25rem", 
          padding: "1rem", 
          background: "#030712", 
          border: "2px solid #374151", 
          borderRadius: "12px",
          boxShadow: "inset 0 0 10px rgba(0,0,0,0.8)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.5rem", color: "#10b981", fontSize: "0.8rem", fontWeight: "700" }}>
          <Terminal size={14} />
          <span>SIMULATED STDIO TERMINAL</span>
        </div>
        <div 
          style={{ 
            fontFamily: "var(--font-mono)", 
            background: "#000", 
            borderRadius: "6px", 
            padding: "0.75rem", 
            minHeight: "80px", 
            maxHeight: "150px", 
            overflowY: "auto", 
            color: "#34d399", 
            fontSize: "0.8rem",
            lineHeight: 1.4,
            boxShadow: "inset 0 0 8px rgba(16, 185, 129, 0.2)"
          }}
        >
          {terminalLogs.length > 0 ? (
            terminalLogs.map((log, idx) => (
              <div key={idx}>{log}</div>
            ))
          ) : (
            <div style={{ color: "#065f46", fontStyle: "italic" }}>No output. Call printf(...) and step through VM to print logs...</div>
          )}
        </div>
      </div>
    </div>
  );
}
