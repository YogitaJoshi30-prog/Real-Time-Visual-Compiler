# Real-Time Visual Compiler

`Real-Time Visual Compiler` is a full-stack learning tool that helps students understand how a compiler works internally by visualizing each compilation phase in sequence.

## Features

- Clean frontend with:
  - Code editor (line numbers)
  - Run and Clear controls
  - Tabbed outputs for each compiler phase
- Flask backend API:
  - `POST /compile`
  - Returns tokens, syntax tree, semantic analysis, TAC, optimization, and machine code
- Meaningful compiler pipeline:
  - Lexical analysis (regex-based)
  - Recursive-descent syntax parsing with operator precedence
  - Semantic checks with symbol table
  - Three Address Code (TAC) generation
  - Constant folding and dead temporary elimination
  - Deterministic machine code simulation from TAC

---

## Project Structure

```text
visual-compiler/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   └── compiler.py
│
└── README.md
```

---

## Prerequisites

- Python 3.9+ (recommended)
- `pip` package manager
- Modern browser (Chrome, Edge, Firefox)

---

## Backend Setup

From the `backend` directory:

```bash
pip install flask flask-cors
python compiler.py
```

Backend runs on:

- `http://127.0.0.1:5000`

---

## Frontend Setup

From the `frontend` directory, install packages and start the React dev server:

```bash
npm install
npm run dev
```

Frontend local server runs on:

- `http://localhost:5173` (or the port specified by Vite)

Then:

1. Write or load sample code in the editor.
2. Click **Run**.
3. Explore the interactive visual panels for each compiler phase.

> Note: Keep the Python backend server running at `http://127.0.0.1:5000` while using the frontend.

---

## Example Input Programs

### 1) Basic expression breakdown

```c
int a = 2;
int b = 3;
int c;
c = a + b * 4;
```

Expected learning:

- Multiplication handled before addition in parse/TAC.
- Temporary variables generated in TAC.
- Machine code follows TAC instruction flow.

### 2) Duplicate declaration semantic error

```c
int x = 5;
int x = 7;
```

Expected learning:

- Semantic analyzer reports duplicate declaration.

### 3) Undeclared variable semantic error

```c
int y = 2;
z = y + 1;
```

Expected learning:

- Assignment to undeclared variable is detected.

---

## API Contract

### Endpoint

- `POST /compile`

### Request Body

```json
{
  "source_code": "int a = 2; int b = 3; int c; c = a + b * 4;"
}
```

### Response Body

```json
{
  "tokens": [],
  "syntax": { "status": "valid", "tree": {}, "errors": [] },
  "semantic": { "errors": [], "symbol_table": [] },
  "intermediate_code": [],
  "optimized_code": { "before": [], "after": [] },
  "machine_code": []
}
```

---

## Educational Flow

The application is intentionally designed so each stage depends on previous stage outputs:

1. Lexer produces tokens.
2. Parser builds syntax tree from tokens.
3. Semantic analysis validates declarations/types using the tree.
4. TAC generation decomposes expressions from parsed structure.
5. Optimization transforms TAC logically.
6. Machine code is generated directly from optimized TAC.

This helps students understand *how* source code transforms into lower-level instructions.

---

## Troubleshooting

- **`ModuleNotFoundError: No module named 'flask'`**
  - Run: `pip install flask flask-cors`
- **Frontend shows fetch/network error**
  - Ensure backend is running at `http://127.0.0.1:5000`
- **No output**
  - Confirm source code is not empty and ends statements with `;`

