# Interview Prep - Re-engineered Claude-Style Assistant

This file is your quick prep guide for common interview questions about this project.

## 1) What reference context did we take from the public Claude package/repo?

We used **publicly available context**, not private internals:

- product behavior described in the public README (terminal coding agent, natural-language workflows)
- package metadata from `@anthropic-ai/claude-code` (`bin`, runtime expectations, distribution style)
- architecture cues from shipped artifacts (single CLI entrypoint + bundled/vendor utilities)
- high-level UX pattern: chat + tool actions + iterative assistant loop

What we **did not** do:

- we did not copy proprietary source internals
- we did not claim to re-implement Claude weights or internal systems
- we built our own code, prompts, tool contracts, and model integration

Interview one-liner:

"We used the public Claude package as a product/architecture reference, then built our own independent implementation of the same agent pattern."

## 2) What do `ink` and `ink-text-input` do?

### `ink`

- React renderer for terminal UIs (like React, but for CLI)
- lets us build components (`Box`, `Text`) and stateful UI in terminal
- handles rendering updates when messages/state change

### `ink-text-input`

- ready-made text input field for Ink apps
- captures user typing and submit events cleanly
- avoids writing low-level terminal input handling from scratch

Why we used them:

- fast way to build a structured, interactive CLI chat app with React patterns

## 3) What is ESM + JSX?

### ESM (ECMAScript Modules)

- modern JavaScript module system (`import` / `export`)
- in this project: enabled by `"type": "module"` and `NodeNext`
- gives cleaner module boundaries and modern Node compatibility

### JSX

- syntax for writing UI components that look HTML-like in code
- used by React/Ink component trees
- compiled by TypeScript before runtime

Interview one-liner:

"ESM gives us modern module loading; JSX makes our terminal UI component-based and maintainable."

## 4) How do we implement a runtime loop with tool-call handling?

The loop logic is:

1. send user input to model
2. read model response
3. if normal text: render it
4. if tool/function call: execute tool locally
5. send tool result back to model as structured function response
6. repeat until no function calls remain

Minimal pseudocode:

```ts
let parts = userMessage;
while (true) {
  const response = await chat.sendMessage({ message: parts });
  if (response.text) renderAssistant(response.text);

  const calls = response.functionCalls ?? [];
  if (calls.length === 0) break;

  const toolResponses = [];
  for (const call of calls) {
    const result = executeTool(call.name, call.args);
    toolResponses.push({
      functionResponse: { name: call.name, response: { output: result } },
    });
  }

  parts = toolResponses;
}
```

Why this matters:

- supports multi-step tasks without hardcoding every workflow
- model can adapt next actions based on real tool outputs

## 5) What is a local tool layer with strict functions? Why do we need it? How to implement it?

### What it is

A dedicated module that exposes a **small, typed set of allowed actions** the model can invoke.

Examples in this project:

- `read_file(path)`
- `list_files(path?)`
- `write_file(path, content)`
- `bash(command)`

### Why we need it

- **Safety boundary:** model can only do what we explicitly expose
- **Reliability:** validated inputs + predictable outputs
- **Debuggability:** each tool call is observable and testable
- **Extensibility:** add tools without touching core loop logic

### How to implement it

1. define tool schema/declarations (name, parameters, required fields)
2. implement executor switch/map for each tool
3. normalize results to string/JSON output contract
4. catch errors and return structured failures
5. register tool definitions with model config

Interview one-liner:

"The tool layer is our secure API surface between the model and the local machine."

## 6) What is orchestration, and why do we need it?

Orchestration is the control logic that coordinates:

- UI events
- model calls
- tool execution
- conversation history/state
- retry/error behavior

Without orchestration:

- components become tightly coupled
- state gets inconsistent
- multi-step tasks break or become hard to debug

In this project, orchestration mostly lives in `src/agent.ts` (loop) and `src/ui.tsx` (interaction flow).

Interview one-liner:

"Orchestration is the traffic controller that keeps model, tools, and UI in sync."

## 7) What is an extension path?

Extension path means how easy it is to add new capabilities later without rewriting the system.

Good extension path in this architecture:

1. add a new tool declaration
2. implement the new tool handler
3. expose it in model config
4. optionally add UI rendering for its output

Examples:

- add `search_code` tool
- add `run_tests` tool
- add `git_status` tool

Interview one-liner:

"Extension path is our planned growth route: small incremental features, not big rewrites."

## 8) Summary of the original Claude Code package and structure

Based on the public package artifacts included in `original-claude-code/`:

- package name: `@anthropic-ai/claude-code`
- Node CLI distribution (`bin.claude -> cli.js`)
- ESM package targeting Node 18+
- large bundled runtime (`cli.js`) plus supporting vendor assets
- user runs `claude` in terminal
- CLI starts agent sessionincludes vendored tools/assets (for example: `ripgrep`, `tree-sitter-bash`, audio-related binaries)
- product goal in README: terminal coding assistant that can understand code, edit files, run commands, and support workflows

How it appears to work at high level (from public behavior + package layout):

1. 
2. assistant reads context and user prompts
3. assistant invokes local capabilities/tools as needed
4. tool outputs are integrated into subsequent responses
5. session continues as an interactive coding workflow

Important interview phrasing:

- "We referenced public package behavior and architecture signals."
- "Our implementation is custom and independent."
- "We recreated the agent loop pattern, not Claude internals."

## 9) Fast interview answer script (60-90 seconds)

"I built a custom terminal coding assistant inspired by the public Claude Code interaction model.  
I used public artifacts from `@anthropic-ai/claude-code` to understand the product pattern: CLI UX, tool-enabled actions, and iterative model-tool loops.  
Then I implemented my own stack with TypeScript, Ink, and Gemini.  
The architecture has three key parts: terminal UI, orchestration loop, and a strict local tool layer.  
The loop sends prompts to the model, executes any requested tools, returns tool results, and repeats until completion.  
Because tools are defined through strict function contracts, the system is safer, easier to debug, and easy to extend.  
So the project demonstrates agent architecture design, not just prompt wiring."

## 10) If interviewers challenge "re-engineered Claude" wording

Use this safe, accurate response:

"By re-engineered, I mean we studied public package behavior and rebuilt the same class of agent workflow ourselves.  
We did not copy proprietary internal source or model internals."