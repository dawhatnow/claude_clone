# NewProj - Custom Claude-Style Coding Assistant

This project is a custom terminal coding assistant built by re-engineering the core interaction pattern of Claude Code and adapting it to our own stack.

Instead of cloning Claude itself, we reproduced the architecture ideas that matter most:

- terminal-first chat UX
- model + tool-calling loop
- local file/system actions triggered through structured function calls

Our build uses Gemini as the model backend, React + Ink for the CLI UI, and a local tool layer for file and shell operations.

## Project Scope

- `src/index.tsx` - entry point that renders the Ink app.
- `src/ui.tsx` - terminal chat UI and message renderer.
- `src/agent.ts` - model loop and tool-call orchestration.
- `src/tools.ts` - local tool implementations (`read_file`, `list_files`, `write_file`, `bash`).
- `tictactoe.py` - separate Tkinter mini-game (bonus file).
- `original-claude-code/` - local reference copy of the published Claude Code package.

## Re-engineering Reference Source

We used the publicly published Claude Code package as a reference artifact:

- npm package: `@anthropic-ai/claude-code`
- homepage: [https://github.com/anthropics/claude-code](https://github.com/anthropics/claude-code)

In this repository, the reference copy is stored under `original-claude-code/` for study and comparison.  
Goal: learn architecture patterns, not copy proprietary internals.

## Tech Stack

- TypeScript + Node.js (ESM)
- React + Ink
- `ink-text-input`
- `@google/genai`
- `tsx`
- Python + Tkinter (for `tictactoe.py`)

## Prerequisites

- Node.js 18+
- npm
- Gemini API key
- Python 3 (optional, only for `tictactoe.py`)

## Setup and Run

1. Install dependencies:

```bash
npm install
```

2. Export your Gemini key:

```bash
export GEMINI_API_KEY="your_api_key_here"
```

3. Start the assistant:

```bash
npm start
```

4. Dev mode (watch):

```bash
npm run dev
```

## Build Story (Beginner-Friendly)

If I explain how we designed this to someone new, I describe it like this:

1. We started with the product idea: "build a Claude-like coding copilot in terminal, but make it ours."
2. We pulled the public Claude Code package metadata/reference and kept a local copy in `original-claude-code/`.
3. We reverse-mapped the high-level flow we wanted to reproduce:
   - user types prompt
   - model responds or requests a tool
   - tool executes locally
   - tool result is fed back to model
   - loop repeats until final answer
4. We scaffolded a TypeScript Node project and configured ESM + JSX.
5. We built the terminal interface in Ink (`src/ui.tsx`) with message sections and input state.
6. We implemented the agent runtime (`src/agent.ts`) to manage model conversation and function calls.
7. We defined a clean local tool contract in `src/tools.ts` for reading/writing files and running shell commands.
8. We connected everything through `src/index.tsx` and npm scripts.
9. We tuned behavior with system instructions to make the assistant personality custom to this project.
10. We kept a separate Python game file as an extra standalone exercise.

## Also Included: Python Tic-Tac-Toe

Run it with:

```bash
python3 tictactoe.py
```

## Safety and Notes

- `GEMINI_API_KEY` must be set before running the assistant.
- Tools in `src/tools.ts` execute local operations; use carefully.
- This is a re-engineered educational/custom build inspired by public tooling patterns.

