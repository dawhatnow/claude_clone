# Re-engineering Theory and Build Instructions

## Purpose of this document

This file explains the design theory, engineering decisions, and exact step-by-step process used to build our custom Claude-style coding assistant.

Use this when:

- onboarding a new collaborator
- writing project documentation
- explaining the architecture in interviews or demos

## 1) Design Theory

### Core thesis

Claude Code-like systems are not one "magic model call."  
They are a control loop made of:

1. conversation state
2. tool schema definition
3. tool execution runtime
4. iterative model/tool/model feedback
5. UI that makes the loop understandable to humans

Our theory was: if we rebuild this loop cleanly, we can reproduce most of the practical value of a coding agent, even with a different model backend.

### Product principles we followed

1. **Terminal first** - stay where developers already work.
2. **Transparent tool use** - always show when tools are called.
3. **Composable tools** - small local tools are easier to reason about.
4. **Model-agnostic architecture** - swapping backend models should be possible.
5. **Behavior is a layer** - personality and style are instructions, not core logic.

## 2) Where the Claude reference came from

We used the public Claude Code package and repository metadata as reference points:

- npm: `@anthropic-ai/claude-code`
- GitHub homepage listed in package metadata: [https://github.com/anthropics/claude-code](https://github.com/anthropics/claude-code)

In this project, a local reference copy is kept in:

- `original-claude-code/`

Important boundary:

- We referenced public package artifacts and interaction patterns.
- We built our own implementation, data flow, prompts, and code structure.

## 3) Architecture mapping (Reference -> Our implementation)

### A) CLI shell experience

- **Reference pattern:** terminal command starts an interactive agent session.
- **Our implementation:** Ink app booted from `src/index.tsx`.

### B) Chat + state rendering

- **Reference pattern:** conversational coding interface.
- **Our implementation:** `src/ui.tsx` with message list, input box, loading state, and Ctrl+C exit.

### C) Agent orchestration loop

- **Reference pattern:** assistant can continue working after tool outputs.
- **Our implementation:** `src/agent.ts` async loop:
  - send user/model parts
  - detect function calls
  - execute tools
  - return function responses to model
  - repeat until no calls remain

### D) Local tools

- **Reference pattern:** assistant can inspect and modify local workspace.
- **Our implementation:** `src/tools.ts`:
  - `read_file`
  - `list_files`
  - `write_file`
  - `bash` (timed shell command)

## 4) Exact steps we took

1. Defined product target: custom coding agent in terminal.
2. Gathered reference context from the public Claude package and repo metadata.
3. Created a TypeScript Node project.
4. Added dependencies for UI (`ink`, `react`, `ink-text-input`) and model/tooling (`@google/genai`, etc.).
5. Added TypeScript tooling (`typescript`, `tsx`, type packages).
6. Configured `tsconfig.json` for modern Node ESM + JSX.
7. Built UI components for user, assistant, tool calls, tool results, and errors.
8. Implemented model runtime loop with tool-call handling.
9. Implemented local tool layer with strict function interfaces.
10. Added npm scripts for normal run and watch mode.
11. Tuned system instructions for custom behavior and voice.
12. Verified end-to-end flow by running the app and testing tool paths.

## 5) Why this design works

### Separation of concerns

- UI is isolated from orchestration.
- Orchestration is isolated from tool internals.
- Tool internals are isolated from model provider logic.

This makes the system easier to debug and extend.

### Iterative loop reliability

By feeding tool results back to the model in a structured way, we preserve context and allow multi-step tasks without hardcoding each workflow.

### Easy extension path

New capabilities usually require only:

1. add a tool definition
2. implement tool executor branch
3. expose tool in model config

No large rewrite is needed.

## 6) Known limitations

- Shell tool currently runs synchronously with timeout.
- Minimal permission guardrails (safety can be improved).
- Conversation history persistence is basic.
- No advanced planning/task graph layer yet.

## 7) Next-level improvements (roadmap)

1. Add sandbox/allowlist policy for shell and file tools.
2. Add structured logs and telemetry for tool calls.
3. Add persistent memory/session replay.
4. Add tests for tool execution and loop behavior.
5. Add model provider abstraction interface for easy swapping.

## 8) One-sentence explanation for newcomers

"We studied the public Claude Code interaction model, re-engineered the core agent loop from scratch, and built our own terminal coding assistant with custom behavior on top of a Gemini + Ink + local-tools architecture."
